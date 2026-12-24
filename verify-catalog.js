/* ==========================================================================
   UTKARSH v2 — Standalone CLI Live Verifier & Pre-Seed Generator
   Checks all catalog URLs, fetches HN Algolia trends, GitHub Atom releases,
   and Flathub v2 metadata, then writes verified snapshots to ./data/.
   Run: node scripts/verify-catalog.js
   ========================================================================== */

'use strict';

const fs = require('fs');
const http = require('http');
const https = require('https');
const path = require('path');
const vm = require('vm');
const { URL } = require('url');

const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'data');
fs.mkdirSync(DATA_DIR, { recursive: true });

const UA = 'UTKARSH-OpenArchive-Verifier/6.0-V6V (+https://github.com)';

function loadCatalog() {
  const ctx = { window: {} };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'js', 'catalog.js'), 'utf8'), ctx);
  require(path.join(ROOT, 'js', 'catalog-v2.js'))(ctx.window);
  const v6Path = path.join(ROOT, 'js', 'catalog-v6.js');
  if (fs.existsSync(v6Path)) require(v6Path)(ctx.window);
  return ctx.window;
}

function req(targetUrl, opts = {}, left = 4) {
  return new Promise((resolve, reject) => {
    let parsed;
    try { parsed = new URL(targetUrl); } catch (e) { return reject(e); }
    const mod = parsed.protocol === 'https:' ? https : http;
    const t0 = Date.now();
    const r = mod.request({
      method: opts.method || 'GET',
      hostname: parsed.hostname,
      port: parsed.port || (parsed.protocol === 'https:' ? 443 : 80),
      path: parsed.pathname + parsed.search,
      headers: { 'User-Agent': UA },
      timeout: opts.timeout || 6500
    }, (res) => {
      const code = res.statusCode || 0;
      if ([301, 302, 303, 307, 308].includes(code) && res.headers.location && left > 0) {
        res.resume();
        const next = new URL(res.headers.location, targetUrl).toString();
        return req(next, opts, left - 1).then(x => resolve({ ...x, redirected: true })).catch(reject);
      }
      const chunks = [];
      let bytes = 0;
      res.on('data', c => { if (opts.body !== false && bytes < 400000) { chunks.push(c); bytes += c.length; } });
      res.on('end', () => resolve({ status: code, latencyMs: Date.now() - t0, finalUrl: targetUrl, body: opts.body === false ? '' : Buffer.concat(chunks).toString('utf8') }));
    });
    r.on('timeout', () => r.destroy(new Error('Timeout')));
    r.on('error', reject);
    r.end();
  });
}

function parseAtom(xml, repo) {
  const m = xml.match(/<entry>([\s\S]*?)<\/entry>/);
  if (!m) return null;
  const b = m[1];
  return {
    repo,
    version: (b.match(/<title[^>]*>([\s\S]*?)<\/title>/) || [])[1]?.replace(/<[^>]+>/g, '').trim() || '',
    updated: (b.match(/<updated>([^<]+)<\/updated>/) || [])[1] || '',
    url: (b.match(/href="([^"]+)"/) || [])[1] || `https://github.com/${repo}/releases`
  };
}

