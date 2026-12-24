# UTKARSH v6.0.0 — Free Open-Source Software Atlas

**Platform ID:** `UTKARSH-OSS-ATLAS-v6V`  
**Contact:** `UTKARSHSOLUNKE@gmail.com`  
**License:** MIT (Free forever, zero mandatory subscriptions, zero paid npm dependencies)

UTKARSH helps students and developers find free, open-source software for Windows, macOS, Linux, Android, and the web — with honest verification dates, side-by-side comparison, local-first browser utilities, and optional live server mode.

---

## Real Repository Structure

| Path | Role |
|---|---|
| `index.html` | Multi-view web app shell (dark-only theme) |
| `css/styles.css` | Styling, responsive layouts (`360px` mobile to desktop), multi-shade category identity |
| `js/catalog.js`, `js/catalog-v2.js`, `js/catalog-v6.js` | Tool catalog (`164` tools, `91` hidden gems, `16` categories, `40` web resources) |
| `js/app.js` | Filtering, search index, dynamic counts, drawer, comparison, collections |
| `js/monitor.js` | Honest health badges (`Verified` / `Cached` / `Partial` / `Stale` / `Unchecked` with `YYYY-MM-DD`), AI chat & provider pool |
| `js/tools.js` | `11` client-side browser utilities (incl. AES-256-GCM Vault, JSON, Encode, Hash/UUID/Password, Markdown, Regex, Image, Diff, Color, JWT, CLI Builder) |
| `js/github.js` | Live GitHub repo search, Hidden Gem Radar, Repo Inspector, Awesome Lists reader |
| `js/ai-engine.js` | Deterministic weighted ranker (`30/20/15/15/10/10`) & direct local Q&A |
| `js/about-settings.js` | Settings, Privacy disclosure, About/Guide/Help/Contact (`mailto:`) |
| `js/icons.js`, `js/audio-fx.js`, `js/vfx-3d.js` | SVG icons, interactive mini-UI cards, toggleable audio, canvas backdrop |
| `server.js` | Optional zero-dependency Node.js >= 18 server (CSP, HSTS, SSRF guards, `/api/security`, `/api/ai/reason`, `/api/verify`) |
| `data/*.json` | Pre-checked snapshots (`health-status.json`, `live-feed.json`, `providers-status.json`) |
| `scripts/verify-catalog.js` | CLI verifier that checks catalog URLs & refreshes `data/*.json` |
| `scripts/build-standalone.py` | Packages single-file standalone `UTKARSH.html` + release ZIP |
| `tests/utkarsh.test.js` | Node.js unit & HTTP server test suite (`6` tests) |
| `tests/browser.e2e.mjs` | Headless Edge/Chrome browser E2E regression suite (`9` tests) |

---

## Quick Start

### Option A — Live Node.js Server (Recommended)
Requires **Node.js >= 18**. Zero `npm install` needed.
```bash
node server.js
```
Open `http://127.0.0.1:8080`.

### Option B — Static Hosting (GitHub Pages / Vercel)
- `vercel.json` and `.nojekyll` are included for static deployment.
- In static/offline mode, **there is no live backend server**, so saved check records are honestly labeled **`Cached · YYYY-MM-DD`** (not live `"Verified"`).

### Option C — Standalone Single-File Build
```bash
python scripts/build-standalone.py
```

---

## Verification & Tests (Run Locally)
```bash
npm test              # Node.js unit + server security tests (6/6)
npm run test:browser  # Headless Edge/Chrome E2E tests (9/9)
npm run verify        # Refresh live URL checks & data/*.json
```

---

## Honesty Policy & Known Limitations
- **`Verified · YYYY-MM-DD`** (green) appears **only** when online in live server mode with a check date within the last **7 days**.
- **`Cached · YYYY-MM-DD`** (amber/neutral) appears when offline or in static hosting mode using saved snapshot data.
- **`Stale · YYYY-MM-DD`** appears for checks older than 7 days; **`Unchecked`** appears when no check date exists.
- All hero/directory/Lab counts are computed dynamically from the loaded catalog arrays at runtime.
- **HTTP reachability checks are NOT security audits.** Supply-chain scores come from OpenSSF Scorecard when a repo is indexed; otherwise they remain explicitly unindexed/unknown.
- **Online free LLM (`text.pollinations.ai`)** enforces a shared rate limit (`1` reply / `45s` per network). When cooling down, live server mode falls back to DuckDuckGo Instant Answer / Wikipedia summaries.
- **Standalone static HTML** does not send server HTTP headers (`CSP`, `HSTS`) unless configured by the host (e.g., `vercel.json`).
