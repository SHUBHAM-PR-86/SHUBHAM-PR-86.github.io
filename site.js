/* Shared by every SaralPad page: theme, side navigation, toast, code history and the account button. */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } },
  };
  const config = window.SARAL_CONFIG || {};
  const emulator = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && new URLSearchParams(location.search).has('emu');
  const cloudOn = !!config.firebase || emulator;

  const LANGS = {
    web: { name: 'HTML, CSS & JS', path: '/' },
    python: { name: 'Python', path: '/python/' },
    java: { name: 'Java', path: '/java/' },
    dart: { name: 'Dart', path: '/dart/' },
    c: { name: 'C', path: '/c/' },
    cpp: { name: 'C++', path: '/cpp/' },
  };

  /* ── theme ── */
  document.documentElement.dataset.theme = store.get('saral.theme', null) || (window.matchMedia && matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');

  /* ── toast (pages with their own toast keep using it) ── */
  let toastTimer;
  function toast(msg, actionLabel, action) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    if (actionLabel) {
      const b = document.createElement('button');
      b.textContent = actionLabel;
      b.onclick = () => { el.classList.remove('show'); action(); };
      el.append(b);
    }
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), actionLabel ? 7000 : 2400);
  }

  /* ── share links: text → deflate → base64url ── */
  const toB64 = (bytes) => { let s = ''; bytes.forEach((b) => { s += String.fromCharCode(b); }); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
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
    },
    open(item) { location.href = (LANGS[item.lang] || LANGS.web).path + '#h=' + item.id; },
  };

  /* ── account button ── */
  function paintAccount() {
    $$('[data-cloud]').forEach((el) => { el.hidden = !cloudOn; });
    const btn = $('#account');
    if (!btn) return;
    btn.hidden = !cloudOn;
    if (!cloudOn) return;
    const u = S.user;
    btn.textContent = u ? (u.name || 'Account').split(' ')[0] : 'Sign in';
    btn.title = u ? 'Signed in as ' + (u.name || u.email || '') + '. Click to sign out.' : 'Sign in to sync your history and write posts';
    btn.classList.toggle('signed', !!u);
  }
  function accountClick() {
    if (!S.cloud) { toast('Still connecting. Try again in a moment.'); return; }
    if (!S.user) { S.cloud.signIn().catch((e) => toast(e && e.code === 'auth/popup-closed-by-user' ? 'Sign-in cancelled' : 'Sign-in did not work. Try again.')); return; }
    if (confirm('Sign out of SaralPad on this device?')) S.cloud.signOut();
  }

  const S = window.Saral = {
    $, $$, store, config, emulator, cloudOn, LANGS, toast, pack, unpack, history,
    user: null, cloud: null,
    ready: [], // callbacks run when the signed-in state is first known
    setUser(u) { S.user = u; paintAccount(); S.ready.forEach((fn) => fn(u)); },
    paintAccount,
  };

  document.addEventListener('DOMContentLoaded', () => {
    const here = location.pathname.replace(/index\.html$/, '');
    $$('.rail a').forEach((a) => { if (new URL(a.href).pathname === here) a.classList.add('is-on'); });
    const y = $('#year'); if (y) y.textContent = new Date().getFullYear();
    if (new URLSearchParams(location.search).has('adpreview')) document.documentElement.classList.add('adpreview');
    paintAccount();
    const btn = $('#account');
    if (btn) btn.addEventListener('click', accountClick);
    if (cloudOn) {
      const s = document.createElement('script');
      s.type = 'module';
      s.src = '/cloud.js';
      document.head.append(s);
    }
  });
})();
