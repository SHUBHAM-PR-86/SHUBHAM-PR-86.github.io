# Deploy and accounts

## Going live
1. `node build.mjs` if `build.mjs`, `CNAME` or `config.js` firebase changed.
2. `tests/run.sh smoke`.
3. `git add -A && git commit -m "..." && git push origin main`.
4. GitHub Pages rebuilds in about a minute. Check: `curl -sI https://saralpad.revastechnologies.com/ | head -1` gives 200.
   Pages status: `gh api repos/SHUBHAM-PR-86/SHUBHAM-PR-86.github.io/pages/builds/latest --jq .status`.

## Blog pages (decision 0003)
- `node build.mjs` reads the published posts and writes a page for each. Run it before a push so new posts are included.
- `.github/workflows/blog.yml` does the same every hour on GitHub and commits `Update blog pages` to `main`.
  So `git pull` before working: the remote may be ahead. Run it by hand: GitHub → Actions → Blog pages → Run workflow.
- It needs Actions to be allowed for the repository (Settings → Actions → General). If the job cannot push,
  set Settings → Actions → General → Workflow permissions → "Read and write permissions".
- GitHub pauses scheduled jobs after 60 days without activity in the repository; a push or a manual run starts them again.
- Check a post as an AI tool sees it: `curl -s <post address> | grep -c "<h2"` gives more than 0.

## Domain
- `saralpad.revastechnologies.com`, set in the `CNAME` file and in GitHub → Settings → Pages (HTTPS enforced).
- DNS for revastechnologies.com is on **Cloudflare** (nameservers `*.ns.cloudflare.com`), not Hostinger.
  Record: CNAME `saralpad` → `shubham-pr-86.github.io`, proxy OFF (grey cloud, "DNS only").
- Never change the nameservers or other DNS records: the company website and email depend on them.
- The old address `shubham-pr-86.github.io` redirects to the domain automatically.

## Firebase (accounts, cloud sync, blog)
Project `saralpad` on the free Spark plan. Done: web app created, Google sign-in on, authorised
domain added, Firestore created (production mode).

Rules and the posts index were published on 2026-12-17 and Firebase is on. To change the rules later:
1. Firestore Database → Rules: paste the whole `firestore.rules` file → Publish.
2. Firestore Database → Indexes → Composite → Create index: collection `posts`, fields `status` Ascending,
   `publishedAt` Descending, query scope Collection → Create (takes a few minutes).

Check whether the rules are live (an author lookup is public under our rules):
```
curl -s "https://firestore.googleapis.com/v1/projects/saralpad/databases/(default)/documents/authors/x?key=<apiKey from config.js>"
```
`NOT_FOUND` means the rules are live; `PERMISSION_DENIED` means not yet.

Then switch it on in `config.js` (instructions in the comment there), `node build.mjs`, test, push.
The blog page drops its `noindex` and joins the sitemap automatically.

## Analytics
`config.js` `analytics.ga4` is set to `G-YNEBX23MC7`. Add Microsoft Clarity later by putting its project ID in `analytics.clarity`.
Ad load/block events (`ad_loaded`, `ad_blocked`), feature clicks (`feature`) and live share events (`share_static`, `share_live_create`, `share_mode`) are sent to GA4 automatically.

## Ads (Adsterra → AdSense path)
Units and keys are in `config.js` `ads.slots`.
- **Current leak to fix in Adsterra dashboard:** create a separate Banner unit for every slot so no two slots on the same page share a key:
  1. `top` 728×90 & 320×50
  2. `top2` 728×90 (separate key)
  3. `bottom` 728×90 & 320×50 (separate keys)
  4. `content` 300×250
  5. `side` 160×600 (currently empty `[]`)
  6. `popup` 300×250 (separate key)
- **Native Banner (recommended, safe, high CTR):** Adsterra → Websites → `saralpad.revastechnologies.com` → Add unit → **Native Banner**. Copy the `id="container-..."` and `src="https://.../invoke.js"` into `config.js` `ads.native`.
- **Avoid:** Popunders and Direct Links (redirect/malware/SEO risk).
- **Auto-refresh:** `ads.refresh` is turned **off** (`false`) to protect CPM, avoid invalid-traffic flags and stay ready for Google AdSense.
- **Before applying to Google AdSense:** publish 10–15 original coding tutorials on `/blog/`, expand tool text, remove Adsterra scripts, and set `ads.slots.popup` to `[]` (timed countdown popups violate Better Ads / AdSense rules).

## Firestore rules for Live Share
After pushing live share changes, publish the updated `firestore.rules`:
1. Firebase Console → project `saralpad` → **Firestore Database** → **Rules**.
2. Copy the whole `firestore.rules` file, paste it in, and click **Publish**.
Check the live rules: open `https://firestore.googleapis.com/v1/projects/saralpad/databases/(default)/documents/shares/x?key=<apiKey from config.js>` — `NOT_FOUND` means the rules are live; `PERMISSION_DENIED` means not yet.
