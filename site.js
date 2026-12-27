/* Shared by every SaralPad page: theme, side navigation, toast, code history, account button,
   search (Ctrl+K), analytics, ads, typing suggestions, space cleaner and zip files. */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  let lastQuotaWarn = 0;
  const QUOTA_BYTES = 5 * 1024 * 1024; // typical browser localStorage limit (~5 MB)
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) {
      try { localStorage.setItem(k, JSON.stringify(v)); return true; }
      catch (e) {
        if (e && (e.name === 'QuotaExceededError' || e.code === 22 || e.code === 1014)) {
          if (Date.now() - lastQuotaWarn > 8000) {
            lastQuotaWarn = Date.now();
            try { toast('Browser storage is full (~5 MB). Open Projects → Free up space, or sign in to sync.'); } catch { /* ignore */ }
          }
        }
        return false;
      }
    },
    remove(k) { try { localStorage.removeItem(k); } catch { /* ignore */ } },
    usage() {
      let used = 0;
      const byKey = {};
      try {
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          const v = localStorage.getItem(k) || '';
          const b = (k.length + v.length) * 2; // UTF-16 bytes approx
          used += b;
          byKey[k] = b;
        }
      } catch { /* ignore */ }
      return { used, quota: QUOTA_BYTES, pct: Math.min(100, Math.round((used / QUOTA_BYTES) * 100)), byKey };
    },
  };
  /* Prevent User A's local synced cache from leaking into User B's account on a shared browser. */
  function isolateUser(uid) {
    if (!uid) return false;
    const prev = store.get('saral.ownerUid', '');
    if (prev && prev !== uid) {
      ['saral.projects', 'saral.project', 'saral.projects.del', 'saral.history', 'saral.history.del', 'saral.snaps', 'saral.code'].forEach((k) => store.remove(k));
      try {
        const drop = [];
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k && k.startsWith('saral.draft.')) drop.push(k);
        }
        drop.forEach((k) => store.remove(k));
      } catch { /* ignore */ }
      store.set('saral.ownerUid', uid);
      return true;
    }
    if (!prev) store.set('saral.ownerUid', uid);
    return false;
  }
  const config = window.SARAL_CONFIG || {};
  const emulator = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && new URLSearchParams(location.search).has('emu');
  const cloudOn = !!config.firebase || emulator;
  const adPreview = new URLSearchParams(location.search).has('adpreview');

  const LANGS = {
    web: { name: 'HTML, CSS & JS', path: '/' },
    python: { name: 'Python', path: '/python/' },
    java: { name: 'Java', path: '/java/' },
    dart: { name: 'Dart', path: '/dart/' },
    c: { name: 'C', path: '/c/' },
    cpp: { name: 'C++', path: '/cpp/' },
  };
  /* id, page, name, words people search for. The tools page reads this list too. */
  const TOOLS = [
    ['json', 'json-formatter', 'JSON formatter', 'json validator minify beautify'],
    ['spaces', 'remove-extra-spaces', 'Remove extra spaces', 'whitespace trim blank lines clean text'],
    ['diff', 'text-compare', 'Text compare', 'diff difference two texts'],
    ['regex', 'regex-tester', 'Regex tester', 'regular expression match'],
    ['base64', 'base64', 'Base64', 'encode decode'],
    ['url', 'url-encode', 'URL encode / decode', 'percent encoding query string'],
    ['color', 'color-contrast', 'Colour and contrast', 'hex rgb hsl color picker wcag'],
    ['time', 'timestamp', 'Timestamp converter', 'unix epoch date time'],
    ['hash', 'hash-generator', 'Hash generator', 'sha256 sha1 sha512 checksum'],
    ['random', 'uuid-password', 'UUID and password', 'random generator guid'],
    ['text', 'text-case', 'Text case and counter', 'word count character count camelcase snake case uppercase'],
    ['jwt', 'jwt-decoder', 'JWT decoder', 'json web token'],
    ['units', 'px-rem', 'px, rem and number bases', 'pixel rem binary hex octal converter'],
  ];

  /* ── theme ── */
  document.documentElement.dataset.theme = store.get('saral.theme', null) || (window.matchMedia && matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');

  /* ── toast (pages with their own toast keep using it) ── */
  let toastTimer;
  function toast(msg, actionLabel, action) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = '';
    const text = document.createElement('span'); text.textContent = msg; el.append(text);
    if (actionLabel) {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = actionLabel;
      b.onclick = () => { el.classList.remove('show'); action(); };
      el.append(b);
    }
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), actionLabel ? 7000 : 2400);
  }

  /* ── share links: text → deflate → base64url ── */
  const toB64 = (bytes) => { let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const fromB64 = (str) => Uint8Array.from(atob(str.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
  const pipe = (bytes, stream) => new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer().then((b) => new Uint8Array(b));
  async function pack(value) {
    const raw = new TextEncoder().encode(JSON.stringify(value));
    if (typeof CompressionStream === 'function') return 'z=' + toB64(await pipe(raw, new CompressionStream('deflate-raw')));
    return 'b=' + toB64(raw);
  }
  async function unpack(hash) {
    const m = /^#?([zb])=(.+)$/.exec(hash || '');
    if (!m) return null;
    try {
      let bytes = fromB64(m[2]);
      if (m[1] === 'z') bytes = await pipe(bytes, new DecompressionStream('deflate-raw'));
      return JSON.parse(new TextDecoder().decode(bytes));
    } catch { return null; }
  }

  /* ── zip files (no compression when writing; reads stored and deflated entries) ── */
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = (b) => { let c = ~0; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return ~c >>> 0; };
  /* files: [{ name: 'folder/file.txt', text }] → Blob */
  function zip(files) {
    const enc = new TextEncoder(), parts = [], central = [];
    const d = new Date(), time = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
    const date = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    let offset = 0;
    for (const f of files) {
      const name = enc.encode(f.name), data = typeof f.text === 'string' ? enc.encode(f.text) : f.text, crc = crc32(data);
      const head = (sig, extra) => {
        const b = new DataView(new ArrayBuffer(extra ? 46 : 30));
        let p = 0;
        const u32 = (v) => { b.setUint32(p, v, true); p += 4; }, u16 = (v) => { b.setUint16(p, v, true); p += 2; };
        u32(sig); if (extra) u16(20);
        u16(20); u16(0x0800); u16(0); u16(time); u16(date); u32(crc); u32(data.length); u32(data.length); u16(name.length); u16(0);
        if (extra) { u16(0); u16(0); u16(0); u32(0); u32(offset); }
        return new Uint8Array(b.buffer);
      };
      const local = head(0x04034b50, false);
      parts.push(local, name, data);
      central.push(head(0x02014b50, true), name);
      offset += local.length + name.length + data.length;
    }
    const size = central.reduce((n, b) => n + b.length, 0);
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true);
    end.setUint32(12, size, true); end.setUint32(16, offset, true);
    return new Blob([...parts, ...central, new Uint8Array(end.buffer)], { type: 'application/zip' });
  }
  /* ArrayBuffer → [{ name, text }] for text files */
  async function unzip(buf) {
    const v = new DataView(buf), bytes = new Uint8Array(buf), dec = new TextDecoder();
    let e = buf.byteLength - 22;
    while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
    if (e < 0) throw new Error('This is not a zip file.');
    const count = v.getUint16(e + 10, true);
    let p = v.getUint32(e + 16, true);
    const out = [];
    for (let i = 0; i < count; i++) {
      if (v.getUint32(p, true) !== 0x02014b50) break;
      const method = v.getUint16(p + 10, true), csize = v.getUint32(p + 20, true);
      const nlen = v.getUint16(p + 28, true), xlen = v.getUint16(p + 30, true), clen = v.getUint16(p + 32, true), at = v.getUint32(p + 42, true);
      const name = dec.decode(bytes.subarray(p + 46, p + 46 + nlen));
      p += 46 + nlen + xlen + clen;
      if (name.endsWith('/') || !/\.(html?|css|js|mjs|json|txt|md|svg)$/i.test(name)) continue;
      const start = at + 30 + v.getUint16(at + 26, true) + v.getUint16(at + 28, true);
      let data = bytes.subarray(start, start + csize);
      if (method === 8) data = await pipe(data, new DecompressionStream('deflate-raw'));
      else if (method !== 0) continue;
      out.push({ name, text: dec.decode(data) });
    }
    return out;
  }
  function downloadBlob(blob, name) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }

  /* ── remove extra spaces but keep the normal single space between words ──
     opts: inner (runs of spaces → one), ends (trailing spaces), blank ('keep' | 'one' | 'none'),
     indent (also remove the spaces at the start of lines), code ('html' | 'css' | 'js' | '' to protect strings and <pre>) */
  function cleanSpaces(text, opts = {}) {
    const o = { inner: true, ends: true, blank: 'one', indent: false, code: '', ...opts };
    const keep = []; // parts that must not change: <pre>/<textarea> blocks, and strings in code
    const hold = (m) => { keep.push(m); return '\u0000' + (keep.length - 1) + '\u0000'; };
    let t = text.replace(/\r\n?/g, '\n');
    if (o.code === 'html') t = t.replace(/<(pre|textarea|script)\b[\s\S]*?<\/\1>/gi, hold);
    if (o.code === 'js' || o.code === 'css') t = t.replace(/`(?:\\[\s\S]|[^`\\])*`|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g, hold);
    let lines = t.split('\n').map((line) => {
      let lead = /^[ \t]*/.exec(line)[0], rest = line.slice(lead.length);
      if (o.inner) rest = rest.replace(/[ \t]{2,}|\t/g, ' ');
      if (o.ends) rest = rest.replace(/[ \t]+$/, '');
      if (o.indent) lead = '';
      return rest ? lead + rest : '';
    });
    if (o.blank === 'none') lines = lines.filter((l) => l !== '');
    else if (o.blank === 'one') lines = lines.filter((l, i) => l !== '' || (i > 0 && lines[i - 1] !== ''));
    while (lines.length && lines[0] === '') lines.shift();
    while (lines.length && lines[lines.length - 1] === '') lines.pop();
    return lines.join('\n').replace(/\u0000(\d+)\u0000/g, (_, i) => keep[+i]);
  }

  /* ── code history: kept in this browser, and in the user's account when signed in ── */
  const HKEY = 'saral.history', DKEY = 'saral.history.del', HMAX = 100;
  const listeners = [];
  const history = {
    list: () => store.get(HKEY, []),
    get: (id) => history.list().find((x) => x.id === id),
    onChange: (fn) => listeners.push(fn),
    _write(items, quiet) {
      items.sort((a, b) => b.at - a.at);
      store.set(HKEY, items.slice(0, HMAX));
      if (!quiet) listeners.forEach((fn) => fn());
    },
    /* code is a string, or {html,css,js} for the web editor */
    add(lang, code, stdin) {
      const text = typeof code === 'string' ? code : [code.html, code.css, code.js].join('\n');
      if (!text.trim()) return null;
      const items = history.list();
      const body = JSON.stringify([code, stdin || '']);
      let item = items.find((x) => x.lang === lang && JSON.stringify([x.code, x.stdin || '']) === body);
      if (item) item.at = Date.now();
      else {
        const heading = typeof code === 'string' ? null : /<(?:title|h1)[^>]*>([^<]{2,})</i.exec(code.html);
        const first = heading ? heading[1].trim() : text.split('\n').map((l) => l.trim()).find((l) => l && !/^(<!|<\/?(html|head|body|meta)|import |#include|package |using |\/\/|#|\/\*)/i.test(l)) || text.trim().split('\n')[0];
        item = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8), lang, code, stdin: stdin || '', title: first.slice(0, 80), at: Date.now() };
        items.push(item);
      }
      history._write(items);
      if (S.cloud && S.user) S.cloud.saveHistory(item).catch(() => {});
      return item;
    },
    remove(id) {
      history._write(history.list().filter((x) => x.id !== id));
      if (S.cloud && S.user) S.cloud.deleteHistory(id).catch(() => {});
      else if (cloudOn) store.set(DKEY, [...store.get(DKEY, []), id].slice(-200));
    },
    /* auto-delete: 0 keeps everything, otherwise code older than this many days is removed */
    keepDays: () => store.get('saral.keepDays', 0),
    setKeepDays(days) { store.set('saral.keepDays', days); return history.prune(); },
    prune() {
      const days = history.keepDays();
      if (!days) return 0;
      const cut = Date.now() - days * 864e5;
      const old = history.list().filter((x) => x.at < cut);
      old.forEach((x) => history.remove(x.id));
      const snaps = store.get('saral.snaps', []);
      const fresh = snaps.filter((s) => s.t >= cut);
      if (fresh.length !== snaps.length) store.set('saral.snaps', fresh);
      return old.length + snaps.length - fresh.length;
    },
    /* called by cloud.js after sign-in: two-way merge by id */
    async sync() {
      if (!S.cloud || !S.user) return;
      const gone = store.get(DKEY, []);
      await Promise.all(gone.map((id) => S.cloud.deleteHistory(id).catch(() => {})));
      store.set(DKEY, []);
      const remote = (await S.cloud.loadHistory()).filter((x) => !gone.includes(x.id));
      const local = history.list();
      const byId = new Map(remote.map((x) => [x.id, x]));
      const push = [];
      local.forEach((x) => { const r = byId.get(x.id); if (!r || r.at < x.at) { byId.set(x.id, x); push.push(x); } });
      history._write([...byId.values()]);
      await Promise.all(push.map((x) => S.cloud.saveHistory(x).catch(() => {})));
      history.prune();
    },
    open(item) { location.href = (LANGS[item.lang] || LANGS.web).path + '#h=' + item.id; },
  };

  /* ── analytics: Google Analytics 4 (visitors, pages, countries, devices, feature use)
        and Microsoft Clarity (heatmaps of where people click and tap, session replays) ── */
  const AN = config.analytics || {};
  if (AN.ga4) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', AN.ga4);
    const s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(AN.ga4);
    document.head.append(s);
  }
  if (AN.clarity) {
    window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
    const s = document.createElement('script'); s.async = true; s.src = 'https://www.clarity.ms/tag/' + encodeURIComponent(AN.clarity);
    document.head.append(s);
  }
  const pageKind = () => document.body && (document.body.dataset.lang || document.body.dataset.page) || (location.pathname === '/' ? 'web' : location.pathname.split('/')[1] || 'home');
  function track(name, params) {
    const p = { page: pageKind(), ...(params || {}) };
    try {
      if (window.gtag) window.gtag('event', name, p);
      if (window.clarity) window.clarity('event', name + (p.name ? ':' + p.name : ''));
    } catch { /* analytics must never break the page */ }
  }

  /* ── ads: slots are <div data-ad="top|top2|bottom|content|side">, filled from config.ads ── */
  const ADS = config.ads || {};
  const adHost = ADS.host || 'https://bauval.org/22/';
  const pickUnit = (name) => ((ADS.slots || {})[name] || []).find((u) => u && u.key && (!u.min || innerWidth >= u.min) && (!u.max || innerWidth <= u.max));
  let adQueue = Promise.resolve();
  function loadAd(el, unit) { // one unit at a time: the network script reads window.atOptions when it runs
    adQueue = adQueue.then(() => new Promise((done) => {
      el.textContent = '';
      el.classList.remove('ad-none');
      el.style.minHeight = unit.h + 'px';
      el._adUnit = unit; el._adShown = Date.now(); el._adSeen = 0;
      window.atOptions = { key: unit.key, format: 'iframe', height: unit.h, width: unit.w, params: {} };
      const s = document.createElement('script');
      s.src = adHost + unit.key;
      s.setAttribute('data-cfasync', 'false');
      s.onload = s.onerror = () => setTimeout(done, 30);
      setTimeout(done, 5000);
      // reserve the space so the page does not jump, but give it back if no ad arrives (ad blockers)
      setTimeout(() => {
        if (el.querySelector('iframe, ins, img, div')) { track('ad_loaded', { name: el.dataset.ad || 'popup' }); return; }
        el.style.minHeight = ''; el.classList.add('ad-none');
        track('ad_blocked', { name: el.dataset.ad || 'popup' });
        const bar = el.closest('.ad-sticky');
        if (bar) { bar.hidden = true; document.body.classList.remove('has-sticky'); }
      }, 7000);
      el.append(s);
    }));
  }
  function loadNative(el) {
    const nat = ADS.native;
    if (!nat || !nat.id || !/^https:/.test(nat.src || '')) { el.classList.add('ad-none'); return; }
    el.textContent = '';
    el.classList.remove('ad-none');
    const holder = document.createElement('div');
    holder.id = nat.id;
    const s = document.createElement('script');
    s.async = true; s.src = nat.src; s.setAttribute('data-cfasync', 'false'); s.setAttribute('fetchpriority', 'high');
    el.append(s, holder);
    setTimeout(() => {
      if (holder.children.length || holder.textContent.trim()) { track('ad_loaded', { name: 'native' }); return; }
      el.classList.add('ad-none'); track('ad_blocked', { name: 'native' });
    }, 7000);
  }
  function fillAds() {
    const seenKeys = new Map();
    $$('[data-ad]').forEach((el) => {
      const name = el.dataset.ad;
      if (name === 'native') { loadNative(el); return; }
      const u = pickUnit(name);
      if (!u) return;
      if (adPreview && seenKeys.has(u.key)) console.warn('[SaralPad ads] Duplicate unit key reused on "' + seenKeys.get(u.key) + '" and "' + name + '" — create a separate Adsterra unit for each slot.');
      else seenKeys.set(u.key, name);
      loadAd(el, u);
    });
    const fullPath = location.pathname + location.search;
    const skipScripts = (ADS.skipScriptsOn || []).some((p) => fullPath.includes(p));
    if (!skipScripts) {
      (ADS.scripts || []).filter((src) => /^https:/.test(src)).forEach((src) => { const s = document.createElement('script'); s.src = src; s.async = true; s.setAttribute('data-cfasync', 'false'); document.body.append(s); });
    }
    const sticky = $('#ad-sticky');
    if (sticky && (pickUnit(sticky.querySelector('[data-ad]').dataset.ad) || adPreview)) {
      sticky.hidden = false;
      document.body.classList.add('has-sticky');
      sticky.querySelector('.ad-close').onclick = () => { sticky.remove(); document.body.classList.remove('has-sticky'); track('ad_close', { name: 'sticky' }); };
    }
    startRefresh();
  }

  /* Ads change on their own (config.ads.refresh). A slot gets a new ad only after it has been
     on screen for `every` seconds while the tab is open and the visitor is active, at most
     `max` times per page view. Slots that are off screen, hidden or blocked are never reloaded. */
  const REF = { every: 60, max: 20, ...(ADS.refresh || {}) };
  let lastActive = Date.now();
  ['pointermove', 'pointerdown', 'keydown', 'scroll', 'touchstart', 'wheel'].forEach((t) => addEventListener(t, () => { lastActive = Date.now(); }, { capture: true, passive: true }));
  function startRefresh() {
    if (ADS.refresh === false || !REF.every || !window.IntersectionObserver) return;
    const every = Math.max(30, REF.every); // never faster than every 30 seconds
    const slots = $$('[data-ad]').filter((el) => el.dataset.ad !== 'native' && pickUnit(el.dataset.ad));
    if (!slots.length) return;
    const seen = new Map();
    const io = new IntersectionObserver((list) => list.forEach((en) => seen.set(en.target, en.intersectionRatio >= 0.5)), { threshold: [0, 0.5, 1] });
    slots.forEach((el) => { el._adCount = 0; io.observe(el); });
    const STEP = 5;
    setInterval(() => {
      if (document.hidden || Date.now() - lastActive > 90000) return;
      slots.forEach((el) => {
        if (!seen.get(el) || !el.isConnected || el.classList.contains('ad-none') || el._adCount >= REF.max) return;
        if (el.closest('[hidden]') || !el.offsetParent) return;
        el._adSeen = (el._adSeen || 0) + STEP;
        if (el._adSeen < every) return;
        const unit = pickUnit(el.dataset.ad); // the screen may have changed size since the last ad
        if (!unit) return;
        el._adCount++;
        loadAd(el, unit);
        track('ad_refresh', { name: el.dataset.ad });
      });
    }, STEP * 1000);
  }

  /* A friendly break reminder with an ad: "close your eyes for 5 seconds". It waits until the
     visitor stops typing, never covers an open dialog, and shows at most once every `every` seconds.
     The tip shows even when the ad does not load. */
  const POP = { firstAfter: 60, every: 300, skipAfter: 5, ...(ADS.popup || {}) };
  const TIPS = [
    ['👀', 'Close your eyes', 'Shut your eyes and take a slow, deep breath. Let them rest.'],
    ['🌳', 'Look far away', 'Look at something about 6 metres (20 feet) away. Your eyes relax when they focus far.'],
    ['🧘', 'Sit up straight', 'Drop your shoulders, straighten your back and put both feet on the floor.'],
    ['💧', 'Sip some water', 'Have a little water. Your brain works better when you are not thirsty.'],
    ['🙆', 'Stretch a little', 'Lift your arms above your head and stretch. Roll your neck slowly.'],
    ['😌', 'Blink slowly', 'Blink 10 times, slowly. Staring at a screen makes us blink less and dries the eyes.'],
  ];
  let lastKey = 0;
  addEventListener('keydown', () => { lastKey = Date.now(); }, true);
  function popupAd(force) {
    const unit = pickUnit('popup');
    if (!unit || $('.adpop')) return;
    if (!force) {
      const busy = Date.now() - lastKey < 6000 || document.hidden || $('dialog[open]') || document.body.classList.contains('dragging');
      if (busy || Date.now() - store.get('saral.adpop', 0) < POP.every * 1000) return;
    }
    store.set('saral.adpop', Date.now());
    const n = (store.get('saral.tip', -1) + 1) % TIPS.length;
    store.set('saral.tip', n);
    const [icon, title, text] = TIPS[n];
    const box = document.createElement('div');
    box.className = 'adpop';
    box.tabIndex = -1;
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'brk-title');
    box.setAttribute('aria-describedby', 'brk-message');
    const panel = document.createElement('div'); panel.className = 'adpop-box';
    const header = document.createElement('div'); header.className = 'brk';
    const ring = document.createElement('div'); ring.className = 'brk-ring';
    const iconEl = document.createElement('span'); iconEl.textContent = icon; ring.append(iconEl);
    const copy = document.createElement('div');
    const eyebrow = document.createElement('small'); eyebrow.textContent = 'Time for a short break';
    const heading = document.createElement('h3'); heading.id = 'brk-title'; heading.textContent = title;
    const message = document.createElement('p'); message.id = 'brk-message'; message.textContent = text;
    copy.append(eyebrow, heading, message); header.append(ring, copy);
    const adWrap = document.createElement('div'); adWrap.className = 'adpop-ad-wrap';
    const adLabel = document.createElement('small'); adLabel.className = 'adpop-label'; adLabel.textContent = 'Advertisement';
    const ad = document.createElement('div'); ad.className = 'adpop-ad';
    adWrap.append(adLabel, ad);
    const done = document.createElement('button'); done.className = 'btn primary brk-done'; done.type = 'button'; done.disabled = true;
    panel.append(header, adWrap, done); box.append(panel);
    const previousFocus = document.activeElement;
    document.body.append(box);
    box.focus();
    let left = POP.skipAfter;
    const close = () => {
      box.remove(); removeEventListener('keydown', onKey, true);
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus();
      track('break_done');
    };
    const onKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); if (!done.disabled) close(); } };
    addEventListener('keydown', onKey, true);
    const tick = () => {
      if (!box.isConnected) return;
      if (left > 0) { done.textContent = 'Relax… ' + left; left--; setTimeout(tick, 1000); return; }
      done.textContent = 'Back to coding ✓'; done.disabled = false; done.focus();
    };
    tick();
    done.onclick = close;
    loadAd(ad, unit);
    track('break_popup', { name: title });
  }
  function startPopups() {
    if (!pickUnit('popup')) return;
    const start = Date.now();
    setInterval(() => { if (Date.now() - start >= POP.firstAfter * 1000) popupAd(false); }, 5000);
  }

  /* ── typing suggestions for CodeMirror editors ── */
  const KW = {
    js: 'const let var function return if else for while do switch case break continue new class extends async await try catch finally throw typeof instanceof true false null undefined this import export default of in document window console log error warn querySelector querySelectorAll getElementById getElementsByClassName addEventListener removeEventListener createElement appendChild append prepend remove textContent innerHTML innerText classList toggle contains style setAttribute getAttribute dataset value checked preventDefault target fetch then json JSON parse stringify setTimeout setInterval clearInterval clearTimeout requestAnimationFrame Math random floor ceil round max min abs Array from isArray map filter reduce forEach find findIndex some every includes indexOf push pop shift unshift slice splice sort reverse join split length localStorage sessionStorage getItem setItem removeItem alert prompt confirm Date now getFullYear toLocaleString toFixed toString parseInt parseFloat Number String Boolean Object keys values entries assign Promise resolve all Set Map Symbol trim toUpperCase toLowerCase replace replaceAll startsWith endsWith padStart click submit input change keydown load DOMContentLoaded',
    python: 'False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield print input len range int str float bool list dict set tuple enumerate zip sorted reversed sum min max abs round open type isinstance map filter append extend insert pop remove index count items keys values get split join strip replace format upper lower startswith endswith math random sys self __init__ __name__ __main__',
    java: 'public private protected static final abstract void int long double float boolean char byte short String class interface enum record extends implements new return if else for while do switch case default break continue try catch finally throw throws import package this super null true false System out println print printf Scanner nextInt nextLine nextDouble next hasNext ArrayList LinkedList HashMap HashSet List Map Set Arrays Collections length size add get put remove contains isEmpty Math max min abs sqrt pow Integer parseInt valueOf toString equals compareTo charAt substring StringBuilder append',
    c: 'int char float double void long short unsigned signed struct union enum typedef const static extern return if else for while do switch case default break continue sizeof include define printf scanf puts gets fgets getchar putchar malloc calloc realloc free NULL main stdio stdlib string math strlen strcpy strcat strcmp memset memcpy abs sqrt pow',
    cpp: 'int char float double void long short unsigned bool auto const static struct class public private protected virtual override template typename namespace using std return if else for while do switch case default break continue new delete nullptr true false this include iostream vector string map unordered_map set pair queue stack algorithm cout cin endl getline push_back pop_back emplace_back size empty begin end sort reverse find insert erase front back max min swap make_pair first second',
    dart: 'void main var final const late required int double num String bool List Map Set dynamic Object class abstract extends implements with mixin enum return if else for in while do switch case default break continue new import library async await Future Stream yield true false null this super print toString length add addAll remove contains isEmpty isNotEmpty map where toList forEach join split trim parse tryParse stdin readLineSync dart:io dart:math',
    css: '',
  };
  const MEMBERS = 'log error warn addEventListener querySelector querySelectorAll getElementById textContent innerHTML classList add remove toggle contains style value length push pop map filter forEach find includes join split slice replace trim toUpperCase toLowerCase then catch json append appendChild setAttribute getAttribute dataset preventDefault target focus click';
  const lists = {};
  const words = (k) => lists[k] || (lists[k] = KW[k].split(' ').filter(Boolean));
  function wordHint(cm, kind) {
    const C = window.CodeMirror, cur = cm.getCursor(), line = cm.getLine(cur.line);
    if (/string|comment/.test(cm.getTokenTypeAt(cur) || '')) return null;
    let start = cur.ch;
    while (start && /[\w$]/.test(line[start - 1])) start--;
    const word = line.slice(start, cur.ch), member = line[start - 1] === '.';
    if (!word && !member) return null;
    const seen = new Set(), list = [];
    const offer = (w) => { if (w !== word && w.startsWith(word) && !seen.has(w)) { seen.add(w); list.push(w); } };
    (member && kind === 'js' ? MEMBERS.split(' ') : words(kind)).forEach(offer);
    const text = cm.getValue().slice(0, 60000), re = /[A-Za-z_$][\w$]{2,}/g;
    let m;
    while ((m = re.exec(text)) && list.length < 60) offer(m[0]);
    if (!list.length) return null;
    return { list: list.slice(0, 40), from: C.Pos(cur.line, start), to: cur };
  }
  function webHint(cm, opts) {
    const C = window.CodeMirror, tok = cm.getTokenAt(cm.getCursor());
    const inner = C.innerMode(cm.getMode(), tok.state).mode.name;
    if (inner === 'javascript') return wordHint(cm, 'js');
    if (inner === 'css') return C.hint.css && C.hint.css(cm, opts);
    return C.hint.html && C.hint.html(cm, opts);
  }
  const hintsOn = () => store.get('saral.hints', true);
  /* kind: 'html' | 'css' | 'js' | a language id from LANGS */
  function hints(cm, kind) {
    const C = window.CodeMirror;
    if (!C || !C.showHint || !cm.on) return;
    const fn = kind === 'html' ? webHint : kind === 'css' ? (c, o) => C.hint.css && C.hint.css(c, o) : (c) => wordHint(c, kind);
    cm.on('inputRead', (c, ch) => {
      if (!hintsOn() || ch.origin !== '+input' || ch.text.length > 1 || (c.state.completionActive && c.state.completionActive.widget)) return;
      if (!/^[\w<.$:-]$/.test(ch.text[0])) return;
      clearTimeout(c._hintTimer);
      c._hintTimer = setTimeout(() => c.showHint({ hint: fn, completeSingle: false, closeCharacters: /[\s()[\]{};>,=]/ }), 80);
    });
    cm.setOption('extraKeys', { ...(cm.getOption('extraKeys') || {}), 'Ctrl-Space': (c) => c.showHint({ hint: fn, completeSingle: false }) });
  }

  /* ── search: Ctrl+K anywhere ── */
  const sources = [];
  function baseItems() {
    const items = [
      ...Object.entries(LANGS).map(([id, l]) => ({ group: 'Pages', title: id === 'web' ? 'HTML, CSS & JS editor' : l.name + ' compiler', sub: 'Write and run ' + l.name + ' code', href: l.path, keys: id })),
      ...TOOLS.map(([id, slug, name, keys]) => ({ group: 'Tools', title: name, sub: 'Developer tool', href: '/tools/' + slug + '/', keys })),
      { group: 'Pages', title: 'Compare two HTML codes', sub: 'Two codes and their outputs side by side', href: '/compare/', keys: 'diff compare output side by side' },
      { group: 'Pages', title: 'My code', sub: 'Everything you ran or saved', href: '/history/', keys: 'history saved snapshots old code' },
      { group: 'Pages', title: 'About and contact', href: '/about.html', keys: 'help feedback bug' },
      { group: 'Pages', title: 'Privacy policy', href: '/privacy.html', keys: 'cookies data' },
    ];
    if (cloudOn) items.push({ group: 'Pages', title: 'Blog', sub: 'Posts by students and developers', href: '/blog/', keys: 'articles posts write' },
      { group: 'Pages', title: 'Write a blog post', href: '/blog/?write', keys: 'new article publish' });
    items.push({ group: 'Settings', title: 'Light / dark theme', run: () => { const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = t; store.set('saral.theme', t); }, keys: 'dark mode colour' },
      { group: 'Settings', title: (hintsOn() ? 'Turn off' : 'Turn on') + ' suggestions while typing', run: () => { store.set('saral.hints', !hintsOn()); toast('Suggestions ' + (hintsOn() ? 'on' : 'off')); }, keys: 'autocomplete hints' });
    history.list().forEach((x) => items.push({ group: 'My code', title: x.title || 'Untitled', sub: (LANGS[x.lang] || LANGS.web).name, run: () => history.open(x), keys: typeof x.code === 'string' ? x.code.slice(0, 400) : (x.code.html || '').slice(0, 400), low: true }));
    return items;
  }
  let pal, palList, palIn, palItems = [], palPos = 0;
  function palPaint() {
    const q = palIn.value.trim().toLowerCase(), parts = q.split(/\s+/).filter(Boolean);
    const all = [...sources.flatMap((fn) => { try { return fn() || []; } catch { return []; } }), ...baseItems()];
    palItems = all.map((it) => {
      const title = it.title.toLowerCase(), text = title + ' ' + (it.sub || '').toLowerCase() + ' ' + (it.keys || '').toLowerCase() + ' ' + it.group.toLowerCase();
      if (parts.some((p) => !text.includes(p))) return null;
      const score = !q ? 0 : title.startsWith(q) ? 0 : title.includes(q) ? 1 : parts.every((p) => title.includes(p)) ? 2 : 3;
      return { it, score: score + (it.low ? 2 : 0) };
    }).filter(Boolean).filter((x) => q || !x.it.low).sort((a, b) => a.score - b.score).slice(0, 40).map((x) => x.it);
    palList.textContent = '';
    palPos = Math.min(palPos, Math.max(0, palItems.length - 1));
    let group = '';
    palItems.forEach((it, i) => {
      if (it.group !== group) { group = it.group; const g = document.createElement('div'); g.className = 'pal-group'; g.textContent = group; palList.append(g); }
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'pal-item' + (i === palPos ? ' is-on' : '');
      b.id = 'pal-' + i; b.setAttribute('role', 'option'); b.setAttribute('aria-selected', String(i === palPos));
      const t = document.createElement('strong'); t.textContent = it.title;
      b.append(t);
      if (it.sub || it.hint) { const s = document.createElement('small'); s.textContent = it.hint || it.sub; b.append(s); }
      b.onclick = () => palGo(i);
      b.onmousemove = () => { if (palPos !== i) { palPos = i; palMark(); } };
      palList.append(b);
    });
    if (!palItems.length) { const p = document.createElement('p'); p.className = 'pal-empty'; p.textContent = 'Nothing found for "' + palIn.value.trim() + '"'; palList.append(p); }
    palIn.setAttribute('aria-activedescendant', palItems.length ? 'pal-' + palPos : '');
  }
  function palMark() {
    $$('.pal-item', palList).forEach((b, i) => { b.classList.toggle('is-on', i === palPos); b.setAttribute('aria-selected', String(i === palPos)); });
    const on = $('#pal-' + palPos); if (on) on.scrollIntoView({ block: 'nearest' });
    palIn.setAttribute('aria-activedescendant', on ? on.id : '');
  }
  function palGo(i) {
    const it = palItems[i];
    if (!it) return;
    track('search', { q: palIn.value.trim().slice(0, 60), name: it.title.slice(0, 60) });
    pal.close();
    if (it.run) it.run(); else location.href = it.href;
  }
  function openSearch() {
    if (!pal) {
      pal = document.createElement('dialog');
      pal.className = 'dlg pal';
      pal.setAttribute('aria-label', 'Search SaralPad');
      pal.innerHTML = '<input class="field pal-in" type="text" role="combobox" aria-expanded="true" aria-controls="pal-list" aria-autocomplete="list" placeholder="Search tools, languages, actions and your code…" spellcheck="false"><div class="pal-list" id="pal-list" role="listbox"></div><p class="fine">↑ ↓ to move · Enter to open · Esc to close</p>';
      document.body.append(pal);
      palIn = $('.pal-in', pal); palList = $('.pal-list', pal);
      palIn.addEventListener('input', () => { palPos = 0; palPaint(); });
      palIn.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown') { e.preventDefault(); palPos = Math.min(palItems.length - 1, palPos + 1); palMark(); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); palPos = Math.max(0, palPos - 1); palMark(); }
        else if (e.key === 'Enter') { e.preventDefault(); palGo(palPos); }
      });
      pal.addEventListener('click', (e) => { if (e.target === pal) pal.close(); });
    }
    palIn.value = ''; palPos = 0; palPaint();
    pal.showModal(); palIn.focus();
  }
  addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'k') { e.preventDefault(); e.stopPropagation(); openSearch(); }
  }, true);

  /* ── account button ── */
  function paintAccount() {
    $$('[data-cloud]').forEach((el) => { el.hidden = !cloudOn; });
    const btn = $('#account');
    if (!btn) return;
    btn.hidden = !cloudOn;
    if (!cloudOn) return;
    const u = S.user;
    btn.textContent = u ? (u.name || 'Account').split(' ')[0] : 'Sign in';
    btn.title = u ? 'Signed in as ' + (u.name || u.email || '') + '. Click to sign out.' : 'Sign in to sync your code, projects and write posts';
    btn.classList.toggle('signed', !!u);
  }
  function accountClick() {
    if (!S.cloud) { toast('Still connecting. Try again in a moment.'); return; }
    if (!S.user) { S.cloud.signIn().then(() => track('login')).catch((e) => toast(e && e.code === 'auth/popup-closed-by-user' ? 'Sign-in cancelled' : 'Sign-in did not work. Try again.')); return; }
    if (confirm('Sign out of SaralPad on this device?')) S.cloud.signOut();
  }

  const S = window.Saral = {
    $, $$, store, isolateUser, config, emulator, cloudOn, LANGS, TOOLS, toast, pack, unpack, history,
    zip, unzip, downloadBlob, cleanSpaces, hints, hintsOn, track, popupAd,
    search: { add: (fn) => sources.push(fn), open: openSearch },
    user: null, cloud: null,
    ready: [], // callbacks run when the signed-in state is first known
    setUser(u) { S.user = u; paintAccount(); S.ready.forEach((fn) => fn(u)); },
    paintAccount,
  };

  document.addEventListener('DOMContentLoaded', () => {
    const here = location.pathname.replace(/index\.html$/, '');
    $$('.rail a').forEach((a) => { const p = new URL(a.href).pathname; if (p === here || (p !== '/' && here.startsWith(p))) a.classList.add('is-on'); });
    const y = $('#year'); if (y) y.textContent = new Date().getFullYear();
    if (adPreview) document.documentElement.classList.add('adpreview');
    paintAccount();
    const btn = $('#account');
    if (btn) btn.addEventListener('click', accountClick);
    $$('[data-search]').forEach((b) => b.addEventListener('click', openSearch));
    // count which buttons people use (Run, Share, Format, ...) so the busiest features get the most care
    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-act], [data-track]');
      if (b) track('feature', { name: b.dataset.act || b.dataset.track });
    }, true);
    history.prune();
    if (cloudOn) {
      const s = document.createElement('script');
      s.type = 'module';
      s.src = '/cloud.js';
      document.head.append(s);
    }
    fillAds();
    startPopups();
    if (adPreview && new URLSearchParams(location.search).has('popup')) setTimeout(() => popupAd(true), 500);
  });
})();
