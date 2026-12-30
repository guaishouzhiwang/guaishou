"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const read = file => fs.readFileSync(require.resolve("../" + file), "utf8");
function section(source, from, to) {
 const start = source.indexOf(from), end = source.indexOf(to, start);
 assert(start >= 0 && end > start);
 return source.slice(start, end);
}
const bridge = section(read("web/launch.js"), "function nativeEditor", "let openMode");
const nativeEditor = new Function(bridge+";return nativeEditor")();
const panel = section(read("ui/studio.js"), "let canvasToken=", "function readCanvasDoc(");
const createPanel = new Function("window", panel + `
 const canFile=()=>false, onNative=()=>nativeMode&&mode==="image";
 const $=()=>({open:false}), notice=()=>{}, guarded=f=>f(), document={}, motion={enter(){}};
 let boardOpen=false,nativeMode=false,mode="flow",quickTab="list",count=0,all=[];
 function render(){
  count++;
  all=window.yhNative.scan();
  canvasToken=all.stamp;
  window.yhNative.bind(canvasToken);
  classifyCanvas(all,all.layout);
 }
 return {syncCanvas,switchBranch,state:()=>({all,count,mode,quickTab,canvasToken,activeGroups,branchIndex,nodes:branchNodes(all)})};
`);
const graph = steps=>({
 id:"reused",
 _nodes:[{id:5,type:"KSampler",widgets:[{name:"steps",type:"number",value:steps}]}],
 _groups:[],serialize(){return {nodes:this._nodes,groups:this._groups}}
});
async function test(){
 const workflow={activeWorkflow:{path:"workflows/A.json"}};
 const app={rootGraph:graph(16),extensionManager:{workflow},
  async graphToPrompt(){return {output:{steps:this.rootGraph._nodes[0].widgets[0].value}}}};
 const api=nativeEditor(app,()=>{}), {state,syncCanvas,switchBranch}=createPanel({yhNative:api});
 const field=()=>state().all[0].fields.find(f=>f.key==="steps");
 syncCanvas(true);
 assert.equal(state().canvasToken.name,"A.json");
 assert.equal(state().mode,"image");
 assert.equal(state().quickTab,"quick");
 const stale=field(),first=state().canvasToken;
 stale.save(21);
 assert.equal((await api.compile(first)).output.steps,21);
 syncCanvas();assert.equal(state().count,1);
 app.rootGraph=graph(21);
 assert.throws(()=>stale.save(29),/画布已变化/);
 await assert.rejects(api.compile(first),/工作流已经变化/);
 syncCanvas();
 assert.equal(state().count,2);
 assert.equal(field().value,21);
 workflow.activeWorkflow.path="workflows/B.json";
 syncCanvas();assert.equal(state().canvasToken.name,"B.json");
 const before=state().canvasToken;
 app.rootGraph._nodes.push({id:8,type:"Custom",inputs:[{name:"input",link:null}]});
 await assert.rejects(api.compile(before),/工作流已经变化/);
 syncCanvas();assert.equal(state().nodes.length,2);
 app.rootGraph.links={4:{origin_id:5,origin_slot:0}};
 app.rootGraph._nodes[1].inputs[0].link=4;
 syncCanvas();assert.equal(state().nodes[1].links[0].from,"5");
 app.rootGraph._nodes.pop();app.rootGraph._nodes[0].widgets[0].value=35;
 syncCanvas();assert.equal(state().nodes.length,1);assert.equal(field().value,35);
 const previous=state().count;
 app.rootGraph._nodes[0].widgets[0].value=42;
 syncCanvas();assert.equal(state().count,previous+1);assert.equal(field().value,42);
 api.invalidate();syncCanvas();assert.equal(state().count,previous+2);
 app.graphToPrompt=async()=>{await Promise.resolve();app.rootGraph=graph(42);return {output:{}}};
 await assert.rejects(api.compile(state().canvasToken),/工作流已经变化/);

 const doc=JSON.parse(read("workflows/HuiXing-4in1.json"));
 app.rootGraph=Object.assign(graph(1),{_nodes:doc.nodes,_groups:doc.groups,
  links:new Map(doc.links.map(([id,origin_id,origin_slot])=>[id,{origin_id,origin_slot}]))});
 syncCanvas();
 assert.equal(state().activeGroups.length,4);
 assert.equal(state().branchIndex,0);
 const original=state().canvasToken;
 switchBranch(1);
 assert.equal(state().branchIndex,1);
 for(const [i,g] of state().activeGroups.entries()){
  for(const n of doc.nodes.filter(n=>g.ids.has(String(n.id))))assert.equal(n.mode,i===1?0:2);
 }
 assert.throws(()=>api.changeModes(original,[]),/工作流已经变化/);
 app.rootGraph=graph(13);
 syncCanvas();
 assert.equal(state().activeGroups.length,0);
 assert.equal(state().nodes.length,1);
 assert.equal(field().value,13);
 console.log("Passed: tab reloads, graph edits, branch switching, stale writes and in-flight submission guards");
}
test().catch(e=>{console.error(e);process.exitCode=1});
