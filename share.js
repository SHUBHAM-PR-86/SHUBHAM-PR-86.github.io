/* Live link sharing & owner-authorized sync for the HTML/CSS/JS editor.
   Uses Firebase Firestore (`shares/{id}`) when signed in; keeps static `#z=` snapshot links too. */
(() => {
  const S = window.Saral;
  const E = S && S.editor;
  if (!E) return;
  const { $, toast, track } = S;

  const MODES = {
    view: { label: 'View only', help: 'Friends see your live updates, but cannot change your code.' },
    approved: { label: 'Approve per person', help: 'Friends request edit access. Only people you approve can edit and sync.' },
    edit: { label: 'Anyone signed-in can edit', help: 'Any signed-in person with this link can edit and sync live.' },
  };

  let activeId = '';
  let activeData = null;
  let unsub = null;
  let reqUnsub = null;
  let requests = [];
  let applyingRemote = false;
  let lastSyncedKey = '';
  let pushTimer = null;
  let followLive = true;
  let myReqSent = false;
  let knownNames = {};

  const codeKey = (c) => JSON.stringify([c.html || '', c.css || '', c.js || '']);
  const liveUrl = (id) => location.origin + '/?s=' + encodeURIComponent(id);
  const myUid = () => (S.user ? S.user.uid : '');
  const isOwner = () => !!(activeData && myUid() && activeData.owner === myUid());
  const canEdit = () => {
    if (!activeData || !myUid()) return false;
    if (activeData.owner === myUid()) return true;
    if (activeData.mode === 'edit') return true;
    if (activeData.mode === 'approved' && (activeData.editors || []).includes(myUid())) return true;
    return false;
  };
  const h = (tag, attrs, ...kids) => {
    const el = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([k, v]) => {
      if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (k === 'class') el.className = v;
      else if (v !== false && v != null) el.setAttribute(k, v === true ? '' : String(v));
    });
    kids.flat().forEach((c) => { if (c != null && c !== false) el.append(c); });
    return el;
  };
  const copyText = async (url, msg) => {
    try { await navigator.clipboard.writeText(url); toast(msg || 'Link copied'); }
    catch { window.prompt('Copy this link:', url); }
  };
  const waitForCloud = (ms = 8000) => new Promise((ok) => {
    if (S.cloud) { ok(true); return; }
    if (!S.cloudOn) { ok(false); return; }
    const start = Date.now();
    const t = setInterval(() => {
      if (S.cloud) { clearInterval(t); ok(true); }
      else if (Date.now() - start > ms) { clearInterval(t); ok(false); }
    }, 100);
  });
  const ago = (t) => {
    const s = Math.max(0, Math.round((Date.now() - t) / 1000));
    if (s < 10) return 'just now';
    if (s < 60) return s + 's ago';
    const m = Math.round(s / 60);
    if (m < 60) return m + 'm ago';
    return new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
  };

  /* ───────── live sync bar above the editor ───────── */
  function paintBar() {
    const bar = $('#live-bar');
    if (!bar) return;
    if (!activeId || !activeData) { bar.hidden = true; bar.textContent = ''; return; }
    bar.hidden = false;
    bar.textContent = '';
    const owner = isOwner();
    const editable = canEdit();
    const badgeClass = owner ? 'is-owner' : editable ? 'is-edit' : 'is-view';
    const badgeText = owner ? 'Live · Owner' : editable ? 'Live · Sync ON' : 'Live · View only';
    const updatedBy = activeData.updatedByName && activeData.updatedByName !== activeData.ownerName ? ' by ' + activeData.updatedByName : '';
    const info = h('span', { class: 'live-meta' },
      h('strong', {}, activeData.title || 'Shared code'),
      ' · by ' + (activeData.ownerName || 'SaralPad user'),
      activeData.updatedByName ? ' · updated ' + ago(activeData.updatedAt) + updatedBy : '',
    );
    const followWrap = h('label', { class: 'live-follow', title: 'Receive live updates automatically' },
      h('input', { type: 'checkbox', checked: followLive, onchange: (e) => { followLive = e.target.checked; if (followLive && activeData) applyRemote(activeData, true); } }),
      'Follow live',
    );
    const right = h('div', { class: 'live-actions' });
    right.append(followWrap);
    if (!owner && activeData.mode === 'approved' && !editable) {
      const btn = h('button', {
        class: 'btn small primary', type: 'button', disabled: myReqSent,
        onclick: async () => {
          if (!S.user) {
            try { await S.cloud.signIn(); } catch { toast('Sign in to request edit access'); return; }
          }
          try {
            await S.cloud.requestShareAccess(activeId);
            myReqSent = true;
            toast('Edit request sent to the owner');
            paintBar();
          } catch { toast('Could not send request. Try again.'); }
        },
      }, myReqSent ? 'Request sent ✓' : 'Request edit access');
      right.append(btn);
    } else if (!owner && activeData.mode === 'edit' && !S.user) {
      right.append(h('button', {
        class: 'btn small primary', type: 'button',
        onclick: async () => { try { await S.cloud.signIn(); } catch { toast('Sign-in cancelled'); } },
      }, 'Sign in to edit'));
    }
    if (owner) {
      const reqCount = requests.length;
      right.append(h('button', { class: 'btn small', type: 'button', onclick: openDialog },
        reqCount ? 'Share settings (' + reqCount + ')' : 'Share settings'));
    } else {
      right.append(h('button', { class: 'btn small', type: 'button', onclick: saveCopy }, 'Save copy'));
    }
    right.append(h('button', { class: 'btn small', type: 'button', onclick: () => copyText(liveUrl(activeId), 'Live link copied') }, 'Copy link'));
    right.append(h('button', { class: 'btn small', type: 'button', onclick: leaveLive }, 'Leave'));
    bar.append(h('span', { class: 'live-badge ' + badgeClass }, badgeText), info, right);
  }

  function applyRemote(d, force) {
    const incoming = { html: d.html || '', css: d.css || '', js: d.js || '' };
    const key = codeKey(incoming);
    if (!force && key === lastSyncedKey) return;
    const sameAsEditor = key === codeKey(E.getCode());
    lastSyncedKey = key;
    if (sameAsEditor) return;
    if (!followLive && !force) return;
    applyingRemote = true;
    E.setCode(incoming);
    applyingRemote = false;
    E.setSaved(canEdit() ? 'Synced live' : 'Viewing live (local edits not synced)');
    if (d.updatedBy && d.updatedBy !== myUid()) toast('Updated by ' + (d.updatedByName || 'collaborator'));
  }

  function stopWatching() {
    clearTimeout(pushTimer);
    if (unsub) { unsub(); unsub = null; }
    if (reqUnsub) { reqUnsub(); reqUnsub = null; }
    requests = [];
    myReqSent = false;
  }

  function startWatchingRequests() {
    if (reqUnsub) { reqUnsub(); reqUnsub = null; }
    if (!activeId || !isOwner() || !S.cloud.watchShareRequests) return;
    reqUnsub = S.cloud.watchShareRequests(activeId, (list) => {
      const had = requests.length;
      requests = list;
      if (list.length > had) toast(list[list.length - 1].name + ' requested edit access');
      paintBar();
      const dlg = $('#dlg-share');
      if (dlg && dlg.open) paintDialog();
    });
  }

  function attachShare(id, initial) {
    stopWatching();
    activeId = id;
    activeData = initial;
    followLive = true;
    lastSyncedKey = '';
    applyRemote(initial, true);
    const u = new URL(location.href);
    if (u.searchParams.get('s') !== id) {
      u.searchParams.set('s', id);
      history.replaceState(null, '', u.pathname + u.search);
    }
    unsub = S.cloud.watchShare(id, (d) => {
      if (!d) {
        toast('This live share was deleted by the owner');
        leaveLive();
        return;
      }
      const wasEditable = canEdit();
      activeData = d;
      applyRemote(d, false);
      if (!wasEditable && canEdit() && !isOwner()) {
        myReqSent = false;
        toast('Owner approved your edit access! Changes now sync live.');
      }
      paintBar();
      if (isOwner() && !reqUnsub) startWatchingRequests();
      const dlg = $('#dlg-share');
      if (dlg && dlg.open) paintDialog();
    }, () => { toast('Lost live connection. Retrying…'); });
    startWatchingRequests();
    paintBar();
  }

  function leaveLive() {
    stopWatching();
    activeId = '';
    activeData = null;
    lastSyncedKey = '';
    const u = new URL(location.href);
    if (u.searchParams.has('s')) {
      u.searchParams.delete('s');
      history.replaceState(null, '', u.pathname + (u.search || ''));
    }
    paintBar();
    toast('Left live share');
  }

  function saveCopy() {
    const code = E.getCode();
    leaveLive();
    E.setCode(code);
    E.save();
    toast('Saved a copy to your browser');
  }

  /* ───────── push local edits when authorized ───────── */
  E.onSave((code) => {
    if (!activeId || !activeData || applyingRemote) return;
    if (!canEdit()) { E.setSaved('Local edits only (not synced)'); return; }
    const key = codeKey(code);
    if (key === lastSyncedKey) { E.setSaved('Synced live'); return; }
    clearTimeout(pushTimer);
    E.setSaved('Syncing…');
    pushTimer = setTimeout(async () => {
      try {
        lastSyncedKey = key;
        await S.cloud.updateShareCode(activeId, code);
        E.setSaved('Synced live');
      } catch (e) {
        lastSyncedKey = '';
        E.setSaved('Sync failed');
        toast(e && e.code === 'permission-denied' ? 'Owner turned off edit access' : 'Could not sync changes');
      }
    }, 1200);
  });

  /* ───────── share dialog ───────── */
  async function paintDialog() {
    const body = $('#share-body');
    if (!body) return;
    body.textContent = '';

    // Section 1 (primary, recommended): Short Live Share link (`?s=<id>`)
    const liveBox = h('section', { class: 'share-sec' }, h('h3', {}, 'Short Live Link (Recommended)'));
    const staticBox = h('section', { class: 'share-sec' },
      h('h3', {}, 'Offline snapshot link (no login)'),
      h('p', { class: 'dlg-note' }, 'Packs your current code inside the URL. Later edits do not update it.'),
    );
    const estBtn = h('button', {
      class: 'btn', type: 'button',
      onclick: async () => {
        const url = await E.staticShareUrl();
        await copyText(url, url.length > 2000 ? 'Long snapshot link copied — use Short Live Link for big code!' : 'Offline share link copied');
        track('share_static');
      },
    }, 'Copy offline link');
    staticBox.append(estBtn);
    const approxBytes = new Blob([E.getCode().html || '', E.getCode().css || '', E.getCode().js || '']).size;
    if (approxBytes > 3000) {
      staticBox.append(h('p', { class: 'fine share-warn' },
        'Your code is ' + (approxBytes / 1024).toFixed(1) + ' KB, so an offline URL becomes very long. Use the Short Live Link above (looks like /?s=ab12cd34ef).'));
    }
    body.append(liveBox, staticBox);

    if (!S.cloudOn) {
      liveBox.append(h('p', { class: 'dlg-note' }, 'Live sharing is turned off on this site.'));
      return;
    }
    if (!S.cloud) {
      liveBox.append(h('p', { class: 'dlg-note' }, 'Connecting to cloud…'));
      return;
    }
    if (!S.user) {
      liveBox.append(
        h('p', { class: 'dlg-note' }, 'Get a short, clean link (like /?s=ab12cd34ef). Friends see live HTML updates in SaralPad, and edit only if you allow or approve them.'),
        h('button', {
          class: 'btn primary', type: 'button',
          onclick: async () => {
            try { await S.cloud.signIn(); paintDialog(); paintBar(); }
            catch { toast('Sign-in cancelled'); }
          },
        }, 'Sign in with Google for short link'),
      );
      return;
    }

    if (activeId && isOwner()) {
      const url = liveUrl(activeId);
      const urlIn = h('input', { class: 'field mono', readonly: true, value: url, 'aria-label': 'Live share link', onclick: (e) => e.target.select() });
      const modeSel = h('select', {
        class: 'field', 'aria-label': 'Who can edit',
        onchange: async (e) => {
          const mode = e.target.value;
          try {
            await S.cloud.updateShareSettings(activeId, { mode });
            activeData.mode = mode;
            toast('Permission updated: ' + MODES[mode].label);
            paintBar(); paintDialog();
            track('share_mode', { name: mode });
          } catch { toast('Could not update permission'); }
        },
      }, Object.entries(MODES).map(([k, v]) => {
        const opt = h('option', { value: k }, v.label);
        if (activeData.mode === k) opt.selected = true;
        return opt;
      }));
      const modeHelp = h('p', { class: 'fine' }, (MODES[activeData.mode] || MODES.view).help);
      liveBox.append(
        h('div', { class: 'share-row' }, urlIn, h('button', { class: 'btn primary', type: 'button', onclick: () => copyText(url, 'Live link copied') }, 'Copy')),
        h('label', { class: 'share-lbl' }, 'Who can edit & sync'),
        modeSel, modeHelp,
      );
      if (activeData.mode === 'approved') {
        const reqList = h('div', { class: 'share-list' }, h('h4', {}, 'Pending edit requests (' + requests.length + ')'));
        if (!requests.length) reqList.append(h('p', { class: 'fine' }, 'No pending requests. Share the link and friends can ask for edit access.'));
        requests.forEach((r) => {
          reqList.append(h('div', { class: 'share-item' },
            h('span', {}, r.name || 'SaralPad user'),
            h('button', {
              class: 'btn small primary', type: 'button',
              onclick: async () => {
                knownNames[r.uid] = r.name || 'Editor';
                try { await S.cloud.approveShareRequest(activeId, r.uid); toast('Approved ' + (r.name || 'editor')); }
                catch { toast('Could not approve request'); }
              },
            }, 'Approve'),
            h('button', {
              class: 'btn small', type: 'button',
              onclick: async () => {
                try { await S.cloud.denyShareRequest(activeId, r.uid); } catch { toast('Could not decline'); }
              },
            }, 'Decline'),
          ));
        });
        liveBox.append(reqList);

        const eds = activeData.editors || [];
        const edList = h('div', { class: 'share-list' }, h('h4', {}, 'Authorized editors (' + eds.length + ')'));
        if (!eds.length) edList.append(h('p', { class: 'fine' }, 'Only you can edit right now.'));
        eds.forEach((eu) => {
          edList.append(h('div', { class: 'share-item' },
            h('span', {}, knownNames[eu] || ('User ' + eu.slice(0, 6))),
            h('button', {
              class: 'btn small', type: 'button',
              onclick: async () => {
                try { await S.cloud.removeShareEditor(activeId, eu); toast('Removed editor access'); }
                catch { toast('Could not remove editor'); }
              },
            }, 'Remove'),
          ));
        });
        liveBox.append(edList);
      }
      liveBox.append(h('div', { class: 'dlg-actions' },
        h('button', {
          class: 'btn small danger', type: 'button',
          onclick: async () => {
            if (!confirm('Delete this live link? Friends will stop receiving sync updates.')) return;
            const id = activeId;
            try { await S.cloud.deleteShare(id); leaveLive(); $('#dlg-share').close(); }
            catch { toast('Could not delete live link'); }
          },
        }, 'Stop & delete live link'),
      ));
      return;
    }

    // Signed-in, not currently owning an active share → create form + My shared links
    const titleIn = h('input', { class: 'field', maxlength: 80, placeholder: 'Title (e.g. My landing page)', value: ($('#proj-name') && $('#proj-name').textContent) || 'My SaralPad' });
    const modeSel = h('select', { class: 'field', 'aria-label': 'Who can edit' },
      Object.entries(MODES).map(([k, v]) => h('option', { value: k }, v.label)),
    );
    const createBtn = h('button', {
      class: 'btn primary', type: 'button',
      onclick: async () => {
        createBtn.disabled = true;
        createBtn.textContent = 'Creating…';
        try {
          const code = E.getCode();
          const id = await S.cloud.createShare({ title: titleIn.value.trim() || 'Untitled', mode: modeSel.value, ...code });
          const data = {
            id, owner: S.user.uid, ownerName: S.user.name || 'SaralPad user',
            title: titleIn.value.trim() || 'Untitled', mode: modeSel.value, editors: [],
            updatedAt: Date.now(), updatedBy: S.user.uid, updatedByName: S.user.name || 'SaralPad user', ...code,
          };
          attachShare(id, data);
          await copyText(liveUrl(id), 'Live share link created & copied');
          track('share_live_create', { name: modeSel.value });
          paintDialog();
        } catch (e) {
          toast('Could not create live link. Make sure Firebase rules are updated.');
          createBtn.disabled = false;
          createBtn.textContent = 'Create live link';
        }
      },
    }, 'Create live link');
    liveBox.append(
      h('p', { class: 'dlg-note' }, 'Get a short link where friends see live HTML updates in SaralPad. You control who can edit and sync.'),
      h('label', { class: 'share-lbl' }, 'Title'), titleIn,
      h('label', { class: 'share-lbl' }, 'Who can edit & sync'), modeSel,
      h('div', { class: 'dlg-actions' }, createBtn),
    );
    const mineBox = h('div', { class: 'share-list' });
    liveBox.append(mineBox);
    if (S.cloud.listMyShares) {
      S.cloud.listMyShares().then((items) => {
        if (!items.length || !mineBox.isConnected) return;
        mineBox.append(h('h4', {}, 'My live links'));
        items.forEach((it) => {
          mineBox.append(h('div', { class: 'share-item' },
            h('span', {}, it.title + ' · ' + ((MODES[it.mode] || MODES.view).label)),
            h('button', { class: 'btn small', type: 'button', onclick: () => { $('#dlg-share').close(); openLive(it.id); } }, 'Open'),
            h('button', {
              class: 'btn small', type: 'button',
              onclick: async () => {
                if (!confirm('Delete "' + it.title + '"?')) return;
                try { await S.cloud.deleteShare(it.id); paintDialog(); toast('Deleted'); }
                catch { toast('Could not delete'); }
              },
            }, 'Delete'),
          ));
        });
      }).catch(() => {});
    }
  }

  function openDialog() {
    const dlg = $('#dlg-share');
    if (!dlg) return;
    paintDialog();
    if (!dlg.open) dlg.showModal();
  }

  async function openLive(id) {
    const ready = await waitForCloud();
    if (!ready) { toast('Live sharing is not available right now.'); return; }
    try {
      const data = await S.cloud.getShare(id);
      if (!data) { toast('That live share link does not exist or was deleted.'); history.replaceState(null, '', '/'); return; }
      attachShare(id, data);
      toast(isOwner() ? 'Opened your live share' : 'Joined live share by ' + (data.ownerName || 'SaralPad user'));
    } catch { toast('Could not open that live share link.'); }
  }

  S.share = { open: openDialog, openLive, leave: leaveLive };
  S.ready.push(() => {
    if (!activeId || !activeData) return;
    paintBar();
    E.setSaved(canEdit() ? 'Synced live' : 'Viewing live (local edits not synced)');
    if (isOwner()) startWatchingRequests();
    const dlg = $('#dlg-share');
    if (dlg && dlg.open) paintDialog();
  });

  const startId = new URLSearchParams(location.search).get('s');
  if (startId) E.started.then(() => openLive(startId));
})();