async function main() {
  const cat = loadCatalog();
  const tools = cat.UTKARSH_TOOLS;
  const webItems = (cat.UTKARSH_WEB_UNIVERSE || []).map(w => ({
    id: 'web_' + w.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    name: w.name,
    kind: 'web',
    url: w.url
  }));
  const targets = [...tools.map(t => ({ ...t, kind: 'tool' })), ...webItems];
  console.log(`Verifying ${targets.length} URLs (${tools.length} tools + ${webItems.length} web resources) concurrently…`);
  const results = {};
  let idx = 0;
  async function worker() {
    while (idx < targets.length) {
      const t = targets[idx++];
      const checkedAt = new Date().toISOString();
      try {
        let r = await req(t.url, { method: 'HEAD', body: false, timeout: 6000 });
        if ([400, 403, 405, 501].includes(r.status)) {
          r = await req(t.url, { method: 'GET', body: false, timeout: 6500 });
        }
        let st = 'unreachable';
        let verificationStatus = 'temporarily-unreachable';
        let note = `HTTP ${r.status}`;
        if (r.status >= 200 && r.status < 300) {
          st = r.latencyMs > 2500 ? 'slow' : 'online';
          verificationStatus = 'verified';
          note = r.redirected ? `HTTP ${r.status} (redirected)` : `HTTP ${r.status}`;
        } else if (r.status >= 300 && r.status < 400) {
          st = 'redirect';
          verificationStatus = 'verified';
          note = `HTTP ${r.status} redirect`;
        } else if ([401, 403, 429, 503].includes(r.status)) {
          st = 'protected';
          verificationStatus = 'partially-verified';
          note = `HTTP ${r.status} (WAF/bot shield — server responded)`;
        } else if (r.status === 404 || r.status === 410) {
          st = 'broken';
          verificationStatus = 'confirmed-unavailable';
          note = `HTTP ${r.status} not found`;
        } else if (r.status >= 400) {
          st = 'broken';
          verificationStatus = 'temporarily-unreachable';
          note = `HTTP ${r.status} error`;
        }
        results[t.id] = {
          id: t.id, name: t.name, kind: t.kind, url: t.url, finalUrl: r.finalUrl, redirected: !!r.redirected,
          status: r.status, latencyMs: r.latencyMs, state: st, verificationStatus,
          source: 'HTTP HEAD/GET probe',
          securityNote: 'HTTP reachability check only — not a security audit or malware scan.',
          note, checkedAt
        };
      } catch (e) {
        results[t.id] = {
          id: t.id, name: t.name, kind: t.kind, url: t.url, finalUrl: t.url, redirected: false,
          status: 0, latencyMs: 0, state: 'unreachable', verificationStatus: 'temporarily-unreachable',
          source: 'HTTP HEAD/GET probe',
          securityNote: 'HTTP reachability check only — not a security audit or malware scan.',
          note: e.code || e.message, error: e.message, checkedAt
        };
      }
    }
  }
  await Promise.all(Array.from({ length: 14 }, worker));
  const vals = Object.values(results);
  const summary = {
    total: vals.length,
    online: vals.filter(v => v.state === 'online').length,
    slow: vals.filter(v => v.state === 'slow' || v.state === 'redirect').length,
    protected: vals.filter(v => v.state === 'protected' || v.state === 'warn').length,
    offline: vals.filter(v => v.state === 'broken' || v.state === 'unreachable' || v.state === 'offline').length,
    verified: vals.filter(v => v.verificationStatus === 'verified').length,
    partiallyVerified: vals.filter(v => v.verificationStatus === 'partially-verified').length,
    confirmedUnavailable: vals.filter(v => v.verificationStatus === 'confirmed-unavailable').length,
    temporarilyUnreachable: vals.filter(v => v.verificationStatus === 'temporarily-unreachable').length
  };
  const checkedAt = new Date().toISOString();
  fs.writeFileSync(path.join(DATA_DIR, 'health-status.json'), JSON.stringify({ checkedAt, summary, results }, null, 2));
  console.log('Health summary:', summary);

  const bad = vals.filter(v => v.state === 'broken' || v.state === 'unreachable');
  if (bad.length) console.log('Broken/Unreachable:', bad.map(b => `${b.id} (${b.url}: ${b.note})`).join(', '));

  // Fetch HN trends + GitHub Atom releases + Flathub sample
  const hnTrends = [];
  try {
    const r = await req('https://hn.algolia.com/api/v1/search_by_date?query=open+source&tags=show_hn&hitsPerPage=12');
    if (r.status === 200) {
      (JSON.parse(r.body).hits || []).forEach(h => hnTrends.push({
        title: h.title,
        url: h.url || `https://news.ycombinator.com/item?id=${h.objectID}`,
        points: h.points || 0,
        comments: h.num_comments || 0,
        createdAt: h.created_at
      }));
    }
  } catch {}

  const releases = [];
  const repos = ['localsend/localsend', 'Stirling-Tools/Stirling-PDF', 'mifi/lossless-cut', 'ventoy/Ventoy', 'upscayl/upscayl', 'typst/typst', 'sxyazi/yazi', 'usebruno/bruno', 'ollama/ollama', 'pocketbase/pocketbase', 'ImranR98/Obtainium', 'TeamNewPipe/NewPipe'];
  await Promise.all(repos.map(async repo => {
    try {
      const r = await req(`https://github.com/${repo}/releases.atom`);
      if (r.status === 200) {
        const parsed = parseAtom(r.body, repo);
        if (parsed) releases.push(parsed);
      }
    } catch {}
  }));
  releases.sort((a, b) => new Date(b.updated || 0) - new Date(a.updated || 0));

  const flathub = {};
  await Promise.all(tools.filter(t => t.flathub).slice(0, 14).map(async t => {
    try {
      const r = await req(`https://flathub.org/api/v2/appstream/${t.flathub}`);
      if (r.status === 200) {
        const j = JSON.parse(r.body);
        flathub[t.id] = { id: t.flathub, name: j.name, summary: j.summary, updatedAt: new Date().toISOString() };
      }
    } catch {}
  }));

  fs.writeFileSync(path.join(DATA_DIR, 'live-feed.json'), JSON.stringify({ updatedAt: new Date().toISOString(), hnTrends, releases, flathub }, null, 2));
  console.log(`Live feed saved: ${hnTrends.length} HN items, ${releases.length} GitHub releases, ${Object.keys(flathub).length} Flathub apps.`);

  // Quick Pollinations live check
  let pollStatus = 'down', pollLat = null;
  try {
    const r = await req('https://text.pollinations.ai/OK', { timeout: 6500 });
    pollStatus = r.status === 200 ? 'healthy' : 'down';
    pollLat = r.latencyMs;
  } catch {}
  const providersSnapshot = {
    activeProviderId: pollStatus === 'healthy' ? 'pollinations' : 'local-reasoner',
    autoSwitchCount: 0,
    lastRotationReason: pollStatus === 'healthy' ? 'Verified Pollinations.ai live at seed time' : 'Defaulted to guaranteed local reasoner',
    checkedAt: new Date().toISOString(),
    providers: [
      { id: 'ollama', name: 'Ollama (Local)', status: 'needs-local', latencyMs: null },
      { id: 'pollinations', name: 'Pollinations.ai Public', status: pollStatus, latencyMs: pollLat },
      { id: 'gemini', name: 'Google Gemini Free Tier', status: 'needs-key', latencyMs: null },
      { id: 'groq', name: 'Groq Free Tier', status: 'needs-key', latencyMs: null },
      { id: 'openrouter', name: 'OpenRouter :free', status: 'needs-key', latencyMs: null },
      { id: 'sambanova', name: 'SambaNova Free Tier', status: 'needs-key', latencyMs: null },
      { id: 'local-reasoner', name: 'UTKARSH Local Reasoner', status: 'healthy', latencyMs: 1 }
    ]
  };
  fs.writeFileSync(path.join(DATA_DIR, 'providers-status.json'), JSON.stringify(providersSnapshot, null, 2));
  console.log('AI providers probe:', providersSnapshot.activeProviderId, `(pollinations: ${pollStatus})`);
}

main().catch(e => { console.error(e); process.exit(1); });
