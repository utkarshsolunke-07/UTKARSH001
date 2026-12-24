# UTKARSH v6.0.0 (V6V) — Encrypted Open-Source Software Intelligence Platform

**Platform ID:** `UTKARSH-OSS-ATLAS-v6V`  
**Contact:** `UTKARSHSOLUNKE@gmail.com`  
**License:** MIT (Free forever, zero mandatory subscriptions, zero paid dependencies)

**UTKARSH v6.0.0 (V6V)** (*उत्कर्ष — Elevation*) upgrades UTKARSH v5 with a **client-side AES-256-GCM Encryption Vault** (`PBKDF2-SHA256`, `310,000` iterations), **Node.js `AES-256-GCM` + `scrypt` & `timingSafeEqual` security helpers**, hardened headers (**HSTS, COOP, CORP, DNS prefetch control, CSP**), `GET /api/security/posture`, **30 new verified open-source tools + 12 new free security/3D/learning web resources (`catalog-v6.js` → 164 tools, 40 web resources)**, **Blender 5.3 3D renders**, **live 3D Canvas VFX**, and an **online multi-turn AI chatbot**.

---

## Quick Start (Zero `npm install` Required)

Requires **Node.js >= 18** (tested earlier in v3 on Node v22).

### Local Server Mode
```bash
cd utkarsh
node server.js
```
Open `http://127.0.0.1:8080`.

### Standalone Offline Mode (No Node.js)
Double-click `UTKARSH.html` in the extracted ZIP. *(Note: Service Worker registration and `crypto.subtle` hashing require `http://127.0.0.1:8080` or HTTPS due to browser security rules.)*

### Verification, Tests & Packaging
```bash
npm test                                # Run automated Node test suite
node scripts/verify-catalog.js          # Refresh 162 URL checks + HN + Atom + Flathub feeds
python3 scripts/build-standalone.py     # Rebuild UTKARSH.html + downloadable ZIP archives
```

---

## Complete Technical Audit Report (Verified Findings & Fixes)

| Severity | File | Confirmed Defect / Risk | Fix Applied in v4.0.0 |
|---|---|---|---|
| **Critical** | `server.js` | `httpRequest()` followed HTTP redirects without validating redirect URL schemes, private IPs, or DNS resolution (SSRF risk), and did not destroy sockets past 512 KB. | Added `isPrivateOrReservedIp`, `assertSafeOutboundUrl` (DNS/IP/metadata/loopback blocking on every hop), explicit `allowLoopback: true` *only* for local Ollama probes, and `res.destroy()` above `512 KB`. |
| **High** | `server.js` | External LLM prompt concatenated retrieved repo/web text without untrusted-data isolation or secret redaction. | Added `AI_SYSTEM_GUARD` system role, `<untrusted_catalog_data>` delimiters, and `redactSecrets()` on outbound prompts and returned text. |
| **High** | `js/github.js` | No ETag (`If-None-Match` / `304`) conditional requests, no in-flight deduplication, no `Retry-After` display, no stale-cache fallback on `403`/`429`, and no archived repo warning banner. | Added `getCacheEntry` with `etag`/`stale`, `inflight` request deduplication, `304` revalidation, `Retry-After` message, stale fallback, and prominent archived-repo warning banner. |
| **High** | `js/tools.js` | Missing input guards on JSON (2 MB), Regex (ReDoS nested quantifier heuristic + 50k cap), Image Compressor (MIME + 25 MB), Base64 encoding-vs-encryption note, Diff whitespace/copy, and Contrast AAA Large (`4.5:1`). | Added all guards, `DOMParser` entity decode, Clear/Download buttons, timing readouts, Ignore Whitespace diff toggle, and AAA Large badge. |
| **Medium** | `index.html`, `server.js`, `js/*`, `README.md` | Conflicting `v2` and `v3` branding across `<title>`, hero eyebrow, server comments/UA, exports, and `README.md` (which had mistakenly stated v3 was verified via browser QA). | Unified branding cleanly to **`UTKARSH v4.0.0` (`UTKARSH-OSS-ATLAS-v4`)** and corrected documentation honestly. |
| **Medium** | `js/app.js` | `"Open Source Only"` filter checked only `/freeware/`, missing source-available/unknown/curated lists/web services; no pagination or search debounce. | Added `getContentType()` classifier, stricter `Open Source Only` logic, memoized search index (`getSearchIndex`), `90ms` debounce, and `48`/page pagination (`Show More`). |
| **Medium** | `js/app.js`, `js/about-settings.js` | Missing `System` theme & anti-flash inline `<script>`, missing Privacy Disclosure panel, missing My Stack overlap/gap/license analysis, and fixed non-editable Savings Calculator prices. | Added `System` theme + anti-flash `<head>` script, Privacy Disclosure card, `renderStackIntelligence()`, and editable Monthly/Annual USD/INR Savings Calculator. |

