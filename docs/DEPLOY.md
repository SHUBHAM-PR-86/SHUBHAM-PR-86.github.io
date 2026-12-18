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

## Analytics (postponed by the owner)
Put IDs in `config.js` `analytics`: `ga4` (the Firebase web app already has `G-YNEBX23MC7`) and `clarity`.

## Ads (Adsterra)
Units and keys are in `config.js` `ads.slots`. Pending: a separate unit per slot (right now top and bottom
share one key) and a 160x600 unit for `side`. Adsterra has no published rule against refreshing ads;
AdSense forbids it, so turn `ads.refresh` off before ever moving to AdSense.
