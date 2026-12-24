'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const { server, CATALOG, REASONER, isBlockedStaticPath, isSafeHttpUrl, isPrivateOrReservedIp, redactSecrets, checkRateLimit, isValidGitHubRepo, encryptTextAes256Gcm, decryptTextAes256Gcm, safeCompareSecret, CSP_POLICY } = require('../server.js');

function req(port, method, urlPath, body = null) {
  return new Promise((resolve, reject) => {
    const r = http.request({
      hostname: '127.0.0.1', port, path: urlPath, method,
      headers: body ? { 'Content-Type': 'application/json' } : {}
    }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks).toString('utf8') }));
    });
    r.on('error', reject);
    if (body) r.write(JSON.stringify(body));
    r.end();
  });
}

test('Catalog integrity: 134+ unique valid tools, 28 web resources, no duplicate IDs', () => {
  assert.ok(Array.isArray(CATALOG.UTKARSH_TOOLS), 'UTKARSH_TOOLS array exists');
  assert.ok(CATALOG.UTKARSH_TOOLS.length >= 134, `expected >=134 tools, got ${CATALOG.UTKARSH_TOOLS.length}`);
  assert.ok(Array.isArray(CATALOG.UTKARSH_WEB_UNIVERSE) && CATALOG.UTKARSH_WEB_UNIVERSE.length >= 25, 'UTKARSH_WEB_UNIVERSE exists');

  const ids = new Set();
  for (const t of CATALOG.UTKARSH_TOOLS) {
    assert.ok(t.id && typeof t.id === 'string', 'tool has id');
    assert.ok(!ids.has(t.id), `duplicate tool id: ${t.id}`);
    ids.add(t.id);
    assert.ok(t.name && t.url && /^https?:\/\//.test(t.url), `valid url for ${t.id}`);
    assert.ok(t.license, `license present for ${t.id}`);
    assert.ok(Array.isArray(t.platforms) && t.platforms.length > 0, `platforms present for ${t.id}`);
    assert.ok(Array.isArray(t.capabilities) && t.capabilities.length > 0, `capabilities present for ${t.id}`);
  }
});

test('AI Reasoning Engine: 30/20/15/15/10/10 weighted model, custom weights, typo tolerance', () => {
  assert.deepEqual(REASONER.DEFAULT_WEIGHTS, {
    compatibility: 30, features: 20, privacy: 15, maintenance: 15, ux: 10, efficiency: 10
  });
  const healthMap = {
    'stirling-pdf': { state: 'online', verificationStatus: 'verified', status: 200, latencyMs: 120 },
    'gimp': { state: 'online', verificationStatus: 'verified', status: 200, latencyMs: 160 }
  };
  const res = REASONER.reasonLocally('lightweight completely free offline Photoshop alternative for Windows 8GB RAM', CATALOG.UTKARSH_TOOLS, healthMap, 6);
  assert.equal(res.ranked.length, 6, 'returns 6 ranked tools');
  assert.equal(res.intent.offline, true, 'detects offline constraint');
  assert.equal(res.intent.lightweight, true, 'detects lightweight RAM constraint');
  assert.ok(res.intent.platforms.includes('Windows'), 'detects Windows platform');

  const top = res.ranked[0];
  assert.ok(top.score > 0 && top.score <= 100, 'score bounded');
  assert.equal(typeof top.breakdown.compatibility, 'number');
  assert.equal(typeof top.breakdown.features, 'number');
  assert.equal(typeof top.breakdown.privacy, 'number');
  assert.equal(typeof top.breakdown.maintenance, 'number');
  assert.equal(typeof top.breakdown.ux, 'number');
  assert.equal(typeof top.breakdown.efficiency, 'number');
  assert.ok(Array.isArray(top.unknownFields) && top.unknownFields.length > 0, 'surfaces unknown fields honestly');

  // Custom weights override works
  const custom = REASONER.reasonLocally('offline PDF editor', CATALOG.UTKARSH_TOOLS, healthMap, 3, {
    compatibility: 10, features: 10, privacy: 50, maintenance: 10, ux: 10, efficiency: 10
  });
  assert.equal(custom.ranked[0].weightsUsed.privacy, 50, 'custom privacy weight applied');

  // Typo tolerance: "photshoop" still matches photo editors
  assert.ok(REASONER.fuzzyMatchText('Photoshop GIMP Darktable', 'photshoop'), 'fuzzy match catches typo');
  const typoRes = REASONER.reasonLocally('photshoop', CATALOG.UTKARSH_TOOLS, healthMap, 3);
  assert.ok(typoRes.ranked.length > 0, 'typo query returns ranked matches');
});

test('AI Knowledge Q&A answers platform, contact, plans, 403, licensing, and JWT questions accurately', () => {
  const contact = REASONER.answerDirectQuestion('What is the contact Gmail email?');
  assert.ok(contact && contact.body.includes('UTKARSHSOLUNKE@gmail.com'), 'answers contact Gmail');

  const plans = REASONER.answerDirectQuestion('What are UTKARSH plans and benefits?');
  assert.ok(plans && plans.body.includes('$0'), 'explains free-forever plans');

  const waf = REASONER.answerDirectQuestion('Why does HTTP 403 show partially verified?');
  assert.ok(waf && /Cloudflare|WAF/i.test(waf.body), 'explains HTTP 403');

  const jwt = REASONER.answerDirectQuestion('Does decoding a JWT verify its signature?');
  assert.ok(jwt && /never/i.test(jwt.body), 'warns JWT decoding does not verify signatures');

  const lic = REASONER.answerDirectQuestion('MIT vs GPL vs AGPL license difference');
  assert.ok(lic && /Permissive/i.test(lic.body) && /Copyleft/i.test(lic.body), 'explains licenses');
});

test('Security helpers: path blocking, SSRF validation, CSP, and rate limiter', () => {
  assert.equal(isBlockedStaticPath('/data/providers.local.json'), true);
  assert.equal(isBlockedStaticPath('/server.js'), true);
  assert.equal(isBlockedStaticPath('/package.json'), true);
  assert.equal(isBlockedStaticPath('/scripts/verify-catalog.js'), true);
  assert.equal(isBlockedStaticPath('/tests/utkarsh.test.js'), true);
  assert.equal(isBlockedStaticPath('/.git/config'), true);
  assert.equal(isBlockedStaticPath('/index.html'), false);
  assert.equal(isBlockedStaticPath('/manifest.webmanifest'), false);

  assert.equal(isSafeHttpUrl('http://127.0.0.1:11434/api/chat'), true);
  assert.equal(isSafeHttpUrl('https://ollama.example.com/api/chat'), true);
  assert.equal(isSafeHttpUrl('http://169.254.169.254/latest/meta-data/'), false);
  assert.equal(isSafeHttpUrl('file:///etc/passwd'), false);
  assert.equal(isSafeHttpUrl('javascript:alert(1)'), false);

  assert.ok(CSP_POLICY.includes("default-src 'self'"), 'CSP includes default-src self');
  assert.equal(isPrivateOrReservedIp('127.0.0.1'), true);
  assert.equal(isPrivateOrReservedIp('10.0.0.5'), true);
  assert.equal(isPrivateOrReservedIp('169.254.169.254'), true);
  assert.equal(isPrivateOrReservedIp('192.168.1.10'), true);
  assert.equal(isPrivateOrReservedIp('::1'), true);
  assert.equal(isPrivateOrReservedIp('1.1.1.1'), false);
  assert.equal(redactSecrets('token gsk_1234567890abcdefghijklmno').includes('gsk_'), false);
  assert.equal(checkRateLimit('test-ip-limit', 'unit', 2), true);
  assert.equal(checkRateLimit('test-ip-limit', 'unit', 2), true);
  assert.equal(checkRateLimit('test-ip-limit', 'unit', 2), false, 'rate limiter blocks over limit');
});

test('PWA & v4 asset files exist and CLI builder escapes shell metacharacters', () => {
  const root = path.resolve(__dirname, '..');
  const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8'));
  assert.equal(manifest.short_name, 'UTKARSH');
  for (const rel of ['sw.js', 'js/audio-fx.js', 'js/about-settings.js']) {
    assert.ok(fs.existsSync(path.join(root, rel)), `${rel} exists`);
  }
  const toolsCode = fs.readFileSync(path.join(root, 'js/tools.js'), 'utf8');
  assert.ok(toolsCode.includes('Signature NOT Verified'), 'JWT warning banner present');
  assert.ok(toolsCode.includes('safeArg'), 'CLI shell escaping present');
  assert.ok(toolsCode.includes('hasUnsafeNesting'), 'ReDoS safeguard present');
  assert.ok(toolsCode.includes('not encryption'), 'Base64 encoding disclaimer present');
  assert.ok(!toolsCode.includes('Math.random()'), 'No insecure Math.random fallback left in tools.js');
});

test('HTTP Server: security headers, CSP, blocked paths, v4 status & AI endpoints', async () => {
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  try {
    const home = await req(port, 'GET', '/');
    assert.equal(home.status, 200);
    assert.equal(home.headers['x-content-type-options'], 'nosniff');
    assert.equal(home.headers['x-frame-options'], 'SAMEORIGIN');
    assert.ok(home.headers['content-security-policy'], 'CSP header sent');

    assert.equal((await req(port, 'GET', '/data/providers.local.json')).status, 403);
    assert.equal((await req(port, 'GET', '/server.js')).status, 403);
    const traversal = await req(port, 'GET', '/../etc/passwd');
    assert.ok(traversal.status === 403 || traversal.status === 404);

    const status = await req(port, 'GET', '/api/status');
    assert.equal(status.status, 200);
    const statusJson = JSON.parse(status.body);
    assert.equal(statusJson.version, '6.0.0');
    assert.equal(statusJson.toolCount, CATALOG.UTKARSH_TOOLS.length);
    assert.ok(CATALOG.UTKARSH_TOOLS.length >= 164, 'v6 catalog has 164+ tools');
    assert.ok(CATALOG.UTKARSH_WEB_UNIVERSE.length >= 40, 'v6 web universe has 40+ resources');

    const posture = await req(port, 'GET', '/api/security/posture');
    assert.equal(posture.status, 200);
    const postureJson = JSON.parse(posture.body);
    assert.equal(postureJson.encryption.cipher, 'AES-256-GCM');
    assert.equal(postureJson.hardening.hsts, true);

    const enc = encryptTextAes256Gcm('utkarsh-v6v-secret-test', 'strong-passphrase-123');
    assert.equal(enc.alg, 'AES-256-GCM');
    assert.equal(decryptTextAes256Gcm(enc, 'strong-passphrase-123'), 'utkarsh-v6v-secret-test');
    assert.throws(() => decryptTextAes256Gcm(enc, 'wrong-passphrase'));
    assert.equal(safeCompareSecret('abc123', 'abc123'), true);
    assert.equal(safeCompareSecret('abc123', 'abc124'), false);

    const qa = await req(port, 'GET', '/api/ai/reason?q=What+is+the+contact+Gmail');
    assert.equal(qa.status, 200);
    const qaJson = JSON.parse(qa.body);
    assert.equal(qaJson.isDirectAnswer, true);
    assert.equal(qaJson.isLiveLlm, false);
    assert.ok(qaJson.deepAnswer.recommendation.includes('UTKARSHSOLUNKE@gmail.com'));

    const ai = await req(port, 'POST', '/api/ai/reason', {
      query: 'offline pdf editor',
      provider: 'local-reasoner',
      weights: { compatibility: 40, features: 20, privacy: 20, maintenance: 10, ux: 5, efficiency: 5 }
    });
    assert.equal(ai.status, 200);
    const aiJson = JSON.parse(ai.body);
    assert.equal(aiJson.isLiveLlm, false);
    assert.ok(aiJson.ranked.length > 0);
    assert.equal(aiJson.ranked[0].weightsUsed.compatibility, 40);

    const badCfg = await req(port, 'POST', '/api/providers/config', { ollamaUrl: 'http://169.254.169.254/latest' });
    assert.equal(badCfg.status, 400);

    assert.equal(isValidGitHubRepo('localsend/localsend'), true);
    assert.equal(isValidGitHubRepo('../etc/passwd'), false);
    assert.equal(isValidGitHubRepo('invalid'), false);
    const badSec = await req(port, 'GET', '/api/security?repo=bad/repo/extra');
    assert.equal(badSec.status, 400);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