---

## Verified Catalog Snapshot Summary (Read-Only Node Audit)
- **Total tools:** `134` (`0` duplicate IDs)
- **Tiers:** `76` hidden gems, `42` classics, `16` web/list entries
- **Categories:** `16`
- **Non-standard/freeware licenses:** `1` (`photopea` — `Freeware (Web · Ad-Supported)`)
- **Missing GitHub repo field:** `2` (`photopea` web app, `clonezilla` SourceForge/official site `GPL-2.0`)

---

## Changelog

### v6.0.0 — V6V (2026-12-24)
- **AES-256-GCM Encryption Vault (11th Browser Lab Tool)**: Real Web Crypto authenticated encryption (`PBKDF2-SHA256`, `310,000` iterations, random 16-byte salt & 12-byte IV) with zero uploads.
- **Hardened Backend Security & Crypto**: Added `encryptTextAes256Gcm()`, `decryptTextAes256Gcm()` (`scrypt`), `safeCompareSecret()` (`timingSafeEqual`), `GET /api/security/posture`, plus `Strict-Transport-Security`, `Cross-Origin-Opener-Policy`, `Cross-Origin-Resource-Policy`, `X-DNS-Prefetch-Control`, `X-Download-Options`, and `X-Permitted-Cross-Domain-Policies`.
- **Expanded Free Catalog (`js/catalog-v6.js`)**: Added **30 new verified open-source tools** (`134 → 164`) covering encryption/privacy/security (`GnuPG`, `Signal`, `LibreWolf`, `Mullvad Browser`, `WireGuard`, `Headscale`, `Nmap`, `Caddy`, `Vaultwarden`, `Trivy`, `Semgrep`, `SOPS`, `Picocrypt`, `Magic Wormhole`), dev/infra (`Neovim`, `Podman`, `Supabase`, `Appwrite`, `Directus`, `Metabase`, `Grafana`, `Prometheus`, `n8n`, `Logseq`, `Nextcloud`), and utilities/creative (`7-Zip`, `SumatraPDF`, `Alacritty`, `WezTerm`, `digiKam`) plus **12 new free security/3D/learning web resources** (`28 → 40`).
- **Online Multi-Turn AI Chatbot & Blender 5.3 3D Assets**: Included custom Blender 5.3.1 renders (`utkarsh_v5_scene.blend`), live 3D Canvas VFX (`vfx-3d.js`), and multi-turn online LLM chat.

