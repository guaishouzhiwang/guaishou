"""HuiXing: local single-page client for ComfyUI."""
import json
from pathlib import Path
from aiohttp import web
from server import PromptServer
import folder_paths

WEB_DIRECTORY = "./web"
NODE_CLASS_MAPPINGS = {}
NODE_DISPLAY_NAME_MAPPINGS = {}
__all__ = ["WEB_DIRECTORY", "NODE_CLASS_MAPPINGS", "NODE_DISPLAY_NAME_MAPPINGS"]

routes = PromptServer.instance.routes
root = Path(__file__).resolve().parent / "ui"
headers = {"Cache-Control": "no-cache", "X-Content-Type-Options": "nosniff"}

@routes.get("/huixing")
@routes.get("/huixing/")
async def home(request):
    return web.FileResponse(root / "index.html", headers=headers)

@routes.get("/huixing/{asset}")
async def asset(request):
    name = request.match_info["asset"]
    if name not in ("style.css", "studio.js", "graph.js", "scene.js", "lexicon.js", "theme.js", "favorites.js"):
        raise web.HTTPNotFound()
    media = "text/javascript" if name.endswith(".js") else "text/css"
    return web.FileResponse(root / name, headers={**headers, "Content-Type": media + "; charset=utf-8"})


@routes.get("/huixing/catalog/local")
async def local_catalog(request):
    from ipaddress import ip_address
    try:
        addr = ip_address(request.remote or "")
        hostname = request.url.host
    except ValueError:
        raise web.HTTPForbidden()
    if not (getattr(addr, "ipv4_mapped", None) or addr).is_loopback or hostname not in ("localhost", "127.0.0.1", "::1"):
        raise web.HTTPForbidden()
    if any(h in request.headers for h in ("Forwarded", "X-Forwarded-For", "X-Real-IP", "X-Forwarded-Host")):
        raise web.HTTPForbidden()
    if request.headers.get("Sec-Fetch-Site") != "same-origin":
        raise web.HTTPForbidden()
    item = root.parent / "recovery" / "atlas.json"
    if item.parent.is_symlink() or item.is_symlink() or not item.is_file() or item.stat().st_size > 8000000:
        raise web.HTTPNotFound()
    return web.FileResponse(item, headers={"Cache-Control": "private, no-store", "Cross-Origin-Resource-Policy": "same-origin"})

def resolve_model(request):
    kind = request.query.get("kind", "")
    name = request.query.get("name", "")
    if kind not in ("loras", "checkpoints", "diffusion_models") or not name:
        raise web.HTTPNotFound()
    if name not in folder_paths.get_filename_list(kind):
        raise web.HTTPNotFound()
    full = folder_paths.get_full_path(kind, name)
    if full:
        path = Path(full)
        if any(path.resolve().is_relative_to(Path(d).resolve()) for d in folder_paths.get_folder_paths(kind)):
            return path
    raise web.HTTPNotFound()

def safe_file(path, suffix, limit):
    item = path.with_name(path.stem + suffix)
    if item.is_file() and not item.is_symlink() and item.stat().st_size <= limit:
        return item

@routes.get("/huixing/cover/local")
async def cover(request):
    model = resolve_model(request)
    for ending in (".preview", "", ".thumb", ".preview.0"):
        for ext in (".webp", ".png", ".jpg", ".jpeg", ".avif"):
            item = safe_file(model, ending + ext, 32 * 1024 * 1024)
            if item:
                return web.FileResponse(item, headers=headers)
    return web.Response(status=204)

@routes.get("/huixing/words/local")
async def words(request):
    model = resolve_model(request)
    for ext in (".civitai.info", ".json", ".metadata.json"):
        item = safe_file(model, ext, 4 * 1024 * 1024)
        if item:
            try:
                info = json.loads(item.read_text(encoding="utf-8-sig"))
                tags = info.get("trainedWords") or info.get("activation text") or info.get("triggerWords")
                if isinstance(tags, str):
                    tags = [tags]
                if isinstance(tags, list) and tags:
                    return web.json_response([t[:500] for t in tags[:80] if isinstance(t, str)])
            except (OSError, ValueError, AttributeError):
                pass
    return web.json_response([])


import asyncio
from io import BytesIO
from functools import lru_cache
from PIL import Image, ImageOps

_thumbnail_slots = asyncio.Semaphore(2)


@lru_cache(maxsize=120)
def _thumbnail(path, modified, revision):
    with Image.open(path) as im:
        if im.width * im.height > 50_000_000:
            raise ValueError("image too large")
        im.thumbnail((320, 320), Image.Resampling.LANCZOS, reducing_gap=2)
        im = ImageOps.exif_transpose(im).convert("RGB")
        output = BytesIO()
        im.save(output, format="JPEG", quality=82)
        return output.getvalue()


@routes.get("/huixing/thumb/local")
async def thumbnail(request):
    kind = request.query.get("type", "output")
    folders = {"output": folder_paths.get_output_directory,
               "temp": folder_paths.get_temp_directory}
    if kind not in folders:
        raise web.HTTPNotFound()
    base = Path(folders[kind]()).resolve()
    path = (base / request.query.get("subfolder", "") /
            request.query.get("filename", "")).resolve()
    if not path.is_relative_to(base) or path.suffix.lower() not in (
            ".jpg", ".jpeg", ".webp", ".png", ".gif", ".avif"):
        raise web.HTTPNotFound()
    try:
        async with _thumbnail_slots:
            revision = request.query.get("hx_run", "")[:128]
            data = await asyncio.to_thread(_thumbnail, path, path.stat().st_mtime_ns, revision)
    except (OSError, ValueError, Image.DecompressionBombError):
        raise web.HTTPNotFound()
    return web.Response(body=data, content_type="image/jpeg", headers=headers)
