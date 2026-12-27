/* Projects for the web editor: several named projects, each with its own HTML, CSS and JS.
   Download a project as a .zip with a folder structure, keep it in sync with a folder on the
   computer, open a folder, files or a .zip, and sync projects to the account when signed in. */
(function () {
  'use strict';
  const S = window.Saral, E = S.editor, { $, store, toast } = S;
  const PKEY = 'saral.projects', CKEY = 'saral.project', DKEY = 'saral.projects.del';
  const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const list = () => store.get(PKEY, []);
  const get = (id) => list().find((p) => p.id === id);
  let current = store.get(CKEY, null);
  const listEl = $('#proj-list'), nameEl = $('#proj-name'), note = $('#proj-note'), folderNote = $('#proj-folder');

  function write(items) {
    items.sort((a, b) => b.at - a.at);
    if (!store.set(PKEY, items)) toast('Browser storage is full. Delete old projects or snapshots.');
  }
  function upsert(p, quiet) {
    const items = list().filter((x) => x.id !== p.id);
    items.push(p);
    write(items);
    if (!quiet) pushSoon(p.id);
  }
  const sizeOf = (p) => new Blob([p.html, p.css, p.js]).size;
  const kb = (n) => (n < 1024 ? n + ' bytes' : (n / 1024).toFixed(1) + ' KB');
  const ago = (t) => {
    const m = Math.round((Date.now() - t) / 60000);
    if (m < 1) return 'just now';
    if (m < 60) return m + ' min ago';
    if (m < 1440) return Math.round(m / 60) + ' h ago';
    return new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
  };
  const slug = (name) => (name || 'project').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'project';
  const esc = (t) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  /* ── the files of a project: index.html, css/style.css, js/script.js ── */
  function filesOf(p) {
    const link = p.css.trim() ? '<link rel="stylesheet" href="css/style.css">' : '';
    const script = p.js.trim() ? '<script src="js/script.js"></script>' : '';
    let html;
    if (/<html[\s>]/i.test(p.html)) {
      html = p.html;
      if (link) html = /<\/head>/i.test(html) ? html.replace(/<\/head>/i, () => link + '\n</head>') : link + '\n' + html;
      if (script) html = /<\/body>/i.test(html) ? html.replace(/<\/body>/i, () => script + '\n</body>') : html + '\n' + script;
    } else {
      html = '<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>' +
        esc(p.name) + '</title>\n' + (link ? link + '\n' : '') + '</head>\n<body>\n' + p.html.replace(/\s+$/, '') + '\n' + (script ? script + '\n' : '') + '</body>\n</html>\n';
    }
    const files = [{ name: 'index.html', text: html }];
    if (link) files.push({ name: 'css/style.css', text: p.css.replace(/\s*$/, '\n') });
    if (script) files.push({ name: 'js/script.js', text: p.js.replace(/\s*$/, '\n') });
    return files;
  }
  function downloadZip(p) {
    p = p || get(current);
    const folder = slug(p.name);
    S.downloadBlob(S.zip(filesOf(p).map((f) => ({ name: folder + '/' + f.name, text: f.text }))), folder + '.zip');
    toast('Downloaded ' + folder + '.zip');
  }

  /* ── open files: { 'path/name.ext': text } → { html, css, js } ── */
  const norm = (path) => {
    const out = [];
    path.split('/').forEach((x) => { if (x === '..') out.pop(); else if (x && x !== '.') out.push(x); });
    return out.join('/');
  };
  function dedent(text) {
    const lines = text.replace(/^\s*\n|\s+$/g, '').split('\n');
    const pad = Math.min(...lines.filter((l) => l.trim()).map((l) => /^[ \t]*/.exec(l)[0].length));
    return lines.map((l) => l.slice(Math.min(pad, /^[ \t]*/.exec(l)[0].length))).join('\n');
  }
  function fromFiles(files) {
    const paths = Object.keys(files);
    const htmls = paths.filter((f) => /\.html?$/i.test(f)).sort((a, b) => a.split('/').length - b.split('/').length);
    const entry = htmls.find((f) => /(^|\/)index\.html?$/i.test(f)) || htmls[0];
    let html = entry ? files[entry] : '', css = '', js = '';
    const base = entry && entry.includes('/') ? entry.slice(0, entry.lastIndexOf('/') + 1) : '';
    const used = new Set();
    const local = (href) => !/^([a-z]+:|\/\/|#|data:)/i.test(href) && files[norm(base + href.split(/[?#]/)[0])] != null;
    html = html.replace(/<link\b[^>]*\brel=["']?stylesheet["']?[^>]*>/gi, (tag) => {
      const m = /\bhref=["']?([^"'\s>]+)/i.exec(tag);
      if (!m || !local(m[1])) return tag;
      const f = norm(base + m[1].split(/[?#]/)[0]); used.add(f);
      css += (css ? '\n\n' : '') + files[f].trim();
      return '';
    }).replace(/<script\b[^>]*\bsrc=["']?([^"'\s>]+)[^>]*>\s*<\/script>/gi, (tag, src) => {
      if (!local(src)) return tag;
      const f = norm(base + src.split(/[?#]/)[0]); used.add(f);
      js += (js ? '\n\n' : '') + files[f].trim();
      return '';
    });
    // no html file, or css/js files the html does not link: add them so nothing is lost
    paths.filter((f) => !used.has(f)).forEach((f) => {
      if (/\.css$/i.test(f) && (!entry || !css)) css += (css ? '\n\n' : '') + files[f].trim();
      if (/\.m?js$/i.test(f) && (!entry || !js)) js += (js ? '\n\n' : '') + files[f].trim();
    });
    // a plain page shell (charset, viewport, title) is not needed in the editor: keep just the body
    const head = /<head[^>]*>([\s\S]*?)<\/head>/i.exec(html), body = /<body[^>]*>([\s\S]*?)<\/body>/i.exec(html);
    if (body && (!head || !head[1].replace(/<meta\b[^>]*>|<title>[\s\S]*?<\/title>|\s+/gi, ''))) html = dedent(body[1]);
    return { html: html.trim(), css: css.trim(), js: js.trim() };
  }
  function importFiles(files, name) {
    if (!Object.keys(files).some((f) => /\.(html?|css|m?js)$/i.test(f))) { toast('No .html, .css or .js files found there'); return; }
    const code = fromFiles(files);
    E.snapshot('before opening ' + name);
    const p = { id: newId(), name: (name || 'Opened project').slice(0, 60), ...code, at: Date.now() };
    upsert(p);
    openProject(p.id, true);
    toast('Opened "' + p.name + '" as a new project');
    S.track('project_open', { name: 'import' });
  }
  async function readDir(dir, prefix, files, count) {
    for await (const [name, h] of dir.entries()) {
      if (count.n > 300) return;
      if (h.kind === 'directory') { if (!/^(\.|node_modules$|dist$|build$)/.test(name)) await readDir(h, prefix + name + '/', files, count); }
      else if (/\.(html?|css|m?js)$/i.test(name)) { const f = await h.getFile(); if (f.size < 2e6) { files[prefix + name] = await f.text(); count.n++; } }
    }
  }
  async function openFolder() {
    if (!window.showDirectoryPicker) { $('#proj-dir').click(); return; }
    try {
      const dir = await window.showDirectoryPicker({ id: 'saralpad-open', mode: 'read' });
      const files = {};
      await readDir(dir, '', files, { n: 0 });
      importFiles(files, dir.name);
    } catch (e) { if (e.name !== 'AbortError') toast('Could not read that folder'); }
  }
  async function readPicked(fileList, fromDir) {
    const files = {};
    let name = '';
    for (const f of fileList) {
      if (/\.zip$/i.test(f.name)) {
        try { (await S.unzip(await f.arrayBuffer())).forEach((x) => { files[x.name] = x.text; }); name = name || f.name.replace(/\.zip$/i, ''); }
        catch { toast('Could not open ' + f.name); return; }
      } else if (/\.(html?|css|m?js)$/i.test(f.name) && f.size < 2e6) {
        const path = fromDir && f.webkitRelativePath ? f.webkitRelativePath.split('/').slice(1).join('/') : f.name;
        files[path] = await f.text();
        if (fromDir && f.webkitRelativePath) name = name || f.webkitRelativePath.split('/')[0];
      }
    }
    // a zip usually holds one top folder: drop it so index.html sits at the root
    const tops = new Set(Object.keys(files).map((f) => f.split('/')[0]));
    if (tops.size === 1 && Object.keys(files).every((f) => f.includes('/'))) {
      const top = [...tops][0];
      Object.keys(files).forEach((f) => { files[f.slice(top.length + 1)] = files[f]; delete files[f]; });
      name = top.replace(/[-_]+/g, ' ');
    }
    importFiles(files, name || (fileList[0] && fileList[0].name.replace(/\.[^.]+$/, '')));
  }
  $('#proj-files').addEventListener('change', (e) => { readPicked([...e.target.files], false); e.target.value = ''; });
  $('#proj-dir').addEventListener('change', (e) => { readPicked([...e.target.files], true); e.target.value = ''; });
  $('#proj-open-folder').addEventListener('click', openFolder);

  /* ── keep a folder on the computer in sync (Chrome and Edge) ── */
  let folder = null, folderTimer; // { handle, id }
  async function putFile(dir, path, text) {
    const parts = path.split('/');
    for (const part of parts.slice(0, -1)) dir = await dir.getDirectoryHandle(part, { create: true });
    const fh = await dir.getFileHandle(parts[parts.length - 1], { create: true });
    const w = await fh.createWritable();
    await w.write(text);
    await w.close();
  }
  async function writeFolder() {
    const p = get(current);
    if (!folder || !p || folder.id !== p.id) return;
    try {
      for (const f of filesOf(p)) await putFile(folder.handle, f.name, f.text);
      E.setSaved('Saved · synced to folder “' + folder.handle.name + '”');
    } catch {
      toast('Could not write to the folder “' + folder.handle.name + '”. Syncing stopped.');
      folder = null; paintFolder();
    }
  }
  async function linkFolder() {
    if (!window.showDirectoryPicker) { toast('This browser cannot save into a folder. Use Chrome or Edge on a computer, or download a .zip.'); return; }
    let handle;
    try { handle = await window.showDirectoryPicker({ id: 'saralpad-save', mode: 'readwrite', startIn: 'documents' }); }
    catch (e) { if (e.name !== 'AbortError') toast('Could not open that folder'); return; }
    let hasIndex = false;
    for await (const [name] of handle.entries()) if (name.toLowerCase() === 'index.html') hasIndex = true;
    if (hasIndex && !confirm('The folder “' + handle.name + '” already has an index.html. SaralPad will replace index.html, css/style.css and js/script.js in it. Continue?')) return;
    folder = { handle, id: current };
    await writeFolder();
    paintFolder();
    if (folder) toast('Saved to “' + handle.name + '”. It updates while you type.');
    S.track('project_folder_sync');
  }
  function paintFolder() {
    const on = folder && folder.id === current;
    $('#proj-link').hidden = !!on;
    $('#proj-unlink').hidden = !on;
    folderNote.textContent = on ? 'Saving into the folder “' + folder.handle.name + '” while you type.' : '';
  }
  $('#proj-link').addEventListener('click', linkFolder);
  $('#proj-unlink').addEventListener('click', () => { folder = null; paintFolder(); E.setSaved('Saved in this browser'); });

  /* ── account sync ── */
  const pushTimers = {};
  function pushSoon(id) {
    if (!S.cloud || !S.user || !S.cloud.saveProject) return;
    clearTimeout(pushTimers[id]);
    pushTimers[id] = setTimeout(() => { const p = get(id); if (p) S.cloud.saveProject(p).catch(() => {}); }, 2500);
  }
  async function sync() {
    if (!S.cloud || !S.user || !S.cloud.loadProjects) return;
    const gone = store.get(DKEY, []);
    await Promise.all(gone.map((id) => S.cloud.deleteProject(id).catch(() => {})));
    store.set(DKEY, []);
    const remote = await S.cloud.loadProjects();
    const byId = new Map(remote.map((x) => [x.id, x]));
    const push = [];
    list().forEach((x) => { const r = byId.get(x.id); if (!r || r.at < x.at) { byId.set(x.id, x); push.push(x); } });
    const merged = [...byId.values()];
    write(merged);
    await Promise.all(push.map((x) => S.cloud.saveProject(x).catch(() => {})));
    const cur = get(current);
    const code = E.getCode();
    if (cur && (cur.html !== code.html || cur.css !== code.css || cur.js !== code.js)) E.setCode(cur); // a newer copy came from another device
    paint();
  }
  (S.syncers = S.syncers || []).push(sync);

  /* ── open, create, rename, copy, delete ── */
  function paintName() { const p = get(current); nameEl.textContent = p ? p.name : 'Project'; }
  function openProject(id, fresh) {
    const p = get(id);
    if (!p) return;
    current = id;
    store.set(CKEY, id);
    E.setCode(p);
    E.showTab('html');
    paintName(); paintFolder(); paint();
    if (!fresh) toast('Opened "' + p.name + '"');
  }
  function create(name, from) {
    const start = from === 'starter' ? E.TEMPLATES[0] : from === 'copy' ? E.getCode() : { html: '', css: '', js: '' };
    const p = { id: newId(), name: name.slice(0, 60), html: start.html, css: start.css, js: start.js, at: Date.now() };
    upsert(p);
    openProject(p.id, true);
    toast('Created "' + p.name + '"');
    S.track('project_new', { name: from });
  }
  function remove(id) {
    const p = get(id);
    if (!p || !confirm('Delete the project "' + p.name + '"? This cannot be undone.')) return;
    write(list().filter((x) => x.id !== id));
    if (S.cloud && S.user && S.cloud.deleteProject) S.cloud.deleteProject(id).catch(() => {});
    else if (S.cloudOn) store.set(DKEY, [...store.get(DKEY, []), id].slice(-200));
    if (folder && folder.id === id) folder = null;
    if (id === current) {
      const next = list()[0];
      if (next) openProject(next.id, true);
      else create('My project', 'blank');
    }
    paint();
    toast('Deleted "' + p.name + '"');
  }
  function paint() {
    listEl.textContent = '';
    list().forEach((p) => {
      const row = document.createElement('div');
      row.className = 'snap' + (p.id === current ? ' is-current' : '');
      const info = document.createElement('div');
      const t = document.createElement('strong');
      t.textContent = p.name + (p.id === current ? ' · open now' : '');
      const m = document.createElement('small');
      m.textContent = 'Changed ' + ago(p.at) + ' · ' + kb(sizeOf(p)) + ' · ' + filesOf(p).map((f) => f.name).join(', ');
      info.append(t, m);
      const btn = (text, fn, cls, label) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn small ' + (cls || ''); b.textContent = text; if (label) b.setAttribute('aria-label', label); b.onclick = fn; return b; };
      row.append(info,
        p.id === current ? '' : btn('Open', () => { openProject(p.id); $('#dlg-projects').close(); }, 'primary'),
        btn('Rename', () => {
          const n = prompt('New name for this project', p.name);
          if (!n || !n.trim()) return;
          upsert({ ...get(p.id), name: n.trim().slice(0, 60), at: Date.now() });
          paint(); paintName();
        }, '', 'Rename ' + p.name),
        btn('.zip', () => downloadZip(get(p.id)), '', 'Download ' + p.name + ' as a zip file'),
        btn('Delete', () => remove(p.id), 'danger', 'Delete ' + p.name));
      listEl.append(row);
    });
    note.textContent = S.user ? 'Each project keeps its own HTML, CSS and JavaScript. Projects are synced with your account.'
      : S.cloudOn ? 'Each project keeps its own HTML, CSS and JavaScript, in this browser. Sign in to keep them in your account and open them on other devices.'
        : 'Each project keeps its own HTML, CSS and JavaScript, saved in this browser.';
  }
  $('#proj-new').addEventListener('submit', (e) => {
    e.preventDefault();
    const n = $('#proj-new-name').value.trim();
    if (!n) return;
    create(n, $('#proj-new-from').value);
    $('#proj-new-name').value = '';
    $('#dlg-projects').close();
  });

  function paintStorage() {
    const box = $('#proj-storage');
    if (!box || !store.usage) return;
    const u = store.usage();
    const fmt = (b) => (b < 1024 ? b + ' B' : b < 1048576 ? (b / 1024).toFixed(1) + ' KB' : (b / 1048576).toFixed(2) + ' MB');
    const warn = u.pct >= 80 ? ' is-warn' : '';
    box.innerHTML = '';
    const row = document.createElement('div');
    row.className = 'storage-row' + warn;
    const label = document.createElement('span');
    label.textContent = 'Browser storage: ' + fmt(u.used) + ' / ' + fmt(u.quota) + ' (' + u.pct + '%)' + (u.pct >= 80 ? ' — getting full!' : '');
    const freeBtn = document.createElement('button');
    freeBtn.className = 'btn small';
    freeBtn.type = 'button';
    freeBtn.textContent = 'Clear snapshots';
    freeBtn.onclick = () => {
      const n = (store.get('saral.snaps', []) || []).length;
      if (!n) { toast('No snapshots to clear'); return; }
      if (!confirm('Delete ' + n + ' saved snapshot(s) to free browser storage?')) return;
      store.remove('saral.snaps');
      toast('Cleared ' + n + ' snapshot(s)');
      paintStorage();
    };
    const bar = document.createElement('div');
    bar.className = 'storage-bar';
    const fill = document.createElement('i');
    fill.style.width = Math.max(2, u.pct) + '%';
    bar.append(fill);
    row.append(label, freeBtn);
    box.append(row, bar);
  }
  E.actions.projects = () => { paint(); paintFolder(); paintStorage(); $('#dlg-projects').showModal(); };
  E.actions.zip = () => downloadZip();
  S.search.add(() => [
    { group: 'Actions', title: 'Projects and folders', sub: 'Open, create or rename projects', run: E.actions.projects, keys: 'folder new project' },
    { group: 'Actions', title: 'Download project as .zip', sub: 'index.html, css/style.css, js/script.js', run: E.actions.zip, keys: 'export save folder' },
    { group: 'Actions', title: 'Save the project to a folder on this computer', run: linkFolder, keys: 'sync disk local' },
    { group: 'Actions', title: 'Open a folder or .zip as a project', run: openFolder, keys: 'import upload' },
    ...list().filter((p) => p.id !== current).map((p) => ({ group: 'Projects', title: p.name, sub: 'Project · changed ' + ago(p.at), run: () => openProject(p.id), keys: 'project' })),
  ]);

  /* ── start: make sure there is a current project and keep it up to date ── */
  E.started.then((from) => {
    let items = list();
    const code = E.getCode();
    if (from === 'live') { paintName(); return; }
    if (from === 'shared' || from === 'history' || !items.length || !get(current)) {
      const named = from === 'shared' ? 'Shared code' : from === 'history' ? 'From my code history' : items.length ? 'My project' : 'My first project';
      if (from || !items.length) {
        const p = { id: newId(), name: named + (from ? ' · ' + new Date().toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) : ''), ...code, at: Date.now() };
        upsert(p, true);
        current = p.id;
      } else current = items[0].id;
      store.set(CKEY, current);
      items = list();
    }
    const cur = get(current);
    if (!from && cur && (cur.html !== code.html || cur.css !== code.css || cur.js !== code.js)) {
      if (store.get('saral.code', null)) upsert({ ...cur, ...code, at: Date.now() }, true); // the editor copy is the newest
      else E.setCode(cur);
    }
    paintName();
    E.onSave((c) => {
      const p = get(current);
      if (!p || (p.html === c.html && p.css === c.css && p.js === c.js)) return;
      upsert({ ...p, html: c.html, css: c.css, js: c.js, at: Date.now() });
      clearTimeout(folderTimer);
      if (folder) folderTimer = setTimeout(writeFolder, 700);
    });
    if (S.user) sync().catch(() => {});
  });
})();
