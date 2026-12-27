/* Community blog, Medium style: drafts and publishing, cover images, reading time, likes,
   responses, a reading list, tag pages and author pages. Reading is open to everyone;
   writing, liking and responding need a signed-in account. */
(function () {
  'use strict';
  const S = window.Saral, { $, toast } = S, M = window.SaralMd;
  const root = $('#blog');
  const params = new URLSearchParams(location.search);
  const link = (q) => '/blog/' + (q ? '?' + q : '') + (S.emulator ? (q ? '&' : '?') + 'emu' : '');
  // posts that have their own page (written by build.mjs): id → address
  const PAGES = S.emulator ? {} : window.SARAL_POSTS || {};
  const postLink = (p) => PAGES[p.id] || link('p=' + p.id);
  const staticId = root.dataset.post || '';

  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([k, v]) => {
      if (k === 'class') el.className = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (v != null && v !== false) el.setAttribute(k, v === true ? '' : v);
    });
    kids.flat().forEach((c) => c != null && c !== false && el.append(c));
    return el;
  }
  const when = (ms) => new Date(ms).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  const { readMins, plain, safeUrl } = M;
  const message = (text, ...more) => { root.textContent = ''; root.append(h('p', { class: 'lead' }, text), ...more); };
  const signInBtn = (text) => h('button', { class: 'btn primary', type: 'button', onclick: () => $('#account').click() }, text || 'Sign in with Google');
  const avatar = (photo, name) => (safeUrl(photo) ? h('img', { class: 'avatar', src: photo, alt: '', referrerpolicy: 'no-referrer', loading: 'lazy' }) : h('span', { class: 'avatar' }, (name || '?').trim().charAt(0).toUpperCase()));
  const byline = (p) => h('div', { class: 'byline' },
    avatar(p.photo, p.author),
    h('div', {}, h('a', { href: link('u=' + p.uid) }, p.author), h('small', {}, (p.status === 'draft' ? 'Draft · changed ' + when(p.updatedAt) : when(p.publishedAt)) + ' · ' + readMins(p.body) + ' min read')));

  /* posts are written by other people: blog-md.js escapes all their text and builds the tags itself */
  function render(md) {
    const box = h('div', { class: 'post-body' });
    const out = M.render(md);
    box.innerHTML = out.html;
    box.toc = out.toc;
    return box;
  }
  const card = (p, lead) => h('a', { class: 'post-card' + (lead ? ' is-lead' : ''), href: postLink(p), 'data-id': p.id },
    h('span', { class: 'post-art hue-' + M.hue(p.id) }, safeUrl(p.cover) ? h('img', { src: p.cover, alt: '', loading: 'lazy', referrerpolicy: 'no-referrer' }) : h('b', {}, p.tags && p.tags[0] ? '#' + p.tags[0] : 'SaralPad')),
    h('span', { class: 'post-text' },
      h('small', { class: 'post-by' }, p.author + ' · ' + (p.status === 'draft' ? 'changed ' + when(p.updatedAt) : when(p.publishedAt)), p.status === 'draft' ? h('i', { class: 'draft priv' }, 'Private') : h('i', { class: 'pub' }, 'Public')),
      h('strong', {}, p.title),
      h('span', { class: 'post-sum' }, p.subtitle || plain(p.body).slice(0, 160)),
      h('small', { class: 'post-meta' }, h('b', {}, readMins(p.body) + ' min read'), (p.tags || []).map((t) => h('i', {}, t)), h('em', {}, 'Read →'))));

  function tabs(on) {
    const items = [['', 'Latest'], ['saved', 'Reading list'], ['mine', 'My posts']];
    return h('div', { class: 'blog-top' },
      h('nav', { class: 'seg blog-tabs', 'aria-label': 'Blog sections' }, items.map(([q, label]) => h('a', { href: link(q), class: on === q ? 'is-on' : '', 'aria-current': on === q ? 'page' : null }, label))),
      h('a', { class: 'btn primary', href: link('write') }, '✎ Write'));
  }

  /* ── lists: latest, a tag, an author, my posts, reading list ── */
  async function showList() {
    const tag = params.get('tag'), author = params.get('u'), own = params.has('mine'), saved = params.has('saved');
    if ((own || saved) && !S.user) { root.textContent = ''; root.append(tabs(own ? 'mine' : 'saved'), h('p', { class: 'lead' }, own ? 'Sign in to see and write your posts.' : 'Sign in to keep posts in your reading list.'), signInBtn()); return; }
    const plainList = !tag && !author && !own && !saved;
    const posts = saved ? await S.cloud.savedPosts() : await S.cloud.listPosts({ mine: own, tag, author });
    // an empty answer while the page already lists posts means the database was not reached: keep the page
    if (plainList && !posts.length && Object.keys(PAGES).length && $('.post-card', root)) return;
    root.textContent = '';
    if (author) {
      const a = (await S.cloud.getAuthor(author).catch(() => null)) || (posts[0] ? { name: posts[0].author, photo: posts[0].photo } : null);
      const isMe = S.user && S.user.uid === author;
      const bio = h('p', { class: 'lead' }, (a && a.bio) || (isMe ? 'Add a short line about yourself.' : ''));
      root.append(h('a', { class: 'back', href: link('') }, '← All posts'),
        h('div', { class: 'author-head' }, avatar(a && a.photo, a && a.name), h('div', {}, h('h1', {}, (a && a.name) || 'Author'), bio)),
        isMe ? h('button', { class: 'btn small', type: 'button', onclick: async () => {
          const t = prompt('A short line about you (up to 300 letters)', (a && a.bio) || '');
          if (t == null) return;
          try { await S.cloud.saveBio(t.trim().slice(0, 300)); bio.textContent = t.trim(); toast('Saved'); } catch { toast('Could not save'); }
        } }, 'Edit my bio') : null,
        h('h2', {}, posts.length + ' post' + (posts.length === 1 ? '' : 's')));
      document.title = ((a && a.name) || 'Author') + ' — SaralPad blog';
    } else {
      const hero = window.SARAL_BLOG_HERO;
      if (plainList && hero) root.append(h('header', { class: 'blog-hero' }, h('p', { class: 'eyebrow' }, hero[0]), h('h1', {}, hero[1]), h('p', { class: 'lead' }, hero[2])));
      root.append(tabs(own ? 'mine' : saved ? 'saved' : ''));
      if (tag) { root.append(h('h1', {}, '#' + tag), h('a', { class: 'back', href: link('') }, '← All posts')); document.title = tag + ' posts — SaralPad blog'; }
    }
    const search = h('input', { class: 'field', type: 'search', placeholder: 'Search posts by title, tag or author', 'aria-label': 'Search posts' });
    const list = h('div', { class: 'post-list' });
    const counts = {};
    posts.forEach((p) => (p.tags || []).forEach((t) => { counts[t] = (counts[t] || 0) + 1; }));
    const top = Object.keys(counts).sort((a, b) => counts[b] - counts[a]).slice(0, 12);
    let visFilter = 'all';
    const visBar = own ? h('div', { class: 'seg blog-vis', role: 'group', 'aria-label': 'Filter by visibility' },
      [['all', 'All'], ['published', 'Public'], ['draft', 'Private']].map(([k, lbl]) =>
        h('button', { type: 'button', class: k === 'all' ? 'is-on' : '', onclick: (e) => {
          visFilter = k;
          visBar.querySelectorAll('button').forEach((b) => b.classList.toggle('is-on', b === e.currentTarget));
          paint();
        } }, lbl))) : null;
    const paint = () => {
      const q = search.value.trim().toLowerCase();
      const hits = posts.filter((p) => (visFilter === 'all' || p.status === visFilter)
        && (!q || [p.title, p.subtitle, p.author, (p.tags || []).join(' '), p.body.slice(0, 2000)].join(' ').toLowerCase().includes(q)));
      list.textContent = '';
      if (hits.length) hits.forEach((p, i) => {
        const c = card(p, plainList && !q && i === 0);
        if (!own) { list.append(c); return; }
        const isPriv = p.status === 'draft';
        const toggleBtn = h('button', {
          class: 'btn small post-vis-btn', type: 'button',
          onclick: async () => {
            const next = isPriv ? 'published' : 'draft';
            toggleBtn.disabled = true;
            try {
              await S.cloud.savePost(p.id, { title: p.title, subtitle: p.subtitle || '', cover: p.cover || '', body: p.body, tags: p.tags || [], status: next }, p);
              p.status = next;
              toast(next === 'published' ? 'Post is now Public' : 'Post is now Private (only you)');
              paint();
            } catch { toggleBtn.disabled = false; toast('Could not change visibility'); }
          },
        }, isPriv ? 'Make Public' : 'Make Private');
        list.append(h('div', { class: 'post-card-wrap' }, c, h('div', { class: 'post-own-bar' },
          h('span', { class: isPriv ? 'vis-tag is-priv' : 'vis-tag is-pub' }, isPriv ? 'Private · Only you' : 'Public · Everyone'),
          h('a', { class: 'btn small', href: link('edit=' + p.id) }, 'Edit'),
          toggleBtn)));
      });
      else list.append(h('p', { class: 'dlg-note' }, posts.length ? 'No post matches this filter.' : own ? 'You have not written a post yet.' : saved ? 'Your reading list is empty. Press Save on a post to keep it here.' : 'No posts yet. Be the first to write one.'));
    };
    search.addEventListener('input', paint);
    if (visBar && posts.length) root.append(visBar);
    if (posts.length > 3) root.append(search);
    if (!tag && !author && top.length) root.append(h('div', { class: 'chips' }, top.map((t) => h('a', { class: 'chip', href: link('tag=' + encodeURIComponent(t)) }, '#' + t))));
    root.append(list);
    paint();
    S.search.add(() => posts.map((p) => ({ group: 'Blog posts', title: p.title, sub: p.author, href: postLink(p), keys: (p.tags || []).join(' ') })));
  }

  /* ── reading comfort: a progress line, minutes left, the current part in the contents list.
     Works on the static page too, before (or without) an answer from the database. ── */
  let reading = null;
  function readingAids() {
    const body = $('.post-body', root);
    if (!body) return;
    const mins = readMins(body.textContent);
    if (!reading) {
      reading = { bar: h('div', { class: 'read-bar', 'aria-hidden': 'true' }, h('i', {})), left: h('div', { class: 'read-left', 'aria-hidden': 'true' }) };
      document.body.append(reading.bar, reading.left);
      const tick = () => {
        const b = $('.post-body', root);
        if (!b) { reading.bar.hidden = reading.left.hidden = true; return; }
        const r = b.getBoundingClientRect(), span = Math.max(1, r.height - innerHeight * 0.6);
        const done = Math.min(1, Math.max(0, (innerHeight * 0.4 - r.top) / span));
        reading.bar.firstChild.style.transform = 'scaleX(' + done + ')';
        const left = Math.ceil(reading.mins * (1 - done));
        reading.left.textContent = done >= 1 ? 'Done ✓' : left + ' min left';
        reading.left.classList.toggle('show', done > 0.03 && r.bottom > 0);
        const heads = [...b.querySelectorAll('h2[id], h3[id], h4[id]')].filter((x) => x.getBoundingClientRect().top < innerHeight * 0.35);
        const now = heads.length ? heads[heads.length - 1].id : '';
        root.querySelectorAll('.toc a').forEach((a) => a.classList.toggle('is-on', a.getAttribute('href') === '#' + now));
      };
      let queued = false;
      const later = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; tick(); }); } };
      addEventListener('scroll', later, { passive: true });
      addEventListener('resize', later);
      reading.tick = tick;
    }
    reading.mins = mins;
    reading.bar.hidden = reading.left.hidden = false;
    reading.tick();
    body.querySelectorAll('pre').forEach((pre) => {
      if (pre.querySelector('.copy')) return;
      pre.append(h('button', { class: 'btn small copy', type: 'button', onclick: async (e) => {
        try { await navigator.clipboard.writeText(pre.querySelector('code').textContent); e.target.textContent = 'Copied ✓'; setTimeout(() => { e.target.textContent = 'Copy'; }, 1500); } catch { toast('Could not copy'); }
      } }, 'Copy'));
    });
  }

  /* ── one post ── */
  async function showPost(id) {
    const p = await S.cloud.getPost(id);
    if (!p) { message('This post does not exist, was deleted, or is a draft you cannot see.', h('a', { class: 'btn', href: link('') }, 'All posts')); if (reading) reading.tick(); return; }
    document.title = p.title + ' | SaralPad blog';
    const desc = document.querySelector('meta[name="description"]');
    if (desc) desc.content = (p.subtitle || plain(p.body)).slice(0, 160);
    const own = S.user && S.user.uid === p.uid;
    const url = location.origin + (PAGES[p.id] || '/blog/?p=' + p.id);
    let liked = false, likes = 0, isSaved = false;
    const likeBtns = [], saveBtns = [];
    const paintLike = () => likeBtns.forEach((b) => { b.textContent = (liked ? '♥' : '♡') + ' ' + (likes || 'Like'); b.setAttribute('aria-pressed', String(liked)); b.classList.toggle('on', liked); });
    const paintSave = () => saveBtns.forEach((b) => { b.textContent = isSaved ? '🔖 Saved' : '🔖 Save'; b.setAttribute('aria-pressed', String(isSaved)); b.classList.toggle('on', isSaved); });
    const like = async (e) => {
      if (!S.user) { toast('Sign in to like posts'); return; }
      liked = !liked; likes += liked ? 1 : -1; paintLike();
      if (liked) { e.currentTarget.classList.remove('pop'); void e.currentTarget.offsetWidth; e.currentTarget.classList.add('pop'); }
      try { await S.cloud.like(p.id, liked); S.track('blog_like'); } catch { liked = !liked; likes += liked ? 1 : -1; paintLike(); toast('Could not save your like'); }
    };
    const save = async () => {
      if (!S.user) { toast('Sign in to keep a reading list'); return; }
      isSaved = !isSaved; paintSave();
      try { await S.cloud.save(p, isSaved); toast(isSaved ? 'Added to your reading list' : 'Removed from your reading list'); } catch { isSaved = !isSaved; paintSave(); }
    };
    const share = async () => {
      if (navigator.share) { navigator.share({ title: p.title, url }).catch(() => {}); return; }
      try { await navigator.clipboard.writeText(url); toast('Link copied'); } catch { prompt('Copy this link:', url); }
    };
    // the same three buttons sit under the title and again at the end of the post
    const buttons = () => {
      const likeBtn = h('button', { class: 'btn like', type: 'button', 'aria-pressed': 'false', onclick: like }, '♡ Like');
      const saveBtn = h('button', { class: 'btn', type: 'button', 'aria-pressed': 'false', onclick: save }, '🔖 Save');
      likeBtns.push(likeBtn); saveBtns.push(saveBtn);
      return [likeBtn, saveBtn, h('button', { class: 'btn', type: 'button', onclick: share }, 'Share')];
    };
    const live = p.status === 'published';
    const bar = h('div', { class: 'post-actions' },
      live ? buttons() : h('span', { class: 'dlg-note' }, 'Only you can see this draft.'),
      h('span', { class: 'grow' }),
      own ? h('a', { class: 'btn', href: link('edit=' + p.id) }, 'Edit') : null,
      own ? h('button', { class: 'btn danger', type: 'button', onclick: async () => {
        if (!confirm('Delete this post? This cannot be undone.')) return;
        try { await S.cloud.deletePost(p.id); location.href = link('mine'); } catch { toast('Could not delete the post'); }
      } }, 'Delete') : null);
    const body = render(p.body), mins = readMins(p.body);
    const article = h('article', { class: 'post' },
      h('header', { class: 'post-head' },
        h('h1', {}, p.title),
        p.subtitle ? h('p', { class: 'lead' }, p.subtitle) : null,
        byline(p)),
      bar,
      safeUrl(p.cover) ? h('img', { class: 'post-cover', src: p.cover, alt: '', referrerpolicy: 'no-referrer' }) : null,
      body.toc.length > 2 ? h('nav', { class: 'toc', 'aria-label': 'In this post' }, h('strong', {}, 'In this post'), h('ol', {}, body.toc.map((t) => h('li', { class: 'lv' + t.level }, h('a', { href: '#' + t.id }, t.text))))) : null,
      body,
      h('p', { class: 'post-tags' }, (p.tags || []).map((t) => h('a', { class: 'chip', href: link('tag=' + encodeURIComponent(t)) }, '#' + t))),
      live ? h('section', { class: 'post-end' },
        h('span', { class: 'post-end-icon', 'aria-hidden': 'true' }, '🎉'),
        h('div', {}, h('strong', {}, 'You read it all.'), h('p', {}, mins + (mins === 1 ? ' minute' : ' minutes') + ' well spent. If it helped you, tell the writer.')),
        h('div', { class: 'post-end-actions' }, buttons())) : null);
    const y = scrollY;
    root.textContent = '';
    root.append(h('a', { class: 'back', href: link('') }, '← All posts'), article);
    scrollTo(0, y);
    if (location.hash.length > 1) { const at = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (at && !y) at.scrollIntoView(); }
    readingAids();
    const end = $('.post-end', root);
    if (end && window.IntersectionObserver) new IntersectionObserver((seen, io) => { if (seen.some((x) => x.isIntersecting)) { end.classList.add('seen'); io.disconnect(); if (!own) S.track('blog_read_end'); } }, { threshold: 0.6 }).observe(end);
    if (live) {
      S.cloud.likes(p.id).then((x) => { likes = x.count; liked = x.me; paintLike(); }).catch(() => {});
      S.cloud.isSaved(p.id).then((x) => { isSaved = x; paintSave(); }).catch(() => {});
      root.append(await responses(p));
      const more = (await S.cloud.listPosts().catch(() => [])).filter((x) => x.id !== p.id).slice(0, 3);
      if (more.length) root.append(h('section', { class: 'read-next' }, h('h2', {}, 'Read next'), h('div', { class: 'post-list' }, more.map((x) => card(x)))));
      if (!own) S.track('blog_read');
    }
    S.search.add(() => [{ group: 'This post', title: (liked ? 'Unlike' : 'Like') + ' this post', run: () => likeBtns[0] && likeBtns[0].click() }, { group: 'This post', title: 'Save to reading list', run: () => saveBtns[0] && saveBtns[0].click() }]);
  }

  async function responses(p) {
    const box = h('section', { class: 'responses' }, h('h2', {}, 'Responses'));
    const list = h('div', {});
    const paint = async () => {
      const items = await S.cloud.comments(p.id).catch(() => []);
      list.textContent = '';
      if (!items.length) list.append(h('p', { class: 'dlg-note' }, 'No responses yet.'));
      items.forEach((c) => {
        const mineOrAuthor = S.user && (S.user.uid === c.uid || S.user.uid === p.uid);
        list.append(h('div', { class: 'response' },
          h('div', { class: 'byline' }, avatar(c.photo, c.author), h('div', {}, h('a', { href: link('u=' + c.uid) }, c.author), h('small', {}, when(c.createdAt)))),
          h('p', {}, c.text),
          mineOrAuthor ? h('button', { class: 'btn small danger', type: 'button', onclick: async () => {
            if (!confirm('Delete this response?')) return;
            try { await S.cloud.deleteComment(p.id, c.id); paint(); } catch { toast('Could not delete it'); }
          } }, 'Delete') : null));
      });
    };
    if (S.user) {
      const text = h('textarea', { class: 'field', rows: '3', maxlength: '2000', placeholder: 'What are your thoughts?', 'aria-label': 'Your response' });
      const send = h('button', { class: 'btn primary', type: 'button' }, 'Respond');
      send.onclick = async () => {
        const t = text.value.trim();
        if (!t) { text.focus(); return; }
        send.disabled = true;
        try { await S.cloud.addComment(p.id, t); text.value = ''; await paint(); S.track('blog_comment'); } catch { toast('Could not post your response'); }
        send.disabled = false;
      };
      box.append(text, h('div', { class: 'dlg-actions' }, send));
    } else box.append(h('p', { class: 'dlg-note' }, 'Sign in to write a response.'), signInBtn());
    box.append(list);
    await paint();
    return box;
  }

  /* ── the editor: Markdown with a toolbar and a live preview ── */
  async function showEditor(id) {
    if (!S.user) { root.textContent = ''; root.append(tabs('mine'), h('p', { class: 'lead' }, 'Sign in to write a post. Your drafts are saved to your account.'), signInBtn()); return; }
    const old = id ? await S.cloud.getPost(id) : null;
    if (id && (!old || old.uid !== S.user.uid)) { message('You can only edit your own posts.'); return; }
    const DRAFT = 'saral.draft.' + S.user.uid + '.' + (id || 'new');
    const local = S.store.get(DRAFT, null);
    const src = local && (!old || local.at > old.updatedAt) ? local : old || {};
    const field = (attrs, value) => { const el = h('input', { class: 'field', ...attrs }); el.value = value || ''; return el; };
    const title = field({ class: 'field title-field', maxlength: '120', placeholder: 'Title', 'aria-label': 'Title' }, src.title);
    const subtitle = field({ maxlength: '200', placeholder: 'Subtitle: one line that tells readers what they will learn (optional)', 'aria-label': 'Subtitle' }, src.subtitle);
    const cover = field({ type: 'url', maxlength: '500', placeholder: 'Cover image link, https://… (optional)', 'aria-label': 'Cover image link' }, src.cover);
    const tags = field({ placeholder: 'Tags, separated by commas (up to 5). Example: python, beginners', 'aria-label': 'Tags' }, Array.isArray(src.tags) ? src.tags.join(', ') : src.tags);
    const body = h('textarea', { class: 'field mono', rows: '20', maxlength: '60000', 'aria-label': 'Post text', placeholder: 'Tell your story… Markdown works:\n\n## A heading\n**bold**, *italic*, `code`, [a link](https://…)\n\n```js\nconsole.log("hello")\n```' });
    body.value = src.body || '';
    const preview = h('div', { class: 'editor-preview' });
    const info = h('small', { class: 'dlg-note' });
    const msg = h('p', { class: 'status', role: 'status' });
    let t;
    const update = () => {
      const words = body.value.split(/\s+/).filter(Boolean).length;
      info.textContent = words + ' words · ' + readMins(body.value) + ' min read';
      clearTimeout(t);
      t = setTimeout(() => { preview.textContent = ''; preview.append(render(body.value || '*Your preview shows here.*')); }, 200);
      S.store.set(DRAFT, { title: title.value, subtitle: subtitle.value, cover: cover.value, tags: tags.value, body: body.value, at: Date.now() });
    };
    [title, subtitle, cover, tags, body].forEach((x) => x.addEventListener('input', update));

    const wrap = (before, after, sample) => {
      const s = body.selectionStart, e = body.selectionEnd, sel = body.value.slice(s, e) || sample;
      body.setRangeText(before + sel + after, s, e, 'end');
      body.setSelectionRange(s + before.length, s + before.length + sel.length);
      body.focus(); update();
    };
    const line = (prefix) => {
      const s = body.selectionStart, start = body.value.lastIndexOf('\n', s - 1) + 1;
      body.setRangeText(prefix, start, start, 'end'); body.focus(); update();
    };
    const tool = (label, title2, fn) => h('button', { class: 'btn small', type: 'button', title: title2, 'aria-label': title2, onclick: fn }, label);
    const toolbar = h('div', { class: 'md-tools', role: 'toolbar', 'aria-label': 'Formatting' },
      tool('B', 'Bold (Ctrl+B)', () => wrap('**', '**', 'bold text')),
      tool('I', 'Italic (Ctrl+I)', () => wrap('*', '*', 'italic text')),
      tool('H2', 'Heading', () => line('## ')),
      tool('H3', 'Small heading', () => line('### ')),
      tool('❝', 'Quote', () => line('> ')),
      tool('•', 'List', () => line('- ')),
      tool('1.', 'Numbered list', () => line('1. ')),
      tool('`', 'Inline code', () => wrap('`', '`', 'code')),
      tool('{ }', 'Code block', () => wrap('\n```js\n', '\n```\n', 'console.log("hello");')),
      tool('🔗', 'Link (Ctrl+K)', () => { const u = prompt('Link address (https://…)', 'https://'); if (u) wrap('[', '](' + u + ')', 'link text'); }),
      tool('🖼', 'Image', () => { const u = prompt('Image address (https://…)', 'https://'); if (u) wrap('![', '](' + u + ')', 'what the image shows'); }),
      tool('▦', 'Table', () => wrap('\n\n| Name | What it does |\n| --- | --- |\n| ', ' | second cell |\n\n', 'first cell')),
      tool('―', 'Divider', () => wrap('\n\n---\n\n', '', '')));
    // text copied from Word, Google Docs or a chat carries its headings, lists and tables as HTML: keep them
    body.addEventListener('paste', (e) => {
      const html = e.clipboardData && e.clipboardData.getData('text/html');
      const inCode = (body.value.slice(0, body.selectionStart).match(/^ {0,3}(```|~~~)/gm) || []).length % 2;
      if (!html || inCode || !/<(h[1-6]|table|ul|ol|strong|b|a|blockquote)\b/i.test(html)) return;
      const md = M.fromHtml(html);
      if (!md) return;
      e.preventDefault();
      body.setRangeText(md, body.selectionStart, body.selectionEnd, 'end');
      update();
      toast('Pasted with its headings, lists and tables');
    });
    body.addEventListener('keydown', (e) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      const k = e.key.toLowerCase();
      if (k === 'b') { e.preventDefault(); wrap('**', '**', 'bold text'); }
      else if (k === 'i') { e.preventDefault(); wrap('*', '*', 'italic text'); }
      else if (k === 'k') { e.preventDefault(); e.stopPropagation(); const u = prompt('Link address (https://…)', 'https://'); if (u) wrap('[', '](' + u + ')', 'link text'); }
    });

    const save = async (status) => {
      const post = {
        title: title.value.trim(), subtitle: subtitle.value.trim(), cover: safeUrl(cover.value.trim()), body: body.value.trim(), status,
        tags: [...new Set(tags.value.split(',').map((x) => x.trim().toLowerCase().replace(/^#/, '').slice(0, 24)).filter(Boolean))].slice(0, 5),
      };
      const bad = (text, el) => { msg.textContent = text; msg.className = 'status bad'; el.focus(); };
      if (post.title.length < 3) return bad('Give the post a title (at least 3 letters).', title);
      if (post.body.length < 20) return bad('The post is too short. Write at least 20 characters.', body);
      if (cover.value.trim() && !post.cover) return bad('The cover image link must start with https://', cover);
      [saveBtn, draftBtn, pubBtn].forEach((b) => { b.disabled = true; });
      msg.textContent = 'Saving…'; msg.className = 'status busy';
      try {
        const newId = await S.cloud.savePost(id, post, old);
        localStorage.removeItem(DRAFT);
        S.track(status === 'published' ? 'blog_publish' : 'blog_draft');
        if (status === 'draft' && !id) { location.href = link('edit=' + newId); return; }
        if (status === 'draft') { msg.textContent = 'Saved as Private. Only you can see it.'; msg.className = 'status'; [saveBtn, draftBtn, pubBtn].forEach((b) => { b.disabled = false; }); return; }
        location.href = link('p=' + newId);
      } catch { [saveBtn, draftBtn, pubBtn].forEach((b) => { b.disabled = false; }); msg.textContent = 'Could not save. Check your connection and try again.'; msg.className = 'status bad'; }
    };
    const live = old && old.status === 'published';
    const visSel = h('select', { class: 'field', 'aria-label': 'Post visibility' },
      h('option', { value: 'draft', selected: !live }, 'Private — only you can see it'),
      h('option', { value: 'published', selected: live }, 'Public — everyone & search engines'),
    );
    const saveBtn = h('button', { class: 'btn primary', type: 'button', onclick: () => save(visSel.value) }, live ? 'Save changes' : 'Save post');
    const draftBtn = h('button', { class: 'btn', type: 'button', onclick: () => save('draft') }, live ? 'Switch to Private' : 'Save as Private');
    const pubBtn = h('button', { class: 'btn', type: 'button', onclick: () => save('published') }, live ? 'Keep Public' : 'Publish Public');

    root.textContent = '';
    root.append(
      h('a', { class: 'back', href: link('mine') }, '← My posts'),
      h('h1', {}, id ? 'Edit your post' : 'Write a post'),
      h('p', { class: 'dlg-note' }, 'Choose Private (only you can read it) or Public (shows on the blog under ' + (S.user.name || 'SaralPad user') + '). Your draft saves inside your account on this device as you type.'),
      title, subtitle, h('div', { class: 'two' }, cover, tags),
      h('label', { class: 'share-lbl' }, 'Visibility'), visSel,
      toolbar,
      h('div', { class: 'md-split' }, body, preview),
      info,
      h('div', { class: 'dlg-actions' }, saveBtn, draftBtn, pubBtn, id ? h('a', { class: 'btn', href: link('p=' + id) }, 'View') : null),
      msg);
    update();
    if (local && old && local.at > old.updatedAt) toast('Restored your unsaved changes from this device');
  }

  if (!S.cloudOn) { message('The blog is not switched on yet.'); return; }
  // a post that has its own page is read there: that address is the one search engines and AI tools know
  const asked = params.get('p');
  if (asked && PAGES[asked]) { location.replace(PAGES[asked]); return; }
  const postId = asked || staticId;
  if (staticId) readingAids();
  let shown = false;
  S.ready.push(async () => {
    if (shown && !params.has('write') && !params.has('edit') && !params.has('mine') && !params.has('saved') && !postId) return; // only account-dependent views repaint
    shown = true;
    try {
      if (postId) await showPost(postId);
      else if (params.has('write')) await showEditor(null);
      else if (params.get('edit')) await showEditor(params.get('edit'));
      else await showList();
    } catch (e) {
      console.warn(e);
      // a page written by the build already shows its text: leave it when the database cannot be reached
      if (!$('.post-body, .post-card', root)) message('Could not load posts. Check your connection and reload the page.');
    }
  });
})();
