/* Community blog, Medium style: drafts and publishing, cover images, reading time, likes,
   responses, a reading list, tag pages and author pages. Reading is open to everyone;
   writing, liking and responding need a signed-in account. */
(function () {
  'use strict';
  const S = window.Saral, { $, toast } = S;
  const root = $('#blog');
  const params = new URLSearchParams(location.search);
  const link = (q) => '/blog/' + (q ? '?' + q : '') + (S.emulator ? (q ? '&' : '?') + 'emu' : '');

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
  const when = (ms) => new Date(ms).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
  const readMins = (md) => Math.max(1, Math.round(md.split(/\s+/).filter(Boolean).length / 200));
  const plain = (md) => md.replace(/```[\s\S]*?```|<[^>]*>|!\[[^\]]*\]\([^)]*\)/g, ' ').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[#*`>_~]/g, '').replace(/\s+/g, ' ').trim();
  const safeUrl = (u) => (/^https:\/\/[^\s"'<>]+$/i.test(u || '') ? u : '');
  const message = (text, ...more) => { root.textContent = ''; root.append(h('p', { class: 'lead' }, text), ...more); };
  const signInBtn = (text) => h('button', { class: 'btn primary', type: 'button', onclick: () => $('#account').click() }, text || 'Sign in with Google');
  const avatar = (photo, name) => (safeUrl(photo) ? h('img', { class: 'avatar', src: photo, alt: '', referrerpolicy: 'no-referrer', loading: 'lazy' }) : h('span', { class: 'avatar' }, (name || '?').trim().charAt(0).toUpperCase()));
  const byline = (p) => h('div', { class: 'byline' },
    avatar(p.photo, p.author),
    h('div', {}, h('a', { href: link('u=' + p.uid) }, p.author), h('small', {}, (p.status === 'draft' ? 'Draft · changed ' + when(p.updatedAt) : when(p.publishedAt)) + ' · ' + readMins(p.body) + ' min read')));

  /* posts are written by other people: turn Markdown into HTML, then strip anything unsafe */
  function render(md) {
    const box = h('div', { class: 'post-body' });
    if (window.marked && window.DOMPurify) {
      box.innerHTML = window.DOMPurify.sanitize(window.marked.parse(md, { breaks: true }), { FORBID_TAGS: ['style', 'form', 'input', 'button', 'iframe'], FORBID_ATTR: ['style'] });
      box.querySelectorAll('a').forEach((a) => { a.target = '_blank'; a.rel = 'noopener nofollow ugc'; });
      box.querySelectorAll('img').forEach((i) => { i.loading = 'lazy'; i.referrerPolicy = 'no-referrer'; });
    } else box.textContent = md;
    return box;
  }
  const card = (p) => h('a', { class: 'post-card' + (safeUrl(p.cover) ? ' has-cover' : ''), href: link('p=' + p.id) },
    h('div', {},
      h('small', { class: 'post-by' }, p.author, p.status === 'draft' ? h('i', { class: 'draft' }, 'Draft') : null),
      h('strong', {}, p.title),
      h('span', {}, p.subtitle || plain(p.body).slice(0, 160)),
      h('small', {}, (p.status === 'draft' ? 'Changed ' + when(p.updatedAt) : when(p.publishedAt)) + ' · ' + readMins(p.body) + ' min read', (p.tags || []).map((t) => h('i', {}, t)))),
    safeUrl(p.cover) ? h('img', { src: p.cover, alt: '', loading: 'lazy', referrerpolicy: 'no-referrer' }) : null);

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
    const posts = saved ? await S.cloud.savedPosts() : await S.cloud.listPosts({ mine: own, tag, author });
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
      root.append(tabs(own ? 'mine' : saved ? 'saved' : ''));
      if (tag) { root.append(h('h1', {}, '#' + tag), h('a', { class: 'back', href: link('') }, '← All posts')); document.title = tag + ' posts — SaralPad blog'; }
    }
    const search = h('input', { class: 'field', type: 'search', placeholder: 'Search posts by title, tag or author', 'aria-label': 'Search posts' });
    const list = h('div', { class: 'post-list' });
    const counts = {};
    posts.forEach((p) => (p.tags || []).forEach((t) => { counts[t] = (counts[t] || 0) + 1; }));
    const top = Object.keys(counts).sort((a, b) => counts[b] - counts[a]).slice(0, 12);
    const paint = () => {
      const q = search.value.trim().toLowerCase();
      const hits = posts.filter((p) => !q || [p.title, p.subtitle, p.author, (p.tags || []).join(' '), p.body.slice(0, 2000)].join(' ').toLowerCase().includes(q));
      list.textContent = '';
      if (hits.length) hits.forEach((p) => list.append(card(p)));
      else list.append(h('p', { class: 'dlg-note' }, posts.length ? 'No post matches your search.' : own ? 'You have not written a post yet.' : saved ? 'Your reading list is empty. Press Save on a post to keep it here.' : 'No posts yet. Be the first to write one.'));
    };
    search.addEventListener('input', paint);
    if (posts.length > 3) root.append(search);
    if (!tag && !author && top.length) root.append(h('div', { class: 'chips' }, top.map((t) => h('a', { class: 'chip', href: link('tag=' + encodeURIComponent(t)) }, '#' + t))));
    root.append(list);
    paint();
    S.search.add(() => posts.map((p) => ({ group: 'Blog posts', title: p.title, sub: p.author, href: link('p=' + p.id), keys: (p.tags || []).join(' ') })));
  }

  /* ── one post ── */
  async function showPost(id) {
    const p = await S.cloud.getPost(id);
    if (!p) { message('This post does not exist, was deleted, or is a draft you cannot see.', h('a', { class: 'btn', href: link('') }, 'All posts')); return; }
    document.title = p.title + ' | SaralPad blog';
    const desc = document.querySelector('meta[name="description"]');
    if (desc) desc.content = (p.subtitle || plain(p.body)).slice(0, 160);
    const own = S.user && S.user.uid === p.uid;
    const likeBtn = h('button', { class: 'btn', type: 'button', 'aria-pressed': 'false' }, '♡ Like');
    const saveBtn = h('button', { class: 'btn', type: 'button', 'aria-pressed': 'false' }, '🔖 Save');
    const shareBtn = h('button', { class: 'btn', type: 'button', onclick: async () => {
      const url = location.origin + '/blog/?p=' + p.id;
      if (navigator.share) { navigator.share({ title: p.title, url }).catch(() => {}); return; }
      try { await navigator.clipboard.writeText(url); toast('Link copied'); } catch { prompt('Copy this link:', url); }
    } }, 'Share');
    let liked = false, likes = 0, isSaved = false;
    const paintLike = () => { likeBtn.textContent = (liked ? '♥' : '♡') + ' ' + (likes || 'Like'); likeBtn.setAttribute('aria-pressed', String(liked)); likeBtn.classList.toggle('on', liked); };
    const paintSave = () => { saveBtn.textContent = isSaved ? '🔖 Saved' : '🔖 Save'; saveBtn.setAttribute('aria-pressed', String(isSaved)); saveBtn.classList.toggle('on', isSaved); };
    likeBtn.onclick = async () => {
      if (!S.user) { toast('Sign in to like posts'); return; }
      liked = !liked; likes += liked ? 1 : -1; paintLike();
      try { await S.cloud.like(p.id, liked); S.track('blog_like'); } catch { liked = !liked; likes += liked ? 1 : -1; paintLike(); toast('Could not save your like'); }
    };
    saveBtn.onclick = async () => {
      if (!S.user) { toast('Sign in to keep a reading list'); return; }
      isSaved = !isSaved; paintSave();
      try { await S.cloud.save(p, isSaved); toast(isSaved ? 'Added to your reading list' : 'Removed from your reading list'); } catch { isSaved = !isSaved; paintSave(); }
    };
    if (p.status === 'published') {
      S.cloud.likes(p.id).then((x) => { likes = x.count; liked = x.me; paintLike(); }).catch(() => {});
      S.cloud.isSaved(p.id).then((x) => { isSaved = x; paintSave(); }).catch(() => {});
    }
    const bar = h('div', { class: 'post-actions' },
      p.status === 'published' ? [likeBtn, saveBtn, shareBtn] : h('span', { class: 'dlg-note' }, 'Only you can see this draft.'),
      h('span', { class: 'grow' }),
      own ? h('a', { class: 'btn', href: link('edit=' + p.id) }, 'Edit') : null,
      own ? h('button', { class: 'btn danger', type: 'button', onclick: async () => {
        if (!confirm('Delete this post? This cannot be undone.')) return;
        try { await S.cloud.deletePost(p.id); location.href = link('mine'); } catch { toast('Could not delete the post'); }
      } }, 'Delete') : null);
    root.textContent = '';
    root.append(
      h('a', { class: 'back', href: link('') }, '← All posts'),
      h('article', { class: 'post' },
        h('h1', {}, p.title),
        p.subtitle ? h('p', { class: 'lead' }, p.subtitle) : null,
        byline(p),
        bar,
        safeUrl(p.cover) ? h('img', { class: 'post-cover', src: p.cover, alt: '', referrerpolicy: 'no-referrer' }) : null,
        render(p.body),
        h('p', { class: 'post-tags' }, (p.tags || []).map((t) => h('a', { class: 'chip', href: link('tag=' + encodeURIComponent(t)) }, '#' + t)))));
    if (p.status === 'published') {
      root.append(await responses(p));
      const more = (await S.cloud.listPosts({ author: p.uid }).catch(() => [])).filter((x) => x.id !== p.id).slice(0, 3);
      if (more.length) root.append(h('h2', {}, 'More from ' + p.author), h('div', { class: 'post-list' }, more.map(card)));
      if (!own) S.track('blog_read');
    }
    S.search.add(() => [{ group: 'This post', title: (liked ? 'Unlike' : 'Like') + ' this post', run: () => likeBtn.click() }, { group: 'This post', title: 'Save to reading list', run: () => saveBtn.click() }]);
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
    const DRAFT = 'saral.draft.' + (id || 'new');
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
      tool('―', 'Divider', () => wrap('\n\n---\n\n', '', '')));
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
      [draftBtn, pubBtn].forEach((b) => { b.disabled = true; });
      msg.textContent = 'Saving…'; msg.className = 'status busy';
      try {
        const newId = await S.cloud.savePost(id, post, old);
        localStorage.removeItem(DRAFT);
        S.track(status === 'published' ? 'blog_publish' : 'blog_draft');
        if (status === 'draft' && !id) { location.href = link('edit=' + newId); return; }
        if (status === 'draft') { msg.textContent = 'Draft saved. Only you can see it.'; msg.className = 'status'; [draftBtn, pubBtn].forEach((b) => { b.disabled = false; }); return; }
        location.href = link('p=' + newId);
      } catch { [draftBtn, pubBtn].forEach((b) => { b.disabled = false; }); msg.textContent = 'Could not save. Check your connection and try again.'; msg.className = 'status bad'; }
    };
    const live = old && old.status === 'published';
    const draftBtn = h('button', { class: 'btn', type: 'button', onclick: () => save('draft') }, live ? 'Unpublish (make it a draft)' : 'Save draft');
    const pubBtn = h('button', { class: 'btn primary', type: 'button', onclick: () => save('published') }, live ? 'Update post' : 'Publish');

    root.textContent = '';
    root.append(
      h('a', { class: 'back', href: link('mine') }, '← My posts'),
      h('h1', {}, id ? 'Edit your post' : 'Write a post'),
      h('p', { class: 'dlg-note' }, 'Published posts are public and show your account name (' + (S.user.name || 'SaralPad user') + '). Your writing is kept on this device as you type, so nothing is lost if the page closes.'),
      title, subtitle, h('div', { class: 'two' }, cover, tags),
      toolbar,
      h('div', { class: 'md-split' }, body, preview),
      info,
      h('div', { class: 'dlg-actions' }, pubBtn, draftBtn, id ? h('a', { class: 'btn', href: link('p=' + id) }, 'View') : null),
      msg);
    update();
    if (local && old && local.at > old.updatedAt) toast('Restored your unsaved changes from this device');
  }

  if (!S.cloudOn) { message('The blog is not switched on yet.'); return; }
  let shown = false;
  S.ready.push(async () => {
    if (shown && !params.has('write') && !params.has('edit') && !params.has('mine') && !params.has('saved') && !params.get('p')) return; // only account-dependent views repaint
    shown = true;
    try {
      if (params.get('p')) await showPost(params.get('p'));
      else if (params.has('write')) await showEditor(null);
      else if (params.get('edit')) await showEditor(params.get('edit'));
      else await showList();
    } catch (e) { console.warn(e); message('Could not load posts. Check your connection and reload the page.'); }
  });
})();
