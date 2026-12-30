(()=>{
"use strict";
const $=id=>document.getElementById(id), demo=location.protocol==="file:", framed=parent!==window;
const samples=examples.map(([caption,text],i)=>({file:"example-"+i+".safetensors",name:caption,short:caption,caption,base:"SDXL",category:i===3?"加强":"画风",aliases:[],groups:[{kind:"触发词",label:caption,text}],src:landscape(i)}));
const catalogSamples=samples;
const art=examples.map((_,i)=>landscape(i,true));
const paths={
 star:"m12 2.5 2.95 6 6.65.97-4.8 4.68 1.13 6.6L12 17.63 6.07 20.75l1.13-6.6-4.8-4.68 6.65-.97Z",
 folder:"M3 6a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z M3 9h18",
 tasks:"M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1",
 image:"M3 4h18v16H3z M3 16l6-6 5 5 3-3 4 4 M16 8a1 1 0 1 0 .1 0",
 ref:"M3 8V4h4m10 0h4v4M3 16v4h4m10 0h4v-4M12 6a3 3 0 1 0 .01 6A3 3 0 0 0 12 6M6.5 18a5.6 5.6 0 0 1 11 0",
 img:"M4 4h12v4H8v8H4z M8 8h13v13H8z M8 18l5-5 4 4 2-2 2 2",
 video:"M3 5h12v14H3z M15 10l6-4v12l-6-4",
 flow:"M2 3h7v6H2z M15 15h7v6h-7z M9 6h5q4 0 4 4v5 M6 9v5q0 4 4 4h5",
 refresh:"M20 10A8 8 0 0 0 6 6L3 9m0-6v6h6M4 14a8 8 0 0 0 14 4l3-3m0 6v-6h-6",
 reset:"M4 10a8.5 8.5 0 1 1 1 7M4 4v7h7",
 history:"M3 10a9 9 0 1 1 2 8M3 4v6h6M12 7v6l4 2",
 exit:"M10 5H4v14h6M9 12h12m-5-5 5 5-5 5",
 full:"M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6",
 save:"M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5",up:"M12 16V3M6 9l6-6 6 6M4 15v5h16v-5",
 x:"M6 6l12 12M18 6 6 18",down:"M5 9l7 7 7-7",plus:"M4 12h16M12 4v16",yes:"M4 12l5 5L20 6",
 sliders:"M3 7h5m4 0h9M3 17h10m4 0h4M8 4v6h4V4zM13 14v6h4v-6z",
 spark:"M10 3q1 9 8 10-7 1-8 9-1-8-8-9 7-1 8-10zM19 2v6m-3-3h6",
 grid:"M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
 trash:"M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7",
 dice:"M3 3h18v18H3zM7 7h.1M17 7h.1M12 12h.1M7 17h.1M17 17h.1"
};
const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>';
document.querySelectorAll("[data-i]").forEach(b=>b.insertAdjacentHTML("afterbegin",icon(b.dataset.i)));
function el(tag,cls="",text=""){const n=document.createElement(tag);n.className=cls;n.textContent=text;return n}
function box(cls,...items){const x=el("div",cls);x.append(...items.filter(Boolean));return x}
const row=(...items)=>box("line",...items),space=()=>box("spacer"),hint=t=>el("small","",t),title=t=>el("strong","",t);
function button(label,fn,cls="",ic="",tip=""){
 const b=el("button",cls,label);
 if(ic)b.insertAdjacentHTML("afterbegin",icon(ic));
 if(tip)b.title=tip;
 b.onclick=fn;return b;
}
function block(name,side,content){return box("block",row(title(name),space(),side),content)}
function details(t,children,open=false){
 const x=el("details"),sm=el("summary","",t);
 sm.insertAdjacentHTML("afterbegin",icon("sliders"));x.open=open;x.append(sm,children);return x;
}
let toastTimer;
function toast(msg){
 const t=$("dialog").open?$("body"):$("toast");
 if(t===$("body")){const note=el("div","tip",msg);t.prepend(note);t.scrollTop=0;setTimeout(()=>note.remove(),3800);return}
 t.hidden=false;t.textContent=msg;clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.hidden=true,3500);
}
function notice(msg=""){$("notice").textContent=msg;$("notice").hidden=!msg}
const motion=window.HuiXingTheme;
function modal(name,...children){
 $("dialog")._artDispose?.();
 $("dialog")._history=null;
 const changed=$("dialog").open&&$("dhead").firstChild.textContent!==name;

 $("dialog").className="";$("dhead").firstChild.textContent=name;$("body").replaceChildren(...children);
 if(!$("dialog").open)$("dialog").showModal();$("body").scrollTop=0;
 if(changed)motion.enter($("body"));
}
function closeModal(){$("dialog").close()}
$("close").onclick=closeModal;
$("dialog").onclick=e=>{if(e.target===$("dialog")){const b=e.target.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closeModal()}};
const modes={image:"文生图",ref:"角色参考",img:"图生图",video:"视频",flow:"工作流"};
const user=new URLSearchParams(location.search).get("user")||"";
const storage="huixing-v1-"+(demo?"offline":user);
let mode="image",states={},info={},connected=false,job=null,flow=null,flowName="",recent=[],current=null,example=0,client=String(Date.now())+Math.random(),sock;
const ipPresets=["PLUS (high strength)","PLUS FACE (portraits)","STANDARD (medium strength)"];
const defaultNeg="low quality, blurry, bad anatomy, extra fingers, watermark, text";
const state=()=>states[mode];
const modelKey=()=>mode==="video"?"ImageOnlyCheckpointLoader":"CheckpointLoaderSimple";
function options(type,k,fallback=[]){
 const arr=YH.choices(info[type]?.input?.required?.[k]||info[type]?.input?.optional?.[k]);
 return arr.length?arr:fallback;
}
function checkpoints(){return options(modelKey(),"ckpt_name",options("CheckpointLoaderSimple","ckpt_name"))}
function loraNames(){
 const names=options("LoraLoader","lora_name");
 if(demo&&atlasRows.length&&sourceLabel!=="示例图册")return [...new Set([...atlasRows.map(x=>x.file),...names.filter(n=>!atlasItem(n))])];
 return names;
}
function initial(m,model=""){
 return {mode:m,model,params:YH.defaults(m,YH.guess(model)),style:"",positive:"",negative:defaultNeg,loras:[],image:"",preview:""};
}
let saveTimer;
function persist(){clearTimeout(saveTimer);saveTimer=setTimeout(flushState,220)}
window.addEventListener("pagehide",flushState);
function flushState(){
 try{localStorage.setItem(storage,JSON.stringify({states,recent:demo?[]:recent.slice(0,120)}))}catch{}
}
try{
 const old=JSON.parse(localStorage.getItem(storage)||"{}");if(demo)for(const item of Object.values(old.states||{}))item.image=item.preview="";recent=old.recent||[];job=old.job||null;
 for(const m in modes){const prev=old.states?.[m];states[m]=prev?{...initial(m),...prev,params:{...YH.defaults(m),...prev.params}}:initial(m)}
}catch{for(const m in modes)states[m]=initial(m)}
const pageBase=demo?new URL("file:///"):new URL("./",location.href);
const apiBase=demo?pageBase:new URL(pageBase.pathname.endsWith("/api/huixing/")?"../":"../api/",pageBase);
const url=(path,params={})=>{const x=new URL(path,apiBase);if(Object.keys(params).length)x.search=new URLSearchParams(params);return x.href};
const fileQuery=f=>({filename:f.filename,type:f.type||"output",subfolder:f.subfolder||"",...(f.run?{hx_run:f.run}:{})});
const view=f=>demo?f.src:url("view",fileQuery(f));
const thumb=f=>demo?f.src:url("huixing/thumb/local",fileQuery(f));
async function request(path,config={}){
 const headers=new Headers(config.headers);if(user)headers.set("Comfy-User",user);
 const res=await fetch(url(path),{...config,headers});
 const data=await (path.startsWith("history/")?res.text().then(window.HXCollection.parseHistory):res.json()).catch(()=>null);
 if(!res.ok||data===null){
  const err=Object.entries(data?.node_errors||{}).map(([id,x])=>id+" "+x.class_type+" · "+x.errors.map(y=>y.details||y.message).join(" ")).join("\n");
  throw Error(err||data?.error?.message||data?.error||"接口请求失败 ("+res.status+") "+path);
 }
 return data;
}
function fake(){
 const info={};const put=(name,inputs={})=>info[name]={input:{required:Object.fromEntries(Object.entries(inputs).map(([k,list])=>[k,[list]]))}};
 put("CheckpointLoaderSimple",{ckpt_name:["example-xl.safetensors","DreamScape XL.safetensors","晨雾 SD1.5.safetensors","青山 XL.safetensors"]});
 put("ImageOnlyCheckpointLoader",{ckpt_name:["svd_xt.safetensors","svd.safetensors"]});
 put("LoraLoader",{lora_name:catalogSamples.map(x=>x.file)});
 put("IPAdapterUnifiedLoader",{preset:ipPresets});put("IPAdapterAdvanced");put("CreateVideo");put("SaveVideo");
 put("KSampler",{sampler_name:["dpmpp_2m","euler","euler_ancestral","dpmpp_sde"],scheduler:["karras","normal","simple"]});
 return info;
}
function align(s){
 const video=s.mode==="video";
 const names=options(video?"ImageOnlyCheckpointLoader":"CheckpointLoaderSimple","ckpt_name",options("CheckpointLoaderSimple","ckpt_name"));
 if(!s.model&&names.length){
  s.model=video?(names.find(n=>/svd|stable.video.diffusion/i.test(n))||""):(names.find(n=>!/svd|stable.video.diffusion/i.test(n))||names[0]);
  s.params=YH.defaults(s.mode,YH.guess(s.model));
 }
 const p=s.params;p.batch=1;
 for(const [key,t,k] of [["sampler","KSampler","sampler_name"],["scheduler","KSampler","scheduler"],["sampler2","KSampler","sampler_name"],["scheduler2","KSampler","scheduler"],["preset","IPAdapterUnifiedLoader","preset"],["weightType",info.IPAdapterAdvanced?"IPAdapterAdvanced":"IPAdapter","weight_type"]]){
  const opts=options(t,k);if(opts.length&&!opts.includes(p[key]))p[key]=(key==="preset"&&opts.find(x=>x.startsWith("PLUS (")))||opts[0];
 }
 s.simpleIP=!info.IPAdapterAdvanced&&!!info.IPAdapter;
}
async function refresh(){
 $("connection").textContent="载入中";
 try{
  if(demo)info=fake();
  else{
   const common=["AnimaRefAdapter","LoadImage","UpscaleModelLoader","ImageSharpen","VAEDecodeTiled","LatentUpscaleBy","FreeU_V2","RescaleCFG","ImageScale","ImageScaleBy","CheckpointLoaderSimple","ImageOnlyCheckpointLoader","KSampler","LoraLoader","VAELoader","IPAdapterUnifiedLoader","IPAdapterAdvanced","IPAdapter","SaveVideo","CreateVideo","VideoLinearCFGGuidance","SVD_img2vid_Conditioning","SaveAnimatedWEBP"];
   const pieces=await Promise.all(common.map(k=>request("object_info/"+k).catch(()=>({}))));
   info=Object.assign({},...pieces);
   if(!info.KSampler)info=await request("object_info");
  }
  await loadAtlas();connected=true;
  Object.values(states).forEach(align);
  $("connection").textContent=demo?"0.5.1 · 预览":"慧星 0.5.1";$("connection").className=demo?"":"online";notice();
 }catch(e){connected=false;$("connection").textContent="连接失败";$("connection").className="";notice("请确认 ComfyUI 已启动，再点顶部刷新。"+e.message)}
 render();
}
function switchMode(next){
 const prev=state();prev.visited=true;mode=next;if(innerWidth<=760)window.scrollTo(0,0);
 if(["ref","img","image"].includes(next)&&!state().visited&&["ref","img","image"].includes(prev.mode)){
  const s=state();s.model=prev.model;s.style=prev.style;s.positive=prev.positive;s.negative=prev.negative;s.loras=structuredClone(prev.loras);
  s.params=YH.defaults(next,prev.params.type);align(s);
 }
 state().visited=true;notice();render(true);persist();
 if(next!==prev.mode)motion.enter($("form"));
}
$("refresh").onclick=refresh;
$("exit").onclick=()=>{
 if(boardOpen){closeBoard();return}
 if(framed&&window.yhNative)parent.postMessage("yh-close",location.origin);
 else{if(mode==="flow"&&!flow)switchMode("image");openBoard()}
};
document.addEventListener("keydown",e=>{
 if($("dialog").open)return;
 if(e.key==="Escape"&&mobileQ.matches&&!dock.hidden){foldQueue();return}
 if(e.altKey&&e.code==="KeyH"){e.preventDefault();document.activeElement?.blur?.();$("exit").click();return}
 if(boardOpen){if(e.key==="Escape")closeBoard();return}
 if(e.ctrlKey&&e.key==="Enter"&&!$("dialog").open){e.preventDefault();document.activeElement?.blur?.();$("run").click()}
});
function bind(input,obj,key,change){
 input.value=obj[key]??"";
 input.oninput=()=>{if(input.type==="number"&&(!input.value||!input.validity.valid))return;obj[key]=input.type==="number"?Number(input.value):input.value;persist()};
 input.onchange=()=>{if(input.type==="number"&&(!input.value||!input.validity.valid)){input.value=obj[key];toast("请填写允许范围和步长内的数值");return}input.oninput();change?.(obj[key])};
 return input;
}
function field(label,x,wide=false){const n=el("label","field"+(wide?" wide":""));n.append(label,x);return n}
function num(obj,key,label,min,max,step=1,cb){
 const n=el("input");Object.assign(n,{type:"number",step,min,max,required:true});bind(n,obj,key,cb);
 if(key.includes("seed"))return field(label,row(n,button("",()=>{obj[key]=YH.random();n.value=obj[key];persist()},"","dice","随机固定一个种子")),true);
 return field(label,n);
}
function select(obj,key,label,values,cb,wide=false){
 const n=el("select");
 const list=[...values];if(!list.some(x=>(Array.isArray(x)?x[0]:x)===obj[key]))list.unshift(obj[key]);
 for(const v of list){const [value,t]=Array.isArray(v)?v:[v,v];n.add(new Option(t,value))}
 bind(n,obj,key,cb);return field(label,n,wide);
}
function check(obj,key,label,fn){
 const x=el("input");x.type="checkbox";x.checked=!!obj[key];x.onchange=()=>{obj[key]=x.checked;persist();fn?.()};
 const l=el("label","check");l.append(x,label);return l;
}
function pick(accept,fn){
 const input=el("input");input.type="file";input.accept=accept;
 input.onchange=async()=>{try{if(input.files[0])await fn(input.files[0])}catch(e){toast(e.message)}};input.click();
}
function picture(src,name=""){
 const img=el("img");img.loading="lazy";img.decoding="async";img.src=src;img.alt=name;img.onerror=()=>{const x=el("span","blank");x.innerHTML=icon("image");x.title="没有预览图，可在详情页自选封面";img.replaceWith(x)};return img;
}
const clean=n=>n.split(/[\\/]/).pop().replace(/\.(safetensors|ckpt|pt|pth|bin)$/i,"");
function cover(kind,name){
 if(!name)return picture("data:,");
 const key=storage+kind+name;
 let custom;try{custom=localStorage.getItem(key)}catch{}
 if(!custom&&demo&&kind==="loras"&&!samples.some(x=>x.file===name)){const no=el("span","blank","无预览图");return no}
 const all=kind==="loras"?loraNames():checkpoints();
 return picture(custom||(demo?(kind==="loras"?samples.find(x=>x.file===name)?.src:samples[Math.max(0,all.indexOf(name))%samples.length].src)||art[0]:url("huixing/cover/local",{kind,name})),clean(name));
}
function setCover(kind,name){
 pick("image/*",async f=>{
  const img=await createImageBitmap(f),c=el("canvas"),scale=Math.min(1,640/Math.max(img.width,img.height));
  c.width=img.width*scale;c.height=img.height*scale;c.getContext("2d").drawImage(img,0,0,c.width,c.height);img.close();
  try{localStorage.setItem(storage+kind+name,c.toDataURL("image/webp",.84))}catch{throw Error("浏览器存储空间不足，请使用模型同名的本地预览图")}
  render();showCover(kind,name);
 });
}
async function showCover(kind,name){
 const img=cover(kind,name);img.className=kind==="loras"?"coverLarge compactCover":"coverLarge";img.loading="eager";
 const words=box("words");
 modal(clean(name),el("p","muted",name),img,kind==="loras"?atlasWords(name):box(""),words,row(button("自选封面",()=>setCover(kind,name),"outline","up"),button("恢复本地封面",()=>{localStorage.removeItem(storage+kind+name);render();showCover(kind,name)},"outline"),space(),button(quickTarget?"完成":"返回列表",()=>quickTarget?closeModal():gallery(kind),"link")));
 if(kind==="loras"){
  const tags=demo?[]:await request("huixing/words/local?"+new URLSearchParams({kind,name})).catch(()=>[]);
  if(tags.length)words.append(hint("本地触发词 · 点选追加"));
  for(const t of tags)words.append(button(t,()=>{if(quickAppend(atlasItem(name)?.category==="画风"?"style":"positive",t,true)!==false)closeModal()},"tinted"));
 }
}
function toggleLora(name){
 const list=state().loras,i=list.findIndex(l=>l.name===name);
 if(i>=0)list.splice(i,1);else list.push({name,enabled:true,weight:.8,clip:.8,link:true});
 persist();render();
}
function tile(kind,name,click,readOnly=false){
 const lora=kind==="loras",selected=readOnly?false:lora?state().loras.some(l=>l.name===name&&l.enabled):state().model===name;
 const b=button("",click,"tile"+(selected?" selected":""),"",name);b.append(cover(kind,name),el("b","",lora?samples.find(x=>x.file===name)?.short||clean(name):clean(name)));
 if(!readOnly&&(selected||lora)){const i=el("i");i.innerHTML=icon(selected?"yes":"plus");b.append(i)}
 return b;
}
function switchLora(name){
 const old=state().loras.find(l=>l.name===name);
 if(!old)return toggleLora(name);
 old.enabled=!old.enabled;persist();render();
}
function gallery(kind,readOnly=false){
 const lora=kind==="loras",all=lora?loraNames():checkpoints(),search=el("input"),grid=box("cards"),more=button("显示更多",()=>draw(false),"outline");
 search.placeholder="搜索名称、文件夹或触发词";search.type="search";
 let count=0;const selected=hint(""),filters=box("filters18");
 const slots=readOnly?canvasLoras(branchNodes(readNodes())):[];
 const records=all.map(name=>{
  const a=atlasItem(name)||{},short=samples.find(v=>v.file===name)?.short||"";
  const game=a.game||a.series||name.split(/[\\/]/).slice(-2,-1)[0]||"未分类";
  return {name,base:a.base||"其他",category:a.category||"其他",game,search:[name,short,a.name,game,a.category,a.base,...(a.groups||[]).map(g=>g.text)].join(" ").toLowerCase()};
 });
 const values={};
 if(lora)for(const [key,label] of [["category","类型"],["game","作品"],["base","底模"],["status","状态"]]){

  const picker=el("select");picker.setAttribute("aria-label","筛选"+label);picker.add(new Option("全部"+label,""));
  for(const value of key==="status"?["已启用","未启用"]:[...new Set(records.map(x=>x[key]))])picker.add(new Option(value,value));
  picker.onchange=()=>{values[key]=picker.value;draw()};filters.append(picker);
 }
 function draw(reset=true){
  const y=$("body").scrollTop;
  if(reset){grid.replaceChildren();count=0}
  const on=new Set((readOnly?slots:state().loras).filter(l=>l.enabled).map(l=>l.name));
  const filtered=records.filter(r=>r.search.includes(search.value.trim().toLowerCase())&&Object.entries(values).every(([k,v])=>!v||(k==="status"?(on.has(r.name)?"已启用":"未启用"):r[k])===v));
  selected.textContent=filtered.length+" 个"+(lora?" · 启用 "+on.size:"");
  if(!filtered.length)grid.append(hint("没有匹配的模型"));
  for(const {name} of filtered.slice(count,count+40)){
   const holder=box("");
   const card=tile(kind,name,()=>{
    if(lora){if(readOnly){canvasLoraPick(name,slots);return}switchLora(name);draw();return}
    const s=state();s.model=name;const type=YH.guess(name);
    if(type!==s.params.type&&mode!=="video")applySize(s,type);
    closeModal();persist();render();
   },readOnly);
   if(readOnly&&on.has(name))card.className+=" selected";
   holder.append(card,row(button("查看详情",()=>showCover(kind,name)),space(),button("",()=>setCover(kind,name),"","up","自选封面")));if(lora){const desc=atlasSummary(name);if(desc)holder.append(desc)}grid.append(holder);
  }
  count+=40;more.hidden=count>=filtered.length;
  if(reset)$("body").scrollTop=y;
 }
 let searchTimer;search.oninput=()=>{clearTimeout(searchTimer);searchTimer=setTimeout(()=>{if(grid.isConnected)draw()},120)};draw();modal(lora?"LoRA 模型库":"切换底模",row(search,selected,button("完成",closeModal,"primary")),...(lora?[catalogBar(readOnly),filters]:[]),grid,more);
}

function loraItem(l){
 const main=row(button(clean(l.name),()=>showCover("loras",l.name),"clip"),space(),check(l,"enabled","启用",()=>render()),button("",()=>toggleLora(l.name),"","x","移除"));
 function weight(key,label){
  const r=el("input"),n=el("input");r.type="range";n.type="number";
  for(const el of [r,n])Object.assign(el,{min:-5,max:5,step:.01,value:l[key]});
  r.min=-2;r.max=2;
  r.oninput=()=>{l[key]=Number(r.value);n.value=l[key];persist()};
  n.onchange=()=>{if(n.value&&n.validity.valid)l[key]=Number(n.value);n.value=r.value=l[key];n.value=l[key];persist()};
  return row(hint(label),r,n);
 }
 const model=weight("weight","模型强度"),clip=weight("clip","CLIP 强度");clip.hidden=l.link;
 model.append(check(l,"link","联动",()=>clip.hidden=l.link));
 return box("item",main,model,clip,atlasSummary(l.name),button("查看图册词组",()=>showCover("loras",l.name),"link tiny"));
}
function loras(){
 const names=loraNames(),list=state().loras.filter(l=>l.enabled),content=box("loraActive");
 if(!list.length)content.append(button("选择 LoRA 模型",()=>gallery("loras"),"outline","plus"));
 for(const cat of new Set(list.map(l=>atlasItem(l.name)?.category||"其他"))){
  const models=list.filter(l=>(atlasItem(l.name)?.category||"其他")===cat);
  const group=details(cat+" · "+models.length,box("",...models.map(l=>{
   const item=loraItem(l),image=button("",()=>showCover("loras",l.name),"qLoraPic","","查看预览与触发词");
   image.append(cover("loras",l.name));item.firstChild.prepend(image);return item;
  })),true);content.append(group);
 }
 return block("LoRA 模型 · "+list.length,row(button("我的图册",openAlbum),button("全部 "+names.length,()=>gallery("loras"),"link","grid")),content);
}

function insert(text){
 quickAppend("positive",text,true);
}
function templates(){
 const list=examples.map(([name,text])=>{
  const b=button(name,()=>{insert(text);closeModal()},"entry");b.append(hint(text));return b;
 });
 modal("添加到正面提示词",...list);
}
const promptTypes={style:"画风提示词",positive:"主要提示词",negative:"负面提示词",pair:"整组正面"};
const prefKey=storage+"-promptbook";
function readSaved(key,def){try{return JSON.parse(localStorage.getItem(key))??def}catch{return def}}
let prefs=readSaved(prefKey,{paste:"replace",entries:[]});
function storePrefs(next){
 try{localStorage.setItem(prefKey,JSON.stringify(next));prefs=next;return true}
 catch{toast("浏览器存储空间不足，请导出备份后清理空间");return false}
}
function promptSet(key,s){
 return key==="pair"?{style:s.style,positive:s.positive}:{[key]:s[key]};
}
function putText(s,key,text,append=false){
 if(typeof text!=="string")return;
 s[key]=append?YH.join(s[key],text):text;
 persist();if(s===state())render();
}
function pasteTo(s,key,text,append=prefs.paste==="append"){
 if(!text?.trim())return toast("剪贴板没有文字");
 if(s?.f){if(quickTarget?.[key]!==s)return toast("画布已切换，请重新粘贴");quickAppend(key,text,append);return}
 putText(s,key,text,append);
}
async function pastePrompt(s,key){
 try{pasteTo(s,key,await navigator.clipboard.readText())}
 catch{
  const t=el("textarea");t.placeholder="在这里按 Ctrl+V，手机可长按粘贴";
  modal("粘贴到"+promptTypes[key],el("p","muted","浏览器未允许直接读取剪贴板，可在这里手动粘贴。"),t,row(space(),button("确定",()=>{closeModal();pasteTo(s,key,t.value,false)},"primary")));
  t.focus();
 }
}
function valuesFor(entry){
 const keys=entry.kind==="pair"?["style","positive"]:[entry.kind];
 return Object.fromEntries(keys.map(k=>[k,entry.values[k]]));
}
function saveEntry(kind,entry=null){
 const data=entry?valuesFor(entry):promptSet(kind,quickValues());
 if(!entry&&Object.values(data).some(t=>t===undefined))return toast("该输入框尚未绑定，请先选择提示词节点");
 const label=el("input");label.placeholder="给这份提示词起个名字";label.maxLength=100;
 label.value=entry?.name||Object.values(data).join(" ").trim().slice(0,28);
 const content=box("fields",field("存档名称",label,true));
 for(const key of Object.keys(data)){
  const t=el("textarea");t.value=data[key];t.oninput=()=>data[key]=t.value;content.append(field(promptTypes[key],t,true));
 }
 const commit=()=>{
  if(!label.value.trim()||!Object.values(data).some(v=>v.trim()))return toast("请填写名称和提示词");
  const record={kind,name:label.value.trim(),values:{...data},at:Date.now()};
  const entries=[record,...prefs.entries.filter(e=>e!==entry)];
  if(storePrefs({...prefs,entries})){if(entry)book(kind);else{closeModal();toast("已保存 · "+record.name)}}
 };
 modal(entry?"修改存档":"保存"+promptTypes[kind],content,row(button("查看存档",()=>book(kind),"outline"),space(),button("保存",commit,"primary","save")));
 label.select();
}
function useEntry(e,append=false){
 if(quickTarget){
  const values=valuesFor(e);
  if(e.kind==="pair"&&!quickTarget.style&&quickTarget.positive){
   values.positive=YH.join(values.style,values.positive);delete values.style;
  }
  if(Object.keys(values).some(k=>!quickTarget[k]))return toast("请先绑定对应的提示词节点");
  for(const [k,v] of Object.entries(values))if(!quickWrite(k,append?YH.join(quickTarget[k].f.value,v):v))return;
  closeModal();render();toast("已写入所选节点");return;
 }
 const s=state();
 for(const [k,t] of Object.entries(valuesFor(e)))s[k]=append?YH.join(s[k],t):t;
 persist();closeModal();render();toast((append?"已追加 · ":"已载入 · ")+e.name);
}
function removeEntry(e,kind){
 if(!confirm("删除存档「"+e.name+"」？当前输入框会保留。"))return;
 if(storePrefs({...prefs,entries:prefs.entries.filter(v=>v!==e)}))book(kind);
}
function book(kind="positive"){
 const head=box("ratio"),list=box("archive"),q=el("input");q.type="search";q.placeholder="搜索名称或提示词";
 for(const [k,n] of Object.entries(promptTypes))head.append(button(n.replace("提示词",""),()=>book(k),k===kind?"active":""));
 function draw(){
  list.replaceChildren();
  const shown=prefs.entries.filter(e=>e.kind===kind&&[e.name,...Object.values(e.values)].join(" ").toLowerCase().includes(q.value.trim().toLowerCase()));
  for(const e of shown){
   const apply=button("",()=>useEntry(e),"savedText");
   apply.append(title(e.name),hint(Object.values(e.values).filter(Boolean).join("  /  ")));
   list.append(box("bookrow",apply,row(button("追加",()=>useEntry(e,true),"link"),button("修改 / 重命名",()=>saveEntry(kind,e)),button("删除",()=>removeEntry(e,kind),"danger"))));
  }
  if(!shown.length)list.append(el("p","muted",q.value?"未找到匹配的存档":"这个分类还没有存档，可以先保存当前内容。"));
 }
 q.oninput=draw;draw();
 modal("提示词存档",head,row(q,button("保存当前",()=>saveEntry(kind),"primary","plus")),el("p","muted","点存档名称替换对应输入框，点「追加」保留现有内容。整组正面同时保存画风和主要提示词。"),list);
}
function backup(){
 const a=el("a");a.href=URL.createObjectURL(new Blob([JSON.stringify({huixingPrompts:1,entries:prefs.entries},null,2)],{type:"application/json"}));
 a.download="慧星提示词存档.json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
}
async function restore(file){
 if(file.size>5000000)throw Error("存档文件过大");
 const x=JSON.parse(await file.text());
 if((x.huixingPrompts??x.yinghuiPrompts)!==1||!Array.isArray(x.entries))throw Error("请使用慧星导出的提示词存档");
 const entries=[...prefs.entries],seen=new Set(entries.map(e=>JSON.stringify([e.kind,e.name,e.values])));
 for(const e of x.entries){
  if(!e||!Object.hasOwn(promptTypes,e.kind)||typeof e.name!=="string"||!e.name.trim()||!e.values)throw Error("存档格式不完整");
  const values=valuesFor(e);
  if(!Object.values(values).every(t=>typeof t==="string"))throw Error("存档内容不完整");
  const id=JSON.stringify([e.kind,e.name,values]);
  if(!seen.has(id)){entries.push({name:e.name,kind:e.kind,values});seen.add(id)}
 }
 if(storePrefs({...prefs,entries})){settingsPanel();toast("已合并存档，重复项已跳过")}
}

window.HuiXingTheme.bind($("themeToggle"));
function settingsPanel(){
 const switches=box("ratio");
 for(const [k,label] of [["append","追加式粘贴"],["replace","覆盖式粘贴"]]){
  switches.append(button(label,()=>{if(storePrefs({...prefs,paste:k}))settingsPanel()},prefs.paste===k?"active":""));
 }
 const out=box("prefs",title("外观与主题色"),window.HuiXingTheme.panel(),title("提示词粘贴方式"),switches,hint("仅影响「粘贴」按钮。Ctrl+V、长按粘贴和手动粘贴始终覆盖。"),
  title("提示词存档 · "+prefs.entries.length+" 份"),row(button("导出备份",backup,"outline","save"),button("合并导入",()=>pick(".json",restore),"outline","up")),hint("保存在此浏览器。换电脑前可以导出一份备份。"),
  title("LoRA 图册"),hint(catalogStatus()),atlasRows.length?button("导出分类备份",exportAtlas,"link","save"):box(""),row(button("打开我的图册",openAlbum,"outline"),button("导入图册索引",()=>pick(".json",importAtlas),"outline"),button("恢复默认来源",async()=>{localStorage.removeItem(storage+"-catalog");catalogDate=0;await loadAtlas();render();settingsPanel()},"outline")),
  title("慧星 · 0.5.1"),hint("内置流程每次发送一项。暂停只暂停后续提交，已发送的任务由 ComfyUI 管理。请在等待队列清空前保持页面打开。"));
 modal("设置",out);
}
$("prefs").onclick=settingsPanel;
function prompts(key,label,target=null){
 const s=target?{[key]:target.f.value}:state(),pos=key==="positive",t=el("textarea",pos?"":"neg"),count=hint(s[key].length+" 字符");
 t.placeholder={style:"画风、画质、光影、色调…",positive:"主体、动作、服装、场景与构图…",negative:"希望避免的内容…"}[key];
 t.spellcheck=false;t.setAttribute("aria-label",label);
 if(target){
  t.value=target.f.value;
  t.onblur=t.onchange=()=>{if(t.value!==target.f.value&&!quickWrite(key,t.value))t.value=target.f.value};
  t.oninput=()=>{s[key]=t.value};
 }else bind(t,s,key);
 t.addEventListener("input",()=>count.textContent=t.value.length+" 字符");
 t.addEventListener("paste",e=>{
  const text=e.clipboardData?.getData("text/plain");
  if(!text)return;
  e.preventDefault();e.stopPropagation();
  t.value=text;
  t.dispatchEvent(new Event("input"));if(target)t.onchange();t.setSelectionRange(t.value.length,t.value.length);
 });
 const top=row(title(label),count,space(),button("粘贴",()=>pastePrompt(target?target:s,key),"link"),button("清除",()=>{t.value="";t.dispatchEvent(new Event("input"));if(target)t.onchange();t.focus()}),button("存档",()=>book(key),"link"),button("",()=>saveEntry(key),"","save","保存当前"+label));
 return box("block promptBox",top,t);
}

const openAlbum=()=>gallery("loras",onNative());
let catalogDate=0,atlasRows=[],byName=new Map(),aliases=new Map(),sourceLabel="";
function normName(n){return clean(n).normalize("NFKC").trim().toLowerCase()}
function atlasItem(name){
 const k=normName(name);
 return byName.has(k)?byName.get(k):aliases.get(k);
}
function validCatalog(a){
 return a?.schema===1&&Number.isFinite(a.updated)&&Array.isArray(a.rows)&&a.rows.length>0&&a.rows.length<=5000&&a.rows.every(r=>r&&typeof r.file==="string"&&typeof r.name==="string"&&typeof r.category==="string"&&Array.isArray(r.aliases)&&r.aliases.every(v=>typeof v==="string")&&Array.isArray(r.groups)&&r.groups.every(g=>g&&[g.kind,g.label,g.text].every(t=>typeof t==="string")));
}
function indexAtlas(a,label){
 if(!validCatalog(a))throw Error("图册格式不匹配，请使用慧星图册索引");
 atlasRows=a.rows;catalogDate=a.updated;sourceLabel=label;byName=new Map();aliases=new Map();
 const add=(map,n,r)=>{if(!n)return;const k=normName(n);map.set(k,map.has(k)&&map.get(k)!==r?null:r)};
 for(const r of a.rows){
  add(byName,r.file,r);add(aliases,r.name,r);
  for(const n of r.aliases)add(aliases,n,r);
 }
}
function combineCatalogs(primary,extra){
 if(!validCatalog(primary))return extra;
 if(!validCatalog(extra))return primary;
 const rows=new Map(primary.rows.map(r=>[normName(r.file),r]));
 for(const r of extra.rows){
  const key=normName(r.file),own=rows.get(key);
  if(!own){if(rows.size<5000)rows.set(key,r);continue}
  rows.set(key,{...own,category:own.category||r.category,base:own.base||r.base,
   game:own.game||own.series||r.game||r.series,
   groups:own.groups.length?own.groups:r.groups,aliases:[...new Set([...own.aliases,...r.aliases])]});
 }
 return {...primary,rows:[...rows.values()]};
}
function catalogStatus(){
 const all=loraNames(),matched=all.filter(n=>atlasItem(n)).length;
 if(!atlasRows.length)return "未读取到分类索引。请导入图册 JSON，模型文件不会改变。";
 return sourceLabel+" · "+atlasRows.length+" 条 · "+(demo?"预览":"本机")+"匹配 "+matched+" / "+all.length+
  (matched||!all.length?"":" · 请检查文件名或导入对应图册");
}
function catalogBar(readOnly){
 const line=row(hint(catalogStatus()),space(),button("导入分类",()=>pick(".json",async f=>{await importAtlas(f);gallery("loras",readOnly)}),"outline","up"));
 line.className+=" hxCatalog";
 if(atlasRows.length)line.append(button("备份",exportAtlas,"link","save"));
 return line;
}
function exportAtlas(){
 const json=JSON.stringify({schema:1,updated:catalogDate,rows:atlasRows},null,0);
 const a=el("a");a.href=URL.createObjectURL(new Blob([json],{type:"application/json"}));
 a.download="HuiXing-LoRA-"+atlasRows.length+".json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
}
function updateAtlas(a,label){
 if(!validCatalog(a))throw Error("索引内容不完整，原分类已保留");
 const current=readSaved(storage+"-catalog",null);
 const next=combineCatalogs(a,current);
 localStorage.setItem(storage+"-catalog",JSON.stringify(next));
 indexAtlas(next,label);render();toast("图册已更新 · "+next.rows.length+" 条");
}
async function importAtlas(file){
 if(file.size>8000000)throw Error("图册文件过大");
 const data=JSON.parse((await file.text()).replace(/^\uFEFF/,""));
 updateAtlas(data,"手动导入");settingsPanel();
}
let atlasRead=0;
async function loadAtlas(){
 const pending=++atlasRead;
 let previous=null;
 if(!demo){
  const old=readSaved("yh-v1-"+user+"-catalog",null);
  if(validCatalog(old))previous=old;
  if(["localhost","127.0.0.1","[::1]"].includes(location.hostname)){
   try{
    const legacy=await request("yinghui/catalog/local",{cache:"no-store",signal:AbortSignal.timeout(2200)});
    if(validCatalog(legacy))previous=combineCatalogs(previous,legacy);
   }catch{}
   try{
    const backup=await request("huixing/catalog/local",{cache:"no-store",signal:AbortSignal.timeout(2200)});
    if(validCatalog(backup))previous=combineCatalogs(previous,backup);
   }catch{}
  }
 }
 if(pending!==atlasRead)return;
 const current=readSaved(storage+"-catalog",null);
 const merged=combineCatalogs(current,previous);
 if(validCatalog(merged)){
  const own=validCatalog(current);
  indexAtlas(merged,own?(previous?"本机与旧版图册":"本地图册"):"恢复图册");
 }else if(demo)indexAtlas({schema:1,updated:1,rows:catalogSamples},"示例图册");
 else{atlasRows=[];byName.clear();aliases.clear();catalogDate=0;sourceLabel=""}
}
function atlasSummary(name){
 const item=atlasItem(name);
 if(!item)return null;
 const g=item.groups.find(g=>g.kind==="触发词")||item.groups[0];
 const b=button((item.category==="角色"?"角色 · ":"")+(g?.text||"图册未登记触发词"),()=>showCover("loras",name),"tagline","",g?.text||item.name);
 return b;
}
function atlasWords(name){
 const item=atlasItem(name),groups=item?.groups||[],node=box("atlasWords");
 if(!item)return hint("未匹配图册，可查看本地触发词。");
 node.append(row(el("span","tag",item.category),title(item.name),space(),button("返回模型库",openAlbum,"link")));
 if(!groups.length){node.append(hint("当前条目没有登记提示词。"));return node}
 const tabs=box("ratio"),area=box("phrases");
 const kinds=[...new Set(groups.map(g=>g.kind))];
 function draw(kind){
  tabs.replaceChildren(...kinds.map(k=>button(k,()=>draw(k),kind===k?"active":"")));
  area.replaceChildren();
  for(const g of groups.filter(x=>x.kind===kind)){
   const block=box("phrase",title(g.label),el("div","wordtext",g.text));
   if(kind!=="推荐参数"){
    const use=key=>{
     if(quickTarget){if(quickAppend(key,g.text,true))toast("已追加到画布提示词");return}
     if(!state().loras.some(l=>l.name===name&&l.enabled))switchLora(name);
     putText(state(),key,g.text,true);
     toast("已追加到"+promptTypes[key]);
    };
    const isStyle=item.category==="画风";
    block.append(row(button("加入主要词",()=>use("positive"),isStyle?"outline":"tinted"),button("加入画风词",()=>use("style"),isStyle?"tinted":"outline"),button("复制",async()=>{try{await navigator.clipboard.writeText(g.text);toast("已复制")}catch{toast("请选中文字手动复制")}})));
   }
   area.append(block);
  }
 }
 draw(kinds[0]);node.append(tabs,area,hint("点击加入会同时选中该 LoRA。不同服装请按需单独使用。"));return node;
}

async function upload(f){
 if(!f.type.startsWith("image/"))throw Error("请选择图片文件");
 if(demo)return {image:f.name,preview:URL.createObjectURL(f)};
 const fd=new FormData();fd.append("image",f,f.name||"reference.png");fd.append("type","input");fd.append("subfolder","HuiXing");
 const r=await request("upload/image",{method:"POST",body:fd});
 return {image:[r.subfolder,r.name].filter(Boolean).join("/"),preview:view({filename:r.name,subfolder:r.subfolder,type:"input"})};
}
let uploads=0,uploading=false;
async function assignFile(s,f){
 uploading=true;runState();
 const serial=++uploads;
 try{
  notice("正在载入图片…");
  const x=await upload(f);
  if(serial!==uploads||("backend" in s&&s!==currentRef)){
   if(x.preview?.startsWith("blob:"))URL.revokeObjectURL(x.preview);return
  }
  if(demo&&s.preview.startsWith("blob:"))URL.revokeObjectURL(s.preview);
  Object.assign(s,x);persist();render();notice()
 }catch(e){if(serial===uploads)notice("图片上传失败 · "+e.message)}
 finally{if(serial===uploads){uploading=false;runState()}}
}
function dropzone(){
 const s=state(),ref=mode==="ref";
 const b=button("",()=>pick("image/*",f=>assignFile(s,f)),"drop");
 if(s.image)b.append(picture(s.preview,s.image),hint("点击更换 · "+s.image.split("/").pop()));
 else {b.innerHTML=icon("up");b.append(title(ref?"上传角色参考图":mode==="video"?"上传视频首帧":"上传原图"),hint("点击选择、拖放或粘贴图片"))}
 b.ondragover=e=>e.preventDefault();b.ondrop=e=>{e.preventDefault();if(e.dataTransfer.files[0])assignFile(s,e.dataTransfer.files[0])};
 return block(ref?"角色参考图":mode==="video"?"视频首帧":"重绘原图",s.image&&button("移除",()=>{uploads++;uploading=false;s.image=s.preview="";notice();persist();render()}),b);
}
document.addEventListener("paste",e=>{if(["img","video","ref"].includes(mode)&&!$("dialog").open&&e.clipboardData.files[0]){e.preventDefault();assignFile(state(),e.clipboardData.files[0])}});
// A reference belongs to the current canvas and sampler, never to another tab.
const refSlots=new Map();
let currentRef=null,refBox=null;
function promptOf(nodes){
 return Object.fromEntries(nodes.filter(n=>!n.fields.some(f=>f.label==="节点状态"&&f.value===2)).map(n=>{
  const inputs=Object.fromEntries(n.fields.filter(f=>f.key&&!f.nativeOnly&&!f.absent&&!f.key.startsWith("$")).map(f=>[f.key,f.value]));
  for(const l of n.links)inputs[l.name]=[l.from,l.port??0];
  return [n.id,{class_type:n.type,inputs}];
 }));
}
function refStatus(r){
 if(r.issue)return r.issue;
 if(demo)return "";
 if(!connected)return "正在检查本机节点，请等待连接完成";
 if(r.backend==="anima"&&!info.AnimaRefAdapter)return "未检测到 AnimaRefAdapter。请将安装包中的 ComfyUI-Anima-Ref-Adapter 放进 custom_nodes，重启 ComfyUI。";
 if(r.backend==="ip"&&(!info.IPAdapterUnifiedLoader||!(info.IPAdapterAdvanced||info.IPAdapter)))return "未检测到 IP-Adapter Plus，请安装并配置适合底模的 IP-Adapter 和 CLIP Vision 权重。";
 return "";
}
function releaseRef(r){
 if(r.preview?.startsWith("blob:"))URL.revokeObjectURL(r.preview);
 r.preview=r.image="";
}
function useReference(){
 if(!currentRef){notice("请先选中使用空白潜空间的文生图采样器");return}
 currentRef.enabled=true;render();refBox?.scrollIntoView?.({block:"nearest"});
}
function inlineReference(parent,graph){
 const targets=YH.referenceTargets(graph);
 if(!targets.length){
  if(Object.values(graph).some(n=>/^(KSampler|KSamplerAdvanced)$/.test(n.class_type))){
   parent.append(hint("当前分区没有直连空白潜空间的文生图采样器。请切换到文生图分区开启角色参考。"));
  }
  return;
 }
 const scope=onNative()?(canFile()?"file:"+localId:"tab:"+canvasToken.key):mode==="flow"?"api:"+flowSerial:"builtin";
 const key=JSON.stringify([scope,targets.map(x=>[x.id,x.name,x.issue,x.backend])]);
 let r=refSlots.get(key);
 if(!r){
  const t=targets.find(x=>!x.issue)||targets[0];
  r={...t,enabled:false,image:"",preview:"",strength:1,guidance:4.5,end:1,weight:.8};
  refSlots.set(key,r);
  if(refSlots.size>32){const old=refSlots.keys().next().value;releaseRef(refSlots.get(old));refSlots.delete(old)}
 }
 currentRef=r;
 const panel=box("hxReference"),head=row(title("角色参考"),el("span","tag",r.backend==="anima"?"Anima":r.backend==="ip"?"IP-Adapter":"检查模型"),space(),check(r,"enabled","启用",()=>{notice();render()}));
 panel.append(head);
 if(r.enabled){
  if(targets.length>1)panel.append(select(r,"id","目标采样器",targets.map(x=>[x.id,"#"+x.id+" · "+x.name]),id=>{Object.assign(r,targets.find(x=>x.id===id));render()},true));
  const issue=refStatus(r);
  if(issue)panel.append(box("tip",issue));
  else{
   const b=button("",()=>pick("image/*",file=>{if(r===currentRef&&r.enabled)return assignFile(r,file)}),"drop");
   if(r.image)b.append(picture(r.preview,r.image),hint("点击更换 · "+r.image.split("/").pop()));
   else b.append(title("添加角色参考图"),hint("点击选择、拖入或粘贴图片"));
   b.ondragover=e=>e.preventDefault();
   b.ondrop=e=>{e.preventDefault();e.stopPropagation();const file=e.dataTransfer.files[0];if(file)assignFile(r,file)};
   panel.append(b);
   if(r.image)panel.append(button("移除图片",()=>{releaseRef(r);render()},"link"));
   const controls=box("fields");
   if(r.backend==="anima"){
    controls.append(num(r,"strength","参考强度",0,2,.05),num(r,"guidance","参考引导",0,20,.1));
   }else controls.append(num(r,"weight","参考权重",0,2,.05));
   controls.append(num(r,"end","引导结束比例",.01,1,.01));
   panel.append(controls,hint("沿用当前提示词、LoRA 和尺寸，从空白画布生成。仅对慧星提交的任务生效。"));
   if(demo)panel.append(hint("预览版只模拟任务，不能检查电脑上的节点。"));
   else if(r.backend==="anima")panel.append(hint("首次使用若缺少 v2 权重，参考插件会从 Hugging Face 下载。参考引导设为 1 可减少计算。"));
  }
 }
 refBox=panel;parent.append(panel);
}
function linkedGraph(graph,r){
 if(!r?.enabled)return graph;
 const problem=refStatus(r);if(problem)throw Error(problem);
 return YH.addReference(graph,r,demo?null:info);
}
document.addEventListener("paste",e=>{
 const f=e.clipboardData?.files?.[0];
 if(f&&currentRef?.enabled&&!$("dialog").open&&!refStatus(currentRef)){e.preventDefault();assignFile(currentRef,f)}
});
let flowSerial=0;
function reference(){
 const p=state().params,opts=options("IPAdapterUnifiedLoader","preset",ipPresets);
 const items=opts.filter(v=>/PLUS \(|PLUS FACE|^STANDARD/.test(v));
 const buttons=box("ratio");
 for(const v of items)buttons.append(button(v.includes("FACE")?"面部特征":v.startsWith("STANDARD")?"轻度参考":"整体外观",()=>{p.preset=v;persist();render()},p.preset===v?"active":""));
 const tip=hint("参考人物外观，动作和场景用提示词描述。建议上传单人图，面部放在画面中央。");
 const out=box("",buttons,tip);out.style.marginTop="10px";tip.style.display="block";tip.style.marginTop="7px";
 if(!info.IPAdapterUnifiedLoader||!(info.IPAdapterAdvanced||info.IPAdapter)){
  const missing=box("tip","缺少 ComfyUI_IPAdapter_plus。请在 Manager 中安装，配置对应底模的 IP-Adapter 和 CLIP Vision 权重后重启。");
  missing.style.marginTop="8px";out.append(missing);
 }
 return out;
}
function applySize(s,type){
 const base=YH.defaults(s.mode,type);for(const k of ["type","width","height","cfg"])s.params[k]=base[k];persist();
}
function params(){
 const s=state(),p=s.params,v=mode==="video",fields=(...items)=>box("fields",...items);
 const n=(k,l,min,max,step=1)=>num(p,k,l,min,max,step),sel=(k,l,arr,full=false)=>select(p,k,l,arr,null,full);
 const main=box("");
 if(mode==="ref"){
  const type=s.simpleIP?"IPAdapter":"IPAdapterAdvanced";
  main.append(fields(sel("preset","参考模型",options("IPAdapterUnifiedLoader","preset",ipPresets),true),
   n("weight","参考强度",0,3,.01),sel("weightType","权重类型",options(type,"weight_type",["linear"])),
   n("start","开始比例",0,1,.01),n("end","结束比例",0,1,.01),
   !s.simpleIP&&sel("combine","特征合并",options(type,"combine_embeds",["concat"])),
   !s.simpleIP&&sel("scaling","特征缩放",options(type,"embeds_scaling",["V only"]))));
 }
 if(v){
  const sizeButtons=box("ratio wide");
  for(const [x,y] of [[768,512],[1024,576],[512,768]]){
   sizeButtons.append(button(x+" × "+y,()=>{p.width=x;p.height=y;persist();render()},p.width===x&&p.height===y?"active":""));
  }
  main.append(fields(sizeButtons));
  const formats=[["webp","动态 WebP"]];if(info.SaveVideo&&info.CreateVideo)formats.push(["mp4","MP4 · H.264"]);
  main.append(fields(n("frames","帧数",1,4096),n("fps","每秒帧数",1,120),n("motion","运动幅度",0,1023),n("aug","增强噪声",0,10,.01),n("mincfg","最低 CFG",0,100,.1),sel("format","输出格式",formats),n("quality","WebP 质量",0,100)));
 }else{
  const r=box("ratio wide");
  for(const [name,x,y] of [["1:1",1,1],["2:3",2,3],["3:2",3,2],["9:16",9,16],["16:9",16,9]]){
   r.append(button(name,()=>{
    const base=YH.defaults(mode,p.type).width;
    p.width=Math.round(base*Math.sqrt(x/y)/64)*64;p.height=Math.round(base*Math.sqrt(y/x)/64)*64;
    persist();render();
   },Math.abs(p.width/p.height-x/y)<.045?"active":""));
  }
  main.append(fields(select(p,"type","底模预设 · 修改时重设宽高与 CFG",[["auto","通用 · 768"],["xl","SDXL / Illustrious · 1024"],["sd15","SD 1.5 · 512"]],v=>{applySize(s,v);render()},true),r));
 }
 function sampler(suffix){
  return fields(n("steps"+suffix,"采样步数",1,10000),n("cfg"+suffix,"提示词引导 CFG",0,100,.1),
   sel("sampler"+suffix,"采样器",options("KSampler","sampler_name")),sel("scheduler"+suffix,"调度器",options("KSampler","scheduler")),
   n("denoise"+suffix,"降噪强度",0,1,.01),n("seed"+suffix,"种子 · -1 每次随机",-1,Number.MAX_SAFE_INTEGER));
 }
 main.append(fields(n("width","宽度 · px",64,16384,8),n("height","高度 · px",64,16384,8),!v&&n("clipSkip","CLIP 跳层 · 0 跟随模型",0,24),
  !v&&sel("vae","VAE",[["","底模自带"],...options("VAELoader","vae_name")],true),
  mode==="img"&&sel("scale","缩放算法",["lanczos","bicubic","area","bilinear","nearest-exact"]),
  mode==="img"&&sel("crop","原图适配",[["center","居中裁切"],["disabled","拉伸"]])
 ),sampler(""));
 if(!v){
  const second=box("",fields(sel("refiner","第二阶段底模 · 需兼容潜空间和 LoRA",[["","沿用第一阶段"],...checkpoints()],true),n("factor","放大倍数",.1,8,.1)),sampler("2"));second.hidden=!p.second;
  main.append(fields(check(p,"second","启用二次重绘",()=>second.hidden=!p.second)),second);
 }
 return main;
}
async function fullInfo(){
 if(!demo)info=await request("object_info");
}
async function loadFlow(data,name){
 const g=YH.parse(data);await fullInfo();
 flowSerial++;quickTab="quick";flow=g;flowName=name;notice();render(true);
}
window.addEventListener("message",async e=>{
 if(!framed||e.source!==parent||e.origin!==location.origin)return;
 if(e.data?.yhMode&&boardOpen)closeBoard();
 if(e.data?.yhProgress){onEvent(e.data.yhProgress.type,e.data.yhProgress.data);return}
 try{if(Object.hasOwn(modes,e.data?.yhMode))switchMode(e.data.yhMode);if(e.data?.yhError)throw Error(e.data.yhError);if(e.data?.yhGraph)syncCanvas(true)}catch(err){notice(err.message)}
});
async function acceptJSON(f){
 if(f.size>16e6)throw Error("工作流文件过大");
 const data=JSON.parse(await f.text(),(k,v,ctx)=>{
  if(canFile()&&typeof v==="number"&&Number.isInteger(v)&&!Number.isSafeInteger(v)&&ctx?.source&&String(v)!==ctx.source)throw Error("文件中有超长整数，为保留种子精度请用本机原画布打开");
  return v;
 });
 if(canFile()&&Array.isArray(data?.nodes)&&data.nodes.length){loadCanvasFile(data,f.name);return}
 const entry=data?.extra?.huixing;
 if(!data?.nodes?.length&&entry?.version===1 && Object.hasOwn(modes,entry.mode)){nativeMode=false;switchMode(entry.mode);return}
 await loadFlow(data,f.name);switchMode("flow");
}
window.addEventListener("dragover",e=>{if(e.dataTransfer.types.includes("Files"))e.preventDefault()});
window.addEventListener("drop",async e=>{
 const f=e.dataTransfer?.files?.[0];if(!f)return;
 e.preventDefault();
 if(!/\.json$/i.test(f.name))return;
 e.stopPropagation();
 try{if(boardOpen)closeBoard();await acceptJSON(f)}catch(err){notice(err.message)}
},true);
const nodeNames={
 CheckpointLoaderSimple:"基础模型",ImageOnlyCheckpointLoader:"视频模型",CLIPTextEncode:"文本编码",CLIPSetLastLayer:"CLIP 跳层",LoraLoader:"加载 LoRA",VAELoader:"加载 VAE",VAEEncode:"VAE 编码",VAEDecode:"VAE 解码",VAEDecodeTiled:"分块解码",EmptyLatentImage:"空白潜空间",KSampler:"采样器",LatentUpscaleBy:"潜空间放大",SaveImage:"保存图片",PreviewImage:"预览图片",ImageScale:"图像缩放",ImageScaleBy:"按比例缩放",ImageSharpen:"图像锐化",ImageUpscaleWithModel:"模型放大",UpscaleModelLoader:"放大模型",LoadImage:"载入图片",RepeatLatentBatch:"潜空间批次",SaveAnimatedWEBP:"保存动态 WebP",SaveVideo:"保存视频",CreateVideo:"合成视频",IPAdapterUnifiedLoader:"参考模型",IPAdapterAdvanced:"角色特征",IPAdapter:"角色参考",RescaleCFG:"CFG 重缩放",SVD_img2vid_Conditioning:"视频条件",VideoLinearCFGGuidance:"视频引导",StringConcatenate:"合并文本"
};
const keyNames={ckpt_name:"模型文件",model_name:"放大模型",text:"提示词",width:"宽度",height:"高度",batch_size:"批量",lora_name:"LoRA 名称",strength_model:"模型强度",strength_clip:"CLIP 强度",stop_at_clip_layer:"CLIP 停止层",vae_name:"VAE 文件",seed:"种子",steps:"采样步数",cfg:"引导系数 CFG",sampler_name:"采样算法",scheduler:"调度器",denoise:"降噪强度",upscale_method:"缩放算法",scale_by:"缩放倍数",filename_prefix:"保存路径前缀",image:"输入图片",tile_size:"分块大小",overlap:"重叠像素",temporal_size:"时间分块",temporal_overlap:"时间重叠",sharpen_radius:"锐化半径",sigma:"标准差",alpha:"锐化强度",multiplier:"倍率",clip:"文本编码器",model:"模型",positive:"正面条件",negative:"负面条件",latent_image:"潜空间",samples:"采样结果",images:"图像",string_a:"画风提示词",string_b:"主要提示词",delimiter:"分隔符",weight:"权重",weight_type:"权重类型",start_at:"开始比例",end_at:"结束比例",fps:"帧率",video_frames:"帧数",motion_bucket_id:"运动幅度",augmentation_level:"增强噪声",min_cfg:"最小 CFG",preset:"预设",format:"格式",quality:"质量",codec:"编码",lossless:"无损",method:"编码方式",control_after_generate:"生成后的种子策略",noise_seed:"噪声种子",crop:"裁切",steps2:"第二阶段步数"};
let nativeMode=demo&&new URLSearchParams(location.search).get("canvas")!=="0";
const onNative=()=>nativeMode&&mode==="image"&&(canFile()||!!window.yhNative);
const isLink=(g,v)=>Array.isArray(v)&&v.length===2&&typeof v[0]==="string"&&Number.isInteger(v[1])&&Object.hasOwn(g,v[0]);
const pairUp=a=>(a||[]).map(v=>Array.isArray(v)?v:[v,String(v)]);
const scaleMethods=["nearest-exact","bilinear","area","bicubic","lanczos"];
function control(obj,key,label,opts={}){
 return {key,label,value:obj[key],...opts,get(){return obj[key]},save(v){obj[key]=v;this.value=v;persist()}};
}
function injected(s,kind,key,edit,spec){
 const p=s.params,sel=YH.choices(spec),m=spec?.[1]||{},title=keyNames[key]||key;
 function f(obj,k,choices=[],min=m.min,max=m.max,step=spec?.[0]==="INT"?1:"any",label=title){
  return control(obj,k,label,{choices:pairUp(sel.length?sel:choices),min,max,step});
 }
 if(kind==="CLIPTextEncode")return edit.negative?[control(s,"negative","负面提示词",{large:true})]:[control(s,"style","画风提示词",{large:true}),control(s,"positive","主要提示词",{large:true})];
 if(edit.lora){
  const l=edit.lora;
  if(key==="lora_name")return [f(l,"name",loraNames()),control(l,"link","模型与 CLIP 强度联动",{structure:true})];
  if(key==="strength_clip"&&l.link)return [];
  return [f(l,key==="strength_model"?"weight":"clip",[],-100,100)];
 }
 if(key==="ckpt_name")return [f(edit.second?p:s,edit.second?"refiner":"model",checkpoints())];
 if(kind==="KSampler"){
  const k=(key==="sampler_name"?"sampler":key)+(edit.suffix||"");
  const limit={seed:[-1,Number.MAX_SAFE_INTEGER,1],steps:[1,10000,1],cfg:[0,100,"any"],denoise:[0,1,"any"]};
  const item=f(p,k,options(kind,key),...(limit[key]||[]));
  if(key==="seed")item.label="种子 · -1 随机";
  return [item];
 }
 if(key==="stop_at_clip_layer")return [control(p,"clipSkip","跳过层数",{min:1,max:24,step:1})];
 if(kind==="LoadImage")return [{label:"输入图片",file:true,value:s.image,upload:file=>assignFile(s,file)}];
 const k=({tile_size:"tile",temporal_size:"temporal",temporal_overlap:"temporalOverlap",batch_size:"batch",amount:"batch",filename_prefix:"prefix",vae_name:"vae",weight_type:"weightType",start_at:"start",end_at:"end",embeds_scaling:"scaling",combine_embeds:"combine",min_cfg:"mincfg",motion_bucket_id:"motion",augmentation_level:"aug",video_frames:"frames",lossless:"webpLossless",method:"webpMethod",model_name:"upscaler",sharpen_radius:"sharpenRadius",
  scale_by:kind==="LatentUpscaleBy"?"factor":"resizeFactor",upscale_method:kind==="LatentUpscaleBy"?"latentMethod":kind==="ImageScaleBy"?"resizeMethod":"scale"})[key]||key;
 const enums={vae:options("VAELoader","vae_name"),upscaler:options("UpscaleModelLoader","model_name"),scale:scaleMethods,resizeMethod:scaleMethods,latentMethod:["nearest-exact","bilinear","area","bicubic","bislerp"],crop:["center","disabled"],preset:options("IPAdapterUnifiedLoader","preset",ipPresets),webpMethod:["default","fastest","slowest"],codec:["h264","auto"],format:["mp4","webp"],combine:["concat","add","subtract","average","norm average"],scaling:["V only","K+V","K+V w/ C penalty","K+mean(V) w/ C penalty"],weightType:["linear","ease in","ease out","ease in-out"]};
 const limits={width:[64,16384,8],height:[64,16384,8],batch:[1,64,1],tile:[64,4096,32],overlap:[0,4096,32],temporal:[8,4096,1],temporalOverlap:[0,4096,1],sharpenRadius:[1,31,1],sigma:[.1,10],alpha:[0,5],resizeFactor:[.01,8],factor:[.1,8],start:[0,1],end:[0,1],fps:[1,120,1],motion:[0,1023,1],frames:[1,4096,1],quality:[0,100,1],multiplier:[0,1]};
 const c=f(p,k,enums[k],...(limits[k]||[]));
 if(k==="format"){c.choices=pairUp(["mp4","webp"]);c.structure=true}
 return [c];
}
function apiField(node,key,value,missing=false){
 const spec=YH.spec(info,node,key),meta=spec?.[1]||{},choices=YH.choices(spec);
 const f=control(node.inputs,key,keyNames[key]||key,{large:!!meta.multiline||key==="text",choices:pairUp(choices),step:spec?.[0]==="INT"?1:"any",min:meta.min,max:meta.max});
 if(missing){
  f.absent=true;f.value=meta.default??choices[0]??({INT:0,FLOAT:0,BOOLEAN:false,STRING:""}[spec?.[0]]??null);
 }
 if(key==="image"&&node.class_type==="LoadImage"){f.file=true;f.upload=async file=>{node.inputs[key]=(await upload(file)).image}}
 return f;
}
function describeGraph(g,isApi=false){
 return Object.entries(g).map(([id,n])=>{
  const type=n.class_type,edit=n.edit||{},fields=[],links=[];
  let name=n._meta?.title||nodeNames[type]||type;
  if(!isApi){
   if(type==="CLIPTextEncode")name=edit.negative?"负面提示词":"正面提示词";
   if(type==="KSampler")name=edit.suffix?"二次采样":"主采样器";
   if(edit.second)name="二阶段 · "+name;
  }
  for(const [key,v] of Object.entries(n.inputs)){
   if(isLink(g,v))links.push({from:String(v[0]),name:key,port:v[1]});
   else if(isApi)fields.push(apiField(n,key,v));
   else fields.push(...injected(state(),type,key,edit,YH.spec(info,n,key)));
  }
  if(isApi){
   const schema=info[type]?.input||{};
   for(const [key,def] of Object.entries({...schema.required,...schema.optional})){
    if(Object.hasOwn(n.inputs,key)||def?.[1]?.forceInput)continue;
    if(["INT","FLOAT","STRING","BOOLEAN"].includes(def?.[0])||YH.choices(def).length)fields.push(apiField(n,key,null,true));
   }
  }
  return {id,name,type,fields,links};
 });
}
function graphNodes(){
 if(onNative()){
  const nodes=canFile()?readCanvasDoc(offlineCanvas()):window.yhNative.scan();
  return classifyCanvas(nodes,canFile()?offlineCanvas():nodes.layout);
 }
 if(mode==="flow")return flow?describeGraph(flow,true):[];
 return describeGraph(YH.build(state(),true));
}
function nodeExtras(){
 const s=state(),p=s.params,items=[];
 const set=(key,label,values,initial)=>{
  const x=control(p,key,label,{choices:pairUp(values),structure:true});
  if(initial!==undefined)x.value=initial;
  items.push(x);
 };
 if(mode!=="video"){
  set("clipSkip","CLIP 跳层",[[0,"关闭"],...Array.from({length:24},(_,i)=>i+1)]);
  set("vae","外部 VAE",[["","底模自带"],...options("VAELoader","vae_name",demo?["sdxl_vae.safetensors","vae-ft-mse.safetensors"]:[])]);
  set("freeU","FreeU V2 · 特征增强");
  set("rescale","Rescale CFG · 引导重缩放");
  set("second","二次重绘");
  if(p.second){set("refiner","第二阶段模型",[["","沿用第一阶段"],...checkpoints()]);items.push(control(p,"factor","潜空间倍率 · 1 关闭",{min:.1,max:8,structure:true}))}
  set("upscaler","超分辨率模型",[["","关闭"],...options("UpscaleModelLoader","model_name",demo?["4x-UltraSharp.pth","RealESRGAN_x2plus.pth"]:[])]);
  set("resizeOutput","输出尺寸缩放");
  set("sharpen","锐化");
  set("previewOnly","只预览，不写入输出目录");
 }else set("format","视频输出格式",info.CreateVideo&&info.SaveVideo?["webp","mp4"]:["webp"]);
 set("decodeTiled","VAE 分块解码");
 for(const l of s.loras)items.push(control(l,"enabled","LoRA · "+clean(l.name),{structure:true}));
 return items;
}


const widgetMap={UnetLoaderGGUF:"unet_name",CLIPLoaderGGUF:"clip_name type",Wan22ImageToVideoLatent:"width height length batch_size",CreateVideo:"fps",SaveVideo:"filename_prefix format codec",ModelSamplingSD3:"shift",IPAdapterUnifiedLoader:"preset",IPAdapterAdvanced:"weight weight_type combine_embeds start_at end_at embeds_scaling",
 CheckpointLoaderSimple:"ckpt_name",ImageOnlyCheckpointLoader:"ckpt_name",CLIPTextEncode:"text",CLIPTextEncodeSDXL:"width height crop_w crop_h target_width target_height text_g text_l",StringConcatenate:"string_a string_b delimiter",
 LoraLoader:"lora_name strength_model strength_clip",LoraLoaderModelOnly:"lora_name strength_model",CLIPSetLastLayer:"stop_at_clip_layer",VAELoader:"vae_name",UNETLoader:"unet_name weight_dtype",CLIPLoader:"clip_name type device",DualCLIPLoader:"clip_name1 clip_name2 type device",
 EmptyLatentImage:"width height batch_size",EmptySD3LatentImage:"width height batch_size",KSampler:"seed control_after_generate steps cfg sampler_name scheduler denoise",KSamplerAdvanced:"add_noise noise_seed control_after_generate steps cfg sampler_name scheduler start_at_step end_at_step return_with_leftover_noise",
 KSamplerSelect:"sampler_name",BasicScheduler:"scheduler steps denoise",RandomNoise:"noise_seed control_after_generate",FluxGuidance:"guidance",CFGGuider:"cfg",LatentUpscaleBy:"upscale_method scale_by",
 VAEDecodeTiled:"tile_size overlap temporal_size temporal_overlap",SaveImage:"filename_prefix",ImageScale:"upscale_method width height crop",ImageScaleBy:"upscale_method scale_by",ImageSharpen:"sharpen_radius sigma alpha",UpscaleModelLoader:"model_name",FreeU_V2:"b1 b2 s1 s2",RescaleCFG:"multiplier",LoadImage:"image upload"
};
Object.assign(keyNames,{length:"帧数",shift:"采样偏移",unet_name:"扩散模型",clip_name:"CLIP 文件",clip_name1:"CLIP 文件 1",clip_name2:"CLIP 文件 2",guidance:"引导强度",add_noise:"添加噪声",start_at_step:"起始步",end_at_step:"结束步",return_with_leftover_noise:"保留剩余噪声",weight_dtype:"权重精度",text_g:"全局提示词",text_l:"局部提示词"});
const sampleCanvas={"id":"0674d6a4-509d-4dba-a46e-ab8e13641035","revision":0,"last_node_id":55,"last_link_id":53,"nodes":[{"id":1,"type":"Fast Groups Muter (rgthree)","pos":[0,-330],"size":[460,205],"flags":{},"order":0,"mode":0,"inputs":[],"outputs":[{"name":"OPT_CONNECTION","type":"*","links":[]}],"title":"模式选择 · 仅开启一套","properties":{"matchTitle":"^0[1-4]","matchColors":"","showNav":true,"showAllGraphs":false,"sort":"position","customSortAlphabet":"","toggleRestriction":"always one"}},{"id":2,"type":"MarkdownNote","pos":[500,-330],"size":[850,205],"flags":{},"order":1,"mode":0,"inputs":[],"outputs":[],"title":"四合一使用说明","properties":{"Node name for S&R":"MarkdownNote"},"widgets_values":["## 模式选择\n每次只启用一个分区，按需选择本机模型和输入图像。"]},{"id":3,"type":"UNETLoader","pos":[0,0],"size":[335,100],"flags":{},"order":2,"mode":0,"inputs":[],"outputs":[{"name":"MODEL","type":"MODEL","links":[1],"slot_index":0}],"title":"Anima Base v1.0","properties":{"Node name for S&R":"UNETLoader"},"widgets_values":["anima-base-v1.0.safetensors","default"]},{"id":4,"type":"CLIPLoader","pos":[0,125],"size":[335,125],"flags":{},"order":3,"mode":0,"inputs":[],"outputs":[{"name":"CLIP","type":"CLIP","links":[2,3],"slot_index":0}],"title":"Qwen 文本编码器","properties":{"Node name for S&R":"CLIPLoader"},"widgets_values":["qwen_3_06b_base.safetensors","stable_diffusion","default"]},{"id":5,"type":"VAELoader","pos":[0,275],"size":[335,85],"flags":{},"order":4,"mode":0,"inputs":[],"outputs":[{"name":"VAE","type":"VAE","links":[9],"slot_index":0}],"title":"Anima VAE","properties":{"Node name for S&R":"VAELoader"},"widgets_values":["qwen_image_vae.safetensors"]},{"id":6,"type":"Power Lora Loader (rgthree)","pos":[0,385],"size":[335,245],"flags":{},"order":5,"mode":0,"inputs":[{"name":"model","type":"MODEL","link":1},{"name":"clip","type":"CLIP","link":null}],"outputs":[{"name":"MODEL","type":"MODEL","links":[4],"slot_index":0},{"name":"CLIP","type":"CLIP","links":[],"slot_index":1}],"title":"LoRA · 按需添加","properties":{"Node name for S&R":"Power Lora Loader (rgthree)","Show Strengths":"Single Strength"},"widgets_values":[]},{"id":7,"type":"CLIPTextEncode","pos":[375,0],"size":[375,145],"flags":{},"order":6,"mode":0,"inputs":[{"name":"clip","type":"CLIP","link":2}],"outputs":[{"name":"CONDITIONING","type":"CONDITIONING","links":[5],"slot_index":0}],"title":"正面提示词","properties":{"Node name for S&R":"CLIPTextEncode"},"widgets_values":["mountains and a lake, morning mist"]},{"id":8,"type":"CLIPTextEncode","pos":[375,170],"size":[375,145],"flags":{},"order":7,"mode":0,"inputs":[{"name":"clip","type":"CLIP","link":3}],"outputs":[{"name":"CONDITIONING","type":"CONDITIONING","links":[6],"slot_index":0}],"title":"负面提示词","properties":{"Node name for S&R":"CLIPTextEncode"},"widgets_values":["low quality, blurry"]},{"id":9,"type":"EmptySD3LatentImage","pos":[375,370],"size":[375,125],"flags":{},"order":8,"mode":0,"inputs":[],"outputs":[{"name":"LATENT","type":"LATENT","links":[7],"slot_index":0}],"title":"横版 3:2 · 1632×1088 · 单张","properties":{"Node name for S&R":"EmptySD3LatentImage"},"widgets_values":[1632,1088,1]},{"id":10,"type":"KSampler","pos":[800,60],"size":[290,310],"flags":{},"order":9,"mode":0,"inputs":[{"name":"model","type":"MODEL","link":4},{"name":"positive","type":"CONDITIONING","link":5},{"name":"negative","type":"CONDITIONING","link":6},{"name":"latent_image","type":"LATENT","link":7}],"outputs":[{"name":"LATENT","type":"LATENT","links":[8],"slot_index":0}],"title":"采样器 · 单任务一张","properties":{"Node name for S&R":"KSampler"},"widgets_values":[271828,"randomize",30,4.5,"er_sde","simple",1]},{"id":11,"type":"VAEDecode","pos":[1130,60],"size":[255,80],"flags":{},"order":10,"mode":0,"inputs":[{"name":"samples","type":"LATENT","link":8},{"name":"vae","type":"VAE","link":9}],"outputs":[{"name":"IMAGE","type":"IMAGE","links":[10,11],"slot_index":0}],"title":"VAE 解码","properties":{"Node name for S&R":"VAEDecode"},"widgets_values":[]},{"id":12,"type":"PreviewImage","pos":[1130,160],"size":[255,210],"flags":{},"order":11,"mode":0,"inputs":[{"name":"images","type":"IMAGE","link":10}],"outputs":[{"name":"images","type":"IMAGE","links":[],"slot_index":0}],"title":"成图预览","properties":{"Node name for S&R":"PreviewImage"},"widgets_values":[]},{"id":13,"type":"SaveImage","pos":[1130,400],"size":[255,90],"flags":{},"order":12,"mode":0,"inputs":[{"name":"images","type":"IMAGE","link":11}],"outputs":[{"name":"images","type":"IMAGE","links":[],"slot_index":0}],"title":"保存结果","properties":{"Node name for S&R":"SaveImage"},"widgets_values":["HuiXing/01_Text"]},{"id":14,"type":"MarkdownNote","pos":[375,525],"size":[375,100],"flags":{},"order":13,"mode":0,"inputs":[],"outputs":[],"title":"说明","properties":{"Node name for S&R":"MarkdownNote"},"widgets_values":["选择已安装的模型文件后再运行。"]},{"id":15,"type":"CheckpointLoaderSimple","pos":[1600,0],"size":[335,100],"flags":{},"order":14,"mode":2,"inputs":[],"outputs":[{"name":"MODEL","type":"MODEL","links":[12],"slot_index":0},{"name":"CLIP","type":"CLIP","links":[13,14],"slot_index":1},{"name":"VAE","type":"VAE","links":[24],"slot_index":2}],"title":"WAI Illustrious SDXL","properties":{"Node name for S&R":"CheckpointLoaderSimple"},"widgets_values":["waiIllustriousSDXL_v170.safetensors"]},{"id":16,"type":"Power Lora Loader (rgthree)","pos":[1600,125],"size":[335,140],"flags":{},"order":15,"mode":2,"inputs":[{"name":"model","type":"MODEL","link":12},{"name":"clip","type":"CLIP","link":null}],"outputs":[{"name":"MODEL","type":"MODEL","links":[15],"slot_index":0},{"name":"CLIP","type":"CLIP","links":[],"slot_index":1}],"title":"LoRA · 仅 SDXL 兼容","properties":{"Node name for S&R":"Power Lora Loader (rgthree)","Show Strengths":"Single Strength"},"widgets_values":[]},{"id":17,"type":"LoadImage","pos":[1600,290],"size":[335,240],"flags":{},"order":16,"mode":2,"inputs":[],"outputs":[{"name":"IMAGE","type":"IMAGE","links":[18],"slot_index":0},{"name":"MASK","type":"MASK","links":[],"slot_index":1}],"title":"上传角色参考图","properties":{"Node name for S&R":"LoadImage"},"widgets_values":["example.png","image"]},{"id":18,"type":"CLIPTextEncode","pos":[1975,0],"size":[375,145],"flags":{},"order":17,"mode":2,"inputs":[{"name":"clip","type":"CLIP","link":13}],"outputs":[{"name":"CONDITIONING","type":"CONDITIONING","links":[20],"slot_index":0}],"title":"正面提示词","properties":{"Node name for S&R":"CLIPTextEncode"},"widgets_values":["portrait in soft light, different pose"]},{"id":19,"type":"CLIPTextEncode","pos":[1975,170],"size":[375,145],"flags":{},"order":18,"mode":2,"inputs":[{"name":"clip","type":"CLIP","link":14}],"outputs":[{"name":"CONDITIONING","type":"CONDITIONING","links":[21],"slot_index":0}],"title":"负面提示词","properties":{"Node name for S&R":"CLIPTextEncode"},"widgets_values":["low quality, blurry"]},{"id":20,"type":"IPAdapterUnifiedLoader","pos":[1975,340],"size":[375,105],"flags":{},"order":19,"mode":2,"inputs":[{"name":"model","type":"MODEL","link":15},{"name":"ipadapter","type":"IPADAPTER","link":null}],"outputs":[{"name":"model","type":"MODEL","links":[16],"slot_index":0},{"name":"ipadapter","type":"IPADAPTER","links":[17],"slot_index":1}],"title":"IP-Adapter PLUS SDXL","properties":{"Node name for S&R":"IPAdapterUnifiedLoader"},"widgets_values":["PLUS (high strength)"]},{"id":21,"type":"IPAdapterAdvanced","pos":[1975,475],"size":[375,245],"flags":{},"order":20,"mode":2,"inputs":[{"name":"model","type":"MODEL","link":16},{"name":"ipadapter","type":"IPADAPTER","link":17},{"name":"image","type":"IMAGE","link":18},{"name":"image_negative","type":"IMAGE","link":null},{"name":"attn_mask","type":"MASK","link":null},{"name":"clip_vision","type":"CLIP_VISION","link":null}],"outputs":[{"name":"MODEL","type":"MODEL","links":[19],"slot_index":0}],"title":"参考角色外观 · 新动作场景","properties":{"Node name for S&R":"IPAdapterAdvanced"},"widgets_values":[0.8,"linear","concat",0,0.9,"V only"]},{"id":22,"type":"EmptyLatentImage","pos":[2400,420],"size":[290,125],"flags":{},"order":21,"mode":2,"inputs":[],"outputs":[{"name":"LATENT","type":"LATENT","links":[22],"slot_index":0}],"title":"全新潜空间 · 非重绘","properties":{"Node name for S&R":"EmptyLatentImage"},"widgets_values":[1536,1024,1]},{"id":23,"type":"KSampler","pos":[2400,60],"size":[290,310],"flags":{},"order":22,"mode":2,"inputs":[{"name":"model","type":"MODEL","link":19},{"name":"positive","type":"CONDITIONING","link":20},{"name":"negative","type":"CONDITIONING","link":21},{"name":"latent_image","type":"LATENT","link":22}],"outputs":[{"name":"LATENT","type":"LATENT","links":[23],"slot_index":0}],"title":"采样器 · 单任务一张","properties":{"Node name for S&R":"KSampler"},"widgets_values":[271828,"randomize",26,6,"dpmpp_2m","karras",1]},{"id":24,"type":"VAEDecode","pos":[2730,60],"size":[255,80],"flags":{},"order":23,"mode":2,"inputs":[{"name":"samples","type":"LATENT","link":23},{"name":"vae","type":"VAE","link":24}],"outputs":[{"name":"IMAGE","type":"IMAGE","links":[25,26],"slot_index":0}],"title":"VAE 解码","properties":{"Node name for S&R":"VAEDecode"},"widgets_values":[]},{"id":25,"type":"PreviewImage","pos":[2730,160],"size":[255,210],"flags":{},"order":24,"mode":2,"inputs":[{"name":"images","type":"IMAGE","link":25}],"outputs":[{"name":"images","type":"IMAGE","links":[],"slot_index":0}],"title":"成图预览","properties":{"Node name for S&R":"PreviewImage"},"widgets_values":[]},{"id":26,"type":"SaveImage","pos":[2730,400],"size":[255,90],"flags":{},"order":25,"mode":2,"inputs":[{"name":"images","type":"IMAGE","link":26}],"outputs":[{"name":"images","type":"IMAGE","links":[],"slot_index":0}],"title":"保存结果","properties":{"Node name for S&R":"SaveImage"},"widgets_values":["HuiXing/02_Reference"]},{"id":27,"type":"MarkdownNote","pos":[1600,555],"size":[335,200],"flags":{},"order":26,"mode":2,"inputs":[],"outputs":[],"title":"所需模型","properties":{"Node name for S&R":"MarkdownNote"},"widgets_values":["**安装后启用本组**\n- models/ipadapter/ip-adapter-plus_sdxl_vit-h.safetensors\n- models/clip_vision/CLIP-ViT-H-14-laion2B-s32B-b79K.safetensors\n不要把 Anima LoRA 混入 SDXL。"]},{"id":28,"type":"UNETLoader","pos":[0,1150],"size":[335,100],"flags":{},"order":27,"mode":2,"inputs":[],"outputs":[{"name":"MODEL","type":"MODEL","links":[27],"slot_index":0}],"title":"Anima Base v1.0","properties":{"Node name for S&R":"UNETLoader"},"widgets_values":["anima-base-v1.0.safetensors","default"]},{"id":29,"type":"CLIPLoader","pos":[0,1275],"size":[335,125],"flags":{},"order":28,"mode":2,"inputs":[],"outputs":[{"name":"CLIP","type":"CLIP","links":[28,29],"slot_index":0}],"title":"Qwen 文本编码器","properties":{"Node name for S&R":"CLIPLoader"},"widgets_values":["qwen_3_06b_base.safetensors","stable_diffusion","default"]},{"id":30,"type":"VAELoader","pos":[0,1425],"size":[335,85],"flags":{},"order":29,"mode":2,"inputs":[],"outputs":[{"name":"VAE","type":"VAE","links":[32,38],"slot_index":0}],"title":"Anima VAE","properties":{"Node name for S&R":"VAELoader"},"widgets_values":["qwen_image_vae.safetensors"]},{"id":31,"type":"Power Lora Loader (rgthree)","pos":[0,1535],"size":[335,245],"flags":{},"order":30,"mode":2,"inputs":[{"name":"model","type":"MODEL","link":27},{"name":"clip","type":"CLIP","link":null}],"outputs":[{"name":"MODEL","type":"MODEL","links":[33],"slot_index":0},{"name":"CLIP","type":"CLIP","links":[],"slot_index":1}],"title":"LoRA · 按需添加","properties":{"Node name for S&R":"Power Lora Loader (rgthree)","Show Strengths":"Single Strength"},"widgets_values":[]},{"id":32,"type":"CLIPTextEncode","pos":[375,1150],"size":[375,145],"flags":{},"order":31,"mode":2,"inputs":[{"name":"clip","type":"CLIP","link":28}],"outputs":[{"name":"CONDITIONING","type":"CONDITIONING","links":[34],"slot_index":0}],"title":"正面提示词","properties":{"Node name for S&R":"CLIPTextEncode"},"widgets_values":["watercolor landscape, detailed illustration"]},{"id":33,"type":"CLIPTextEncode","pos":[375,1320],"size":[375,145],"flags":{},"order":32,"mode":2,"inputs":[{"name":"clip","type":"CLIP","link":29}],"outputs":[{"name":"CONDITIONING","type":"CONDITIONING","links":[35],"slot_index":0}],"title":"负面提示词","properties":{"Node name for S&R":"CLIPTextEncode"},"widgets_values":["low quality, blurry"]},{"id":34,"type":"LoadImage","pos":[375,1500],"size":[375,245],"flags":{},"order":33,"mode":2,"inputs":[],"outputs":[{"name":"IMAGE","type":"IMAGE","links":[30],"slot_index":0},{"name":"MASK","type":"MASK","links":[],"slot_index":1}],"title":"上传待重绘图片","properties":{"Node name for S&R":"LoadImage"},"widgets_values":["example.png","image"]},{"id":35,"type":"ImageScale","pos":[800,1580],"size":[290,145],"flags":{},"order":34,"mode":2,"inputs":[{"name":"image","type":"IMAGE","link":30}],"outputs":[{"name":"IMAGE","type":"IMAGE","links":[31],"slot_index":0}],"title":"适配 1632×1088","properties":{"Node name for S&R":"ImageScale"},"widgets_values":["lanczos",1632,1088,"disabled"]},{"id":36,"type":"VAEEncode","pos":[800,1750],"size":[290,90],"flags":{},"order":35,"mode":2,"inputs":[{"name":"pixels","type":"IMAGE","link":31},{"name":"vae","type":"VAE","link":32}],"outputs":[{"name":"LATENT","type":"LATENT","links":[36],"slot_index":0}],"title":"原图转潜空间","properties":{"Node name for S&R":"VAEEncode"},"widgets_values":[]},{"id":37,"type":"KSampler","pos":[800,1210],"size":[290,310],"flags":{},"order":36,"mode":2,"inputs":[{"name":"model","type":"MODEL","link":33},{"name":"positive","type":"CONDITIONING","link":34},{"name":"negative","type":"CONDITIONING","link":35},{"name":"latent_image","type":"LATENT","link":36}],"outputs":[{"name":"LATENT","type":"LATENT","links":[37],"slot_index":0}],"title":"采样器 · 单任务一张","properties":{"Node name for S&R":"KSampler"},"widgets_values":[271828,"randomize",30,4.5,"er_sde","simple",0.48]},{"id":38,"type":"VAEDecode","pos":[1130,1210],"size":[255,80],"flags":{},"order":37,"mode":2,"inputs":[{"name":"samples","type":"LATENT","link":37},{"name":"vae","type":"VAE","link":38}],"outputs":[{"name":"IMAGE","type":"IMAGE","links":[39,40],"slot_index":0}],"title":"VAE 解码","properties":{"Node name for S&R":"VAEDecode"},"widgets_values":[]},{"id":39,"type":"PreviewImage","pos":[1130,1310],"size":[255,210],"flags":{},"order":38,"mode":2,"inputs":[{"name":"images","type":"IMAGE","link":39}],"outputs":[{"name":"images","type":"IMAGE","links":[],"slot_index":0}],"title":"成图预览","properties":{"Node name for S&R":"PreviewImage"},"widgets_values":[]},{"id":40,"type":"SaveImage","pos":[1130,1550],"size":[255,90],"flags":{},"order":39,"mode":2,"inputs":[{"name":"images","type":"IMAGE","link":40}],"outputs":[{"name":"images","type":"IMAGE","links":[],"slot_index":0}],"title":"保存结果","properties":{"Node name for S&R":"SaveImage"},"widgets_values":["HuiXing/03_Img2Img"]},{"id":41,"type":"MarkdownNote","pos":[375,1780],"size":[375,120],"flags":{},"order":40,"mode":2,"inputs":[],"outputs":[],"title":"重绘说明","properties":{"Node name for S&R":"MarkdownNote"},"widgets_values":["起始降噪 0.48，越低越保留原图。源图不是 3:2 时可改宽高或选择居中裁切。"]},{"id":42,"type":"UnetLoaderGGUF","pos":[1600,1150],"size":[335,95],"flags":{},"order":41,"mode":2,"inputs":[],"outputs":[{"name":"MODEL","type":"MODEL","links":[45],"slot_index":0}],"title":"Wan2.2 5B Q4_K_M","properties":{"Node name for S&R":"UnetLoaderGGUF"},"widgets_values":["Wan2.2-TI2V-5B-Q4_K_M.gguf"]},{"id":43,"type":"CLIPLoaderGGUF","pos":[1600,1270],"size":[335,105],"flags":{},"order":42,"mode":2,"inputs":[],"outputs":[{"name":"CLIP","type":"CLIP","links":[41,42],"slot_index":0}],"title":"UMT5 XXL Q4_K_M","properties":{"Node name for S&R":"CLIPLoaderGGUF"},"widgets_values":["umt5-xxl-encoder-Q4_K_M.gguf","wan"]},{"id":44,"type":"VAELoader","pos":[1600,1400],"size":[335,90],"flags":{},"order":43,"mode":2,"inputs":[],"outputs":[{"name":"VAE","type":"VAE","links":[43,51],"slot_index":0}],"title":"Wan2.2 VAE","properties":{"Node name for S&R":"VAELoader"},"widgets_values":["wan2.2_vae.safetensors"]},{"id":45,"type":"LoadImage","pos":[1600,1515],"size":[335,230],"flags":{},"order":44,"mode":2,"inputs":[],"outputs":[{"name":"IMAGE","type":"IMAGE","links":[44],"slot_index":0},{"name":"MASK","type":"MASK","links":[],"slot_index":1}],"title":"上传首帧插画","properties":{"Node name for S&R":"LoadImage"},"widgets_values":["example.png","image"]},{"id":46,"type":"CLIPTextEncode","pos":[1975,1150],"size":[375,145],"flags":{},"order":45,"mode":2,"inputs":[{"name":"clip","type":"CLIP","link":41}],"outputs":[{"name":"CONDITIONING","type":"CONDITIONING","links":[47],"slot_index":0}],"title":"正面提示词","properties":{"Node name for S&R":"CLIPTextEncode"},"widgets_values":["clouds drifting slowly across the sky"]},{"id":47,"type":"CLIPTextEncode","pos":[1975,1320],"size":[375,145],"flags":{},"order":46,"mode":2,"inputs":[{"name":"clip","type":"CLIP","link":42}],"outputs":[{"name":"CONDITIONING","type":"CONDITIONING","links":[48],"slot_index":0}],"title":"负面提示词","properties":{"Node name for S&R":"CLIPTextEncode"},"widgets_values":["low quality, blurry"]},{"id":48,"type":"Wan22ImageToVideoLatent","pos":[1975,1515],"size":[375,175],"flags":{},"order":47,"mode":2,"inputs":[{"name":"vae","type":"VAE","link":43},{"name":"start_image","type":"IMAGE","link":44}],"outputs":[{"name":"LATENT","type":"LATENT","links":[49],"slot_index":0}],"title":"768×512 · 121 帧 · 5 秒","properties":{"Node name for S&R":"Wan22ImageToVideoLatent"},"widgets_values":[768,512,121,1]},{"id":49,"type":"ModelSamplingSD3","pos":[2400,1150],"size":[290,90],"flags":{},"order":48,"mode":2,"inputs":[{"name":"model","type":"MODEL","link":45}],"outputs":[{"name":"MODEL","type":"MODEL","links":[46],"slot_index":0}],"title":"Wan2.2 shift 8","properties":{"Node name for S&R":"ModelSamplingSD3"},"widgets_values":[8]},{"id":50,"type":"KSampler","pos":[2400,1270],"size":[290,310],"flags":{},"order":49,"mode":2,"inputs":[{"name":"model","type":"MODEL","link":46},{"name":"positive","type":"CONDITIONING","link":47},{"name":"negative","type":"CONDITIONING","link":48},{"name":"latent_image","type":"LATENT","link":49}],"outputs":[{"name":"LATENT","type":"LATENT","links":[50],"slot_index":0}],"title":"采样器 · 单任务一张","properties":{"Node name for S&R":"KSampler"},"widgets_values":[271828,"randomize",20,5,"uni_pc","simple",1]},{"id":51,"type":"VAEDecode","pos":[2730,1230],"size":[255,90],"flags":{},"order":50,"mode":2,"inputs":[{"name":"samples","type":"LATENT","link":50},{"name":"vae","type":"VAE","link":51}],"outputs":[{"name":"IMAGE","type":"IMAGE","links":[52],"slot_index":0}],"title":"解码视频帧","properties":{"Node name for S&R":"VAEDecode"},"widgets_values":[]},{"id":52,"type":"CreateVideo","pos":[2730,1350],"size":[255,100],"flags":{},"order":51,"mode":2,"inputs":[{"name":"images","type":"IMAGE","link":52},{"name":"audio","type":"AUDIO","link":null}],"outputs":[{"name":"VIDEO","type":"VIDEO","links":[53],"slot_index":0}],"title":"24 FPS","properties":{"Node name for S&R":"CreateVideo"},"widgets_values":[24]},{"id":53,"type":"SaveVideo","pos":[2730,1480],"size":[255,100],"flags":{},"order":52,"mode":2,"inputs":[{"name":"video","type":"VIDEO","link":53}],"outputs":[{"name":"video","type":"VIDEO","links":[],"slot_index":0}],"title":"保存视频 MP4","properties":{"Node name for S&R":"SaveVideo"},"widgets_values":["HuiXing/04_Wan2_2","auto","auto"]},{"id":54,"type":"MarkdownNote","pos":[1600,1775],"size":[335,205],"flags":{},"order":53,"mode":2,"inputs":[],"outputs":[],"title":"所需模型","properties":{"Node name for S&R":"MarkdownNote"},"widgets_values":["**安装后启用本组**\n- models/unet/Wan2.2-TI2V-5B-Q4_K_M.gguf\n- models/text_encoders/umt5-xxl-encoder-Q4_K_M.gguf\n- models/vae/wan2.2_vae.safetensors\n请先安装 GGUF 节点。"]},{"id":55,"type":"MarkdownNote","pos":[1975,1725],"size":[375,130],"flags":{},"order":54,"mode":2,"inputs":[],"outputs":[],"title":"视频帧数与时长","properties":{"Node name for S&R":"MarkdownNote"},"widgets_values":["5 秒 = 121 帧、24 fps；10 秒改 241 帧。使用 768×512 先生成，可以再放大为 1632×1088。"]}],"links":[[1,3,0,6,0,"MODEL"],[2,4,0,7,0,"CLIP"],[3,4,0,8,0,"CLIP"],[4,6,0,10,0,"MODEL"],[5,7,0,10,1,"CONDITIONING"],[6,8,0,10,2,"CONDITIONING"],[7,9,0,10,3,"LATENT"],[8,10,0,11,0,"LATENT"],[9,5,0,11,1,"VAE"],[10,11,0,12,0,"IMAGE"],[11,11,0,13,0,"IMAGE"],[12,15,0,16,0,"MODEL"],[13,15,1,18,0,"CLIP"],[14,15,1,19,0,"CLIP"],[15,16,0,20,0,"MODEL"],[16,20,0,21,0,"MODEL"],[17,20,1,21,1,"IPADAPTER"],[18,17,0,21,2,"IMAGE"],[19,21,0,23,0,"MODEL"],[20,18,0,23,1,"CONDITIONING"],[21,19,0,23,2,"CONDITIONING"],[22,22,0,23,3,"LATENT"],[23,23,0,24,0,"LATENT"],[24,15,2,24,1,"VAE"],[25,24,0,25,0,"IMAGE"],[26,24,0,26,0,"IMAGE"],[27,28,0,31,0,"MODEL"],[28,29,0,32,0,"CLIP"],[29,29,0,33,0,"CLIP"],[30,34,0,35,0,"IMAGE"],[31,35,0,36,0,"IMAGE"],[32,30,0,36,1,"VAE"],[33,31,0,37,0,"MODEL"],[34,32,0,37,1,"CONDITIONING"],[35,33,0,37,2,"CONDITIONING"],[36,36,0,37,3,"LATENT"],[37,37,0,38,0,"LATENT"],[38,30,0,38,1,"VAE"],[39,38,0,39,0,"IMAGE"],[40,38,0,40,0,"IMAGE"],[41,43,0,46,0,"CLIP"],[42,43,0,47,0,"CLIP"],[43,44,0,48,0,"VAE"],[44,45,0,48,1,"IMAGE"],[45,42,0,49,0,"MODEL"],[46,49,0,50,0,"MODEL"],[47,46,0,50,1,"CONDITIONING"],[48,47,0,50,2,"CONDITIONING"],[49,48,0,50,3,"LATENT"],[50,50,0,51,0,"LATENT"],[51,44,0,51,1,"VAE"],[52,51,0,52,0,"IMAGE"],[53,52,0,53,0,"VIDEO"]],"groups":[{"id":1,"title":"01 | 文生图 · Anima","bounding":[-30,-56,1530,1070],"color":"#478a72","font_size":28,"flags":{}},{"id":2,"title":"02 | 角色参考 · SDXL","bounding":[1570,-56,1530,1070],"color":"#7357a6","font_size":28,"flags":{}},{"id":3,"title":"03 | 图生图 · Anima","bounding":[-30,1094,1530,1070],"color":"#2e84a7","font_size":28,"flags":{}},{"id":4,"title":"04 | 图生视频 · Wan2.2 5B GGUF","bounding":[1570,1094,1530,1070],"color":"#b07843","font_size":28,"flags":{}}],"config":{},"extra":{"ds":{"scale":0.34,"offset":[45,360]}},"version":0.4};
let canvasDoc=null,canvasLabel="四合一工作流 · 示例副本",quickTarget=null,quickTab="quick";
const canFile=()=>demo&&!framed;
let canvasToken=null,activeGroups=[],branchIndex=-1,activeSet=null;
const localTabs=[],savedModes=new Map();
let localId=0,localSerial=0;
function offlineCanvas(){
 if(!canvasDoc){
  canvasDoc=structuredClone(sampleCanvas);
  localTabs.push({id:0,doc:canvasDoc,name:canvasLabel});
 }
 return canvasDoc;
}
function openCopy(tab){
 if(boardOpen)closeBoard();
 canvasDoc=tab.doc;canvasLabel=tab.name;localId=tab.id;
 nativeMode=true;quickTab="quick";switchMode("image");
}
function graphGroups(doc){
 const nodes=doc?.nodes||[];
 const controls=nodes.filter(n=>n.type==="Fast Groups Muter (rgthree)"&&n.properties?.toggleRestriction==="always one");
 if(controls.length!==1||controls[0].properties?.matchColors)return [];
 // Only allow simple numeric group selectors, never evaluate workflow regexes.
 const match=/^\^0\[(\d)-(\d)\]$/.exec(controls[0].properties.matchTitle||"");
 if(!match)return [];
 const groups=[],seen=new Set();
 for(const group of doc.groups||[]){
  const index=/^0(\d)(?!\d)/.exec(group.title||"");
  if(!index||index[1]<match[1]||index[1]>match[2])continue;
  const [left,top,width,height]=group.bounding||[];
  if(![left,top,width,height].every(Number.isFinite))return [];
  const members=nodes.filter(n=>{
   if(n===controls[0])return false;
   const x=(n.pos?.[0]??NaN)+(n.size?.[0]||0)/2,y=(n.pos?.[1]??NaN)+(n.size?.[1]||0)/2;
   return x>=left&&x<left+width&&y>=top&&y<top+height;
  });
  if(!members.length)continue;
  const ids=new Set(members.map(n=>String(n.id)));
  for(const id of ids){if(seen.has(id))return [];seen.add(id)}
  const label=group.title.replace(/^0\d\s*[|/·-]?\s*/,"").split("·")[0].trim();
  const enabled=members.some(n=>!/^(MarkdownNote|Note|Reroute)$/.test(n.type)&&n.mode!==2);
  groups.push({label:label||group.title,title:group.title,ids,enabled});
 }
 return groups.length>=2?groups.sort((a,b)=>a.title.localeCompare(b.title)):[];
}
function classifyCanvas(nodes,doc){
 activeGroups=graphGroups(doc);
 const enabled=activeGroups.filter(g=>g.enabled);
 branchIndex=enabled.length===1?activeGroups.indexOf(enabled[0]):-1;
 activeSet=null;
 if(branchIndex<0)return nodes;
 const targets=activeGroups[branchIndex].ids;
 const grouped=new Set(activeGroups.flatMap(g=>Array.from(g.ids)));
 const byId=new Map(nodes.map(n=>[n.id,n]));
 activeSet=new Set();
 function visit(id){
  if(activeSet.has(id)||!byId.has(id))return;
  activeSet.add(id);
  for(const link of byId.get(id).links)visit(link.from);
 }
 for(const id of targets)visit(id);
 for(const n of nodes){
  if(!grouped.has(n.id)&&/^(SaveImage|SaveVideo|PreviewImage|SaveAnimatedWEBP)$/.test(n.type)&&
     !doc.nodes.some(m=>String(m.id)===n.id&&m.mode===2))visit(n.id);
 }
 for(const n of nodes)if(n.id.includes("/")&&activeSet.has(n.id.split("/")[0]))activeSet.add(n.id);
 return nodes;
}
function fourMode(){return onNative()&&activeGroups.length===4}
function branchNodes(nodes){
 return onNative()&&activeSet?nodes.filter(n=>activeSet.has(n.id)):nodes;
}
function branchModeName(){
 const label=activeGroups[branchIndex]?.label||"";
 return /视频/.test(label)?"video":/角色参考/.test(label)?"ref":/图生图|修复/.test(label)?"img":/文生图/.test(label)?"image":"flow";
}
function switchBranch(i){
 if(!onNative()||i===branchIndex||!activeGroups[i])return;
 guarded(()=>{
  const graph=canFile()?offlineCanvas():window.yhNative.snapshot();
  const rows=new Map(graph.nodes.map(n=>[String(n.id),n]));
  const scope=canFile()?"file"+localId:canvasToken.key;
  const updates=[],remember=[];
  for(const [k,g] of activeGroups.entries()){
   const key=scope+"|"+g.title,prior=savedModes.get(key);
   if(g.enabled&&k!==i)remember.push([key,new Map([...g.ids].map(id=>[id,rows.get(id)?.mode??0]))]);
   for(const id of g.ids){
    const node=rows.get(id);if(!node)throw Error("画布已更新，请重新读取");
    const mode=k===i?(g.enabled?node.mode??0:prior?.get(id)??0):2;
    if(mode!==(node.mode??0))updates.push([id,mode]);
   }
  }
  if(canFile())for(const [id,mode] of updates)rows.get(id).mode=mode;
  else window.yhNative.changeModes(canvasToken,updates);
  for(const [key,values] of remember)savedModes.set(key,values);
  quickTab="quick";render(true);motion.enter($("form"));
 });
}
function sourceBar(wrap,all){
 if(!onNative())return;
 if(canFile()){
  const select=el("select","hxFiles");
  select.setAttribute("aria-label","切换工作流副本");
  for(const tab of localTabs)select.add(new Option(tab.name,String(tab.id),false,tab.id===localId));
  select.onchange=()=>openCopy(localTabs.find(t=>String(t.id)===select.value));
  wrap.append(row(select,button("导入画布",()=>pick(".json",acceptJSON),"outline","up")));
  wrap.append(hint("本页模拟画布，可切换已导入的 JSON。修改后请导出，刷新会清空本页副本。"));
 }else{
  canvasToken=all.stamp||null;
  window.yhNative.bind?.(canvasToken);
  const name=canvasToken?.name||all.find(n=>n.type==="KSampler")?.name||all[0]?.name||"当前工作流";
  const caption=el("b","hxCanvasName",name+" · "+all.length+" 节点");caption.title=name;
  wrap.append(box("line hxSource",el("span","tag","跟随画布"),caption,space(),button("重读",()=>syncCanvas(true),"link","refresh","重新读取当前工作流")));
 }
 if(activeGroups.length){
  wrap.append(box("branch-row hxBranches",...activeGroups.map((g,i)=>{
   const b=button(/角色参考/.test(g.label)?"独立 SDXL":g.label,()=>switchBranch(i),g.enabled?"active":"","",g.title);
   b.setAttribute("aria-pressed",String(g.enabled));return b;
  })),hint(branchIndex<0?"请选一个要运行的分区。":canFile()?"切换会更新副本中的分组开关。":"切换会同步修改原画布的分组开关。"));
 }
}
function syncCanvas(force=false){
 const api=window.yhNative;
 if(canFile())return;
 if(!api?.stamp){notice("未连接新版画布。请重启 ComfyUI，从「慧星 0.5.1」按钮打开。");return}
 const next=api.stamp(),changed=canvasToken?.key!==next.key;
 if(!force&&!changed){
  if(!onNative())return;
  if(canvasToken.shape===next.shape&&canvasToken.values===next.values)return;
  if(canvasToken.shape===next.shape&&($("dialog").open||boardOpen||document.activeElement?.matches?.("input,textarea,select,[contenteditable]")))return;
 }
 if(changed||force){
  if(changed)savedModes.clear();
  canvasToken=next;
  nativeMode=true;mode="image";quickTab="quick";notice();
 }
 if(boardOpen)closeBoard();
 if($("dialog").open&&/绑定提示词|粘贴到|选择节点/.test($("dhead").firstChild.textContent))closeModal();
 render(force||changed);
}
function readCanvasDoc(doc){
 const out=[];
 function parse(g,pre=""){
  const links=new Map((g.links||[]).map(l=>Array.isArray(l)?[l[0],[l[1],l[2]]]:[l.id,[l.origin_id,l.origin_slot]]));
  for(const n of g.nodes||[]){
   const fields=[],wires=[],linked=new Set(),type=String(n.type),id=pre+n.id;
   const prop=(obj,key,name,label,opts={})=>({key:name,label,value:obj[key],...opts,save(v){obj[key]=this.value=v}});
   fields.push(prop(n,"title","$title","节点标题",{value:n.title??type}),prop(n,"mode","$mode","节点状态",{value:n.mode??0,choices:[[0,"启用"],[2,"停用"],[4,"旁路"]]}));
   for(const input of n.inputs||[]){
    const l=links.get(input.link);
    if(!l||input.link==null)continue;
    wires.push({from:pre+l[0],name:input.name,port:l[1]});linked.add(input.widget?.name||input.name);
   }
   const known=Object.hasOwn(widgetMap,type)?widgetMap[type].split(" "):[];
   const placeholders=type==="CheckpointLoaderSimple"?[""]:type==="LoraLoader"?["",1,1]:type==="LoraLoaderModelOnly"?["",1]:[];
   const values=!n.widgets_values||(Array.isArray(n.widgets_values)&&!n.widgets_values.length)?placeholders:n.widgets_values;
   for(const [idx,v] of Object.entries(values)){
    const key=Array.isArray(values)?known[idx]||Object.keys(n.widgets_values_named||{})[idx]||"控件 "+(Number(idx)+1):idx;
    if(linked.has(key))continue;
    const opts=key==="control_after_generate"?["fixed","increment","decrement","randomize"]:options(type,key);
    const meta={large:typeof v==="string"&&(/text|string_a|string_b/.test(key)||v.length>60),choices:pairUp(opts)};
    if(["width","height","steps","batch_size","seed","noise_seed"].includes(key))Object.assign(meta,{min:key.includes("seed")?0:1,step:1});
    const field=prop(values,idx,key,keyNames[key]||key,meta);
    if(n.widgets_values_named&&Object.hasOwn(n.widgets_values_named,key)){
     const write=field.save.bind(field);
     field.save=v=>{write(v);n.widgets_values_named[key]=v};
    }
    if(values===placeholders)field.save=function(v){values[idx]=this.value=v;n.widgets_values=values};
    fields.push(field);
   }
   out.push({id,type,name:n.title||nodeNames[type]||type,fields,links:wires});
  }
 }
 parse(doc);
 for(const [i,sub] of (doc.definitions?.subgraphs||[]).entries())parse(sub,"子图"+(i+1)+"/");
 return out;
}
function downloadWorkflow(){
 guarded(()=>{
  const source=mode==="flow"?flow:canFile()?offlineCanvas():window.yhNative.snapshot();
  const url=URL.createObjectURL(new Blob([JSON.stringify(source,null,2)],{type:"application/json"}));
  const a=el("a");a.href=url;a.download=mode==="flow"?"慧星-编辑后-API.json":"慧星-编辑后-画布.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);
 });
}
function loadCanvasFile(doc,name){
 if(!doc.nodes.length||doc.nodes.some(n=>!n||typeof n.type!=="string"||n.id==null))throw Error("未找到有效画布节点");
 const scanned=readCanvasDoc(doc);
 if(new Set(scanned.map(n=>n.id)).size!==scanned.length)throw Error("工作流有重复的节点编号");
 offlineCanvas();
 const tab={id:++localSerial,doc,name};
 localTabs.push(tab);openCopy(tab);toast("已载入画布副本，修改后请导出 JSON");
}
const findField=(n,k)=>n?.fields.find(f=>f.key===k&&!f.nativeOnly&&!f.absent);
function detectPrompts(nodes){
 const map=new Map(nodes.map(n=>[n.id,n])),options=[],roles={style:[],positive:[],negative:[]};
 for(const n of nodes)for(const f of n.fields){
  if(!f.nativeOnly&&!f.absent&&typeof f.value==="string"&&!f.file&&!f.choices?.length&&!["节点标题","节点状态"].includes(f.label)&&!f.label.startsWith("属性 · "))options.push({n,f,ref:JSON.stringify([n.id,f.key,n.fields.indexOf(f)])});
 }
 const add=(role,n,key)=>{
  const item=options.find(o=>o.n===n&&o.f.key===key);
  if(item&&!roles[role].includes(item))roles[role].push(item);
 };
 const seen=new Set();
 function walk(id,role){
  if(seen.has(role+id))return;
  seen.add(role+id);const n=map.get(id);if(!n)return;
  if(n.type==="StringConcatenate"&&role==="positive"){
   for(const [key,dest] of [["string_a","style"],["string_b","positive"]]){
    const upstream=n.links.find(l=>l.name===key);if(upstream)walk(upstream.from,dest);else add(dest,n,key);
   }return;
  }
  for(const key of ["text","text_g","text_l","prompt","string","value","positive_prompt","negative_prompt"])add(role,n,key);
  for(const l of n.links)if(/^(text|text_g|text_l|string|prompt|conditioning|conditioning_[0-9]+|positive|negative|input|value)$/i.test(l.name)&&!(role==="positive"&&l.name==="negative")&&!(role==="negative"&&l.name==="positive"))walk(l.from,role);
 }
 for(const n of nodes)for(const l of n.links)if(["positive","negative"].includes(l.name))walk(l.from,l.name);
 for(const n of nodes)if(/CLIPTextEncode|TextEncode|Prompt/i.test(n.type)){
  if(/负面|反向|negative/i.test(n.name))walk(n.id,"negative");
  else if(/正面|正向|positive/i.test(n.name))walk(n.id,"positive");
 }
 const common=roles.positive.filter(o=>roles.negative.includes(o));
 for(const key of ["positive","negative"])roles[key]=roles[key].filter(o=>!common.includes(o));
 return {options,roles};
}
function quickOptions(nodes){
 const scope=onNative()?(canFile()?canvasDoc?.id||canvasLabel:canvasToken?.name||"canvas"):flowName;
 const signature=JSON.stringify([scope,nodes.map(n=>[n.id,n.type,n.links.map(l=>[l.name,l.from]),n.fields.map(f=>f.key)])]);
 let hash=2166136261;for(let i=0;i<signature.length;i++)hash=Math.imul(hash^signature.charCodeAt(i),16777619);
 const key=storage+"-bindings-"+(hash>>>0),config=readSaved(key,{fields:{},pins:[]});
 function keep(){try{localStorage.setItem(key,JSON.stringify(config))}catch{toast("绑定无法保存到浏览器")}}
 const {options,roles}=detectPrompts(nodes),chosen={};
 for(const role of Object.keys(roles)){
  const ref=config.fields[role];
  const target=ref===undefined?(roles[role].length===1?roles[role][0]:null):options.find(x=>x.ref===ref);
  if(target&&!Object.values(chosen).includes(target))chosen[role]=target;
 }
 return {config,keep,options,roles,chosen};
}
function promptBindingDialog(bindings){
 const {config,keep,options,roles,chosen}=bindings,selects={},form=box("ng-stack");
 form.append(hint("每个输入框只写入选中的节点。多个候选项时请按编号选择，留空则保持原值。"));
 for(const role of Object.keys(roles)){
  const s=el("select");s.setAttribute("aria-label",promptTypes[role]);selects[role]=s;s.add(new Option("不绑定",""));
  for(const item of [...roles[role],...options.filter(o=>!roles[role].includes(o))]){
   const label=(roles[role].includes(item)?"推荐 · ":"")+"#"+item.n.id+" "+item.n.name+" / "+item.f.label+" · "+item.f.value.slice(0,30);
   s.add(new Option(label,item.ref,false,chosen[role]===item));
  }
  form.append(field(promptTypes[role],s));
 }
 form.append(row(button("自动识别",()=>{config.fields={};keep();closeModal();render()},"outline"),space(),button("保存绑定",()=>{
  const entries=Object.entries(selects).map(([r,s])=>[r,s.value]),values=entries.map(t=>t[1]).filter(Boolean);
  if(new Set(values).size!==values.length)return toast("请为不同提示词选择不同控件");
  config.fields=Object.fromEntries(entries);keep();closeModal();render();
 },"primary")));
 modal("绑定提示词节点",form);
}
function quickWrite(key,value){
 const target=quickTarget?.[key];
 if(!target){toast("请先绑定"+promptTypes[key]);return false}
 try{if(value!==target.f.value)target.f.save(value);return true}
 catch(e){toast(e.message);return false}
}
function quickAppend(key,text,append=true){
 if(!quickTarget)return putText(state(),key,text,append);
 if(key==="style"&&!quickTarget.style)key="positive";
 const v=quickTarget[key]?.f.value||"";
 if(quickWrite(key,append?YH.join(v,text):text)){render();return true}
 return false;
}
function quickValues(){
 if(!quickTarget)return state();
 return Object.fromEntries(Object.entries(quickTarget).map(([k,o])=>[k,o.f.value]));
}
let simpleCanvas=false;
function setView(view){
 document.activeElement?.blur?.();
 nativeMode=view!=="preset";simpleCanvas=view==="simple";
 quickTab="quick";notice();render(true);motion.enter($("form"));
}
function canvasLoras(nodes){
 const slots=[];
 for(const n of nodes){
  const status=n.fields.find(f=>f.label==="节点状态");
  const model=findField(n,"lora_name");
  if(model&&/lora/i.test(n.type)&&!(/adapter/i.test(n.type))){
   slots.push({name:model.value||"",n,field:model,enabled:!status?.value,
    toggle(){if(!status)throw Error("请在原画布修改节点状态");status.save(status.value?0:4)},
    replace(name){model.save(name);if(status?.value)status.save(0)}});
  }
  for(const f of n.fields){
   if(f.nativeOnly||typeof f.value?.lora!=="string")continue;
   const v=f.value;
   slots.push({name:v.lora,n,field:f,power:true,enabled:v.on&&!status?.value,
    toggle(){if(status?.value)throw Error("请先在节点列表启用该加载器");f.save({...f.value,on:!f.value.on})},
    replace(name){if(status?.value)throw Error("请先在节点列表启用该加载器");f.save({...f.value,lora:name,on:true})}});
  }
 }
 return slots;
}
function canvasLoraPick(name,slots){
 const same=slots.filter(s=>s.name===name);
 const apply=(slot,replace)=>guarded(()=>{
  if(replace)slot.replace(name);else slot.toggle();
  closeModal();render();toast("已更新当前画布 LoRA");
 });
 if(same.length)return apply(same.find(x=>x.enabled)||same[0],false);
 const unused=slots.filter(s=>!s.enabled);
 const empty=unused.find(s=>!s.name||s.name==="None");
 if(empty)return apply(empty,true);
 if(!unused.length)return showCover("loras",name);
 modal("选择要替换的未启用 LoRA",hint("将所选位置替换为 "+clean(name)+" 并启用，其他位置保持不变。"),
  ...unused.map(s=>button("#"+s.n.id+" · "+clean(s.name),()=>apply(s,true),"outline clip")));
}
function simpleLoras(nodes,shown){
 const slots=canvasLoras(nodes),active=slots.filter(x=>x.enabled);
 if(!slots.length)return null;
 const body=box("ng-stack");
 const one=s=>{
  const {n,field:f,name}=s;
  const thumb=button("",()=>showCover("loras",name),"qLoraPic");
  if(name)thumb.append(cover("loras",name));
  const flip=button(s.enabled?"已启用":"未启用",()=>guarded(()=>{s.toggle();render()}),s.enabled?"tinted":"outline");
  const card=box("qb-group",row(thumb,button(clean(name)||"未选择",()=>showCover("loras",name),"link clip"),space(),flip));
  const fields=box("qb-grid");shown.add(f);
  if(s.power){
   for(const [k,label] of [["strength","模型强度"],["strengthTwo","CLIP 强度"]])if(typeof f.value[k]==="number"){
    fields.append(editOne({label,value:f.value[k],save(x){f.save({...f.value,[k]:x});this.value=f.value[k]}},()=>{},n.focus));
   }
  }else{
   for(const k of ["lora_name","strength_model","strength_clip"]){
    const item=findField(n,k);if(item){shown.add(item);fields.append(editOne(item,()=>{if(k==="lora_name")render()},n.focus))}
   }
  }
  card.append(fields);
  const summary=atlasSummary(name);if(summary)card.append(summary);
  return card;
 };
 const category=s=>atlasItem(s.name)?.category||"其他";
 for(const cat of new Set(active.map(category))){
  const list=active.filter(s=>category(s)===cat);
  body.append(details(cat+" · "+list.length,box("ng-stack",...list.map(one)),true));
 }
 if(slots.length>active.length)body.append(details("未启用 · "+(slots.length-active.length),box("ng-stack",...slots.filter(s=>!s.enabled).map(one))));
 return block("LoRA · "+active.length+" / "+slots.length,button("选择 LoRA",()=>gallery("loras",true),"outline","grid"),body);
}
function quickGroup(nodes,bindings){
 const simple=onNative()&&simpleCanvas;
 const wrap=box("ng-stack"),chosen=bindings.chosen;
 quickTarget=chosen;
 const trigger=button("绑定提示词",()=>promptBindingDialog(bindings),"link","sliders");
 const models=nodes.filter(n=>["ckpt_name","unet_name"].some(k=>findField(n,k)));
 const samplers=nodes.filter(n=>["steps","cfg","sampler_name","guidance","seed","noise_seed","scheduler","denoise"].some(k=>findField(n,k)));
 const sizes=nodes.filter(n=>findField(n,"width")||findField(n,"height"));
 const adapters=nodes.filter(n=>findField(n,"lora_name"));
 if(!simple&&onNative()&&(adapters.length||nodes.some(n=>/Lora Loader/i.test(n.type)))){
  wrap.append(row(title("LoRA 图册"),space(),button("分类与触发词",()=>gallery("loras",true),"outline","grid")));
 }
 const idButton=n=>button("#"+n.id,()=>openBoard(n.id),"node-id","flow",n.name);
 const shown=new Set();
 function group(n,label,keys,head){
  const out=box("qb-grid");
  for(const k of keys){
   const f=findField(n,k);if(!f||shown.has(f))continue;shown.add(f);
   const item=editOne(f,()=>{if(["ckpt_name","unet_name","lora_name"].includes(k))render()},n.focus);
   if(["string","object"].includes(typeof f.value)&&!["scheduler","sampler_name","control_after_generate"].includes(k))item.className+=" qb-wide";
   out.append(item);
  }
  return box("qb-group",row(title(label),space(),head,idButton(n)),out);
 }
 for(const n of models){
  const unet=findField(n,"unet_name"),f=unet||findField(n,"ckpt_name");
  const card=group(n,unet?"扩散模型":"基础模型",["ckpt_name","unet_name","weight_dtype"]);
  if(simple&&f.value)card.prepend(row(el("strong","clip",clean(f.value)),space(),el("span","tag",unet?"UNET":"Checkpoint")));
  wrap.append(card);
 }
 const promptHeader=row(title("提示词"),space(),chosen.style&&chosen.positive&&button("整组存档",()=>book("pair"),"link","history"),trigger);
 if(Object.keys(chosen).length||bindings.options.length&&(!activeGroups.length||nodes.some(n=>/TextEncode|Prompt|StringConcatenate/i.test(n.type)))){
 wrap.append(promptHeader);
 if(!chosen.positive||!chosen.negative||Object.values(bindings.roles).some(x=>x.length>1))wrap.append(hint("未绑定的提示词会保留原值，可按节点编号手动选择。"));
 for(const k of ["style","positive","negative"])if(chosen[k])wrap.append(prompts(k,promptTypes[k]+" · #"+chosen[k].n.id,chosen[k]));
 }
 if(simple){
  const list=simpleLoras(nodes,shown);if(list)wrap.append(list);
 }
 for(const n of adapters.filter(n=>!simple||!shown.has(findField(n,"lora_name")))){
  const l=findField(n,"lora_name"),name=String(l.value||""),status=n.fields.find(f=>f.label==="节点状态");
  const tile=button("",()=>showCover("loras",name),"qb-cover","","查看 LoRA 图册");if(name)tile.append(cover("loras",name));else tile.hidden=true;
  const badge=button(status?.value===4?"旁路":status?.value===2?"停用":"启用",()=>{if(guarded(()=>{status.save(status.value===0?4:0);return true}))render()},"tinted");
  const groupEl=group(n,"LoRA",["lora_name","strength_model","strength_clip"],status&&badge);
  wrap.append(box("qb-adapter",tile,groupEl));
  if(name){const summary=atlasSummary(name);if(summary)wrap.append(summary);wrap.append(button("触发词与服装词",()=>showCover("loras",name),"outline","grid"))}
 }
 const steps=box("ng-stack");
 for(const n of sizes)steps.append(group(n,"尺寸与批量",["width","height","batch_size","length"]));
 for(const [i,n] of samplers.entries())steps.append(group(n,"采样参数"+(samplers.length>1?" · "+(i+1):""),["seed","noise_seed","control_after_generate","steps","cfg","guidance","sampler_name","scheduler","denoise","start_at_step","end_at_step"]));
 for(const n of nodes)if(findField(n,"filename_prefix"))steps.append(group(n,"输出",["filename_prefix"]));
 if(steps.childElementCount)wrap.append(details(simple?"高级设置 · 尺寸、采样与输出":"尺寸、采样与输出",steps,simple));
 const extras=box("ng-stack");
 let extraCount=0;
 for(const n of nodes){
  if(["MarkdownNote","Note","Fast Groups Muter (rgthree)"].includes(n.type))continue;
  const available=n.fields.filter(f=>!shown.has(f)&&!f.nativeOnly&&!f.absent&&f.key&&!f.key.startsWith("$")&&!["节点标题","节点状态"].includes(f.label)&&!Object.values(chosen).some(o=>o.f===f));
  if(n.type==="LoadImage"){
   const f=available.find(f=>f.key==="image");
   if(f){
    const section=group(n,n.name,["image"]);
    if(!f.file&&!demo)section.append(button("上传图片",()=>pick("image/*",async file=>{
     const target=window.yhNative?.stamp?.().key;
     const result=await upload(file);
     if(!onNative()||target!==window.yhNative?.stamp?.().key)throw Error("画布已切换，未修改输入图片");
     f.save(result.image);render();
    }),"outline","up"));
    if(/遮罩|蒙版/.test(n.name)&&n.focus)section.append(button("到原画布绘制遮罩",()=>guarded(n.focus),"link"));
    wrap.append(section);
   }
  }
  const loras=available.filter(f=>f.value&&typeof f.value==="object"&&typeof f.value.lora==="string");
  if(loras.length){
   const rows=box("ng-stack");
   for(const f of loras){
    shown.add(f);
    const prop=(key,label)=>({label,value:f.value[key],save(value){f.save({...f.value,[key]:value});this.value=f.value[key]}});
    const name=f.value.lora;
    const controls=row(editOne(prop("on","启用"),()=>render(),n.focus),editOne(prop("strength","强度"),()=>{},n.focus));
    if(typeof f.value.strengthTwo==="number")controls.append(editOne(prop("strengthTwo","CLIP"),()=>{},n.focus));
    rows.append(box("qb-group",button(clean(name),()=>showCover("loras",name),"link clip"),controls));
   }
   wrap.append(details(n.name+" · "+loras.filter(f=>f.value.on).length+" / "+loras.length,rows));
  }
  const rest=available.filter(f=>!shown.has(f)&&f.value!=null&&typeof f.value!=="object"&&f.value!==undefined);
  if(!rest.length||bindings.config.pins.includes(n.id))continue;
  const keys=rest.map(f=>f.key);
  const section=group(n,n.name,keys);
  if(["ImageScaleBy","ImageUpscaleWithModel","UpscaleModelLoader","ImageSharpen","ImageBlur","GrowMask","AnimaControlApply","AnimaPoseControl"].includes(n.type))wrap.append(section);
  else{extras.append(section);extraCount++}
 }
 if(extraCount)wrap.append(details("其他节点参数 · "+extraCount,extras));
 const pins=nodes.filter(n=>bindings.config.pins.includes(n.id));
 if(pins.length){
  wrap.append(title("固定节点"));
  for(const n of pins){
   const shownHere=n.fields.filter(f=>!shown.has(f)&&!Object.values(chosen).some(o=>o.f===f));
   const body=inspectNode({...n,fields:shownHere},nodes,id=>openBoard(id),changed=>{if(changed)render()});
   if(shownHere.length<n.fields.length)body.prepend(hint("本节点的常用参数已显示在上方。"));
   wrap.append(details("#"+n.id+"  "+n.name,body));
  }
 }
 wrap.append(button("浏览全部节点 · "+nodes.length,()=>{simpleCanvas=false;quickTab="list";render(true)},"outline","flow"));
 return wrap;
}
function canvasPanel(all=readNodes()){
 const wrap=box("ng-stack"),nodes=quickTab==="list"?all:branchNodes(all);
 sourceBar(wrap,all);
 const bindings=quickOptions(branchNodes(all));
 if(onNative()&&simpleCanvas)wrap.append(hint("内置流程与当前画布同步，修改会写回原节点。"));
 inlineReference(wrap,onNative()?promptOf(branchNodes(all)):flow);
 const bar=box("qb-tabs",...[["quick","快捷编辑"],["list","节点列表"]].map(([v,label])=>button(label,()=>{quickTab=v;render(true)},quickTab===v?"tinted":"")),space(),button("导出 JSON",downloadWorkflow,"","save"));
 if(onNative()&&simpleCanvas){
  wrap.append(row(button("查看节点",()=>{simpleCanvas=false;quickTab="list";render(true)},"link","flow"),space(),button("导出 JSON",downloadWorkflow,"link","save")));
 }else wrap.append(bar);
 if(!nodes.length){wrap.append(box("tip","没有读到节点，请在 ComfyUI 打开工作流，再点「重读」。"));return wrap}
 if(quickTab==="list")wrap.append(nodePanel(nodes,bindings));
 else wrap.append(quickGroup(nodes,bindings));
 return wrap;
}

const board=$("graphView");
let boardOpen=false,redrawBoard=null;
function closeBoard(){
 if(!boardOpen)return;
 document.activeElement?.blur?.();
 boardOpen=false;board.hidden=true;redrawBoard=null;
 motion.afterExit(board,()=>{if(board.hidden)board.replaceChildren()});
 document.documentElement.classList.remove("yhBoard");document.querySelector("main").inert=false;document.querySelector("header").inert=false;
 render();$("exit").focus({preventScroll:true});
}
function guarded(fn){try{return fn()}catch(e){toast(e.message)}}
function readNodes(){return guarded(graphNodes)||[]}
function editOne(f,changed,focus){
 const label=(keyNames[f.label]||f.label),container=box("ng-control");
 const write=v=>guarded(()=>{f.save(v);changed(f.structure||f.absent)});
 if(f.nativeOnly)return button(label+" · 到原画布编辑",()=>guarded(focus),"outline clip","exit");
 if(f.absent)return button("添加 "+label,()=>write(f.value),"outline clip","plus");
 if(f.file)return box("ng-control",hint(label),button(f.value||"选择图片",()=>pick("image/*",async file=>{await f.upload(file);changed(true)}),"outline clip","up"));
 let x,read;
 const val=f.value;
 if(f.choices?.length){
  const choices=f.choices.slice();
  if(!choices.some(a=>a[0]===val))choices.unshift([val,val||"请选择"]);
  x=el("select");choices.forEach(([v,name],i)=>x.add(new Option(name,String(i),false,v===val)));
  read=()=>choices[Number(x.value)][0];
 }else if(typeof val==="boolean"){
  x=el("input");x.type="checkbox";x.checked=val;read=()=>x.checked;
 }else if(typeof val==="number"){
  x=el("input");x.type="number";x.step=f.step||"any";x.value=val;
  if(Number.isFinite(f.min))x.min=f.min;if(Number.isFinite(f.max))x.max=f.max;
  read=()=>{if(!x.value||!x.validity.valid)throw Error("数值超出范围或步长不符");return Number(x.value)};
 }else if(typeof val==="object"){
  x=el("textarea");x.value=JSON.stringify(val,null,2);x.rows=5;read=()=>JSON.parse(x.value);
 }else{
  x=el(f.large||String(val).length>68?"textarea":"input");x.value=val??"";read=()=>x.value;
 }
 x.setAttribute("aria-label",label);
 x.onchange=()=>{
  try{let v=read();if(JSON.stringify(v)===JSON.stringify(f.value))return;f.save(v);changed(f.structure)}
  catch(e){toast(e.message);if(x.type==="checkbox")x.checked=f.value;else if(x.tagName==="SELECT")x.value=String(f.choices.findIndex(a=>a[0]===f.value));else x.value=typeof f.value==="object"?JSON.stringify(f.value,null,2):f.value}
 };
 const l=el("label",x.type==="checkbox"?"ng-check":"ng-label");
 l.append(el("span","",label+(typeof val==="object"?" · JSON":"")),x);
 container.append(l);return container;
}
function inspectNode(node,nodes,jump,changed){
 const list=box("ng-stack");
 if(node.focus)list.append(button("定位到原画布",()=>guarded(node.focus),"outline","exit"));
 for(const f of node.fields)list.append(editOne(f,changed,node.focus));
 if(!onNative()&&mode!=="flow"&&/^VAEDecode/.test(node.type))list.append(editOne(control(state().params,"decodeTiled","分块解码",{structure:true}),changed));
 if(!node.fields.length&&!node.links.length)list.append(hint("没有独立参数"));
 if(node.links.length)list.append(el("b","ng-sub","输入连线 · 点击编辑上游"));
 for(const link of node.links){
  const from=nodes.find(n=>n.id===link.from);
  const b=button((keyNames[link.name]||link.name)+"  ←  #"+link.from+" "+(from?.name||"外部输入"),()=>jump(link.from),"ng-path");
  b.disabled=!from;list.append(b);
 }
 const dest=nodes.filter(n=>n.links.some(l=>l.from===node.id));
 if(dest.length)list.append(el("b","ng-sub","输出到"));
 for(const n of dest)list.append(button("→  #"+n.id+" "+n.name,()=>jump(n.id),"ng-path"));
 return list;
}
function nodePanel(nodes,bindings){
 const wrap=box("ng-stack"),list=box("ng-stack"),find=el("input");
 find.type="search";find.placeholder="搜索节点、编号或参数名";
 const refreshList=()=>{const top=$("form").scrollTop;render();$("form").scrollTop=top};
 wrap.append(row(find,button("重新读取",refreshList,"outline","refresh")),list);
 const rows=[];
 for(const n of nodes){
  const target=box("ng-stack");
  const line=details("#"+n.id+"  "+n.name,target);
  line.ontoggle=()=>{if(line.open&&!target.childElementCount)target.append(inspectNode(n,nodes,jump,structure=>{if(structure)refreshList()}))};
  const pin=button("",()=>{const active=bindings.config.pins.includes(n.id);
   bindings.config.pins=active?bindings.config.pins.filter(id=>id!==n.id):[...bindings.config.pins,n.id];bindings.keep();paintPin();toast(active?"已取消固定":"已固定到快捷编辑")});
  const paintPin=()=>{const active=bindings.config.pins.includes(n.id);pin.textContent=active?"已固定":"固定";pin.className=active?"tinted":"outline";pin.setAttribute("aria-pressed",String(active))};
  paintPin();const holder=box("qb-row",line,pin);list.append(holder);rows.push({node:n,line,index:[n.id,n.name,n.type,...n.fields.flatMap(f=>[f.label,keyNames[f.label],f.key])].join(" ").toLowerCase()});
 }
 function jump(id){const r=rows.find(r=>r.node.id===id);if(!r)return;find.value="";find.oninput();r.line.open=true;r.line.scrollIntoView({block:"center"})}
 find.oninput=()=>rows.forEach(r=>r.line.parentElement.hidden=!r.index.includes(find.value.toLowerCase().trim()));
 if(!nodes.length)list.append(hint("画布暂无节点，请先打开工作流。"));
 return wrap;
}
function nodeEntry(nodes){
 const bar=row();
 bar.className+=" ng-entry";
 if(mode==="image"&&(window.yhNative||canFile())){
  const view=onNative()?(simpleCanvas?"simple":"graph"):"preset";
  for(const [value,label] of [["simple","内置流程"],["graph","当前画布"],["preset","独立预设"]]){
   bar.append(button(label,()=>setView(value),value===view?"tinted":""));
  }
 }else{
  bar.append(title(modes[mode]+"工作流"));
  if(window.yhNative)bar.append(button("跟随画布",()=>syncCanvas(true),"tinted","flow"));
 }
 {const b=button("",()=>openBoard(),"tinted","flow");b.append(el("span","ng-count","全部节点 · "+nodes.length));bar.append(space(),b)}
 return bar;
}
function openBoard(prefer){
 document.activeElement?.blur?.();
 if(mode==="flow"&&!flow){toast("请先导入 API JSON，或切回文生图查看内置流程");return}
 const nodes=readNodes();
 if(!nodes.length){toast("当前工作流没有节点");return}
 board.hidden=false;boardOpen=true;
 document.documentElement.classList.add("yhBoard");document.querySelector("main").inert=true;document.querySelector("header").inert=true;
 const native=onNative(),builtin=!native&&mode!=="flow",map=new Map(nodes.map(n=>[n.id,n]));
 const back=button("开启面板",closeBoard,"ng-back"),select=el("select"),side=box("ng-side"),scene=box("ng-scene"),plane=box("ng-plane");
 select.setAttribute("aria-label","选择节点");
 select.add(new Option("全部节点 · "+nodes.length,""));if(builtin)select.add(new Option("可选节点","@options"));
 nodes.forEach(n=>select.add(new Option("#"+n.id+"  "+n.name,n.id)));
 const name=title(native?"当前画布":mode==="flow"?flowName:modes[mode]+"工作流");
 const top=box("ng-top",name,select,space(),builtin&&button("可选节点",()=>showNode(null),"ng-add","plus"),framed&&window.yhNative&&button("原画布",()=>{closeBoard();parent.postMessage("yh-close",location.origin)},"","exit"),back);
 const zoomText=el("span"),tools=box("ng-tools",button("−",()=>zoom(.8)),zoomText,button("+",()=>zoom(1.25)),button("适应画布",()=>fit()));
 scene.append(plane);
 board.replaceChildren(top,box("ng-body",box("ng-left",scene,tools),side));
 const W=206,H=132,dx=268,dy=179;
 let z=1,ox=0,oy=0,active=null;
 const graph= document.createElementNS("http://www.w3.org/2000/svg","svg");
 plane.append(graph);
 function depth(n,path=new Set()){
  if(n.level!=null)return n.level;
  if(path.has(n)||path.size>60)return 0;
  path.add(n);
  let d=0;
  for(const l of n.links)if(map.has(l.from))d=Math.max(d,depth(map.get(l.from),path)+1);
  path.delete(n);n.level=d;return d;
 }
 const cols=[];
 for(const n of nodes)(cols[depth(n)]??=[]).push(n);
 const totalH=Math.max(...cols.filter(Boolean).map(c=>c.length))*dy-dy+H,totalW=(cols.length-1)*dx+W;
 function summaryCard(n){
  const values=n.fields.filter(f=>!f.nativeOnly&&!f.absent&&!["节点标题","节点状态"].includes(f.label));
  const lines=values.slice(0,2).map(f=>{
   const v=typeof f.value==="object"?"JSON":typeof f.value==="boolean"?(f.value?"开启":"关闭"):f.value;
   return el("span","ng-brief",(keyNames[f.label]||f.label)+"  "+(v===""?"—":v));
  });
  if(!lines.length)lines.push(el("span","ng-brief",n.links.length+" 条输入连线"));
  n.card.replaceChildren(box("ng-head",el("b","",n.name),el("small","","#"+n.id)),el("span","ng-kind",n.type),...lines);
 }
 function draw(){
  const paths=[];
  for(const n of nodes){
   n.card.style.left=n.x+"px";n.card.style.top=n.y+"px";
   n.links.forEach((l,i)=>{
    const from=map.get(l.from);if(!from)return;
    const x=from.x+W,y=from.y+H/2,x2=n.x,y2=n.y+H/2;
    const off=Math.max(28,Math.abs(x2-x)*.45);
    const bend=x2-x>dx?((i%2)?-1:1)*(105+i*9):0;
    paths.push('<path d="M'+x+' '+y+' C'+(x+off)+' '+(y+bend)+' '+(x2-off)+' '+(y2+bend)+' '+x2+' '+y2+'" stroke="'+from.color+'" fill="none" stroke-width="2.6" opacity="'+(!active||active===n||active===from?1:.28)+'"/>');
   });
  }
  graph.innerHTML=paths.join("");
 }
 for(const c of cols.filter(Boolean))c.forEach((n,i)=>{
  n.x=n.level*dx;n.y=(totalH-(c.length-1)*dy-H)/2+i*dy;
  n.color=/Sampler|CFG/.test(n.type)?"#ff936b":/Text|CLIP/.test(n.type)?"#7dd9ba":/Loader|Lora/.test(n.type)?"#c6a4ff":/Image|Video/.test(n.type)?"#93bfff":"#ebc077";
  n.card=button("",()=>{if(!dragged)showNode(n)},"ng-card");
  n.card.title=n.name+" · "+n.type;n.card.style.setProperty("--node",n.color);summaryCard(n);plane.append(n.card);
 });
 function position(){
  plane.style.transform="translate("+ox+"px,"+oy+"px) scale("+z+")";
  zoomText.textContent=Math.round(z*100)+"%";
  scene.style.backgroundPosition=ox+"px "+oy+"px";
 }
 function fit(){z=Math.max(.06,Math.min(1.24,(scene.clientWidth-48)/totalW,(scene.clientHeight-48)/totalH));ox=(scene.clientWidth-totalW*z)/2;oy=(scene.clientHeight-totalH*z)/2;position()}
 function zoom(k,x=scene.clientWidth/2,y=scene.clientHeight/2){
  const next=Math.max(.06,Math.min(z*k,2.6));ox=x-(x-ox)*next/z;oy=y-(y-oy)*next/z;z=next;position();
 }
 function jump(id){
  const n=map.get(id);if(!n)return;
  if(z<.52)z=.85;
  if(ox+n.x*z<0||ox+(n.x+W)*z>scene.clientWidth||oy+n.y*z<0||oy+(n.y+H)*z>scene.clientHeight||scene.clientWidth<600){
   ox=scene.clientWidth/2-(n.x+W/2)*z;oy=scene.clientHeight/2-(n.y+H/2)*z;
  }
  position();showNode(n);
 }
 function showNode(n,all=false){
  active=n;select.value=n?.id||"";
  nodes.forEach(k=>k.card.classList.toggle("chosen",k===n));draw();
  if(!n&&builtin&&!all){
   select.value="@options";
   const extras=box("ng-stack");
   const redraw=()=>{const y=side.scrollTop;openBoard("extras");board.querySelector(".ng-side").scrollTop=y};
   for(const f of nodeExtras())extras.append(editOne(f,redraw));
   if(loraNames().length)extras.append(editOne({label:"添加 LoRA",value:"",choices:[["","选择 LoRA"],...pairUp(loraNames().filter(name=>!state().loras.some(x=>x.name===name)))],save(v){if(v)toggleLora(v)},structure:true},redraw));
   side.replaceChildren(title("可选节点"),hint("启用后在画布中选择节点，调整具体参数。"),extras);
  }else if(n){
   const update=structure=>{if(structure){openBoard(n.id);return}for(const k of nodes){for(const f of k.fields)if(f.get)f.value=f.get();summaryCard(k)}};
   side.replaceChildren(title("#"+n.id+"  "+n.name),hint(n.type),inspectNode(n,nodes,jump,update));
  }else{
   side.replaceChildren(title("全部节点"),...nodes.map(k=>button("#"+k.id+"  "+k.name,()=>jump(k.id),"ng-path")));
  }
  side.scrollTop=0;
 }
 select.onchange=()=>!select.value?showNode(null,true):builtin&&select.value==="@options"?showNode(null):jump(select.value);
 scene.onwheel=e=>{e.preventDefault();const rect=scene.getBoundingClientRect();zoom(e.deltaY<0?1.12:.89,e.clientX-rect.left,e.clientY-rect.top)};
 let drag=null,dragged=false;
 scene.onpointerdown=e=>{
  const card=e.target.closest(".ng-card"),n=card&&nodes.find(k=>k.card===card);
  dragged=false;drag={x:e.clientX,y:e.clientY,a:n?n.x:ox,b:n?n.y:oy,n};(card||scene).setPointerCapture(e.pointerId);
 };
 scene.onpointermove=e=>{
  if(!drag)return;
  const x=e.clientX-drag.x,y=e.clientY-drag.y;
  if(Math.abs(x)+Math.abs(y)<4&&!dragged)return;
  dragged=true;
  if(drag.n){drag.n.x=drag.a+x/z;drag.n.y=drag.b+y/z;draw()}
  else{ox=drag.a+x;oy=drag.b+y;position()}
 };
 scene.onpointerup=scene.onpointercancel=()=>drag=null;
 redrawBoard=fit;fit();
 const selected=builtin&&prefer==="extras"?null:map.get(prefer)||nodes.find(n=>n.type==="KSampler")||nodes[0];
 if(selected&&z<.52)jump(selected.id);else showNode(selected);back.focus({preventScroll:true});
}
window.addEventListener("resize",()=>redrawBoard?.());
window.addEventListener("yh-native-ready",()=>guarded(()=>syncCanvas(true)));
window.addEventListener("hx-graph-change",()=>syncCanvas());
if(framed&&!demo)setInterval(()=>{
 if(document.hidden||window.frameElement?.hidden||!window.yhNative)return;
 try{syncCanvas()}catch(e){notice("无法同步当前画布 · "+e.message)}
},800);
$("form").addEventListener("change",()=>{
 if(mode==="flow"||onNative())return;
 const label=$("form").querySelector?.(".ng-entry .ng-count");
 if(label)label.textContent="全部节点 · "+readNodes().length;
});

function workflow(){
 const load=button(canFile()?"导入工作流 JSON":"导入 API JSON",()=>pick(".json",acceptJSON),"outline","up");
 const content=box("",row(load,framed&&button("跟随当前画布",()=>syncCanvas(true),"tinted","flow")));
 content.append(el("p","muted","支持自定义视频与多阶段流程。保留原有连线和参数，仅运行可信工作流。"));
 if(!flow){content.append(button("载入示例工作流",()=>loadFlow(YH.build(states.image),"示例 · 文生图"),"tinted","flow"));return content;}
 content.append(row(title(flowName),space(),button("全部节点 · "+Object.keys(flow).length,()=>openBoard(),"tinted","flow")),canvasPanel());
 return content;
}
function render(top=false){
 const form=$("form"),scroll=top?0:form.scrollTop,s=state(),v=mode==="video";
 const opened=new Set(top?[]:[...form.querySelectorAll("details[open]")].map(x=>x.firstChild.textContent));

 const nav=$("nav");
 nav.className=onNative()?"hxNav":"";
 quickTarget=null;currentRef=refBox=null;form.replaceChildren();
 if(!onNative())nav.replaceChildren(...Object.entries(modes).map(([k,label])=>button(k==="image"&&nativeMode?"当前画布":label,()=>{if(k!=="ref"){switchMode(k);return}if(mode!=="image")switchMode("image");useReference()},k===mode?"active":"",k)));
 const nodes=mode==="flow"?[]:readNodes();
 if(mode!=="flow")form.append(nodeEntry(nodes));
 if(!demo&&!window.yhNative?.stamp)form.append(box("tip","未连接 ComfyUI 画布。请从原生画布右侧的「慧星 0.5.1」按钮进入。"));
 if(onNative()){
  form.append(canvasPanel(nodes));
  const tabs=activeGroups.map((g,i)=>button(/角色参考/.test(g.label)?"独立 SDXL":g.label,()=>switchBranch(i),g.enabled?"active":"","",g.title));
  if(!tabs.length)tabs.push(button(simpleCanvas?"内置流程":"当前画布",()=>{quickTab="quick";render(true)},"active","flow"));
  nav.replaceChildren(...tabs,button(simpleCanvas?"当前画布":"内置流程",()=>setView(simpleCanvas?"graph":"simple")),button(canFile()?"工作流":"API 工作流",()=>switchMode("flow")));
  const active=nav.querySelector?.(".active");
  if(active&&nav.scrollWidth>nav.clientWidth)nav.scrollLeft=active.offsetLeft-nav.offsetLeft-(nav.clientWidth-active.offsetWidth)/2;
 }
 else if(mode==="flow")form.append(workflow());
 else{
  const b=button("",()=>gallery("checkpoints"),"model","",s.model);
  b.append(cover("checkpoints",s.model),el("span","",s.model||"选择模型"),space());b.insertAdjacentHTML("beforeend",icon("down"));
  form.append(block(v?"视频底模":"基础模型",el("span","tag",v?"SVD":{xl:"SDXL",sd15:"SD 1.5",auto:"通用"}[s.params.type]),b));
  if(mode==="image")inlineReference(form,YH.build(s,true));
  if(!checkpoints().length)form.append(box("tip","未找到底模，请检查 models/checkpoints 后刷新。"));
  if(["ref","img","video"].includes(mode)){
   const drop=dropzone();if(mode==="ref")drop.append(reference());form.append(drop);
  }
  if(v)form.append(hint("SVD 使用首帧生成视频，请选择带视觉编码器的 SVD 或 SVD-XT 模型。Wan 等其他流程请从「工作流」载入。"));
  else form.append(box("promptGroup",row(title("正面提示词"),space(),button("灵感",templates,"link","spark"),button("整组存档",()=>book("pair"),"link","history")),prompts("style","画风提示词"),prompts("positive","主要提示词")),prompts("negative","负面提示词"),loras());
  form.append(details("高级设置",params()));
 }
 for(const x of form.querySelectorAll("details"))if(opened.has(x.firstChild.textContent))x.open=true;
 form.scrollTop=scroll;
 $("reset").hidden=mode==="flow"||onNative();runState();
}
function runState(){
 const amount=$("queueAmount");amount.disabled=!demo&&(onNative()||mode==="flow");if(amount.disabled)amount.value="1";
 $("run").disabled=submitting||uploading||!!(onNative()&&activeGroups.length&&branchIndex<0);
 $("run").innerHTML=icon("spark")+(submitting?"提交中…":onNative()?(canFile()?"模拟生成":"运行当前画布"):demo?(liveList().length?"加入队列":mode==="video"?"模拟生成视频":"模拟生成"):liveList().length?"加入队列":mode==="flow"?"运行工作流":mode==="video"?"生成视频":"开始生成");
}
$("reset").onclick=()=>{
 const s=state();s.params=YH.defaults(mode,YH.guess(s.model));align(s);persist();render();toast("已恢复默认参数，保留底模、提示词和 LoRA");
};

function media(file,large=false){
 const video=/\.(mp4|webm|mov|mkv|m4v)$/i.test(file.filename),x=video?el("video"):picture(large?view(file):thumb(file),file.filename);
 if(!large&&!video&&!demo){
  const failed=x.onerror;
  x.onerror=()=>{x.onerror=failed;x.src=view(file)};
 }
 if(video&&!large){const label=el("span","blank","视频");return label}
 if(video){x.src=view(file);x.controls=large;x.loop=true;x.muted=true;x.autoplay=large;x.playsInline=true;x.preload="metadata"}
 return x;
}
let previewRevision=0;
function swapPreview(next){
 const stage=$("stage"),previous=stage.firstElementChild,revision=++previewRevision;
 if(!previous||!motion.duration()||next.tagName!=="IMG"||previous.tagName!=="IMG"||!next.decode||previous.src===next.src){
  stage.replaceChildren(next);return;
 }
 const commit=()=>{
  if(revision!==previewRevision)return;
  if(!next.naturalWidth){stage.replaceChildren(el("span","blank","图片加载失败"));return}
  stage.replaceChildren(next);
  previous.setAttribute("aria-hidden","true");
  previous.style.pointerEvents="none";
  previous.style.backgroundColor="var(--stage)";
  stage.append(previous);
  const fade=motion.play(previous,[{opacity:1},{opacity:0}]);
  if(fade)fade.finished.then(()=>previous.remove(),()=>previous.remove());else previous.remove();
 };
 next.decode().then(commit,commit);
}
function show(file=null){
 current=file;collection.current(file);
 const video=file&&/\.(mp4|webm|mov|mkv|m4v)$/i.test(file.filename);
 const x=file?media(file,true):picture(landscape(example),examples[example][0]);
 if(!video){x.loading="eager";x.fetchPriority="high"}
 if(!file)x.className="example";
 if(!video)x.onclick=()=>zoom();
 swapPreview(x);
 $("badge").textContent=file?((file.job?"#"+file.job+" · ":demo?"示例 · ":"")+(file.title||"画面")):"示例画面";document.querySelector(".viewhead strong").textContent=!file?"画布预览":file===recent[0]?"最新完成":"历史预览";
 $("save").disabled=!file;$("reuse").disabled=!file||!!video;
 const strip=$("strip");
 if(!strip._rail){
  const tray=box("thumbs"),count=hint("");
  const head=row(title("历史作品"),count,space(),collection.folder(),button("回到最新",()=>{if(recent[0])show(recent[0]);tray.scrollLeft=0},"link artLatest"),button("查看全部",historyPanel,"link","history"));
  strip.replaceChildren(head,tray);strip._rail={tray,count,items:new Map()};
 }
 const {tray,count,items}=strip._rail;
 if(recent!==strip._recent){
  const first=recent[0];
  count.textContent=(recent.length===120?"最近 ":"")+recent.length+" 张";
  count.title=first?.job?"最新完成 #"+first.job+" · "+first.filename:"最近 120 张，最新作品排在最前";
  syncTiles(tray,items,f=>{
   const go=button("",()=>show(f),"artGo","","查看 "+(f.title||f.filename));
   const image=media(f);
   if(f===first)image.loading="eager";
   go.append(image,el("span","",f.job?"#"+f.job:f.title||f.filename));
   return box("artFrame",go,collection.star(f));
  });
  strip._recent=recent;
  refreshOpenHistory();
 }
 strip._chosen?.classList.remove("active");strip._chosen=items.get(file);
 strip._chosen?.classList.add("active");
 if(recent[0]===file){
  tray.scrollLeft=0;
  const first=strip._chosen;
  if(first)requestAnimationFrame(()=>{if(strip._chosen===first)tray.scrollLeft=0});
 }
}
function zoom(){
 const x=current?media(current,true):picture(landscape(example));x.className="big";
 modal(current?.filename||examples[example][0],x);$("dialog").className="zoom";
}
$("full").onclick=zoom;
$("save").onclick=()=>{if(!current)return;const a=el("a");a.href=view(current);a.download=current.filename;a.click()};
$("reuse").onclick=async()=>{
 if(!current)return;
 try{
  const target=currentRef;
  if(!target)throw Error("请在文生图页面中使用角色参考");
  const f=current,r=await fetch(view(f));if(!r.ok)throw Error("作品已被移动或删除");
  const blob=await r.blob();
  if(currentRef!==target)throw Error("画布已变化，请重新点选图片");
  target.enabled=true;await assignFile(target,new File([blob],f.filename,{type:blob.type}));
  refBox?.scrollIntoView?.({block:"nearest"});
  if(innerWidth<=760)window.scrollTo(0,0);
 }catch(err){notice(err.message)}
};
function syncTiles(container,items,create){
 const keep=new Set(recent);
 for(const [file,node] of items)if(!keep.has(file)){node.remove();items.delete(file)}
 recent.forEach((file,i)=>{
  let node=items.get(file);
  if(!node){node=create(file);items.set(file,node)}
  if(container.children[i]!==node)container.insertBefore(node,container.children[i]||null);
 });
}
function historyTile(f){
 const b=button("",()=>{show(f);closeModal()},"tile");
 b.append(media(f),el("b","",(f.job?"#"+f.job+" · ":"")+f.filename));
 return box("artCell",b,collection.star(f));
}
function refreshOpenHistory(){
 const pane=$("dialog")._history;
 if(!pane||!$("dialog").open||!pane.grid.isConnected)return;
 syncTiles(pane.grid,pane.items,historyTile);
 pane.empty.hidden=!!recent.length;
 pane.latest.disabled=!recent.length;
 pane.label.textContent=recent[0]?.job?"最新 #"+recent[0].job:recent.length+" 张";
}
function historyPanel(){
 const grid=box("cards"),label=hint(""),empty=hint("还没有生成记录");
 const latest=button("回到最新",()=>{if(recent.length)show(recent[0]);closeModal()},"link");
 const tools=row(collection.folder(),label,space(),latest);
 const pane={grid,items:new Map(),label,empty,latest};
 if(!demo){
  const recover=button("找回作品",()=>recoverHistory(pane,recover),"outline","refresh","读取本机 ComfyUI 最近 10 个任务");
  tools.append(recover);
 }
 modal("生成历史",tools,empty,grid);
 $("dialog")._history=pane;
 refreshOpenHistory();
}
$("history").onclick=historyPanel;
const jobs=new Map(),busyStates=["running","pending","submitted"];
const statusLabel={running:"执行中",pending:"排队中",submitted:"已提交",done:"已完成",failed:"失败",cancelled:"已取消",unknown:"待核对"};

let submitting=false,queueError="",selectedJob=null;
const ongoing=t=>busyStates.includes(t.status);

const clock=n=>n?new Date(n).toLocaleString("zh-CN",{hour12:false}):"未记录";
const collection=window.HXCollection.mount({$,box,el,row,title,hint,space,button,modal,toast,storage,modes,view,demo,user,clock,elapsed});
function elapsed(ms){
 if(!Number.isFinite(ms)||ms<0)return "未记录";
 if(ms<60000)return (ms/1000).toFixed(1)+" 秒";
 return Math.floor(ms/60000)+" 分 "+Math.floor(ms%60000/1000)+" 秒";
}
function cost(t){
 if(!t.start)return "未记录";
 const end=t.end||t.pausedAt||(t.status==="running"?Date.now():0);
 return end>=t.start?(t.approx?"约 ":"")+elapsed(end-t.start-(t.pauseMs||0)):"未记录";
}

function compare(a,b){
 const ord=t=>["running","submitted"].includes(t.status)?0:t.status==="pending"?1:3;
 return ord(a)-ord(b)||(ord(a)===1?(a.number??0)-(b.number??0):(b.end||b.added||0)-(a.end||a.added||0));
}
function summary(t){
 return (t.number!=null?"#"+t.number:"任务 "+t.id.slice(0,6))+" · "+(modes[t.mode]||"ComfyUI")+(t.model?" · "+clean(t.model):"");
}
function progressLabel(t){
 return [t.node,t.step].filter(Boolean).join(" · ")||(t.status==="running"?"正在执行":statusLabel[t.status]);
}
let liveCache=[],dirtyLive=true;
function liveList(){
 if(dirtyLive){liveCache=[...jobs.values()].filter(ongoing).sort(compare);dirtyLive=false}
 return liveCache;
}
function paintQueue(){
 const live=liveList(),t=live[0],running=(t&&t.status!=="pending"?1:0);
 if($("queueCount").textContent!==String(live.length))$("queueCount").textContent=String(live.length);
 $("progress").hidden=!t&&!queueError;
 $("cancel").hidden=!demo||!t||!t.own;
 $("cancel").onclick=()=>t&&cancelJob(t);
 $("status").textContent=queueError||(demo&&paused18&&t?"已暂停 · "+live.length+" 个任务":null)||(t?summary(t)+" · "+progressLabel(t)+(live.length>running?" · 等待 "+(live.length-running):""):"");
 const bar=$("progressBar");
 if(t?.ratio!=null)bar.value=t.ratio;else bar.removeAttribute("value");
 bar.hidden=!t;
 if(queueDirty)runState();
 drawDock(live);
 if(selectedJob&&$("dialog").open&&detailUpdate&&$("dhead").firstChild.textContent==="任务详情")detailUpdate();
}
function cancelJob(t){
 if(!ongoing(t))return;
 if(t.pausedAt){t.pauseMs=(t.pauseMs||0)+Date.now()-t.pausedAt;delete t.pausedAt}
 t.status="cancelled";t.end=Date.now();queueDirty=dirtyLive=true;paintQueue();
}


let detailUpdate=null;
function taskDetail(t){
 selectedJob=t.id;
 const grid=box("cards");
 for(const f of t.files||[]){
  const b=button("",()=>{closeModal();show(f);zoom()},"tile");
  b.append(media(f),el("b","",f.filename));grid.append(box("artCell",b,collection.star(f)));
 }
 const data=box("jobFacts"),live=el("progress"),msg=el("p","muted");
 const before=t.status;
 detailUpdate=()=>{
 if(t.status!==before){taskDetail(t);return}
 if(!ongoing(t)&&data.childElementCount)return;
 data.replaceChildren();
 live.hidden=t.status!=="running";
 if(t.ratio==null)live.removeAttribute("value");else live.value=t.ratio;
 msg.textContent=ongoing(t)?progressLabel(t):t.files?.length?"点击任一结果放大查看":"未返回可预览的文件";
 for(const [k,v] of [["任务编号",t.serverId||t.id],["状态",statusLabel[t.status]],["添加时间",clock(t.added)],["开始时间",(t.approx?"约 ":"")+clock(t.start)],["结束时间",clock(t.end)],["执行耗时",cost(t)],["排队时间",t.start&&t.added?(t.approx?"约 ":"")+elapsed(t.start-t.added):"未记录"],["模型",t.model||"未记录"],["提示词摘要",t.prompt||"未记录"]])data.append(hint(k),el("span","",v));
 };
 detailUpdate();
 modal("任务详情",row(button("返回列表",openTasks,"outline"),space(),title("#"+t.number+" · "+modes[t.mode]),t.snapshot?button("查看工作流",()=>graphDetail(t),"outline","flow"):box("")),msg,live,data,t.error?box("tip",t.error):box(""),grid);
}

$("dialog").addEventListener("close",()=>{selectedJob=null;if(!$("dialog").open){$("dialog")._artDispose?.();$("dialog")._history=null}});
$("run").onclick=async()=>{
 if(submitting||uploading)return;
 if(onNative()&&activeGroups.length&&branchIndex<0){notice("请先选择一个运行分区");return}
 notice();

 try{
  if(currentRef?.enabled&&refStatus(currentRef))throw Error(refStatus(currentRef));
  if(!demo){submitting=true;runState();await queueLive();return}
  if(onNative()&&canFile()){
   const nodes=readNodes();
   const graph=promptOf(branchNodes(nodes));
   enqueueSample(graph);return;
  }
  if(mode==="flow"&&!flow)throw Error("请先导入工作流");
  const s=state();
  enqueueSample(mode==="flow"?structuredClone(flow):YH.build({...s,params:{...s.params,batch:1}}));
 }catch(err){notice(err.message)}
 finally{submitting=false;runState()}
};

let activeTask=null,watchTimer,monitoring=false,pumpBusy=false,progressFrame=0;
const activeKey=storage+"-active";
function jobChanged(){
 queueDirty=dirtyLive=true;paintQueue();
}
function onEvent(type,data){
 const t=activeTask;
 if(!t||!t.serverId||data?.prompt_id!==t.serverId)return;
 if(type==="executed"&&data.node!=null&&data.output){
  const output={};
  for(const k of ["images","videos","gifs"])if(Array.isArray(data.output[k]))output[k]=data.output[k];
  if(Object.keys(output).length)(t.delivered??=Object.create(null))[data.node]=output;
  return;
 }
 if(["execution_success","execution_error","execution_interrupted"].includes(type)){
  if(type==="execution_success"){t.confirmed=true;t.node="正在同步作品";t.step="";paintQueue()}
  if(type==="execution_interrupted")t.interrupted=true;
  t.refreshDue=true;
  if(type==="execution_error")t.error=data.exception_message||"执行失败";
  checkTask();return;
 }
 if(!["executing","progress","execution_start"].includes(type))return;
 if(!t.start){t.approx=true;t.start=Date.now();t.status="running";queueDirty=dirtyLive=true}
 if(data.node!=null)t.node=t.snapshot?.[data.node]?.class_type||"节点 "+data.node;
 if(type==="progress"&&Number(data.max)>0){
  t.ratio=Math.min(1,Math.max(0,data.value/data.max));
  t.step=data.value+" / "+data.max+" · "+Math.round(100*t.ratio)+"%";
 }else{t.step="";t.ratio=null}
 if(!document.hidden&&!progressFrame)progressFrame=requestAnimationFrame(()=>{progressFrame=0;paintQueue()});
}
function connect(){
 if(demo||sock?.readyState<2)return;
 try{
  const u=new URL(url("ws",{clientId:client}));u.protocol=location.protocol==="https:"?"wss:":"ws:";
  sock=new WebSocket(u);
  sock.onmessage=e=>{
   if(typeof e.data!=="string")return;
   try{const {type,data}=JSON.parse(e.data);if(type==="status"&&data?.sid)client=data.sid;onEvent(type,data)}catch{}
  };
  sock.onclose=()=>{sock=null;setTimeout(connect,5000)};
 }catch{}
}
function fileKey(f){
 return JSON.stringify([f.type||"output",f.subfolder||"",f.filename]);
}
function mergeRecent(incoming,existing){
 const found=new Set(),items=[];
 for(const f of [...incoming,...existing]){
  const key=fileKey(f);
  if(found.has(key))continue;
  found.add(key);items.push(f);
  if(items.length===120)break;
 }
 return items;
}
function recoverable(data,known){
 const list=Object.entries(data||{}).reverse().map(([serverId,entry])=>{
  const events=entry?.status?.messages||[];
  const end=events.find(([k])=>k==="execution_success")?.[1]?.timestamp;
  return {serverId,entry,end:Number(end)||0};
 }).sort((a,b)=>b.end-a.end);
 const files=[];
 for(const {serverId,entry,end} of list){
  if(!entry||entry.status?.completed===false||entry.status?.status_str==="error")continue;
  if(entry.status?.messages?.some(([k])=>k==="execution_interrupted"||k==="execution_error"))continue;
  for(const f of readOutput(entry,{serverId,mode:"flow"})){
   if(f.type!=="output")continue;
   f.completedAt=end;
   files.push(f);
  }
 }
 const existing=new Map(known.map(f=>[fileKey(f),f]));
 return mergeRecent(files,[]).filter(f=>{
  const old=existing.get(fileKey(f));
  return !old||old.run!==f.run&&f.completedAt>(old.completedAt||0);
 });
}
async function recoverHistory(pane,trigger){
 trigger.disabled=true;trigger.textContent="读取中…";
 try{
  const response=await request("history?max_items=10",{cache:"no-store",signal:AbortSignal.timeout(15000)});
  if($("dialog")._history!==pane||!$("dialog").open)return;
  const candidates=recoverable(response,recent);
  if(!candidates.length){toast("最近 10 个任务没有可补入的已保存作品");return}
  const grid=box("cards"),selected=new Set();
  const save=button("补入所选",()=>{
   const fresh=recoverable(response,recent).filter(f=>selected.has(fileKey(f)));
   if(fresh.length){
    recent=mergeRecent(fresh,recent).sort((a,b)=>(b.completedAt||0)-(a.completedAt||0));
    persist();show(recent[0]);
   }
   historyPanel();toast("已补入 "+fresh.length+" 张作品");
  },"primary");
  save.disabled=true;
  for(const file of candidates){
   const key=fileKey(file),b=button("",()=>{
    if(selected.has(key))selected.delete(key);else selected.add(key);
    b.setAttribute("aria-pressed",String(selected.has(key)));
    save.textContent="补入所选 · "+selected.size;save.disabled=!selected.size;
   },"tile hxRecover");
   b.setAttribute("aria-pressed","false");
   b.append(media(file),el("b","",file.filename));grid.append(b);
  }
  modal("找回作品",row(button("返回历史",historyPanel,"link"),space(),save),
   hint("来自此 ComfyUI 最近 10 个任务。点击选择自己的图片，只补入本地历史，最多保留最近 120 张。"),grid);
 }catch(e){if($("dialog")._history===pane&&$("dialog").open)toast("读取失败，请检查 ComfyUI 连接后重试")}
 finally{trigger.disabled=false;trigger.textContent="找回作品"}
}
const readOutput=(entry,t)=>{
 const files=new Map();
 for(const [output,out] of Object.entries(entry.outputs||{})){
  for(const key of ["images","gifs","videos"]){
   if(!Array.isArray(out?.[key]))continue;
   for(const v of out[key]){
    if(typeof v?.filename!=="string"||!v.filename)continue;
    const f={output,run:t.serverId,filename:v.filename,subfolder:v.subfolder||"",type:v.type||"output",mode:t.mode,job:t.number,title:v.filename};
    files.set(fileKey(f),f);
   }
  }
 }
 const all=Array.from(files.values()),saved=all.filter(f=>f.type==="output");
 return saved.length?saved:all;
};
function finishTask(t,result,error="",graph){
 if(activeTask!==t)return;
 clearTimeout(watchTimer);activeTask=null;
 try{sessionStorage.removeItem(activeKey)}catch{}
 delete t.delivered;
 t.status=result;t.end=t.serverEnd||Date.now();t.error=error;t.ratio=null;t.step="";
 if(error){paused18=true;notice(error+" 后续任务已暂停。")}
 if(t.files?.length){
  try{collection.collect(t,graph)}catch{notice("生成结果已收到，但未能记录绘画参数。")}
  for(const f of t.files)f.completedAt=t.end;
  recent=mergeRecent(t.files,recent);
  persist();show(recent[0]);
 }
 const old=[...jobs.values()].filter(j=>!ongoing(j)).sort(compare);
 for(const j of old.slice(120))if(j.id!==selectedJob)jobs.delete(j.id);
 for(const j of old.slice(20))if(j.id!==selectedJob){delete j.canvasCopy;delete j.snapshot}
 queueError="";jobChanged();setTimeout(pump,0);
}
async function checkTask(){
 const t=activeTask;if(monitoring||!t?.serverId)return;
 clearTimeout(watchTimer);monitoring=true;t.refreshDue=false;
 try{
  const h=await request("history/"+encodeURIComponent(t.serverId),{cache:"no-store",signal:AbortSignal.timeout(12000)});
  if(t!==activeTask)return;
  queueError="";
  const entry=h[t.serverId];
  if(t.interrupted)return finishTask(t,"cancelled");
  if(entry){
   const messages=entry.status?.messages||[];
   const start=messages.find(x=>x[0]==="execution_start")?.[1]?.timestamp;
   if(start>1e12){t.start=start;t.approx=false}const end=messages.find(x=>["execution_success","execution_error","execution_interrupted"].includes(x[0]))?.[1]?.timestamp;if(end>=t.start)t.serverEnd=end;
   if(messages.some(x=>x[0]==="execution_interrupted"))return finishTask(t,"cancelled");
   if(entry.status?.status_str==="error"||t.error)return finishTask(t,"failed",t.error||"ComfyUI 执行失败。");
   if(entry.status?.completed===false&&!t.confirmed)return;
   t.files=readOutput(entry,t);
   if(t.confirmed&&t.delivered&&!t.files.some(f=>f.type==="output")){
    const delivered=readOutput({outputs:t.delivered},t);
    if(delivered.some(f=>f.type==="output")||!t.files.length)t.files=delivered;
   }
   if(!t.files.length&&(t.emptyPolls=(t.emptyPolls||0)+1)<3)return;
   return finishTask(t,"done","",entry.prompt?.[2]);
  }
  if(t.error)return finishTask(t,"failed",t.error);
  if(t.confirmed){
   const files=readOutput({outputs:t.delivered},t);
   t.historyMiss=(t.historyMiss||0)+1;
   if(files.length&&t.historyMiss>=2&&(files.some(f=>f.type==="output")||t.historyMiss>=5)){
    t.files=files;return finishTask(t,"done");
   }
  }
  if(!t.lastCount||Date.now()-t.lastCount>8000){
   const stat=await request("prompt",{signal:AbortSignal.timeout(8000)});
   if(t!==activeTask)return;
   t.lastCount=Date.now();
   const left=stat?.exec_info?.queue_remaining;
   if(left===0){if((t.missing=(t.missing||0)+1)>=3)return finishTask(t,"unknown","未找到任务结果，请到 ComfyUI 核对。")}
   else t.missing=0;
  }
  if(!document.hidden)paintQueue();
 }catch{queueError="正在等待 ComfyUI 恢复连接";paintQueue()}
 finally{
  monitoring=false;
  if(t===activeTask){
   const urgent=t.refreshDue||t.confirmed&&(t.fastChecks=(t.fastChecks||0)+1)<=4;
   watchTimer=setTimeout(checkTask,urgent?200:document.hidden?6500:1800);
  }
 }
}
async function pump(){
 if(demo||pumpBusy||paused18||activeTask||!connected)return;
 const t=liveList().find(j=>j.status==="pending");if(!t)return;
 activeTask=t;pumpBusy=true;t.status="submitted";jobChanged();
 try{
  const body={prompt:t.snapshot,client_id:client,extra_data:t.canvasCopy?{extra_pnginfo:{workflow:t.canvasCopy}}:{}};
  const data=await request("prompt",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body),signal:AbortSignal.timeout(30000)});
  if(!data.prompt_id)throw Error("服务未返回任务编号。");
  t.serverId=data.prompt_id;
  try{sessionStorage.setItem(activeKey,JSON.stringify({id:t.id,serverId:t.serverId,mode:t.mode,number:t.number,added:t.added,split:t.split,model:t.model}))}catch{}
  checkTask();
 }catch(err){finishTask(t,"failed","提交未确认，请先在 ComfyUI 核对，避免重复生成。"+err.message)}
 finally{pumpBusy=false}
}
function restoreTask(){
 const a=(()=>{try{return JSON.parse(sessionStorage.getItem(activeKey))}catch{return null}})();
 if(a?.serverId&&typeof a.serverId==="string"&&/^[\w-]+$/.test(a.serverId)){
  activeTask={...a,files:[],status:"submitted",own:true};
  jobs.set(a.id,activeTask);number=Math.max(number,a.number||0);jobChanged();checkTask();
 }
}
async function queueLive(){
 const amount=Number($("queueAmount").value);
 if(!Number.isInteger(amount)||amount<1||amount>100)throw Error("任务数请填 1 至 100。");
 if(!connected)throw Error("请刷新与 ComfyUI 的连接。");
 const referenceConfig=currentRef?.enabled?{...currentRef}:null;
 const native=onNative(),context=native?"flow":mode,s=structuredClone(state());
 s.params.batch=1;
 let canvasCopy,graph;
 if(native){
  if(amount!==1)throw Error("当前画布一次提交一个工作流。请检查原节点中的批量值。");
  if(!canvasToken)throw Error("还没有读到当前工作流，请重新读取画布");
  const token=canvasToken;
  let compiled;
  try{compiled=await window.yhNative.compile(token)}
  catch(error){syncCanvas();throw error}
  if(!onNative()||token.key!==canvasToken?.key)throw Error("画布已切换，未提交之前的工作流");
  graph=JSON.parse(JSON.stringify(compiled.output));canvasCopy=compiled.workflow?JSON.parse(JSON.stringify(compiled.workflow)):null;
 }else if(context==="flow"){
  if(!flow)throw Error("请先导入一个 API 工作流。");if(amount!==1)throw Error("API 工作流一次提交一项，避免使用相同种子重复运行。");
  graph=structuredClone(flow);
 }else{
  graph=YH.build(s);
  const missing=[...new Set(Object.values(graph).map(n=>n.class_type).filter(k=>!info[k]))];
  await Promise.all(missing.map(async k=>Object.assign(info,await request("object_info/"+encodeURIComponent(k)).catch(()=>({})))));
  YH.check(graph,info);
 }
 const baseGraph=graph;
 graph=linkedGraph(graph,referenceConfig);
 if(referenceConfig){
  for(const [key,n] of Object.entries(graph))if(!Object.hasOwn(baseGraph,key))YH.check({[key]:n},info);
 }
 const nodes=Object.values(graph||{});
 if(!nodes.length)throw Error("当前工作流没有可执行节点。");
 const model=nodes.map(n=>n.inputs?.ckpt_name||n.inputs?.unet_name).find(Boolean)||s.model;
 const prompt=native||context==="flow"?nodes.find(n=>typeof n.inputs?.text==="string")?.inputs.text||"工作流":YH.join(s.style,s.positive);
 for(let i=0;i<amount;i++){
  const id="local-"+(++number),snapshot=i&&!native&&context!=="flow"?linkedGraph(YH.build(s),referenceConfig):graph;
  jobs.set(id,{id,number,added:Date.now(),status:"pending",files:[],mode:context,model,prompt,snapshot,canvasCopy,withReference:!!referenceConfig,own:true,split:context==="flow"?null:window.HXCollection.prompts(s)});
 }
 $("queueAmount").value="1";jobChanged();pump();
}


