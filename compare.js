/* Compare two HTML codes: two editors, both outputs side by side, changed lines and the exact
   changed words highlighted, jump between changes, an overlay that lights up what looks different,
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
  const ov = $('#cmp-overlay');
  function render() {
    ['a', 'b'].forEach((x) => {
      const html = eds[x].get();
      $('#out-' + x).srcdoc = page(html);
      if (!ov.hidden) $('#ov-' + x).srcdoc = page(html);
      const lines = html ? html.split('\n').length : 0;
      $('#stat-' + x).textContent = html.length.toLocaleString() + ' chars · ' + lines + ' lines';
    });
    diff();
    store.set(KEY, { a: eds.a.get(), b: eds.b.get() });
  }

  /* ── longest common subsequence: returns pairs of equal positions ── */
  function lcs(A, B, eq) {
    const w = B.length + 1, t = new Uint32Array((A.length + 1) * w);
    for (let i = A.length - 1; i >= 0; i--) for (let j = B.length - 1; j >= 0; j--) t[i * w + j] = eq(A[i], B[j]) ? t[(i + 1) * w + j + 1] + 1 : Math.max(t[(i + 1) * w + j], t[i * w + j + 1]);
    const ops = [];
    let i = 0, j = 0;
    while (i < A.length || j < B.length) {
      if (i < A.length && j < B.length && eq(A[i], B[j])) ops.push(['=', i++, j++]);
      else if (j < B.length && (i === A.length || t[i * w + j + 1] > t[(i + 1) * w + j])) ops.push(['+', i, j++]);
      else ops.push(['-', i++, j]);
    }
    return { ops, same: t[0] };
  }

  /* ── words that changed inside a pair of changed lines ── */
  const tokens = (line) => line.match(/\s+|[\w$#.-]+|[^\s\w]/g) || [];
  function wordDiff(la, lb, ignoreWs) {
    const A = tokens(la), B = tokens(lb);
    if (A.length * B.length > 250000) return null;
    const key = (t) => (ignoreWs && /^\s+$/.test(t) ? ' ' : t);
    const { ops, same } = lcs(A, B, (x, y) => key(x) === key(y));
    if (same * 2 < Math.min(A.length, B.length)) return null; // too different: the whole line is the change
    const off = { a: 0, b: 0 }, out = { a: [], b: [] }; // [from, to, changed] per side
    ops.forEach(([op, i, j]) => {
      if (op === '=' || op === '-') { const tk = A[i]; out.a.push([off.a, off.a += tk.length, op === '-' && !(ignoreWs && /^\s+$/.test(tk)), tk]); }
      if (op === '=' || op === '+') { const tk = B[j]; out.b.push([off.b, off.b += tk.length, op === '+' && !(ignoreWs && /^\s+$/.test(tk)), tk]); }
    });
    return out;
  }

  /* ── changed lines and words ── */
  const marks = [], lineMarks = { a: [], b: [] };
  let hunks = [], cur = -1;
  const wsBox = $('#cmp-ws');
  wsBox.checked = !!store.get('saral.compare.ws', false);
  function clearMarks() {
    marks.splice(0).forEach((m) => m.clear());
    Object.entries(lineMarks).forEach(([x, lines]) => { if (eds[x].cm) lines.forEach(([l, c]) => eds[x].cm.removeLineClass(l, 'background', c)); lineMarks[x] = []; });
  }
  function diff() {
    const A = eds.a.get().split('\n'), B = eds.b.get().split('\n');
    const ignoreWs = wsBox.checked;
    clearMarks();
    diffEl.textContent = '';
    hunks = []; cur = -1;
    if (A.length * B.length > 4e6) { statusEl.textContent = 'These codes are too long to compare line by line.'; paintPos(); return; }
    const norm = (l) => (ignoreWs ? l.trim().replace(/\s+/g, ' ') : l);
    const { ops } = lcs(A, B, (x, y) => norm(x) === norm(y));
    const lineMark = (x, n, cls) => { if (eds[x].cm) { eds[x].cm.addLineClass(n, 'background', cls); lineMarks[x].push([n, cls]); } };
    const wordMarks = (x, n, parts) => {
      if (!eds[x].cm) return;
      parts.forEach(([from, to, changed]) => { if (changed) marks.push(eds[x].cm.markText({ line: n, ch: from }, { line: n, ch: to }, { className: x === 'a' ? 'cmp-w-del' : 'cmp-w-add' })); });
    };
    const row = (cls, na, nb, text, parts) => {
      const d = document.createElement('div');
      d.className = 'drow ' + cls;
      d.innerHTML = '<span class="ln"></span><span class="ln"></span><span class="sg"></span><code></code>';
      d.children[0].textContent = na == null ? '' : na + 1;
      d.children[1].textContent = nb == null ? '' : nb + 1;
      d.children[2].textContent = cls === 'add' ? '+' : cls === 'del' ? '−' : '';
      const code = d.children[3];
      if (parts) parts.forEach(([, , changed, tk]) => { if (changed) { const m = document.createElement('mark'); m.textContent = tk; code.append(m); } else code.append(tk); });
      else code.textContent = text;
      return d;
    };
    let add = 0, del = 0, changed = 0, k = 0;
    const frag = document.createDocumentFragment();
    while (k < ops.length) {
      if (ops[k][0] === '=') { // a run of equal lines: keep 3 lines around each change, fold the rest
        const run = [];
        while (k < ops.length && ops[k][0] === '=') run.push(ops[k++]);
        const first = !frag.childNodes.length, last = k === ops.length;
        const keepHead = first ? 0 : 3, keepTail = last ? 0 : 3;
        if (run.length <= keepHead + keepTail + 2) run.forEach(([, i, j]) => frag.append(row('', i, j, A[i])));
        else {
          run.slice(0, keepHead).forEach(([, i, j]) => frag.append(row('', i, j, A[i])));
          const hidden = run.slice(keepHead, run.length - keepTail);
          const fold = document.createElement('button');
          fold.type = 'button'; fold.className = 'dfold';
          fold.textContent = '⋯ ' + hidden.length + ' unchanged line' + (hidden.length === 1 ? '' : 's') + ' (show)';
          fold.onclick = () => fold.replaceWith(...hidden.map(([, i, j]) => row('', i, j, A[i])));
          frag.append(fold);
          run.slice(run.length - keepTail).forEach(([, i, j]) => frag.append(row('', i, j, A[i])));
        }
        continue;
      }
      const dels = [], adds = [];
      while (k < ops.length && ops[k][0] !== '=') { if (ops[k][0] === '-') dels.push(ops[k][1]); else adds.push(ops[k][2]); k++; }
      const start = document.createElement('div');
      start.className = 'dhunk';
      frag.append(start);
      hunks.push({ a: dels.length ? dels[0] : Math.min(ops[k - 1][1], A.length - 1), b: adds.length ? adds[0] : Math.min(ops[k - 1][2], B.length - 1), el: start });
      const n = Math.max(dels.length, adds.length);
      for (let p = 0; p < n; p++) {
        const i = dels[p], j = adds[p];
        const wd = i != null && j != null ? wordDiff(A[i], B[j], ignoreWs) : null;
        if (i != null) { lineMark('a', i, 'cmp-del'); if (wd) wordMarks('a', i, wd.a); frag.append(row('del', i, null, A[i], wd && wd.a)); }
        if (j != null) { lineMark('b', j, 'cmp-add'); if (wd) wordMarks('b', j, wd.b); }
        if (j != null) frag.append(row('add', null, j, B[j], wd && wd.b));
        if (i != null && j != null) changed++; else if (i != null) del++; else add++;
      }
    }
    diffEl.append(frag);
    if (!hunks.length) { statusEl.textContent = 'A and B are the same' + (ignoreWs ? ' (spaces ignored).' : '.'); diffEl.innerHTML = '<p class="dsame">No differences.</p>'; }
    else {
      const bits = [];
      if (changed) bits.push(changed + ' line' + (changed === 1 ? '' : 's') + ' changed');
      if (del) bits.push(del + ' only in A');
      if (add) bits.push(add + ' only in B');
      statusEl.textContent = bits.join(' · ') + '. Red is A, green is B; darker marks show the exact words.';
    }
    paintPos();
  }

  /* ── jump between changes ── */
  const posEl = $('#cmp-pos');
  function paintPos() {
    posEl.textContent = hunks.length ? (cur < 0 ? hunks.length + ' change' + (hunks.length === 1 ? '' : 's') : (cur + 1) + ' of ' + hunks.length) : 'No changes';
    $('#cmp-prev').disabled = $('#cmp-next').disabled = !hunks.length;
  }
  function go(d) {
    if (!hunks.length) return;
    cur = cur < 0 ? (d > 0 ? 0 : hunks.length - 1) : (cur + d + hunks.length) % hunks.length;
    const h = hunks[cur];
    if (!diffEl.hidden) { h.el.scrollIntoView({ block: 'center', behavior: 'smooth' }); h.el.classList.remove('flash'); void h.el.offsetWidth; h.el.classList.add('flash'); }
    else {
      [['a', h.a], ['b', h.b]].forEach(([x, line]) => {
        const cm = eds[x].cm;
        if (!cm || line < 0) return;
        cm.scrollIntoView({ line, ch: 0 }, 60);
        cm.addLineClass(line, 'wrap', 'cmp-flash');
        setTimeout(() => cm.removeLineClass(line, 'wrap', 'cmp-flash'), 900);
      });
      if (cmp.dataset.view === 'out') $$('#cmp-view button')[0].click();
      $('#cmp').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    paintPos();
  }
  $('#cmp-prev').addEventListener('click', () => go(-1));
  $('#cmp-next').addEventListener('click', () => go(1));
  addEventListener('keydown', (e) => { if (e.altKey && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); go(e.key === 'ArrowDown' ? 1 : -1); } });
  wsBox.addEventListener('change', () => { store.set('saral.compare.ws', wsBox.checked); diff(); });

  /* ── spot the difference: B drawn over A, the same pixels cancel out to black ── */
  const ovB = $('#ov-b'), blend = $('#cmp-ov-blend'), mix = $('#cmp-ov-mix');
  const paintOv = () => { ovB.style.mixBlendMode = blend.checked ? 'difference' : 'normal'; ovB.style.opacity = blend.checked ? 1 : mix.value / 100; mix.disabled = blend.checked; };
  blend.addEventListener('change', paintOv); mix.addEventListener('input', paintOv);
  paintOv();

  let timer;
  ['a', 'b'].forEach((x) => eds[x].on(() => { clearTimeout(timer); timer = setTimeout(render, 400); }));

  /* ── controls ── */
  $$('#cmp-view button').forEach((b) => b.addEventListener('click', () => {
    $$('#cmp-view button').forEach((x) => x.classList.toggle('is-on', x === b));
    const v = b.dataset.view;
    cmp.dataset.view = v;
    diffEl.hidden = v !== 'diff';
    cmp.hidden = v === 'diff' || v === 'overlay';
    const wasHidden = ov.hidden;
    ov.hidden = v !== 'overlay';
    if (wasHidden && !ov.hidden) ['a', 'b'].forEach((x) => { $('#ov-' + x).srcdoc = page(eds[x].get()); });
    Object.values(eds).forEach((e) => e.cm && e.cm.refresh());
    S.track('compare_view', { name: b.dataset.view });
  }));
  $$('#cmp-size button').forEach((b) => b.addEventListener('click', () => {
    $$('#cmp-size button').forEach((x) => x.classList.toggle('is-on', x === b));
    $$('.cmp-out iframe, .cmp-ov-stage iframe').forEach((f) => { f.style.width = b.dataset.w ? b.dataset.w + 'px' : ''; });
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
