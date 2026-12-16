/* SaralPad settings. Change values here; no other file needs editing. */
window.SARAL_CONFIG = {
  /* Accounts, synced history and projects, and the blog stay hidden until `firebase` holds the
     web app config from the Firebase console (Project settings → Your apps). */
  // OFF until firestore.rules is published and the posts index exists (docs/DEPLOY.md, "Firebase").
  // To switch on: delete the `firebase: null,` line, remove the // in front of the block below,
  // run `node build.mjs`, commit and push.
  firebase: null,
  // firebase: {
  //   apiKey: 'AIzaSyAgaUuheeOVA91Kge3avVUhd07dus_o_eU',
  //   authDomain: 'saralpad.firebaseapp.com',
  //   projectId: 'saralpad',
  //   storageBucket: 'saralpad.firebasestorage.app',
  //   messagingSenderId: '240487725315',
  //   appId: '1:240487725315:web:10f1d16397ed1d4faa1136',
  // },

  /* Visitor numbers and feature use. Both are free. Leave '' to keep one off.
     ga4:     Google Analytics 4 measurement ID, looks like 'G-XXXXXXXXXX'
              (visitors, countries, devices, pages, and which buttons people use)
     clarity: Microsoft Clarity project ID, looks like 'abcd1234ef'
              (heatmaps of where people click and tap, and screen recordings of visits) */
  analytics: {
    ga4: '',
    clarity: '',
  },

  /* Adsterra banner units. Each slot takes a list; the first unit that fits the screen width is shown.
     key: the unit key from Adsterra · w, h: banner size · min / max: only on screens at least / at most this wide.
     Create a separate unit in Adsterra for every slot to see in its reports which slot earns the most. */
  ads: {
    host: 'https://bauval.org/22/',
    slots: {
      top: [
        { key: '74b3e4d4bf86093d96c56a1e3510aa03', w: 728, h: 90, min: 760 },
        { key: '798c80c7dca8af7edd267602e14370cd', w: 320, h: 50 },
      ],
      // second banner next to the first, on very wide screens only
      top2: [{ key: '74b3e4d4bf86093d96c56a1e3510aa03', w: 728, h: 90, min: 1540 }],
      // fixed at the bottom of the screen
      bottom: [
        { key: '74b3e4d4bf86093d96c56a1e3510aa03', w: 728, h: 90, min: 760 },
        { key: '798c80c7dca8af7edd267602e14370cd', w: 320, h: 50 },
      ],
      // inside the page text, under the editor
      content: [{ key: '52626060ad46f154a46f61d669ed31ed', w: 300, h: 250 }],
      // tall unit beside the editor on wide screens; add a 160x600 unit key here
      side: [],
      // shown in the full-screen ad that can be skipped
      popup: [{ key: '52626060ad46f154a46f61d669ed31ed', w: 300, h: 250 }],
    },
    // break reminder with an ad ("close your eyes for 5 seconds"): first one after `firstAfter` seconds
    // on the site, then at most once every `every` seconds; the "Back to coding" button unlocks after
    // `skipAfter` seconds. Set slots.popup to [] to turn it off.
    popup: { firstAfter: 60, every: 300, skipAfter: 5 },
    // ads change on their own: a slot gets a new ad after it has been on screen for `every` seconds
    // (minimum 30) while the visitor is active, at most `max` times per page view.
    // Set refresh: false to turn it off.
    refresh: { every: 60, max: 20 },
    // extra ad scripts that need no slot, such as an Adsterra Social Bar or Popunder:
    // paste the src URL of their <script> tag here, for example 'https://bauval.org/xx/yy/zz.js'
    scripts: [],
  },
};