const now=Date.now();
const exampleFile=(i,m="image")=>({filename:samples[i].caption+".svg",src:samples[i].src,title:samples[i].caption,mode:m});


let number=demo?108:recent.reduce((a,f)=>Math.max(a,Number(f.job)||0),0);
const mobileQ=matchMedia("(max-width:760px)");
const dock=$("taskDock"),rows18=new Map(),selected18=new Set(),limit18=40;
let tickTimer,paused18=false,visible18=limit18,taskTab="all",queueDirty=true;
const qTabs=box("qTabs"),qBody=box("qBody"),qHead=box("qHead"),qCount=hint(""),qMore=button("加载更多",()=>{visible18+=limit18;queueDirty=dirtyLive=true;paintQueue()},"outline");
const pauseBtn=button("暂停",()=>{
 paused18=!paused18;
 if(!demo){jobChanged();if(!paused18)pump();return}
 const t=liveList().find(a=>a.status==="running");
 if(t){if(paused18)t.pausedAt=Date.now();else{t.pauseMs=(t.pauseMs||0)+Date.now()-t.pausedAt;delete t.pausedAt}}
 queueDirty=dirtyLive=true;paintQueue();if(!paused18)tick();
},"outline");
pauseBtn.title=demo?"暂停或继续模拟队列":"暂缓发送下一项，已提交的任务继续运行";
const qAll=el("input");qAll.type="checkbox";qAll.setAttribute("aria-label","全选等待任务");
const pickAll=el("label","check");pickAll.append(qAll,"全选等待");
const delSel=button("删除所选",()=>dropPending(false),"danger"),delAll=button("清空等待",()=>dropPending(true),"danger");
qAll.onchange=()=>{selected18.clear();if(qAll.checked)for(const t of jobs.values())if(t.status==="pending")selected18.add(t.id);queueDirty=dirtyLive=true;paintQueue()};
function dropPending(all){
 let removed=0;for(const [id,t] of jobs)if(t.status==="pending"&&(all||selected18.has(id))){jobs.delete(id);selected18.delete(id);removed++}
 queueDirty=dirtyLive=true;paintQueue();if(removed)toast("已移除 "+removed+" 个等待任务");
}
const shade=button("",foldQueue,"drawerShade","","关闭任务列表");
shade.hidden=true;document.body.append(shade);
function setDock(show){
 dock.hidden=!show;
 document.querySelector("main").classList.toggle("qHidden",!show);
 $("tasks").setAttribute("aria-controls","taskDock");
 $("tasks").setAttribute("aria-expanded",String(show));
 shade.hidden=!mobileQ.matches||!show;
 document.body.classList.toggle("drawerOpen",!shade.hidden);
 if(show){queueDirty=true;drawDock(liveList())}
}
function openTasks(){
 if($("dialog").open)closeModal();
 setDock(true);dock.focus({preventScroll:true});
}
function foldQueue(){setDock(false);$("tasks").focus({preventScroll:true})}
mobileQ.addEventListener("change",()=>setDock(!mobileQ.matches));
qHead.append(title("任务列表"),space(),pauseBtn,button("",foldQueue,"","x","收起任务列表"));
for(const [k,label] of [["all","全部"],["live","进行中"],["done","已完成"]]){
 const b=button(label,()=>{taskTab=k;visible18=limit18;queueDirty=dirtyLive=true;qBody.scrollTop=0;paintQueue()});
 b.dataset.k=k;qTabs.append(b);
}
const qTools=box("qTools",pickAll,space(),delSel,delAll);
dock.append(qHead,qCount,qTabs,qTools,qBody);
$("tasks").onclick=()=>dock.hidden?openTasks():foldQueue();
setDock(!mobileQ.matches);
function buildLine(t){
 const pick=el("input");pick.type="checkbox";pick.setAttribute("aria-label","选择等待任务 "+t.number);
 pick.onchange=()=>{if(t.status!=="pending")return;pick.checked?selected18.add(t.id):selected18.delete(t.id);paintQueue()};
 const image=box("qImg"),tag=el("span","state"),when=hint(""),msg=el("span","qMsg"),bar=el("progress"),info=box("qInfo",row(el("b","","#"+t.number),el("span","",modes[t.mode]||"工作流"),space(),tag),msg,when,bar);
 const detail=button("",()=>taskDetail(t),"qOpen","","查看任务 #"+t.number);
 detail.append(image,info);
 const node=box("qLine",pick,detail);
 return {node,update(){
  if(this.last!==t.status||this.file!==t.files?.[0]){
   this.file=t.files?.[0];this.last=t.status;pick.hidden=t.status!=="pending";tag.className="state "+t.status;
   if(t.files?.length)image.replaceChildren(media(t.files[0]));
   else image.innerHTML=icon(ongoing(t)?"refresh":"image");
   bar.hidden=t.status!=="running";
  }
  pick.checked=selected18.has(t.id);
  const infoText=ongoing(t)?progressLabel(t):t.prompt||"查看结果";
  const label=t.pausedAt?"已暂停":statusLabel[t.status],time=new Date(t.added).toTimeString().slice(0,8)+" 添加"+(t.start?" · "+cost(t):"");
  if(tag.textContent!==label)tag.textContent=label;
  if(when.textContent!==time)when.textContent=time;
  if(msg.textContent!==infoText)msg.textContent=infoText;
  if(t.ratio==null)bar.removeAttribute("value");else if(bar.value!==t.ratio)bar.value=t.ratio;
 }};
}
function drawDock(live){
 if(dock.hidden){queueDirty=false;return}
 const waitingCount=live.length-(live[0]&&live[0].status!=="pending"?1:0);
 if(queueDirty){
  for(const id of selected18)if(jobs.get(id)?.status!=="pending")selected18.delete(id);
  queueDirty=false;
  const count=live.length-waitingCount;
  qCount.textContent=(paused18?(demo?"已暂停 ":"暂停提交 · "):"执行 ")+count+"  ·  等待 "+waitingCount+"  ·  完成 "+[...jobs.values()].filter(x=>x.status==="done").length;
  pauseBtn.textContent=paused18?"继续":"暂停";pauseBtn.classList.toggle("tinted",paused18);
  for(const b of qTabs.children)b.classList.toggle("active",b.dataset.k===taskTab);
  qTools.hidden=taskTab==="done";
  const list=[...jobs.values()].filter(t=>taskTab==="all"||(taskTab==="live"?ongoing(t):t.status==="done")).sort(compare);
  const showNow=list.slice(0,visible18),keep=new Set(showNow.map(t=>t.id));
  for(const [id,r] of rows18)if(!keep.has(id)){r.node.remove();rows18.delete(id)}
  qBody.querySelector(".qEmpty")?.remove();
  let pos=0;
  for(const t of showNow){
   let item=rows18.get(t.id);
   if(!item){item=buildLine(t);rows18.set(t.id,item)}
   if(qBody.children[pos]!==item.node)qBody.insertBefore(item.node,qBody.children[pos]||null);
   item.update();pos++;
  }
  if(!list.length)qBody.append(box("qEmpty","暂无任务"));
  if(list.length>visible18){qMore.textContent="再看 "+Math.min(limit18,list.length-visible18)+" 条";qBody.append(qMore)}else qMore.remove();
 }else{
  if(live[0]?.status==="running")rows18.get(live[0].id)?.update();
 }
 qAll.disabled=delAll.disabled=!waitingCount;
 qAll.checked=!!waitingCount&&selected18.size===waitingCount;
 qAll.indeterminate=!!selected18.size&&!qAll.checked;
 delSel.disabled=!selected18.size;
 const txt=selected18.size?"删除 "+selected18.size+" 项":"删除所选";if(delSel.textContent!==txt)delSel.textContent=txt;
}
function graphDetail(t){
 const visual=t.withReference?null:t.canvasCopy;
 const pane=box("snapList");
 for(const [id,n] of Object.entries(t.snapshot)){
  const pre=el("pre","",JSON.stringify(n.inputs,null,2));
  pane.append(details("#"+id+" · "+n.class_type,pre));
 }
 const download=button("导出任务 JSON",()=>{
  const link=el("a");link.href=URL.createObjectURL(new Blob([JSON.stringify(visual||t.snapshot,null,2)],{type:"application/json"}));link.download="HuiXing-"+t.number+(visual?"-canvas":"-api")+".json";link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000);
 },"outline","save");
 modal("任务 #"+t.number+" · 工作流快照",row(button("返回任务",()=>taskDetail(t),"outline"),space(),download),hint(visual?"以下为提交时的分区控件。导出保留整张画布、原连线和开关。":"提交时的 API 节点和输入值。展开查看参数和连接。"),pane);
}
function enqueueSample(graph){
 const field=$("queueAmount"),amount=Number(field.value);
 if(!Number.isInteger(amount)||amount<1||amount>100){toast("任务数请填 1 到 100 的整数");field.focus();return}
 const s=state(),canvasCopy=onNative()&&!currentRef?.enabled?structuredClone(offlineCanvas()):null;
 const snapshot=linkedGraph(structuredClone(graph),currentRef);
 const branchMode=onNative()?branchModeName():mode;
 const passes=Object.values(graph).filter(n=>n.class_type.includes("Sampler")).map(n=>n.inputs.steps).filter(x=>Number.isInteger(x)&&x>0);
 if(!passes.length)passes.push(26);
 const prompt=quickTarget?YH.join(quickTarget.style?.f.value||"",quickTarget.positive?.f.value||"")||"工作流演示":YH.join(s.style,s.positive)||"首帧演示";
 const model=quickTarget?Object.values(graph).map(n=>n.inputs.ckpt_name||n.inputs.unet_name).find(Boolean)||"画布模型":s.model||flowName;
 for(let j=0;j<amount;j++){
  const id="preview-"+(++number);
  let snap=snapshot;
  if(j&&!onNative()&&mode!=="flow")snap=linkedGraph(YH.build({...s,params:{...s.params,batch:1}}),currentRef);
  jobs.set(id,{id,number,mode:branchMode,status:"pending",added:Date.now(),files:[],own:true,model,prompt,sample:(number+3)%samples.length,passes,snapshot:snap,canvasCopy,split:canvasCopy||mode==="flow"?null:window.HXCollection.prompts(s)});
 }
 queueDirty=dirtyLive=true;if(paused18)paintQueue();else tick();
 field.value="1";
 if(innerWidth<=760)document.querySelector(".viewer").scrollIntoView({behavior:motion.duration()?"smooth":"instant",block:"center"});
 toast("已加入 "+amount+" 个独立模拟任务");
}
function tick(){
 clearTimeout(tickTimer);if(paused18||document.hidden)return;
 const t=liveList()[0];if(!t)return;
 tickTimer=setTimeout(tick,350);
 if(t.status!=="running"){t.status="running";t.start=Date.now();queueDirty=true}
 const total=t.passes.reduce((a,b)=>a+b,0);
 const step=Math.min(total,Math.floor((Date.now()-t.start-(t.pauseMs||0))/Math.min(350,16000/total)));
 if(t.lastStep===step&&!queueDirty)return;
 t.lastStep=step;
 let phase=0,pos=step;
 while(phase<t.passes.length-1&&pos>=t.passes[phase])pos-=t.passes[phase++];
 t.ratio=step/total;t.step=pos+" / "+t.passes[phase]+" · "+Math.round(t.ratio*100)+"%";t.node="模拟采样"+(t.passes.length>1?" · 第 "+(phase+1)+" 阶段":"");
 if(step===total){
  t.status="done";t.end=Date.now();t.files=[{...exampleFile(t.sample,t.mode),job:t.number}];
  collection.collect(t);
  recent=[...t.files,...recent].slice(0,120);
  if(jobs.size>160)for(const old of [...jobs.values()].filter(j=>!ongoing(j)).sort(compare).slice(120))if(old.id!==selectedJob)jobs.delete(old.id);
  queueDirty=dirtyLive=true;show(recent[0]);
 }
 paintQueue();
}

