/* Accounts and cloud data (Firebase). Loaded by site.js only when a Firebase config is set. */
import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
import {
  getAuth, onAuthStateChanged, GoogleAuthProvider, signInWithPopup, signInWithCredential, signOut, connectAuthEmulator,
} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
import {
  getFirestore, connectFirestoreEmulator, collection, doc, getDoc, getDocs, setDoc, addDoc, updateDoc, deleteDoc,
  query, where, orderBy, limit, serverTimestamp,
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
const historyCol = () => collection(db, 'users', uid(), 'history');
const postOut = (d) => {
  const x = d.data();
  return { id: d.id, ...x, createdAt: x.createdAt && x.createdAt.toMillis ? x.createdAt.toMillis() : Date.now() };
};

S.cloud = {
  signIn: () => signInWithPopup(auth, new GoogleAuthProvider()),
  signOut: () => signOut(auth),

  /* history: one document per saved piece of code, readable only by its owner */
  saveHistory: (item) => setDoc(doc(historyCol(), item.id), {
    lang: item.lang, title: item.title, stdin: item.stdin || '', at: item.at,
    code: typeof item.code === 'string' ? item.code : JSON.stringify(item.code), web: typeof item.code !== 'string',
  }),
  deleteHistory: (id) => deleteDoc(doc(historyCol(), id)),
  async loadHistory() {
    const snap = await getDocs(query(historyCol(), orderBy('at', 'desc'), limit(100)));
    return snap.docs.map((d) => {
      const x = d.data();
      return { id: d.id, lang: x.lang, title: x.title, stdin: x.stdin || '', at: x.at, code: x.web ? JSON.parse(x.code) : x.code };
    });
  },

  /* posts: anyone can read, only the author can change or delete */
  async listPosts(mineOnly) {
    const base = collection(db, 'posts');
    const q = mineOnly ? query(base, where('uid', '==', uid()), limit(100)) : query(base, orderBy('createdAt', 'desc'), limit(60));
    const posts = (await getDocs(q)).docs.map(postOut);
    return posts.sort((a, b) => b.createdAt - a.createdAt);
  },
  async getPost(id) {
    const d = await getDoc(doc(db, 'posts', id));
    return d.exists() ? postOut(d) : null;
  },
  async savePost(id, { title, body, tags }) {
    const u = auth.currentUser;
    if (id) { await updateDoc(doc(db, 'posts', id), { title, body, tags, updatedAt: serverTimestamp() }); return id; }
    const ref = await addDoc(collection(db, 'posts'), {
      uid: u.uid, author: u.displayName || 'SaralPad user', photo: u.photoURL || '', title, body, tags, createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
    });
    return ref.id;
  },
  deletePost: (id) => deleteDoc(doc(db, 'posts', id)),
};
if (S.emulator) S.cloud._test = (name) => signInWithCredential(auth, GoogleAuthProvider.credential(JSON.stringify({ sub: name, email: name + '@example.com', email_verified: true, name })));

onAuthStateChanged(auth, async (u) => {
  S.setUser(u ? { uid: u.uid, name: u.displayName, email: u.email, photo: u.photoURL } : null);
  if (u) { try { await S.history.sync(); } catch (e) { console.warn('History sync failed', e); } }
});
