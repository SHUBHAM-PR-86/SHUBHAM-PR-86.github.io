/* File sizes under the editor, and the Check tab: after every run, suggestions to make each file
   shorter and cleaner, with a Fix button where the change is safe to make for you. */
(function () {
  'use strict';
  const S = window.Saral, E = S.editor, { $ } = S;
  const statsEl = $('#ed-stats'), checksEl = $('#checks'), countEl = $('#chk-count'), logsEl = $('#logs'), replEl = $('#repl');
  const NAMES = { html: 'HTML', css: 'CSS', js: 'JS' };
  const fmt = (n) => n.toLocaleString();
  const bytes = (t) => new Blob([t]).size;
  const kb = (n) => (n < 1024 ? n + ' B' : (n / 1024).toFixed(1) + ' KB');
  const count = (text, re) => (text.match(re) || []).length;

  /* ── sizes of each file ── */
  function paintStats() {
    const code = E.getCode(), active = E.active();
    statsEl.textContent = '';
    let total = 0;
    E.KEYS.forEach((k) => {
      const t = code[k], size = bytes(t);
      total += size;
      const s = document.createElement('button');
      s.type = 'button';
      s.className = 'stat' + (k === active ? ' is-on' : '');
      const words = t.trim() ? t.trim().split(/\s+/).length : 0;
      s.textContent = NAMES[k] + ' ' + fmt(t.length) + ' chars · ' + (t ? t.split('\n').length : 0) + ' lines';
      s.title = NAMES[k] + ': ' + fmt(t.length) + ' characters, ' + fmt(t.replace(/\s/g, '').length) + ' without spaces, ' + fmt(words) + ' words, ' + kb(size);
      s.onclick = () => E.showTab(k);
      statsEl.append(s);
    });
    const tot = document.createElement('span');
    tot.className = 'stat-total';
    tot.textContent = 'Total ' + kb(total);
    statsEl.append(tot);
  }

  /* ── what can be improved ── */
  const FONT_SIZES = { 1: '10px', 2: '13px', 3: '16px', 4: '18px', 5: '24px', 6: '32px', 7: '48px' };
  function fontToSpan(html) {
    return html.replace(/<font\b([^>]*)>/gi, (m, attrs) => {
      const st = [];
      attrs.replace(/\b(color|size|face)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi, (_, k, a, b, c) => {
        const v = (a != null ? a : b != null ? b : c).trim();
        k = k.toLowerCase();
        if (k === 'color') st.push('color: ' + v);
        else if (k === 'size') st.push('font-size: ' + (FONT_SIZES[v] || (v[0] === '+' ? 'larger' : v[0] === '-' ? 'smaller' : 'inherit')));
        else st.push('font-family: ' + v);
        return '';
      });
      return st.length ? '<span style="' + st.join('; ') + '">' : '<span>';
    }).replace(/<\/font\s*>/gi, '</span>');
  }
  const minHTML = (h) => h.replace(/<!--[\s\S]*?-->/g, '').replace(/>\s+</g, '><').replace(/\s{2,}/g, ' ').trim();
  const minCSS = (c) => c.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').replace(/\s*([{}:;,>])\s*/g, '$1').replace(/;}/g, '}').trim();
  const minJS = (j) => j.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/^[ \t]+/gm, '').replace(/\n{2,}/g, '\n').trim();
  const isTemplate = (k, code) => E.TEMPLATES.some((t) => t[k] && t[k] === code[k] && t.html !== code.html);

  function analyze(code) {
    const out = [];
    const add = (file, kind, text, extra) => out.push({ file, kind, text, ...extra });
    const fix = (file, label, fn) => ({ label, fix: () => fn(code[file]) });
    const { html: h, css: c, js: j } = code;

    /* HTML */
    if (h.trim()) {
      const fonts = count(h, /<font\b/gi);
      if (fonts) add('html', 'fix', fonts + ' old <font> tag' + (fonts > 1 ? 's' : '') + '. Browsers still show them, but <span style="…"> is the modern way.', fix('html', 'Change to <span>', fontToSpan));
      const centers = count(h, /<center\b/gi);
      if (centers) add('html', 'fix', centers + ' old <center> tag' + (centers > 1 ? 's' : '') + '.', fix('html', 'Change to <div>', (t) => t.replace(/<center\b[^>]*>/gi, '<div style="text-align: center">').replace(/<\/center\s*>/gi, '</div>')));
      const empty = h.match(/<p\b[^>]*>\s*<\/p>/gi) || [];
      // not fixed for you: an empty <p> is often used as a spacer, and removing it changes the gaps
      if (empty.length) add('html', 'tip', empty.length + ' empty paragraph' + (empty.length > 1 ? 's' : '') + ' (<p></p>) used as spacing. A CSS margin gives the same gap with less code.');
      const brs = count(h, /(<br\s*\/?>\s*){3,}/gi);
      if (brs) add('html', 'tip', 'Three or more <br> in a row. A margin in CSS gives the same gap and is easier to change.');
      const noAlt = count(h, /<img\b(?![^>]*\balt=)[^>]*>/gi);
      if (noAlt) add('html', 'tip', noAlt + ' image' + (noAlt > 1 ? 's have' : ' has') + ' no alt text. Add alt="…" so screen readers and search engines know what it shows.');
      const inline = count(h, /\sstyle\s*=/gi);
      if (inline > 4) add('html', 'tip', inline + ' inline style="…" attributes. Moving repeated styles into a CSS class makes the HTML shorter.');
      const oldAttr = count(h, /\s(bgcolor|align|valign|border|cellpadding|cellspacing)\s*=/gi);
      if (oldAttr) add('html', 'tip', oldAttr + ' old layout attribute' + (oldAttr > 1 ? 's' : '') + ' (bgcolor, align, border…). CSS does this better.');
    }
    /* CSS */
    if (c.trim()) {
      if (isTemplate('css', code)) add('css', 'fix', 'This CSS is left over from a template and may change how your page looks.', fix('css', 'Clear the CSS', () => ''));
      const empties = c.match(/[^{}]+\{\s*\}/g) || [];
      if (empties.length) add('css', 'fix', empties.length + ' empty rule' + (empties.length > 1 ? 's' : '') + ' with nothing inside { }.', { save: empties.join('').length, ...fix('css', 'Remove them', (t) => t.replace(/[^{}]+\{\s*\}\s*/g, '')) });
      const seen = {}, dupes = new Set();
      c.replace(/\/\*[\s\S]*?\*\//g, '').replace(/@[^{]+\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, '').replace(/([^{}]+)\{[^{}]*\}/g, (_, sel) => { sel = sel.trim().replace(/\s+/g, ' '); if (seen[sel]) dupes.add(sel); seen[sel] = 1; return ''; });
      if (dupes.size) add('css', 'tip', 'Written more than once: ' + [...dupes].slice(0, 4).join(', ') + (dupes.size > 4 ? '…' : '') + '. Merge them into one rule.');
      const imp = count(c, /!important/gi);
      if (imp > 2) add('css', 'tip', imp + ' uses of !important. It makes styles hard to override; a more specific selector is usually better.');
      const unused = E.unused();
      if (unused && unused.length) add('css', 'tip', unused.length + ' selector' + (unused.length > 1 ? 's match' : ' matches') + ' nothing on the page right now: ' + unused.slice(0, 6).join(', ') + (unused.length > 6 ? '…' : '') + '. If your JavaScript does not add them later, they can go.');
    }
    /* JS */
    if (j.trim()) {
      if (isTemplate('js', code)) add('js', 'fix', 'This JavaScript is left over from a template and may cause errors with your HTML.', fix('js', 'Clear the JS', () => ''));
      const errs = E.errors();
      if (errs.length) add('js', 'fix', errs.length + ' error' + (errs.length > 1 ? 's' : '') + ' when the page ran. First one: ' + errs[0].split('\n')[0].slice(0, 160));
      const logs = count(j, /^[ \t]*console\.log\(.*\);?[ \t]*$/gm);
      if (logs > 2) add('js', 'fix', logs + ' console.log lines. Useful while testing; remove them when you are done.', fix('js', 'Remove them', (t) => t.replace(/^[ \t]*console\.log\(.*\);?[ \t]*\n?/gm, '')));
      const vars = count(j, /\bvar\s/g);
      if (vars) add('js', 'tip', vars + ' use' + (vars > 1 ? 's' : '') + ' of var. let and const are safer: const for values that never change, let for the rest.');
      const loose = count(j.replace(/(["'`])(?:\\.|(?!\1).)*\1/g, ''), /[^=!<>]==(?!=)|!=(?!=)/g);
      if (loose) add('js', 'tip', loose + ' loose comparison' + (loose > 1 ? 's' : '') + ' (== or !=). === and !== avoid surprises such as 0 == "".');
      if (/document\.write\s*\(/.test(j)) add('js', 'tip', 'document.write can wipe the page. Use textContent, innerHTML or append instead.');
    }
    /* every file: extra spaces and how much smaller it could be */
    E.KEYS.forEach((k) => {
      const t = code[k];
      if (!t.trim()) return;
      const clean = S.cleanSpaces(t, { code: k });
      if (clean.length < t.length) add(k, 'fix', fmt(t.length - clean.length) + ' extra spaces and blank lines. Words keep their normal single space.', { save: t.length - clean.length, label: 'Remove extra spaces', fix: () => clean });
      const small = bytes(k === 'html' ? minHTML(t) : k === 'css' ? minCSS(t) : minJS(t)), size = bytes(t);
      if (size > 400 && small < size * 0.85) add(k, 'info', 'Minified (no comments, indentation or line breaks) this file would be about ' + kb(small) + ' instead of ' + kb(size) + ', ' + Math.round((1 - small / size) * 100) + '% smaller. Keep this readable copy for editing.');
    });
    return out;
  }

  /* ── the Check tab ── */
  let items = [];
  function apply(list) {
    const next = { ...E.getCode() };
    // run each fix on the text as the earlier fixes left it
    list.forEach((it) => {
      const again = analyze(next).find((x) => x.fix && x.file === it.file && x.label === it.label);
      if (again) next[it.file] = again.fix();
    });
    E.applyCode(next, 'check fixes', list.length === 1 ? (list[0].label || 'Fixed') + ' · ' + NAMES[list[0].file] : list.length + ' fixes applied. Undo brings back the old code.');
  }
  function paintChecks() {
    items = analyze(E.getCode());
    const n = items.filter((x) => x.kind !== 'info').length;
    countEl.textContent = n; countEl.hidden = !n;
    if (checksEl.hidden) return;
    checksEl.textContent = '';
    const fixable = items.filter((x) => x.fix);
    const head = document.createElement('div');
    head.className = 'chk-head';
    const save = items.reduce((s, x) => s + (x.save || 0), 0);
    head.textContent = !items.length ? 'Looks clean. Nothing to improve right now.' : n + ' suggestion' + (n === 1 ? '' : 's') + (save ? ' · about ' + fmt(save) + ' characters can go' : '');
    if (fixable.length > 1) {
      const all = document.createElement('button');
      all.type = 'button'; all.className = 'btn small primary'; all.textContent = 'Fix all (' + fixable.length + ')';
      all.onclick = () => apply(fixable);
      head.append(all);
    }
    checksEl.append(head);
    E.KEYS.forEach((k) => {
      const mine = items.filter((x) => x.file === k);
      if (!mine.length) return;
      const g = document.createElement('div');
      g.className = 'chk-file';
      g.textContent = NAMES[k];
      checksEl.append(g);
      mine.forEach((it) => {
        const row = document.createElement('div');
        row.className = 'chk ' + it.kind;
        const t = document.createElement('span');
        t.textContent = it.text;
        row.append(t);
        if (it.save) { const s = document.createElement('small'); s.textContent = '−' + fmt(it.save); s.title = 'characters saved'; row.append(s); }
        if (it.fix) { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn small'; b.textContent = it.label || 'Fix'; b.onclick = () => apply([it]); row.append(b); }
        checksEl.append(row);
      });
    });
  }
  function showPanel(which) {
    const check = which === 'check';
    $('#console').classList.remove('closed');
    checksEl.hidden = !check;
    logsEl.hidden = check; replEl.hidden = check;
    $('#chk-tab').classList.toggle('is-on', check);
    $('#con-toggle').classList.toggle('is-on', !check);
    if (check) { paintChecks(); S.track('feature', { name: 'check' }); }
  }
  $('#chk-tab').addEventListener('click', () => showPanel(checksEl.hidden ? 'check' : 'console'));
  $('#con-toggle').addEventListener('click', () => { if (!checksEl.hidden) showPanel('console'); });

  let timer;
  const soon = () => { clearTimeout(timer); timer = setTimeout(() => { paintStats(); paintChecks(); }, 350); };
  E.onRun(soon);
  E.onSave(paintStats);
  document.querySelectorAll('.tab[data-tab]').forEach((t) => t.addEventListener('click', paintStats));
  S.search.add(() => [
    { group: 'Actions', title: 'Check my code', sub: 'Sizes and suggestions to make each file shorter', run: () => showPanel('check'), keys: 'improve reduce minify suggestions character count' },
    { group: 'Actions', title: 'Remove extra spaces (open tab)', run: () => E.cleanTab(), keys: 'whitespace clean trim' },
  ]);
  E.started.then(() => { paintStats(); paintChecks(); });
})();
