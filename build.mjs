// Generates the language, tools, history and blog pages. Run: node build.mjs
// index.html (the web editor) is written by hand and shares RAIL / the ad snippets below.
import { mkdirSync, writeFileSync } from 'node:fs';

const SITE = 'https://shubham-pr-86.github.io';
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
    <a href="/history/" title="Code you ran or saved"><b>≡</b><span>My code</span></a>
    <a href="/blog/" title="Posts from the community" data-cloud hidden><b>✎</b><span>Blog</span></a>
  </nav>`;

const AD_TOP = `<!-- ═══ AD SLOT 1: Adsterra banner, 728x90 on desktop and 320x50 on phones ═══ -->
  <div class="ad-slot" id="ad-top" data-label="Ad slot 1 · top banner 728×90"><script>
  (function () {
    var small = window.innerWidth < 760;
    window.atOptions = {
      'key': small ? '798c80c7dca8af7edd267602e14370cd' : '74b3e4d4bf86093d96c56a1e3510aa03',
      'format': 'iframe', 'height': small ? 50 : 90, 'width': small ? 320 : 728, 'params': {}
    };
    document.write('<scr' + 'ipt data-cfasync="false" src="https://bauval.org/22/' + window.atOptions.key + '"></scr' + 'ipt>');
  })();
  </script></div>`;
const AD_CONTENT = `<!-- ═══ AD SLOT 3: Adsterra banner 300x250 ═══ -->
  <div class="ad-slot" id="ad-content" data-label="Ad slot 3 · in-content 300×250"><script>
    atOptions = { 'key': '52626060ad46f154a46f61d669ed31ed', 'format': 'iframe', 'height': 250, 'width': 300, 'params': {} };
  </script>
  <script data-cfasync="false" src="https://bauval.org/22/52626060ad46f154a46f61d669ed31ed"></script></div>`;
const AD_SIDE = `<!-- ═══ AD SLOT 4 (side, 160x600, wide screens only): replace this comment with your ad code ═══ -->
    <aside class="ad-slot" id="ad-side" data-label="Ad slot 4 · side 160×600"><!-- paste ad code here --></aside>`;

const head = ({ title, desc, path, editor, extra = '' }) => `<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="${SITE}${path}">
<meta name="theme-color" content="#0f1117">
<meta property="og:type" content="website">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${SITE}${path}">
<meta name="twitter:card" content="summary">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700&family=JetBrains+Mono:wght@400;600&display=swap" rel="stylesheet">
${editor ? `<link rel="stylesheet" href="${CM}/codemirror.min.css">\n` : ''}<link rel="stylesheet" href="/style.css">
${extra}<script src="/config.js"></script>
<script src="/site.js"></script>
</head>`;

const brand = `<a class="brand" href="/" aria-label="SaralPad home">
      ${LOGO}
      <span>Saral<b>Pad</b></span>
    </a>`;
const account = '<button class="btn account" id="account" hidden>Sign in</button>';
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

const langPage = (l) => `${head({
  title: `Online ${l.name} Compiler — run ${l.name} code free | SaralPad`,
  desc: `Free online ${l.name} compiler and editor. Write ${l.name} code, give input, press Run and see the output in seconds. Examples, share links and saved history. Nothing to install.`,
  path: `/${l.id}/`, editor: true,
  extra: `<script type="application/ld+json">
{"@context":"https://schema.org","@type":"WebApplication","name":"SaralPad ${l.name} compiler","url":"${SITE}/${l.id}/","applicationCategory":"DeveloperApplication","operatingSystem":"Any","description":"Free online ${l.name} compiler with input, examples and share links.","offers":{"@type":"Offer","price":"0","priceCurrency":"USD"}}
</script>
`,
})}
<body data-view="code" data-lang="${l.id}">

