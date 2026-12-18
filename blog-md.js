/* Blog text: Markdown to safe HTML. The same file runs in the browser (blog.js) and in build.mjs,
   so a post looks the same on its static page and when the script paints it.
   Posts are written by other people. Every piece of text is escaped first and only the tags built
   here reach the page, so a post cannot bring its own HTML or scripts. */
(function (root) {
  'use strict';
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safeUrl = (u) => (/^https:\/\/[^\s"'<>]+$/i.test(u || '') ? u : '');
  const linkUrl = (u) => (/^(https?:\/\/|mailto:)[^\s"'<>]+$/i.test(u || '') ? u : '');
  const slugify = (s) => String(s).toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60).replace(/-+$/, '');
  const postPath = (p) => { const s = slugify(p.title || ''); return '/blog/' + (s ? s + '-' : '') + p.id + '/'; };

  /* People paste posts from Word, Docs or a chat, and the formatting is lost: headings arrive as
     bare lines and tables as tab-separated lines. Put the Markdown back where it is safe to guess. */
  function tidy(md) {
    const src = String(md || '').replace(/\r\n?/g, '\n').split('\n');
    const out = [];
    let fence = false;
    for (let i = 0; i < src.length; i++) {
      if (/^ {0,3}(```|~~~)/.test(src[i])) fence = !fence;
      const cells = (l) => l.split('\t').map((c) => c.trim());
      if (!fence && src[i].includes('\t') && cells(src[i]).length > 1) {
        const n = cells(src[i]).length, rows = [];
        while (i < src.length && src[i].includes('\t') && cells(src[i]).length === n) rows.push(cells(src[i++]));
        i--;
        if (rows.length > 1) {
          const row = (r) => '| ' + r.map((c) => c.replace(/\|/g, '\\|')).join(' | ') + ' |';
          out.push('', row(rows[0]), '|' + ' --- |'.repeat(n), ...rows.slice(1).map(row), '');
        } else out.push(rows[0].join(' '));
        continue;
      }
      out.push(src[i]);
    }
    if (out.some((l) => /^ {0,3}#{1,6}\s/.test(l))) return out.join('\n'); // the writer used real headings
    const blank = (l) => l == null || !l.trim();
    const marks = [];
    fence = false;
    out.forEach((l, i) => {
      if (/^ {0,3}(```|~~~)/.test(l)) { fence = !fence; return; }
      const t = l.trim();
      if (fence || t.length < 3 || t.length > 70 || t.split(/\s+/).length > 10) return;
      if (!blank(out[i - 1]) || !blank(out[i + 1])) return;
      if (!/^[A-Z0-9]/.test(t) || /[.,;:!?…"”')\]|]$/.test(t) || /^(\d+[.)]\s|[-*+>|]\s?)/.test(t) || /[|`\t]|https?:/.test(t)) return;
      if (!out.slice(i + 1).some((x) => !blank(x))) return; // a last line is a closing word, not a heading
      marks.push(i);
    });
    if (marks.length > 1) marks.forEach((i) => { out[i] = '## ' + out[i].trim(); });
    // a short opening line above a longer one ("Minute 1: Describe what you see.") is a label: make it bold
    if (out.some((l) => l.includes('**'))) return out.join('\n');
    const labels = [];
    fence = false;
    out.forEach((l, i) => {
      if (/^ {0,3}(```|~~~)/.test(l)) { fence = !fence; return; }
      const m = /^(\s*(?:\d+[.)]\s+|[-*+]\s+)?)(\S.*)$/.exec(l), next = out[i + 1];
      if (fence || !m || !blank(out[i - 1]) || blank(next) || /^\s*(#|>|\||\d+[.)]\s|[-*+]\s)/.test(m[2]) || /^\s*(#|>|\||\d+[.)]\s|[-*+]\s)/.test(next)) return;
      const t = m[2].trim();
      if (t.length > 60 || t.length >= next.trim().length || !/[.:?!]$/.test(t) || /[.?!]\s/.test(t) || /[|`]|https?:/.test(t)) return;
      labels.push([i, m[1], t]);
    });
    if (labels.length > 2) labels.forEach(([i, lead, t]) => { out[i] = lead + '**' + t + '**'; });
    return out.join('\n');
  }

  /* ── inline: code, links, images, bold, italic ── */
  function inline(text, noLinks) {
    const keep = [];
    const stash = (h) => '\u0000' + (keep.push(h) - 1) + '\u0000';
    let s = String(text).replace(/\u0000/g, '');
    s = s.replace(/(`+)([^`\n](?:[^`]|`(?!\1)){0,2000}?|[^`])\1(?!`)/g, (m, t, c) => stash('<code>' + esc(c.trim()) + '</code>'));
    s = s.replace(/\\([\\`*_{}[\]()#+\-.!|>~])/g, (m, c) => stash(esc(c)));
    s = s.replace(/!\[([^\]\n]{0,300})\]\(\s*([^\s)]{1,2000})(?:\s+"[^"\n]{0,300}")?\s*\)/g, (m, alt, u) =>
      (safeUrl(u) ? stash('<img src="' + esc(u) + '" alt="' + esc(alt) + '" loading="lazy" referrerpolicy="no-referrer">') : alt));
    if (!noLinks) {
      const a = (u, inner) => stash('<a href="' + esc(u) + '" target="_blank" rel="noopener nofollow ugc">' + inner + '</a>');
      s = s.replace(/\[([^\]\n]{1,500})\]\(\s*([^\s)]{1,2000})(?:\s+"[^"\n]{0,300}")?\s*\)/g, (m, label, u) => (linkUrl(u) ? a(u, inline(label, true)) : label));
      s = s.replace(/<((?:https?:\/\/|mailto:)[^\s<>]{1,2000})>/g, (m, u) => (linkUrl(u) ? a(u, esc(u.replace(/^mailto:/, ''))) : m));
      s = s.replace(/(^|[\s(])(https?:\/\/[^\s<>"']{1,2000})/g, (m, pre, u) => {
        const tail = (/[.,;:!?)]+$/.exec(u) || [''])[0];
        const url = tail ? u.slice(0, -tail.length) : u;
        return linkUrl(url) ? pre + a(url, esc(url)) + tail : m;
      });
    }
    s = esc(s);
    s = s.replace(/\*\*(\S(?:[^\n]{0,600}?\S)?)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/(^|[^\w])__(\S(?:[^\n]{0,600}?\S)?)__(?!\w)/g, '$1<strong>$2</strong>');
    s = s.replace(/\*(\S(?:[^*\n]{0,600}?\S)?)\*/g, '<em>$1</em>');
    s = s.replace(/(^|[^\w])_(\S(?:[^_\n]{0,600}?\S)?)_(?!\w)/g, '$1<em>$2</em>');
    s = s.replace(/~~(\S(?:[^\n]{0,600}?\S)?)~~/g, '<del>$1</del>');
    s = s.replace(/ *\n/g, '<br>\n');
    return s.replace(/\u0000(\d+)\u0000/g, (m, n) => keep[+n]);
  }

  /* ── blocks ── */
  const RE = {
    fence: /^ {0,3}(```+|~~~+)\s*([\w+#.-]*)/,
    head: /^ {0,3}(#{1,6})\s+(.*?)\s*#*\s*$/,
    hr: /^ {0,3}([-*_])(?: *\1){2,} *$/,
    quote: /^ {0,3}> ?/,
    item: /^( *)([-*+]|\d{1,9}[.)])\s+(.*)$/,
    sep: /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/,
  };
  const cut = (row) => {
    const t = row.trim().replace(/^\|/, '').replace(/\|$/, '');
    return t.replace(/\\\|/g, '\u0001').split('|').map((c) => c.trim().replace(/\u0001/g, '|')); // \| is a real bar inside a cell
  };
  const tableAt = (lines, i) => lines[i].includes('|') && lines[i + 1] != null && lines[i + 1].includes('-') && RE.sep.test(lines[i + 1]) && cut(lines[i]).length === cut(lines[i + 1]).length;
  const starts = (lines, i) => RE.fence.test(lines[i]) || RE.head.test(lines[i]) || RE.hr.test(lines[i]) || RE.quote.test(lines[i]) || RE.item.test(lines[i]) || tableAt(lines, i);

  function blocks(lines, st, depth) {
    let out = '', i = 0;
    const n = lines.length;
    while (i < n) {
      const line = lines[i];
      let m;
      if (!line.trim()) { i++; continue; }
      if ((m = RE.fence.exec(line))) {
        const close = new RegExp('^ {0,3}' + m[1][0] + '{' + m[1].length + ',}\\s*$'), code = [];
        for (i++; i < n && !close.test(lines[i]); i++) code.push(lines[i]);
        i++;
        out += '<pre' + (m[2] ? ' data-lang="' + esc(m[2]) + '"' : '') + '><code>' + esc(code.join('\n')) + '</code></pre>\n';
        continue;
      }
      if ((m = RE.head.exec(line))) {
        // the page title is the h1, so headings inside a post start at h2
        const level = Math.min(4, Math.max(2, m[1].length)), html = inline(m[2]);
        const text = html.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
        let id = slugify(text) || 'part';
        while (st.ids[id]) id += '-' + (++st.ids[id]);
        st.ids[id] = 1;
        if (depth === 0) st.toc.push({ id, text, level });
        out += '<h' + level + ' id="' + id + '">' + html + '</h' + level + '>\n';
        i++; continue;
      }
      if (RE.hr.test(line)) { out += '<hr>\n'; i++; continue; }
      if (RE.quote.test(line) && depth < 6) {
        const inner = [];
        while (i < n && lines[i].trim() && (RE.quote.test(lines[i]) || !starts(lines, i))) inner.push(lines[i++].replace(RE.quote, ''));
        out += '<blockquote>\n' + blocks(inner, st, depth + 1) + '</blockquote>\n';
        continue;
      }
      if (tableAt(lines, i)) {
        const headRow = cut(line), align = cut(lines[i + 1]).map((c) => (/^:-+:$/.test(c) ? 'center' : /-:$/.test(c) ? 'right' : ''));
        const cell = (tag, c, k) => '<' + tag + (align[k] ? ' class="ta-' + align[k] + '"' : '') + '>' + inline(c || '') + '</' + tag + '>';
        let rows = '';
        for (i += 2; i < n && lines[i].trim() && lines[i].includes('|'); i++) rows += '<tr>' + headRow.map((x, k) => cell('td', cut(lines[i])[k], k)).join('') + '</tr>\n';
        out += '<div class="table-wrap"><table>\n<thead><tr>' + headRow.map((c, k) => cell('th', c, k)).join('') + '</tr></thead>\n<tbody>\n' + rows + '</tbody>\n</table></div>\n';
        continue;
      }
      if ((m = RE.item.exec(line)) && depth < 6) {
        const ind = m[1].length, ordered = /\d/.test(m[2]), same = (x) => x && x[1].length <= ind + 1 && x[1].length >= ind - 1 && /\d/.test(x[2]) === ordered;
        const items = [];
        while (i < n) {
          const x = RE.item.exec(lines[i]);
          if (same(x)) { items.push([x[3]]); i++; continue; }
          if (!lines[i].trim()) {
            let j = i; while (j < n && !lines[j].trim()) j++;
            if (j < n && (same(RE.item.exec(lines[j])) || /^ +/.exec(lines[j]) && /^ +/.exec(lines[j])[0].length > ind + 1)) { items[items.length - 1].push(''); i = j; continue; }
            break;
          }
          const lead = /^ */.exec(lines[i])[0].length;
          if (lead > ind + 1) { items[items.length - 1].push(lines[i].slice(Math.min(lead, ind + 2))); i++; continue; }
          if (x || RE.fence.test(lines[i]) || RE.head.test(lines[i]) || RE.hr.test(lines[i]) || RE.quote.test(lines[i]) || !lines[i - 1].trim()) break;
          items[items.length - 1].push(lines[i].trim()); i++; // a wrapped line of the same item
        }
        const tag = ordered ? 'ol' : 'ul', first = parseInt(m[2], 10);
        out += '<' + tag + (ordered && first !== 1 ? ' start="' + first + '"' : '') + '>\n' + items.map((it) => {
          const html = blocks(it, st, depth + 1).trim(), one = /^<p>([\s\S]*?)<\/p>([\s\S]*)$/.exec(html);
          return '<li>' + (one && !one[2].includes('<p>') ? one[1] + one[2] : html) + '</li>\n'; // one paragraph needs no <p>
        }).join('') + '</' + tag + '>\n';
        continue;
      }
      const para = [line];
      for (i++; i < n && lines[i].trim() && !starts(lines, i); i++) para.push(lines[i]);
      out += '<p>' + inline(para.map((l) => l.trim()).join('\n')) + '</p>\n';
    }
    return out;
  }

  /* render(markdown) → { html, toc: [{ id, text, level }] } */
  function render(md) {
    const st = { toc: [], ids: {} };
    const html = blocks(tidy(md).replace(/\t/g, '    ').split('\n'), st, 0);
    return { html, toc: st.toc };
  }
  const plain = (md) => String(md || '').replace(/```[\s\S]*?```|<[^>]*>|!\[[^\]]*\]\([^)]*\)/g, ' ').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[#*`>_~|]/g, '').replace(/\s+/g, ' ').trim();
  const words = (md) => String(md || '').split(/\s+/).filter(Boolean).length;
  const readMins = (md) => Math.max(1, Math.round(words(md) / 200));

  // a steady colour number (0 to 5) for a post without a cover image
  const hue = (id) => [...String(id)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 997, 7) % 6;

  /* Browser only. Copied rich text (HTML from the clipboard) → Markdown, for the post editor.
     The HTML is only read, never put in the page. */
  function fromHtml(html) {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const flat = (el) => el.textContent.replace(/\s+/g, ' ').trim();
    const kids = (el) => [...el.childNodes].map(walk).join('');
    const mark = (text, m) => { const t = text.trim(); return t ? (/^\s/.test(text) ? ' ' : '') + m + t + m + (/\s$/.test(text) ? ' ' : '') : text; };
    function walk(n) {
      if (n.nodeType === 3) return n.nodeValue.replace(/\s+/g, ' ');
      if (n.nodeType !== 1) return '';
      const t = n.tagName, style = n.getAttribute('style') || '';
      if (/^(SCRIPT|STYLE|HEAD|META|TITLE|BUTTON|SVG|NOSCRIPT)$/i.test(t)) return '';
      if (/^H[1-6]$/.test(t)) return flat(n) ? '\n\n' + '#'.repeat(Math.min(3, Math.max(2, +t[1]))) + ' ' + flat(n) + '\n\n' : '';
      if (t === 'BR') return '\n';
      if (t === 'HR') return '\n\n---\n\n';
      if (t === 'PRE') return '\n\n```\n' + n.textContent.replace(/\n$/, '') + '\n```\n\n';
      if (t === 'CODE') return n.textContent.trim() ? '`' + n.textContent + '`' : '';
      if (t === 'A') { const u = n.getAttribute('href') || '', x = kids(n).trim(); return /^https?:\/\/\S+$/.test(u) && x ? '[' + x + '](' + u + ')' : x; }
      if (t === 'IMG') { const u = n.getAttribute('src') || ''; return safeUrl(u) ? '![' + (n.getAttribute('alt') || '') + '](' + u + ')' : ''; }
      if (t === 'TABLE') {
        const rows = [...n.querySelectorAll('tr')].map((tr) => [...tr.children].map((c) => flat(c).replace(/\|/g, '\\|'))).filter((r) => r.length);
        if (!rows.length) return '';
        const w = Math.max(...rows.map((r) => r.length)), line = (r) => '| ' + Array.from({ length: w }, (x, i) => r[i] || '').join(' | ') + ' |';
        return '\n\n' + line(rows[0]) + '\n|' + ' --- |'.repeat(w) + '\n' + rows.slice(1).map(line).join('\n') + '\n\n';
      }
      if (t === 'UL' || t === 'OL') {
        const items = [...n.children].filter((c) => c.tagName === 'LI').map((li, i) => (t === 'OL' ? i + 1 + '. ' : '- ') + kids(li).trim().replace(/\n+/g, '\n   '));
        return '\n\n' + items.join('\n') + '\n\n';
      }
      if (t === 'BLOCKQUOTE') return '\n\n' + kids(n).trim().split('\n').map((l) => '> ' + l).join('\n') + '\n\n';
      let x = kids(n);
      const weight = /font-weight:\s*(\w+)/i.exec(style);
      if (weight ? /^(bold|[6-9]00)$/i.test(weight[1]) : /^(B|STRONG)$/.test(t)) x = mark(x, '**');
      else if (/^(I|EM)$/.test(t) || /font-style:\s*italic/i.test(style)) x = mark(x, '*');
      return /^(P|DIV|SECTION|ARTICLE|LI|TR|TD|TH)$/.test(t) ? '\n\n' + x.trim() + '\n\n' : x;
    }
    return walk(doc.body).replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  }

  root.SaralMd = { esc, safeUrl, slugify, postPath, tidy, render, plain, words, readMins, hue, fromHtml };
})(typeof window !== 'undefined' ? window : globalThis);
