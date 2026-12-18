# Testing

No local web server: the permission system blocks starting one. `tests/run.sh` opens a Playwright
browser and serves this folder at `http://saral.test/` by routing requests to the files. Ad,
analytics and Firebase API calls get an empty answer; CDNs (cdnjs, gstatic, fonts) load for real.

Needs `playwright-cli` (`npm i -g @playwright/cli`).

| Command | Checks |
|---|---|
| `tests/run.sh smoke` | Every page returns 200 and has no JavaScript error. Run after any change. |
| `tests/run.sh features` | Editor preview (phone size, drag edge, sharp zoom, below layout, console height, full screen, saved after reload), break popup (and its size), ad auto-refresh with a fake ad network, compare (word marks, next change, diff view, overlay, ignore spaces), blog (safe Markdown, post page readable without JavaScript and without the database, reading progress, and list, post, likes and editor paste with a stand-in `cloud.js`). Takes about 2 minutes. |
| `tests/run.sh shots` | Screenshots into `tests/.shots/` (ignored by git) for a visual check. |

How it works: `run.sh` joins `tests/serve.js` (routing, `go()`, `ok()`, `errors`) with the chosen test
file and runs it with `playwright-cli run-code`. A test file is the body of an `async (page) => {}`
function and returns a text report. `require` is not available inside it.

Add a test: create `tests/<name>.js` with checks like `ok('what', condition, 'details')`, end with
`return check.join('\n')`, run `tests/run.sh <name>`.
