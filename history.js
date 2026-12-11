/* "My code" page: every program the visitor has run or saved, searchable. */
(function () {
  'use strict';
  const S = window.Saral, { $, history, LANGS, toast } = S;
  const list = $('#hist-list'), search = $('#hist-search'), filter = $('#hist-lang'), note = $('#hist-note');
  Object.entries(LANGS).forEach(([id, l]) => filter.add(new Option(l.name, id)));

  const textOf = (x) => (typeof x.code === 'string' ? x.code : [x.code.html, x.code.css, x.code.js].join('\n'));
  const ago = (t) => {
    const m = Math.round((Date.now() - t) / 60000);
    if (m < 1) return 'just now';
    if (m < 60) return m + ' min ago';
    if (m < 1440) return Math.round(m / 60) + ' h ago';
    return new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
  };

  function paint() {
    const q = search.value.trim().toLowerCase(), all = history.list();
    const items = all.filter((x) => (!filter.value || x.lang === filter.value) && (!q || (x.title + '\n' + textOf(x)).toLowerCase().includes(q)));
    list.textContent = '';
    note.textContent = !all.length ? 'Nothing here yet. Run some code and it will show up on this page.'
      : !items.length ? 'No saved code matches your search.'
        : S.cloudOn && !S.user ? 'This history is kept in this browser only. Sign in to keep it in your account and see it on your other devices.'
          : S.user ? 'Synced with your account.' : 'This history is kept in this browser only.';
    items.forEach((x) => {
      const row = document.createElement('div');
      row.className = 'snap';
      const info = document.createElement('div');
      const title = document.createElement('strong');
      title.textContent = x.title || 'Untitled';
      const meta = document.createElement('small');
      meta.textContent = (LANGS[x.lang] || LANGS.web).name + ' · ' + ago(x.at) + ' · ' + textOf(x).split('\n').length + ' lines';
      info.append(title, meta);
      const open = document.createElement('button');
      open.className = 'btn small'; open.textContent = 'Open';
      open.onclick = () => history.open(x);
      const del = document.createElement('button');
      del.className = 'btn small danger'; del.textContent = 'Delete'; del.setAttribute('aria-label', 'Delete ' + (x.title || 'this code'));
      del.onclick = () => { history.remove(x.id); toast('Deleted'); };
      row.append(info, open, del);
      list.append(row);
    });
  }
  search.addEventListener('input', paint);
  filter.addEventListener('change', paint);

  /* auto-delete old code, and delete everything */
  const keep = $('#keep-days');
  keep.value = String(history.keepDays());
  keep.addEventListener('change', () => {
    const days = +keep.value;
    const n = history.setKeepDays(days);
    toast(days ? 'Code older than ' + keep.selectedOptions[0].textContent + ' is deleted automatically' + (n ? '. ' + n + ' old item' + (n > 1 ? 's' : '') + ' removed now.' : '.') : 'Your code is kept until you delete it');
    S.track('history_keep', { name: String(days) });
    paint();
  });
  $('#hist-clear').addEventListener('click', () => {
    const all = history.list();
    if (!all.length) { toast('Nothing to delete'); return; }
    if (!confirm('Delete all ' + all.length + ' items from My code' + (S.user ? ' on every device' : '') + '? This cannot be undone.')) return;
    all.forEach((x) => history.remove(x.id));
    toast('Deleted everything');
  });
  history.onChange(paint);
  S.ready.push(paint);
  paint();
})();
