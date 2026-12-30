"use strict";
const assert=require("node:assert/strict");
const C=require("../ui/favorites.js"),YH=require("../ui/graph.js");
const state={
 mode:"image",model:"base.safetensors",style:"ink wash",positive:"clouds",negative:"blur",
 params:{...YH.defaults("image","xl"),second:true,refiner:"refiner.safetensors",steps2:17,seed2:0},
 loras:[{name:"ink",enabled:true,weight:.85,clip:.35},{name:"ignored",enabled:false,weight:1}]
};
const t={number:12,mode:state.mode,added:100,start:200,end:4200,pauseMs:300,
 split:C.prompts(state),snapshot:YH.build(state)};
state.positive="next";
state.params.seed=15;
const output=Object.keys(t.snapshot).at(-1);
const r=C.recipe(t,{output});
assert.deepEqual(r.prompts,{style:"ink wash",positive:"clouds",negative:"blur"});
assert.equal(r.elapsed,3700);
assert.deepEqual(r.models,["base.safetensors","refiner.safetensors"]);
assert.deepEqual(r.loras,["ink · 模型 0.85 / CLIP 0.35"]);
assert.equal(r.stages.length,2);
const first=Object.fromEntries(r.stages[0].values),second=Object.fromEntries(r.stages[1].values);
assert.equal(first["种子"],String(t.snapshot[r.stages[0].id].inputs.seed));
assert.ok(Number(first["种子"])>=0);
assert.equal(second["种子"],"0");
assert.equal(second["步数"],"17");
assert.equal(second["降噪"],"0.28");
assert.equal(C.prompts({mode:"flow"}),null);
const node=(class_type,inputs)=>({class_type,inputs});
const graph={
 1:node("CLIPTextEncode",{text:"blue sky"}),
 2:node("CLIPTextEncode",{text:"rain"}),
 3:node("KSampler",{positive:["1",0],negative:["2",0],seed:41,steps:20}),
 4:node("SaveImage",{images:["3",0]}),
 5:node("KSamplerAdvanced",{positive:"sunset",negative:"noise",noise_seed:77,steps:28}),
 6:node("SaveImage",{images:["5",0]})
};
const a=C.extract(graph,"4"),b=C.extract(graph,"6");
assert.deepEqual(a.prompts,{positive:"blue sky",negative:"rain",other:""});
assert.deepEqual(b.prompts,{positive:"sunset",negative:"noise",other:""});
assert.deepEqual(a.stages.map(s=>s.id),["3"]);
assert.deepEqual(b.stages.map(s=>s.id),["5"]);
assert.equal(C.extract(t.snapshot,output).prompts.positive,"ink wash, clouds");
function png(type,data){
 const signature=Buffer.from("89504e470d0a1a0a","hex");
 const chunk=Buffer.from((type==="tEXt"?"prompt\0":"prompt\0\0\0\0\0")+data);
 const header=Buffer.alloc(8);header.writeUInt32BE(chunk.length);header.write(type,4);
 return new Blob([signature,header,chunk,Buffer.alloc(4)]);
}
(async()=>{
 const text=JSON.stringify(graph).replace('"seed":41','"seed":18446744073709551615');
 for(const type of ["tEXt","iTXt"]){
  const old=await C.pngData(png(type,text));
  assert.equal(old.prompts.positive,"blue sky\n\nsunset");
  if(typeof C.parseHistory(text)["3"].inputs.seed==="string")
   assert.equal(Object.fromEntries(old.stages[0].values)["种子"],"18446744073709551615");
 }
 assert.equal(await C.pngData(png("tEXt","{")),null);
 assert.equal(await C.pngData(new Blob(["no metadata"])),null);
 console.log("Favorites OK: frozen prompts, seeds, LoRA, multiple stages, isolated outputs and PNG metadata.");
})().catch(error=>{console.error(error);process.exitCode=1});
