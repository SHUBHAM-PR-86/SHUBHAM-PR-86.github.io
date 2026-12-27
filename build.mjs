// Generates the language, tools, compare, history and blog pages, the sitemap and robots.txt.
// Run: node build.mjs
// index.html (the web editor), about.html and privacy.html are written by hand; this script keeps
// their site address in step with SITE.
import { mkdirSync, writeFileSync, readFileSync, existsSync, readdirSync, rmSync } from 'node:fs';

const file = (f) => new URL(f, import.meta.url);
// The site address. Put your own domain or subdomain (for example saralpad.example.com) in a file
// named CNAME and GitHub Pages serves the site there; without it the github.io address is used.
const DOMAIN = existsSync(file('CNAME')) ? readFileSync(file('CNAME'), 'utf8').trim() : '';
const SITE = DOMAIN ? 'https://' + DOMAIN : 'https://shubham-pr-86.github.io';
const TODAY = new Date().toISOString().slice(0, 10);
const BLOG_ON = !/firebase:\s*null/.test(readFileSync(file('config.js'), 'utf8'));
const CM = 'https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.16';

const LOGO = '<svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true"><g fill="none" stroke="url(#g)" stroke-width="3.2" stroke-linecap="round"><path d="M3 12q3.250-6 6.500 0t6.500 0 6.500 0 6.500 0"/><path d="M3 22q3.250-6 6.500 0t6.500 0 6.500 0 6.500 0"/></g><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8fe3ff"/><stop offset="1" stop-color="#6c5cff"/></linearGradient></defs></svg>';

export const RAIL = `<nav class="rail" aria-label="SaralPad sections">
    <a href="/" title="HTML, CSS and JavaScript editor"><b>&lt;/&gt;</b><span>Web</span></a>
    <a href="/python/" title="Online Python compiler"><b>Py</b><span>Python</span></a>
    <a href="/java/" title="Online Java compiler"><b>Jv</b><span>Java</span></a>
    <a href="/dart/" title="Online Dart compiler"><b>Dt</b><span>Dart</span></a>
    <a href="/c/" title="Online C compiler"><b>C</b><span>C</span></a>
    <a href="/cpp/" title="Online C++ compiler"><b>C++</b><span>C++</span></a>
    <i></i>
    <a href="/tools/" title="Developer tools"><b>{ }</b><span>Tools</span></a>
    <a href="/compare/" title="Compare two HTML codes and their outputs"><b>⇆</b><span>Compare</span></a>
    <a href="/history/" title="Code you ran or saved"><b>≡</b><span>My code</span></a>
    <a href="/blog/" title="Posts from the community" data-cloud hidden><b>✎</b><span>Blog</span></a>
  </nav>`;

// Ad slots are filled by site.js from config.js (ads.slots). Empty slots stay hidden.
const AD_TOP = `<!-- ═══ AD SLOT 1: top banners (config.js: ads.slots.top and top2) ═══ -->
  <div class="ad-row" id="ad-top"><div class="ad-slot" data-ad="top" data-label="Ad · top 728×90"></div><div class="ad-slot" data-ad="top2" data-label="Ad · top, wide screens"></div></div>`;
const AD_BOTTOM = `<!-- ═══ AD SLOT 2: bottom banner, always on screen (config.js: ads.slots.bottom) ═══ -->
  <div class="ad-slot" id="ad-bottom" data-ad="bottom" data-label="Ad · bottom 728×90"></div>`;
const AD_STICKY = `<!-- ═══ AD SLOT 2: bottom banner fixed to the screen, with a close button (config.js: ads.slots.bottom) ═══ -->
<div class="ad-sticky" id="ad-sticky" hidden><div class="ad-slot" data-ad="bottom" data-label="Ad · sticky bottom 728×90"></div><button class="ad-close" type="button" aria-label="Close ad">✕</button></div>`;
const AD_CONTENT = `<!-- ═══ AD SLOT 3: in-content 300x250 (config.js: ads.slots.content) ═══ -->
  <div class="ad-slot" id="ad-content" data-ad="content" data-label="Ad · in-content 300×250"></div>
  <div class="ad-slot ad-native" data-ad="native" data-label="Ad · native banner"></div>`;
const AD_SIDE = `<!-- ═══ AD SLOT 4: side 160x600, wide screens only (config.js: ads.slots.side) ═══ -->
    <aside class="ad-slot" id="ad-side" data-ad="side" data-label="Ad · side 160×600"></aside>`;