if(demo){
 if(!readSaved(storage,null)){states.image.style="watercolor";states.image.positive=examples[0][1]}
 recent=samples.map((_,i)=>exampleFile(i));
 recent.forEach((f,i)=>{
  const end=now-150000-i*240000,start=end-47000-i*3500,id="preview-"+(number-i);
  jobs.set(id,{id,number:number-i,mode:"image",status:"done",own:true,added:start-1900*(i+1),start,end,model:"example-xl.safetensors",prompt:examples[i][1],files:[f]});
  f.recipe={mode:"image",preset:true,models:["example-xl.safetensors"],prompts:{positive:examples[i][1]}};
 });
}
$("jump").onclick=()=>{
 const v=document.querySelector(".viewer");
 const isCanvas=v.getBoundingClientRect().top<innerHeight*.55;
 if(isCanvas)window.scrollTo({top:0,behavior:motion.duration()?"smooth":"instant"});
 else v.scrollIntoView({behavior:motion.duration()?"smooth":"instant",block:"center"});
};
window.addEventListener("scroll",()=>{
 if(innerWidth<=760)$("jump").lastChild.textContent=document.querySelector(".viewer").getBoundingClientRect().top<innerHeight*.55?"编辑":"画布";
},{passive:true});
$("refresh").onclick=async()=>{await refresh();if(connected){toast("模型已刷新");if(!demo)pump()}};
if(framed&&!demo)parent.postMessage("hx-studio-050",location.origin);
show(recent[0]||null);
refresh().then(()=>{
 queueDirty=dirtyLive=true;paintQueue();
 if(!demo){connect();restoreTask()}else tick();
 document.addEventListener("visibilitychange",()=>{
  if(!demo){if(!document.hidden){checkTask();paintQueue()}return}
  if(document.hidden)clearTimeout(tickTimer);else tick()
 });
});
window.addEventListener("beforeunload",e=>{if(!demo&&liveList().some(t=>t.status==="pending")){e.preventDefault();e.returnValue=""}});

})();
