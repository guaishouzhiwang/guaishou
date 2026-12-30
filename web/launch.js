import { app } from "../../scripts/app.js";
import { api } from "../../scripts/api.js";

function nativeEditor(app,hide){
 const equal=(a,b)=>Object.is(a,b)||JSON.stringify(a)===JSON.stringify(b);
 const copy=x=>JSON.parse(JSON.stringify(x));
 const getNodes=g=>g?._nodes||g?.nodes||[];
 const graphLink=(g,id)=>g.getLink?.(id)||g.links?.get?.(id)||g.links?.[id];
 function controls(g,node,guard){
  const items=[];
  const edit=(label,get,set,attrs={})=>{
   let value;
   try{value=copy(get())}catch{return}
   const ref={label,value,...attrs,save(next){
    if(!guard()||!equal(get(),ref.value))throw Error("画布已变化，请重新读取后再改");
    const old=ref.value;
    g.beforeChange?.(node);
    try{
     set(copy(next),old);ref.value=copy(get());
    }catch(err){
     try{set(copy(old),next)}catch{}
     throw err;
    }finally{g.afterChange?.(node);g.setDirtyCanvas?.(true,true)}
   }};
   items.push(ref);
  };
  edit("节点标题",()=>node.title??node.type,x=>node.title=x);
  edit("节点状态",()=>node.mode??0,x=>{if(typeof node.changeMode==="function")node.changeMode(x);else node.mode=x},{choices:[[0,"启用"],[2,"停用"],[4,"旁路"]]});
  const names=new Set();
  for(const [i,w] of (node.widgets||[]).entries()){
   if(!w)continue;
   const name=w.name||w.label||("控件 "+(i+1));names.add(name);
   const input=node.inputs?.find(x=>x.widget?.name===name||x.name===name);
   if(input?.link!=null)continue;
   const opts=w.options||{},label=String(w.label||name),kind=String(w.type||"").toLowerCase();
   if(w.disabled||opts.readOnly||w.readOnly||kind==="button"||kind==="file"||w.value===undefined||typeof w.value==="function"||typeof w.value==="symbol"||w.value?.nodeType){
    items.push({label,nativeOnly:true});continue;
   }
   let choices=[];
   try{
    const values=typeof opts.values==="function"?opts.values.call(w,w,node):opts.values;
    if(Array.isArray(values))choices=values.filter(v=>["string","number","boolean"].includes(typeof v)).map(v=>[v,String(v)]);
   }catch{}
   const count=items.length;
   edit(label,()=>w.value,(next,old)=>{
    if(!node.widgets?.includes(w)||node.inputs?.some(x=>(x.name===name||x.widget?.name===name)&&x.link!=null))throw Error("控件已更改");
    w.value=next;
    if(w.inputEl&&typeof next==="string")w.inputEl.value=next;
    if(typeof w.callback==="function")w.callback.call(w,next,app.canvas,node,app.canvas?.graph_mouse,null);
    node.onWidgetChanged?.(name,next,old,w);
    if(node.type==="PrimitiveNode")node.applyToGraph?.();
   },{key:name,choices,min:opts.min,max:opts.max,large:kind.includes("text")||opts.multiline});
   if(count===items.length)items.push({label,nativeOnly:true});
  }
  for(const key of Object.keys(node.properties||{})){
   if(names.has(key)||["Node name for S&R","cnr_id","ver","aux_id","ue_properties","widget_ue_connectable"].includes(key))continue;
   const attrs=node.getPropertyInfo?.(key)||{};
   if(attrs.readOnly)continue;
   edit("属性 · "+key,()=>node.properties[key],x=>{
    if(node.setProperty)node.setProperty(key,x);else node.properties[key]=x;
   },{choices:Array.isArray(attrs.values)?attrs.values.map(v=>[v,String(v)]):[]});
  }
  return items;
 }
 function scan(){
  const result=[],seen=new Set(),root=app.rootGraph||app.graph;
  function walk(g,prefix,guard){
   if(!g||seen.has(g))return;
   seen.add(g);
   for(const n of getNodes(g)){
    const id=prefix+n.id;
    const check=()=>guard()&&getNodes(g).includes(n);
    const links=[];
    for(const input of n.inputs||[]){
     if(input.link==null)continue;
     const link=graphLink(g,input.link);
     if(link)links.push({from:prefix+link.origin_id,name:input.name,port:link.origin_slot});
    }
    let fields;
    try{fields=controls(g,n,check)}catch{fields=[{label:"专用控件",nativeOnly:true}]}
    result.push({id,name:n.title||n.type,type:n.type,links,fields,focus(){
     if(!check())throw Error("工作流已更换，请重新读取");
     if(app.canvas?.graph!==g&&app.canvas?.graph) {
      if(g===root&&app.canvas.closeSubgraph) {
       for(let k=0;k<20&&app.canvas.graph!==g;k++)app.canvas.closeSubgraph();
      }else if(app.canvas.openSubgraph)app.canvas.openSubgraph(g);
     }
     app.canvas?.selectNode?.(n);app.canvas?.centerOnNode?.(n);hide();
    }});
    let sub;try{sub=n.subgraph}catch{}
    if(sub&&typeof sub==="object")walk(sub,id+"/",()=>check()&&n.subgraph===sub);
   }
  }
  walk(root,"",()=>root===(app.rootGraph||app.graph));
  return result;
 }
 return {scan,compile:async()=>app.graphToPrompt(),snapshot:()=>copy((app.rootGraph||app.graph).serialize()),run:async()=>{const ok=await app.queuePrompt(0,1);if(ok===false)throw Error("原生队列拒绝提交，请关闭面板检查节点报错")}};
}


