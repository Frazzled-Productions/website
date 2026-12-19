- [x] Reproduce #60 in Chromium and add a failing keyboard regression.
- [x] Contain focus, keep Close reachable and return focus on dismissal.
- [x] Run the regression with a separate-origin frame and check lint, types and unit tests.

From the repo root after npm ci, run:

```sh
npm install --prefix node_modules/.focus --no-save playwright@1.65.2
node_modules/.focus/node_modules/.bin/playwright install chromium
KOFI_URL=https://panel.invalid npm run dev -- -H 127.0.0.1 -p 3460
# In a second terminal
NODE_PATH=node_modules/.focus/node_modules node scripts/support-focus.mjs
```

The frame has one control. The test covers the browser boundary, neither live Ko-fi tab order nor its key handlers.