const head = ({ title, desc, path, editor, extra = '', ld = [], type = 'website', image = '' }) => `<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="${SITE}${path}">
<meta name="theme-color" content="#0f1117">
<meta property="og:type" content="${type}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${SITE}${path}">
<meta property="og:site_name" content="SaralPad">
<meta property="og:image" content="${image || SITE + '/og.png'}">${image ? '' : '\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">'}
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${desc}">
<meta name="twitter:image" content="${image || SITE + '/og.png'}">
<meta name="color-scheme" content="dark light">
<meta name="referrer" content="strict-origin-when-cross-origin">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700&family=JetBrains+Mono:wght@400;600&display=swap" rel="stylesheet">
${editor ? `<link rel="stylesheet" href="${CM}/codemirror.min.css">\n<link rel="stylesheet" href="${CM}/addon/hint/show-hint.min.css">\n` : ''}<link rel="stylesheet" href="/style.css">
${ld.map((x) => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', ...x }).replace(/</g, '\\u003c')}</script>\n`).join('')}${extra}<script src="/config.js"></script>
<script src="/site.js"></script>
</head>`;

const brand = `<a class="brand" href="/" aria-label="SaralPad home">
      ${LOGO}
      <span>Saral<b>Pad</b></span>
    </a>`;
const account = '<button class="btn account" id="account" hidden>Sign in</button>';
const searchBtn = '<button class="btn search-btn" data-search title="Search tools, pages, actions and your code (Ctrl+K)">⌕ <span class="hide-sm">Search</span> <kbd class="hide-sm">Ctrl K</kbd></button>';
const faqLd = (qa) => ({ '@type': 'FAQPage', mainEntity: qa.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, '') } })) });
const crumbs = (...items) => ({ '@type': 'BreadcrumbList', itemListElement: [['SaralPad', '/'], ...items].map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + path })) });
const foot = `<footer class="foot">
    <span>© <span id="year">2026</span> SaralPad</span>
    <a href="/about.html">About &amp; contact</a>
    <a href="/privacy.html">Privacy policy</a>
  </footer>`;

/* ── language runner pages ── */
const LANGS = [
  { id: 'python', name: 'Python', file: 'main.py', ver: 'Python 3.13', mode: ['python/python'],
    uses: 'practising for exams, trying a snippet from a tutorial, or checking an idea before you put it in a project',
    faq: ['Can I use libraries such as NumPy?', 'The standard library is available. Extra packages such as NumPy or pandas are not installed.'] },
  { id: 'java', name: 'Java', file: 'Main.java', ver: 'Java 25', mode: ['clike/clike'],
    uses: 'college assignments, interview practice and learning classes and objects without installing a JDK',
    faq: ['What should my class be called?', 'Any name works. Put your <code>main</code> method in one class and keep all classes in the single file.'] },
  { id: 'dart', name: 'Dart', file: 'main.dart', ver: 'Dart 3.9', mode: ['clike/clike', 'dart/dart'],
    uses: 'learning Dart before Flutter, testing a function, or trying new language features',
    faq: ['Can I run Flutter code here?', 'No. This page runs plain Dart programs that print text. Flutter widgets need the Flutter tools.'] },
  { id: 'c', name: 'C', file: 'main.c', ver: 'GCC 15', mode: ['clike/clike'],
    uses: 'lab programs, pointers and arrays practice, and checking small pieces of code quickly',
    faq: ['Which compiler is used?', 'Your program is compiled with GCC 15 on Linux.'] },
  { id: 'cpp', name: 'C++', file: 'main.cpp', ver: 'GCC 15', mode: ['clike/clike'],
    uses: 'competitive programming practice, STL experiments and course work',
    faq: ['Which C++ standard is used?', 'Your program is compiled with GCC 15 and its default standard, which includes modern C++ features and the full STL.'] },
];

const langFaq = (l) => [
  [`Is this ${l.name} compiler free?`, 'Yes. It is free to use and is supported by advertising.'],
  l.faq,
  ['How do I give input to my program?', 'Type everything the program will read in the Input box before you press Run, each value on its own line. The program cannot ask you questions while it is running.'],
  ['Where does my code run?', 'When you press Run, your code and input are sent to <a href="https://godbolt.org/" rel="noopener">Compiler Explorer</a>, a free public service that compiles and runs it and sends back the output. Do not put passwords or private data in your code.'],
  ['Are there limits?', 'Programs that run for a long time or print a very large amount of text are stopped. The program cannot open network connections or read files.'],
];
const langPage = (l) => `${head({
  title: `Online ${l.name} Compiler — run ${l.name} code free | SaralPad`,
  desc: `Free online ${l.name} compiler and editor. Write ${l.name} code, give input, press Run and see the output in seconds. Examples, share links and saved history. Nothing to install.`,
  path: `/${l.id}/`, editor: true,
  ld: [
    { '@type': 'WebApplication', name: `SaralPad ${l.name} compiler`, url: `${SITE}/${l.id}/`, applicationCategory: 'DeveloperApplication', operatingSystem: 'Any', browserRequirements: 'Requires JavaScript', description: `Free online ${l.name} compiler with input, examples and share links.`, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } },
    faqLd(langFaq(l)),
    crumbs([`${l.name} compiler`, `/${l.id}/`]),
  ],
})}
<body data-view="code" data-lang="${l.id}">

<div class="app">
  <header class="bar">
    ${brand}
    <span class="saved" id="saved" aria-live="polite"></span>
    <nav class="actions" aria-label="Editor actions">
      <button class="btn primary" id="run" data-act="run" title="Run (Ctrl+Enter)">▶ Run</button>
      <button class="btn hide-sm" data-act="share" title="Copy a link to your code">Share</button>
      ${searchBtn}
      <button class="btn" id="more" aria-haspopup="true" aria-expanded="false">More ▾</button>
      ${account}
    </nav>
    <div class="menu" id="menu" hidden>
      <button class="only-sm" data-act="share">Share link</button>
      <button data-act="download">Download ${l.file}</button>
      <button data-act="copyout">Copy the output</button>
      <button data-act="clean">Remove extra spaces</button>
      <button data-act="hints">Suggestions while typing <span>On</span></button>
      <div class="menu-row"><span>Text size</span><button data-act="font-" aria-label="Smaller text">A−</button><button data-act="font+" aria-label="Bigger text">A+</button></div>
      <button data-act="theme">Light / dark theme</button>
      <button data-act="reset">Start over</button>
    </div>
  </header>

  ${AD_TOP}

  <div class="body">
  ${RAIL}
  <main class="work" id="work">
    <section class="pane editor-pane" aria-label="Code editor">
      <div class="tabs">
        <span class="tab is-on"><i class="dot js"></i>${l.file}</span>
        <select class="pill" id="examples" aria-label="Load an example"><option value="">Examples</option></select>
        <span class="size" id="chars"></span>
        <span class="grow"></span>
        <button class="tab view-switch" id="to-out">Output →</button>
      </div>
      <div class="editors"><div class="ed is-on" id="editor"></div></div>
    </section>

    <div class="gutter" id="gutter" role="separator" aria-orientation="vertical" title="Drag to resize"></div>

    <section class="pane out-pane" aria-label="Output">
      <div class="tabs">
        <button class="tab view-switch" id="to-code">← Code</button>
        <span class="tab is-on">Output</span>
        <span class="run-status" id="out-status" role="status"></span>
        <span class="grow"></span>
        <span class="size">${l.ver}</span>
        <button class="tab" data-act="run" title="Run the code again">⟳ Run again</button>
      </div>
      <pre class="run-out" id="out" aria-live="polite"></pre>
      <div class="console" id="input-box">
        <div class="console-head">
          <button class="tab" id="input-toggle">Input <small>(what the program reads)</small></button>
        </div>
        <div class="console-body">
          <textarea id="stdin" class="stdin" spellcheck="false" aria-label="Program input" placeholder="If your program asks for input, type it here before you press Run. One value per line."></textarea>
        </div>
      </div>
    </section>
  </main>
  ${AD_SIDE}
  </div>

  ${AD_BOTTOM}
