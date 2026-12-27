/* Accounts and cloud data (Firebase). Loaded by site.js only when a Firebase config is set. */
import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
import {
  getAuth, onAuthStateChanged, GoogleAuthProvider, signInWithPopup, signInWithCredential, signOut, connectAuthEmulator,
} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
import {
  getFirestore, connectFirestoreEmulator, collection, doc, getDoc, getDocs, setDoc, addDoc, updateDoc, deleteDoc,
  query, where, orderBy, limit, serverTimestamp, getCountFromServer, onSnapshot, arrayUnion, arrayRemove,
} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js';

const S = window.Saral;
const app = initializeApp(S.emulator ? { apiKey: 'demo', projectId: 'demo-saralpad', authDomain: 'localhost' } : S.config.firebase);
const auth = getAuth(app);
const db = getFirestore(app);
if (S.emulator) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  connectFirestoreEmulator(db, '127.0.0.1', 8080);
}

const uid = () => auth.currentUser.uid;
const mine = (name) => collection(db, 'users', uid(), name);
const ms = (t) => (t && t.toMillis ? t.toMillis() : typeof t === 'number' ? t : Date.now());
const postOut = (d) => {
  const x = d.data();
  return { id: d.id, ...x, status: x.status || 'published', createdAt: ms(x.createdAt), updatedAt: ms(x.updatedAt), publishedAt: x.publishedAt ? ms(x.publishedAt) : ms(x.createdAt) };
};
const newest = (a, b) => b.publishedAt - a.publishedAt;