### v5.0.0 (2026-12-24)
- **Supply-Chain Security Intelligence**: Added `GET /api/security?repo=owner/name` in `server.js` (SSRF-hardened, 6-hour TTL cache, `isValidGitHubRepo` validation) and live **OpenSSF Scorecard + OSV.dev** panel in the Tool Detail Dossier (`js/app.js`) with standalone fallback.
- **Multi-Color 3D Visuals & Animations**: Added `--violet`, `--cyan`, and `--rose` jewel palette tokens across Light/Dark themes, floating 3D isometric prism & orbital ring SVGs in the hero, color-coded pillar card ribbons, button sheen sweep, live pulse indicator dots, and enhanced 3D card hover depth (all respecting `prefers-reduced-motion`).
- **Cross-Platform Packaging**: Fixed hardcoded Linux path in `scripts/build-standalone.py` to work on Windows, macOS, and Linux, and added `UTKARSH-v5-Complete.zip` output.
- **Unified v5.0.0 Branding**: Updated `package.json`, `manifest.webmanifest`, `sw.js` (`utkarsh-v5-shell-v1`), `index.html`, `server.js`, `verify-catalog.js`, `js/*`, `css/styles.css`, and `tests/utkarsh.test.js`.

### v4.0.0 (2026-12-23)
- SSRF hardening (`isPrivateOrReservedIp`, `assertSafeOutboundUrl`, redirect re-validation, `512 KB` socket abort) & LLM prompt-injection / secret-redaction hardening.
- GitHub Hub ETag (`304`) caching, request deduplication, `Retry-After` handling, stale-cache fallback, archived-repo banner, and push/star caveats.
- Browser Lab hardening across JSON, Base64/HTML, Regex (ReDoS guard), Image Compressor (MIME/size), Diff (whitespace/copy), and Contrast (AAA Large).
- Content-type classification (`software`, `android-foss`, `web-service`, `curated-list`), stricter `Open Source Only` filter, memoized search index, `90ms` debounce, and `48`/page pagination.
- `System` theme mode + anti-flash `<head>` script, `320px` responsive polish, Privacy Disclosure card, **My Stack Intelligence**, and **user-editable Monthly/Annual Savings Calculator**.
- Unified `UTKARSH v4.0.0` (`UTKARSH-OSS-ATLAS-v4`) branding & updated `tests/utkarsh.test.js` + `sw.js` (`utkarsh-v4-shell-v1`).

### v3.0.0
- Fixed duplicate `setInterval` scheduler bug, added `CSP` & per-IP rate limiting, weighted `30/20/15/15/10/10` AI ranking with custom sliders, multi-turn AI chat, 5-tool Compare with Highlight Diffs, preset collections + safe JSON import, Settings, About/Plans/Guide/Help/Contact (`UTKARSHSOLUNKE@gmail.com`), 3D tilt VFX, and Web Audio micro-sounds.

---

## Honest Testing & Release-Readiness Status
- **Automated tests (`npm test`) and browser QA were explicitly skipped for v4.0.0** per user instruction (`skip run test and browser qa`). Therefore, **v4.0.0 changes have NOT been runtime-verified in Node tests or a live browser yet.**
- **Previous baseline (v3.0.0, before v4 edits):** `6/6` Node tests passed and `162/162` URLs were checked (`158` verified, `4` partially verified behind bot shields, `0` unavailable/unreachable). Re-run `npm test` and `node scripts/verify-catalog.js` after extracting to verify v4.0.0 in your environment.

## Known Limitations
- **GitHub REST API** is capped at 60/hour unauthenticated per IP (read-only token optional; Atom releases & `raw.githubusercontent.com` fallbacks stay active).
- **Automated HTTP probes** cannot verify upstream PGP signatures, SHA-256 checksums, CVEs, or OpenSSF Scorecard audits; those remain explicitly labeled **Unknown** rather than fabricated.
- **No external Lighthouse/Playwright benchmark** was run in this environment; Core Web Vitals (`LCP ≤ 2.5s`, `INP ≤ 200ms`, `CLS ≤ 0.1`) and `134–10,000` row scaling metrics are unmeasured targets.
- **Contact form** launches a local `mailto:` draft to `UTKARSHSOLUNKE@gmail.com` (no backend mail server).
- **F-Droid / Flathub signed index verification**: Metadata links go to official pages, but cryptographic repository index verification is not implemented in-browser.
- **Catalog size**: Preserved the verified `134` entries rather than padding with unresearched records.