</div>

<article class="content">
  <h1>Online ${l.name} compiler</h1>
  <p class="lead">Write ${l.name} on the left, press <strong>Run</strong> and read the output on the right. It is free, there is nothing to install, and it works on a phone too. Good for ${l.uses}.</p>

  <div class="features">
    <div><h3>Run in seconds</h3><p>Your program is compiled and run with ${l.ver}. Errors are shown with their line numbers.</p></div>
    <div><h3>Give input</h3><p>Programs that read from the keyboard work. Type the input in the Input box before you run.</p></div>
    <div><h3>Ready examples</h3><p>Open Examples to load small programs: hello world, reading input, and more.</p></div>
    <div><h3>Share with one link</h3><p>Share copies a link that contains your code and input. Anyone who opens it sees the same program.</p></div>
    <div><h3>Your history</h3><p>Every program you run is kept in <a href="/history/">My code</a>, so you can search for it and open it again.</p></div>
    <div><h3>More languages</h3><p>Switch from the side bar: <a href="/python/">Python</a>, <a href="/java/">Java</a>, <a href="/dart/">Dart</a>, <a href="/c/">C</a>, <a href="/cpp/">C++</a> and <a href="/">HTML, CSS &amp; JS</a>.</p></div>
  </div>

  ${AD_CONTENT}

  <h2>How to use it</h2>
  <ol>
    <li>Type your code in the editor, or pick one from <strong>Examples</strong>.</li>
    <li>If the program reads input, type it in the <strong>Input</strong> box, one value per line.</li>
    <li>Press <strong>Run</strong> or <kbd>Ctrl</kbd>+<kbd>Enter</kbd>.</li>
    <li>Press <kbd>Ctrl</kbd>+<kbd>S</kbd> to keep a copy in <a href="/history/">My code</a>.</li>
  </ol>

  <h2>Questions</h2>
  ${langFaq(l).map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('\n  ')}

  ${foot}
</article>

<div class="toast" id="toast" role="status"></div>

<script src="${CM}/codemirror.min.js"></script>
${l.mode.map((m) => `<script src="${CM}/mode/${m}.min.js"></script>`).join('\n')}
<script src="${CM}/addon/edit/closebrackets.min.js"></script>
<script src="${CM}/addon/edit/matchbrackets.min.js"></script>
<script src="${CM}/addon/selection/active-line.min.js"></script>
<script src="${CM}/addon/hint/show-hint.min.js"></script>
<script src="/lang.js"></script>
</body>
</html>
`;

/* ── content pages (tools, history, blog) ── */
const contentPage = ({ title, desc, path, extra, main, scripts, page, ld, editor, wide, type, image }) => `${head({ title, desc, path, extra, ld, editor, type, image })}
<body data-page="${page}">

<header class="bar">
  ${brand}
  <span class="grow"></span>
  <nav class="actions">${searchBtn}<a class="btn primary" href="/">Open the editor</a>${account}</nav>
</header>

${AD_TOP}

<div class="shell">
  ${RAIL}
  <main class="content wide${wide ? ' full' : ''}">
${main}

  ${AD_CONTENT}

  ${foot}
  </main>
  ${AD_SIDE}
</div>

${AD_STICKY}

