async (page) => {
  /* serve the repo at http://saral.test/ and silence everything external but the CDNs */
  const ROOT = '__ROOT__';
  const BASE = 'http://saral.test';
  const errors = [];
  const ctx = page.context();
  await ctx.unrouteAll({ behavior: 'ignoreErrors' }).catch(() => {});
  await ctx.route('**/*', async (route) => {
    const url = new URL(route.request().url());
    if (url.host === 'saral.test') {
      let p = decodeURIComponent(url.pathname);
      if (p.endsWith('/')) p += 'index.html';
      const types = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', svg: 'image/svg+xml', xml: 'application/xml', webmanifest: 'application/manifest+json', txt: 'text/plain' };
      const ext = p.split('.').pop();
      try { return await route.fulfill({ path: ROOT + p, contentType: types[ext] || 'application/octet-stream' }); }
      catch { return route.fulfill({ status: 404, body: 'not found' }); }
    }
    if (/cdnjs\.cloudflare\.com|www\.gstatic\.com|fonts\.(googleapis|gstatic)\.com|cdn\.jsdelivr\.net/.test(url.host)) return route.continue();
    return route.fulfill({ status: 200, contentType: 'text/javascript', body: '' }); // ads, analytics, firebase
  });
  page.removeAllListeners('pageerror');
  page.on('pageerror', (e) => errors.push(page.url().replace(BASE, '') + ': ' + e.message));
  const go = async (path) => { const r = await page.goto(BASE + path, { waitUntil: 'load' }); await page.waitForTimeout(600); return r ? r.status() : 0; };
  const check = [];
  const ok = (name, cond, info) => check.push((cond ? 'PASS ' : 'FAIL ') + name + (info ? ' — ' + info : ''));
