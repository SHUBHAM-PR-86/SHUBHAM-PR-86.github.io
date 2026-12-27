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
     Note: Adsterra allows one Banner unit per size per website, so slots of the same size share that size's key. */
  ads: {
    host: 'https://bauval.org/22/',
    slots: {
      top: [
        { key: '0295029bad363dc61529f6d7ed4209b9', w: 728, h: 90, min: 760 },
        { key: 'a88d980b79b6bd0f9fc4f727cafeaacd', w: 320, h: 50 },
      ],
      // second banner next to the first, on very wide screens only
      top2: [{ key: '0295029bad363dc61529f6d7ed4209b9', w: 728, h: 90, min: 1540 }],
      // fixed at the bottom of the screen
      bottom: [
        { key: '0295029bad363dc61529f6d7ed4209b9', w: 728, h: 90, min: 760 },
        { key: 'a88d980b79b6bd0f9fc4f727cafeaacd', w: 320, h: 50 },
      ],
      // inside the page text, under the editor
      content: [{ key: '799f8a4725db5dbc0e2ed564681a1b25', w: 300, h: 250 }],
      // tall unit beside the editor on wide screens (160x600)
      side: [{ key: '5ba462b9e9f5f55bed43f0d9c9a42dfa', w: 160, h: 600 }],
      // shown in the break reminder popup
      popup: [{ key: '799f8a4725db5dbc0e2ed564681a1b25', w: 300, h: 250 }],
    },
    // Native Banner (Adsterra): clean 4:1 grid ads inside content areas (high CTR, safe for SEO).
    native: {
      id: 'container-1c010763a30d2706a22c6216282a37f5',
      src: 'https://bauval.org/21/1c010763a30d2706a22c6216282a37f5',
    },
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
