/* SaralPad settings. Change values here; no other file needs editing. */
window.SARAL_CONFIG = {
  /* Accounts, synced history and projects, and the blog stay hidden until `firebase` holds the
     web app config from the Firebase console (Project settings → Your apps). */
  firebase: {
    apiKey: 'AIzaSyAgaUuheeOVA91Kge3avVUhd07dus_o_eU',
    authDomain: 'saralpad.firebaseapp.com',
    projectId: 'saralpad',
    storageBucket: 'saralpad.firebasestorage.app',
    messagingSenderId: '240487725315',
    appId: '1:240487725315:web:10f1d16397ed1d4faa1136',
  },

  /* Visitor numbers and feature use. Both are free. Leave '' to keep one off.
     ga4:     Google Analytics 4 measurement ID, looks like 'G-XXXXXXXXXX'
              (visitors, countries, devices, pages, and which buttons people use)
     clarity: Microsoft Clarity project ID, looks like 'abcd1234ef'
              (heatmaps of where people click and tap, and screen recordings of visits) */
  analytics: {
    ga4: 'G-YNEBX23MC7',
    clarity: '',
  },

  /* Adsterra ad units. Each slot takes a list; the first unit that fits the screen width is shown.
     key: the unit key from Adsterra · w, h: banner size · min / max: only on screens at least / at most this wide.
     IMPORTANT: create a SEPARATE unit in Adsterra for every slot (top, top2, bottom, content, side, popup).
     Reusing the same key on the same page causes tracking conflicts and lowers CPM. */
  ads: {
    host: 'https://bauval.org/22/',
    slots: {
      top: [
        { key: '74b3e4d4bf86093d96c56a1e3510aa03', w: 728, h: 90, min: 760 },
        { key: '798c80c7dca8af7edd267602e14370cd', w: 320, h: 50 },
      ],
      // second banner next to the first, on very wide screens only (replace with its own 728x90 key)
      top2: [{ key: '74b3e4d4bf86093d96c56a1e3510aa03', w: 728, h: 90, min: 1540 }],
      // fixed at the bottom of the screen (replace with its own 728x90 and 320x50 keys)
      bottom: [
        { key: '74b3e4d4bf86093d96c56a1e3510aa03', w: 728, h: 90, min: 760 },
        { key: '798c80c7dca8af7edd267602e14370cd', w: 320, h: 50 },
      ],
      // inside the page text, under the editor
      content: [{ key: '52626060ad46f154a46f61d669ed31ed', w: 300, h: 250 }],
      // tall unit beside the editor on wide screens; add a 160x600 unit key here
      side: [],
      // shown in the break reminder popup (replace with its own 300x250 key)
      popup: [{ key: '52626060ad46f154a46f61d669ed31ed', w: 300, h: 250 }],
    },
    // Native Banner (Adsterra): clean grid ads inside content areas (high CTR, safe for SEO).
    // Paste the container div id and https invoke.js src from Adsterra here to turn it on, e.g.:
    // native: { id: 'container-xxxxxxxx', src: 'https://example.com/xxxxxxxx/invoke.js' },
    native: null,
    // break reminder with an ad ("close your eyes for 5 seconds"): first one after `firstAfter` seconds
    // on the site, then at most once every `every` seconds; the "Back to coding" button unlocks after
    // `skipAfter` seconds. Set slots.popup to [] to turn it off (required before applying to AdSense).
    popup: { firstAfter: 60, every: 300, skipAfter: 5 },
    // ads change on their own: turned OFF by default to prevent invalid-traffic flags, protect CPM
    // and stay ready for Google AdSense. Set to { every: 90, max: 10 } only if you accept that risk.
    refresh: false,
    // extra ad scripts that need no slot, such as an Adsterra Social Bar: paste the https src URL of their
    // <script> tag. These run with full access to the page, so avoid Popunders / Direct Links.
    scripts: [],
    // keep full-page ad scripts off authoring pages (safer for signed-in users)
    skipScriptsOn: ['/blog/?write', '/blog/?edit='],
  },
};