<div class="toast" id="toast" role="status"></div>
${scripts}
</body>
</html>
`;

/* ── developer tools: a hub page and one page per tool, so each can be found in search ── */
const TOOLS = [ // id (as in tools.js), page, title for search engines, description
  ['json', 'json-formatter', 'JSON Formatter and Validator — format, minify and check JSON online', 'Free online JSON formatter and validator. Paste JSON to format it with indentation, minify it, or find the exact line of a mistake. Runs in your browser.'],
  ['spaces', 'remove-extra-spaces', 'Remove Extra Spaces — clean whitespace and blank lines online', 'Remove extra spaces, tabs and blank lines from text or code in one click, and keep the normal single space between words. Free and private: it runs in your browser.'],
  ['diff', 'text-compare', 'Text Compare — find the difference between two texts online', 'Paste two versions of text or code and see which lines were added or removed, highlighted line by line. Free online diff checker.'],
  ['regex', 'regex-tester', 'Regex Tester — test regular expressions online with highlighting', 'Try a JavaScript regular expression on your own text and see every match and group highlighted as you type. Free online regex tester.'],
  ['base64', 'base64', 'Base64 Encode and Decode online — text, Unicode and emoji', 'Encode text to Base64 or decode Base64 back to text. Works with Hindi, Gujarati and any other language, and emoji. Free and private.'],
  ['url', 'url-encode', 'URL Encode and Decode online — with query string reader', 'Make text safe for a link with URL encoding, decode an encoded link, and see every query parameter of a URL listed. Free online tool.'],
  ['color', 'color-contrast', 'Colour Converter and Contrast Checker — HEX, RGB, HSL, WCAG', 'Convert colours between HEX, RGB and HSL, and check whether text is readable on a background with the WCAG contrast ratio. Free online tool.'],
  ['time', 'timestamp', 'Unix Timestamp Converter — epoch to date and back', 'Turn a Unix timestamp in seconds or milliseconds into a readable date, or a date into a timestamp, in your time zone and UTC. Free online tool.'],
  ['hash', 'hash-generator', 'Hash Generator — SHA-256, SHA-1 and SHA-512 online', 'Get the SHA-256, SHA-1 and SHA-512 hash of any text instantly. The text never leaves your browser. Free online hash generator.'],
  ['random', 'uuid-password', 'UUID and Strong Password Generator online', 'Make random UUIDs (v4) and strong passwords of any length, with or without symbols. Generated on your device. Free online tool.'],
  ['text', 'text-case', 'Word and Character Counter, Case Converter — camelCase, snake_case', 'Count words, characters and lines, and change text to UPPER, lower, Title Case, camelCase, PascalCase, snake_case or kebab-case. Free online tool.'],
  ['jwt', 'jwt-decoder', 'JWT Decoder — read a JSON Web Token online', 'Decode a JSON Web Token to read its header and payload and see when it expires. The token never leaves your browser. Free online JWT decoder.'],
  ['units', 'px-rem', 'px to rem Converter and Number Base Converter', 'Convert px to rem for CSS with any root size, and numbers between decimal, binary, hex and octal. Free online tool.'],
];
const toolsLayout = `    <div class="tools">
      <nav class="tool-nav" id="tool-nav" aria-label="Tools"></nav>
      <section class="tool-panel" id="tool-panel"></section>
    </div>`;

/* ── blog: every published post becomes a real page, so search engines and AI tools can read it ──
   Posts live in Firestore and published ones are public, so the build reads them without a login.
   The answer is kept in blog/posts.json; when the network is down the build uses that copy. */
await import('./blog-md.js');
const MD = globalThis.SaralMd;
const { esc } = MD;
const PROJECT = (/projectId:\s*'([^']+)'/.exec(readFileSync(file('config.js'), 'utf8')) || [])[1];
async function loadPosts() {
  const copy = file('blog/posts.json');
  const cached = () => (existsSync(copy) ? JSON.parse(readFileSync(copy, 'utf8')) : []);
  if (!BLOG_ON || !PROJECT) return [];
  if (process.env.SARAL_OFFLINE) return cached();
  try {
    const res = await fetch(`https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents:runQuery`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(20000),
      body: JSON.stringify({ structuredQuery: {
        from: [{ collectionId: 'posts' }],
        where: { fieldFilter: { field: { fieldPath: 'status' }, op: 'EQUAL', value: { stringValue: 'published' } } },
        orderBy: [{ field: { fieldPath: 'publishedAt' }, direction: 'DESCENDING' }],
        limit: 500,
      } }),
    });
    const rows = await res.json();
    if (!res.ok || !Array.isArray(rows) || rows.some((r) => r.error)) throw new Error('HTTP ' + res.status);
    const str = (v) => (v && v.stringValue) || '';
    const time = (v) => (v && v.timestampValue ? Date.parse(v.timestampValue) : 0);
    const posts = rows.filter((r) => r.document).map(({ document: d }) => {
      const f = d.fields || {};
      return {
        id: d.name.split('/').pop(), uid: str(f.uid), title: str(f.title).trim(), subtitle: str(f.subtitle).trim(), cover: MD.safeUrl(str(f.cover)),
        tags: ((f.tags && f.tags.arrayValue && f.tags.arrayValue.values) || []).map(str).filter(Boolean).slice(0, 5),
        author: str(f.author) || 'SaralPad user', photo: MD.safeUrl(str(f.photo)),
        publishedAt: time(f.publishedAt) || time(f.createdAt), updatedAt: time(f.updatedAt) || time(f.publishedAt), body: str(f.body),
      };
    }).filter((p) => /^[A-Za-z0-9_-]{6,40}$/.test(p.id) && p.title && p.body); // the id becomes a folder name
    mkdirSync(file('blog/'), { recursive: true });
    writeFileSync(copy, JSON.stringify(posts, null, 1) + '\n');
    return posts;
  } catch (e) {
    console.warn('Could not read the posts (' + e.message + '). Using the copy in blog/posts.json.');
    return cached();
  }
}
const POSTS = await loadPosts();
const day = (ms) => new Date(ms).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' });
const excerpt = (p) => (p.subtitle || MD.plain(p.body)).slice(0, 160);
const avatar = (photo, name) => (photo ? `<img class="avatar" src="${esc(photo)}" alt="" referrerpolicy="no-referrer" loading="lazy">` : `<span class="avatar">${esc((name || '?').trim().charAt(0).toUpperCase())}</span>`);
// the same markup as card() and showPost() in blog.js, which repaint these with likes and responses
const postCard = (p, lead) => `<a class="post-card${lead ? ' is-lead' : ''}" href="${MD.postPath(p)}" data-id="${p.id}">
        <span class="post-art hue-${MD.hue(p.id)}">${p.cover ? `<img src="${esc(p.cover)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : `<b>${esc(p.tags[0] ? '#' + p.tags[0] : 'SaralPad')}</b>`}</span>
        <span class="post-text">
          <small class="post-by">${esc(p.author)} · ${day(p.publishedAt)}</small>
          <strong>${esc(p.title)}</strong>
          <span class="post-sum">${esc(excerpt(p))}</span>
          <small class="post-meta"><b>${MD.readMins(p.body)} min read</b>${p.tags.map((t) => `<i>${esc(t)}</i>`).join('')}<em>Read →</em></small>
        </span>
      </a>`;
const blogTabs = `<div class="blog-top">
        <nav class="seg blog-tabs" aria-label="Blog sections"><a href="/blog/" class="is-on" aria-current="page">Latest</a><a href="/blog/?saved">Reading list</a><a href="/blog/?mine">My posts</a></nav>
        <a class="btn primary" href="/blog/?write">✎ Write</a>
      </div>`;
const BLOG_HERO = ['SaralPad blog', 'Learn one small thing today', 'Short posts by students and developers. Most take less than 5 minutes to read.'];
const blogScripts = `<script>window.SARAL_POSTS=${JSON.stringify(Object.fromEntries(POSTS.map((p) => [p.id, MD.postPath(p)]))).replace(/</g, '\\u003c')};window.SARAL_BLOG_HERO=${JSON.stringify(BLOG_HERO)}</script>
<script src="/blog-md.js"></script>
<script src="/blog.js"></script>`;
const feedLink = `<link rel="alternate" type="application/rss+xml" title="SaralPad blog" href="${SITE}/blog/feed.xml">\n`;
const postPage = (p) => {
  const { html, toc } = MD.render(p.body), path = MD.postPath(p), mins = MD.readMins(p.body);
  const next = POSTS.filter((x) => x.id !== p.id).slice(0, 3);
  return contentPage({
    page: 'blog',
    title: esc(p.title) + ' | SaralPad blog',
    desc: esc(excerpt(p)),
    path,
    type: 'article',
    image: p.cover ? esc(p.cover) : '',
    extra: feedLink + `<meta property="article:published_time" content="${new Date(p.publishedAt).toISOString()}">\n<meta property="article:modified_time" content="${new Date(p.updatedAt).toISOString()}">\n<meta name="author" content="${esc(p.author)}">\n`,
    ld: [
      crumbs(['Blog', '/blog/'], [p.title, path]),
      {
        '@type': 'BlogPosting', headline: p.title, description: excerpt(p), url: SITE + path, mainEntityOfPage: SITE + path,
        datePublished: new Date(p.publishedAt).toISOString(), dateModified: new Date(p.updatedAt).toISOString(),
        author: { '@type': 'Person', name: p.author, url: `${SITE}/blog/?u=${p.uid}` },
        publisher: { '@type': 'Organization', name: 'SaralPad', url: SITE, logo: { '@type': 'ImageObject', url: SITE + '/icon-512.png' } },
        image: p.cover || SITE + '/og.png', keywords: p.tags.join(', '), wordCount: MD.words(p.body), timeRequired: `PT${mins}M`, inLanguage: 'en',
        articleBody: MD.plain(p.body),
      },
    ],
    main: `    <div id="blog" data-post="${p.id}" data-updated="${p.updatedAt}">
      <a class="back" href="/blog/">← All posts</a>
      <article class="post">
        <header class="post-head">
          <h1>${esc(p.title)}</h1>
          ${p.subtitle ? `<p class="lead">${esc(p.subtitle)}</p>` : ''}
          <div class="byline">${avatar(p.photo, p.author)}<div><a href="/blog/?u=${esc(p.uid)}">${esc(p.author)}</a><small><time datetime="${new Date(p.publishedAt).toISOString()}">${day(p.publishedAt)}</time> · ${mins} min read</small></div></div>
        </header>
        <div class="post-actions"><button class="btn" type="button" disabled>♡ Like</button><button class="btn" type="button" disabled>🔖 Save</button><button class="btn" type="button" disabled>Share</button></div>
        ${p.cover ? `<img class="post-cover" src="${esc(p.cover)}" alt="" referrerpolicy="no-referrer">` : ''}
        ${toc.length > 2 ? `<nav class="toc" aria-label="In this post"><strong>In this post</strong><ol>${toc.map((t) => `<li class="lv${t.level}"><a href="#${t.id}">${esc(t.text)}</a></li>`).join('')}</ol></nav>` : ''}
        <div class="post-body">
${html}        </div>
        <p class="post-tags">${p.tags.map((t) => `<a class="chip" href="/blog/?tag=${encodeURIComponent(t)}">#${esc(t)}</a>`).join('')}</p>
      </article>
      ${next.length ? `<section class="read-next"><h2>Read next</h2><div class="post-list">\n      ${next.map((x) => postCard(x)).join('\n      ')}\n      </div></section>` : ''}
    </div>`,
    scripts: blogScripts,
  });
};

const pages = {
  'tools/index.html': contentPage({
    page: 'tools',
    title: 'Free developer tools — JSON formatter, remove extra spaces, regex tester and more | SaralPad',
    desc: 'Free online tools for students and developers: JSON formatter, remove extra spaces, text compare, regex tester, Base64 and URL encoder, colour contrast checker, timestamp converter, hash generator and JWT decoder. Everything runs in your browser.',
    path: '/tools/',
    ld: [crumbs(['Developer tools', '/tools/'])],
    main: `    <h1>Developer tools</h1>
    <p class="lead">Small tools you need every day while coding. They run in your browser, so what you paste is not sent anywhere.</p>
    <div class="tool-grid">
${TOOLS.map(([, slug, t, d]) => `      <a class="card" href="/tools/${slug}/"><strong>${t.split(' — ')[0]}</strong><span>${d.split('. ')[0]}.</span></a>`).join('\n')}
    </div>`,
    scripts: '<script src="/tools.js"></script>', // sends old /tools/#json links to the tool's own page
  }),
  'compare/index.html': contentPage({
    page: 'compare', editor: true, wide: true,
    title: 'Compare two HTML codes and their outputs side by side | SaralPad',
    desc: 'Paste two versions of HTML and see both outputs next to each other, with the changed lines highlighted. Pick the better one and open it in the editor. Free, no sign-up.',
    path: '/compare/',
    ld: [crumbs(['Compare HTML', '/compare/']), { '@type': 'WebApplication', name: 'SaralPad HTML compare', url: `${SITE}/compare/`, applicationCategory: 'DeveloperApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } }],
    main: `    <h1>Compare two HTML codes</h1>
    <p class="lead">Paste two versions of a page. Both outputs show side by side, the changed lines are highlighted, and you can open the one you like in the editor.</p>
    <div class="cmp-bar">
      <div class="seg" role="group" aria-label="What to show" id="cmp-view">
        <button class="is-on" data-view="both" type="button">Code and output</button>
        <button data-view="out" type="button">Outputs only</button>
        <button data-view="diff" type="button">Changed lines</button>
        <button data-view="overlay" type="button" title="One page with every change marked: removed text struck through, new text in green">Spot the difference</button>
      </div>
      <div class="seg" role="group" aria-label="Preview size" id="cmp-size">
        <button class="is-on" data-w="" type="button">Full</button>
        <button data-w="768" type="button">Tablet</button>
        <button data-w="375" type="button">Phone</button>
      </div>
      <span class="grow"></span>
      <button class="btn small" type="button" id="cmp-mine" title="Put the HTML and CSS from the editor into A">Load my editor code into A</button>
      <button class="btn small" type="button" id="cmp-swap">⇄ Swap A and B</button>
      <button class="btn small" type="button" id="cmp-clear">Clear both</button>
    </div>
    <div class="cmp-info">
      <p class="status" id="cmp-status" role="status"></p>
      <span class="grow"></span>
      <label class="toggle" title="Colour the changed words inside the outputs"><input type="checkbox" id="cmp-mark"> Mark changes in outputs</label>
      <label class="toggle" title="Treat lines as the same when only spaces or indentation differ"><input type="checkbox" id="cmp-ws"> Ignore spaces</label>
      <div class="cmp-nav" role="group" aria-label="Go to a change">
        <button type="button" id="cmp-prev" title="Previous change (Alt+↑)" aria-label="Previous change">↑</button>
        <span id="cmp-pos">0 of 0</span>
        <button type="button" id="cmp-next" title="Next change (Alt+↓)" aria-label="Next change">↓</button>
      </div>
    </div>
    <div class="cmp-overlay" id="cmp-overlay" hidden>
      <div class="cmp-ov-bar">
        <div class="seg" role="group" aria-label="How to show the difference" id="cmp-ov-mode">
          <button class="is-on" data-mode="marked" type="button">Marked changes</button>
          <button data-mode="pixels" type="button" title="B drawn over A: the same pixels turn black">Pixels</button>
          <button data-mode="fade" type="button" title="Slide between A and B">Fade</button>
        </div>
        <span class="cmp-legend" id="cmp-ov-note"></span><span class="grow"></span>
        <label class="toggle" id="cmp-ov-fade" hidden>A <input type="range" id="cmp-ov-mix" min="0" max="100" value="50" aria-label="How much of B to show"> B</label>
      </div>
      <div class="cmp-ov-stage"><iframe id="ov-a" title="Output of A" sandbox="allow-scripts"></iframe><iframe id="ov-b" title="Output of B" sandbox="allow-scripts"></iframe></div>
    </div>
    <div class="cmp" id="cmp" data-view="both">
${['a', 'b'].map((x) => `      <section class="cmp-side" aria-label="Code ${x.toUpperCase()}">
        <div class="cmp-head"><b class="cmp-tag">${x.toUpperCase()}</b><span class="cmp-stat" id="stat-${x}"></span><span class="grow"></span><button class="btn small primary" type="button" data-use="${x}">Open ${x.toUpperCase()} in the editor</button></div>
        <div class="cmp-ed" id="ed-${x}"></div>
        <div class="cmp-out"><iframe id="out-${x}" title="Output of ${x.toUpperCase()}" sandbox="allow-scripts allow-modals allow-forms"></iframe></div>
      </section>`).join('\n')}
    </div>
    <div class="answer diff cmp-diff" id="cmp-diff" hidden></div>
    <h2>How it works</h2>
    <ol>
      <li>Paste the first version in <strong>A</strong> and the second in <strong>B</strong>. A full page with <code>&lt;style&gt;</code> and <code>&lt;script&gt;</code> works too.</li>
      <li>Both outputs update as you type. Lines that differ are coloured: red in A, green in B, and the exact words that changed are marked darker.</li>
      <li>Use the <strong>↑ ↓</strong> buttons to jump from one change to the next. Tick <strong>Ignore spaces</strong> when only the indentation is different.</li>
      <li>The changed words are coloured inside the outputs too: red in A, green in B, and yellow where only the style changed. Choose <strong>Outputs only</strong> to see them large, <strong>Changed lines</strong> to read the code differences, or <strong>Spot the difference</strong> for one page with removed text struck through and new text in green.</li>
      <li>Press <strong>Open A in the editor</strong> or <strong>Open B in the editor</strong> to keep working on the one you picked. It opens as a new project, so your current code is safe.</li>
    </ol>`,
    scripts: `<script src="${CM}/codemirror.min.js"></script>
<script src="${CM}/mode/xml/xml.min.js"></script>
<script src="${CM}/mode/javascript/javascript.min.js"></script>
<script src="${CM}/mode/css/css.min.js"></script>
<script src="${CM}/mode/htmlmixed/htmlmixed.min.js"></script>
<script src="${CM}/addon/edit/closetag.min.js"></script>
<script src="${CM}/addon/hint/show-hint.min.js"></script>
<script src="${CM}/addon/hint/xml-hint.min.js"></script>
<script src="${CM}/addon/hint/html-hint.min.js"></script>
<script src="${CM}/addon/hint/css-hint.min.js"></script>
<script src="/compare.js"></script>`,
  }),
  'history/index.html': contentPage({
    page: 'history',
    title: 'My code — your saved and recent programs | SaralPad',
    desc: 'Find every program you ran or saved on SaralPad. Search your code history and open any program again.',
    path: '/history/',
    extra: '<meta name="robots" content="noindex">\n',
    main: `    <h1>My code</h1>
    <p class="lead">Everything you ran or saved. Search it, open it again, or delete what you do not need.</p>
    <div class="two">
      <input class="field" type="search" id="hist-search" placeholder="Search your code" aria-label="Search your code">
      <select class="field" id="hist-lang" aria-label="Language"><option value="">All languages</option></select>
    </div>
    <div class="keep">
      <label for="keep-days">Delete code older than</label>
      <select class="field" id="keep-days">
        <option value="0">Never: keep everything</option>
        <option value="7">7 days</option>
        <option value="30">30 days</option>
        <option value="90">3 months</option>
        <option value="180">6 months</option>
        <option value="365">1 year</option>
      </select>
      <button class="btn small danger" type="button" id="hist-clear">Delete all</button>
    </div>
    <p class="dlg-note" id="hist-note"></p>
    <div id="hist-list"></div>`,
    scripts: '<script src="/history.js"></script>',
  }),
  'blog/index.html': contentPage({
    page: 'blog',
    title: 'SaralPad blog — coding posts by students and developers',
    desc: 'Read coding tips, small tutorials and notes written by students and developers on SaralPad, or sign in and write your own post.',
    path: '/blog/',
    extra: BLOG_ON ? feedLink : '<meta name="robots" content="noindex">\n',
    ld: [{ '@type': 'Blog', name: 'SaralPad blog', url: SITE + '/blog/', blogPost: POSTS.slice(0, 50).map((p) => ({ '@type': 'BlogPosting', headline: p.title, url: SITE + MD.postPath(p), datePublished: new Date(p.publishedAt).toISOString(), author: { '@type': 'Person', name: p.author } })) }],
    main: `    <div id="blog">
      <header class="blog-hero"><p class="eyebrow">${BLOG_HERO[0]}</p><h1>${BLOG_HERO[1]}</h1><p class="lead">${BLOG_HERO[2]}</p></header>
      ${blogTabs}
      <div class="post-list">
      ${POSTS.length ? POSTS.map((p, i) => postCard(p, i === 0)).join('\n      ') : '<p class="dlg-note">No posts yet. Be the first to write one.</p>'}
      </div>
    </div>
    <script>if (/[?&](p|write|edit|mine|saved|tag|u)\\b/.test(location.search)) document.getElementById('blog').innerHTML = '<p class="dlg-note">Loading…</p>';</script>`,
    scripts: blogScripts,
  }),
  // GitHub Pages shows this for an address that does not exist. A post whose title changed has a new
  // address: its old one ends in the same id, so send the reader to the post.
  '404.html': contentPage({
    page: 'none',
    title: 'Page not found | SaralPad',
    desc: 'This page does not exist on SaralPad.',
    path: '/404.html',
    extra: '<meta name="robots" content="noindex">\n',
    main: `    <script>(function () { var m = /^\\/blog\\/(?:[a-z0-9-]*-)?([A-Za-z0-9_]{20})\\/?$/.exec(location.pathname); if (m) location.replace('/blog/?p=' + m[1]); })();</script>
    <h1>Page not found</h1>
    <p class="lead">This page does not exist, or it has moved.</p>
    <p><a class="btn primary" href="/">Open the editor</a> <a class="btn" href="/tools/">Developer tools</a>${BLOG_ON ? ' <a class="btn" href="/blog/">Blog</a>' : ''}</p>`,
    scripts: '',
  }),
};
POSTS.forEach((p) => { pages[MD.postPath(p).slice(1) + 'index.html'] = postPage(p); });
// a post that was deleted, unpublished or renamed leaves its old folder behind: remove it
if (existsSync(file('blog/'))) {
  const keep = new Set(POSTS.map((p) => MD.postPath(p).split('/')[2]));
  for (const d of readdirSync(file('blog/'), { withFileTypes: true })) {
    const page = file(`blog/${d.name}/index.html`);
    if (d.isDirectory() && !keep.has(d.name) && existsSync(page) && readFileSync(page, 'utf8').includes('<div id="blog" data-post="')) {
      rmSync(file(`blog/${d.name}/`), { recursive: true });
      console.log('removed', `blog/${d.name}/`);
    }
  }
}
TOOLS.forEach(([id, slug, title, desc]) => {
  const name = title.split(' — ')[0];
  pages[`tools/${slug}/index.html`] = contentPage({
    page: 'tools',
    title: `${title} | SaralPad`,
    desc,
    path: `/tools/${slug}/`,
    ld: [
      crumbs(['Developer tools', '/tools/'], [name, `/tools/${slug}/`]),
      { '@type': 'WebApplication', name: `${name} — SaralPad`, url: `${SITE}/tools/${slug}/`, applicationCategory: 'DeveloperApplication', operatingSystem: 'Any', description: desc, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } },
    ],
    main: `    <p class="crumbs"><a href="/tools/">Developer tools</a> › ${name}</p>
    <h1>${name}</h1>
    <p class="lead">${desc}</p>
${toolsLayout.replace('<section class="tool-panel" id="tool-panel">', `<section class="tool-panel" id="tool-panel" data-tool="${id}">`)}`,
    scripts: '<script src="/tools.js"></script>',
  });
});
LANGS.forEach((l) => { pages[`${l.id}/index.html`] = langPage(l); });

for (const [f, html] of Object.entries(pages)) {
  if (f.includes('/')) mkdirSync(file(f.slice(0, f.lastIndexOf('/') + 1)), { recursive: true });
  writeFileSync(file(f), html);
  console.log('wrote', f);
}

/* ── the hand-written pages: point their canonical and social links at SITE ── */
const OLD = /<link rel="canonical" href="(https:\/\/[^/"]+)/.exec(readFileSync(file('index.html'), 'utf8'))[1];
if (OLD !== SITE) {
  for (const f of ['index.html', 'about.html', 'privacy.html']) {
    writeFileSync(file(f), readFileSync(file(f), 'utf8').replaceAll(OLD, SITE));
    console.log('moved', f, 'from', OLD, 'to', SITE);
  }
}

/* ── sitemap, robots.txt and the app manifest ── */
const urls = ['/', ...LANGS.map((l) => `/${l.id}/`), '/tools/', ...TOOLS.map((t) => `/tools/${t[1]}/`), '/compare/', ...(BLOG_ON ? ['/blog/'] : []), '/about.html', '/privacy.html'];
const isoDay = (ms) => new Date(ms).toISOString().slice(0, 10);
writeFileSync(file('sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `<url><loc>${SITE}${u}</loc><lastmod>${TODAY}</lastmod>${u === '/' ? '<priority>1.0</priority>' : ''}</url>`).join('\n')}${POSTS.map((p) => `\n<url><loc>${SITE}${MD.postPath(p)}</loc><lastmod>${isoDay(p.updatedAt)}</lastmod></url>`).join('')}
</urlset>
`);
writeFileSync(file('robots.txt'), `User-agent: *
Allow: /
Disallow: /docs/
Disallow: /tests/
Disallow: /CLAUDE.md
Disallow: /AGENTS.md

Sitemap: ${SITE}/sitemap.xml
`);
if (BLOG_ON) {
  const cdata = (t) => '<![CDATA[' + t.replace(/]]>/g, ']]]]><![CDATA[>') + ']]>';
  writeFileSync(file('blog/feed.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
<channel>
<title>SaralPad blog</title>
<link>${SITE}/blog/</link>
<atom:link href="${SITE}/blog/feed.xml" rel="self" type="application/rss+xml"/>
<description>Short coding and learning posts by students and developers on SaralPad.</description>
<language>en</language>
${POSTS.slice(0, 50).map((p) => `<item>
<title>${esc(p.title)}</title>
<link>${SITE}${MD.postPath(p)}</link>
<guid isPermaLink="false">saralpad-post-${p.id}</guid>
<pubDate>${new Date(p.publishedAt).toUTCString()}</pubDate>
<dc:creator>${esc(p.author)}</dc:creator>
${p.tags.map((t) => `<category>${esc(t)}</category>`).join('')}
<description>${esc(excerpt(p))}</description>
<content:encoded>${cdata(MD.render(p.body).html)}</content:encoded>
</item>`).join('\n')}
</channel>
</rss>
`);
}
// llms.txt: a plain map of the site for AI assistants (llmstxt.org)
writeFileSync(file('llms.txt'), `# SaralPad

> SaralPad is a free online code editor and compiler that runs in the browser. Write and run HTML, CSS, JavaScript, Python, Java, Dart, C and C++ with no install and no sign-up. It also has developer tools, a page to compare two HTML outputs, and a community blog.

## Editors and compilers
- [HTML, CSS and JavaScript editor](${SITE}/): live preview, console, templates, projects and share links
${LANGS.map((l) => `- [Online ${l.name} compiler](${SITE}/${l.id}/)`).join('\n')}
- [Compare two HTML codes](${SITE}/compare/): shows what changed in the code and in the output

## Developer tools
${TOOLS.map((t) => `- [${t[2].split(' — ')[0]}](${SITE}/tools/${t[1]}/): ${t[3]}`).join('\n')}
${BLOG_ON ? `
## Blog posts
Every post is a plain HTML page. The full text is also in the feed: ${SITE}/blog/feed.xml
${POSTS.map((p) => `- [${p.title.replace(/[\[\]]/g, '')}](${SITE}${MD.postPath(p)}): ${excerpt(p).replace(/\s+/g, ' ')} (by ${p.author}, ${day(p.publishedAt)})`).join('\n') || '- No posts yet.'}
` : ''}
## About
- [About and contact](${SITE}/about.html)
- [Privacy policy](${SITE}/privacy.html)
`);
writeFileSync(file('manifest.webmanifest'), JSON.stringify({
  name: 'SaralPad — online code editor and compiler',
  short_name: 'SaralPad',
  description: 'Write and run HTML, CSS, JavaScript, Python, Java, Dart, C and C++ in your browser.',
  start_url: '/',
  scope: '/',
  display: 'standalone',
  background_color: '#0f1117',
  theme_color: '#0f1117',
  icons: [
    { src: '/favicon.svg', sizes: 'any', type: 'image/svg+xml' },
    { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
  ],
}, null, 2) + '\n');
console.log('wrote sitemap.xml, robots.txt, llms.txt, manifest.webmanifest' + (BLOG_ON ? ', blog/feed.xml (' + POSTS.length + ' posts)' : '') + ' for', SITE);