let openMode, queued,autoOpen=true;
try{autoOpen=localStorage.getItem("hxPanelAuto")!=="off"}catch{}
function rememberPanel(on){
 autoOpen=on;
 try{localStorage.setItem("hxPanelAuto",on?"on":"off")}catch{}
}

function detect(graph) {
  if(!autoOpen)return;
  const entry = graph?.extra?.huixing;
  if(entry?.version===1 && ["image","ref","img","video"].includes(entry.mode)){
    queued=entry.mode;
    if(openMode)openMode(queued);
  }
}
app.registerExtension({
  name: "HuiXing.LocalStudio",
  async afterConfigureGraph() {
    detect(app.graph);
  },
  async setup() {
    if (document.getElementById("hx-launch")) return;
    const button = document.createElement("button");
    button.id = "hx-launch";
    button.textContent = "慧星  ·  开启面板";
    button.title = "打开绘画面板 · 拖动可移位 · Alt + H";
    button.style.cssText = "position:fixed;right:24px;bottom:90px;z-index:9998;color:white;background:#da512e;border:1px solid #ffffff40;box-shadow:0 4px 16px #0003;border-radius:24px;font:bold 14px system-ui;padding:10px 19px;cursor:pointer;touch-action:none";
    document.body.append(button);
    let overlay, drag, ready=false, moved = false;
    for(const type of ["execution_start","executing","progress","execution_success","execution_error","execution_interrupted"]){
      api.addEventListener?.(type,e=>{
        if(!ready||!overlay||overlay.hidden||!e.detail?.prompt_id)return;
        const {prompt_id,node,value,max,timestamp}=e.detail;
        overlay.contentWindow.postMessage({yhProgress:{type,data:{prompt_id,node,value,max,timestamp}}},location.origin);
      });
    }
    const place = (x,y) => {
      button.style.left = Math.min(Math.max(x,0),innerWidth-(button.offsetWidth||136))+"px";
      button.style.top = Math.min(Math.max(y,0),innerHeight-44)+"px";
      button.style.right = button.style.bottom = "auto";
    };
    try {
      const pos = JSON.parse(localStorage.getItem("hxPos"));
      if (pos) place(...pos);
    } catch {}
    button.onpointerdown = e => {
      moved = false;
      drag = [e.clientX,e.clientY,button.offsetLeft,button.offsetTop];
      button.setPointerCapture(e.pointerId);
    };
    button.onpointermove = e => {
      if (!drag) return;
      const dx = e.clientX-drag[0], dy = e.clientY-drag[1];
      if (Math.abs(dx)+Math.abs(dy)>5) moved = true;
      if (moved) place(drag[2]+dx,drag[3]+dy);
    };
    button.onlostpointercapture = () => {
      drag = null;
      if (moved) localStorage.setItem("hxPos",JSON.stringify([button.offsetLeft,button.offsetTop]));
    };
    window.addEventListener("resize",()=>{if(button.style.left)place(button.offsetLeft,button.offsetTop)});
    let entering;
    const fadePanel=visible=>{
      entering?.cancel();
      const time=overlay.contentWindow?.HuiXingTheme?.duration?.()??0;
      overlay.style.transition="opacity "+time+"ms ease, display "+time+"ms allow-discrete";
      overlay.style.opacity=visible?"1":"0";
      overlay.style.pointerEvents=visible?"auto":"none";
      if(visible&&time)entering=overlay.animate?.([{opacity:0},{opacity:1}],{duration:time,easing:"ease-out"});
    };
    const hide=()=>{
      if(!overlay)return;
      fadePanel(false);overlay.hidden=true;overlay.style.display="none";queued=null;rememberPanel(false);
      button.focus?.({preventScroll:true});
    };
    const toggle = () => {
      if(overlay&&!overlay.hidden){hide();return}
      rememberPanel(true);
      if (!overlay) {
        overlay = document.createElement("iframe");
        overlay.title = "慧星";
        overlay.style.cssText = "position:fixed;inset:0;border:0;width:100%;height:100%;z-index:2147483646;background:transparent";
        const url = new URL(api.apiURL("/huixing/"),location.href);
        if (api.user) url.searchParams.set("user",api.user);
        overlay.src = url;
        document.body.append(overlay);
        window.addEventListener("message", async e => {
          if (e.origin!==location.origin || e.source!==overlay.contentWindow) return;
          if (e.data==="yh-close") hide();
          if (e.data==="yh-workflow") {
            try {
              const {output} = await app.graphToPrompt();
              overlay.contentWindow.postMessage({yhGraph:output},location.origin);
            } catch (err) {
              overlay.contentWindow.postMessage({yhError:String(err)},location.origin);
            }
          }
        });
        overlay.onload = () => {
          overlay.contentWindow.yhNative=nativeEditor(app,hide);
          overlay.contentWindow.dispatchEvent?.(new Event("yh-native-ready"));
          ready=true;
          if(!overlay.hidden)fadePanel(true);
          overlay.contentWindow.focus();
          if(queued)openMode(queued);
        };
      } else {
        overlay.hidden=false;overlay.style.display="block";fadePanel(true);overlay.contentWindow.dispatchEvent?.(new Event("yh-native-ready"));
        if (!overlay.hidden) overlay.contentWindow.focus();
      }
    };
    openMode = mode => {
      if(!overlay || overlay.hidden)toggle();
      if(ready){
        overlay.contentWindow.postMessage({yhMode:mode},location.origin);
        queued=null;
      }
    };
    if(queued)openMode(queued);
    else detect(app.graph);
    window.addEventListener("drop",async event=>{
      const f=event.dataTransfer?.files?.[0];
      if(!f || !/\.json$/i.test(f.name) || f.size>2000000)return;
      try{detect(JSON.parse(await f.text()))}catch{}
    },true);
    button.onclick = e => {if(!moved||!e.detail)toggle()};
    window.addEventListener("keydown",e=>{if(e.altKey && e.code==="KeyH"){e.preventDefault();toggle()}});
  }
});
