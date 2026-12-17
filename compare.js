/* Compare two HTML codes: two editors, both outputs side by side, changed lines and the exact
   changed words highlighted in the code and inside the outputs, jump between changes, one merged view
   of the outputs, and a button to open either one in the main editor. */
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

  /* Runs inside each output. The frames are sealed (no allow-same-origin), so this page cannot read them:
     the agent sends the visible words with their look, and gets back which ones to mark. */
  function agent() {
    const me = document.currentScript; if (me) me.remove();
    const words = [], MAX = 6000;
    const post = (d) => parent.postMessage(Object.assign({ saralCmp: 1 }, d), '*');
    let tries = 0;
    function collect() {
      words.length = 0;
      const sent = [], blocks = new Map(), looks = new Map();
      const walk = document.createTreeWalker(document.body || document.documentElement, 5, { acceptNode: (n) => (n.nodeType === 1 && /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|TITLE)$/.test(n.tagName) ? 2 : 1) });
      for (let n = walk.nextNode(); n && words.length < MAX; n = walk.nextNode()) {
        const el = n.nodeType === 1 ? n : n.parentElement;
        if (n.nodeType === 1 && n.tagName !== 'IMG') continue;
        if (n.nodeType === 3 && !/\S/.test(n.data)) continue;
        if (!looks.has(el)) {
          const c = getComputedStyle(el);
          let bg = '', block = el;
          for (let p = el; p && /^inline/.test(getComputedStyle(p).display); p = p.parentElement) { const x = getComputedStyle(p).backgroundColor; if (x !== 'rgba(0, 0, 0, 0)') { bg = x; break; } } // a highlighter on the words, not the box around them
          while (block.parentElement && block !== document.body && /^inline/.test(getComputedStyle(block).display)) block = block.parentElement;
          if (!blocks.has(block)) blocks.set(block, blocks.size);
          looks.set(el, { hide: !el.getClientRects().length || c.visibility === 'hidden', block: blocks.get(block), look: [c.color, bg, c.fontSize, c.fontWeight, c.fontStyle, c.fontFamily, c.textDecorationLine, c.textTransform].join('|') });
        }
        const k = looks.get(el);
        if (k.hide) continue;
        if (n.nodeType === 1) { words.push({ el: n }); sent.push(['\u0001img ' + (n.getAttribute('src') || '').slice(0, 300), '', k.block]); continue; }
        const re = /\S+/g; let m;
        while ((m = re.exec(n.data)) && words.length < MAX) { words.push({ n, from: m.index, to: m.index + m[0].length }); sent.push([m[0].slice(0, 200), k.look, k.block]); }
      }
      // a frame that was just shown may have no layout yet, so nothing looks visible: try again
      if (!sent.length && document.body && /\S/.test(document.body.textContent) && tries++ < 25) { setTimeout(collect, 120); return; }
      post({ words: sent });
    }
    const COLORS = { del: 'rgba(239,68,68,.38)', add: 'rgba(34,197,94,.40)', sty: 'rgba(250,204,21,.50)', now: 'rgba(59,130,246,.55)' };
    function mark(name, ids) {
      const ranges = [];
      let last = null;
      ids.forEach((i) => {
        const w = words[i];
        if (!w) return;
        if (w.el) { w.el.style.outline = '3px solid ' + COLORS[name]; return; }
        if (last && last.i === i - 1 && last.n === w.n) { last.r.setEnd(w.n, w.to); last.i = i; return; }
        const r = document.createRange(); r.setStart(w.n, w.from); r.setEnd(w.n, w.to);
        ranges.push(r); last = { i, n: w.n, r };
      });
      if (window.Highlight && CSS.highlights) CSS.highlights.set('saral-' + name, new Highlight(...ranges));
      else ranges.forEach((r) => { const p = r.startContainer.parentElement; if (p) p.style.boxShadow = 'inset 0 -3px ' + COLORS[name]; }); // older browsers: underline the element
    }
    function cut(w) { // the text node that starts at this word; later words move along with it
      if (!w.from) return w.n;
      const old = w.n, at = w.from, rest = old.splitText(at);
      words.forEach((x) => { if (x.n === old && x.from >= at) { x.n = rest; x.from -= at; x.to -= at; } });
      return rest;
    }
    function insert(gone) { // the merged view: text that only A has, struck through where it used to be
      gone.slice().reverse().forEach((g) => {
        const w = words[g.before], d = document.createElement(g.block ? 'div' : 'span');
        d.textContent = g.text + (g.block ? '' : ' ');
        d.style.cssText = 'all:unset;display:' + (g.block ? 'block;margin:6px 0' : 'inline') + ';font:inherit;color:#b91c1c;background:#fee2e2;text-decoration:line-through;border-radius:3px;padding:0 2px';
        g.el = d;
        if (!w) { (document.body || document.documentElement).append(d); return; }
        if (w.el) { w.el.before(d); return; }
        if (!g.block) { cut(w).before(d); return; }
        let b = w.n.parentElement;
        while (b.parentElement && b !== document.body && /^inline/.test(getComputedStyle(b).display)) b = b.parentElement;
        if (b === document.body) cut(w).before(d); else b.before(d);
      });
    }
    let gone = [];
    addEventListener('message', (e) => {
      const d = e.data;
      if (e.source !== parent || !d || d.saralCmp !== 1) return;
      if (d.marks) {
        const st = document.createElement('style');
        st.textContent = Object.keys(COLORS).map((k) => '::highlight(saral-' + k + '){background-color:' + COLORS[k] + '}').join('');
        (document.head || document.documentElement).append(st);
        gone = d.gone || [];
        insert(gone);
        ['sty', 'del', 'add'].forEach((k) => mark(k, d.marks[k] || []));
      }
      if (d.go) {
        mark('now', d.go.ids || []);
        const w = words[(d.go.ids || [])[0]], g = gone[d.go.gone];
        const t = g ? g.el : w ? w.el || w.n.parentElement : null;
        if (t) scrollTo({ top: t.getBoundingClientRect().top + scrollY - innerHeight / 3, behavior: 'smooth' });
      }
    });
    if (document.readyState === 'complete') setTimeout(collect, 30); else addEventListener('load', () => setTimeout(collect, 30));
  }
  const AGENT = '<script>(' + agent.toString() + ')()<\/script>';
  function pageWithAgent(html) {
    const doc = page(html), at = /<head[^>]*>/i.exec(doc) || /<html[^>]*>/i.exec(doc);
    return at ? doc.slice(0, at.index + at[0].length) + AGENT + doc.slice(at.index + at[0].length) : AGENT + doc;
  }

  const markBox = $('#cmp-mark');
  markBox.checked = store.get('saral.compare.mark', true) !== false;
  const frames = { a: $('#out-a'), b: $('#out-b'), oa: $('#ov-a'), ob: $('#ov-b') };
  let mode = 'marked', words = {}, outHunks = [], outText = '';
  const load = (k) => { delete words[k]; frames[k].srcdoc = pageWithAgent(eds[k.slice(-1)].get()); };
  function render() {
    ['a', 'b'].forEach((x) => {
      const html = eds[x].get();
      load(x);
      if (!ov.hidden) load('o' + x);
      const lines = html ? html.split('\n').length : 0;
      $('#stat-' + x).textContent = html.length.toLocaleString() + ' chars · ' + lines + ' lines';
    });
    diff();
    store.set(KEY, { a: eds.a.get(), b: eds.b.get() });
  }
  addEventListener('message', (e) => {
    const k = Object.keys(frames).find((x) => frames[x].contentWindow === e.source), d = e.data;
    if (!k || !d || d.saralCmp !== 1 || !Array.isArray(d.words) || d.words.length > 6000 || words[k]) return;
    words[k] = d.words.map((w) => [String(w[0]), String(w[1]), Number(w[2])]); // comes from the visitor's page: plain text only
    if (k[0] === 'o') { if (words.oa && words.ob) markOutputs('oa', 'ob'); } else if (words.a && words.b) markOutputs('a', 'b');
  });

  /* ── the same words, the same look? ── */
  function diffWords(A, B) {
    let s = 0, e = 0;
    while (s < A.length && s < B.length && A[s][0] === B[s][0]) s++;
    while (e < A.length - s && e < B.length - s && A[A.length - 1 - e][0] === B[B.length - 1 - e][0]) e++;
    const mA = A.slice(s, A.length - e), mB = B.slice(s, B.length - e), ops = [];
    for (let i = 0; i < s; i++) ops.push(['=', i, i]);
    if (mA.length * mB.length > 9e6) { mA.forEach((_, i) => ops.push(['-', s + i, s])); mB.forEach((_, j) => ops.push(['+', s + mA.length, s + j])); }
    else lcs(mA, mB, (x, y) => x[0] === y[0]).ops.forEach(([op, i, j]) => ops.push([op, i + s, j + s]));
    for (let i = e; i > 0; i--) ops.push(['=', A.length - i, B.length - i]);
    return ops;
  }
  function markOutputs(ka, kb) {
    const A = words[ka], B = words[kb], ops = diffWords(A, B);
    const del = [], add = [], styA = [], styB = [], gone = [];
    const hs = [];
    for (let k = 0; k < ops.length;) {
      const [op, i, j] = ops[k], sty = op === '=' && A[i][1] !== B[j][1];
      if (op === '=' && !sty) { k++; continue; }
      const h = { a: [], b: [], gone: -1 };
      if (sty) while (k < ops.length && ops[k][0] === '=' && A[ops[k][1]][1] !== B[ops[k][2]][1]) { h.a.push(ops[k][1]); h.b.push(ops[k][2]); styA.push(ops[k][1]); styB.push(ops[k][2]); k++; }
      else {
        const before = j;
        while (k < ops.length && ops[k][0] !== '=') { if (ops[k][0] === '-') { h.a.push(ops[k][1]); del.push(ops[k][1]); } else { h.b.push(ops[k][2]); add.push(ops[k][2]); } k++; }
        for (let p = 0; p < h.a.length;) { // one struck-through piece per block of A
          const run = [], bl = A[h.a[p]][2], from = h.a[p];
          while (p < h.a.length && A[h.a[p]][2] === bl) run.push(h.a[p++]);
          const to = run[run.length - 1];
          const whole = (from === 0 || A[from - 1][2] !== bl) && (to === A.length - 1 || A[to + 1][2] !== bl);
          if (h.gone < 0) h.gone = gone.length;
          gone.push({ before, block: whole && (before >= B.length || before === 0 || B[before - 1][2] !== B[before][2]), text: run.map((x) => A[x][0].replace(/^\u0001img .*/, '[image]')).join(' ') });
        }
      }
      hs.push(h);
    }
    const merged = ka === 'oa';
    if (merged ? mode === 'marked' : markBox.checked) {
      if (!merged) send(ka, { marks: { del, sty: styA } });
      send(kb, { marks: { add, sty: styB }, gone: merged ? gone : [] });
    }
    const n = (c, t) => (c ? [c + ' ' + t] : []);
    outText = hs.length ? 'In the outputs: ' + [...n(del.length, 'word' + (del.length === 1 ? '' : 's') + ' only in A (red)'), ...n(add.length, 'only in B (green)'), ...n(styA.length, 'with a different style (yellow)')].join(' · ') + '.'
      : hunks.length ? 'The text in both outputs is the same. Only the code or the layout is different.' : 'A and B are the same.';
    outHunks = hs; cur = -1;
    paintStatus(); paintPos();
  }
  const send = (k, d) => frames[k].contentWindow && frames[k].contentWindow.postMessage(Object.assign({ saralCmp: 1 }, d), '*');
  const inOutputs = () => cmp.dataset.view === 'out' || cmp.dataset.view === 'overlay';
  let codeText = '';
  function paintStatus() { statusEl.textContent = inOutputs() && outText ? outText : codeText; }
  markBox.addEventListener('change', () => { store.set('saral.compare.mark', markBox.checked); load('a'); load('b'); });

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
    if (A.length * B.length > 4e6) { codeText = 'These codes are too long to compare line by line.'; paintStatus(); paintPos(); return; }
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
    if (!hunks.length) { codeText = 'A and B are the same' + (ignoreWs ? ' (spaces ignored).' : '.'); diffEl.innerHTML = '<p class="dsame">No differences.</p>'; }
    else {
      const bits = [];
      if (changed) bits.push(changed + ' line' + (changed === 1 ? '' : 's') + ' changed');
      if (del) bits.push(del + ' only in A');
      if (add) bits.push(add + ' only in B');
      codeText = bits.join(' · ') + '. Red is A, green is B; darker marks show the exact words.';
    }
    paintStatus(); paintPos();
  }

  /* ── jump between changes ── */
  const posEl = $('#cmp-pos');
  const list = () => (inOutputs() ? outHunks : hunks);
  function paintPos() {
    const hunks = list();
    posEl.textContent = hunks.length ? (cur < 0 ? hunks.length + ' change' + (hunks.length === 1 ? '' : 's') : (cur + 1) + ' of ' + hunks.length) : 'No changes';
    $('#cmp-prev').disabled = $('#cmp-next').disabled = !hunks.length;
  }
  function go(d) {
    const hunks = list();
    if (!hunks.length) return;
    cur = cur < 0 ? (d > 0 ? 0 : hunks.length - 1) : (cur + d + hunks.length) % hunks.length;
    const h = hunks[cur];
    if (inOutputs()) {
      const merged = cmp.dataset.view === 'overlay';
      send(merged ? 'oa' : 'a', { go: { ids: h.a, gone: -1 } });
      send(merged ? 'ob' : 'b', { go: { ids: h.b, gone: merged && mode === 'marked' ? h.gone : -1 } });
      paintPos();
      return;
    }
    if (!diffEl.hidden) { h.el.scrollIntoView({ block: 'center', behavior: 'smooth' }); h.el.classList.remove('flash'); void h.el.offsetWidth; h.el.classList.add('flash'); }
    else {
      [['a', h.a], ['b', h.b]].forEach(([x, line]) => {
        const cm = eds[x].cm;
        if (!cm || line < 0) return;
        cm.scrollIntoView({ line, ch: 0 }, 60);
        cm.addLineClass(line, 'wrap', 'cmp-flash');
        setTimeout(() => cm.removeLineClass(line, 'wrap', 'cmp-flash'), 900);
      });
      $('#cmp').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    paintPos();
  }
  $('#cmp-prev').addEventListener('click', () => go(-1));
  $('#cmp-next').addEventListener('click', () => go(1));
  addEventListener('keydown', (e) => { if (e.altKey && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); go(e.key === 'ArrowDown' ? 1 : -1); } });
  wsBox.addEventListener('change', () => { store.set('saral.compare.ws', wsBox.checked); diff(); });

  /* ── spot the difference: one marked page, pixels that cancel out to black, or a fade ── */
  const mix = $('#cmp-ov-mix');
  const NOTES = { marked: 'Red and struck through: only in A. Green: only in B. Yellow: the style changed.', pixels: 'Black is the same, bright is different. When text moves, use Marked changes.', fade: 'Slide from A to B.' };
  function paintOv() {
    frames.oa.style.visibility = mode === 'marked' ? 'hidden' : ''; // not display:none, its words still need a layout
    frames.ob.style.pointerEvents = mode === 'marked' ? 'auto' : '';
    frames.ob.style.mixBlendMode = mode === 'pixels' ? 'difference' : 'normal';
    frames.ob.style.opacity = mode === 'fade' ? mix.value / 100 : 1;
    $('#cmp-ov-fade').hidden = mode !== 'fade';
    $('#cmp-ov-note').textContent = NOTES[mode];
    $$('#cmp-ov-mode button').forEach((b) => b.classList.toggle('is-on', b.dataset.mode === mode));
  }
  $$('#cmp-ov-mode button').forEach((b) => b.addEventListener('click', () => { mode = b.dataset.mode; paintOv(); load('oa'); load('ob'); S.track('compare_overlay', { name: mode }); }));
  mix.addEventListener('input', paintOv);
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
    if (wasHidden && !ov.hidden) { void ov.offsetHeight; load('oa'); load('ob'); } // lay the frames out first, or their new pages start without a size
    cur = -1; paintStatus(); paintPos();
    $('#cmp-mark').closest('label').hidden = v === 'diff' || v === 'overlay';
    $('#cmp-ws').closest('label').hidden = inOutputs();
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
