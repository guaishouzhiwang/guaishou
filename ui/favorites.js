(() => {
 "use strict";
 const unique = items => [...new Set(items.filter(v=>typeof v==="string" && v.trim()))];
 const plain = x => typeof x==="number" || typeof x==="string" || typeof x==="boolean";
 const inputNames = {
  seed:"种子",noise_seed:"噪声种子",steps:"步数",cfg:"CFG",sampler_name:"采样器",scheduler:"调度器",denoise:"降噪",
  start_at_step:"起始步",end_at_step:"结束步",add_noise:"添加噪声",guidance:"引导强度",
  width:"宽",height:"高",batch_size:"批量",upscale_method:"缩放算法",scale_by:"缩放倍数",crop:"裁切",
  video_frames:"帧数",length:"长度",fps:"帧率",motion_bucket_id:"运动幅度",augmentation_level:"增强噪声",
  weight:"参考权重",start_at:"开始比例",end_at:"结束比例",weight_type:"权重类型",preset:"预设",
  stop_at_clip_layer:"CLIP 跳层",tile_size:"分块大小",overlap:"重叠",shift:"偏移",min_cfg:"最低 CFG",
  combine_embeds:"特征合并",embeds_scaling:"缩放方式",b1:"B1",b2:"B2",s1:"S1",s2:"S2",multiplier:"倍率",
  sharpen_radius:"锐化半径",sigma:"Sigma",alpha:"锐化强度",temporal_size:"时间分块",temporal_overlap:"时间重叠",
  return_with_leftover_noise:"保留噪声",quality:"输出质量",lossless:"无损",method:"压缩方法"
 };
 function parseHistory(text){
  return JSON.parse(text,(key,v,context)=>
   (key==="seed"||key==="noise_seed")&&Number.isInteger(v)&&!Number.isSafeInteger(v)&&context?.source?context.source:v);
 }
 function prompts(s) {
  if(!s||s.mode==="flow"||s.mode==="video")return null;
  return {style:s.style||"",positive:s.positive||"",negative:s.negative||""};
 }
 // Only walk dependencies of the output that produced this file.
 function extract(graph={},output,split=null) {
  const nodes=Object.entries(graph||{}).filter(([,n])=>n?.inputs&&typeof n.class_type==="string");
  const byId=new Map(nodes);
  const linked=x=>Array.isArray(x)&&x.length===2&&Number.isInteger(x[1])&&byId.has(String(x[0]));
  const used=new Set();
  function visit(id) {
   if(used.has(id))return;
   used.add(id);
   for(const x of Object.values(byId.get(id).inputs))if(linked(x))visit(String(x[0]));
  }
  if(byId.has(String(output)))visit(String(output));
  const models=[],files=[],loras=[],stages=[],extra=[],positive=[],negative=[],unclassified=[];
  const found=new Set();
  function follow(input,bucket,seen=new Set()){
   if(typeof input==="string"){bucket.push(input);return}
   if(!linked(input))return;
   const id=String(input[0]);
   if(seen.has(id))return;
   seen.add(id);
   const n=byId.get(id);
   for(const [key,value] of Object.entries(n.inputs)){
    if(/^(text(_[gl])?|prompt|conditioning(_[12])?|conditioning_(from|to)|string_[ab]|string|value|positive|negative)$/i.test(key)){
     if((key==="negative"&&bucket===positive)||(key==="positive"&&bucket===negative))continue;
     found.add(id);
     follow(value,bucket,seen);
    }
   }
  }
  const selected=nodes.filter(([id])=>!used.size||used.has(id));
  for(const [id,node] of selected){
   const data=node.inputs,type=node.class_type;
   if(!split){
    follow(data.positive,positive);
    follow(data.negative,negative);
    if(typeof data.positive==="string"||typeof data.negative==="string")found.add(id);
   }
   for(const key of ["ckpt_name","unet_name","model_name","vae_name","clip_name","clip_name1","clip_name2","ipadapter_file"])
    if(typeof data[key]==="string")models.push(data[key]);
   if(typeof data.image==="string")files.push(data.image);
   function addLora(name,m,c){
    if(typeof name!=="string"||!name)return;
    const strength=[plain(m)?"模型 "+m:"",plain(c)?"CLIP "+c:""].filter(Boolean);
    loras.push(name+(strength.length?" · "+strength.join(" / "):""));
   }
   addLora(data.lora_name,data.strength_model??data.strength,data.strength_clip);
   if(/lora/i.test(type))for(const val of Object.values(data)){
    if(val&&typeof val==="object"&&val.on!==false)addLora(val.lora,val.strength,val.strengthTwo);
   }
   const values=Object.entries(inputNames).filter(([k])=>plain(data[k])).map(([k,label])=>[label,String(data[k])]);
   if(values.length){
    const group={id,type,values};
    (/sampler/i.test(type)||data.steps!=null?stages:extra).push(group);
   }
  }
  if(!split)for(const [id,n] of selected){
   if(found.has(id))continue;
   for(const k of ["text","text_g","text_l","prompt"]){
    const v=n.inputs[k];if(typeof v!=="string"||!v.trim())continue;
    const label=n._meta?.title||"";
    if(/负面|negative/i.test(label))negative.push(v);
    else if(/正面|positive/i.test(label))positive.push(v);
    else unclassified.push("#"+id+" "+(label||n.class_type)+"\n"+v);
   }
  }
  return {models:unique(models),files:unique(files),loras:unique(loras),stages,extra,
   prompts:split?{...split}:{positive:unique(positive).join("\n\n"),negative:unique(negative).join("\n\n"),other:unique(unclassified).join("\n\n")}};
 }
 function recipe(t,file,graph) {
  const summary=extract(graph||t.snapshot,file.output,t.split);
  if(!summary.models.length&&t.split&&t.model)summary.models.push(t.model);
  return {...summary,mode:t.mode,job:t.number,added:t.added,start:t.start,end:t.end,
   elapsed:t.end&&t.start?Math.max(0,t.end-t.start-(t.pauseMs||0)):null,approx:!!t.approx};
 }
 // Recover standard ComfyUI PNG prompt chunks for images from earlier versions.
 async function pngData(blob) {
  try{
   const data=await blob.slice(0,8*1024*1024).arrayBuffer(),v=new DataView(data);
   if(v.getUint32(0)!==0x89504e47||v.getUint32(4)!==0x0d0a1a0a)return null;
   for(let off=8;off+12<=v.byteLength;){
    const size=v.getUint32(off),type=v.getUint32(off+4);
    if(off+size+12>v.byteLength)break;
    if(type===0x74455874||type===0x69545874){
     const raw=new Uint8Array(data,off+8,size);
     if(String.fromCharCode(...raw.slice(0,7))==="prompt\0"){
      if(type===0x69545874&&raw[7]!==0)return null;
      let start=7;
      if(type===0x69545874){
       start=9;
       for(let i=0;i<2;i++){start=raw.indexOf(0,start)+1;if(!start)return null}
      }
      const graph=parseHistory(new TextDecoder().decode(raw.subarray(start)));
      if(graph&&Object.values(graph).some(n=>n?.class_type))return extract(graph);
     }
    }
    off+=size+12;
   }
  }catch{}
  return null;
 }
 function database(scope){
  let opening;
  function open(){
   if(!opening)opening=new Promise((resolve,reject)=>{
    const req=indexedDB.open("huixing-artworks-v1:"+scope,1);
    req.onupgradeneeded=()=>{
     const db=req.result;
     db.createObjectStore("favorites",{keyPath:"id"});
     db.createObjectStore("originals");
     db.createObjectStore("recent",{keyPath:"id"}).createIndex("time","time");
    };
    req.onsuccess=()=>{
     const db=req.result;
     db.onversionchange=()=>{db.close();opening=null};
     resolve(db);
    };
    req.onerror=()=>reject(req.error);
   }).catch(error=>{opening=null;throw error});
   return opening;
  }
  async function run(stores,mode,fn){
   const db=await open();
   return new Promise((resolve,reject)=>{
    const tx=db.transaction(stores,mode);
    tx.onabort=()=>reject(tx.error||Error("收藏保存失败"));
    let result;
    tx.oncomplete=()=>resolve(result?.result);
    try{result=fn(name=>tx.objectStore(name))}catch(e){tx.abort();reject(e)}
   });
  }
  const get=(store,key)=>run([store],"readonly",s=>s(store).get(key));
  return {
   get,keys:()=>run(["favorites"],"readonly",s=>s("favorites").getAllKeys()),
   all:()=>run(["favorites"],"readonly",s=>s("favorites").getAll()),
   write:(r,blob)=>run(["favorites","originals"],"readwrite",s=>{
    s("favorites").put(r);s("originals").put(blob,r.id);
   }),
   remove:id=>run(["favorites","originals"],"readwrite",s=>{
    s("favorites").delete(id);s("originals").delete(id);
   }),
   remember:rows=>run(["recent"],"readwrite",s=>{
    const recent=s("recent");
    for(const r of rows)recent.put(r);
    const count=recent.count();
    count.onsuccess=()=>{
     let n=count.result-120;
     if(n<=0)return;
     const cursor=recent.index("time").openKeyCursor();
     cursor.onsuccess=()=>{
      const c=cursor.result;
      if(c&&n-->0){recent.delete(c.primaryKey);c.continue()}
     };
    };
   })
  };
 }
 async function thumbnail(blob){
  const src=URL.createObjectURL(blob);
  try{
   const img=new Image();img.src=src;await img.decode();
   const width=img.naturalWidth,height=img.naturalHeight;
   const k=Math.min(1,420/Math.max(width,height));
   const canvas=document.createElement("canvas");
   canvas.width=Math.max(1,Math.round(width*k));canvas.height=Math.max(1,Math.round(height*k));
   canvas.getContext("2d").drawImage(img,0,0,canvas.width,canvas.height);
   const thumb=await new Promise(resolve=>canvas.toBlob(resolve,"image/webp",.84));
   return {width,height,thumb};
  }finally{URL.revokeObjectURL(src)}
 }
 const api={parseHistory,prompts,extract,recipe,pngData,database};
 if(typeof module!=="undefined")module.exports=api;
 if(typeof window!=="undefined")window.HXCollection={...api,mount};

 function mount({$,box,el,row,title,hint,space,button,modal,toast,storage,modes,view,demo,user,clock,elapsed}){
  const db=database(storage),busy=new Set(),dialog=$("dialog");
  let saved=new Set(),epoch=0;
  const isVideo=f=>/\.(mp4|webm|mov|mkv|m4v)$/i.test(f.filename);
  const idOf=f=>f.artId||JSON.stringify([demo?"example":f.type,f.subfolder,f.filename,f.job]);
  const uid=()=>globalThis.crypto?.randomUUID?.()||Date.now()+"-"+Math.random().toString(36).slice(2);
  function collect(t,graph){
   const rows=[];
   for(const [i,f] of t.files.entries()){
    f.artId=JSON.stringify([t.serverId||uid(),f.output,i,f.filename]);
    let data;
    try{data=recipe(t,f,graph)}
    catch{data={mode:t.mode,job:t.number,added:t.added,end:t.end,prompts:t.split}}
    Object.defineProperty(f,"recipe",{value:data,configurable:true});
    if(!demo)rows.push({id:f.artId,time:t.end||Date.now(),data});
   }
   if(rows.length)db.remember(rows).catch(()=>{});
  }
  function paint(b){
   const f=b._art;
   b.hidden=!f||isVideo(f);
   if(b.hidden)return;
   const id=idOf(f),on=saved.has(id);
   const label=busy.has(id)?"正在保存":on?"取消收藏":"收藏作品";
   b.disabled=busy.has(id);
   b.setAttribute("aria-pressed",String(on));
   b.setAttribute("aria-label",label+(b.id==="artStar"?"":" · "+(f.title||f.filename)));
   b.title=label;
  }
  function refresh(){
   document.querySelectorAll(".artStar").forEach(paint);
   document.querySelectorAll(".artCount").forEach(node=>node.textContent=String(saved.size));
  }
  async function sync(){
   const version=++epoch;
   try{
    const keys=await db.keys();
    if(version===epoch){saved=new Set(keys);refresh()}
    return true;
   }catch{return false}
  }
  const ready=sync();
  window.addEventListener("focus",sync);
  function changed(){
   epoch++;refresh();
   try{localStorage.setItem(storage+"-art-update",uid())}catch{}
  }
  window.addEventListener("storage",e=>{if(e.key===storage+"-art-update")sync()});
  function folder(){
   const b=button("收藏夹",()=>openList(),"artFolder","folder","打开收藏夹");
   b.append(el("b","artCount",String(saved.size)));
   return b;
  }
  function star(f){
   const b=button("",()=>toggle(f),"artStar","star");
   b._art=f;paint(b);return b;
  }
  const main=$("artStar");
  function current(f){main._art=f;paint(main)}
  main.onclick=()=>toggle(main._art);
  async function toggle(f){
   if(!f||isVideo(f))return;
   const id=idOf(f);
   if(!(await ready)&&!(await sync())){toast("浏览器存储不可用，请允许此站点保存数据");return}
   if(busy.has(id))return;
   if(saved.has(id)){await remove(id);return}
   busy.add(id);refresh();
   try{
    const headers=user&&!demo?{"Comfy-User":user}:{};
    const response=await fetch(view(f),{headers});
    if(!response.ok)throw Error("无法读取原图，请检查文件是否仍在输出目录");
    const blob=await response.blob();
    const image=await thumbnail(blob).catch(()=>{throw Error("图片无法解码，未加入收藏")});
    let data=f.recipe||(await db.get("recent",id))?.data;
    if(!demo&&!data?.models?.length&&!data?.prompts?.positive&&!data?.stages?.length){
     const recovered=await pngData(blob);
     if(recovered)data={...data,...recovered,recovered:true};
    }
    const record={id,name:f.title||f.filename,filename:f.filename,savedAt:Date.now(),demo,
     data:{mode:f.mode,job:f.job,...data},...image};
    await db.write(record,blob);
    saved.add(id);changed();toast("已加入收藏夹");
   }catch(e){
    toast(e.name==="QuotaExceededError"?"存储空间不足，未加入收藏":e.message||"收藏失败，请重试");
   }finally{busy.delete(id);refresh()}
  }
  async function remove(id,done){
   if(busy.has(id))return;
   const approved=await new Promise(resolve=>{
    const ask=el("dialog","artAsk");
    ask.setAttribute("aria-label","取消收藏");
    ask.append(title("从收藏夹移除这幅作品？"),
     el("p","","将移除收藏中的图片和参数副本。历史记录和 ComfyUI 输出文件会保留。"),
     row(space(),button("保留收藏",()=>ask.close(),"outline"),button("移除收藏",()=>ask.close("remove"),"danger")));
    ask.addEventListener("close",()=>{ask.remove();resolve(ask.returnValue==="remove")},{once:true});
    document.body.append(ask);ask.showModal();
   });
   if(!approved)return;
   busy.add(id);refresh();
   try{
    await db.remove(id);
    saved.delete(id);changed();
    if(done)done();else toast("已取消收藏");
   }catch{toast("移除失败，请重试")}
   finally{busy.delete(id);refresh()}
  }
  function present(name,node){
   modal(name,node);
   dialog.className="artDialog";
   const urls=[];
   dialog._artDispose=()=>{for(const src of urls)URL.revokeObjectURL(src);urls.length=0;dialog._artDispose=null};
   return blob=>{const src=URL.createObjectURL(blob);urls.push(src);return src};
  }
  function download(url,name){
   const a=el("a");a.href=url;a.download=name;a.click();
  }
  function section(label,values){
   const list=el("dl","artFacts");
   for(const [name,value] of values)if(value!=null&&value!=="")list.append(el("dt","",name),el("dd","",String(value)));
   return box("artSection",title(label),list);
  }
  function textPart(label,text){
   const value=el("p","artText",text);
   const copy=button("复制",async()=>{
    try{await navigator.clipboard.writeText(text);copy.textContent="已复制";setTimeout(()=>copy.textContent="复制",1500)}
    catch{const range=document.createRange();range.selectNodeContents(value);const sel=window.getSelection();sel.removeAllRanges();sel.addRange(range);toast("已选中，请手动复制")}
   },"link");
   copy.setAttribute("aria-label","复制"+label);
   return box("artSection",row(title(label),space(),copy),value);
  }
  function detail(item,back){
   const {data:r,id}=item;
   const preview=box("artPreview",hint("正在读取原图…"));
   const info=box("artInfo");
   const file=el("b","artFilename",item.filename);
   const save=button("保存图片",null,"outline","save");
   save.disabled=true;
   const actions=row(button("返回收藏夹",back,"link"),space(),save,button("取消收藏",()=>remove(id,back),"danger","star"));
   actions.classList.add("artActions");
   const content=box("artDetail",actions,box("artPair",preview,info));
   const url=present("作品详情",content);
   info.append(file,row(el("span","tag",modes[r.mode]||"作品"),hint(item.width+" × "+item.height),r.job!=null?hint("#"+r.job):null));
   if(item.demo)info.append(hint(r.preset?"预置作品 · 提示词仅作示例，原图生成参数未知":"模拟预览 · 参数为演示记录"));
   if(r.recovered)info.append(hint("已从原图的 PNG 信息中读取工作流参数"));
   info.append(section("绘画信息",[
    ["模型",r.models?.join("\n")||"未记录"],["输入图片",r.files?.join("\n")],
    ["添加任务",r.added?clock(r.added):null],["生成时间",r.end?clock(r.end):"未记录"],
    ["执行耗时",r.elapsed!=null?(r.approx?"约 ":"")+elapsed(r.elapsed):null],
    ["收藏时间",clock(item.savedAt)]
   ]));
   const prompt=r.prompts||{};
   if(!Object.values(prompt).some(Boolean))info.append(hint("未记录提示词"));
   for(const [key,label] of [["style","画风提示词"],["positive","主要提示词"],["negative","负面提示词"],["other","其他文本节点"]]){
    if(prompt[key])info.append(textPart(label,prompt[key]));
    else if(Object.hasOwn(prompt,key)&&key!=="other")info.append(hint(label+" · "+(Object.hasOwn(prompt,"style")?"未填写":"未记录")));
   }
   if(r.loras?.length)info.append(textPart("LoRA 与强度",r.loras.join("\n")));
   for(const [i,group] of (r.stages||[]).entries())info.append(section("采样 "+(i+1)+" · "+group.type+" #"+group.id,group.values));
   for(const group of r.extra||[])info.append(section(group.type+" #"+group.id,group.values));
   const exportData=button("导出绘画数据",()=>{
    const {thumb,id,...record}=item;
    download(url(new Blob([JSON.stringify(record,null,2)],{type:"application/json"})),item.filename+".json");
   },"outline");
   info.append(exportData);
   db.get("originals",id).then(blob=>{
    if(!content.isConnected)return;
    if(!blob)throw Error("missing");
    const src=url(blob),img=el("img");
    img.src=src;img.alt=item.name;
    const zoom=button("",()=>{const full=el("img","artFull");full.src=src;full.alt=item.name;
     const lightbox=el("dialog","artZoom"),close=button("关闭大图",()=>lightbox.close(),"outline");
     lightbox.append(full,close);content.append(lightbox);
     lightbox.addEventListener("close",()=>lightbox.remove(),{once:true});
     lightbox.onclick=e=>{if(e.target!==close)lightbox.close()};
     lightbox.showModal();
    },"artPhoto","","放大查看收藏");
    zoom.append(img);preview.replaceChildren(zoom);
    save.disabled=false;save.onclick=()=>download(src,item.filename);
   }).catch(()=>preview.replaceChildren(hint("无法读取图片副本，仍可查看绘画数据")));
  }
  async function openList(query="",limit=24,top=0){
   const grid=box("artGrid"),search=el("input","artSearch"),status=hint("读取中…");
   search.type="search";search.placeholder="搜索作品、提示词、模型或 LoRA";search.setAttribute("aria-label","搜索收藏");search.value=query;
   const more=button("加载更多",()=>{limit+=24;draw()},"outline artMore");
   more.hidden=true;
   const list=box("artList",row(search,status),grid,more,hint("保存在当前浏览器，清除网站数据会移除本地收藏。"));
   const url=present("我的收藏夹",list);
   let items=[];
   const cache=new Map();
   function draw(){
    const q=search.value.trim().toLowerCase();
    const results=items.filter(item=>!q||item.search.includes(q));
    status.textContent=results.length+" 幅";
    grid.replaceChildren();
    if(!results.length)grid.append(box("artEmpty",title(q?"没有匹配的作品":"还没有收藏"),hint(q?"换一个关键词试试":"点击大图或历史缩略图上的星标，保存作品和生成记录。")));
    for(const item of results.slice(0,limit)){
     const img=el("img");img.loading="lazy";img.decoding="async";img.alt="";
     if(!cache.has(item.id)&&item.thumb)cache.set(item.id,url(item.thumb));
     if(cache.has(item.id))img.src=cache.get(item.id);
     const tile=button("",()=>{const scroll=$("body").scrollTop;detail(item,()=>openList(search.value,limit,scroll))},"artTile");
     tile.title=item.filename;
     tile.append(img,el("b","",item.name),hint((item.data.job!=null?"#"+item.data.job+" · ":"")+item.width+" × "+item.height));
     grid.append(tile);
    }
    more.hidden=results.length<=limit;
   }
   try{
    items=await db.all();
    if(!list.isConnected)return;
    items.sort((a,b)=>b.savedAt-a.savedAt);
    for(const item of items){
     const d=item.data;
     Object.defineProperty(item,"search",{value:[item.name,item.filename,d.job,modes[d.mode],...Object.values(d.prompts||{}),...(d.models||[]),...(d.loras||[])].join(" ").toLowerCase()});
    }
    saved=new Set(items.map(i=>i.id));refresh();
    search.oninput=()=>{limit=24;draw()};
    draw();$("body").scrollTop=top;
   }catch{status.textContent="";grid.replaceChildren(hint("无法读取收藏夹，请检查浏览器的网站存储权限。"))}
  }
  return {collect,star,current,folder,open:()=>openList()};
 }
})();
