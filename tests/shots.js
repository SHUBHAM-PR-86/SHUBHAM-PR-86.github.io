  /* screenshots for a visual check, saved in tests/.shots/ (ignored by git) */
  await page.setViewportSize({ width: 1400, height: 860 });
  await page.route(/bauval\.org/, (r) => r.fulfill({ contentType: 'text/javascript', body:
    "(function(){var s=document.currentScript;var d=document.createElement('div');d.style.cssText='width:'+atOptions.width+'px;height:'+atOptions.height+'px;background:#c7d2fe;display:grid;place-items:center;font:14px sans-serif;color:#333';d.textContent='ad '+atOptions.width+'x'+atOptions.height;s.parentNode.insertBefore(d,s);})();" }));
  await go('/');
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem('saral.adpop', Date.now()); });
  await go('/');
  await page.click('.seg.sizes button[data-w="375"]');
  await page.click('#zoom-in');
  await page.waitForTimeout(500);
  await page.screenshot({ path: ROOT + '/tests/.shots/editor-phone.png' });
  await page.click('.seg.sizes button[data-w=""]'); await page.click('#zoom-val'); await page.click('#layout-btn');
  await page.waitForTimeout(400);
  await page.screenshot({ path: ROOT + '/tests/.shots/editor-stacked.png' });
  await page.click('#layout-btn');
  await page.evaluate(() => window.Saral.popupAd(true));
  await page.waitForTimeout(1200);
  await page.screenshot({ path: ROOT + '/tests/.shots/break.png' });
  await go('/compare/');
  await page.evaluate(() => localStorage.setItem('saral.compare', JSON.stringify({
    a: '<p><b style="color:blue">PVC FILLS, ACRYLIC, FRP SCRAP</b></p>\n<p><b style="color:brown">QUANTITY (APPROX.): 25 MT</b></p>\n<p><b>AUTHORISED APPROVED BUYER REQUIRED.</b></p>\n<p>LOADING WILL BE DONE BY COMPANY. CHARGES RS. 2,000 PER VEHICLE.</p>\n<p><b style="color:green">DEPOSIT: RS. 10,000</b></p>',
    b: '<p><b style="color:blue">WIRE DRAWING POWDER WITH JUMBO BAG</b></p>\n<p><b style="color:brown">QUANTITY (APPROX.): 25 MT</b></p>\n<p>LOADING WILL BE DONE BY COMPANY. CHARGES RS. 3,000 PER VEHICLE.</p>\n<p><b style="color:red">DEPOSIT: RS. 10,000</b></p>' })));
  await go('/compare/');
  await page.evaluate(() => window.scrollTo(0, 250));
  await page.screenshot({ path: ROOT + '/tests/.shots/compare.png' });
  await page.click('#cmp-view button[data-view="diff"]');
  await page.screenshot({ path: ROOT + '/tests/.shots/compare-diff.png' });
  await page.click('#cmp-view button[data-view="out"]'); await page.waitForTimeout(700);
  await page.screenshot({ path: ROOT + '/tests/.shots/compare-out.png' });
  await page.click('#cmp-view button[data-view="overlay"]');
  await page.waitForTimeout(600);
  await page.screenshot({ path: ROOT + '/tests/.shots/compare-overlay.png' });
  await page.setViewportSize({ width: 390, height: 800 });
  await go('/');
  await page.click('#to-out');
  await page.waitForTimeout(400);
  await page.screenshot({ path: ROOT + '/tests/.shots/mobile-out.png' });
  for (const [name, w, hgt, theme] of [['blog', 1400, 900, 'dark'], ['blog-light', 1400, 900, 'light'], ['blog-mobile', 390, 800, 'dark']]) {
    await page.setViewportSize({ width: w, height: hgt });
    await go('/blog/');
    await page.evaluate((t) => { localStorage.setItem('saral.theme', JSON.stringify(t)); localStorage.setItem('saral.adpop', Date.now()); }, theme);
    await go('/blog/');
    await page.screenshot({ path: ROOT + '/tests/.shots/' + name + '-list.png' });
    const first = await page.evaluate(() => { const a = document.querySelector('#blog .post-card'); return a && a.getAttribute('href'); });
    if (!first) continue;
    await go(first); await page.waitForTimeout(1200);
    await page.screenshot({ path: ROOT + '/tests/.shots/' + name + '-post.png' });
    await page.evaluate(() => window.scrollTo(0, 900)); await page.waitForTimeout(300);
    await page.screenshot({ path: ROOT + '/tests/.shots/' + name + '-post-mid.png' });
    await page.evaluate(() => window.scrollTo(0, document.querySelector('.post-tags').getBoundingClientRect().top + scrollY - 500)); await page.waitForTimeout(300);
    await page.screenshot({ path: ROOT + '/tests/.shots/' + name + '-post-end.png' });
  }
  await page.evaluate(() => localStorage.removeItem('saral.theme'));
  await page.unroute(/bauval\.org/);
  return 'shots saved' + (errors.length ? '\nERRORS:\n' + errors.join('\n') : '');
