/* Community posts. Reading is open to everyone; writing needs a signed-in account. */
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
    kids.flat().forEach((c) => c != null && el.append(c));
    return el;
  }
  const when = (ms) => new Date(ms).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
  const message = (text) => { root.textContent = ''; root.append(h('p', { class: 'lead' }, text)); };
  /* posts are written by other people: turn Markdown into HTML, then strip anything unsafe */
  function render(md) {
    const box = h('div', { class: 'post-body' });
    if (window.marked && window.DOMPurify) {
      box.innerHTML = window.DOMPurify.sanitize(window.marked.parse(md, { breaks: true }), { FORBID_TAGS: ['style', 'form', 'input', 'button', 'iframe'], FORBID_ATTR: ['style'] });
      box.querySelectorAll('a').forEach((a) => { a.target = '_blank'; a.rel = 'noopener nofollow ugc'; });
    } else box.textContent = md;
    return box;
  }
  const card = (p) => h('a', { class: 'post-card', href: link('p=' + p.id) },
    h('strong', {}, p.title),
    h('span', {}, p.body.replace(/```[\s\S]*?```|<[^>]*>/g, ' ').replace(/[#*`>\[\]_]/g, '').replace(/\s+/g, ' ').trim().slice(0, 150)),
    h('small', {}, p.author + ' · ' + when(p.createdAt), (p.tags || []).map((t) => h('i', {}, t))));

  async function showList() {
    const mine = params.has('mine');
    if (mine && !S.user) { message('Sign in to see your posts.'); return; }
    const posts = await S.cloud.listPosts(mine);
    const search = h('input', { class: 'field', type: 'search', placeholder: 'Search posts by title, tag or author', 'aria-label': 'Search posts' });
    const list = h('div', { class: 'post-list' });
    const paint = () => {
      const q = search.value.trim().toLowerCase();
      const hits = posts.filter((p) => !q || [p.title, p.author, (p.tags || []).join(' ')].join(' ').toLowerCase().includes(q));
      list.textContent = '';
      if (hits.length) hits.forEach((p) => list.append(card(p)));
      else list.append(h('p', { class: 'dlg-note' }, posts.length ? 'No post matches your search.' : mine ? 'You have not written a post yet.' : 'No posts yet. Be the first to write one.'));
    };
    search.addEventListener('input', paint);
    root.textContent = '';
    root.append(
      h('div', { class: 'dlg-actions' },
        h('a', { class: 'btn primary', href: link('write') }, 'Write a post'),
        h('a', { class: 'btn', href: link(mine ? '' : 'mine') }, mine ? 'All posts' : 'My posts')),
      search, list);
    paint();
  }

  async function showPost(id) {
    const p = await S.cloud.getPost(id);
    if (!p) { message('This post does not exist or was deleted.'); return; }
    document.title = p.title + ' | SaralPad';
    const own = S.user && S.user.uid === p.uid;
    root.textContent = '';
    root.append(
      h('a', { class: 'back', href: link('') }, '← All posts'),
      h('h1', {}, p.title),
      h('p', { class: 'post-meta' }, 'By ' + p.author + ' · ' + when(p.createdAt), (p.tags || []).map((t) => h('i', {}, t))),
      render(p.body),
      h('div', { class: 'dlg-actions' },
        own ? h('a', { class: 'btn', href: link('edit=' + p.id) }, 'Edit') : null,
        own ? h('button', { class: 'btn danger', type: 'button', onclick: async () => {
          if (!confirm('Delete this post? This cannot be undone.')) return;
          try { await S.cloud.deletePost(p.id); location.href = link('mine'); } catch { toast('Could not delete the post'); }
        } }, 'Delete') : null,
        h('a', { class: 'btn small', href: 'https://github.com/SHUBHAM-PR-86/SHUBHAM-PR-86.github.io/issues/new?title=' + encodeURIComponent('Report post ' + p.id), target: '_blank', rel: 'noopener' }, 'Report this post')));
  }

  async function showEditor(id) {
    if (!S.user) {
      root.textContent = '';
      root.append(h('p', { class: 'lead' }, 'Sign in to write a post.'), h('button', { class: 'btn primary', type: 'button', onclick: () => $('#account').click() }, 'Sign in with Google'));
      return;
    }
    const old = id ? await S.cloud.getPost(id) : null;
    if (id && (!old || old.uid !== S.user.uid)) { message('You can only edit your own posts.'); return; }
    const draft = id ? {} : S.store.get('saral.draft', {});
    const title = h('input', { class: 'field', maxlength: '120', placeholder: 'Title', value: old ? old.title : draft.title || '' });
    const tags = h('input', { class: 'field', placeholder: 'Tags, separated by commas (up to 5). Example: python, beginners', value: old ? (old.tags || []).join(', ') : draft.tags || '' });
    const body = h('textarea', { class: 'field mono', rows: '16', maxlength: '40000', placeholder: 'Write your post here. Markdown works:\n\n## Heading\n**bold**, `code`\n\n```python\nprint("hello")\n```' });
    body.value = old ? old.body : draft.body || '';
    const preview = h('div', { class: 'answer', hidden: true }), msg = h('p', { class: 'status' });
    const keep = () => { if (!id) S.store.set('saral.draft', { title: title.value, tags: tags.value, body: body.value }); };
    [title, tags, body].forEach((x) => x.addEventListener('input', keep));
    const publish = h('button', { class: 'btn primary', type: 'button' }, id ? 'Save changes' : 'Publish');
    publish.onclick = async () => {
      const post = { title: title.value.trim(), body: body.value.trim(), tags: [...new Set(tags.value.split(',').map((t) => t.trim().toLowerCase().slice(0, 24)).filter(Boolean))].slice(0, 5) };
      if (post.title.length < 3) { msg.textContent = 'Give the post a title (at least 3 letters).'; msg.className = 'status bad'; title.focus(); return; }
      if (post.body.length < 20) { msg.textContent = 'The post is too short. Write at least 20 characters.'; msg.className = 'status bad'; body.focus(); return; }
      publish.disabled = true; msg.textContent = 'Saving…'; msg.className = 'status busy';
      try {
        const newId = await S.cloud.savePost(id, post);
        if (!id) S.store.set('saral.draft', {});
        location.href = link('p=' + newId);
      } catch { publish.disabled = false; msg.textContent = 'Could not save the post. Check your connection and try again.'; msg.className = 'status bad'; }
    };
    root.textContent = '';
    root.append(
      h('a', { class: 'back', href: link('') }, '← All posts'),
      h('h1', {}, id ? 'Edit your post' : 'Write a post'),
      h('p', { class: 'dlg-note' }, 'Posts are public and show your account name (' + (S.user.name || 'SaralPad user') + '). Share what you learned, a code tip or a small tutorial.'),
      title, tags, body,
      h('div', { class: 'dlg-actions' }, publish,
        h('button', { class: 'btn', type: 'button', onclick: () => { preview.hidden = !preview.hidden; preview.textContent = ''; preview.append(render(body.value)); } }, 'Preview')),
      msg, preview);
  }

  if (!S.cloudOn) { message('The blog is not switched on yet.'); return; }
  let shown = false;
  S.ready.push(async () => {
    if (shown && !params.has('write') && !params.has('edit') && !params.has('mine')) return; // only account-dependent views repaint
    shown = true;
    try {
      if (params.get('p')) await showPost(params.get('p'));
      else if (params.has('write')) await showEditor(null);
      else if (params.get('edit')) await showEditor(params.get('edit'));
      else await showList();
    } catch (e) { console.warn(e); message('Could not load posts. Check your connection and reload the page.'); }
  });
})();