<div class="app">
  <header class="bar">
    ${brand}
    <span class="saved" id="saved" aria-live="polite"></span>
    <nav class="actions" aria-label="Editor actions">
      <button class="btn primary" id="run" data-act="run" title="Run (Ctrl+Enter)">▶ Run</button>
      <button class="btn hide-sm" data-act="share" title="Copy a link to your code">Share</button>
      <button class="btn" id="more" aria-haspopup="true" aria-expanded="false">More ▾</button>
      ${account}
    </nav>
    <div class="menu" id="menu" hidden>
      <button class="only-sm" data-act="share">Share link</button>
      <button data-act="download">Download ${l.file}</button>
      <button data-act="copyout">Copy the output</button>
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
  <details><summary>Is this ${l.name} compiler free?</summary><p>Yes. It is free to use and is supported by advertising.</p></details>
  <details><summary>${l.faq[0]}</summary><p>${l.faq[1]}</p></details>
  <details><summary>How do I give input to my program?</summary><p>Type everything the program will read in the Input box before you press Run, each value on its own line. The program cannot ask you questions while it is running.</p></details>
  <details><summary>Where does my code run?</summary><p>When you press Run, your code and input are sent to <a href="https://godbolt.org/" rel="noopener">Compiler Explorer</a>, a free public service that compiles and runs it and sends back the output. Do not put passwords or private data in your code.</p></details>
  <details><summary>Are there limits?</summary><p>Programs that run for a long time or print a very large amount of text are stopped. The program cannot open network connections or read files.</p></details>

  ${foot}
</article>

<div class="toast" id="toast" role="status"></div>

<script src="${CM}/codemirror.min.js"></script>
${l.mode.map((m) => `<script src="${CM}/mode/${m}.min.js"></script>`).join('\n')}
<script src="${CM}/addon/edit/closebrackets.min.js"></script>
<script src="${CM}/addon/edit/matchbrackets.min.js"></script>
<script src="${CM}/addon/selection/active-line.min.js"></script>
<script src="/lang.js"></script>
</body>
</html>
`;

/* ── content pages (tools, history, blog) ── */
const contentPage = ({ title, desc, path, extra, main, scripts }) => `${head({ title, desc, path, extra })}
<body>

<header class="bar">
  ${brand}
  <span class="grow"></span>
  <nav class="actions"><a class="btn primary" href="/">Open the editor</a>${account}</nav>
</header>

${AD_TOP}

<div class="shell">
  ${RAIL}
  <main class="content wide">
${main}

  ${AD_CONTENT}

  ${foot}
  </main>
  ${AD_SIDE}
</div>

<div class="toast" id="toast" role="status"></div>
${scripts}
</body>
</html>
`;

const pages = {
  'tools/index.html': contentPage({
    title: 'Free developer tools — JSON formatter, regex tester, Base64 and more | SaralPad',
    desc: 'Free online tools for students and developers: JSON formatter, regex tester, Base64 and URL encoder, colour contrast checker, timestamp converter, hash generator, JWT decoder and text compare. Everything runs in your browser.',
    path: '/tools/',
    main: `    <h1>Developer tools</h1>
    <p class="lead">Small tools you need every day while coding. They run in your browser, so what you paste is not sent anywhere.</p>
    <div class="tools">
      <nav class="tool-nav" id="tool-nav" aria-label="Tools"></nav>
      <section class="tool-panel" id="tool-panel"></section>
    </div>`,
    scripts: '<script src="/tools.js"></script>',
  }),
  'history/index.html': contentPage({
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
    <p class="dlg-note" id="hist-note"></p>
    <div id="hist-list"></div>`,
    scripts: '<script src="/history.js"></script>',
  }),
  'blog/index.html': contentPage({
    title: 'SaralPad blog — coding posts by students and developers',
    desc: 'Read coding tips, small tutorials and notes written by students and developers on SaralPad, or sign in and write your own post.',
    path: '/blog/',
    main: `    <div id="blog"><p class="dlg-note">Loading…</p></div>`,
    scripts: `<script src="https://cdnjs.cloudflare.com/ajax/libs/marked/12.0.2/marked.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/dompurify/3.1.6/purify.min.js"></script>
<script src="/blog.js"></script>`,
  }),
};
LANGS.forEach((l) => { pages[`${l.id}/index.html`] = langPage(l); });

for (const [file, html] of Object.entries(pages)) {
  mkdirSync(new URL(file.split('/')[0] + '/', import.meta.url), { recursive: true });
  writeFileSync(new URL(file, import.meta.url), html);
  console.log('wrote', file);
}

const urls = ['/', ...LANGS.map((l) => `/${l.id}/`), '/tools/', '/about.html', '/privacy.html'];
writeFileSync(new URL('sitemap.xml', import.meta.url), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `<url><loc>${SITE}${u}</loc>${u === '/' ? '<priority>1.0</priority>' : ''}</url>`).join('\n')}
</urlset>
`);
console.log('wrote sitemap.xml');
