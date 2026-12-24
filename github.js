/* ==========================================================================
   UTKARSH — Free GitHub REST API & Raw Content Connector
   Zero-cost integration using public api.github.com + raw.githubusercontent.com
   Includes 6-hour localStorage caching, rate-limit tracking, optional browser-
   only token, and safe Markdown rendering.
   ========================================================================== */

(function () {
  const CACHE_PREFIX = 'utkarsh_gh_cache_';
  const TOKEN_KEY = 'utkarsh_gh_token';
  const CACHE_TTL = 6 * 60 * 60 * 1000; // 6 hours

  const state = {
    rateRemaining: null,
    rateLimit: null,
    rateReset: null,
    currentRepo: null,
    currentPath: ''
  };

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeUrl(url) {
    if (!url) return '#';
    const trimmed = String(url).trim();
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    return '#';
  }

  function formatNumber(n) {
    if (n === null || n === undefined || Number.isNaN(n)) return '—';
    if (n >= 1000000) return (n / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
    if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
    return String(n);
  }

  function formatBytes(bytes) {
    if (!bytes && bytes !== 0) return '—';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1048576).toFixed(1) + ' MB';
  }

  function timeAgo(iso) {
    if (!iso) return '—';
    const diff = Date.now() - new Date(iso).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${Math.max(1, mins)}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    if (days < 30) return `${days}d ago`;
    const mos = Math.floor(days / 30);
    if (mos < 12) return `${mos}mo ago`;
    return `${Math.floor(mos / 12)}y ago`;
  }

  function getToken() {
    try {
      // Phase 5 security: store optional GitHub PAT in sessionStorage (cleared on tab close)
      const sTok = sessionStorage.getItem(TOKEN_KEY);
      if (sTok) return sTok;
      localStorage.removeItem(TOKEN_KEY);
      return '';
    } catch { return ''; }
  }

  function setToken(tok) {
    try {
      localStorage.removeItem(TOKEN_KEY);
      if (tok && tok.trim()) sessionStorage.setItem(TOKEN_KEY, tok.trim());
      else sessionStorage.removeItem(TOKEN_KEY);
    } catch {}
  }

  const inflight = new Map();

  function getCacheEntry(key, allowStale = false) {
    try {
      const raw = localStorage.getItem(CACHE_PREFIX + key);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      const expired = Date.now() - parsed.ts > CACHE_TTL;
      if (expired && !allowStale) return null;
      return { data: parsed.data, etag: parsed.etag || null, ts: parsed.ts, stale: expired };
    } catch {
      return null;
    }
  }

  function getCached(key) {
    const entry = getCacheEntry(key, false);
    return entry ? entry.data : null;
  }

  function setCached(key, data, etag = null) {
    try {
      localStorage.setItem(CACHE_PREFIX + key, JSON.stringify({ ts: Date.now(), etag, data }));
    } catch {
      // ignore quota exceeded
    }
  }

  function updateRateFromHeaders(res) {
    const rem = res.headers.get('X-RateLimit-Remaining');
    const lim = res.headers.get('X-RateLimit-Limit');
    const rst = res.headers.get('X-RateLimit-Reset');
    if (rem !== null) state.rateRemaining = parseInt(rem, 10);
    if (lim !== null) state.rateLimit = parseInt(lim, 10);
    if (rst !== null) state.rateReset = parseInt(rst, 10);
    renderRateBadge();
  }

  function renderRateBadge() {
    const el = document.getElementById('ghRateBadge');
    if (!el) return;
    const dot = el.querySelector('.status-dot');
    const txt = el.querySelector('.gh-rate-text');
    if (state.rateRemaining === null) {
      dot.className = 'status-dot';
      txt.textContent = getToken() ? 'GitHub API · Token ready (5,000/hr)' : 'GitHub API · Public (60/hr + raw unlimited)';
      return;
    }
    if (state.rateRemaining === 0) {
      dot.className = 'status-dot is-warn';
      const mins = state.rateReset ? Math.max(1, Math.ceil((state.rateReset * 1000 - Date.now()) / 60000)) : '?';
      txt.textContent = `Core limit 0/${state.rateLimit} (resets ~${mins}m · raw lists still live)`;
    } else if (state.rateRemaining < 15) {
      dot.className = 'status-dot is-warn';
      txt.textContent = `GitHub API · ${state.rateRemaining}/${state.rateLimit} left`;
    } else {
      dot.className = 'status-dot';
      txt.textContent = `GitHub API · ${state.rateRemaining}/${state.rateLimit} left`;
    }
  }

  async function apiFetch(endpoint, useCache = true) {
    const cacheKey = endpoint;
    const fresh = useCache ? getCacheEntry(cacheKey, false) : null;
    if (fresh) return { data: fresh.data, cached: true, stale: false, cachedAt: fresh.ts };

    if (inflight.has(cacheKey)) return inflight.get(cacheKey);

    const reqPromise = (async () => {
      const stale = useCache ? getCacheEntry(cacheKey, true) : null;
      const headers = { Accept: 'application/vnd.github+json' };
      const tok = getToken();
      if (tok) headers.Authorization = `Bearer ${tok}`;
      if (stale?.etag) headers['If-None-Match'] = stale.etag;

      let res;
      try {
        res = await fetch(`https://api.github.com${endpoint}`, { headers });
      } catch (netErr) {
        if (stale) return { data: stale.data, cached: true, stale: true, cachedAt: stale.ts };
        throw netErr;
      }

      updateRateFromHeaders(res);

      if (res.status === 304 && stale) {
        setCached(cacheKey, stale.data, stale.etag);
        return { data: stale.data, cached: true, stale: false, revalidated: true, cachedAt: Date.now() };
      }

      if (!res.ok) {
        if ((res.status === 403 || res.status === 429) && stale) {
          return { data: stale.data, cached: true, stale: true, cachedAt: stale.ts };
        }
        const retryAfter = res.headers.get('Retry-After');
        const msg = res.status === 403 || res.status === 429
          ? `GitHub API rate limit reached${retryAfter ? ` (retry after ${retryAfter}s)` : ''}. Cached data, Atom releases & raw.githubusercontent.com lists still work — or add a free read-only token.`
          : res.status === 404
          ? 'Repository or path not found on GitHub.'
          : `GitHub API returned HTTP ${res.status}.`;
        const err = new Error(msg);
        err.status = res.status;
        throw err;
      }

      const data = await res.json();
      const etag = res.headers.get('ETag') || null;
      if (useCache) setCached(cacheKey, data, etag);
      return { data, cached: false, stale: false, cachedAt: Date.now() };
    })();

    inflight.set(cacheKey, reqPromise);
    try { return await reqPromise; }
    finally { inflight.delete(cacheKey); }
  }

  function decodeBase64Utf8(b64) {
    const clean = (b64 || '').replace(/\n/g, '');
    const bin = atob(clean);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder('utf-8').decode(bytes);
  }

  // Lightweight XSS-safe Markdown renderer
  function renderMarkdownSafe(md) {
    if (!md) return '<p class="muted-note">No content.</p>';
    let src = escapeHtml(md).replace(/\r\n/g, '\n');

    // Protect fenced code blocks
    const blocks = [];
    src = src.replace(/```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g, (_, lang, code) => {
      const idx = blocks.length;
      blocks.push(`<pre><code>${code.trimEnd()}</code></pre>`);
      return `\u0000BLOCK${idx}\u0000`;
    });

    // Headings, blockquotes, lists
    const lines = src.split('\n');
    const out = [];
    let inList = false;

    for (let line of lines) {
      if (line.includes('\u0000BLOCK')) {
        if (inList) { out.push('</ul>'); inList = false; }
        out.push(line);
        continue;
      }
      const h = line.match(/^(#{1,4})\s+(.+)$/);
      if (h) {
        if (inList) { out.push('</ul>'); inList = false; }
        const lvl = h[1].length;
        out.push(`<h${lvl}>${inlineMd(h[2])}</h${lvl}>`);
        continue;
      }
      const bq = line.match(/^&gt;\s?(.*)$/);
      if (bq) {
        if (inList) { out.push('</ul>'); inList = false; }
        out.push(`<blockquote>${inlineMd(bq[1])}</blockquote>`);
        continue;
      }
      const li = line.match(/^\s*[-*]\s+(.+)$/);
      if (li) {
        if (!inList) { out.push('<ul>'); inList = true; }
        out.push(`<li>${inlineMd(li[1])}</li>`);
        continue;
      }
      if (/^---+$/.test(line.trim())) {
        if (inList) { out.push('</ul>'); inList = false; }
        out.push('<hr style="border:0;border-top:1px solid var(--border);margin:14px 0;">');
        continue;
      }
      if (!line.trim()) {
        if (inList) { out.push('</ul>'); inList = false; }
        continue;
      }
      if (inList) { out.push('</ul>'); inList = false; }
      out.push(`<p>${inlineMd(line)}</p>`);
    }
    if (inList) out.push('</ul>');

    return out.join('\n').replace(/\u0000BLOCK(\d+)\u0000/g, (_, i) => blocks[Number(i)]);
  }

  function inlineMd(text) {
    return text
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*\n]+)\*/g, '<em>$1</em>')
      .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')
      .replace(/(^|\s)(https?:\/\/[^\s<]+)/g, '$1<a href="$2" target="_blank" rel="noopener noreferrer">$2</a>');
  }

  function extractMarkdownLinks(md) {
    const regex = /\[([^\]]{2,80})\]\((https?:\/\/[^\s)]+)\)(?:\s*[-–—:]\s*([^\n]{0,180}))?/g;
    const seen = new Set();
    const links = [];
    let m;
    while ((m = regex.exec(md)) !== null && links.length < 300) {
      const title = m[1].replace(/[*_`]/g, '').trim();
      const url = m[2].trim();
      const desc = (m[3] || '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[*_`]/g, '').trim();
      if (seen.has(url) || url.includes('shields.io') || url.includes('badge') || url.includes('travis-ci') || url.includes('github.com/sponsors')) continue;
      if (url.includes('#') && !url.endsWith('#readme')) continue;
      if (title.toLowerCase() === 'license' || title.length < 2) continue;
      seen.add(url);
      links.push({ title, url, desc });
    }
    return links;
  }

  function getFreeShortcuts(fullName, branch = 'main') {
    const [owner, repo] = fullName.split('/');
    return [
      { label: 'GitHub Repo', url: `https://github.com/${fullName}` },
      { label: 'Download ZIP', url: `https://github.com/${fullName}/archive/refs/heads/${branch}.zip` },
      { label: 'Download tar.gz', url: `https://github.com/${fullName}/archive/refs/heads/${branch}.tar.gz` },
      { label: 'Open in github.dev', url: `https://github.dev/${fullName}` },
      { label: 'Releases & Binaries', url: `https://github.com/${fullName}/releases` },
      { label: 'StackBlitz IDE', url: `https://stackblitz.com/github/${fullName}` },
      { label: 'GitHub Actions CI', url: `https://github.com/${fullName}/actions` },
      { label: 'Issues & Support', url: `https://github.com/${fullName}/issues` },
      { label: 'Raw README', url: `https://raw.githubusercontent.com/${fullName}/${branch}/README.md` },
      { label: 'jsDelivr File CDN', url: `https://cdn.jsdelivr.net/gh/${owner}/${repo}@${branch}/` }
    ];
  }

  const LANG_COLORS = {
    TypeScript: '#3178c6', JavaScript: '#c9a227', Python: '#3572a5', Rust: '#b7410e',
    Go: '#00add8', C: '#555555', 'C++': '#f34b7d', 'C#': '#178600', Java: '#b07219',
    Kotlin: '#7f52ff', Dart: '#00b4ab', Shell: '#89e051', HTML: '#e34c26', CSS: '#563d7c',
    Vue: '#41b883', Svelte: '#ff3e00', Swift: '#f05138', Ruby: '#701516', PHP: '#4f5d95',
    Clojure: '#db5855', Lua: '#000080', Zig: '#ec915c'
  };

  async function runSearch() {
    const q = (document.getElementById('ghSearchQuery')?.value || '').trim();
    const lang = document.getElementById('ghSearchLang')?.value || '';
    const lic = document.getElementById('ghSearchLicense')?.value || '';
    const sort = document.getElementById('ghSearchSort')?.value || 'stars';
    const out = document.getElementById('ghSearchResults');
    if (!out) return;

    let queryParts = [q || 'open source utility'];
    if (lang) queryParts.push(`language:${lang}`);
    if (lic) queryParts.push(`license:${lic}`);
    const fullQ = queryParts.join(' ');

    out.innerHTML = `<div class="empty-state"><h3>Searching GitHub…</h3><p>Querying free public search index for <code>${escapeHtml(fullQ)}</code></p></div>`;

    try {
      const { data, cached } = await apiFetch(
        `/search/repositories?q=${encodeURIComponent(fullQ)}&sort=${encodeURIComponent(sort)}&order=desc&per_page=18`
      );
      renderSearchResults(out, data.items || [], cached, data.total_count || 0);
    } catch (err) {
      out.innerHTML = `<div class="empty-state"><h3>Search unavailable</h3><p>${escapeHtml(err.message)}</p><p class="muted-note mt-sm">Tip: Try the <strong>Awesome Lists</strong> tab — it connects to raw.githubusercontent.com with no REST API rate limit.</p></div>`;
    }
  }

  async function runHiddenGemRadar() {
    const out = document.getElementById('ghSearchResults');
    if (!out) return;
    const topic = document.getElementById('ghSearchQuery')?.value.trim() || 'tool';
    const cutoff = new Date(Date.now() - 45 * 86400000).toISOString().slice(0, 10);
    const fullQ = `${topic} stars:200..6000 pushed:>=${cutoff} fork:false`;
    out.innerHTML = `<div class="empty-state"><h3>Scanning Hidden Gems…</h3><p>Active repositories with 200–6,000 stars updated since ${escapeHtml(cutoff)}.</p></div>`;
    try {
      const { data, cached } = await apiFetch(
        `/search/repositories?q=${encodeURIComponent(fullQ)}&sort=updated&order=desc&per_page=18`
      );
      renderSearchResults(out, data.items || [], cached, data.total_count || 0, true);
    } catch (err) {
      out.innerHTML = `<div class="empty-state"><h3>Radar unavailable</h3><p>${escapeHtml(err.message)}</p></div>`;
    }
  }

  function renderSearchResults(container, items, cached, total, isRadar = false) {
    if (!items.length) {
      container.innerHTML = `<div class="empty-state"><h3>No matching repositories</h3><p>Try broader keywords or clear the language/license filters.</p></div>`;
      return;
    }
    const label = isRadar ? 'Hidden Gem Radar' : 'GitHub Live Search';
    container.innerHTML = `
      <div class="results-meta">
        <span>${label}: showing ${items.length} of ${total.toLocaleString()} results ${cached ? '· cached locally' : '· live'}</span>
      </div>
      <div class="tools-grid">
        ${items.map(r => `
          <article class="tool-card">
            <div class="tool-card-head">
              <div class="tool-title-wrap">
                <h3 class="tool-name" data-inspect-repo="${escapeHtml(r.full_name)}">${escapeHtml(r.name)}</h3>
                <div class="tool-repo">${escapeHtml(r.full_name)}</div>
              </div>
              <span class="badge badge-license">${escapeHtml(r.language || 'Code')}</span>
            </div>
            <p class="tool-tagline">${escapeHtml(r.description || 'No description provided.')}</p>
            <div class="tool-meta-row">
              ${r.license?.spdx_id ? `<span class="badge badge-classic">${escapeHtml(r.license.spdx_id)}</span>` : ''}
              <span class="badge badge-license">Updated ${escapeHtml(timeAgo(r.pushed_at))}</span>
            </div>
            <div class="tool-card-foot">
              <span class="tool-stars is-live">★ ${formatNumber(r.stargazers_count)} · ⑂ ${formatNumber(r.forks_count)}</span>
              <div class="tool-foot-links">
                <button class="btn btn-sm" type="button" data-inspect-repo="${escapeHtml(r.full_name)}">Inspect</button>
                <a class="btn btn-sm btn-ghost" href="${safeUrl(r.html_url)}" target="_blank" rel="noopener noreferrer">↗</a>
              </div>
            </div>
          </article>
        `).join('')}
      </div>
    `;
    container.querySelectorAll('[data-inspect-repo]').forEach(el => {
      el.addEventListener('click', () => inspectRepo(el.dataset.inspectRepo));
    });
  }

  async function inspectRepo(rawInput) {
    const input = (rawInput || document.getElementById('ghInspectInput')?.value || '').trim();
    const cleaned = input.replace(/^https?:\/\/github\.com\//i, '').replace(/\.git$/i, '').replace(/\/+$/, '');
    const parts = cleaned.split('/');
    if (parts.length < 2) {
      window.UTKARSH_TOAST?.('Enter a repository like owner/repo (e.g. localsend/localsend)');
      return;
    }
    const fullName = `${parts[0]}/${parts[1]}`;
    const inp = document.getElementById('ghInspectInput');
    if (inp) inp.value = fullName;

    // Activate GitHub Inspector tab if called from elsewhere
    window.UTKARSH_OPEN_GH_TAB?.('inspector');

    const panel = document.getElementById('ghInspectorOutput');
    if (!panel) return;
    panel.innerHTML = `<div class="empty-state"><h3>Inspecting ${escapeHtml(fullName)}…</h3><p>Fetching repo metadata, releases, files, languages, contributors, and README.</p></div>`;

    try {
      const [{ data: repo }] = await Promise.all([
        apiFetch(`/repos/${fullName}`)
      ]);
      state.currentRepo = repo;
      state.currentPath = '';
      const branch = repo.default_branch || 'main';

      // Fire secondary calls in parallel, tolerating partial failure gracefully
      const [releasesRes, contentsRes, langsRes, contribRes, readmeRes] = await Promise.allSettled([
        apiFetch(`/repos/${fullName}/releases?per_page=6`),
        apiFetch(`/repos/${fullName}/contents/`),
        apiFetch(`/repos/${fullName}/languages`),
        apiFetch(`/repos/${fullName}/contributors?per_page=10`),
        apiFetch(`/repos/${fullName}/readme`)
      ]);

      const releases = releasesRes.status === 'fulfilled' ? releasesRes.value.data : [];
      const contents = contentsRes.status === 'fulfilled' ? contentsRes.value.data : [];
      const langs = langsRes.status === 'fulfilled' ? langsRes.value.data : {};
      const contribs = contribRes.status === 'fulfilled' ? contribRes.value.data : [];
      const readmeText = readmeRes.status === 'fulfilled' ? decodeBase64Utf8(readmeRes.value.data.content) : '';

      renderInspector(panel, repo, releases, contents, langs, contribs, readmeText, branch);
    } catch (err) {
      // Offline / Rate-limit graceful fallback with direct free GitHub utility shortcuts, cached Atom release & raw README!
      const fallbackShortcuts = getFreeShortcuts(fullName, 'main');
      const cachedRel = window.UTKARSH_MONITOR?.getLatestRelease?.(fullName);
      panel.innerHTML = `
        <div class="surface-card">
          <div class="inspector-header">
            <div>
              <h3 style="font-family:var(--font-serif);font-size:28px;margin:0;">${escapeHtml(fullName)}</h3>
              <p class="muted-note mt-sm">${escapeHtml(err.message)}</p>
            </div>
            <button class="btn btn-sm" type="button" id="ghTryRawBtn">Load Raw README</button>
          </div>
          ${cachedRel ? `
            <div class="surface-card mt-sm" style="background:var(--bg-elevated);padding:12px 14px;">
              <span class="badge badge-classic">Cached Atom Release</span>
              <strong style="margin-left:8px;">${escapeHtml(cachedRel.version)}</strong>
              <span class="muted-note" style="margin-left:8px;">${escapeHtml(timeAgo(cachedRel.updated))}</span>
              <a class="btn btn-sm btn-ghost" style="margin-left:8px;" href="${safeUrl(cachedRel.url)}" target="_blank" rel="noopener noreferrer">Release Notes ↗</a>
            </div>
          ` : ''}
          <p class="muted-note mt-sm">All direct free GitHub shortcuts still work immediately:</p>
          <div class="quick-actions-grid">
            ${fallbackShortcuts.map(s => `<a class="btn btn-sm" href="${safeUrl(s.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(s.label)} ↗</a>`).join('')}
          </div>
          <div class="cli-box mt-sm">
            <code>git clone https://github.com/${escapeHtml(fullName)}.git</code>
            <button class="btn btn-sm" type="button" data-copy="git clone https://github.com/${escapeHtml(fullName)}.git">Copy</button>
          </div>
          <div id="ghRawFallbackReadme" class="mt-md"></div>
        </div>
      `;
      panel.querySelector('#ghTryRawBtn')?.addEventListener('click', () => loadRawReadmeFallback(fullName));
      bindCopyButtons(panel);
      loadRawReadmeFallback(fullName);
    }
  }

  async function loadRawReadmeFallback(fullName) {
    const target = document.getElementById('ghRawFallbackReadme');
    if (!target) return;
    target.innerHTML = `<p class="muted-note">Attempting raw.githubusercontent.com fallback…</p>`;
    for (const branch of ['main', 'master']) {
      for (const fname of ['README.md', 'readme.md']) {
        try {
          const res = await fetch(`https://raw.githubusercontent.com/${fullName}/${branch}/${fname}`);
          if (res.ok) {
            const md = await res.text();
            target.innerHTML = `<h4 class="field-label">Live README (${escapeHtml(branch)}/${escapeHtml(fname)})</h4><div class="readme-view">${renderMarkdownSafe(md)}</div>`;
            return;
          }
        } catch {}
      }
    }
    target.innerHTML = `<p class="muted-note">Could not load README automatically (network or branch name mismatch).</p>`;
  }

  function renderInspector(panel, repo, releases, contents, langs, contribs, readmeText, branch) {
    const totalBytes = Object.values(langs).reduce((a, b) => a + b, 0);
    const langEntries = Object.entries(langs).slice(0, 6);
    const shortcuts = getFreeShortcuts(repo.full_name, branch);
    const cloneCmd = `git clone https://github.com/${repo.full_name}.git`;

    panel.innerHTML = `
      <div class="surface-card">
        <div class="inspector-header">
          <div>
            <span class="section-eyebrow">${escapeHtml(repo.owner?.login || '')} · ${escapeHtml(repo.license?.spdx_id || 'Open Repo')}</span>
            <h3 style="font-family:var(--font-serif);font-size:30px;margin:0;line-height:1.15;">${escapeHtml(repo.full_name)}</h3>
            <p class="muted-note" style="margin:6px 0 0;max-width:65ch;">${escapeHtml(repo.description || 'No description.')}</p>
            ${repo.homepage ? `<p style="margin:6px 0 0;font-size:13px;"><a href="${safeUrl(repo.homepage)}" target="_blank" rel="noopener noreferrer">${escapeHtml(repo.homepage)} ↗</a></p>` : ''}
          </div>
          <a class="btn btn-primary btn-sm" href="${safeUrl(repo.html_url)}" target="_blank" rel="noopener noreferrer">Open on GitHub ↗</a>
        </div>

        ${repo.archived ? `<div class="note-box is-con mb-sm" role="alert"><strong>Archived Repository:</strong> This GitHub repository is marked archived (read-only) by its maintainers. Evaluate active forks before adopting.</div>` : ''}
        <div class="inspector-stats">
          <div class="stat-tile"><span>Stars</span><strong>${formatNumber(repo.stargazers_count)}</strong></div>
          <div class="stat-tile"><span>Forks</span><strong>${formatNumber(repo.forks_count)}</strong></div>
          <div class="stat-tile"><span>Open Issues</span><strong>${formatNumber(repo.open_issues_count)}</strong></div>
          <div class="stat-tile"><span>Last Push</span><strong>${escapeHtml(timeAgo(repo.pushed_at))}</strong></div>
          <div class="stat-tile"><span>Size</span><strong>${formatBytes((repo.size || 0) * 1024)}</strong></div>
        </div>
        <p class="muted-note" style="margin:6px 0 10px;font-size:12px;">Independent signals only — stars and recent pushes do <em>not</em> certify security, code quality, or active triage.</p>

        ${langEntries.length ? `
          <div class="lang-bar">
            ${langEntries.map(([name, val]) => `<div title="${escapeHtml(name)}: ${((val / totalBytes) * 100).toFixed(1)}%" style="width:${(val / totalBytes) * 100}%;background:${LANG_COLORS[name] || 'var(--accent)'}"></div>`).join('')}
          </div>
          <div class="lang-legend">
            ${langEntries.map(([name, val]) => `<span><strong style="color:${LANG_COLORS[name] || 'var(--accent)'}">●</strong> ${escapeHtml(name)} ${((val / totalBytes) * 100).toFixed(1)}%</span>`).join('')}
          </div>
        ` : ''}

        <div class="cli-box mt-md">
          <code>${escapeHtml(cloneCmd)}</code>
          <button class="btn btn-sm" type="button" data-copy="${escapeHtml(cloneCmd)}">Copy clone</button>
        </div>

        <div class="quick-actions-grid">
          ${shortcuts.map(s => `<a class="btn btn-sm" href="${safeUrl(s.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(s.label)} ↗</a>`).join('')}
        </div>

        ${releases.length ? `
          <div class="mt-md">
            <h4 class="field-label">Latest Free Releases & Direct Downloads</h4>
            <div class="flex-row" style="align-items:stretch;">
              ${releases.slice(0, 3).map(rel => `
                <div style="flex:1 1 240px;border:1px solid var(--border);border-radius:var(--radius-xs);padding:12px;background:var(--bg-elevated);">
                  <div style="display:flex;justify-content:space-between;gap:8px;align-items:center;">
                    <strong style="font-family:var(--font-mono);font-size:13px;">${escapeHtml(rel.tag_name)}</strong>
                    <span class="muted-note">${escapeHtml(timeAgo(rel.published_at))}</span>
                  </div>
                  <div style="margin-top:8px;display:flex;flex-direction:column;gap:4px;">
                    ${(rel.assets || []).slice(0, 5).map(a => `
                      <a href="${safeUrl(a.browser_download_url)}" target="_blank" rel="noopener noreferrer" style="font-family:var(--font-mono);font-size:11.5px;display:flex;justify-content:space-between;gap:6px;">
                        <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">↓ ${escapeHtml(a.name)}</span>
                        <span class="muted-note">${formatBytes(a.size)}</span>
                      </a>
                    `).join('') || `<a href="${safeUrl(rel.html_url)}" target="_blank" rel="noopener noreferrer" style="font-size:12px;">View release notes ↗</a>`}
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <div class="repo-browser-layout">
          <div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
              <h4 class="field-label" style="margin:0;">Repository Files <span id="ghFilePathLabel" class="muted-note">/</span></h4>
              <button class="btn btn-sm btn-ghost hidden" type="button" id="ghDirUpBtn">← Up</button>
            </div>
            <ul class="file-list" id="ghFileList"></ul>
          </div>
          <div>
            <h4 class="field-label">README Preview</h4>
            <div class="readme-view">${readmeText ? renderMarkdownSafe(readmeText) : '<p class="muted-note">No README found.</p>'}</div>
          </div>
        </div>

        ${contribs.length ? `
          <div class="mt-md">
            <h4 class="field-label">Top Contributors</h4>
            <div class="flex-row">
              ${contribs.map(c => `<a class="chip" href="${safeUrl(c.html_url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(c.login)} · ${c.contributions}</a>`).join('')}
            </div>
          </div>
        ` : ''}
      </div>
    `;

    renderFileList(Array.isArray(contents) ? contents : []);
    bindCopyButtons(panel);

    panel.querySelector('#ghDirUpBtn')?.addEventListener('click', () => {
      const parts = state.currentPath.split('/').filter(Boolean);
      parts.pop();
      browsePath(parts.join('/'));
    });
  }

  function renderFileList(items) {
    const ul = document.getElementById('ghFileList');
    const lbl = document.getElementById('ghFilePathLabel');
    const upBtn = document.getElementById('ghDirUpBtn');
    if (!ul) return;
    if (lbl) lbl.textContent = '/' + state.currentPath;
    if (upBtn) upBtn.classList.toggle('hidden', !state.currentPath);

    const sorted = [...items].sort((a, b) => (a.type === 'dir' ? -1 : 1) - (b.type === 'dir' ? -1 : 1) || a.name.localeCompare(b.name));
    ul.innerHTML = sorted.slice(0, 40).map(item => `
      <li>
        ${item.type === 'dir'
          ? `<button type="button" data-browse-path="${escapeHtml(item.path)}">📁 ${escapeHtml(item.name)}/</button>`
          : `<a href="${safeUrl(item.html_url)}" target="_blank" rel="noopener noreferrer">📄 ${escapeHtml(item.name)}</a>`
        }
        <span class="muted-note">${item.type === 'file' ? formatBytes(item.size) : ''}</span>
      </li>
    `).join('') || `<li class="muted-note">Empty or unavailable directory.</li>`;

    ul.querySelectorAll('[data-browse-path]').forEach(btn => {
      btn.addEventListener('click', () => browsePath(btn.dataset.browsePath));
    });
  }

  async function browsePath(path) {
    if (!state.currentRepo) return;
    try {
      const { data } = await apiFetch(`/repos/${state.currentRepo.full_name}/contents/${path}`);
      state.currentPath = path;
      renderFileList(Array.isArray(data) ? data : []);
    } catch (err) {
      window.UTKARSH_TOAST?.(err.message);
    }
  }

  async function loadAwesomeList(listId) {
    const list = window.UTKARSH_AWESOME_LISTS.find(l => l.id === listId) || window.UTKARSH_AWESOME_LISTS[0];
    if (!list) return;
    document.querySelectorAll('.awesome-source-btn').forEach(b => {
      b.classList.toggle('is-active', b.dataset.awesomeId === list.id);
    });
    const out = document.getElementById('ghAwesomeContent');
    if (!out) return;
    out.innerHTML = `<div class="empty-state"><h3>Fetching ${escapeHtml(list.name)}…</h3><p>Direct stream from <code>raw.githubusercontent.com/${escapeHtml(list.repo)}</code></p></div>`;

    const rawUrl = `https://raw.githubusercontent.com/${list.repo}/${list.branch}/${list.path}`;
    try {
      const cacheKey = 'raw_v2_' + list.id;
      let md = getCached(cacheKey);
      let fromCache = !!md;
      if (!md) {
        const res = await fetch(rawUrl);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        md = await res.text();
        setCached(cacheKey, md);
      }
      const links = extractMarkdownLinks(md);
      out.innerHTML = `
        <div class="surface-card">
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px;">
            <div>
              <h3 style="font-family:var(--font-serif);font-size:24px;margin:0;">${escapeHtml(list.name)}</h3>
              <span class="muted-note">${links.length} extracted free links · ${fromCache ? 'cached' : 'live'} from GitHub</span>
            </div>
            <a class="btn btn-sm" href="https://github.com/${escapeHtml(list.repo)}" target="_blank" rel="noopener noreferrer">Open Repo ↗</a>
          </div>
          <input type="search" id="awesomeFilterInput" class="text-input" placeholder="Filter links inside ${escapeHtml(list.name)}…" />
          <div class="parsed-links-list" id="awesomeParsedGrid"></div>
        </div>
      `;
      const grid = out.querySelector('#awesomeParsedGrid');
      const draw = (q = '') => {
        const needle = q.trim().toLowerCase();
        const filtered = needle
          ? links.filter(l => l.title.toLowerCase().includes(needle) || l.desc.toLowerCase().includes(needle) || l.url.toLowerCase().includes(needle))
          : links;
        grid.innerHTML = filtered.slice(0, 120).map((l, idx) => `
          <div class="parsed-link-item">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
              <a href="${safeUrl(l.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(l.title)} ↗</a>
              <button class="btn btn-sm btn-ghost" type="button" data-preview-awesome="${idx}" style="padding:2px 7px;font-size:11px;flex-shrink:0;">Preview</button>
            </div>
            ${l.desc ? `<p>${escapeHtml(l.desc)}</p>` : `<p class="muted-note">${escapeHtml(l.url.replace(/^https?:\/\//, '').slice(0, 56))}</p>`}
          </div>
        `).join('') || `<p class="muted-note">No links match "${escapeHtml(q)}".</p>`;
        grid.querySelectorAll('[data-preview-awesome]').forEach(btn => {
          btn.addEventListener('click', () => {
            const item = filtered[Number(btn.dataset.previewAwesome)];
            if (item) {
              window.UTKARSH_SETTINGS?.openQuickPreview?.({
                kind: 'resource',
                badge: list.name,
                title: item.title,
                subtitle: `Curated in ${list.repo}`,
                description: item.desc || 'Community-curated open-source link from GitHub Awesome List.',
                url: item.url,
                note: 'Not individually HTTP-probed (loaded dynamically from GitHub raw Markdown).'
              });
            }
          });
        });
      };
      draw();
      out.querySelector('#awesomeFilterInput')?.addEventListener('input', (e) => draw(e.target.value));
    } catch (err) {
      out.innerHTML = `<div class="empty-state"><h3>Could not fetch raw file</h3><p>${escapeHtml(err.message)}</p><a class="btn btn-sm mt-sm" href="https://github.com/${escapeHtml(list.repo)}" target="_blank" rel="noopener noreferrer">Open directly on GitHub ↗</a></div>`;
    }
  }

  function bindCopyButtons(root) {
    root.querySelectorAll('[data-copy]').forEach(btn => {
      btn.addEventListener('click', () => {
        navigator.clipboard?.writeText(btn.dataset.copy).then(() => {
          window.UTKARSH_TOAST?.('Copied to clipboard');
        }).catch(() => window.UTKARSH_TOAST?.('Copy failed — select manually'));
      });
    });
  }

  function initGitHubHub() {
    renderRateBadge();

    document.getElementById('ghSearchBtn')?.addEventListener('click', runSearch);
    document.getElementById('ghRadarBtn')?.addEventListener('click', runHiddenGemRadar);
    document.getElementById('ghSearchQuery')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') runSearch();
    });

    document.getElementById('ghInspectBtn')?.addEventListener('click', () => inspectRepo());
    document.getElementById('ghInspectInput')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') inspectRepo();
    });

    document.querySelectorAll('[data-quick-inspect]').forEach(b => {
      b.addEventListener('click', () => inspectRepo(b.dataset.quickInspect));
    });

    // Awesome list buttons
    const listWrap = document.getElementById('awesomeSourceList');
    if (listWrap) {
      listWrap.innerHTML = window.UTKARSH_AWESOME_LISTS.map(l => `
        <button class="awesome-source-btn" type="button" data-awesome-id="${escapeHtml(l.id)}">
          <strong>${escapeHtml(l.name)}</strong>
          <span>${escapeHtml(l.repo)}</span>
        </button>
      `).join('');
      listWrap.querySelectorAll('.awesome-source-btn').forEach(btn => {
        btn.addEventListener('click', () => loadAwesomeList(btn.dataset.awesomeId));
      });
    }

    // Optional token dialog
    const tokBtn = document.getElementById('ghTokenToggleBtn');
    const tokBar = document.getElementById('ghTokenBar');
    const tokInput = document.getElementById('ghTokenInput');
    if (tokInput) tokInput.value = getToken();
    tokBtn?.addEventListener('click', () => tokBar?.classList.toggle('hidden'));
    document.getElementById('ghTokenSaveBtn')?.addEventListener('click', () => {
      setToken(tokInput?.value || '');
      state.rateRemaining = null;
      renderRateBadge();
      tokBar?.classList.add('hidden');
      window.UTKARSH_TOAST?.(getToken() ? 'GitHub token saved locally in your browser' : 'GitHub token cleared');
    });
  }

  window.UTKARSH_GITHUB = {
    init: initGitHubHub,
    inspectRepo,
    loadAwesomeList,
    renderMarkdownSafe,
    escapeHtml,
    formatNumber
  };
})();
