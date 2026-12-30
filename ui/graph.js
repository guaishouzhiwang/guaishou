"use strict";
const YH = (() => {
 function join(a,b){
  const x=(a||"").trim(),y=(b||"").trim();
  if(!x||!y)return x||y;
  return x+(/[,，;；]$/.test(x)||/^[,，;；]/.test(y)?" ":", ")+y;
 }
 const guess=name=>/sd[ _.-]?1[._-]?5|v1-5|sd15/i.test(name)?"sd15":/sdxl|xl|illustrious|pony|noobai|animagine|wai[-_]|animaill/i.test(name)?"xl":"auto";
 function defaults(mode,type="auto"){
  const video=mode==="video", n=type==="sd15"?512:type==="xl"?1024:768;
  return {type,prefix:video?"HuiXing/SVD":"HuiXing/Image",previewOnly:false,decodeTiled:false,tile:512,overlap:64,temporal:64,temporalOverlap:8,
   freeU:false,b1:1.3,b2:1.4,s1:.9,s2:.2,rescale:false,multiplier:.7,
   latentMethod:"bislerp",upscaler:"",resizeOutput:false,resizeMethod:"lanczos",resizeFactor:1.5,
   sharpen:false,sharpenRadius:1,sigma:1,alpha:1,webpLossless:false,webpMethod:"default",codec:"h264",
   width:video?1024:n,height:video?576:n,batch:1,seed:-1,steps:video?20:26,cfg:video?2.5:type==="sd15"?7:6,sampler:video?"euler":"dpmpp_2m",scheduler:video?"karras":"karras",denoise:mode==="img" ? .55 : 1,scale:"lanczos",crop:"center",vae:"",clipSkip:0,second:false,refiner:"",factor:1,steps2:16,cfg2:5,denoise2:.28,sampler2:"dpmpp_2m",scheduler2:"karras",seed2:-1,frames:14,fps:6,motion:127,aug:0,mincfg:1,quality:90,format:"webp",preset:"PLUS (high strength)",weight:.8,start:0,end:.9,weightType:"linear",combine:"concat",scaling:"V only"};
 }
 const random=()=>Math.floor(Math.random()*2**48);
 const seed=n=>Number(n)<0?random():Number(n);
 function build(s,inspect=false){
  const p=s.params, graph={}, video=s.mode==="video";
  if(!inspect&&!s.model)throw Error("请先选择底模");
  if(!inspect&&(video||s.mode==="ref"||s.mode==="img")&&!s.image)throw Error("请先添加一张参考图");
  let id=0;
  const add=(class_type,inputs,edit={})=>{
   const key=String(++id);
   graph[key]={class_type,inputs};
   if(inspect)graph[key].edit=edit;
   return [key,0];
  };
  const decode=(samples,vae)=>p.decodeTiled?
   add("VAEDecodeTiled",{samples,vae,tile_size:p.tile,overlap:p.overlap,temporal_size:p.temporal,temporal_overlap:p.temporalOverlap}):
   add("VAEDecode",{samples,vae});
  const out=([k],n)=>[k,n];
  const source=()=>add("LoadImage",{image:s.image});
  const sample=(model,positive,negative,latent_image,x="")=>add("KSampler",{
    model,positive,negative,latent_image,seed:inspect?p["seed"+x]:seed(p["seed"+x]),steps:p["steps"+x],cfg:p["cfg"+x],sampler_name:p["sampler"+x],scheduler:p["scheduler"+x],denoise:p["denoise"+x]
  },{suffix:x});
  const {width,height}=p;
  if(video){
    const loader=add("ImageOnlyCheckpointLoader",{ckpt_name:s.model}),vae=out(loader,2);
    const model=add("VideoLinearCFGGuidance",{model:loader,min_cfg:p.mincfg});
    const pos=add("SVD_img2vid_Conditioning",{clip_vision:out(loader,1),init_image:source(),vae,width,height,video_frames:p.frames,motion_bucket_id:p.motion,fps:p.fps,augmentation_level:p.aug});
    const images=decode(sample(model,pos,out(pos,1),out(pos,2)),vae);
    if(p.format==="mp4"){
      const video=add("CreateVideo",{images,fps:p.fps});
      add("SaveVideo",{video,filename_prefix:p.prefix,format:"mp4",codec:p.codec});
    }else add("SaveAnimatedWEBP",{images,filename_prefix:p.prefix,fps:p.fps,lossless:p.webpLossless,quality:p.quality,method:p.webpMethod});
    return graph;
  }
  let reference;
  function stage(name,second=false){
    const loader=add("CheckpointLoaderSimple",{ckpt_name:name},{second});
    let model=loader,clip=out(loader,1);
    for(const l of s.loras.filter(l=>l.enabled)){
      model=add("LoraLoader",{model,clip,lora_name:l.name,strength_model:l.weight,strength_clip:l.link?l.weight:l.clip},{lora:l,second});
      clip=out(model,1);
    }
    if(p.freeU)model=add("FreeU_V2",{model,b1:p.b1,b2:p.b2,s1:p.s1,s2:p.s2});
    if(p.rescale)model=add("RescaleCFG",{model,multiplier:p.multiplier});
    if(s.mode==="ref"){
      if(!inspect&&p.end<=p.start)throw Error("角色参考的结束比例应大于开始比例");
      reference=reference||source();
      const loaderIP=add("IPAdapterUnifiedLoader",{model,preset:p.preset});
      const common={model:loaderIP,ipadapter:out(loaderIP,1),image:reference,weight:p.weight,start_at:p.start,end_at:p.end,weight_type:p.weightType};
      if(s.simpleIP)model=add("IPAdapter",common);
      else model=add("IPAdapterAdvanced",{...common,combine_embeds:p.combine,embeds_scaling:p.scaling});
    }
    if(p.clipSkip)clip=add("CLIPSetLastLayer",{clip,stop_at_clip_layer:-p.clipSkip});
    const encode=(text,negative=false)=>add("CLIPTextEncode",{text,clip},{negative,second});
    return {model,vae:out(loader,2),pos:encode(join(s.style,s.positive)),neg:encode(s.negative,true)};
  }
  const a=stage(s.model);
  let vae=p.vae?add("VAELoader",{vae_name:p.vae}):a.vae,latent;
  if(s.mode==="img"){
    const pixels=add("ImageScale",{image:source(),upscale_method:p.scale,width,height,crop:p.crop});
    latent=add("VAEEncode",{pixels,vae});
    if(p.batch>1)latent=add("RepeatLatentBatch",{samples:latent,amount:p.batch});
  }else latent=add("EmptyLatentImage",{width,height,batch_size:p.batch});
  let samples=sample(a.model,a.pos,a.neg,latent);
  if(p.second){
    const b=p.refiner&&p.refiner!==s.model?stage(p.refiner,true):a;
    if(p.factor!==1)samples=add("LatentUpscaleBy",{samples,upscale_method:p.latentMethod,scale_by:p.factor});
    if(!p.vae)vae=b.vae;
    samples=sample(b.model,b.pos,b.neg,samples,"2");
  }
  let images=decode(samples,vae);
  if(p.upscaler){
   const upscale_model=add("UpscaleModelLoader",{model_name:p.upscaler});
   images=add("ImageUpscaleWithModel",{upscale_model,image:images});
  }
  if(p.resizeOutput)images=add("ImageScaleBy",{image:images,upscale_method:p.resizeMethod,scale_by:p.resizeFactor});
  if(p.sharpen)images=add("ImageSharpen",{image:images,sharpen_radius:p.sharpenRadius,sigma:p.sigma,alpha:p.alpha});
  if(p.previewOnly)add("PreviewImage",{images});
  else add("SaveImage",{images,filename_prefix:p.prefix});
  return graph;
 }
 function spec(info,n,key){
  const input=info[n.class_type]?.input;
  return input?.required?.[key]||input?.optional?.[key];
 }
 function choices(def){
  if(Array.isArray(def?.[0]))return def[0];
  if(def?.[0]==="COMBO")return def[1]?.options||[];
  return [];
 }
 function parse(data){
  const g=data.prompt&&typeof data.prompt==="object"?data.prompt:data;
  if(!g||Array.isArray(g)||!Object.keys(g).length||Object.values(g).some(n=>!n||typeof n.class_type!=="string"||!n.inputs||typeof n.inputs!=="object"))throw Error("请选择 ComfyUI 导出的 API 格式 JSON，或直接读取节点画布");
  return JSON.parse(JSON.stringify(g));
 }
 function check(graph,info){
  const missing=[...new Set(Object.values(graph).map(n=>n.class_type).filter(k=>!Object.hasOwn(info,k)))];
  if(missing.length)throw Error("缺少节点："+missing.join("、"));
  for(const n of Object.values(graph)){
    for(const [key,val] of Object.entries(n.inputs)){
      if(Array.isArray(val))continue;
      const def=spec(info,n,key), opts=choices(def);
      if(opts.length&&!opts.includes(val)&&key!=="image"&&typeof val==="string")throw Error(n.class_type+" · "+key+" 当前不可用："+val);
      if(typeof val==="number"&&(val<def?.[1]?.min||val>def?.[1]?.max))throw Error(n.class_type+" · "+key+" 超出节点允许范围");
    }
  }
 }
 // Resolve the actual model and VAE from the selected text-to-image sampler.
 function referenceTargets(graph){
  const targets=[];
  const node=link=>Array.isArray(link)&&Object.hasOwn(graph,link[0])?graph[link[0]]:null;
  for(const [id,n] of Object.entries(graph)){
   if(!["KSampler","KSamplerAdvanced"].includes(n.class_type))continue;
   const input=n.inputs,latent=node(input.latent_image);
   if(!/^Empty(?:SD3)?LatentImage$/.test(latent?.class_type))continue;
   let model=node(input.model),name="",issue="",backend="",vae;
   const visited=new Set();
   while(model&&!visited.has(model)){
    visited.add(model);
    if(/IPAdapter|AnimaRefAdapter|SnapRef/i.test(model.class_type)){
     issue="当前采样器已接角色参考，请直接使用原节点的图片输入";break;
    }
    const value=model.inputs.unet_name||model.inputs.ckpt_name;
    if(typeof value==="string"){name=value;break}
    model=node(model.inputs.model);
   }
   if(!issue&&/anima(?!gine|ted|tion|l|ill)/i.test(name.split(/[\\/]/).pop())){
    backend="anima";
    const decoders=Object.values(graph).filter(x=>/^VAEDecode(?:Tiled)?$/.test(x.class_type)&&node(x.inputs.samples)===n&&node(x.inputs.vae));
    const choices=[...new Map(decoders.map(d=>[JSON.stringify(d.inputs.vae),d.inputs.vae])).values()];
    if(choices.length===1)vae=choices[0];
    else{
     const loaders=Object.entries(graph).filter(([,v])=>v.class_type==="VAELoader");
     if(!choices.length&&loaders.length===1)vae=[loaders[0][0],0];
     else issue="找不到唯一的 Anima VAE，请检查解码器连线";
    }
   }else if(!issue&&model?.class_type==="CheckpointLoaderSimple"&&guess(name)!=="auto")backend="ip";
   else if(!issue)issue="无法确认底模兼容性。支持 Anima、可识别的 SDXL 和 SD 1.5 文生图";
   targets.push({id,backend,name,vae,issue});
  }
  return targets;
 }
 function addReference(graph,cfg,info){
  if(!cfg?.enabled)return graph;
  const t=referenceTargets(graph).find(x=>x.id===cfg.id);
  if(!t||t.backend!==cfg.backend||t.name!==cfg.name)throw Error("采样器或模型已变更，请重新选择角色参考");
  if(t.issue)throw Error(t.issue);
  if(!cfg.image)throw Error("请先添加角色参考图，或关闭角色参考");
  const out=structuredClone(graph),sampler=out[t.id].inputs;
  let serial=1;
  const put=(class_type,inputs)=>{
   if(info&&!info[class_type])throw Error("缺少节点 "+class_type+"，请检查插件并重启 ComfyUI");
   while(Object.hasOwn(out,String(serial)))serial++;
   const k=String(serial++);
   out[k]={class_type,inputs};
   return [k,0];
  };
  const image=put("LoadImage",{image:cfg.image});
  if(t.backend==="anima"){
   const type="AnimaRefAdapter",lora_name="anima_ref_adapter_v2_r64.safetensors";
   const schema=info?.[type]?.input,opts=choices(schema?.required?.lora_name);
   if(opts.length&&!opts.includes(lora_name))throw Error("当前 Anima 参考节点未列出 v2 权重，请更新参考插件");
   const inputs={model:sampler.model,vae:t.vae,image,lora_name,ref_guidance:cfg.guidance,correction:"apg"};
   if(!schema||schema.optional?.strength||schema.required?.strength)inputs.strength=cfg.strength;
   if(!schema||schema.optional?.ref_end||schema.required?.ref_end)inputs.ref_end=cfg.end;
   sampler.model=put(type,inputs);
  }else{
   const loader=put("IPAdapterUnifiedLoader",{model:sampler.model,preset:"PLUS (high strength)"});
   const common={model:loader,ipadapter:[loader[0],1],image,weight:cfg.weight,start_at:0,end_at:cfg.end,weight_type:"linear"};
   if(info&&!info.IPAdapterAdvanced&&info.IPAdapter)sampler.model=put("IPAdapter",{...common,weight_type:"standard"});
   else sampler.model=put("IPAdapterAdvanced",{...common,combine_embeds:"concat",embeds_scaling:"V only"});
  }
  return out;
 }
 return {join,guess,defaults,build,parse,check,spec,choices,random,referenceTargets,addReference};
})();
if(typeof module!=="undefined")module.exports=YH;
