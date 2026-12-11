/* Compare two HTML codes: two editors, both outputs side by side, changed lines highlighted,
   and a button to open either one in the main editor. */
(function () {
  'use strict';
  const S = window.Saral, { $, $$, store, toast } = S;
  const KEY = 'saral.compare';
  const SAMPLE = {
    a: '<style>\n  .card { font-family: sans-serif; padding: 16px; border: 1px solid #ccc; }\n  h2 { color: navy; }\n</style>\n<div class="card">\n  <h2>GC OMEGA +</h2>\n  <p>Quantity: 1 NO</p>\n  <p>Inspection time: 10 am to 4 pm</p>\n</div>',
    b: '<style>\n  .card { font-family: sans-serif; padding: 20px; border-radius: 12px; background: #f1f5ff; }\n  h2 { color: #1d4ed8; margin-top: 0; }\n  .time { color: #b91c1c; font-weight: bold; }\n</style>\n<div class="card">\n  <h2>GC OMEGA +</h2>\n  <p>Quantity: 1 NO</p>\n  <p class="time">Inspection time: 10 am to 4 pm</p>\n</div>',
  };
  const saved = store.get(KEY, null) || SAMPLE;
  const statusEl = $('#cmp-status'), diffEl = $('#cmp-diff'), cmp = $('#cmp');

  /* ── editors ── */
  const eds = {};
  ['a', 'b'].forEach((x) => {
    const host = $('#ed-' + x);
    if (window.CodeMirror) {
      const cm = window.CodeMirror(host, { mode: 'htmlmixed', theme: 'saral', lineNumbers: true, lineWrapping: true, tabSize: 2, indentUnit: 2, autoCloseTags: true });
      cm.setValue(saved[x] || '');
      S.hints(cm, 'html');
      eds[x] = { get: () => cm.getValue(), set: (v) => cm.setValue(v), on: (fn) => cm.on('change', fn), cm };
    } else {
      const ta = document.createElement('textarea');
      ta.className = 'plain'; ta.spellcheck = false; ta.value = saved[x] || '';
      host.append(ta);
      eds[x] = { get: () => ta.value, set: (v) => { ta.value = v; }, on: (fn) => ta.addEventListener('input', fn), cm: null };
    }
  });

  /* ── outputs ── */
  const page = (html) => (/<html[\s>]/i.test(html) ? html
    : '<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n</head>\n<body>\n' + html + '\n</body>\n</html>');
  function render() {
    ['a', 'b'].forEach((x) => {
      const html = eds[x].get();
      $('#out-' + x).srcdoc = page(html);
      const lines = html ? html.split('\n').length : 0;
      $('#stat-' + x).textContent = html.length.toLocaleString() + ' chars · ' + lines + ' lines';
    });
    diff();
    store.set(KEY, { a: eds.a.get(), b: eds.b.get() });
  }

  /* ── changed lines (longest common subsequence of lines) ── */
  const marked = { a: [], b: [] };
  function diff() {
    const A = eds.a.get().split('\n'), B = eds.b.get().split('\n');
    Object.entries(marked).forEach(([x, lines]) => { if (eds[x].cm) lines.forEach((l) => eds[x].cm.removeLineClass(l, 'background')); marked[x] = []; });
    diffEl.textContent = '';
    if (A.length * B.length > 4e6) { statusEl.textContent = 'These codes are too long to compare line by line.'; return; }
    const w = B.length + 1, t = new Uint32Array((A.length + 1) * w);
    for (let i = A.length - 1; i >= 0; i--) for (let j = B.length - 1; j >= 0; j--) t[i * w + j] = A[i] === B[j] ? t[(i + 1) * w + j + 1] + 1 : Math.max(t[(i + 1) * w + j], t[i * w + j + 1]);
    let i = 0, j = 0, add = 0, del = 0;
    const row = (cls, sign, text) => { const d = document.createElement('div'); d.className = cls; d.textContent = sign + ' ' + text; diffEl.append(d); };
    const mark = (x, n, cls) => { if (eds[x].cm) { eds[x].cm.addLineClass(n, 'background', cls); marked[x].push(n); } };
    while (i < A.length || j < B.length) {
      if (i < A.length && j < B.length && A[i] === B[j]) { row('', ' ', A[i]); i++; j++; }
      else if (j < B.length && (i === A.length || t[i * w + j + 1] > t[(i + 1) * w + j])) { mark('b', j, 'cmp-add'); row('add', '+', B[j++]); add++; }
      else { mark('a', i, 'cmp-del'); row('del', '−', A[i++]); del++; }
    }
    statusEl.textContent = !add && !del ? 'A and B are the same.' : del + ' line' + (del === 1 ? '' : 's') + ' only in A (red) · ' + add + ' line' + (add === 1 ? '' : 's') + ' only in B (green)';
  }

  let timer;
  ['a', 'b'].forEach((x) => eds[x].on(() => { clearTimeout(timer); timer = setTimeout(render, 400); }));

  /* ── controls ── */
  $$('#cmp-view button').forEach((b) => b.addEventListener('click', () => {
    $$('#cmp-view button').forEach((x) => x.classList.toggle('is-on', x === b));
    cmp.dataset.view = b.dataset.view;
    diffEl.hidden = b.dataset.view !== 'diff';
    cmp.hidden = b.dataset.view === 'diff';
    Object.values(eds).forEach((e) => e.cm && e.cm.refresh());
    S.track('compare_view', { name: b.dataset.view });
  }));
  $$('#cmp-size button').forEach((b) => b.addEventListener('click', () => {
    $$('#cmp-size button').forEach((x) => x.classList.toggle('is-on', x === b));
    $$('.cmp-out iframe').forEach((f) => { f.style.width = b.dataset.w ? b.dataset.w + 'px' : ''; });
  }));
  $('#cmp-swap').addEventListener('click', () => { const a = eds.a.get(); eds.a.set(eds.b.get()); eds.b.set(a); render(); });
  $('#cmp-clear').addEventListener('click', () => {
    const before = { a: eds.a.get(), b: eds.b.get() };
    eds.a.set(''); eds.b.set(''); render();
    toast('Both cleared', 'Undo', () => { eds.a.set(before.a); eds.b.set(before.b); render(); });
  });
  $('#cmp-mine').addEventListener('click', () => {
    const code = store.get('saral.code', null);
    if (!code || !(code.html || code.css).trim()) { toast('The editor is empty'); return; }
    eds.a.set((code.css.trim() ? '<style>\n' + code.css.trim() + '\n</style>\n' : '') + code.html);
    render();
    toast('Loaded the editor code into A');
  });
  $$('[data-use]').forEach((b) => b.addEventListener('click', async () => {
    const html = eds[b.dataset.use].get();
    if (!html.trim()) { toast('Code ' + b.dataset.use.toUpperCase() + ' is empty'); return; }
    S.track('compare_use', { name: b.dataset.use });
    location.href = '/#' + await S.pack([html, '', '']);
  }));

  render();
})();