S.cloud = {
  signIn: () => signInWithPopup(auth, new GoogleAuthProvider()),
  signOut: () => signOut(auth),

  /* history: one document per saved piece of code, readable only by its owner */
  saveHistory: (item) => setDoc(doc(mine('history'), item.id), {
    lang: item.lang, title: item.title, stdin: item.stdin || '', at: item.at,
    code: typeof item.code === 'string' ? item.code : JSON.stringify(item.code), web: typeof item.code !== 'string',
  }),
  deleteHistory: (id) => deleteDoc(doc(mine('history'), id)),
  async loadHistory() {
    const snap = await getDocs(query(mine('history'), orderBy('at', 'desc'), limit(100)));
    return snap.docs.map((d) => {
      const x = d.data();
      return { id: d.id, lang: x.lang, title: x.title, stdin: x.stdin || '', at: x.at, code: x.web ? JSON.parse(x.code) : x.code };
    });
  },

  /* projects of the web editor: private to their owner */
  saveProject: (p) => setDoc(doc(mine('projects'), p.id), { name: p.name, html: p.html, css: p.css, js: p.js, at: p.at }),
  deleteProject: (id) => deleteDoc(doc(mine('projects'), id)),
  async loadProjects() {
    const snap = await getDocs(query(mine('projects'), orderBy('at', 'desc'), limit(200)));
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  },

  /* posts: published ones are public, drafts only for their author */
  async listPosts({ mine: own, tag, author } = {}) {
    const base = collection(db, 'posts');
    let q;
    if (own) q = query(base, where('uid', '==', uid()), limit(200));
    else if (author) q = query(base, where('uid', '==', author), where('status', '==', 'published'), limit(100));
    else if (tag) q = query(base, where('tags', 'array-contains', tag), where('status', '==', 'published'), limit(100));
    else q = query(base, where('status', '==', 'published'), orderBy('publishedAt', 'desc'), limit(60));
    return (await getDocs(q)).docs.map(postOut).sort(own ? (a, b) => b.updatedAt - a.updatedAt : newest);
  },
  async getPost(id) {
    try {
      const d = await getDoc(doc(db, 'posts', id));
      return d.exists() ? postOut(d) : null;
    } catch (e) { if (e.code === 'permission-denied') return null; throw e; } // someone else's draft
  },
  /* post: { title, subtitle, cover, body, tags, status }; old: the post before this save, if any */
  async savePost(id, post, old) {
    const u = auth.currentUser;
    const publishNow = post.status === 'published' && !(old && old.status === 'published');
    const fields = { ...post, author: u.displayName || 'SaralPad user', photo: u.photoURL || '', updatedAt: serverTimestamp() };
    if (publishNow) fields.publishedAt = serverTimestamp();
    setDoc(doc(db, 'authors', u.uid), { name: fields.author, photo: fields.photo, updatedAt: serverTimestamp() }, { merge: true }).catch(() => {});
    if (id) { await updateDoc(doc(db, 'posts', id), fields); return id; }
    const ref = await addDoc(collection(db, 'posts'), { uid: u.uid, createdAt: serverTimestamp(), publishedAt: null, ...fields });
    return ref.id;
  },
  deletePost: (id) => deleteDoc(doc(db, 'posts', id)),

  /* authors: public name, photo and a short bio */
  async getAuthor(id) { const d = await getDoc(doc(db, 'authors', id)); return d.exists() ? d.data() : null; },
  saveBio: (bio) => setDoc(doc(db, 'authors', uid()), { name: auth.currentUser.displayName || 'SaralPad user', photo: auth.currentUser.photoURL || '', bio, updatedAt: serverTimestamp() }, { merge: true }),

  /* likes: one document per reader, so a person can like a post once */
  async likes(id) {
    const col = collection(db, 'posts', id, 'likes');
    const [count, me] = await Promise.all([
      getCountFromServer(col).then((s) => s.data().count).catch(() => 0),
      auth.currentUser ? getDoc(doc(col, uid())).then((d) => d.exists()).catch(() => false) : false,
    ]);
    return { count, me };
  },
  like: (id, on) => (on ? setDoc(doc(db, 'posts', id, 'likes', uid()), { at: serverTimestamp() }) : deleteDoc(doc(db, 'posts', id, 'likes', uid()))),

  /* responses under a post */
  async comments(id) {
    const snap = await getDocs(query(collection(db, 'posts', id, 'comments'), orderBy('createdAt', 'asc'), limit(200)));
    return snap.docs.map((d) => ({ id: d.id, ...d.data(), createdAt: ms(d.data().createdAt) }));
  },
  addComment: (id, text) => addDoc(collection(db, 'posts', id, 'comments'), {
    uid: uid(), author: auth.currentUser.displayName || 'SaralPad user', photo: auth.currentUser.photoURL || '', text, createdAt: serverTimestamp(),
  }),
  deleteComment: (id, cid) => deleteDoc(doc(db, 'posts', id, 'comments', cid)),

  /* reading list: private to the reader */
  async isSaved(id) { return auth.currentUser ? (await getDoc(doc(mine('saved'), id))).exists() : false; },
  save: (p, on) => (on ? setDoc(doc(mine('saved'), p.id), { title: p.title, author: p.author, at: Date.now() }) : deleteDoc(doc(mine('saved'), p.id))),
  async savedPosts() {
    const snap = await getDocs(query(mine('saved'), orderBy('at', 'desc'), limit(100)));
    const posts = await Promise.all(snap.docs.map((d) => S.cloud.getPost(d.id).catch(() => null)));
    return posts.filter((p) => p && p.status === 'published');
  },

  /* live share links: public by exact id, edit controlled by owner (view | approved | edit) */
  async createShare({ title, html, css, js, mode = 'view' }) {
    const u = auth.currentUser;
    const id = Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => b.toString(36).padStart(2, '0')).join('').slice(0, 10);
    const name = (u.displayName || 'SaralPad user').slice(0, 80);
    await setDoc(doc(db, 'shares', id), {
      owner: u.uid, ownerName: name, title: (title || 'Untitled').slice(0, 80),
      html: String(html || ''), css: String(css || ''), js: String(js || ''),
      mode, editors: [], updatedAt: serverTimestamp(), updatedBy: u.uid, updatedByName: name,
    });
    return id;
  },
  async getShare(id) {
    const d = await getDoc(doc(db, 'shares', id));
    if (!d.exists()) return null;
    const x = d.data();
    return { id: d.id, ...x, updatedAt: ms(x.updatedAt), editors: Array.isArray(x.editors) ? x.editors : [] };
  },
  watchShare(id, cb, onErr) {
    return onSnapshot(doc(db, 'shares', id), (d) => {
      if (!d.exists()) { cb(null); return; }
      const x = d.data();
      cb({ id: d.id, ...x, updatedAt: ms(x.updatedAt), editors: Array.isArray(x.editors) ? x.editors : [] });
    }, (err) => { if (onErr) onErr(err); });
  },
  updateShareCode(id, { html, css, js }) {
    const u = auth.currentUser;
    return updateDoc(doc(db, 'shares', id), {
      html: String(html || ''), css: String(css || ''), js: String(js || ''),
      updatedAt: serverTimestamp(), updatedBy: u.uid, updatedByName: (u.displayName || 'SaralPad user').slice(0, 80),
    });
  },
  updateShareSettings(id, { title, mode }) {
    const patch = {};
    if (typeof title === 'string') patch.title = title.slice(0, 80);
    if (mode) patch.mode = mode;
    return updateDoc(doc(db, 'shares', id), patch);
  },
  deleteShare: (id) => deleteDoc(doc(db, 'shares', id)),
  async listMyShares() {
    const snap = await getDocs(query(collection(db, 'shares'), where('owner', '==', uid()), limit(50)));
    return snap.docs.map((d) => {
      const x = d.data();
      return { id: d.id, title: x.title, mode: x.mode, updatedAt: ms(x.updatedAt), editors: x.editors || [] };
    }).sort((a, b) => b.updatedAt - a.updatedAt);
  },
  requestShareAccess(id) {
    const u = auth.currentUser;
    return setDoc(doc(db, 'shares', id, 'requests', u.uid), {
      uid: u.uid, name: (u.displayName || 'SaralPad user').slice(0, 80), photo: u.photoURL || '', at: serverTimestamp(),
    });
  },
  watchShareRequests(id, cb) {
    return onSnapshot(collection(db, 'shares', id, 'requests'), (snap) => {
      cb(snap.docs.map((d) => ({ uid: d.id, ...d.data(), at: ms(d.data().at) })).sort((a, b) => a.at - b.at));
    }, () => {});
  },
  async approveShareRequest(id, targetUid) {
    await updateDoc(doc(db, 'shares', id), { editors: arrayUnion(targetUid) });
    await deleteDoc(doc(db, 'shares', id, 'requests', targetUid)).catch(() => {});
  },
  denyShareRequest: (id, targetUid) => deleteDoc(doc(db, 'shares', id, 'requests', targetUid)),
  removeShareEditor: (id, targetUid) => updateDoc(doc(db, 'shares', id), { editors: arrayRemove(targetUid) }),
};
if (S.emulator) S.cloud._test = (name) => signInWithCredential(auth, GoogleAuthProvider.credential(JSON.stringify({ sub: name, email: name + '@example.com', email_verified: true, name })));

onAuthStateChanged(auth, async (u) => {
  if (u && S.isolateUser && S.isolateUser(u.uid)) {
    // Switched to a different account on this device: drop stale UI state before syncing the new account.
    if (S.toast) S.toast('Switched account — loading your synced data');
  }
  S.setUser(u ? { uid: u.uid, name: u.displayName, email: u.email, photo: u.photoURL } : null);
  if (!u) return;
  try { await S.history.sync(); } catch (e) { console.warn('History sync failed', e); }
  for (const fn of S.syncers || []) { try { await fn(); } catch (e) { console.warn('Sync failed', e); } }
});
