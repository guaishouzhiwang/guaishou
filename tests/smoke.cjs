"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const read = path => fs.readFileSync(require.resolve("../"+path), "utf8");
const YH = require("../ui/graph.js");
const source = read("ui/studio.js");
const template = JSON.parse(read("workflows/HuiXing-4in1.json"));
assert.equal(template.nodes.length,55);
assert.deepEqual(JSON.parse(source.split("const sampleCanvas=")[1].split(";\n")[0]),template);
const ids = new Set(template.nodes.map(n=>n.id));
for(const [,from,,to] of template.links) assert(ids.has(from)&&ids.has(to));

for(const mode of ["image","ref","img","video"]){
 const settings = {mode,model:"demo.safetensors",image:"example.png",style:"ink",positive:"clouds",
  negative:"blurry",loras:[],params:YH.defaults(mode)};
 const nodes=Object.values(YH.build(settings));
 const has=type=>nodes.some(n=>n.class_type===type);
 assert(has("KSampler"));
 assert.equal(has("LoadImage"),mode!=="image");
 assert.equal(has("IPAdapterAdvanced"),mode==="ref");
 assert.equal(has("VAEEncode"),mode==="img");
 assert.equal(has("SVD_img2vid_Conditioning"),mode==="video");
 if(mode!=="image")assert.throws(()=>YH.build({...settings,image:""}));
 if(mode!=="video")assert(nodes.some(n=>n.inputs.text==="ink, clouds"));
}

const queue=source.slice(source.indexOf("let activeTask=null"),source.indexOf("const now=Date.now();"));
const build = new Function("request","timers","assert", [
 'const collection={collect(){}},jobs=new Map(),storage="test",demo=false,connected=true,client="test",document={hidden:false};',
 'let paused18=false,selectedJob=null,queueDirty=false,dirtyLive=false,queueError="",recent=[];',
 'const sessionStorage={setItem(){},removeItem(){}},view=f=>f.filename,notice=()=>{},show=()=>{},persist=()=>{};',
 'const setTimeout=(fn,ms)=>{if(!ms)timers.push(fn)},clearTimeout=()=>{},paintQueue=()=>{},requestAnimationFrame=()=>0;',
 'const ongoing=t=>["running","submitted","pending"].includes(t.status),compare=()=>0,liveList=()=>[...jobs.values()].filter(ongoing);',
 queue,
 'return {jobs,pump,checkTask,onEvent,pause:v=>paused18=v,paused:()=>paused18,images:()=>recent};'
].join("\n"));
async function test(){
 let submitted=0, history={};
 const timers=[];
 const q=build(async (path,config)=>{
  if(path==="prompt"&&config?.method==="POST")return {prompt_id:"p"+(++submitted)};
  if(path==="prompt")return {exec_info:{queue_remaining:1}};
  assert.equal(path,"history/p"+submitted);
  return history;
 },timers,assert);
 const flush=()=>new Promise(r=>setImmediate(r));
 for(let i=1;i<=3;i++)q.jobs.set(i,{number:i,status:"pending",snapshot:{}});
 await Promise.all([q.pump(),q.pump()]);
 await flush();
 assert.equal(submitted,1);
 q.onEvent("progress",{prompt_id:"other",value:5,max:10});
 assert.equal(q.jobs.get(1).status,"submitted");
 q.onEvent("progress",{prompt_id:"p1",value:5,max:10});
 assert.equal(q.jobs.get(1).ratio,.5);
 q.pause(true);
 history={p1:{outputs:{1:{images:[{filename:"a.png"},{filename:"a.png"}]}},status:{status_str:"success"}}};
 await q.checkTask();
 await timers.shift()();
 assert.equal(q.images().length,1);
 assert.equal(q.jobs.get(1).status,"done");
 assert.equal(submitted,1);
 q.pause(false);
 history={p2:{status:{status_str:"error"}}};
 await q.pump();await flush();
 assert.equal(q.jobs.get(2).status,"failed");
 assert(q.paused());
 await timers.shift()();
 assert.equal(submitted,2);
 q.pause(false);
 history={};
 await q.pump();await flush();
 q.onEvent("executed",{prompt_id:"p3",node:5,output:{images:[{type:"temp",filename:"preview.png"}]}});
 q.onEvent("executed",{prompt_id:"p3",node:6,output:{images:[{type:"output",filename:"saved.png"}]}});
 assert.equal(q.images().length,1);
 q.onEvent("execution_success",{prompt_id:"p3"});
 await flush();await q.checkTask();
 assert.equal(q.jobs.get(3).status,"done");
 assert.equal(q.images()[0].filename,"saved.png");
 assert.equal(q.images().length,2);
 q.onEvent("execution_success",{prompt_id:"p3"});
 assert.equal(q.images().length,2);
 console.log("Passed: four modes, template links, serial submission, pause, progress, result deduplication, failure handling");
}
test().catch(err=>{console.error(err);process.exitCode=1});

async function testPreview(){
 const swapCode=source.slice(source.indexOf("let previewRevision="),source.indexOf("function show(file=null)"));
 const stage={
  replaceChildren(element){ this.firstElementChild=element;this.old=null },
  append(element){ this.old=element }
 };
 const image=src=>({src,tagName:"IMG",naturalWidth:1,style:{},setAttribute(){},
   remove(){if(stage.old===this)stage.old=null},
   decode(){return new Promise(resolve=>this.ready=resolve)}
 });
 let duration=240;
 const motion={duration:()=>duration,play:()=>({finished:Promise.resolve()})};
 const swap=new Function("$","motion","el",swapCode+";return swapPreview")(()=>stage,motion,()=>({error:true}));
 const [a,b,c,d]=["a","b","c","d"].map(image);
 swap(a);swap(b);swap(c);
 assert.equal(stage.firstElementChild,a);
 c.ready();await Promise.resolve();
 assert.equal(stage.firstElementChild,c);
 b.ready();await Promise.resolve();
 assert.equal(stage.firstElementChild,c);
 assert.equal(stage.old,null);
 duration=0;swap(d);
 assert.equal(stage.firstElementChild,d);
 assert.equal(stage.old,null);
 console.log("Passed: old image retained until ready, stale decode ignored, old layer released, immediate mode");
}
testPreview().catch(err=>{console.error(err);process.exitCode=1});
