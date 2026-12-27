(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const KEYS = ['html', 'css', 'js'];
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } },
  };

  /* ───────── templates ───────── */
  const TEMPLATES = [
    {
      name: 'Starter', note: 'A heading, a button and a click counter',
      html: '<main>\n  <h1>Hello, SaralPad 👋</h1>\n  <p>Edit the code on the left. The preview updates as you type.</p>\n  <button id="btn">Clicked 0 times</button>\n</main>',
      css: 'body {\n  margin: 0;\n  min-height: 100vh;\n  display: grid;\n  place-items: center;\n  font-family: system-ui, sans-serif;\n  background: #eef2ff;\n  color: #1e1b4b;\n}\n\nmain { text-align: center; padding: 24px; }\n\nbutton {\n  font: inherit;\n  padding: 10px 18px;\n  border: 0;\n  border-radius: 10px;\n  background: #4f46e5;\n  color: white;\n  cursor: pointer;\n}\n\nbutton:hover { background: #4338ca; }',
      js: 'const btn = document.getElementById("btn");\nlet count = 0;\n\nbtn.addEventListener("click", () => {\n  count++;\n  btn.textContent = `Clicked ${count} times`;\n  console.log("count is", count);\n});',
    },
    {
      name: 'To-do list', note: 'Add, tick off and delete tasks',
      html: '<div class="todo">\n  <h1>Today</h1>\n  <form id="form">\n    <input id="task" placeholder="Add a task" required>\n    <button>Add</button>\n  </form>\n  <ul id="list"></ul>\n</div>',
      css: 'body { font-family: system-ui, sans-serif; background: #f1f5f9; margin: 0; padding: 32px 16px; }\n.todo { max-width: 420px; margin: auto; background: white; padding: 24px; border-radius: 16px; box-shadow: 0 8px 30px rgba(0,0,0,.08); }\nh1 { margin: 0 0 16px; }\nform { display: flex; gap: 8px; }\ninput { flex: 1; padding: 10px; border: 1px solid #cbd5e1; border-radius: 8px; font: inherit; }\nbutton { padding: 10px 14px; border: 0; border-radius: 8px; background: #0f172a; color: white; font: inherit; cursor: pointer; }\nul { list-style: none; padding: 0; margin: 16px 0 0; }\nli { display: flex; align-items: center; gap: 10px; padding: 10px 0; border-bottom: 1px solid #e2e8f0; }\nli span { flex: 1; }\nli.done span { text-decoration: line-through; color: #94a3b8; }\nli button { background: none; color: #ef4444; padding: 4px 8px; }',
      js: 'const form = document.getElementById("form");\nconst input = document.getElementById("task");\nconst list = document.getElementById("list");\n\nform.addEventListener("submit", (e) => {\n  e.preventDefault();\n  addTask(input.value.trim());\n  input.value = "";\n});\n\nfunction addTask(text) {\n  if (!text) return;\n  const li = document.createElement("li");\n  const box = document.createElement("input");\n  box.type = "checkbox";\n  box.onchange = () => li.classList.toggle("done", box.checked);\n  const span = document.createElement("span");\n  span.textContent = text;\n  const del = document.createElement("button");\n  del.textContent = "✕";\n  del.onclick = () => li.remove();\n  li.append(box, span, del);\n  list.append(li);\n}\n\n["Learn HTML", "Style it with CSS", "Add JavaScript"].forEach(addTask);',
    },
    {
      name: 'Canvas particles', note: 'Animated sparks that follow the pointer',
      html: '<canvas id="c"></canvas>',
      css: 'html, body { margin: 0; height: 100%; background: #0c0a09; overflow: hidden; }\ncanvas { display: block; width: 100%; height: 100%; }',
      js: 'const c = document.getElementById("c");\nconst ctx = c.getContext("2d");\nlet w, h, sparks = [];\nconst mouse = { x: 0, y: 0 };\n\nfunction resize() {\n  w = c.width = innerWidth;\n  h = c.height = innerHeight;\n  mouse.x = w / 2; mouse.y = h / 2;\n}\naddEventListener("resize", resize);\nresize();\n\naddEventListener("pointermove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });\n\nfunction tick() {\n  ctx.fillStyle = "rgba(12, 10, 9, 0.2)";\n  ctx.fillRect(0, 0, w, h);\n  for (let i = 0; i < 4; i++) {\n    sparks.push({ x: mouse.x, y: mouse.y, vx: (Math.random() - 0.5) * 4, vy: -Math.random() * 4 - 1, life: 1 });\n  }\n  sparks = sparks.filter((s) => s.life > 0);\n  for (const s of sparks) {\n    s.x += s.vx; s.y += s.vy; s.vy += 0.06; s.life -= 0.015;\n    ctx.fillStyle = `hsla(${20 + s.life * 30}, 100%, ${40 + s.life * 30}%, ${s.life})`;\n    ctx.beginPath();\n    ctx.arc(s.x, s.y, 3 * s.life + 1, 0, 7);\n    ctx.fill();\n  }\n  requestAnimationFrame(tick);\n}\ntick();',
    },
    {
      name: 'Fetch an API', note: 'Load JSON from the web and render it',
      html: '<h1>Random users</h1>\n<button id="load">Load 3 users</button>\n<div id="out"></div>',
      css: 'body { font-family: system-ui, sans-serif; padding: 24px; max-width: 520px; margin: auto; }\nbutton { padding: 8px 14px; font: inherit; cursor: pointer; }\n.user { display: flex; align-items: center; gap: 12px; padding: 12px 0; border-bottom: 1px solid #e5e7eb; }\n.user img { width: 48px; height: 48px; border-radius: 50%; }\n.user small { color: #6b7280; display: block; }',
      js: 'const out = document.getElementById("out");\n\ndocument.getElementById("load").addEventListener("click", async () => {\n  out.textContent = "Loading…";\n  try {\n    const res = await fetch("https://randomuser.me/api/?results=3");\n    const data = await res.json();\n    console.log("got", data.results.length, "users");\n    out.innerHTML = "";\n    for (const u of data.results) {\n      const row = document.createElement("div");\n      row.className = "user";\n      const img = new Image();\n      img.src = u.picture.thumbnail;\n      const text = document.createElement("div");\n      text.textContent = `${u.name.first} ${u.name.last}`;\n      const mail = document.createElement("small");\n      mail.textContent = u.email;\n      text.append(mail);\n      row.append(img, text);\n      out.append(row);\n    }\n  } catch (err) {\n    out.textContent = "Could not load users.";\n    console.error(err);\n  }\n});',
    },
    {
      name: 'CSS animation', note: 'A pure-CSS loader, no JavaScript',
      html: '<div class="loader">\n  <span></span><span></span><span></span><span></span>\n</div>',
      css: 'body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #1c1917; }\n\n.loader { display: flex; gap: 10px; }\n\n.loader span {\n  width: 16px;\n  height: 16px;\n  border-radius: 50%;\n  background: #fb923c;\n  animation: bounce 0.9s ease-in-out infinite alternate;\n}\n\n.loader span:nth-child(2) { animation-delay: 0.15s; }\n.loader span:nth-child(3) { animation-delay: 0.3s; }\n.loader span:nth-child(4) { animation-delay: 0.45s; }\n\n@keyframes bounce {\n  to { transform: translateY(-28px); background: #fde047; }\n}',
      js: '// No JavaScript needed for this one.',
    },
    {
      name: 'Landing page', note: 'Full multi-section demo with #links, cards and calculator',
      html: '<header class="nav">\n  <a class="logo" href="#top">DemoApp</a>\n  <nav><a href="#features">Features</a><a href="#calc">Calculator</a><a href="#faq">FAQ</a></nav>\n</header>\n<section id="top" class="hero">\n  <h1>Build fast, preview live</h1>\n  <p>A clean multi-section landing page template. Click any menu link to scroll smoothly inside the preview.</p>\n  <a class="cta" href="#calc">Try calculator →</a>\n</section>\n<section id="features" class="sec">\n  <h2>Features</h2>\n  <div class="grid">\n    <div class="card"><h3>Live preview</h3><p>See changes instantly on desktop, tablet and phone widths.</p></div>\n    <div class="card"><h3>Clean layout</h3><p>Responsive cards that adapt automatically to big or small screens.</p></div>\n    <div class="card"><h3>Share links</h3><p>Send a quick snapshot or collaborate live with owner permission.</p></div>\n  </div>\n</section>\n<section id="calc" class="sec">\n  <h2>Savings calculator</h2>\n  <label>Monthly visits: <b id="vOut">5000</b><input id="visits" type="range" min="500" max="50000" step="500" value="5000"></label>\n  <p class="result">Estimated hours saved: <strong id="hOut">42 hrs/month</strong></p>\n</section>\n<section id="faq" class="sec">\n  <h2>FAQ</h2>\n  <details open><summary>Does #link scrolling stay inside the preview?</summary><p>Yes! Clicking any section link scrolls right inside this frame.</p></details>\n  <details><summary>Can I customize colors and text?</summary><p>Yes — edit HTML, CSS and JS tabs and expand the output pane for a full webpage view.</p></details>\n</section>',
      css: ':root { --brand: #4f46e5; --ink: #0f172a; --muted: #475569; }\n* { box-sizing: border-box; }\nbody { margin: 0; font-family: system-ui, sans-serif; color: var(--ink); line-height: 1.55; }\n.nav { position: sticky; top: 0; display: flex; justify-content: space-between; align-items: center; padding: 14px 24px; background: rgba(255,255,255,.92); border-bottom: 1px solid #e2e8f0; }\n.nav .logo { font-weight: 800; color: var(--brand); text-decoration: none; font-size: 18px; }\n.nav nav { display: flex; gap: 18px; }\n.nav a { color: var(--ink); text-decoration: none; font-size: 14px; font-weight: 500; }\n.nav a:hover { color: var(--brand); }\n.hero { padding: 64px 24px; text-align: center; background: linear-gradient(135deg, #eef2ff, #f8fafc); }\n.hero h1 { margin: 0 0 12px; font-size: clamp(28px, 5vw, 44px); }\n.hero p { max-width: 520px; margin: 0 auto 24px; color: var(--muted); }\n.cta { display: inline-block; padding: 12px 22px; border-radius: 10px; background: var(--brand); color: #fff; text-decoration: none; font-weight: 600; }\n.sec { max-width: 900px; margin: 0 auto; padding: 48px 24px; border-bottom: 1px solid #f1f5f9; }\n.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; }\n.card { padding: 20px; border: 1px solid #e2e8f0; border-radius: 14px; background: #fff; }\n.card h3 { margin: 0 0 6px; }\n.card p { margin: 0; color: var(--muted); font-size: 14px; }\nlabel { display: flex; flex-direction: column; gap: 8px; max-width: 380px; }\n.result { font-size: 18px; margin-top: 16px; }\ndetails { padding: 12px 16px; border: 1px solid #e2e8f0; border-radius: 10px; margin-bottom: 10px; }\nsummary { font-weight: 600; cursor: pointer; }',
      js: 'const visits = document.getElementById("visits");\nconst vOut = document.getElementById("vOut");\nconst hOut = document.getElementById("hOut");\nfunction calc() {\n  const v = Number(visits.value);\n  vOut.textContent = v.toLocaleString();\n  hOut.textContent = Math.round(v / 120) + " hrs/month";\n}\nvisits.addEventListener("input", calc);\ncalc();',
    },
    { name: 'Blank', note: 'Start from nothing', html: '', css: '', js: '' },
  ];

  /* ───────── editors ───────── */
  const MODES = { html: 'htmlmixed', css: 'css', js: 'javascript' };
  const eds = {};
  let activeTab = 'html';

  function plainEditor(host) { // used only if the CodeMirror CDN is blocked
    const ta = document.createElement('textarea');
    ta.className = 'plain'; ta.spellcheck = false;
    host.append(ta);
    return {
      getValue: () => ta.value, setValue: (v) => { ta.value = v; },
      on: (_, fn) => ta.addEventListener('input', fn), refresh() {}, focus: () => ta.focus(),
    };
  }

  for (const k of KEYS) {
    const host = $('#ed-' + k);
    eds[k] = window.CodeMirror ? CodeMirror(host, {
      mode: MODES[k], theme: 'saral', lineNumbers: true, lineWrapping: true,
      tabSize: 2, indentUnit: 2, autoCloseTags: true, autoCloseBrackets: true,
      matchBrackets: true, styleActiveLine: true,
      extraKeys: {
        Tab: (cm) => cm.somethingSelected() ? cm.indentSelection('add') : cm.replaceSelection('  ', 'end'),
        'Shift-Tab': (cm) => cm.indentSelection('subtract'),
      },
    }) : plainEditor(host);
    eds[k].on('change', onChange);
    if (window.Saral) window.Saral.hints(eds[k], k);
  }

  const getCode = () => ({ html: eds.html.getValue(), css: eds.css.getValue(), js: eds.js.getValue() });
  let loading = false;
  function setCode(code) {
    loading = true;
    for (const k of KEYS) eds[k].setValue(code[k] || '');
    loading = false;
    save(); run();
  }

  /* Pasted HTML should show as written. If the CSS and JS tabs still hold a template nobody has
     touched (for example the Starter, which centres everything with a grid), clear them. */
  const templateLeftover = () => {
    const c = eds.css.getValue(), j = eds.js.getValue();
    return !!(c.trim() || j.trim()) && TEMPLATES.some((t) => t.css === c && t.js === j);
  };
  if (window.CodeMirror) eds.html.on('change', (cm, ch) => {
    if (loading || (ch.origin !== 'paste' && ch.origin !== 'drop')) return;
    const pasted = ch.text.join('\n').trim(), html = cm.getValue().trim();
    if (pasted.length < 20 || pasted.length < html.length * 0.8 || !templateLeftover()) return;
    const prev = { css: eds.css.getValue(), js: eds.js.getValue() };
    const put = (c) => { loading = true; eds.css.setValue(c.css); eds.js.setValue(c.js); loading = false; save(); run(); };
    put({ css: '', js: '' });
    toast('Removed the starter CSS and JS so your HTML shows as written', 'Undo', () => put(prev));
  });

  function showTab(k) {
    activeTab = k;
    $$('.tab[data-tab]').forEach((t) => t.classList.toggle('is-on', t.dataset.tab === k));
    KEYS.forEach((x) => $('#ed-' + x).classList.toggle('is-on', x === k));
    eds[k].refresh(); eds[k].focus();
  }
  $$('.tab[data-tab]').forEach((t) => t.addEventListener('click', () => showTab(t.dataset.tab)));

  /* ───────── save ───────── */
  const savedEl = $('#saved');
  let saveTimer, runTimer;
  const saveHooks = [], runHooks = [];
  function save() {
    const code = getCode();
    let ok = store.set('saral.code', code);
    if (!ok) {
      // Try freeing oldest snapshots once so active code isn't lost on quota pressure.
      const snaps = store.get('saral.snaps', []);
      if (snaps.length > 3) {
        store.set('saral.snaps', snaps.slice(0, 3));
        ok = store.set('saral.code', code);
      }
    }
    savedEl.textContent = ok ? 'Saved in this browser' : 'Storage full — open Projects to free space';
    saveHooks.forEach((fn) => fn(code));
  }
  function onChange() {
    if (loading) return;
    savedEl.textContent = 'Saving…';
    clearTimeout(saveTimer); saveTimer = setTimeout(save, 500);
    if ($('#auto').checked) { clearTimeout(runTimer); runTimer = setTimeout(run, 600); }
  }

  /* ───────── preview ───────── */
  // Runs inside the preview: forwards console output and errors to the editor page.
  const HOOK = '(function(){' +
    'var send=function(t,x){try{parent.postMessage({__saral:1,type:t,text:x},"*")}catch(e){}};' +
    'var fmt=function(v){if(typeof v==="string")return v;if(v instanceof Error)return v.stack||String(v);' +
    'if(typeof v==="function")return v.toString();if(v&&v.nodeType===1)return v.outerHTML.slice(0,400);' +
    'if(v&&typeof v==="object"){try{var seen=[];return JSON.stringify(v,function(k,x){if(x&&typeof x==="object"){' +
    'if(seen.indexOf(x)>-1)return"[Circular]";seen.push(x)}return typeof x==="function"?"f()":x},2)}catch(e){}}return String(v)};' +
    '["log","info","warn","error","debug"].forEach(function(m){var o=console[m];console[m]=function(){' +
    'send(m==="debug"?"log":m,[].map.call(arguments,fmt).join(" "));if(o)o.apply(console,arguments)}});' +
    'console.clear=function(){send("clear","")};' +
    'addEventListener("error",function(e){send("error",e.message||"Error loading a resource")},true);' +
    'addEventListener("unhandledrejection",function(e){send("error","Unhandled promise rejection: "+fmt(e.reason))});' +
    // In-page #links inside srcdoc would otherwise navigate to the parent URL (loading SaralPad inside itself).
    'document.addEventListener("click",function(e){var a=e.target&&e.target.closest&&e.target.closest("a[href]");if(!a)return;' +
    'var h=a.getAttribute("href");if(h===null)return;' +
    'if(h===""||h==="#"){e.preventDefault();scrollTo(0,0);return;}' +
    'if(h.charAt(0)==="#"){e.preventDefault();var id=h.slice(1);try{id=decodeURIComponent(id)}catch(err){}' +
    'var t=document.getElementById(id)||document.getElementsByName(id)[0];if(t)t.scrollIntoView({behavior:"smooth"});}},true);' +
    'addEventListener("message",function(e){if(e.source!==parent||!e.data||typeof e.data.__saralEval!=="string")return;' +
    'try{send("result",fmt((0,eval)(e.data.__saralEval)))}catch(err){send("error",String(err))}});' +
    'addEventListener("load",function(){setTimeout(function(){var u=[];try{[].forEach.call(document.styleSheets,function(sh){var rs;' +
    'try{rs=sh.ownerNode&&sh.ownerNode.tagName==="STYLE"?sh.cssRules:null}catch(e){}[].forEach.call(rs||[],function(r){if(r.type!==1)return;' +
    'r.selectorText.split(",").forEach(function(s){s=s.trim();var b=s.replace(/::?[a-z-]+(\\([^)]*\\))?/gi,"").trim();' +
    'if(!b||/^(html|body|\\*)$/i.test(b))return;try{if(!document.querySelector(b))u.push(s)}catch(e){}})})})}catch(e){}' +
    'send("unused",JSON.stringify(u.slice(0,60)))},400)});' +
    '})();';

  function buildDoc(withHook) {
    const { html, css, js } = getCode();
    const hook = withHook ? '<script>' + HOOK + '<\/script>' : '';
    const style = css.trim() ? '<style>\n' + css + '\n</style>' : '';
    const script = js.trim() ? '<script>\n' + js.replace(/<\/script/gi, '<\\/script') + '\n<\/script>' : '';
    if (/<html[\s>]/i.test(html)) { // the user wrote a full document: slot our parts into it
      let doc = html;
      doc = /<head[^>]*>/i.test(doc) ? doc.replace(/<head[^>]*>/i, (m) => m + hook) : hook + doc;
      doc = /<\/head>/i.test(doc) ? doc.replace(/<\/head>/i, () => style + '</head>') : doc + style;
      doc = /<\/body>/i.test(doc) ? doc.replace(/<\/body>/i, () => script + '</body>') : doc + script;
      return doc;
    }
    return '<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      (withHook ? '' : '<title>Made with SaralPad</title>\n') + hook + style + '\n</head>\n<body>\n' + html + '\n' + script + '\n</body>\n</html>';
  }

  /* ───────── preview: size, zoom, fullscreen (saved in saral.view) ───────── */
  const stage = $('#stage'), sizeEl = $('#size'), outPane = $('.out-pane');
  const view = Object.assign({ w: '', h: '', zoom: 1, layout: 'side', split: 50, con: 150 }, store.get('saral.view', null) || {});
  const saveView = () => store.set('saral.view', view);
  const box = document.createElement('div');
  box.className = 'fbox';
  box.innerHTML = '<i class="fh fh-r" data-h="r" title="Drag to change the width"></i><i class="fh fh-b" data-h="b" title="Drag to change the height"></i><i class="fh fh-c" data-h="rb" title="Drag to change the size"></i>';
  stage.append(box);
  let frame = null;
  function run() {
    clearTimeout(runTimer);
    clearLogs();
    const next = document.createElement('iframe'); // a fresh frame each run stops old timers and loops
    next.title = 'Preview';
    // no allow-same-origin: the code cannot reach this site's storage or login. alert(), forms and new tabs must work.
    next.setAttribute('sandbox', 'allow-scripts allow-modals allow-forms allow-popups');
    next.srcdoc = buildDoc(true);
    if (frame) frame.replaceWith(next); else box.prepend(next);
    frame = next;
    layoutFrame();
    unused = null;
    runHooks.forEach((fn) => fn());
  }

  // CSS zoom draws the page again at the new size, so its text stays sharp; transform only stretches a
  // picture of the page, which blurs text. Use zoom where it also zooms the page inside a frame.
  const sharpZoom = (() => {
    try {
      const probe = document.createElement('iframe');
      probe.style.cssText = 'position:absolute;visibility:hidden;border:0;width:100px;height:10px;zoom:2';
      document.body.append(probe);
      const yes = probe.contentWindow.innerWidth === 100 && Math.round(probe.getBoundingClientRect().width) === 200;
      probe.remove();
      return yes;
    } catch { return false; }
  })();
  // logical size = the page's viewport; the box shows it scaled by the zoom
  function frameSize() {
    const framed = !!(view.w || view.h), pad = framed ? 28 : 0, z = view.zoom;
    const W = view.w ? +view.w : Math.max(100, (stage.clientWidth - pad) / z);
    const H = view.h ? +view.h : Math.max(100, (stage.clientHeight - pad) / z);
    return { W: Math.round(W), H: Math.round(H), z, framed };
  }
  function layoutFrame() {
    const { W, H, z, framed } = frameSize();
    stage.classList.toggle('framed', framed);
    box.style.width = W * z + 'px'; box.style.height = H * z + 'px';
    if (frame) {
      frame.style.width = W + 'px'; frame.style.height = H + 'px';
      if (sharpZoom) frame.style.zoom = z === 1 ? '' : z;
      else frame.style.transform = z === 1 ? '' : 'scale(' + z + ')';
    }
    showSize();
  }
  function showSize() {
    const { W, H, z } = frameSize();
    sizeEl.textContent = W + ' × ' + H;
    $('#zoom-val').textContent = Math.round(z * 100) + '%';
    const cur = view.h || !['', '768', '375'].includes(String(view.w)) ? 'custom' : String(view.w);
    $$('.seg.sizes button').forEach((b) => b.classList.toggle('is-on', b.dataset.w === cur));
  }
  if (window.ResizeObserver) new ResizeObserver(() => layoutFrame()).observe(stage);

  $$('.seg.sizes button').forEach((b) => b.addEventListener('click', () => {
    if (b.dataset.w === 'custom') {
      const { W, H } = frameSize();
      view.w = Math.round(view.w ? +view.w : W * 0.8); view.h = Math.round(H * 0.8);
      toast('Drag the edges of the preview to set any size');
    } else { view.w = b.dataset.w; view.h = ''; }
    saveView(); layoutFrame();
  }));
  const ZOOMS = [0.25, 0.5, 0.75, 1, 1.25, 1.5];
  const zoomBy = (d) => {
    const i = ZOOMS.findIndex((x) => x >= view.zoom - 0.001);
    view.zoom = ZOOMS[Math.min(ZOOMS.length - 1, Math.max(0, (i < 0 ? 3 : i) + d))];
    saveView(); layoutFrame();
  };
  $('#zoom-out').addEventListener('click', () => zoomBy(-1));
  $('#zoom-in').addEventListener('click', () => zoomBy(1));
  $('#zoom-val').addEventListener('click', () => { view.zoom = 1; saveView(); layoutFrame(); });

  // drag the right / bottom edge of the framed preview
  box.addEventListener('pointerdown', (e) => {
    const h = e.target.dataset && e.target.dataset.h;
    if (!h) return;
    e.preventDefault();
    const start = frameSize(), x0 = e.clientX, y0 = e.clientY;
    document.body.classList.add('dragging');
    const move = (ev) => {
      // the box is centred, so the right edge moves half as far as the width grows
      if (h.includes('r')) view.w = Math.round(Math.min(3000, Math.max(200, start.W + (2 * (ev.clientX - x0)) / start.z)));
      if (h.includes('b')) view.h = Math.round(Math.min(4000, Math.max(150, start.H + (ev.clientY - y0) / start.z)));
      layoutFrame();
    };
    const up = () => {
      document.body.classList.remove('dragging');
      removeEventListener('pointermove', move); removeEventListener('pointerup', up);
      saveView();
    };
    addEventListener('pointermove', move); addEventListener('pointerup', up);
  });

  // full screen: the real thing when the browser allows it, a fixed overlay when not
  const fsBtn = $('#fullscreen');
  const isFull = () => document.fullscreenElement === outPane || document.body.classList.contains('out-full');
  const paintFull = () => { fsBtn.classList.toggle('is-on', isFull()); fsBtn.title = isFull() ? 'Leave full screen (Esc)' : 'Show the output full screen'; layoutFrame(); };
  fsBtn.addEventListener('click', () => {
    if (isFull()) {
      if (document.fullscreenElement) document.exitFullscreen(); else document.body.classList.remove('out-full');
    } else if (outPane.requestFullscreen) {
      outPane.requestFullscreen().catch(() => document.body.classList.add('out-full')).then(paintFull);
      return;
    } else document.body.classList.add('out-full');
    paintFull();
  });
  // in-window maximize: big clean full-webpage output or distraction-free code editor
  const maxOutBtn = $('#max-out'), focusCodeBtn = $('#focus-code');
  const setFocus = (mode) => {
    document.body.classList.remove('mode-out', 'mode-code');
    if (mode === 'out') document.body.classList.add('mode-out');
    else if (mode === 'code') document.body.classList.add('mode-code');
    if (maxOutBtn) {
      const on = mode === 'out';
      maxOutBtn.classList.toggle('is-on', on);
      maxOutBtn.textContent = on ? '↙ Split' : '⤢ Big view';
      maxOutBtn.title = on ? 'Back to split view (Esc)' : 'Big webpage view inside this window (Esc to exit)';
    }
    if (focusCodeBtn) {
      const on = mode === 'code';
      focusCodeBtn.classList.toggle('is-on', on);
      focusCodeBtn.innerHTML = on ? '↙<span class="lbl"> Split</span>' : '⤢<span class="lbl"> Focus</span>';
      focusCodeBtn.title = on ? 'Back to split view (Esc)' : 'Expand code editor full width (Esc to exit)';
    }
    eds[activeTab].refresh();
    layoutFrame();
  };
  if (maxOutBtn) maxOutBtn.addEventListener('click', () => setFocus(document.body.classList.contains('mode-out') ? '' : 'out'));
  if (focusCodeBtn) focusCodeBtn.addEventListener('click', () => setFocus(document.body.classList.contains('mode-code') ? '' : 'code'));

  document.addEventListener('fullscreenchange', paintFull);
  addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (document.body.classList.contains('out-full')) { document.body.classList.remove('out-full'); paintFull(); }
    else if (document.body.classList.contains('mode-out') || document.body.classList.contains('mode-code')) setFocus('');
  });

  /* ───────── console ───────── */
  const logs = $('#logs'), conCount = $('#con-count');
  let errCount = 0;
  const errList = [];
  function clearLogs() { logs.textContent = ''; errCount = 0; errList.length = 0; conCount.hidden = true; $('#con-fix').hidden = true; }
  function addLog(type, text) {
    if (type === 'clear') return clearLogs();
    if (logs.childElementCount > 500) logs.firstChild.remove();
    const row = document.createElement('div');
    row.className = 'log ' + type;
    row.textContent = text;
    logs.append(row);
    logs.scrollTop = logs.scrollHeight;
    if (type === 'error') { conCount.textContent = ++errCount; conCount.hidden = false; errList.push(text.slice(0, 500)); $('#con-fix').hidden = !AI_ON; runHooks.forEach((fn) => fn()); }
  }
  let unused = null; // CSS selectors that matched nothing in the last run
  addEventListener('message', (e) => {
    if (!frame || e.source !== frame.contentWindow || !e.data || e.data.__saral !== 1) return;
    if (e.data.type === 'unused') { try { unused = JSON.parse(e.data.text); } catch { unused = []; } runHooks.forEach((fn) => fn()); return; }
    addLog(String(e.data.type), String(e.data.text));
  });
  $('#con-clear').addEventListener('click', clearLogs);
  $('#con-toggle').addEventListener('click', (e) => {
    if (!$('#checks').hidden) return; // insights.js switches back to the console tab
    const closed = $('#console').classList.toggle('closed');
    e.currentTarget.setAttribute('aria-expanded', String(!closed));
  });
  const replIn = $('#repl-in'), replHist = [];
  let replPos = 0;
  $('#repl').addEventListener('submit', (e) => {
    e.preventDefault();
    const cmd = replIn.value.trim();
    if (!cmd || !frame) return;
    addLog('cmd', cmd);
    frame.contentWindow.postMessage({ __saralEval: cmd }, '*');
    replHist.push(cmd); replPos = replHist.length; replIn.value = '';
  });
  replIn.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp' && replPos > 0) { replIn.value = replHist[--replPos]; e.preventDefault(); }
    if (e.key === 'ArrowDown' && replPos < replHist.length) { replIn.value = replHist[++replPos] || ''; e.preventDefault(); }
  });

  /* ───────── toast ───────── */
  const toastEl = $('#toast');
  let toastTimer;
  function toast(msg, actionLabel, action) {
    toastEl.textContent = '';
    const text = document.createElement('span'); text.textContent = msg; toastEl.append(text);
    if (action) {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = actionLabel;
      b.onclick = () => { toastEl.classList.remove('show'); action(); };
      toastEl.append(b);
    }
    toastEl.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => toastEl.classList.remove('show'), action ? 8000 : 2600);
  }
  // Replace the editor code, keeping a snapshot and offering Undo.
  function applyCode(code, why, msg) {
    const prev = getCode();
    snapshot('before ' + why);
    setCode(code);
    toast(msg, 'Undo', () => setCode(prev));
  }

  /* ───────── snapshots ───────── */
  const getSnaps = () => store.get('saral.snaps', []);
  function snapshot(label) {
    const code = getCode();
    if (!(code.html + code.css + code.js).trim()) return false;
    const snaps = getSnaps();
    const last = snaps[0];
    if (last && last.html === code.html && last.css === code.css && last.js === code.js) return false;
    snaps.unshift({ t: Date.now(), label: label || '', ...code });
    store.set('saral.snaps', snaps.slice(0, 30));
    if (window.Saral) window.Saral.history.add('web', code); // also listed on the My code page
    return true;
  }
  function renderSnaps() {
    const list = $('#snap-list');
    list.textContent = '';
    getSnaps().forEach((s, i) => {
      const row = document.createElement('div'); row.className = 'snap';
      const info = document.createElement('div');
      const when = document.createElement('strong');
      when.textContent = new Date(s.t).toLocaleString() + (s.label ? ' · ' + s.label : '');
      const peek = document.createElement('small');
      peek.textContent = (s.html || s.js || s.css).replace(/\s+/g, ' ').slice(0, 90);
      info.append(when, peek);
      const restore = document.createElement('button');
      restore.className = 'btn small'; restore.textContent = 'Restore';
      restore.onclick = () => { snapshot('before restore'); setCode(s); $('#dlg-snaps').close(); toast('Snapshot restored'); };
      const del = document.createElement('button');
      del.className = 'btn small danger'; del.textContent = 'Delete';
      del.onclick = () => { const all = getSnaps(); all.splice(i, 1); store.set('saral.snaps', all); renderSnaps(); };
      row.append(info, restore, del);
      list.append(row);
    });
  }
  const saveSnap = () => toast(snapshot() ? 'Snapshot saved' : 'Nothing new to snapshot');
  const openSnaps = () => { renderSnaps(); $('#dlg-snaps').showModal(); };
  $('#snap-now').addEventListener('click', () => { saveSnap(); renderSnaps(); });

  /* ───────── templates ───────── */
  const tplList = $('#tpl-list');
  TEMPLATES.forEach((t) => {
    const b = document.createElement('button'); b.className = 'card'; b.type = 'button';
    const n = document.createElement('strong'); n.textContent = t.name;
    const d = document.createElement('span'); d.textContent = t.note;
    b.append(n, d);
    b.onclick = () => { $('#dlg-templates').close(); applyCode(t, 'template', t.name + ' template loaded'); showTab(t.html ? 'html' : 'css'); window.Saral.track('template', { name: t.name }); };
    tplList.append(b);
  });
  $$('dialog').forEach((d) => d.addEventListener('click', (e) => { if (e.target === d) d.close(); }));

  /* ───────── share ───────── */
  function toB64(bytes) {
    let s = '';
    for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function fromB64(str) {
    const bin = atob(str.replace(/-/g, '+').replace(/_/g, '/'));
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  const pipe = (bytes, stream) => new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer().then((b) => new Uint8Array(b));
  async function encodeShare(code) {
    const bytes = new TextEncoder().encode(JSON.stringify([code.html, code.css, code.js]));
    try { if (window.CompressionStream) return 'z=' + toB64(await pipe(bytes, new CompressionStream('deflate-raw'))); } catch { /* fall through */ }
    return 'b=' + toB64(bytes);
  }
  async function decodeShare(hash) {
    const m = /^#([zb])=([\w-]+)$/.exec(hash);
    if (!m) return null;
    let bytes = fromB64(m[2]);
    if (m[1] === 'z') bytes = await pipe(bytes, new DecompressionStream('deflate-raw'));
    const a = JSON.parse(new TextDecoder().decode(bytes));
    if (!Array.isArray(a)) return null;
    return { html: String(a[0] || ''), css: String(a[1] || ''), js: String(a[2] || '') };
  }
  async function staticShareUrl() {
    return location.origin + location.pathname + '#' + await encodeShare(getCode());
  }
  async function share() {
    if (window.Saral && window.Saral.share && window.Saral.share.open) { window.Saral.share.open(); return; }
    const url = await staticShareUrl();
    history.replaceState(null, '', url);
    try { await navigator.clipboard.writeText(url); toast('Share link copied'); }
    catch { window.prompt('Copy this link:', url); }
  }

  /* ───────── download / open / format ───────── */
  function download() {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([buildDoc(false)], { type: 'text/html' }));
    a.download = 'saralpad.html';
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  $('#newtab').addEventListener('click', () => {
    const url = URL.createObjectURL(new Blob([buildDoc(false)], { type: 'text/html' }));
    window.open(url, '_blank', 'noopener');
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  });

  const loadScript = (src) => new Promise((ok, fail) => {
    const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = fail; document.head.append(s);
  });
  let prettierReady;
  async function format() {
    const P = 'https://unpkg.com/prettier@3.3.3/';
    try {
      prettierReady = prettierReady || Promise.all(['standalone.js', 'plugins/html.js', 'plugins/postcss.js', 'plugins/babel.js', 'plugins/estree.js'].map((f) => loadScript(P + f)));
      await prettierReady;
    } catch { prettierReady = null; return toast('Could not load the formatter. Check your connection.'); }
    try {
      const parser = { html: 'html', css: 'css', js: 'babel' }[activeTab];
      const out = await prettier.format(eds[activeTab].getValue(), { parser, plugins: Object.values(prettierPlugins), printWidth: 90 });
      eds[activeTab].setValue(out.replace(/\n$/, ''));
      toast(activeTab.toUpperCase() + ' formatted');
    } catch (err) {
      toast('Fix the syntax error first: ' + String(err.message || err).split('\n')[0].slice(0, 80));
    }
  }

  /* ───────── remove extra spaces from the open tab ───────── */
  function cleanTab(k) {
    k = k || activeTab;
    const before = eds[k].getValue(), after = window.Saral.cleanSpaces(before, { code: k });
    if (after === before) { toast('No extra spaces in the ' + k.toUpperCase() + ' tab'); return; }
    applyCode({ ...getCode(), [k]: after }, 'clean spaces', 'Removed ' + (before.length - after.length) + ' extra spaces from ' + k.toUpperCase());
  }
  $('#refresh').addEventListener('click', () => { run(); toast('Preview refreshed'); });

  /* ───────── layout: split, mobile view, theme ───────── */
  const work = $('#work');
  const applyLayout = () => {
    document.body.dataset.layout = view.layout;
    document.documentElement.style.setProperty('--split', view.split + '%');
    document.documentElement.style.setProperty('--con', view.con + 'px');
    $('#gutter').setAttribute('aria-orientation', view.layout === 'stack' ? 'horizontal' : 'vertical');
    const lb = $('#layout-btn');
    lb.innerHTML = view.layout === 'stack' ? '⇆<span class="lbl"> Side</span>' : '⇅<span class="lbl"> Below</span>';
    lb.title = view.layout === 'stack' ? 'Put the output next to the code' : 'Put the output below the code';
  };
  applyLayout();
  $('#layout-btn').addEventListener('click', () => {
    view.layout = view.layout === 'stack' ? 'side' : 'stack';
    saveView(); applyLayout(); eds[activeTab].refresh(); layoutFrame();
  });
  $('#gutter').addEventListener('pointerdown', (e) => {
    e.preventDefault();
    document.body.classList.add('dragging');
    const stack = view.layout === 'stack';
    const move = (ev) => {
      const r = work.getBoundingClientRect();
      const pct = stack ? ((ev.clientY - r.top) / r.height) * 100 : ((ev.clientX - r.left) / r.width) * 100;
      view.split = Math.round(Math.min(85, Math.max(15, pct)) * 10) / 10;
      document.documentElement.style.setProperty('--split', view.split + '%');
    };
    const up = () => {
      document.body.classList.remove('dragging');
      removeEventListener('pointermove', move); removeEventListener('pointerup', up);
      saveView(); eds[activeTab].refresh();
    };
    addEventListener('pointermove', move); addEventListener('pointerup', up);
  });
  $('#con-grip').addEventListener('pointerdown', (e) => {
    e.preventDefault();
    const con = $('#console');
    if (con.classList.contains('closed')) $('#con-toggle').click();
    document.body.classList.add('dragging', 'dragging-y');
    const y0 = e.clientY, h0 = view.con;
    const move = (ev) => {
      view.con = Math.round(Math.min(outPane.clientHeight - 120, Math.max(60, h0 - (ev.clientY - y0))));
      document.documentElement.style.setProperty('--con', view.con + 'px');
    };
    const up = () => {
      document.body.classList.remove('dragging', 'dragging-y');
      removeEventListener('pointermove', move); removeEventListener('pointerup', up);
      saveView();
    };
    addEventListener('pointermove', move); addEventListener('pointerup', up);
  });

  const setView = (v) => { document.body.dataset.view = v; if (v === 'code') eds[activeTab].refresh(); };
  $('#to-out').addEventListener('click', () => setView('out'));
  $('#to-code').addEventListener('click', () => setView('code'));

  const setTheme = (t) => { document.documentElement.dataset.theme = t; store.set('saral.theme', t); };
  setTheme(store.get('saral.theme', null) || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'));
  const toggleTheme = () => setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');

  addEventListener('keydown', (e) => {
    const mod = e.ctrlKey || e.metaKey;
    if (mod && e.key === 'Enter') { e.preventDefault(); run(); }
    else if (mod && !e.shiftKey && e.key.toLowerCase() === 's') { e.preventDefault(); saveSnap(); }
    else if (mod && e.shiftKey && e.key.toLowerCase() === 'f') { e.preventDefault(); format(); }
    else if (mod && !e.shiftKey && e.key.toLowerCase() === 'i') { e.preventDefault(); openAI(); }
    else if (e.key === 'Escape') closeMenu();
  });

  /* ───────── AI helper ───────── */
  // The AI helper stays hidden until AI_URL points at a chat-completions endpoint this site is allowed to call.
  const AI_URL = '';
  const AI_ON = !!AI_URL;
  $$('[data-act="ai"]').forEach((b) => { b.hidden = !AI_ON; });
  const AI_SYSTEM = 'You are the coding helper inside SaralPad, an online HTML, CSS and JavaScript editor used by beginners. ' +
    'When asked to build, change or fix something, reply with exactly three fenced code blocks in this order: ```html (page body content only: no <html>, <head>, <body>, <style> or <script> tags), ```css, ```js. ' +
    'Always return the complete code for all three blocks, never a partial diff. Use plain HTML, CSS and JavaScript only: no frameworks and no build tools. Make it look clean and work on phones. ' +
    'After the blocks write one short sentence saying what you made or fixed. ' +
    'When asked to explain, reply in plain text with short paragraphs and simple words, without rewriting the code. ' +
    'Write in the same language as the user request.';
  const aiPrompt = $('#ai-prompt'), aiStatusEl = $('#ai-status'), aiAnswer = $('#ai-answer');
  let aiBusy = false;

  function aiStatus(msg, kind) { aiStatusEl.textContent = msg; aiStatusEl.className = 'status' + (kind ? ' ' + kind : ''); }
  function openAI() {
    if (!AI_ON) return;
    if (!aiBusy) aiStatus(errList.length ? 'Your code has ' + errList.length + ' console error(s). "Fix my errors" will send them to AI.' : '');
    $('#dlg-ai').showModal(); aiPrompt.focus();
  }
  async function askAI(text) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 90000);
    try {
      const res = await fetch(AI_URL, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctrl.signal,
        body: JSON.stringify({ model: 'openai', messages: [{ role: 'system', content: AI_SYSTEM }, { role: 'user', content: text }] }),
      });
      if (!res.ok) throw new Error(res.status === 429 ? 'busy' : 'http');
      const data = await res.json();
      const out = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
      if (!out) throw new Error('empty');
      return String(out);
    } finally { clearTimeout(timer); }
  }
  function parseBlocks(text) {
    const out = {}, re = /```([\w-]*)[^\n]*\n([\s\S]*?)```/g;
    let m;
    while ((m = re.exec(text))) {
      const lang = m[1].toLowerCase(), k = lang === 'javascript' ? 'js' : lang;
      if (KEYS.includes(k) && out[k] == null) out[k] = m[2].replace(/\s+$/, '');
    }
    return out;
  }
  async function runAI(mode) {
    if (aiBusy) return;
    const want = aiPrompt.value.trim(), code = getCode(), keep = $('#ai-keep').checked;
    const hasCode = !!(code.html + code.css + code.js).trim();
    if (mode === 'build' && !want) { aiStatus('First write what you want to build.', 'bad'); aiPrompt.focus(); return; }
    if (mode !== 'build' && !hasCode) { aiStatus('There is no code in the editor yet.', 'bad'); return; }
    const mine = '```html\n' + code.html + '\n```\n```css\n' + code.css + '\n```\n```js\n' + code.js + '\n```';
    const sendsCode = mode !== 'build' || (keep && hasCode);
    if (sendsCode && mine.length > 24000) { aiStatus('Your code is too long for the free AI service. Untick "Keep my current code" or shorten it.', 'bad'); return; }
    let ask;
    if (mode === 'build') ask = sendsCode ? 'Here is my current code:\n' + mine + '\n\nChange it like this: ' + want : 'Build this: ' + want;
    else if (mode === 'fix') ask = 'Here is my code:\n' + mine + '\n\n' +
      (errList.length ? 'The browser console shows these errors:\n' + errList.slice(0, 8).join('\n') : 'It is not working as expected.') +
      (want ? '\nMore detail from me: ' + want : '') + '\n\nFind and fix the problems. Return the full corrected code, then one sentence on what was wrong.';
    else ask = 'Here is my code:\n' + mine + '\n\n' + (want ? 'My question: ' + want : 'Explain what this code does, step by step, for a beginner.') + '\nDo not rewrite the code. Answer in plain text.';

    aiBusy = true;
    $$('[data-ai]').forEach((b) => { b.disabled = true; });
    aiAnswer.hidden = true;
    aiStatus('AI is working. This can take up to a minute…', 'busy');
    try {
      const text = await askAI(ask);
      if (mode === 'explain') { aiAnswer.textContent = text.trim(); aiAnswer.hidden = false; aiStatus(''); return; }
      const got = parseBlocks(text);
      if (!Object.keys(got).length) { aiAnswer.textContent = text.trim(); aiAnswer.hidden = false; aiStatus('AI replied without code. Its answer is below. Try asking again in more detail.', 'bad'); return; }
      const base = sendsCode ? code : { html: '', css: '', js: '' };
      const note = text.slice(text.lastIndexOf('```') + 3).trim().split('\n')[0].slice(0, 140);
      aiStatus('');
      $('#dlg-ai').close();
      applyCode({ html: got.html != null ? got.html : base.html, css: got.css != null ? got.css : base.css, js: got.js != null ? got.js : base.js }, 'AI', note || 'AI code added to the editor');
      showTab('html'); setView('out');
    } catch (err) {
      aiStatus(err.name === 'AbortError' ? 'AI took too long. Please try again.'
        : err.message === 'busy' ? 'The free AI service is busy right now. Wait a few seconds and try again.'
        : err.message === 'empty' ? 'AI sent back an empty answer. Please try again.'
        : 'Could not reach the AI service. Check your internet connection and try again.', 'bad');
    } finally {
      aiBusy = false;
      $$('[data-ai]').forEach((b) => { b.disabled = false; });
    }
  }
  $$('[data-ai]').forEach((b) => b.addEventListener('click', () => runAI(b.dataset.ai)));
  $$('#ai-chips button').forEach((b) => b.addEventListener('click', () => { aiPrompt.value = b.textContent; $('#ai-keep').checked = false; aiPrompt.focus(); }));
  aiPrompt.addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); runAI('build'); } });

  /* ───────── Data → Code ───────── */
  const SAMPLE_DATA = 'name,city,subject,score\nAarav,Ahmedabad,Maths,82\nDiya,Surat,Science,91\nKabir,Pune,English,67\nMeera,Jaipur,Maths,74\nRohan,Indore,Science,88\nSara,Bhopal,English,95';
  const dataIn = $('#data-in'), dataInfo = $('#data-info');
  let parsed = null;

  function parseCSV(text) {
    const first = text.split(/\r?\n/)[0];
    const delim = ['\t', ';', '|'].reduce((best, d) => (first.split(d).length > first.split(best).length ? d : best), ',');
    const rows = [];
    let row = [], cell = '', quoted = false;
    const endRow = () => { row.push(cell); cell = ''; if (row.some((c) => c.trim() !== '')) rows.push(row); row = []; };
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (quoted) {
        if (ch !== '"') cell += ch;
        else if (text[i + 1] === '"') { cell += '"'; i++; }
        else quoted = false;
      } else if (ch === '"' && cell === '') quoted = true;
      else if (ch === delim) { row.push(cell); cell = ''; }
      else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; endRow(); }
      else cell += ch;
    }
    endRow();
    if (rows.length < 2) throw new Error('Paste at least a heading line and one line of data.');
    const cols = rows[0].map((h, i) => h.trim() || 'column' + (i + 1));
    return rows.slice(1).map((r) => Object.fromEntries(cols.map((c, i) => {
      const v = (r[i] == null ? '' : r[i]).trim();
      return [c, /^-?(0|[1-9]\d{0,14})(\.\d+)?$/.test(v) ? Number(v) : v];
    })));
  }
  function parseData(raw) {
    const text = raw.trim();
    if (!text) throw new Error('');
    let rows;
    if (/^[[{]/.test(text)) {
      let json;
      try { json = JSON.parse(text); } catch (e) { throw new Error('This looks like JSON but it has a mistake: ' + e.message); }
      if (!Array.isArray(json)) json = Object.values(json).find((v) => Array.isArray(v) && v.length) || [json];
      rows = json.map((v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : { value: v }));
    } else rows = parseCSV(text);
    if (!rows.length) throw new Error('No rows found in this data.');
    const total = rows.length;
    rows = rows.slice(0, 1000);
    const cols = [];
    rows.forEach((r) => Object.keys(r).forEach((k) => { if (!cols.includes(k)) cols.push(k); }));
    rows = rows.map((r) => Object.fromEntries(cols.map((c) => {
      const v = r[c];
      return [c, v == null ? '' : typeof v === 'object' ? JSON.stringify(v) : v];
    })));
    const numCol = cols.find((c) => rows.some((r) => typeof r[c] === 'number') && rows.every((r) => typeof r[c] === 'number' || r[c] === ''));
    return { rows, cols, total, numCol, labelCol: cols.find((c) => c !== numCol) || cols[0] };
  }
  function readData() {
    const chart = $('#data-kind input[value="chart"]');
    try {
      parsed = parseData(dataIn.value);
      dataInfo.className = 'status';
      dataInfo.textContent = 'Found ' + parsed.total + ' row' + (parsed.total === 1 ? '' : 's') + ' and ' + parsed.cols.length + ' column' + (parsed.cols.length === 1 ? '' : 's') + ': ' +
        parsed.cols.slice(0, 8).join(', ') + (parsed.cols.length > 8 ? '…' : '') + (parsed.total > 1000 ? '. Only the first 1000 rows will be used.' : '');
      chart.disabled = !parsed.numCol;
    } catch (e) {
      parsed = null;
      dataInfo.className = 'status' + (e.message ? ' bad' : '');
      dataInfo.textContent = e.message;
      chart.disabled = false;
    }
    if (chart.disabled && chart.checked) $('#data-kind input[value="table"]').checked = true;
  }

  const GEN_BASE_CSS = 'body {\n  font-family: system-ui, sans-serif;\n  margin: 0;\n  padding: 24px;\n  background: #f5f7fb;\n  color: #1a1f36;\n}\n\nh1 { margin: 0 0 16px; }\n';
  const GENERATORS = {
    table: (d, data) => ({
      html: '<h1>My data</h1>\n<input id="search" type="search" placeholder="Search…">\n<p id="count"></p>\n<div class="wrap">\n  <table>\n    <thead id="head"></thead>\n    <tbody id="body"></tbody>\n  </table>\n</div>',
      css: GEN_BASE_CSS + '\n#search {\n  width: 100%;\n  max-width: 320px;\n  padding: 10px 12px;\n  border: 1px solid #cdd3e1;\n  border-radius: 8px;\n  font: inherit;\n}\n\n#count { color: #68708a; font-size: 14px; }\n\n.wrap { overflow-x: auto; background: white; border-radius: 12px; box-shadow: 0 2px 12px rgba(20, 30, 70, 0.08); }\n\ntable { border-collapse: collapse; width: 100%; }\n\nth, td { padding: 10px 14px; text-align: left; border-bottom: 1px solid #e6e9f2; white-space: nowrap; }\n\nth { background: #eef1fb; cursor: pointer; user-select: none; }\n\ntbody tr:hover { background: #f7f9ff; }',
      js: '// Your data. Edit it here and the page updates.\nconst data = ' + data + ';\n\nconst columns = ' + JSON.stringify(d.cols) + ';\nconst search = document.getElementById("search");\nconst head = document.getElementById("head");\nconst body = document.getElementById("body");\nconst count = document.getElementById("count");\nlet sortBy = null;\nlet ascending = true;\n\nfunction render() {\n  // 1. Keep only rows that match the search box\n  const q = search.value.toLowerCase();\n  const rows = data.filter((row) =>\n    columns.some((c) => String(row[c]).toLowerCase().includes(q))\n  );\n\n  // 2. Sort by the column that was clicked\n  if (sortBy) {\n    rows.sort((a, b) => {\n      const x = a[sortBy], y = b[sortBy];\n      const diff = typeof x === "number" && typeof y === "number"\n        ? x - y\n        : String(x).localeCompare(String(y));\n      return ascending ? diff : -diff;\n    });\n  }\n\n  // 3. Draw the heading row\n  head.innerHTML = "";\n  const headRow = document.createElement("tr");\n  for (const c of columns) {\n    const th = document.createElement("th");\n    th.textContent = c + (sortBy === c ? (ascending ? " ▲" : " ▼") : "");\n    th.onclick = () => {\n      ascending = sortBy === c ? !ascending : true;\n      sortBy = c;\n      render();\n    };\n    headRow.append(th);\n  }\n  head.append(headRow);\n\n  // 4. Draw the data rows\n  body.innerHTML = "";\n  for (const row of rows) {\n    const tr = document.createElement("tr");\n    for (const c of columns) {\n      const td = document.createElement("td");\n      td.textContent = row[c];\n      tr.append(td);\n    }\n    body.append(tr);\n  }\n  count.textContent = rows.length + " of " + data.length + " rows";\n}\n\nsearch.addEventListener("input", render);\nrender();',
    }),
    cards: (d, data) => ({
      html: '<h1>My data</h1>\n<div id="grid" class="grid"></div>',
      css: GEN_BASE_CSS + '\n.grid {\n  display: grid;\n  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));\n  gap: 16px;\n}\n\n.card {\n  background: white;\n  border-radius: 14px;\n  padding: 16px;\n  box-shadow: 0 2px 12px rgba(20, 30, 70, 0.08);\n}\n\n.card h2 { margin: 0 0 8px; font-size: 18px; }\n\n.card p { margin: 4px 0; font-size: 14px; }\n\n.card span { color: #68708a; }',
      js: '// Your data. Edit it here and the page updates.\nconst data = ' + data + ';\n\nconst columns = ' + JSON.stringify(d.cols) + ';\nconst grid = document.getElementById("grid");\n\nfor (const row of data) {\n  const card = document.createElement("article");\n  card.className = "card";\n\n  // The first column becomes the card title\n  const title = document.createElement("h2");\n  title.textContent = row[columns[0]];\n  card.append(title);\n\n  // Every other column becomes a "label: value" line\n  for (const c of columns.slice(1)) {\n    const line = document.createElement("p");\n    const label = document.createElement("span");\n    label.textContent = c + ": ";\n    line.append(label, String(row[c]));\n    card.append(line);\n  }\n\n  grid.append(card);\n}',
    }),
    list: (d, data) => ({
      html: '<h1>My data</h1>\n<ul id="list"></ul>',
      css: GEN_BASE_CSS + '\nul { list-style: none; padding: 0; margin: 0; max-width: 640px; background: white; border-radius: 12px; box-shadow: 0 2px 12px rgba(20, 30, 70, 0.08); }\n\nli { padding: 12px 16px; border-bottom: 1px solid #e6e9f2; }\n\nli:last-child { border-bottom: 0; }\n\nli span { color: #68708a; }',
      js: '// Your data. Edit it here and the page updates.\nconst data = ' + data + ';\n\nconst columns = ' + JSON.stringify(d.cols) + ';\nconst list = document.getElementById("list");\n\nfor (const row of data) {\n  const item = document.createElement("li");\n\n  // First column in bold, the rest after it\n  const main = document.createElement("strong");\n  main.textContent = row[columns[0]];\n  const rest = document.createElement("span");\n  const others = columns.slice(1).map((c) => row[c]).filter((v) => v !== "");\n  rest.textContent = others.length ? " — " + others.join(", ") : "";\n\n  item.append(main, rest);\n  list.append(item);\n}',
    }),
    chart: (d, data) => ({
      html: '<h1>' + d.numCol.replace(/[<&]/g, '') + ' by ' + d.labelCol.replace(/[<&]/g, '') + '</h1>\n<div id="chart" class="chart"></div>',
      css: GEN_BASE_CSS + '\n.chart { max-width: 720px; background: white; padding: 20px; border-radius: 14px; box-shadow: 0 2px 12px rgba(20, 30, 70, 0.08); }\n\n.row { display: grid; grid-template-columns: 110px 1fr 56px; align-items: center; gap: 12px; margin: 10px 0; font-size: 14px; }\n\n.label { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n\n.track { background: #eef1fb; border-radius: 6px; height: 20px; }\n\n.bar { height: 100%; border-radius: 6px; background: #4f6df5; transition: width 0.6s; }\n\n.value { text-align: right; font-variant-numeric: tabular-nums; }',
      js: '// Your data. Edit it here and the page updates.\nconst data = ' + data + ';\n\n// Which column names the bars, and which column sets their length\nconst labelColumn = ' + JSON.stringify(d.labelCol) + ';\nconst valueColumn = ' + JSON.stringify(d.numCol) + ';\n\nconst chart = document.getElementById("chart");\nconst biggest = Math.max(...data.map((row) => Number(row[valueColumn]) || 0)) || 1;\n\nfor (const row of data) {\n  const value = Number(row[valueColumn]) || 0;\n\n  const line = document.createElement("div");\n  line.className = "row";\n\n  const label = document.createElement("span");\n  label.className = "label";\n  label.textContent = row[labelColumn];\n\n  const track = document.createElement("div");\n  track.className = "track";\n  const bar = document.createElement("div");\n  bar.className = "bar";\n  bar.style.width = (Math.max(value, 0) / biggest) * 100 + "%";\n  track.append(bar);\n\n  const number = document.createElement("span");\n  number.className = "value";\n  number.textContent = value;\n\n  line.append(label, track, number);\n  chart.append(line);\n}',
    }),
  };

  let dataTimer;
  dataIn.addEventListener('input', () => { clearTimeout(dataTimer); dataTimer = setTimeout(readData, 250); });
  $('#data-sample').addEventListener('click', () => { dataIn.value = SAMPLE_DATA; readData(); });
  $('#data-file').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2e6) { dataInfo.className = 'status bad'; dataInfo.textContent = 'That file is over 2 MB. Use a smaller one.'; return; }
    file.text().then((t) => { dataIn.value = t; readData(); });
    e.target.value = '';
  });
  $('#data-go').addEventListener('click', () => {
    readData();
    if (!parsed) { if (!dataInfo.textContent) { dataInfo.className = 'status bad'; dataInfo.textContent = 'Paste some data first, or press "Use sample data".'; } dataIn.focus(); return; }
    const kind = $('#data-kind input:checked').value;
    window.Saral.track('data_to_code', { name: kind });
    const code = GENERATORS[kind](parsed, JSON.stringify(parsed.rows, null, 2));
    $('#dlg-data').close();
    applyCode(code, 'Data → Code', 'Page created from ' + parsed.rows.length + ' rows. The data is in the JS tab.');
    showTab('js'); setView('out');
  });
  const openData = () => { $('#dlg-data').showModal(); dataIn.focus(); };

  /* ───────── header menu, text size, start over ───────── */
  const menu = $('#menu'), more = $('#more');
  function closeMenu() { menu.hidden = true; more.setAttribute('aria-expanded', 'false'); }
  more.addEventListener('click', (e) => {
    e.stopPropagation();
    menu.hidden = !menu.hidden;
    more.setAttribute('aria-expanded', String(!menu.hidden));
  });

  const paintHints = () => { const b = $('[data-act="hints"] span'); if (b) b.textContent = window.Saral.hintsOn() ? 'On' : 'Off'; };
  paintHints();

  function setFont(step) {
    const size = Math.min(22, Math.max(11, store.get('saral.font', 14) + step));
    store.set('saral.font', size);
    document.documentElement.style.setProperty('--ed-size', size + 'px');
    KEYS.forEach((k) => eds[k].refresh());
  }
  setFont(0);

  const ACTIONS = {
    run: () => { run(); setView('out'); },
    ai: openAI,
    aifix: () => { openAI(); runAI('fix'); },
    data: openData,
    templates: () => $('#dlg-templates').showModal(),
    share, format, download,
    snaps: openSnaps,
    theme: toggleTheme,
    shortcuts: () => $('#dlg-keys').showModal(),
    reset: () => { applyCode(TEMPLATES[0], 'start over', 'Started over with the starter code'); showTab('html'); },
    blank: () => { applyCode(TEMPLATES[TEMPLATES.length - 1], 'clear', 'All three tabs cleared'); showTab('html'); },
    clean: () => cleanTab(),
    hints: () => { const on = !window.Saral.hintsOn(); store.set('saral.hints', on); paintHints(); toast('Suggestions while typing ' + (on ? 'on' : 'off')); },
    search: () => window.Saral.search.open(),
    'font-': () => setFont(-1),
    'font+': () => setFont(1),
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]');
    if (b && ACTIONS[b.dataset.act]) {
      if (!b.closest('.menu-row')) closeMenu();
      ACTIONS[b.dataset.act]();
    } else if (!menu.hidden && !menu.contains(e.target)) closeMenu();
  });

  /* ───────── start ───────── */
  if (new URLSearchParams(location.search).has('adpreview')) document.body.classList.add('adpreview');
  $('#year').textContent = new Date().getFullYear();

  let startedFrom = '';
  const started = (async () => {
    const liveId = new URLSearchParams(location.search).get('s');
    let shared = null;
    try { shared = !liveId ? await decodeShare(location.hash) : null; } catch { toast('That share link is broken or cut short.'); }
    const fromHistory = !liveId && /^#h=(.+)$/.exec(location.hash);
    const item = fromHistory && window.Saral && window.Saral.history.get(fromHistory[1]);
    if (liveId) {
      if (store.get('saral.code', null)) snapshot('before opening a live share');
      startedFrom = 'live';
    } else if (item && item.code && typeof item.code === 'object') {
      if (store.get('saral.code', null)) snapshot('before opening saved code');
      setCode(item.code);
      history.replaceState(null, '', location.pathname);
      startedFrom = 'history';
    } else if (shared) {
      if (store.get('saral.code', null)) snapshot('before opening a shared link');
      setCode(shared);
      startedFrom = 'shared';
      if (location.hash.length > 200) history.replaceState(null, '', location.pathname + location.search);
      toast('Opened shared code');
    } else {
      setCode(store.get('saral.code', null) || TEMPLATES[0]);
    }
    layoutFrame();
  })();

  /* ───────── for projects.js and insights.js ───────── */
  window.Saral.editor = {
    KEYS, TEMPLATES, eds, actions: ACTIONS, getCode, setCode, applyCode, snapshot, toast, showTab, run, save, buildDoc, cleanTab, staticShareUrl,
    active: () => activeTab, errors: () => errList.slice(), unused: () => unused,
    onSave: (fn) => saveHooks.push(fn), onRun: (fn) => runHooks.push(fn),
    started: started.then(() => startedFrom), setSaved: (t) => { savedEl.textContent = t; },
  };
})();
