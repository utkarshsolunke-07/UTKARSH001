/* ==========================================================================
   UTKARSH — Permanent Headless Edge/Chrome Browser E2E Regression Suite
   Verifies every bug fixed in Phase 2 against the real rendered DOM.
   Run: npm run test:browser
   ========================================================================== */

import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const EDGE_CANDIDATES = [
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
];
const BROWSER_PATH = EDGE_CANDIDATES.find((p) => fs.existsSync(p));
if (!BROWSER_PATH) {
  console.error('No Edge/Chrome binary found for browser E2E test.');
  process.exit(1);
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
};

function startServer() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const urlPath = (req.url || '/').split('?')[0];
      const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
      const full = path.join(ROOT, rel);
      if (full.startsWith(ROOT) && fs.existsSync(full) && fs.statSync(full).isFile()) {
        res.writeHead(200, { 'Content-Type': MIME[path.extname(full).toLowerCase()] || 'application/octet-stream' });
        fs.createReadStream(full).pipe(res);
      } else {
        res.writeHead(404);
        res.end('Not Found');
      }
    });
    srv.listen(0, '127.0.0.1', () => resolve({ srv, url: `http://127.0.0.1:${srv.address().port}/` }));
  });
}

async function waitForCdp(port, ms = 10000) {
  const start = Date.now();
  while (Date.now() - start < ms) {
    try {
      const r = await fetch(`http://127.0.0.1:${port}/json/list`);
      if (r.ok) {
        const list = await r.json();
        const page = list.find((t) => t.type === 'page');
        if (page?.webSocketDebuggerUrl) return page.webSocketDebuggerUrl;
      }
    } catch {}
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error('Timed out waiting for browser CDP');
}

class Cdp {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 0;
    this.pending = new Map();
    this.ready = new Promise((res, rej) => {
      this.ws.addEventListener('open', res, { once: true });
      this.ws.addEventListener('error', rej, { once: true });
    });
    this.exceptions = [];
    this.ws.addEventListener('message', (ev) => {
      const m = JSON.parse(ev.data);
      if (m.id && this.pending.has(m.id)) {
        const { res, rej } = this.pending.get(m.id);
        this.pending.delete(m.id);
        m.error ? rej(new Error(m.error.message)) : res(m.result);
      } else if (m.method === 'Runtime.exceptionThrown') {
        this.exceptions.push(m.params.exceptionDetails?.exception?.description || m.params.exceptionDetails?.text);
      }
    });
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((res, rej) => {
      this.pending.set(id, { res, rej });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async eval(expression) {
    const r = await this.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result?.value;
  }
  close() { try { this.ws.close(); } catch {} }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function run() {
  const { srv, url } = await startServer();
  const port = 9225 + Math.floor(Math.random() * 500);
  const userData = path.join(process.env.TEMP, 'utkarsh-e2e-' + Date.now());
  const proc = spawn(BROWSER_PATH, [
    '--headless=new',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${userData}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-gpu',
    'about:blank',
  ], { stdio: 'ignore' });

  let cdp;
  const passed = [];
  const pass = (name) => { passed.push(name); console.log(`  PASS: ${name}`); };

  try {
    cdp = new Cdp(await waitForCdp(port));
    await cdp.ready;
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
    await cdp.send('Page.navigate', { url });
    // Wait reliably for DOM + initial catalog cards to render (up to 10s)
    for (let i = 0; i < 40; i++) {
      const count = await cdp.eval(`document.querySelectorAll('#discoverGrid .tool-card').length`);
      if (count > 0) break;
      await sleep(250);
    }

    // 1. Discover search ("gimp") works even with catalog-v6 tools lacking .tags
    const searchRes = await cdp.eval(`(() => {
      const inp = document.getElementById('discoverSearch');
      inp.value = 'gimp';
      inp.dispatchEvent(new Event('input', { bubbles: true }));
      return new Promise(r => setTimeout(() => {
        const cards = [...document.querySelectorAll('#discoverGrid .tool-card .tool-name')].map(el => el.textContent.trim());
        inp.value = '';
        inp.dispatchEvent(new Event('input', { bubbles: true }));
        r(cards);
      }, 350));
    })()`);
    assert.ok(searchRes.length >= 1 && searchRes.length < 15, `expected narrow results for "gimp", got ${searchRes.length}`);
    assert.ok(searchRes.some((n) => /gimp/i.test(n)), `expected GIMP in results, got ${searchRes.join(', ')}`);
    pass(`Discover search filters "gimp" cleanly (${searchRes.length} match)`);

    // 2. Ctrl+K search ("gnupg" — a catalog-v6 tool without .tags!)
    const cmdRes = await cdp.eval(`(() => {
      document.getElementById('cmdTrigger').click();
      const inp = document.getElementById('cmdInput');
      inp.value = 'gnupg';
      inp.dispatchEvent(new Event('input', { bubbles: true }));
      const hits = [...document.querySelectorAll('#cmdResults [data-cmd-tool]')].map(el => el.dataset.cmdTool);
      document.getElementById('modalBackdrop').click();
      return hits;
    })()`);
    assert.ok(cmdRes.includes('gnupg'), `expected gnupg in Ctrl+K results, got ${cmdRes.join(', ')}`);
    pass('Ctrl+K search finds catalog-v6 tool "gnupg" without throwing');

    // 3. Tool Details drawer opens and closes via #drawerClose
    const drawerRes = await cdp.eval(`(() => {
      document.querySelector('#discoverGrid [data-open-tool]').click();
      const opened = document.getElementById('toolDrawer').classList.contains('is-open');
      const title = document.getElementById('drawerTitle').textContent.trim();
      document.getElementById('drawerClose').click();
      const closed = !document.getElementById('toolDrawer').classList.contains('is-open');
      return { opened, title, closed };
    })()`);
    assert.equal(drawerRes.opened, true);
    assert.ok(drawerRes.title.length > 0);
    assert.equal(drawerRes.closed, true);
    pass(`Tool Details drawer opens ("${drawerRes.title}") and closes via #drawerClose`);

    // 4. Compare 2 tools modal renders #compareTableBody rows
    const compareRes = await cdp.eval(`(() => {
      const btns = [...document.querySelectorAll('#discoverGrid [data-compare-toggle]')];
      btns[0].click(); btns[1].click();
      document.getElementById('compareOpenBtn').click();
      const opened = document.getElementById('compareModal').classList.contains('is-open');
      const rows = document.querySelectorAll('#compareTableBody tr').length;
      document.getElementById('compareCloseBtn').click();
      btns[0].click(); btns[1].click();
      return { opened, rows };
    })()`);
    assert.equal(compareRes.opened, true);
    assert.ok(compareRes.rows >= 5, `expected >= 5 compare rows, got ${compareRes.rows}`);
    pass(`Compare 2 tools modal renders ${compareRes.rows} rows`);

    // 5. Rapid Lab tab switching (no updateHash null crash!)
    await cdp.eval(`(async () => {
      document.querySelector('.nav-links [data-nav="lab"]').click();
      await new Promise(r => setTimeout(r, 80));
      document.querySelector('#labNav [data-lab-tool="crypto"]').click();
      await new Promise(r => setTimeout(r, 20));
      document.querySelector('#labNav [data-lab-tool="json"]').click();
      await new Promise(r => setTimeout(r, 350));
    })()`);
    pass('Rapid switch Crypto → JSON Lab tab causes no async DOM crash');

    // 6. Stale count copy check (164 tools, 11 lab tools)
    const copyCheck = await cdp.eval(`(() => ({
      text: document.body.innerText,
      labCount: document.querySelectorAll('#labNav .lab-nav-btn').length,
      toolCount: (window.UTKARSH_TOOLS || []).length,
      statTotal: document.getElementById('statTotalTools')?.textContent?.trim(),
    }))()`);
    assert.equal(copyCheck.statTotal, String(copyCheck.toolCount));
    assert.equal(/134\+?\s*(curated|tools|verified)/i.test(copyCheck.text), false, 'stale "134" copy still present');
    assert.equal(/10\s+Built-In\s+Web\s+Tools/i.test(copyCheck.text), false, 'stale "10 Built-In Web Tools" copy still present');
    pass(`Tool counts consistent (${copyCheck.toolCount} catalog, ${copyCheck.labCount} Lab tools)`);

    // 7. 360px mobile overflow check on GitHub view
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 360, height: 740, deviceScaleFactor: 2, mobile: true });
    const ghMob = await cdp.eval(`(() => {
      document.querySelector('.mobile-menu-bar [data-nav="github"]').click();
      return new Promise(r => setTimeout(() => r({
        scrollW: document.documentElement.scrollWidth,
        innerW: window.innerWidth,
      }), 220));
    })()`);
    assert.ok(ghMob.scrollW <= 360, `GitHub view overflows 360px mobile: scrollW=${ghMob.scrollW}, innerW=${ghMob.innerW}`);
    pass(`GitHub view fits 360px mobile (${ghMob.scrollW}px <= 360px)`);

    // 8. Phase 3 Honesty: Offline mode never displays green live "Verified" badges
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
    await cdp.send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
    await cdp.eval(`window.dispatchEvent(new Event('offline'))`);
    await sleep(300);
    const honesty = await cdp.eval(`(() => {
      document.querySelector('.nav-links [data-nav="discover"]').click();
      return {
        greenVerified: document.querySelectorAll('#discoverGrid .health-pill.is-online').length,
        pulseUrls: document.getElementById('pulseUrls')?.textContent?.trim() || '',
        statTotal: document.getElementById('statTotalTools')?.textContent?.trim() || '',
        statGems: document.getElementById('statGemCount')?.textContent?.trim() || '',
        statCats: document.getElementById('statCatCount')?.textContent?.trim() || '',
        actualTools: (window.UTKARSH_TOOLS || []).length,
        actualGems: (window.UTKARSH_TOOLS || []).filter(t => t.tier === 'gem').length,
        actualCats: new Set((window.UTKARSH_TOOLS || []).map(t => t.category)).size,
      };
    })()`);
    assert.equal(honesty.greenVerified, 0, `expected 0 green Verified badges offline, got ${honesty.greenVerified}`);
    assert.equal(honesty.statTotal, String(honesty.actualTools));
    assert.equal(honesty.statGems, String(honesty.actualGems));
    assert.equal(honesty.statCats, String(honesty.actualCats));
    pass(`Phase 3 honesty: 0 green Verified badges offline & dynamic counts match (${honesty.actualTools}/${honesty.actualGems}/${honesty.actualCats})`);
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });

    // 9. Phase 5 Security: CSP meta present + Markdown XSS neutralized + Vault/token hygiene
    const sec = await cdp.eval(`(() => {
      const csp = document.querySelector('meta[http-equiv="Content-Security-Policy"]')?.getAttribute('content') || '';
      const payload = '<img src=x onerror="window.__utkarshXss=1"> [click](javascript:alert(1)) **ok**';
      const html = window.UTKARSH_GITHUB.renderMarkdownSafe(payload);
      const div = document.createElement('div');
      div.innerHTML = html;
      return {
        hasCsp: csp.includes("default-src 'self'") && csp.includes("object-src 'none'"),
        xssTriggered: Boolean(window.__utkarshXss),
        hasRawImg: div.querySelectorAll('img').length > 0,
        hasJsHref: [...div.querySelectorAll('a')].some(a => /^javascript:/i.test(a.getAttribute('href') || '')),
        hasLocalGhToken: Boolean(localStorage.getItem('utkarsh_gh_token')),
      };
    })()`);
    assert.equal(sec.hasCsp, true, 'CSP meta tag missing or weak');
    assert.equal(sec.xssTriggered, false, 'XSS executed in Markdown preview!');
    assert.equal(sec.hasRawImg, false, 'Unescaped <img> injected in Markdown preview!');
    assert.equal(sec.hasJsHref, false, 'javascript: link allowed in Markdown preview!');
    assert.equal(sec.hasLocalGhToken, false, 'GitHub token should not persist in localStorage');
    pass('Phase 5 security: CSP meta enforced, Markdown XSS neutralized, no localStorage token');

    // 10. Phase 6 Simplify: 30-second Student Finder returns top 3 with reasons & no game branding
    const finder = await cdp.eval(`(() => {
      document.querySelector('.nav-links [data-nav="discover"]').click();
      document.getElementById('finderTask').value = 'pdf-docs';
      document.getElementById('finderDevice').value = 'windows';
      document.getElementById('finderRam').value = '4';
      document.getElementById('finderTask').dispatchEvent(new Event('change'));
      const cards = document.querySelectorAll('#finderTop3 .finder-pick-card').length;
      const hasReason = /Why:/i.test(document.getElementById('finderTop3')?.innerText || '');
      const hasGameBrand = /cyberpunk\s*2077/i.test(document.body.innerText);
      return { cards, hasReason, hasGameBrand };
    })()`);
    assert.ok(finder.cards >= 1 && finder.cards <= 3, `expected 1-3 finder picks, got ${finder.cards}`);
    assert.equal(finder.hasReason, true, 'finder cards must include reasons');
    assert.equal(finder.hasGameBrand, false, 'game branding should be removed from visible copy');
    pass(`Phase 6 simplify: Student Finder shows ${finder.cards} picks with reasons & 0 game branding`);

    // 11. Phase 7 Polish: INR default, Escape closes drawer, basic accessibility checks
    const polish = await cdp.eval(`(() => {
      document.querySelector('.nav-links [data-nav="alternatives"]').click();
      const fig = document.getElementById('savingsFigure')?.textContent || '';
      document.querySelector('.nav-links [data-nav="discover"]').click();
      document.querySelector('#discoverGrid [data-open-tool]')?.click();
      const openBeforeEsc = document.getElementById('toolDrawer')?.classList.contains('is-open');
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      const closedAfterEsc = !document.getElementById('toolDrawer')?.classList.contains('is-open');
      const hasLang = document.documentElement.lang === 'en';
      const hasSkip = !!document.querySelector('.skip-link');
      const imgsNoAlt = [...document.querySelectorAll('img')].filter(i => !i.getAttribute('alt')?.trim()).length;
      return { fig, hasInr: fig.includes('₹'), openBeforeEsc, closedAfterEsc, hasLang, hasSkip, imgsNoAlt };
    })()`);
    assert.equal(polish.hasInr, true, `expected ₹ default in Savings Calculator, got "${polish.fig}"`);
    assert.equal(polish.openBeforeEsc && polish.closedAfterEsc, true, 'Escape key must close Tool Details drawer');
    assert.equal(polish.hasLang && polish.hasSkip && polish.imgsNoAlt === 0, true, `basic a11y failed: ${JSON.stringify(polish)}`);
    pass(`Phase 7 polish: INR default (${polish.fig}), Escape closes drawer, lang/skip/alt OK`);

    // 12. Phase 8 Launch: Submit-a-Tool form, Privacy card, and local-only analytics present
    const launch = await cdp.eval(`(() => {
      document.querySelector('.nav-links [data-nav="about"]').click();
      return {
        hasSubmitForm: !!document.getElementById('submitToolForm'),
        hasPrivacyCard: !!document.getElementById('privacySummaryCard'),
        visitText: document.getElementById('localVisitCount')?.textContent?.trim() || '',
      };
    })()`);
    assert.equal(launch.hasSubmitForm, true, 'Submit-a-Tool form missing');
    assert.equal(launch.hasPrivacyCard, true, 'Privacy summary card missing');
    assert.match(launch.visitText, /Visits on this device:\s*\d+/, `unexpected visit counter: "${launch.visitText}"`);
    pass(`Phase 8 launch: Submit-a-Tool form, Privacy card, and local counter OK ("${launch.visitText}")`);

    // 13. Zero uncaught JS exceptions across the entire run
    assert.equal(cdp.exceptions.length, 0, `Uncaught JS exceptions: ${cdp.exceptions.join(' | ')}`);
    pass('0 uncaught JavaScript exceptions');

    console.log(`\nALL ${passed.length}/13 BROWSER E2E TESTS PASSED`);
  } finally {
    if (cdp) cdp.close();
    proc.kill();
    srv.close();
    try { fs.rmSync(userData, { recursive: true, force: true }); } catch {}
  }
}

run().catch((e) => {
  console.error('BROWSER E2E FAILED:', e.message);
  process.exit(1);
});
