  /* checks the editor preview controls, the break popup, ad refresh and compare */
  await page.setViewportSize({ width: 1400, height: 900 });
  // a fake ad network: each load puts a numbered iframe where the script was
  await page.route(/bauval\.org/, (r) => r.fulfill({ contentType: 'text/javascript', body:
    "(function(){var s=document.currentScript;window.__ads=(window.__ads||0)+1;var f=document.createElement('iframe');f.dataset.n=window.__ads;f.width=window.atOptions.width;f.height=window.atOptions.height;s.parentNode.insertBefore(f,s);})();" }));
  // faster ad refresh for the test (30 s is the lowest the site allows)
  await page.addInitScript(() => {
    let c;
    Object.defineProperty(window, 'SARAL_CONFIG', { configurable: true, get: () => c, set: (v) => { if (v && v.ads) v.ads.refresh = { every: 30, max: 5 }; c = v; } });
  });
  await go('/');
  await page.evaluate(() => localStorage.clear());
  await go('/');

  /* preview size, zoom, layout, console height */
  const fr = () => page.evaluate(() => { const f = document.querySelector('#stage iframe'), b = document.querySelector('.fbox'); return { fw: f.style.width, fh: f.style.height, tr: f.style.transform, bw: b.style.width, framed: document.querySelector('#stage').classList.contains('framed'), size: document.querySelector('#size').textContent, zoom: document.querySelector('#zoom-val').textContent }; });
  await page.click('.seg.sizes button[data-w="375"]');
  let s = await fr();
  ok('phone width 375', s.fw === '375px' && s.framed, JSON.stringify(s));
  const h = await page.locator('.fh-r').boundingBox();
  await page.mouse.move(h.x + 6, h.y + h.height / 2); await page.mouse.down(); await page.mouse.move(h.x + 56, h.y + h.height / 2, { steps: 5 }); await page.mouse.up();
  s = await fr();
  ok('drag edge widens preview', parseInt(s.fw) >= 470 && parseInt(s.fw) <= 480, s.fw + ' custom on: ' + await page.locator('.seg.sizes button[data-w="custom"]').getAttribute('class'));
  await page.click('#zoom-out');
  s = await fr();
  ok('zoom out to 75%', s.zoom === '75%' && s.tr === 'scale(0.75)', JSON.stringify(s));
  await page.click('.seg.sizes button[data-w=""]');
  s = await fr();
  ok('desktop at 75% fills the stage', !s.framed && Math.abs(parseFloat(s.bw) - parseFloat(s.fw) * 0.75) < 2, JSON.stringify(s));
  await page.click('#zoom-val');
  ok('zoom reset', (await fr()).zoom === '100%');
  await page.click('#layout-btn');
  const lay = await page.evaluate(() => ({ l: document.body.dataset.layout, ed: document.querySelector('.editor-pane').getBoundingClientRect(), out: document.querySelector('.out-pane').getBoundingClientRect() }));
  ok('output below code', lay.l === 'stack' && lay.out.top >= lay.ed.bottom - 1 && lay.out.width > 1000, JSON.stringify(lay));
  const g = await page.locator('#gutter').boundingBox();
  await page.mouse.move(g.x + 100, g.y + 3); await page.mouse.down(); await page.mouse.move(g.x + 100, g.y - 80, { steps: 4 }); await page.mouse.up();
  const split = await page.evaluate(() => JSON.parse(localStorage.getItem('saral.view')).split);
  ok('drag splitter when stacked', split < 50, 'split ' + split);
  await page.click('#layout-btn');
  const cg = await page.locator('#con-grip').boundingBox();
  await page.mouse.move(cg.x + 50, cg.y + 2); await page.mouse.down(); await page.mouse.move(cg.x + 50, cg.y - 100, { steps: 4 }); await page.mouse.up();
  const con = await page.evaluate(() => document.querySelector('.console-body').getBoundingClientRect().height);
  ok('console taller', con > 220, 'height ' + con);
  await page.click('#fullscreen');
  await page.waitForTimeout(300);
  const fs1 = await page.evaluate(() => { const r = document.querySelector('.out-pane').getBoundingClientRect(); return r.width >= innerWidth - 1 && r.height >= innerHeight - 1; });
  ok('full screen covers the window', fs1);
  await page.keyboard.press('Escape'); await page.waitForTimeout(300);
  if (await page.evaluate(() => !!document.fullscreenElement)) await page.evaluate(() => document.exitFullscreen());
  await page.waitForTimeout(200);
  await go('/');
  const kept = await page.evaluate(() => JSON.parse(localStorage.getItem('saral.view')));
  ok('view settings kept after reload', kept.con > 220 && kept.layout === 'side', JSON.stringify(kept));
  ok('no errors in editor', !errors.length, errors.join(' | '));

  /* break popup */
  await go('/?adpreview&popup');
  await page.waitForTimeout(800);
  const pop = await page.evaluate(() => { const b = document.querySelector('.adpop'); return b && { title: b.querySelector('h3').textContent, btn: b.querySelector('.brk-done').textContent, dis: b.querySelector('.brk-done').disabled, label: b.querySelector('.adpop-label').textContent }; });
  ok('break popup shows a tip and locks for 5 s', pop && pop.dis && /Relax/.test(pop.btn) && pop.label === 'Advertisement', JSON.stringify(pop));
  await page.waitForTimeout(5300);
  const pop2 = await page.evaluate(() => { const b = document.querySelector('.brk-done'); return { t: b.textContent, d: b.disabled, ad: !!document.querySelector('.adpop-ad iframe') }; });
  ok('"Back to coding" unlocks, ad inside', !pop2.d && /Back to coding/.test(pop2.t) && pop2.ad, JSON.stringify(pop2));
  await page.click('.brk-done');
  ok('popup closes', !(await page.$('.adpop')));

  /* ad refresh: visible slots get a new ad after 30 s of activity */
  await go('/');
  await page.waitForTimeout(1500);
  const before = await page.evaluate(() => [...document.querySelectorAll('[data-ad]')].map((e) => e.dataset.ad + ':' + (e.querySelector('iframe') ? e.querySelector('iframe').dataset.n : '-') + (e.offsetParent ? '' : '(hidden)')).join(' '));
  for (let i = 0; i < 9; i++) { await page.mouse.move(300 + i * 5, 300); await page.waitForTimeout(4000); }
  const after = await page.evaluate(() => [...document.querySelectorAll('[data-ad]')].map((e) => e.dataset.ad + ':' + (e.querySelector('iframe') ? e.querySelector('iframe').dataset.n : '-') + (e.offsetParent ? '' : '(hidden)')).join(' '));
  ok('visible ads changed by themselves', before !== after, before + '  →  ' + after);

  /* compare */
  await go('/compare/');
  const c1 = await page.evaluate(() => ({ st: document.querySelector('#cmp-status').textContent, words: document.querySelectorAll('.cmp-w-del, .cmp-w-add').length, pos: document.querySelector('#cmp-pos').textContent }));
  ok('compare marks changed words', c1.words > 0, JSON.stringify(c1));
  await page.click('#cmp-next');
  ok('next change', /^1 of \d+/.test(await page.textContent('#cmp-pos')), await page.textContent('#cmp-pos'));
  await page.click('#cmp-view button[data-view="diff"]');
  const c2 = await page.evaluate(() => ({ rows: document.querySelectorAll('.drow').length, marks: document.querySelectorAll('.drow mark').length }));
  ok('diff view shows word marks', c2.marks > 0, JSON.stringify(c2));
  await page.click('#cmp-view button[data-view="overlay"]');
  const c3 = await page.evaluate(() => ({ a: document.querySelector('#ov-a').srcdoc.length, blend: document.querySelector('#ov-b').style.mixBlendMode, vis: !document.querySelector('#cmp-overlay').hidden }));
  ok('spot the difference overlay', c3.vis && c3.a > 0 && c3.blend === 'difference', JSON.stringify(c3));
  await page.screenshot({ path: ROOT + '/tests/.shots/overlay.png' });
  await page.click('#cmp-view button[data-view="both"]');
  await page.evaluate(() => { const [a, b] = document.querySelectorAll('.CodeMirror'); a.CodeMirror.setValue('<p>\n  hello   world\n</p>'); b.CodeMirror.setValue('<p>\nhello world\n</p>'); });
  await page.waitForTimeout(700);
  const st1 = await page.textContent('#cmp-status');
  await page.check('#cmp-ws'); await page.waitForTimeout(200);
  const st2 = await page.textContent('#cmp-status');
  ok('ignore spaces', !/same/.test(st1) && /same/.test(st2), st1 + ' | ' + st2);
  await page.uncheck('#cmp-ws');
  await page.evaluate(() => localStorage.removeItem('saral.compare'));

  await page.unroute(/bauval\.org/);
  return check.join('\n') + '\n' + (errors.length ? 'ERRORS:\n' + errors.join('\n') : 'no page errors');
