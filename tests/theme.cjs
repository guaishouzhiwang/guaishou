"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const code = fs.readFileSync(require.resolve("../ui/theme.js"), "utf8");
function page(initial, blocked=false) {
  const events = {}, reduced={matches:false};
  const system = { matches:false,addEventListener:(k,fn)=>events[k]=fn };
  const window = {addEventListener:(k,fn)=>events[k]=fn};
  const localStorage = {
    getItem(){ if(blocked)throw Error("blocked");return initial },
    setItem(key,value){ if(blocked)throw Error("blocked");this.saved={key,value} }
  };
  const el=()=>({
    dataset:{},children:[],attributes:{},
    append(...items){ this.children.push(...items) },
    setAttribute(k,v){this.attributes[k]=v},
    querySelectorAll(){return this.children.flatMap(g=>g.children.flatMap(b=>b.dataset.choice?[b]:b.children))}
  });
  const document = {documentElement:el(),createElement:el};
  vm.runInNewContext(code,{document,window,setTimeout,clearTimeout,matchMedia:q=>q.includes("reduced")?reduced:system,URLSearchParams,location:{search:""},localStorage});
  const button=el();
  window.HuiXingTheme.bind(button);
  const [modes,colors,speed]=window.HuiXingTheme.panel().children.map(g=>g.children);
  return {root:document.documentElement.dataset,button,system,events,localStorage,modes,colors,
    motions:speed[1].children,reduced,api:window.HuiXingTheme};
}
const p=page("broken");
assert.deepEqual(p.root,{theme:"light",accent:"orange",motion:"smooth"});
p.system.matches=true;
p.events.change();
assert.equal(p.root.theme,"dark");
p.button.onclick();
assert.equal(p.root.theme,"light");
p.events.change();
assert.equal(p.root.theme,"light");
assert.equal(p.colors.length,6);
for (const mode of p.modes) {
  mode.onclick();
  for(const color of p.colors){
    color.onclick();
    assert.equal(p.root.accent,color.dataset.choice);
    assert.equal(mode.attributes["aria-pressed"],"true");
    assert.equal(color.attributes["aria-pressed"],"true");
    for(const group of [p.modes,p.colors])assert.equal(group.filter(b=>b.attributes["aria-pressed"]==="true").length,1);
  }
}
assert.equal(p.root.theme,"dark");
const {key,value}=p.localStorage.saved;
const reload=page(value);
assert.deepEqual(reload.root,{theme:"light",accent:"amber",motion:"smooth"});
reload.events.storage({key,newValue:'{"mode":"dark","color":"mint"}'});
assert.deepEqual(reload.root,{theme:"dark",accent:"mint",motion:"smooth",blend:""});
reload.events.storage({key,newValue:'{"mode":"__proto__","color":"constructor"}'});
assert.deepEqual(reload.root,{theme:"light",accent:"orange",motion:"smooth",blend:""});
const blocked=page(null,true);
blocked.button.onclick();
assert.equal(blocked.root.theme,"dark");
console.log("Passed: 3 modes × 6 accents, system changes, shortcuts, reload, cross-tab sync and storage fallback");

assert.equal(p.api.duration(),240);
assert.equal(p.motions.length,3);
p.motions[1].onclick();
assert.equal(p.api.duration(),135);
const restored=page(p.localStorage.saved.value);
assert.equal(restored.root.motion,"fast");
let calls=0,cancels=0;
const target={animate(){ calls++;return {cancel(){cancels++}} }};
p.api.enter(target);p.api.enter(target);
assert.equal(calls,2);
assert.equal(cancels,1);
p.reduced.matches=true;
assert.equal(p.api.duration(),0);
p.api.enter(target);
assert.equal(calls,2);
p.reduced.matches=false;
p.motions[2].onclick();
p.button.onclick();
assert.equal(p.api.duration(),0);
assert.equal(p.root.blend,undefined);
p.api.enter(target);
assert.equal(calls,2);
assert.equal(page(p.localStorage.saved.value).api.duration(),0);
console.log("Passed: motion settings, interruption, persistence and reduced motion");
