(() => {
  "use strict";
  const root = document.documentElement;
  const key = "huixing-appearance-v1:" + (new URLSearchParams(location.search).get("user") || "");
  const system = matchMedia("(prefers-color-scheme: dark)");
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
      mode: typeof value?.mode === "string" && Object.hasOwn(modes,value.mode) ? value.mode : "system",
      color: typeof value?.color === "string" && Object.hasOwn(colors,value.color) ? value.color : "orange"
    };
  }
  let preference = read(), toggle, controls;
  function apply() {
    const { mode, color } = preference;
    const dark = mode === "system" ? system.matches : mode === "dark";
    root.dataset.theme = dark ? "dark" : "light";
    root.dataset.accent = color;
    if (toggle) {
      const next = dark ? "light" : "dark";
      const label = "切换到" + modes[next] + "模式";
      toggle.title = label + " · 在设置里选择主题色";
      toggle.setAttribute("aria-label",label);
      toggle.innerHTML = glyph(next);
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
    for (const [group,options,label] of [["mode",modes,"外观模式"],["color",colors,"主题色"]]) {
      const grid = document.createElement("div");
      grid.className = "hxChoices hx-"+group;
      grid.setAttribute("role","group");
      grid.setAttribute("aria-label",label);
      for (const [value,name] of Object.entries(options)) {
        const b = document.createElement("button");
        b.type = "button";
        b.dataset.group = group;
        b.dataset.choice = value;
        b.innerHTML = group==="mode" ? glyph(value) : '<span class="hxSwatch">'+glyph("check")+'</span>';
        b.append(name);
        b.onclick = () => select(group,value);
        grid.append(b);
      }
      controls.append(grid);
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
  window.HuiXingTheme = {bind,panel};
})();
