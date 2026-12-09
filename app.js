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
  }

  const getCode = () => ({ html: eds.html.getValue(), css: eds.css.getValue(), js: eds.js.getValue() });
  let loading = false;
  function setCode(code) {
    loading = true;
    for (const k of KEYS) eds[k].setValue(code[k] || '');
    loading = false;
    save(); run();
  }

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
  function save() {
    savedEl.textContent = store.set('saral.code', getCode()) ? 'Saved in this browser' : 'Could not save (storage is off)';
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
    'addEventListener("message",function(e){if(e.source!==parent||!e.data||typeof e.data.__saralEval!=="string")return;' +
    'try{send("result",fmt((0,eval)(e.data.__saralEval)))}catch(err){send("error",String(err))}});' +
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

  const stage = $('#stage');
  let frame = null, frameWidth = '';
  function run() {
    clearTimeout(runTimer);
    clearLogs();
    const next = document.createElement('iframe'); // a fresh frame each run stops old timers and loops
    next.title = 'Preview';
    next.setAttribute('sandbox', 'allow-scripts allow-modals allow-forms allow-popups');
    next.srcdoc = buildDoc(true);
    if (frameWidth) next.style.width = frameWidth + 'px';
    if (frame) frame.replaceWith(next); else stage.append(next);
    frame = next;
  }

  $$('.seg button').forEach((b) => b.addEventListener('click', () => {
    $$('.seg button').forEach((x) => x.classList.toggle('is-on', x === b));
    frameWidth = b.dataset.w;
    stage.classList.toggle('framed', !!frameWidth);
    if (frame) frame.style.width = frameWidth ? frameWidth + 'px' : '';
    showSize();
  }));
  const sizeEl = $('#size');
  function showSize() { if (frame) sizeEl.textContent = frame.clientWidth + ' × ' + frame.clientHeight; }
  if (window.ResizeObserver) new ResizeObserver(showSize).observe(stage);

  /* ───────── console ───────── */
  const logs = $('#logs'), conCount = $('#con-count');
  let errCount = 0;
  function clearLogs() { logs.textContent = ''; errCount = 0; conCount.hidden = true; }
  function addLog(type, text) {
    if (type === 'clear') return clearLogs();
    if (logs.childElementCount > 500) logs.firstChild.remove();
    const row = document.createElement('div');
    row.className = 'log ' + type;
    row.textContent = text;
    logs.append(row);
    logs.scrollTop = logs.scrollHeight;
    if (type === 'error') { conCount.textContent = ++errCount; conCount.hidden = false; }
  }
  addEventListener('message', (e) => {
    if (!frame || e.source !== frame.contentWindow || !e.data || e.data.__saral !== 1) return;
    addLog(String(e.data.type), String(e.data.text));
  });
  $('#con-clear').addEventListener('click', clearLogs);
  $('#con-toggle').addEventListener('click', (e) => {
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
  function toast(msg) {
    toastEl.textContent = msg; toastEl.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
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
  $('#snaps').addEventListener('click', () => { renderSnaps(); $('#dlg-snaps').showModal(); });
  $('#snap-now').addEventListener('click', () => { saveSnap(); renderSnaps(); });

  /* ───────── templates ───────── */
  const tplList = $('#tpl-list');
  TEMPLATES.forEach((t) => {
    const b = document.createElement('button'); b.className = 'card'; b.type = 'button';
    const n = document.createElement('strong'); n.textContent = t.name;
    const d = document.createElement('span'); d.textContent = t.note;
    b.append(n, d);
    b.onclick = () => { snapshot('before template'); setCode(t); showTab(t.html ? 'html' : 'css'); $('#dlg-templates').close(); };
    tplList.append(b);
  });
  $('#templates').addEventListener('click', () => $('#dlg-templates').showModal());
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
  $('#share').addEventListener('click', async () => {
    const url = location.origin + location.pathname + '#' + await encodeShare(getCode());
    history.replaceState(null, '', url);
    try { await navigator.clipboard.writeText(url); toast('Share link copied'); }
    catch { window.prompt('Copy this link:', url); }
  });

  /* ───────── download / open / format ───────── */
  $('#download').addEventListener('click', () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([buildDoc(false)], { type: 'text/html' }));
    a.download = 'saralpad.html';
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  });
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
  $('#format').addEventListener('click', format);

  /* ───────── layout: split, mobile view, theme ───────── */
  const work = $('#work');
  $('#gutter').addEventListener('pointerdown', (e) => {
    e.preventDefault();
    document.body.classList.add('dragging');
    const move = (ev) => {
      const r = work.getBoundingClientRect();
      const pct = Math.min(80, Math.max(20, ((ev.clientX - r.left) / r.width) * 100));
      document.documentElement.style.setProperty('--split', pct + '%');
    };
    const up = () => {
      document.body.classList.remove('dragging');
      removeEventListener('pointermove', move); removeEventListener('pointerup', up);
      eds[activeTab].refresh();
    };
    addEventListener('pointermove', move); addEventListener('pointerup', up);
  });

  const setView = (v) => { document.body.dataset.view = v; if (v === 'code') eds[activeTab].refresh(); };
  $('#to-out').addEventListener('click', () => setView('out'));
  $('#to-code').addEventListener('click', () => setView('code'));
  $('#run').addEventListener('click', () => { run(); setView('out'); });

  const setTheme = (t) => { document.documentElement.dataset.theme = t; store.set('saral.theme', t); };
  setTheme(store.get('saral.theme', null) || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'));
  $('#theme').addEventListener('click', () => setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'));

  addEventListener('keydown', (e) => {
    const mod = e.ctrlKey || e.metaKey;
    if (mod && e.key === 'Enter') { e.preventDefault(); run(); }
    else if (mod && !e.shiftKey && e.key.toLowerCase() === 's') { e.preventDefault(); saveSnap(); }
    else if (mod && e.shiftKey && e.key.toLowerCase() === 'f') { e.preventDefault(); format(); }
  });

  /* ───────── start ───────── */
  if (new URLSearchParams(location.search).has('adpreview')) document.body.classList.add('adpreview');
  $('#year').textContent = new Date().getFullYear();

  (async () => {
    let shared = null;
    try { shared = await decodeShare(location.hash); } catch { toast('That share link is broken or cut short.'); }
    if (shared) {
      if (store.get('saral.code', null)) snapshot('before opening a shared link');
      setCode(shared);
      toast('Opened shared code');
    } else {
      setCode(store.get('saral.code', null) || TEMPLATES[0]);
    }
    showSize();
  })();
})();
