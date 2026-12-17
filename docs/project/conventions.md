# Conventions

## Structure & naming
- One plain script per page or feature, wrapped in an IIFE; shared code goes in `site.js` as `window.Saral`.
- The editor exposes `Saral.editor`; `projects.js` and `insights.js` use only that.
- localStorage keys start with `saral.` (list in `architecture.md`).

## Code style
- Modern browser JS, two spaces, single quotes, semicolons, no build step for scripts. Comments say why, not what.
- Text from users or other frames goes in with `textContent`, never `innerHTML`.

## Error handling & logging
- Analytics, ads and storage must never break the page: guard them and carry on.
- Tell the visitor what happened with `Saral.toast`.

## Testing
- `tests/*.js` run through `tests/run.sh`; a behaviour change gets a check in `tests/features.js`.

## Platform notes
- Below 820px one pane shows at a time. Test 390px wide for layout changes.
- Visitor code runs in `srcdoc` iframes without `allow-same-origin`, so it cannot read the site's storage or login. Never add that flag.
