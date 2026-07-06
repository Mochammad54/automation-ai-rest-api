# Bridge (WebSocket + Cursor)

Sub-package di dalam `rest-automation-test`. Membaca env dari **`../.env`** (root REST).

## Scripts (dari folder `rest-automation-test`)

```powershell
pnpm run install:bridge      # install deps bridge
pnpm run build:bridge
pnpm run dev:bridge:socket     # terminal 1
pnpm run dev:bridge-cursor     # terminal 2
```

Playwright MCP worker: **`../../playwright-automation-test`** (repo sibling, tetap terpisah).
