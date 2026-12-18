  /* every page loads without a JavaScript error */
  const pages = ['/', '/compare/', '/tools/', '/tools/json-formatter/', '/tools/remove-extra-spaces/', '/python/', '/java/', '/dart/', '/c/', '/cpp/', '/history/', '/blog/', '/404.html', '/about.html', '/privacy.html'];
  for (const p of pages) { const before = errors.length; const st = await go(p); ok('loads ' + p, st === 200 && errors.length === before, 'HTTP ' + st + ' ' + errors.slice(before).join(' | ')); }
  return check.join('\n') + '\n' + (errors.length ? 'ERRORS:\n' + errors.join('\n') : 'no page errors');
