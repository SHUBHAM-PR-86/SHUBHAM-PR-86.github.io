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
  const fr = () => page.evaluate(() => { const f = document.querySelector('#stage iframe'), b = document.querySelector('.fbox'); return { fw: f.style.width, fh: f.style.height, tr: f.style.transform, zm: f.style.zoom, shown: Math.round(f.getBoundingClientRect().width), bw: b.style.width, framed: document.querySelector('#stage').classList.contains('framed'), size: document.querySelector('#size').textContent, zoom: document.querySelector('#zoom-val').textContent }; });
  await page.click('.seg.sizes button[data-w="375"]');
  let s = await fr();
  ok('phone width 375', s.fw === '375px' && s.framed, JSON.stringify(s));
  const h = await page.locator('.fh-r').boundingBox();
  await page.mouse.move(h.x + 6, h.y + h.height / 2); await page.mouse.down(); await page.mouse.move(h.x + 56, h.y + h.height / 2, { steps: 5 }); await page.mouse.up();
  s = await fr();
  ok('drag edge widens preview', parseInt(s.fw) >= 470 && parseInt(s.fw) <= 480, s.fw + ' custom on: ' + await page.locator('.seg.sizes button[data-w="custom"]').getAttribute('class'));
  await page.click('#zoom-out');
  s = await fr();
  ok('zoom out to 75%', s.zoom === '75%' && (s.zm === '0.75' || s.tr === 'scale(0.75)'), JSON.stringify(s));
  // CSS zoom redraws the page (sharp text); a transform would only stretch a picture of it
  ok('zoom keeps text sharp (CSS zoom, frame fills its box)', s.zm === '0.75' && !s.tr && Math.abs(s.shown - parseFloat(s.bw)) < 2, JSON.stringify(s));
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
  const popBox = await page.evaluate(() => { const r = document.querySelector('.adpop-box').getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height) }; });
  ok('break popup is small', popBox.w <= 340 && popBox.h <= 470, JSON.stringify(popBox));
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

  /* blog: posts are real pages that can be read without the database or JavaScript */
  const md = await (async () => { await go('/blog/'); return page.evaluate(() => {
    const M = window.SaralMd, box = document.createElement('div');
    box.innerHTML = M.render('## Hi\n\n<img src=x onerror="window.__x=1"> <script>window.__x=1</script> [a](javascript:alert(1)) [b](https://ok.test/) **bold**\n\nName\tAge\nAsha\t12\n\n```js\n<b>\n```').html;
    document.body.append(box);
    const r = { bad: box.querySelectorAll('script, [onerror], a[href^="javascript"]').length, img: box.querySelectorAll('img').length, link: box.querySelector('a') && box.querySelector('a').href, bold: !!box.querySelector('strong'), cells: box.querySelectorAll('td').length, code: box.querySelector('pre code').textContent,
      paste: M.fromHtml('<h1>Title</h1><p>One <b>bold</b> and <a href="https://ok.test/">link</a></p><ul><li>a</li><li>b</li></ul><table><tr><th>N</th><th>A</th></tr><tr><td>x</td><td>1</td></tr></table><script>bad()</script>') };
    box.remove();
    return r;
  }); })();
  await page.waitForTimeout(200);
  ok('post text is escaped: no script, no handlers, no javascript: links', md.bad === 0 && md.img === 0 && md.link === 'https://ok.test/' && md.bold && md.code === '<b>' && !(await page.evaluate(() => window.__x)), JSON.stringify(md));
  ok('tab-separated lines become a table', md.cells === 2, 'cells ' + md.cells);
  ok('pasted rich text becomes Markdown', /^## Title\n\nOne \*\*bold\*\* and \[link\]\(https:\/\/ok\.test\/\)\n\n- a\n- b\n\n\| N \| A \|\n\| --- \| --- \|\n\| x \| 1 \|$/.test(md.paste) , JSON.stringify(md.paste));
  const first = await page.evaluate(() => { const a = document.querySelector('#blog .post-card'); return a && a.getAttribute('href'); });
  if (first) {
    ok('blog list is in the page and links to post pages', /^\/blog\/[a-z0-9-]*[A-Za-z0-9_-]+\/$/.test(first), first);
    const raw = await page.evaluate((u) => fetch(u).then((r) => r.text()), first); // the file as a crawler or an AI tool gets it: no JavaScript has run
    ok('post page has its text without JavaScript', /<article class="post">[\s\S]*<div class="post-body">\s*<(p|h2)/.test(raw) && !/Loading…/.test(raw) && /"@type":"BlogPosting"/.test(raw), 'length ' + raw.length);
    await go(first);
    await page.waitForTimeout(1500);
    const post = await page.evaluate(() => ({ h1: !!document.querySelector('.post h1'), body: document.querySelector('.post-body').textContent.length, bar: !!document.querySelector('.read-bar i'), msg: document.querySelector('#blog > p.lead') && document.querySelector('#blog > p.lead').textContent }));
    ok('post stays readable when the database does not answer', post.h1 && post.body > 100 && !post.msg, JSON.stringify(post));
    await page.evaluate(() => window.scrollTo(0, document.querySelector('.post-body').getBoundingClientRect().bottom + scrollY));
    await page.waitForTimeout(300);
    const read = await page.evaluate(() => ({ bar: document.querySelector('.read-bar i').style.transform, left: document.querySelector('.read-left').textContent }));
    ok('reading progress fills at the end', read.bar === 'scaleX(1)' && /Done/.test(read.left), JSON.stringify(read));
    const id = first.replace(/\/$/, '').split('-').pop();
    await go('/blog/?p=' + id);
    ok('old ?p= link goes to the post page', page.url() === BASE + first, page.url());
  } else check.push('SKIP blog post page checks: no published post in blog/posts.json');
  /* blog with a stand-in database: the script paints lists, a post and the editor from its answers */
  await page.route('**/cloud.js', (r) => r.fulfill({ contentType: 'text/javascript', body: `
    const S = window.Saral, at = Date.UTC(2026, 0, 5);
    const mk = (id, title, body) => ({ id, uid: 'u1', author: 'Asha', photo: '', title, subtitle: 'A test subtitle', cover: '', tags: ['test', 'demo'], status: 'published', body, createdAt: at, updatedAt: at, publishedAt: at });
    const posts = [mk('testpost0000000000a1', 'First test post', '## One\\n\\nHello **world**.\\n\\n## Two\\n\\nMore.\\n\\n## Three\\n\\n\`\`\`js\\nlet a = 1;\\n\`\`\`\\n\\n' + 'Long text. '.repeat(400)), mk('testpost0000000000b2', 'Second test post', 'Short body of the second post.')];
    let likes = 2, liked = false;
    S.cloud = {
      listPosts: async () => posts, getPost: async (id) => posts.find((p) => p.id === id) || null, savedPosts: async () => [], getAuthor: async () => null,
      likes: async () => ({ count: likes, me: liked }), like: async (id, on) => { liked = on; }, isSaved: async () => false, save: async () => {},
      comments: async () => [], savePost: async () => 'x',
    };
    S.setUser(new URLSearchParams(location.search).has('as') ? { uid: 'u1', name: 'Asha' } : null);` }));
  await go('/blog/'); await page.waitForTimeout(400);
  const lst = await page.evaluate(() => ({ cards: document.querySelectorAll('#blog .post-card').length, lead: document.querySelectorAll('#blog .post-card.is-lead').length, hero: !!document.querySelector('.blog-hero h1'), href: document.querySelector('#blog .post-card').getAttribute('href') }));
  ok('blog list paints cards from the database', lst.cards === 2 && lst.lead === 1 && lst.hero && lst.href === '/blog/?p=testpost0000000000a1', JSON.stringify(lst));
  await go('/blog/?p=testpost0000000000a1&as'); await page.waitForTimeout(500);
  const pp = await page.evaluate(() => ({ h1: document.querySelector('.post h1').textContent, toc: document.querySelectorAll('.toc a').length, h2: document.querySelectorAll('.post-body h2').length, likeBtns: [...document.querySelectorAll('.btn.like')].map((b) => b.textContent), end: !!document.querySelector('.post-end'), next: document.querySelectorAll('.read-next .post-card').length, copy: !!document.querySelector('.post-body pre .copy'), edit: !!document.querySelector('.post-actions a[href*="edit="]') }));
  ok('post has contents list, like buttons with the count, end card and next posts', pp.h1 === 'First test post' && pp.toc === 3 && pp.h2 === 3 && pp.likeBtns.length === 2 && pp.likeBtns.every((x) => x === '♡ 2') && pp.end && pp.next === 1 && pp.copy && pp.edit, JSON.stringify(pp));
  await page.click('.post-end .btn.like');
  ok('a like shows on both buttons', (await page.evaluate(() => [...document.querySelectorAll('.btn.like')].map((b) => b.textContent).join())) === '♥ 3,♥ 3');
  await page.click('.toc a[href="#three"]'); await page.waitForTimeout(400);
  ok('contents list marks the part being read', (await page.evaluate(() => (document.querySelector('.toc a.is-on') || {}).textContent)) === 'Three');
  await go('/blog/?write&as'); await page.waitForTimeout(400);
  await page.evaluate(() => localStorage.removeItem('saral.draft.new'));
  await page.evaluate(() => {
    const ta = document.querySelector('#blog textarea'), dt = new DataTransfer();
    dt.setData('text/html', '<h2>Pasted heading</h2><p>Some <strong>bold</strong> text</p><table><tr><th>A</th><th>B</th></tr><tr><td>1</td><td>2</td></tr></table>');
    dt.setData('text/plain', 'Pasted heading Some bold text A B 1 2');
    ta.focus(); ta.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
  });
  await page.waitForTimeout(500);
  const ed = await page.evaluate(() => ({ text: document.querySelector('#blog textarea').value, h2: !!document.querySelector('.editor-preview h2'), td: document.querySelectorAll('.editor-preview td').length, tools: document.querySelectorAll('.md-tools button').length }));
  ok('pasting rich text into the editor keeps headings and tables', /^## Pasted heading/.test(ed.text) && /\| A \| B \|/.test(ed.text) && ed.h2 && ed.td === 2 && ed.tools === 13, JSON.stringify(ed));
  await page.evaluate(() => localStorage.removeItem('saral.draft.new'));
  await page.unroute('**/cloud.js');
  ok('no errors on blog pages', !errors.length, errors.join(' | '));

  await page.unroute(/bauval\.org/);
  return check.join('\n') + '\n' + (errors.length ? 'ERRORS:\n' + errors.join('\n') : 'no page errors');
