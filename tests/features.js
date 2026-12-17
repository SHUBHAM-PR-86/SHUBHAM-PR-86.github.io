  /* checks the editor preview controls, the break popup, ad refresh and compare */
  await page.setViewportSize({ width: 1400, height: 900 });
  // a fake ad network: each load puts a numbered iframe where the script was
  await page.route(/bauval\.org/, (r) => r.fulfill({ contentType: 'text/javascript', body:
    "(function(){var s=document.currentScript,f=document.createElement('a');f.href='https://advertiser.test/';f.target='_blank';window.__n=(window.__n||0)+1;f.innerHTML='<img alt=ad data-n='+window.__n+' width='+window.atOptions.width+' height='+window.atOptions.height+'>';s.parentNode.insertBefore(f,s);})();" }));
  await page.context().route(/advertiser\.test/, (r) => r.fulfill({ contentType: 'text/html', body: '<title>advertiser</title>' }));
  // faster ad refresh for the test (30 s is the lowest the site allows)
  await page.addInitScript(() => {
    let c;
    Object.defineProperty(window, 'SARAL_CONFIG', { configurable: true, get: () => c, set: (v) => { if (v && v.ads) v.ads.refresh = { every: 30, max: 5 }; c = v; } });
  });
  await go('/');
  await page.evaluate(() => localStorage.clear());
  await go('/');
  /* the preview may use alert() and forms, but cannot reach this site's storage.
     (a real alert() would stop playwright-cli, so the permission is checked instead) */
  await page.evaluate(() => { const e = window.Saral.editor; e.setCode({ html: '<p>x</p>', css: '', js: "var r; try { localStorage.getItem('a'); r = 'open'; } catch (e) { r = 'sealed'; } console.log('storage ' + r);" }); e.run(); });
  await page.waitForTimeout(700);
  const pv = await page.evaluate(() => ({ sandbox: document.querySelector('#stage iframe').getAttribute('sandbox'), log: document.querySelector('#logs').textContent }));
  ok('preview allows alert and forms, site storage stays sealed', /allow-modals/.test(pv.sandbox) && /allow-forms/.test(pv.sandbox) && !/same-origin/.test(pv.sandbox) && /storage sealed/.test(pv.log), JSON.stringify(pv));

  /* an ad click opens the advertiser in a new tab */
  await go('/tools/'); await page.waitForTimeout(1200);
  const [tab] = await Promise.all([page.context().waitForEvent('page', { timeout: 5000 }).catch(() => null), page.locator('[data-ad] a').first().click({ timeout: 4000 }).catch(() => {})]);
  ok('ad click opens a new tab', !!tab);
  if (tab) await tab.close();
  await go('/'); await page.evaluate(() => localStorage.clear()); await go('/');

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
  const pop2 = await page.evaluate(() => { const b = document.querySelector('.brk-done'); return { t: b.textContent, d: b.disabled, ad: !!document.querySelector('.adpop-ad img') }; });
  ok('"Back to coding" unlocks, ad inside', !pop2.d && /Back to coding/.test(pop2.t) && pop2.ad, JSON.stringify(pop2));
  await page.click('.brk-done');
  ok('popup closes', !(await page.$('.adpop')));

  /* ad refresh: visible slots get a new ad after 30 s of activity */
  await go('/');
  await page.waitForTimeout(1500);
  const before = await page.evaluate(() => [...document.querySelectorAll('[data-ad]')].map((e) => e.dataset.ad + ':' + (e.querySelector('img') ? e.querySelector('img').dataset.n : '-') + (e.offsetParent ? '' : '(hidden)')).join(' '));
  for (let i = 0; i < 9; i++) { await page.mouse.move(300 + i * 5, 300); await page.waitForTimeout(4000); }
  const after = await page.evaluate(() => [...document.querySelectorAll('[data-ad]')].map((e) => e.dataset.ad + ':' + (e.querySelector('img') ? e.querySelector('img').dataset.n : '-') + (e.offsetParent ? '' : '(hidden)')).join(' '));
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
  const ovBox = await page.evaluate(() => ['#ov-a', '#ov-b'].map((q) => { const r = document.querySelector(q).getBoundingClientRect(); return [r.x, r.width]; }).join('|').split('|'));
  ok('overlay outputs align', ovBox[0] === ovBox[1], ovBox.join(' / '));
  await page.click('#cmp-size button[data-w="375"]');
  const c4 = await page.evaluate(() => [document.querySelector('#ov-a').style.width, document.querySelector('#ov-b').style.width]);
  ok('overlay follows the selected preview size', c4[0] === '375px' && c4[1] === '375px', JSON.stringify(c4));
  await page.click('#cmp-size button[data-w=""]');
  await page.screenshot({ path: ROOT + '/tests/.shots/overlay.png' });
  await page.click('#cmp-view button[data-view="both"]');
  await page.evaluate(() => { const [a, b] = document.querySelectorAll('.CodeMirror'); a.CodeMirror.setValue('<p>\n  hello   world\n</p>'); b.CodeMirror.setValue('<p>\nhello world\n</p>'); });
  await page.waitForTimeout(700);
  const st1 = await page.textContent('#cmp-status');
  await page.check('#cmp-ws'); await page.waitForTimeout(200);
  const st2 = await page.textContent('#cmp-status');
  ok('ignore spaces', !/same/.test(st1) && /same/.test(st2), st1 + ' | ' + st2);
  await page.uncheck('#cmp-ws');

  /* changes marked inside the outputs: B loses a whole line, changes a word and a colour */
  await page.evaluate(() => { const [a, b] = document.querySelectorAll('.CodeMirror');
    a.CodeMirror.setValue('<p><b>PLASTIC SCRAP</b></p><p>Approved buyer required.</p><p>Quantity 25 MT</p><p style="color:green">Deposit 10,000</p>');
    b.CodeMirror.setValue('<p><b>COPPER SCRAP</b></p><p>Quantity 25 MT</p><p style="color:red">Deposit 10,000</p>'); });
  await page.waitForTimeout(1200);
  const marksIn = async (id) => { const h = await page.$(id); const f = await h.contentFrame(); return f.evaluate(() => ({ ...Object.fromEntries([...CSS.highlights].map(([k, v]) => [k.slice(6), [...v].map(String).join(' / ')])), gone: [...document.querySelectorAll('[style*="line-through"]')].map((e) => e.textContent.trim()).join(' / '), body: document.body.innerText.replace(/\s+/g, ' ').trim() })); };
  const ma = await marksIn('#out-a'), mb = await marksIn('#out-b');
  ok('outputs mark removed, added and restyled words', ma.del === 'PLASTIC / Approved buyer required.' && mb.add === 'COPPER' && mb.sty === 'Deposit 10,000', JSON.stringify([ma, mb]));
  await page.click('#cmp-view button[data-view="out"]');
  ok('status speaks about the outputs', /4 words only in A/.test(await page.textContent('#cmp-status')), await page.textContent('#cmp-status'));
  await page.click('#cmp-next');
  ok('next change works in outputs', /^1 of 3$/.test(await page.textContent('#cmp-pos')), await page.textContent('#cmp-pos'));
  await page.click('#cmp-view button[data-view="overlay"]'); await page.waitForTimeout(900);
  const mm = await marksIn('#ov-b');
  ok('merged view shows removed text in place', mm.gone === 'PLASTIC / Approved buyer required.' && mm.add === 'COPPER' && mm.body === 'PLASTIC COPPER SCRAP Approved buyer required. Quantity 25 MT Deposit 10,000', JSON.stringify(mm));
  await page.click('#cmp-ov-mode button[data-mode="pixels"]');
  ok('pixel view still there', await page.evaluate(() => document.querySelector('#ov-b').style.mixBlendMode === 'difference'));
  await page.click('#cmp-view button[data-view="both"]'); await page.uncheck('#cmp-mark'); await page.waitForTimeout(900);
  ok('marks can be turned off', !(await marksIn('#out-b')).add);
  await page.check('#cmp-mark');
  await page.evaluate(() => localStorage.removeItem('saral.compare'));

  await page.unroute(/bauval\.org/);
  return check.join('\n') + '\n' + (errors.length ? 'ERRORS:\n' + errors.join('\n') : 'no page errors');
