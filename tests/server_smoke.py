"""Run in a separate Python process with aiohttp and Pillow installed."""
import asyncio
import runpy
import sys
from io import BytesIO
from pathlib import Path
from tempfile import TemporaryDirectory
from types import SimpleNamespace

from aiohttp import web
from aiohttp.test_utils import TestClient, TestServer
from PIL import Image


async def check(folder):
    routes = web.RouteTableDef()
    sys.modules["server"] = SimpleNamespace(
        PromptServer=SimpleNamespace(instance=SimpleNamespace(routes=routes))
    )
    model = "example.safetensors"
    sys.modules["folder_paths"] = SimpleNamespace(
        get_filename_list=lambda kind: [model],
        get_full_path=lambda kind, name: str(folder / name),
        get_folder_paths=lambda kind: [folder],
        get_output_directory=lambda: folder,
        get_temp_directory=lambda: folder,
    )
    entry = Path(__file__).resolve().parents[1] / "__init__.py"
    ns = runpy.run_path(str(entry))
    app = web.Application()
    app.add_routes(routes)
    (folder / model).touch()
    (folder / "example.civitai.info").write_text('{"trainedWords":["cloud"]}')
    Image.new("RGB", (1280, 800)).save(folder / "example.preview.png")
    async with TestClient(TestServer(app)) as client:
        for path in ["", "studio.js", "style.css", "graph.js", "scene.js", "lexicon.js", "theme.js", "favorites.js"]:
            response = await client.get("/huixing/" + path)
            assert response.status == 200 and await response.read()
        assert (await client.get("/huixing/__init__.py")).status == 404
        params = {"kind": "loras", "name": model}
        response = await client.get("/huixing/words/local", params=params)
        assert await response.json() == ["cloud"]
        response = await client.get("/huixing/cover/local", params=params)
        assert response.status == 200 and await response.read()
        thumb = "/huixing/thumb/local"
        for _ in range(2):
            response = await client.get(thumb, params={"filename": "example.preview.png"})
            assert response.status == 200
            with Image.open(BytesIO(await response.read())) as image:
                assert image.size == (320, 200)
        assert ns["_thumbnail"].cache_info().hits == 1
        picture = folder / "example.preview.png"
        old = picture.stat()
        Image.new("RGB", (1280, 800), "red").save(picture)
        import os
        os.utime(picture, ns=(old.st_atime_ns, old.st_mtime_ns))
        response = await client.get(thumb, params={"filename": picture.name, "hx_run": "job2"})
        with Image.open(BytesIO(await response.read())) as image:
            assert image.getpixel((0, 0))[0] > 240
        for bad in ["../test.png", "example.civitai.info", model]:
            assert (await client.get(thumb, params={"filename": bad})).status == 404


if __name__ == "__main__":
    with TemporaryDirectory() as path:
        asyncio.run(check(Path(path)))
    print("Passed: assets, metadata, model covers, thumbnails, cache, path bounds")
