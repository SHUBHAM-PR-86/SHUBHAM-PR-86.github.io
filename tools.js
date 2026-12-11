/* Developer tools. Everything here runs in the browser; nothing typed into a tool is sent anywhere. */
(function () {
  'use strict';
  const { $, toast, cleanSpaces, TOOLS: PAGES } = window.Saral;

  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([k, v]) => {
      if (k === 'class') el.className = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (v === true) el.setAttribute(k, '');
      else if (v !== false && v != null) el.setAttribute(k, v);
    });
    kids.flat().forEach((c) => el.append(c));
    return el;
  }
  const area = (ph, rows, extra) => h('textarea', { class: 'field mono', rows: rows || 6, spellcheck: 'false', placeholder: ph || '', ...extra });
  const input = (ph, extra) => h('input', { class: 'field mono', placeholder: ph || '', spellcheck: 'false', ...extra });
  const label = (text, el) => h('label', { class: 'lbl' }, h('span', {}, text), el);
  const btn = (text, fn, cls) => h('button', { class: 'btn ' + (cls || ''), type: 'button', onclick: fn }, text);
  const row = (...kids) => h('div', { class: 'dlg-actions' }, kids);
  const note = () => h('p', { class: 'status' });
  const say = (el, msg, bad) => { el.textContent = msg; el.className = 'status' + (bad ? ' bad' : ''); };
  async function copy(text) {
    if (!text) { toast('Nothing to copy'); return; }
    try { await navigator.clipboard.writeText(text); toast('Copied'); } catch { toast('Could not copy'); }
  }
  const copyBtn = (get) => btn('Copy result', () => copy(get()), 'small');
  const utf8 = { enc: (s) => new TextEncoder().encode(s), dec: (b) => new TextDecoder('utf-8', { fatal: true }).decode(b) };

  const TOOLS = [
    {
      id: 'json', name: 'JSON formatter', desc: 'Format, minify and check JSON. Shows where the mistake is.',
      make(el) {
        const inp = area('{"name":"Aarav","marks":[82,91]}', 8), out = area('', 10, { readonly: true }), msg = note();
        const go = (space) => {
          if (!inp.value.trim()) { out.value = ''; say(msg, ''); return; }
          try {
            out.value = JSON.stringify(JSON.parse(inp.value), null, space);
            say(msg, 'Valid JSON · ' + out.value.length + ' characters');
          } catch (e) {
            out.value = '';
            const m = /position (\d+)/.exec(e.message);
            const line = m ? ' (line ' + inp.value.slice(0, +m[1]).split('\n').length + ')' : '';
            say(msg, 'Not valid JSON: ' + e.message + line, true);
          }
        };
        inp.addEventListener('input', () => go(2));
        el.append(label('Your JSON', inp), row(btn('Format', () => go(2), 'primary'), btn('Minify', () => go(0)), copyBtn(() => out.value)), msg, label('Result', out));
      },
    },
    {
      id: 'spaces', name: 'Remove extra spaces', desc: 'Clean up spaces, tabs and blank lines. The normal single space between words stays.',
      make(el) {
        const inp = area('Paste text or code with extra   spaces,\n\n\n   blank lines and spaces at line ends.   ', 9), out = area('', 9, { readonly: true }), msg = note();
        const opt = (text, on) => { const c = h('input', { type: 'checkbox', checked: on }); return { c, el: h('label', { class: 'check' }, c, text) }; };
        const inner = opt('Many spaces between words → one space', true), ends = opt('Remove spaces at the end of lines', true), lead = opt('Remove spaces at the start of lines (indentation)', false);
        const blank = h('select', { class: 'field', 'aria-label': 'Blank lines' }, h('option', { value: 'one' }, 'Several blank lines → one'), h('option', { value: 'none' }, 'Remove all blank lines'), h('option', { value: 'keep' }, 'Keep blank lines'));
        const kind = h('select', { class: 'field', 'aria-label': 'What kind of text' }, h('option', { value: '' }, 'Plain text'), h('option', { value: 'html' }, 'HTML (keeps <pre> as it is)'), h('option', { value: 'js' }, 'JavaScript or CSS (keeps strings as they are)'));
        const go = () => {
          out.value = cleanSpaces(inp.value, { inner: inner.c.checked, ends: ends.c.checked, indent: lead.c.checked, blank: blank.value, code: kind.value === 'js' ? 'js' : kind.value });
          const gone = inp.value.length - out.value.length;
          say(msg, inp.value ? (gone > 0 ? gone + ' characters removed · ' + out.value.length + ' left' : 'No extra spaces found.') : '');
        };
        [inp, blank, kind, inner.c, ends.c, lead.c].forEach((x) => x.addEventListener(x.tagName === 'TEXTAREA' ? 'input' : 'change', go));
        el.append(label('Your text', inp), inner.el, ends.el, lead.el, h('div', { class: 'two' }, label('Blank lines', blank), label('Text is', kind)),
          row(btn('Copy result', () => copy(out.value), 'primary'), btn('Put result back in the box', () => { inp.value = out.value; go(); })), msg, label('Result', out));
      },
    },
    {
      id: 'base64', name: 'Base64', desc: 'Encode text to Base64 or decode it back. Works with any language and emoji.',
      make(el) {
        const inp = area('Text or Base64'), out = area('', 6, { readonly: true }), msg = note();
        const enc = () => { let s = ''; utf8.enc(inp.value).forEach((b) => { s += String.fromCharCode(b); }); out.value = btoa(s); say(msg, ''); };
        const dec = () => {
          try { out.value = utf8.dec(Uint8Array.from(atob(inp.value.trim().replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))); say(msg, ''); }
          catch { out.value = ''; say(msg, 'That is not valid Base64 text.', true); }
        };
        el.append(label('Input', inp), row(btn('Encode', enc, 'primary'), btn('Decode', dec), copyBtn(() => out.value)), msg, label('Result', out));
      },
    },
    {
      id: 'url', name: 'URL encode / decode', desc: 'Make text safe for a link, or read an encoded link. Also splits query parameters.',
      make(el) {
        const inp = area('https://example.com/search?q=hello world&lang=hi', 4), out = area('', 4, { readonly: true }), msg = note(), list = h('dl', { class: 'keys' });
        const params = (text) => {
          list.textContent = '';
          try { new URL(text).searchParams.forEach((v, k) => list.append(h('dt', {}, h('kbd', {}, k)), h('dd', {}, v))); } catch { /* not a full URL */ }
        };
        const enc = () => { out.value = encodeURIComponent(inp.value); say(msg, ''); params(inp.value); };
        const dec = () => {
          try { out.value = decodeURIComponent(inp.value); say(msg, ''); params(out.value); }
          catch { out.value = ''; say(msg, 'This text has a broken % code and cannot be decoded.', true); }
        };
        el.append(label('Input', inp), row(btn('Encode', enc, 'primary'), btn('Decode', dec), copyBtn(() => out.value)), msg, label('Result', out), list);
      },
    },
    {
      id: 'regex', name: 'Regex tester', desc: 'Try a regular expression on your text and see every match highlighted.',
      make(el) {
        const pat = input('\\b\\w+@\\w+\\.\\w+\\b'), flags = input('gi', { value: 'g', style: 'max-width:90px' }), text = area('Text to test against', 6);
        const view = h('div', { class: 'answer marks' }), msg = note();
        const go = () => {
          view.textContent = '';
          if (!pat.value) { say(msg, ''); view.textContent = text.value; return; }
          let re;
          try { re = new RegExp(pat.value, flags.value.includes('g') ? flags.value : flags.value + 'g'); }
          catch (e) { say(msg, 'Pattern error: ' + e.message, true); return; }
          let last = 0, n = 0;
          for (const m of text.value.matchAll(re)) {
            if (m[0] === '') continue;
            view.append(text.value.slice(last, m.index), h('mark', { title: m.length > 1 ? 'Groups: ' + m.slice(1).join(' | ') : '' }, m[0]));
            last = m.index + m[0].length;
            if (++n >= 2000) break;
          }
          view.append(text.value.slice(last));
          say(msg, n + (n === 1 ? ' match' : ' matches'));
        };
        [pat, flags, text].forEach((x) => x.addEventListener('input', go));
        el.append(h('div', { class: 'two' }, label('Pattern', pat), label('Flags', flags)), label('Test text', text), msg, label('Matches', view));
      },
    },
    {
      id: 'color', name: 'Colour and contrast', desc: 'Convert between HEX, RGB and HSL, and check if text is readable on a background.',
      make(el) {
        const parse = (v) => { const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(v.trim()); if (!m) return null; let x = m[1]; if (x.length === 3) x = [...x].map((c) => c + c).join(''); return '#' + x.toLowerCase(); };
        const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
        const hsl = ([r, g, b]) => {
          r /= 255; g /= 255; b /= 255;
          const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min;
          let hh = 0;
          if (d) hh = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
          const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
          return [Math.round((hh * 60 + 360) % 360), Math.round(s * 100), Math.round(l * 100)];
        };
        const lum = (c) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
        const mk = (val) => { const pick = h('input', { type: 'color', value: val, 'aria-label': 'Pick a colour' }), text = input('#3451d1', { value: val }); return { pick, text, box: h('div', { class: 'swatch' }, pick, text) }; };
        const fg = mk('#161a2b'), bg = mk('#ffffff'), out = h('dl', { class: 'keys' }), demo = h('div', { class: 'demo' }, 'The quick brown fox jumps over the lazy dog. 0123456789');
        const go = () => {
          const a = parse(fg.text.value), b = parse(bg.text.value);
          out.textContent = '';
          if (!a || !b) { out.append(h('dt', {}, 'Colour'), h('dd', {}, 'Type a HEX colour such as #3451d1')); return; }
          fg.pick.value = a; bg.pick.value = b;
          const A = rgb(a), B = rgb(b), H = hsl(A);
          const ratio = (Math.max(lum(A), lum(B)) + 0.05) / (Math.min(lum(A), lum(B)) + 0.05);
          demo.style.color = a; demo.style.background = b;
          [['HEX', a], ['RGB', 'rgb(' + A.join(', ') + ')'], ['HSL', 'hsl(' + H[0] + ', ' + H[1] + '%, ' + H[2] + '%)'],
            ['Contrast', ratio.toFixed(2) + ' : 1'], ['Normal text', ratio >= 4.5 ? 'Readable (passes WCAG AA)' : 'Hard to read (fails WCAG AA, needs 4.5)'], ['Large text', ratio >= 3 ? 'Readable (passes AA)' : 'Hard to read (needs 3)'],
          ].forEach(([k, v]) => out.append(h('dt', {}, k), h('dd', {}, h('button', { class: 'linkish', type: 'button', title: 'Copy', onclick: () => copy(v) }, v))));
        };
        [fg, bg].forEach((c) => { c.pick.addEventListener('input', () => { c.text.value = c.pick.value; go(); }); c.text.addEventListener('input', go); });
        el.append(h('div', { class: 'two' }, label('Text colour', fg.box), label('Background colour', bg.box)), demo, out);
        go();
      },
    },
    {
      id: 'time', name: 'Timestamp converter', desc: 'Turn a Unix timestamp into a date you can read, and a date into a timestamp.',
      make(el) {
        const ts = input('1765238400'), dt = h('input', { class: 'field mono', type: 'datetime-local', step: '1' }), out = h('dl', { class: 'keys' });
        const show = (d) => {
          out.textContent = '';
          if (isNaN(d)) { out.append(h('dt', {}, 'Result'), h('dd', {}, 'That is not a valid time.')); return; }
          [['Seconds', String(Math.floor(d / 1000))], ['Milliseconds', String(+d)], ['Your time', d.toLocaleString()], ['UTC', d.toUTCString()], ['ISO 8601', d.toISOString()]]
            .forEach(([k, v]) => out.append(h('dt', {}, k), h('dd', {}, h('button', { class: 'linkish', type: 'button', title: 'Copy', onclick: () => copy(v) }, v))));
        };
        const local = (d) => new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 19);
        ts.addEventListener('input', () => { const n = Number(ts.value.trim()); const d = new Date(Math.abs(n) < 1e11 ? n * 1000 : n); if (!isNaN(d)) dt.value = local(d); show(ts.value.trim() ? d : new Date(NaN)); });
        dt.addEventListener('input', () => { const d = new Date(dt.value); ts.value = isNaN(d) ? '' : String(Math.floor(d / 1000)); show(d); });
        const now = () => { const d = new Date(); ts.value = String(Math.floor(d / 1000)); dt.value = local(d); show(d); };
        el.append(h('div', { class: 'two' }, label('Unix timestamp', ts), label('Date and time', dt)), row(btn('Use the time now', now, 'primary')), out);
        now();
      },
    },
    {
      id: 'hash', name: 'Hash generator', desc: 'Get the SHA-256, SHA-1 or SHA-512 hash of any text.',
      make(el) {
        const inp = area('Text to hash', 4), out = h('dl', { class: 'keys' });
        const go = async () => {
          const rows = await Promise.all(['SHA-1', 'SHA-256', 'SHA-512'].map(async (a) => [a, [...new Uint8Array(await crypto.subtle.digest(a, utf8.enc(inp.value)))].map((b) => b.toString(16).padStart(2, '0')).join('')]));
          out.textContent = '';
          rows.forEach(([k, v]) => out.append(h('dt', {}, k), h('dd', {}, h('button', { class: 'linkish', type: 'button', title: 'Copy', onclick: () => copy(v) }, v))));
        };
        inp.addEventListener('input', go);
        el.append(label('Text', inp), out);
        if (crypto.subtle) go(); else out.append(h('dt', {}, 'Hash'), h('dd', {}, 'Your browser does not allow hashing on this page.'));
      },
    },
    {
      id: 'random', name: 'UUID and password', desc: 'Make random UUIDs and strong passwords. Made on your device.',
      make(el) {
        const len = h('input', { class: 'field mono', type: 'number', min: '6', max: '64', value: '16' }), sym = h('input', { type: 'checkbox', checked: true }), out = area('', 6, { readonly: true });
        const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) => (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16)));
        const pass = () => {
          const set = 'abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789' + (sym.checked ? '!@#$%&*?-_+=' : '');
          const n = Math.min(64, Math.max(6, +len.value || 16)), max = 256 - (256 % set.length);
          let s = '';
          while (s.length < n) crypto.getRandomValues(new Uint8Array(n * 2)).forEach((b) => { if (b < max && s.length < n) s += set[b % set.length]; });
          return s;
        };
        const fill = (fn) => { out.value = Array.from({ length: 5 }, fn).join('\n'); };
        el.append(row(btn('5 UUIDs', () => fill(uuid), 'primary'), btn('5 passwords', () => fill(pass)), copyBtn(() => out.value)),
          h('div', { class: 'two' }, label('Password length', len), h('label', { class: 'check' }, sym, 'Use symbols')), label('Result', out));
        fill(uuid);
      },
    },
    {
      id: 'text', name: 'Text case and counter', desc: 'Count words and characters, and change text to camelCase, snake_case and more.',
      make(el) {
        const inp = area('Type or paste text', 6), msg = note();
        const words = () => inp.value.replace(/([a-z0-9])([A-Z])/g, '$1 $2').split(/[^\p{L}\p{N}]+/u).filter(Boolean);
        const count = () => say(msg, (inp.value.trim() ? inp.value.trim().split(/\s+/).length : 0) + ' words · ' + inp.value.length + ' characters · ' + (inp.value ? inp.value.split('\n').length : 0) + ' lines');
        const set = (v) => { inp.value = v; count(); };
        const cap = (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
        inp.addEventListener('input', count);
        el.append(label('Text', inp), msg, row(
          btn('UPPER', () => set(inp.value.toUpperCase())), btn('lower', () => set(inp.value.toLowerCase())),
          btn('Title Case', () => set(inp.value.toLowerCase().replace(/(^|\s)\p{L}/gu, (c) => c.toUpperCase()))),
          btn('camelCase', () => set(words().map((w, i) => (i ? cap(w) : w.toLowerCase())).join(''))),
          btn('PascalCase', () => set(words().map(cap).join(''))),
          btn('snake_case', () => set(words().join('_').toLowerCase())),
          btn('kebab-case', () => set(words().join('-').toLowerCase())),
          btn('Sort lines', () => set(inp.value.split('\n').sort((a, b) => a.localeCompare(b)).join('\n'))),
          btn('Remove duplicate lines', () => set([...new Set(inp.value.split('\n'))].join('\n'))),
          copyBtn(() => inp.value)));
        count();
      },
    },
    {
      id: 'jwt', name: 'JWT decoder', desc: 'Read what is inside a JSON Web Token. The token never leaves your browser.',
      make(el) {
        const inp = area('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...', 4), head = area('', 4, { readonly: true }), body = area('', 8, { readonly: true }), msg = note();
        const part = (p) => JSON.stringify(JSON.parse(utf8.dec(Uint8Array.from(atob(p.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)))), null, 2);
        inp.addEventListener('input', () => {
          const p = inp.value.trim().split('.');
          head.value = body.value = '';
          if (!inp.value.trim()) { say(msg, ''); return; }
          try {
            if (p.length !== 3) throw new Error();
            head.value = part(p[0]); body.value = part(p[1]);
            const exp = JSON.parse(body.value).exp;
            say(msg, exp ? (exp * 1000 < Date.now() ? 'This token expired on ' : 'This token is valid until ') + new Date(exp * 1000).toLocaleString() + '. The signature is not checked here.' : 'Decoded. The signature is not checked here.');
          } catch { say(msg, 'This does not look like a JWT. It needs three parts joined by dots.', true); }
        });
        el.append(label('Token', inp), msg, label('Header', head), label('Payload', body));
      },
    },
    {
      id: 'units', name: 'px, rem and number bases', desc: 'Convert px to rem for CSS, and numbers between decimal, binary, hex and octal.',
      make(el) {
        const px = input('24'), rem = input('1.5'), base = input('16', { value: '16', style: 'max-width:90px' });
        const r = (n) => String(Math.round(n * 10000) / 10000);
        px.addEventListener('input', () => { rem.value = px.value.trim() === '' || isNaN(px.value) ? '' : r(px.value / (+base.value || 16)); });
        rem.addEventListener('input', () => { px.value = rem.value.trim() === '' || isNaN(rem.value) ? '' : r(rem.value * (+base.value || 16)); });
        base.addEventListener('input', () => px.dispatchEvent(new Event('input')));
        const boxes = [['Decimal', 10], ['Binary', 2], ['Hex', 16], ['Octal', 8]].map(([name, radix]) => ({ name, radix, el: input(name) }));
        const msg = note();
        boxes.forEach((b) => b.el.addEventListener('input', () => {
          const v = b.el.value.trim().toLowerCase();
          const ok = v && [...v].every((ch) => { const dgt = parseInt(ch, 36); return !isNaN(dgt) && dgt < b.radix; });
          say(msg, v && !ok ? 'That is not a ' + b.name.toLowerCase() + ' number.' : '', true);
          let n = 0n;
          if (ok) [...v].forEach((ch) => { n = n * BigInt(b.radix) + BigInt(parseInt(ch, 36)); });
          boxes.forEach((o) => { if (o !== b) o.el.value = ok ? n.toString(o.radix) : ''; });
        }));
        el.append(h('h3', {}, 'CSS units'), h('div', { class: 'two' }, label('Pixels (px)', px), label('rem', rem), label('Root font size', base)),
          h('h3', {}, 'Number bases'), h('div', { class: 'two' }, boxes.map((b) => label(b.name, b.el))), msg);
      },
    },
    {
      id: 'diff', name: 'Text compare', desc: 'Paste two versions of text or code and see which lines changed.',
      make(el) {
        const a = area('Old version', 8), b = area('New version', 8), view = h('div', { class: 'answer diff' }), msg = note();
        const go = () => {
          const A = a.value.split('\n'), B = b.value.split('\n');
          view.textContent = '';
          if (!a.value && !b.value) { say(msg, ''); return; }
          if (A.length * B.length > 4e6) { say(msg, 'These texts are too long to compare here.', true); return; }
          const w = B.length + 1, t = new Uint32Array((A.length + 1) * w);
          for (let i = A.length - 1; i >= 0; i--) for (let j = B.length - 1; j >= 0; j--) t[i * w + j] = A[i] === B[j] ? t[(i + 1) * w + j + 1] + 1 : Math.max(t[(i + 1) * w + j], t[i * w + j + 1]);
          let i = 0, j = 0, add = 0, del = 0;
          const line = (cls, sign, text) => view.append(h('div', { class: cls }, sign + ' ' + text));
          while (i < A.length || j < B.length) {
            if (i < A.length && j < B.length && A[i] === B[j]) { line('', ' ', A[i]); i++; j++; }
            else if (j < B.length && (i === A.length || t[i * w + j + 1] > t[(i + 1) * w + j])) { line('add', '+', B[j++]); add++; }
            else { line('del', '−', A[i++]); del++; }
          }
          say(msg, add || del ? add + ' added, ' + del + ' removed' : 'Both texts are the same.');
        };
        a.addEventListener('input', go); b.addEventListener('input', go);
        el.append(h('div', { class: 'two' }, label('Old', a), label('New', b)), msg, view);
      },
    },
  ];

  /* each tool has its own page, /tools/<page>/; old links such as /tools/#json still work */
  const pageOf = (id) => (PAGES.find((x) => x[0] === id) || [])[1];
  const legacy = TOOLS.find((x) => x.id === location.hash.slice(1));
  if (legacy && pageOf(legacy.id)) { location.replace('/tools/' + pageOf(legacy.id) + '/'); return; }
  const nav = $('#tool-nav'), panel = $('#tool-panel');
  if (!nav || !panel) return;
  const order = PAGES.map((x) => TOOLS.find((t) => t.id === x[0])).filter(Boolean);
  const t = TOOLS.find((x) => x.id === panel.dataset.tool) || order[0];
  order.forEach((x) => nav.append(h('a', { href: '/tools/' + pageOf(x.id) + '/', class: x === t ? 'is-on' : '', 'aria-current': x === t ? 'page' : false }, x.name)));
  const on = nav.querySelector('.is-on');
  if (on) nav.scrollLeft = on.offsetLeft - nav.offsetLeft - 8;
  panel.append(h('p', { class: 'dlg-note' }, t.desc));
  t.make(panel);
  window.Saral.track('tool', { name: t.id });
})();
