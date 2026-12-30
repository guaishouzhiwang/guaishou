"use strict";
const assert=require("node:assert/strict");
const fs=require("fs");
const src=fs.readFileSync(require.resolve("../ui/studio.js"),"utf8");
function section(a,b){const i=src.indexOf(a),j=src.indexOf(b,i);assert(i>=0&&j>i);return src.slice(i,j)}
const api=new Function("url","demo",section("const fileQuery=","async function request(")+
 section("function fileKey(","function finishTask(")+section("function syncTiles(","function historyTile(")+
 "return {mergeRecent,readOutput,recoverable,syncTiles,view,thumb}")((p,q)=>p+"?"+new URLSearchParams(q),false);
const {readOutput,mergeRecent,recoverable,view,thumb,syncTiles}=api;
const file=(filename,run,subfolder="")=>({filename,type:"output",run,subfolder});
let recent=[];
const tray={children:[],insertBefore(node,ref){
 this.children=this.children.filter(x=>x!==node);
 this.children.splice(ref?this.children.indexOf(ref):this.children.length,0,node);
}};
const items=new Map();
const draw=new Function("recent","tray","items",syncTiles.toString()+
 'syncTiles(tray,items,f=>({f,remove(){tray.children.splice(tray.children.indexOf(this),1)}}))');
for(let i=1;i<=250;i++){
 const f=file(i+".png","job-"+i),old=tray.children[0];
 recent=mergeRecent([f,f],recent);
 draw(recent,tray,items);
 assert.equal(items.size,Math.min(120,i));
 assert.equal(tray.children.length,items.size);
 assert.equal(tray.children[0].f,f);
 if(i>1)assert.equal(tray.children[1],old);
}
assert.equal(recent.at(-1).filename,"131.png");
const previous=recent[0],fresh=file(previous.filename,"other-id");
assert.notEqual(view(previous),view(fresh));
assert.notEqual(thumb(previous),thumb(fresh));
recent=mergeRecent([fresh],recent);
assert.equal(recent.length,120);assert.equal(recent[0],fresh);assert(!recent.includes(previous));
const entry=(timestamp,images)=>({status:{completed:true,messages:[["execution_success",{timestamp}]]},outputs:{4:{images}}});
const temp={filename:"preview.png",type:"temp"};
const history={
 stale:entry(1,[file("same.png")]),newer:entry(4,[file("same.png"),temp]),
 other:entry(2,[file("same.png",null,"other")]),preview:entry(8,[temp]),
 failed:{...entry(9,[file("failed.png")]),status:{status_str:"error"}},
 busy:{...entry(10,[file("running.png")]),status:{completed:false}}
};
assert.deepEqual(recoverable(history,[]).map(f=>f.run),["newer","other"]);
assert.deepEqual(recoverable(history,recoverable(history,[])),[]);
assert.deepEqual(readOutput(history.newer,{serverId:"id",number:42}).map(f=>f.filename),["same.png"]);
assert.equal(readOutput(history.preview,{serverId:"id"})[0].type,"temp");
console.log("History OK: 250 completions, 120 slots, tile order, same-name revisions, output preference, selective recovery.");
