"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const code = fs.readFileSync(require.resolve("../ui/theme.js"), "utf8");
function page(initial, blocked=false) {
  const events = {};
  const system = { matches:false,addEventListener:(k,fn)=>events[k]=fn };
  const window = {addEventListener:(k,fn)=>events[k]=fn};
  const localStorage = {
    getItem(){ if(blocked)throw Error("blocked");return initial },
    setItem(key,value){ if(blocked)throw Error("blocked");this.saved={key,value} }
  };
  const el=()=>({
    dataset:{},children:[],attributes:{},
    append(item){ this.children.push(item) },
    setAttribute(k,v){this.attributes[k]=v},
    querySelectorAll(){return this.children.flatMap(g=>g.children)}
  });
  const document = {documentElement:el(),createElement:el};
  vm.runInNewContext(code,{document,window,matchMedia:()=>system,URLSearchParams,location:{search:""},localStorage});
  const button=el();
  window.HuiXingTheme.bind(button);
  const [modes,colors]=window.HuiXingTheme.panel().children.map(g=>g.children);
  return {root:document.documentElement.dataset,button,system,events,localStorage,modes,colors};
}
const p=page("broken");
assert.deepEqual(p.root,{theme:"light",accent:"orange"});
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
assert.deepEqual(reload.root,{theme:"light",accent:"amber"});
reload.events.storage({key,newValue:'{"mode":"dark","color":"mint"}'});
assert.deepEqual(reload.root,{theme:"dark",accent:"mint"});
reload.events.storage({key,newValue:'{"mode":"__proto__","color":"constructor"}'});
assert.deepEqual(reload.root,{theme:"light",accent:"orange"});
const blocked=page(null,true);
blocked.button.onclick();
assert.equal(blocked.root.theme,"dark");
console.log("Passed: 3 modes × 6 accents, system changes, shortcuts, reload, cross-tab sync and storage fallback");
