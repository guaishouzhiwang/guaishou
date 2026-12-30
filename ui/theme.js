(() => {
  "use strict";
  const root = document.documentElement;
  const key = "huixing-appearance-v1:" + (new URLSearchParams(location.search).get("user") || "");
  const system = matchMedia("(prefers-color-scheme: dark)");
  const speeds = {smooth:"柔和",fast:"快速",off:"关闭"};
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const modes = {light:"浅色",dark:"深色",system:"跟随系统"};
  const colors = {orange:"日落橙",blue:"海蓝",mint:"松绿",violet:"鸢尾紫",rose:"玫红",amber:"琥珀金"};
  const icons = {
    light:"M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5",
    dark:"M21 13A9 9 0 1 1 11 3a7.2 7.2 0 0 0 10 10Z",
    system:"M5 4h14q2 0 2 2v9q0 2-2 2H5q-2 0-2-2V6q0-2 2-2ZM12 17v4m-4 0h8",
    check:"M5 12l4 4L19 6"
  };
  const glyph = name => '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[name]+'"/></svg>';
  function read(raw) {
    let value;
    try { value = JSON.parse(raw === undefined ? localStorage.getItem(key) : raw) } catch {}
    return {
      motion: typeof value?.motion === "string" && Object.hasOwn(speeds,value.motion) ? value.motion : "smooth",
      mode: typeof value?.mode === "string" && Object.hasOwn(modes,value.mode) ? value.mode : "system",
      color: typeof value?.color === "string" && Object.hasOwn(colors,value.color) ? value.color : "orange"
    };
  }
  let preference = read(), toggle, controls;
  let blendTimer;
  const playing = new WeakMap();
  function duration() {
    if (reduced.matches || preference.motion==="off" || document.hidden) return 0;
    return preference.motion==="fast" ? 135 : 240;
  }
  function play(element,frames,factor=1) {
    playing.get(element)?.cancel();
    const ms=duration();
    if (!ms || !element.animate) return;
    const effect=element.animate(frames,{duration:ms*factor,easing:"cubic-bezier(.2,.72,.25,1)"});
    playing.set(element,effect);
    return effect;
  }
  function enter(element) {
    play(element,[{opacity:.45,transform:"translateY(5px)"},{opacity:1,transform:"translateY(0)"}],.84);
  }
  function afterExit(element,done) {
    const effects=duration() && element.getAnimations?.();
    if (!effects?.length) { done();return }
    Promise.allSettled(effects.map(effect=>effect.finished)).then(done);
  }
  function apply() {
    const { mode, color } = preference;
    const dark = mode === "system" ? system.matches : mode === "dark";
    const nextTheme = dark ? "dark" : "light";
    const changed = !!root.dataset.theme && root.dataset.theme!==nextTheme;
    const blend = !!toggle && (changed || root.dataset.accent!==color);
    root.dataset.motion=preference.motion;
    if (blend || !duration()) {
      clearTimeout(blendTimer);
      if (blend && duration()) {
        root.dataset.blend="";
        blendTimer=setTimeout(()=>{delete root.dataset.blend},duration()+60);
      } else delete root.dataset.blend;
    }
    root.dataset.theme = nextTheme;
    root.dataset.accent = color;
    if (toggle) {
      const next = dark ? "light" : "dark";
      const label = "切换到" + modes[next] + "模式";
      toggle.title = label + " · 在设置里选择主题色";
      toggle.setAttribute("aria-label",label);
      if (changed || !toggle.innerHTML) toggle.innerHTML=glyph(next);
      if (changed && toggle.firstElementChild) {
        play(toggle.firstElementChild,[{transform:"rotate(-45deg) scale(.7)",opacity:.35},{transform:"none",opacity:1}]);
      }
    }
    if (controls) {
      for (const b of controls.querySelectorAll("[data-choice]")) {
        b.setAttribute("aria-pressed",String(preference[b.dataset.group] === b.dataset.choice));
      }
    }
  }
  function select(group,value) {
    preference[group]=value;
    apply();
    try { localStorage.setItem(key,JSON.stringify(preference)) } catch {}
  }
  function bind(button) {
    toggle = button;
    toggle.onclick = () => select("mode",root.dataset.theme === "dark" ? "light" : "dark");
    apply();
  }
  function panel() {
    controls = document.createElement("div");
    controls.className = "hxAppearance";
    for (const [group,options,label] of [["mode",modes,"外观模式"],["color",colors,"主题色"],["motion",speeds,"过渡动画"]]) {
      const grid = document.createElement("div");
      grid.className = "hxChoices hx-"+group;
      grid.setAttribute("role","group");
      grid.setAttribute("aria-label",label);
      for (const [value,name] of Object.entries(options)) {
        const b = document.createElement("button");
        b.type = "button";
        b.dataset.group = group;
        b.dataset.choice = value;
        b.innerHTML = group==="mode" ? glyph(value) : group==="motion" ? "" : '<span class="hxSwatch">'+glyph("check")+'</span>';
        b.append(name);
        b.onclick = () => select(group,value);
        grid.append(b);
      }
      if(group==="motion"){
        const line=document.createElement("div"), caption=document.createElement("span");
        line.className="hx-speed";
        caption.textContent=label;
        line.append(caption,grid);
        controls.append(line);
      }else controls.append(grid);
    }
    apply();
    return controls;
  }
  apply();
  system.addEventListener("change",()=>{ if (preference.mode === "system") apply() });
  window.addEventListener("storage",event=>{
    if (event.key===key || event.key===null) {
      preference=read(event.newValue);
      apply();
    }
  });
  window.HuiXingTheme = {bind,panel,enter,play,duration,afterExit};
})();
