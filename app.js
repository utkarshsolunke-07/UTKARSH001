/* ==========================================================================
   UTKARSH v2 — Main Application Controller
   Icons, Rich Tool Dossiers, AI Advisor routing, Live Health & Hourly Status,
   Multi-axis filtering, Tool Compare, Ctrl+K Search, Savings & Stack Exports.
   ========================================================================== */

(function () {
  const SAVE_KEY = 'utkarsh_saved_stack';
  const COLLECTIONS_KEY = 'utkarsh_collections_v2';
  const THEME_KEY = 'utkarsh_theme';
  const CURRENCY_KEY = 'utkarsh_currency';
  const INR_RATE = 84;

  function loadJson(key, fallback) {
    try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; } catch { return fallback; }
  }
  function saveSet(key, set) {
    try { localStorage.setItem(key, JSON.stringify([...set])); } catch {}
  }

  function loadCollections() {
    const legacy = loadJson(SAVE_KEY, ['localsend', 'stirling-pdf', 'ventoy', 'devtoys']);
    const savedCol = loadJson(COLLECTIONS_KEY, null);
    if (savedCol && savedCol.lists && typeof savedCol.lists === 'object') {
      const active = savedCol.lists[savedCol.active] ? savedCol.active : Object.keys(savedCol.lists)[0] || 'Default Stack';
      if (!savedCol.lists[active]) savedCol.lists[active] = legacy;
      return { active, lists: savedCol.lists };
    }
    return { active: 'Default Stack', lists: { 'Default Stack': legacy } };
  }

  const PRESET_COLLECTIONS = {
    'Windows Essentials': ['localsend', 'stirling-pdf', 'ventoy', '7zip', 'sharex', 'syncthing'],
    'Developer Toolkit': ['bruno', 'zed', 'vscodium', 'lazygit', 'devtoys', 'hoppscotch'],
    'Privacy-First Setup': ['bitwarden', 'keepassxc', 'cryptomator', 'syncthing', 'veracrypt'],
    'Student Productivity': ['stirling-pdf', 'obsidian', 'zotero', 'anki', 'typst', 'libreoffice'],
    'Offline AI Workstation': ['ollama', 'gpt4all', 'whisper', 'upscayl'],
    'Android Open-Source Essentials': ['obtainium', 'aegis', 'newpipe', 'localsend', 'antennapod']
  };

  const initialCols = loadCollections();
  const state = {
    view: 'discover',
    tier: 'all',
    category: 'all',
    platform: 'all',
    licenseFilter: 'all',
    footprintFilter: 'all',
    offlineOnly: false,
    verifiedOnly: false,
    sort: 'gem',
    query: '',
    collections: initialCols,
    saved: new Set(initialCols.lists[initialCols.active] || []),
    compare: [],
    compareDiffOnly: false,
    selectedAlts: new Set(['adobe-ps', 'acrobat', 'm365', 'notion', '1password', 'teamviewer']),
    currency: localStorage.getItem(CURRENCY_KEY) || 'INR',
    webGroup: 'all'
  };

  function persistActiveCollection() {
    state.collections.lists[state.collections.active] = [...state.saved];
    try { localStorage.setItem(COLLECTIONS_KEY, JSON.stringify(state.collections)); } catch {}
    saveSet(SAVE_KEY, state.saved);
  }

  const esc = (s) => String(s ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const safeUrl = (u) => /^https?:\/\//i.test(String(u || '').trim()) ? String(u).trim() : '#';
  const I = () => window.UTKARSH_ICONS;

  function formatStars(n) {
    if (!n) return 'Web Tool';
    if (n >= 1000) return `★ ${(n / 1000).toFixed(n >= 100000 ? 0 : 1).replace(/\.0$/, '')}k`;
    return `★ ${n}`;
  }

  function formatMoney(usd) {
    if (state.currency === 'INR') {
      const inr = Math.round((usd * INR_RATE) / 100) * 100;
      return '₹' + inr.toLocaleString('en-IN');
    }
    return '$' + usd.toLocaleString('en-US');
  }

  function toast(msg) {
    const wrap = document.getElementById('toastContainer');
    if (!wrap) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    wrap.appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; setTimeout(() => el.remove(), 220); }, 2600);
  }
  window.UTKARSH_TOAST = toast;

  function copyText(text, msg = 'Copied to clipboard') {
    if (!text) return;
    navigator.clipboard?.writeText(text).then(() => toast(msg)).catch(() => toast('Select and copy manually'));
  }

  function tierBadge(tool) {
    if (tool.tier === 'gem') return `<span class="badge badge-gem">${I().svg('gem', 11)} Hidden Gem</span>`;
    if (tool.tier === 'classic') return `<span class="badge badge-classic">${I().svg('star', 11)} Classic</span>`;
    return `<span class="badge badge-web">${I().svg('web-utilities', 11)} Web / List</span>`;
  }

  function getContentType(tool) {
    if (!tool) return 'software';
    if (tool.category === 'learning-lists') return 'curated-list';
    if (tool.category === 'android-foss') return 'android-foss';
    if (tool.tier === 'web' && !tool.offline) return 'web-service';
    return 'software';
  }

  function getLicenseFamily(license) {
    const lic = String(license || '');
    if (/freeware|proprietary/i.test(lic)) return 'freeware';
    if (/source.?available|bsl|sspl/i.test(lic)) return 'source-available';
    if (/unknown/i.test(lic) || !lic.trim()) return 'unknown';
    if (/(agpl|gpl|lgpl|mpl|copyleft|eupl)/i.test(lic)) return 'copyleft';
    if (/(mit|apache|bsd|isc|zlib|unlicense|cc0|public domain|boost|psf)/i.test(lic)) return 'permissive';
    return 'oss';
  }

  function getPrivacyEvidence(tool) {
    const fam = getLicenseFamily(tool.license);
    const cType = getContentType(tool);
    const famLabel = fam === 'permissive' ? 'Permissive OSI License (commercial & modification friendly)'
      : fam === 'copyleft' ? 'Copyleft OSI License (derivatives must stay open-source)'
      : fam === 'freeware' ? 'Proprietary Freeware (gratis, source closed)'
      : fam === 'source-available' ? 'Source-Available (not OSI-approved open source)'
      : fam === 'unknown' ? 'Unknown — verify upstream license file'
      : 'Open Source / Public Resource';
    const telemetry = tool.offline
      ? 'Runs locally offline; no cloud account required for core use.'
      : (tool.privacy && /zero|local|no-account|open/i.test(tool.privacy)
        ? 'No tracking or mandatory account; uses network only for requested web/sync features.'
        : 'Requires internet connectivity; review site privacy notice for hosted features.');
    return { fam, famLabel, telemetry, cType };
  }

  function licenseBadge(tool) {
    const isFreeware = /freeware/i.test(tool.license);
    return `<span class="badge ${isFreeware ? 'badge-freeware' : 'badge-license'}">${esc(tool.license)}</span>`;
  }

  /* ── Theme Toggle (Dark-Only: UTKARSH Dark ↔ High-Contrast Dark) ─────────── */
  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY) === 'contrast' ? 'contrast' : 'dark';
    document.documentElement.setAttribute('data-theme', 'dark');
    if (!window.UTKARSH_SETTINGS) {
      document.documentElement.setAttribute('data-contrast', saved === 'contrast' ? 'high' : 'normal');
    }
    updateThemeIcon(document.documentElement.getAttribute('data-contrast') === 'high' ? 'contrast' : 'dark');
    document.getElementById('themeToggle')?.addEventListener('click', () => {
      if (window.UTKARSH_SETTINGS?.toggleTheme) {
        window.UTKARSH_SETTINGS.toggleTheme();
        return;
      }
      const isHigh = document.documentElement.getAttribute('data-contrast') === 'high';
      const next = isHigh ? 'dark' : 'contrast';
      document.documentElement.setAttribute('data-contrast', next === 'contrast' ? 'high' : 'normal');
      localStorage.setItem(THEME_KEY, next);
      updateThemeIcon(next);
    });
  }

  function updateThemeIcon(mode) {
    const btn = document.getElementById('themeToggle');
    if (!btn) return;
    const isHigh = mode === 'contrast';
    btn.title = isHigh ? 'Switch to UTKARSH Dark mode' : 'Switch to High-Contrast Dark mode';
    btn.setAttribute('aria-label', btn.title);
    btn.innerHTML = isHigh
      ? '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 3v18" fill="currentColor"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/></svg>'
      : '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 0 0 18z" fill="currentColor"/></svg>';
  }
  window.UTKARSH_SYNC_THEME_ICON = updateThemeIcon;

  /* ── Navigation & Hash Routing ───────────────────────────────────────────── */
  function switchView(view, updateHash = true) {
    const valid = ['discover', 'ai', 'gems', 'github', 'lab', 'alternatives', 'web', 'status', 'stack', 'about', 'settings'];
    if (!valid.includes(view)) view = 'discover';
    state.view = view;
    document.querySelectorAll('.view-section').forEach(sec => sec.classList.toggle('is-active', sec.id === `view-${view}`));
    document.querySelectorAll('[data-nav]').forEach(btn => btn.classList.toggle('is-active', btn.dataset.nav === view));
    const targetHash = view === 'discover' ? '#discover' : `#${view}`;
    if (updateHash && location.hash !== targetHash) history.pushState(null, '', targetHash);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (view === 'gems') renderGemsView();
    if (view === 'stack') renderStackView();
    if (view === 'alternatives') renderAlternatives();
    if (view === 'web') renderWebUniverse();
    if (view === 'status') window.UTKARSH_MONITOR?.renderStatusView();
    if (view === 'about') window.UTKARSH_SETTINGS?.renderAboutView?.();
    if (view === 'settings') window.UTKARSH_SETTINGS?.renderSettingsView?.();
    if (view === 'ai') {
      window.UTKARSH_MONITOR?.renderChatLog?.();
      if (!document.getElementById('aiResults')?.children.length) {
        window.UTKARSH_MONITOR?.runAiAdvisor('');
      }
    }
  }
  window.UTKARSH_SWITCH_VIEW = switchView;

  function openGhTab(tabName) {
    switchView('github');
    document.querySelectorAll('[data-gh-tab]').forEach(b => b.classList.toggle('is-active', b.dataset.ghTab === tabName));
    document.querySelectorAll('.gh-panel').forEach(p => p.classList.toggle('is-active', p.id === `gh-panel-${tabName}`));
    if (tabName === 'awesome' && !document.getElementById('awesomeParsedGrid')) {
      window.UTKARSH_GITHUB.loadAwesomeList('sindresorhus');
    }
  }
  window.UTKARSH_OPEN_GH_TAB = openGhTab;

  /* ── Filtering & Rich Icon Cards ─────────────────────────────────────────── */
  function getFilteredTools(baseList, opts = {}) {
    const q = (opts.query ?? state.query).trim().toLowerCase();
    const tier = opts.tier ?? state.tier;
    const cat = opts.category ?? state.category;
    const plat = opts.platform ?? state.platform;
    const lic = opts.licenseFilter ?? state.licenseFilter;
    const fp = opts.footprintFilter ?? state.footprintFilter;
    const offlineOnly = opts.offlineOnly ?? state.offlineOnly;
    const verifiedOnly = opts.verifiedOnly ?? state.verifiedOnly;
    const sort = opts.sort ?? state.sort;
    const fuzzy = window.UTKARSH_REASONER?.fuzzyMatchText;

    const list = baseList.filter(t => {
      if (tier !== 'all' && t.tier !== tier) return false;
      if (cat !== 'all' && t.category !== cat) return false;
      if (plat !== 'all' && !t.platforms.some(p => p.toLowerCase().includes(plat.toLowerCase()))) return false;
      if (lic !== 'all') {
        const fam = getLicenseFamily(t.license);
        const cType = getContentType(t);
        if (lic === 'oss' && (fam === 'freeware' || fam === 'source-available' || fam === 'unknown' || cType === 'curated-list' || cType === 'web-service')) return false;
        if ((lic === 'permissive' || lic === 'copyleft') && fam !== lic) return false;
      }
      if (fp !== 'all') {
        const fText = String(t.footprint || '').toLowerCase();
        if (fp === 'light' && !/tiny|ultra|light|fast|low|small|portable|web/.test(fText)) return false;
        if (fp === 'medium' && !/medium|moderate|standard|desktop/.test(fText)) return false;
        if (fp === 'heavy' && !/heavy|gpu|large|docker|server|1\.\d\s*gb/.test(fText)) return false;
      }
      if (offlineOnly && !t.offline) return false;
      if (verifiedOnly) {
        const h = window.UTKARSH_MONITOR?.getHealth?.(t.id);
        if (!h || (h.state !== 'online' && h.verificationStatus !== 'verified')) return false;
      }
      if (q) {
        const idx = getSearchIndex(baseList);
        const hay = idx.get(t.id) || '';
        if (!hay.includes(q)) {
          const tokens = q.split(/\s+/).filter(w => w.length >= 4);
          if (!fuzzy || !tokens.length || !tokens.some(tk => fuzzy([t.name, ...(t.tags || []), ...(t.replaces || [])].join(' '), tk))) {
            return false;
          }
        }
      }
      return true;
    });

    list.sort((a, b) => {
      if (sort === 'stars') return (b.stars || 0) - (a.stars || 0);
      if (sort === 'name') return a.name.localeCompare(b.name);
      if (sort === 'saved') return (state.saved.has(b.id) ? 1 : 0) - (state.saved.has(a.id) ? 1 : 0);
      const order = { gem: 0, classic: 1, web: 2 };
      if (order[a.tier] !== order[b.tier]) return order[a.tier] - order[b.tier];
      return (b.stars || 0) - (a.stars || 0);
    });
    return list;
  }

  function resetAllFilters() {
    state.tier = 'all';
    state.category = 'all';
    state.platform = 'all';
    state.licenseFilter = 'all';
    state.footprintFilter = 'all';
    state.offlineOnly = false;
    state.verifiedOnly = false;
    state.query = '';
    syncFilterInputs();
    renderDiscoverGrid();
  }

  function cardHtml(t, idx = 0) {
    const isSaved = state.saved.has(t.id);
    const isCompared = state.compare.includes(t.id);
    const health = window.UTKARSH_MONITOR?.healthBadgeHtml(t.id) || '';
    const rel = window.UTKARSH_MONITOR?.getLatestRelease(t.repo);
    const stage = I().toolVisualStage ? I().toolVisualStage(t) : (I().cardSketch ? I().cardSketch(t.category, Boolean(t.isNew)) : '');
    const delayMs = Math.min(idx * 28, 420);
    return `
      <article class="tool-card ${t.isNew ? 'is-new-v6' : ''}" data-cat="${esc(t.category)}" style="--anim-delay:${delayMs}ms;">
        ${stage}
        <div class="tool-card-head">
          <div class="tool-head-left">
            ${I().toolAvatar(t, 64)}
            <div class="tool-title-wrap">
              <h3 class="tool-name" data-open-tool="${esc(t.id)}" tabindex="0" role="button">${esc(t.name)}</h3>
              <div class="tool-repo">${esc(t.repo || new URL(t.url).hostname)}</div>
            </div>
          </div>
          <div class="tool-card-actions">
            <button class="mini-action ${isCompared ? 'is-compared' : ''}" type="button" data-compare-toggle="${esc(t.id)}" title="Compare tool (up to 5)" aria-label="Compare ${esc(t.name)}">${I().svg('compare', 14)}</button>
            <button class="mini-action ${isSaved ? 'is-saved' : ''}" type="button" data-save-toggle="${esc(t.id)}" title="${isSaved ? 'Remove from My Stack' : 'Save to My Stack'}" aria-label="Save ${esc(t.name)}">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="${isSaved ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
            </button>
          </div>
        </div>
        <div class="tool-meta-row">
          ${tierBadge(t)}
          ${licenseBadge(t)}
          ${health}
        </div>
        <p class="tool-tagline">${esc(t.tagline)}</p>
        <div class="tool-quick-chips">
          ${t.offline ? '<span class="qchip is-offline">Offline Ready</span>' : '<span class="qchip">Online / Cloud</span>'}
          ${t.footprint ? `<span class="qchip">${esc(t.footprint)}</span>` : ''}
          ${(t.platforms || []).slice(0, 3).map(p => `<span class="qchip">${esc(p)}</span>`).join('')}
        </div>
        ${t.replaces?.length ? `<div class="tool-replaces"><strong>Replaces:</strong> ${esc(t.replaces.slice(0, 3).join(', '))}</div>` : ''}
        <div class="tool-card-foot">
          <span class="tool-stars" title="Stars snapshot${rel ? ` · Latest release: ${esc(rel.version)}` : ''}">${formatStars(t.stars)}${rel?.version && rel.version.length < 18 ? ` · <span class="rel-tag">${esc(rel.version)}</span>` : ''}</span>
          <div class="tool-foot-links">
            <button class="btn btn-sm btn-ghost" type="button" data-preview-tool="${esc(t.id)}" title="Instant preview">Preview</button>
            <button class="btn btn-sm" type="button" data-open-tool="${esc(t.id)}">Details</button>
            <a class="btn btn-sm btn-ghost" href="${safeUrl(t.url)}" target="_blank" rel="noopener noreferrer" title="Open official site">↗</a>
          </div>
        </div>
      </article>
    `;
  }

  function bindCardEvents(root) {
    root.querySelectorAll('[data-open-tool]').forEach(el => {
      el.addEventListener('click', () => openDrawer(el.dataset.openTool));
      el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openDrawer(el.dataset.openTool); } });
    });
    root.querySelectorAll('[data-preview-tool]').forEach(btn => btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const t = window.UTKARSH_TOOLS.find(x => x.id === btn.dataset.previewTool);
      if (t) window.UTKARSH_SETTINGS?.openQuickPreview?.({ kind: 'tool', tool: t });
    }));
    root.querySelectorAll('[data-save-toggle]').forEach(btn => btn.addEventListener('click', (e) => { e.stopPropagation(); toggleSave(btn.dataset.saveToggle); }));
    root.querySelectorAll('[data-compare-toggle]').forEach(btn => btn.addEventListener('click', (e) => { e.stopPropagation(); toggleCompare(btn.dataset.compareToggle); }));
  }

  let searchIndexCache = null;
  function getSearchIndex(baseList) {
    if (searchIndexCache && searchIndexCache.len === baseList.length) return searchIndexCache.map;
    const map = new Map();
    for (const t of baseList) {
      map.set(t.id, [t.name, t.repo, t.tagline, t.whyGem, t.license, t.category, t.bestFor, ...(t.capabilities || []), ...(t.replaces || []), ...(t.tags || []), ...(t.platforms || [])].join(' ').toLowerCase());
    }
    searchIndexCache = { len: baseList.length, map };
    return map;
  }
  const PAGE_SIZE = 48;
  let currentPageLimit = PAGE_SIZE;

  function renderDiscoverGrid() {
    const grid = document.getElementById('discoverGrid');
    const meta = document.getElementById('discoverMeta');
    if (!grid) return;
    const filtered = getFilteredTools(window.UTKARSH_TOOLS);
    const shown = filtered.slice(0, currentPageLimit);
    if (meta) meta.textContent = `Showing ${shown.length} of ${filtered.length} matching (${window.UTKARSH_TOOLS.length} total catalog entries)`;
    if (!filtered.length) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><h3>No exact filters match</h3><p>Try asking our <strong>AI Advisor</strong> for reasoned suggestions, or reset filters.</p><div class="flex-row" style="justify-content:center;margin-top:10px;"><button class="btn btn-primary btn-sm" id="emptyAskAi">Ask AI Reasoner</button><button class="btn btn-sm" id="resetFiltersBtn">Reset Filters</button></div></div>`;
      grid.querySelector('#emptyAskAi')?.addEventListener('click', () => { const q = state.query; switchView('ai'); window.UTKARSH_MONITOR?.runAiAdvisor(q); });
      grid.querySelector('#resetFiltersBtn')?.addEventListener('click', resetAllFilters);
      return;
    }
    const moreBtn = filtered.length > currentPageLimit
      ? `<div style="grid-column:1/-1;text-align:center;margin-top:12px;"><button class="btn btn-sm" type="button" id="discoverLoadMoreBtn">Show More (${filtered.length - currentPageLimit} remaining)</button></div>`
      : '';
    grid.innerHTML = shown.map((t, i) => cardHtml(t, i)).join('') + moreBtn;
    bindCardEvents(grid);
    grid.querySelector('#discoverLoadMoreBtn')?.addEventListener('click', () => {
      currentPageLimit += PAGE_SIZE;
      renderDiscoverGrid();
    });
  }

  function renderGemsView() {
    const grid = document.getElementById('gemsGrid');
    if (!grid) return;
    grid.innerHTML = window.UTKARSH_TOOLS.filter(t => t.tier === 'gem').map((t, i) => cardHtml(t, i)).join('');
    bindCardEvents(grid);
  }

  function renderStackIntelligence(list) {
    const box = document.getElementById('stackIntelligenceBox');
    if (!box) return;
    if (!list.length) { box.innerHTML = ''; return; }
    const catCounts = {};
    list.forEach(t => { catCounts[t.category] = (catCounts[t.category] || 0) + 1; });
    const overlaps = Object.entries(catCounts).filter(([, c]) => c > 1).map(([cat, c]) => `${cat} (${c})`);
    const copyleft = list.filter(t => getLicenseFamily(t.license) === 'copyleft').map(t => t.name);
    const freeware = list.filter(t => getLicenseFamily(t.license) === 'freeware').map(t => t.name);
    const cloudOnly = list.filter(t => !t.offline).map(t => t.name);
    const cats = new Set(list.map(t => t.category));
    const missing = [
      !cats.has('privacy-security') ? 'Password / Privacy tool' : null,
      !cats.has('pdf-docs') ? 'PDF / Document suite' : null,
      !cats.has('file-transfer') ? 'File Transfer / Sync' : null,
      !cats.has('system-utils') ? 'Backup / System Utility' : null
    ].filter(Boolean);
    box.innerHTML = `
      <div class="surface-card mb-sm">
        <span class="section-eyebrow">My Stack Intelligence · Local Analysis (Not assumed installed)</span>
        <div class="benefits-grid">
          <div class="note-box is-pro"><strong>Overlapping Categories</strong><p>${overlaps.length ? esc(overlaps.join(', ')) : 'No category duplicates detected.'}</p></div>
          <div class="note-box is-pro"><strong>Suggested Gaps to Review</strong><p>${missing.length ? esc(missing.join(', ')) : 'Covers core privacy, PDF, transfer & system workflows.'}</p></div>
          <div class="note-box is-con"><strong>License Review Notes</strong><p>${copyleft.length ? `Copyleft (GPL/AGPL/MPL): ${esc(copyleft.slice(0, 4).join(', '))}. ` : ''}${freeware.length ? `Closed-source freeware: ${esc(freeware.join(', '))}. ` : ''}${!copyleft.length && !freeware.length ? 'All entries appear permissive or general OSS — verify upstream SPDX.' : ''}</p></div>
          <div class="note-box is-con"><strong>Internet / Cloud Dependencies</strong><p>${cloudOnly.length ? `${cloudOnly.length} item(s) need internet: ${esc(cloudOnly.slice(0, 4).join(', '))}` : 'All saved entries support offline/local use.'}</p></div>
        </div>
      </div>
    `;
  }

  function renderStackView() {
    const grid = document.getElementById('stackGrid');
    const countEl = document.getElementById('stackCountSummary');
    const tabsEl = document.getElementById('stackCollectionsTabs');
    const delBtn = document.getElementById('deleteCollectionBtn');
    if (!grid) return;

    const names = Object.keys(state.collections.lists);
    if (tabsEl) {
      tabsEl.innerHTML = names.map(name => {
        const cnt = (state.collections.lists[name] || []).length;
        const active = name === state.collections.active;
        return `<button class="chip ${active ? 'is-active' : ''}" type="button" data-col-name="${esc(name)}">${esc(name)} (${cnt})</button>`;
      }).join('');
      tabsEl.querySelectorAll('[data-col-name]').forEach(btn => {
        btn.addEventListener('click', () => {
          state.collections.active = btn.dataset.colName;
          state.saved = new Set(state.collections.lists[state.collections.active] || []);
          persistActiveCollection();
          updateStackCounters();
          renderStackView();
          renderDiscoverGrid();
        });
      });
    }
    if (delBtn) delBtn.style.display = names.length > 1 ? '' : 'none';

    const list = window.UTKARSH_TOOLS.filter(t => state.saved.has(t.id));
    if (countEl) countEl.textContent = `${list.length} tool${list.length === 1 ? '' : 's'} in "${state.collections.active}" (saved locally)`;
    renderStackIntelligence(list);
    if (!list.length) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><h3>Collection "${esc(state.collections.active)}" is empty</h3><p>Bookmark tools or ask AI Advisor to assemble a free software kit.</p><button class="btn btn-primary btn-sm mt-sm" data-nav="discover">Browse Atlas</button></div>`;
      grid.querySelector('[data-nav]')?.addEventListener('click', () => switchView('discover'));
      return;
    }
    grid.innerHTML = list.map((t, i) => cardHtml(t, i)).join('');
    bindCardEvents(grid);
  }

  function refreshAllCards() {
    renderDiscoverGrid();
    if (state.view === 'gems') renderGemsView();
    if (state.view === 'stack') renderStackView();
  }
  window.UTKARSH_REFRESH_CARDS = refreshAllCards;

  function updateStackCounters() {
    document.querySelectorAll('.stack-count-val').forEach(el => { el.textContent = state.saved.size; });
  }

  function addManyToStack(ids) {
    let added = 0;
    ids.forEach(id => { if (!state.saved.has(id)) { state.saved.add(id); added++; } });
    persistActiveCollection();
    updateStackCounters();
    refreshAllCards();
    toast(`Added ${added} tool${added === 1 ? '' : 's'} to "${state.collections.active}"`);
  }
  window.UTKARSH_ADD_MANY_STACK = addManyToStack;

  function toggleSave(id) {
    if (state.saved.has(id)) { state.saved.delete(id); toast(`Removed from "${state.collections.active}"`); }
    else { state.saved.add(id); toast(`Saved to "${state.collections.active}"`); }
    persistActiveCollection();
    updateStackCounters();
    refreshAllCards();
    const drawerSave = document.getElementById('drawerSaveBtn');
    if (drawerSave && drawerSave.dataset.toolId === id) {
      drawerSave.textContent = state.saved.has(id) ? '★ Saved in My Stack' : '☆ Save to My Stack';
    }
  }

  function toggleCompare(id) {
    const idx = state.compare.indexOf(id);
    if (idx !== -1) state.compare.splice(idx, 1);
    else {
      if (state.compare.length >= 5) { toast('Compare up to 5 tools at once'); return; }
      state.compare.push(id);
    }
    renderCompareTray();
    refreshAllCards();
  }

  function compareIds(ids) {
    state.compare = [...new Set(ids)].filter(id => window.UTKARSH_TOOLS.some(t => t.id === id)).slice(0, 5);
    renderCompareTray();
    refreshAllCards();
    if (state.compare.length) openCompareModal();
  }
  window.UTKARSH_COMPARE_IDS = compareIds;

  function renderCompareTray() {
    const tray = document.getElementById('compareTray');
    const pills = document.getElementById('comparePills');
    if (!tray || !pills) return;
    tray.classList.toggle('is-visible', state.compare.length > 0);
    pills.innerHTML = state.compare.map(id => {
      const t = window.UTKARSH_TOOLS.find(x => x.id === id);
      return `<span class="compare-pill">${esc(t?.name || id)} <button type="button" data-uncompare="${esc(id)}" aria-label="Remove">×</button></span>`;
    }).join('');
    pills.querySelectorAll('[data-uncompare]').forEach(b => b.onclick = () => toggleCompare(b.dataset.uncompare));
  }

  function openCompareModal() {
    const modal = document.getElementById('compareModal');
    const body = document.getElementById('compareTableBody');
    const recsEl = document.getElementById('compareRecsBar');
    const bd = document.getElementById('modalBackdrop');
    const tools = state.compare.map(id => window.UTKARSH_TOOLS.find(t => t.id === id)).filter(Boolean);
    if (!modal || !tools.length) return;

    if (recsEl) {
      const offlinePick = tools.find(t => t.offline);
      const lightPick = tools.find(t => /tiny|ultra|light|fast|low|small|portable/i.test(t.footprint || ''));
      const permPick = tools.find(t => getLicenseFamily(t.license) === 'permissive');
      const badges = [
        offlinePick ? `<span class="badge badge-classic">Offline-first: ${esc(offlinePick.name)}</span>` : '',
        lightPick ? `<span class="badge badge-gem">Lightest footprint: ${esc(lightPick.name)}</span>` : '',
        permPick ? `<span class="badge badge-license">Permissive license: ${esc(permPick.name)}</span>` : ''
      ].filter(Boolean);
      recsEl.innerHTML = `<div class="compare-recs-grid">${badges.join('')}<span class="muted-note" style="font-size:12px;">Use-case fit only — no universal winner declared.</span></div>`;
    }

    const rows = [
      ['Tier', t => t.tier === 'gem' ? 'Hidden Gem' : t.tier === 'classic' ? 'Famous Classic' : 'Free Web / List', t => t.tier],
      ['License', t => esc(t.license), t => t.license],
      ['License Family', t => esc(getPrivacyEvidence(t).famLabel), t => getLicenseFamily(t.license)],
      ['Privacy', t => esc(t.privacy || 'Unknown'), t => t.privacy || 'Unknown'],
      ['Account / Telemetry', t => esc(getPrivacyEvidence(t).telemetry), t => getPrivacyEvidence(t).telemetry],
      ['Offline Mode', t => t.offline ? 'Yes (100% local)' : 'Requires internet', t => String(!!t.offline)],
      ['Footprint', t => esc(t.footprint || 'Unknown'), t => t.footprint || 'Unknown'],
      ['Difficulty', t => esc(t.difficulty || 'Unknown'), t => t.difficulty || 'Unknown'],
      ['Platforms', t => esc(t.platforms.join(', ')), t => t.platforms.join(',')],
      ['Replaces', t => esc((t.replaces || []).join(', ') || '—'), t => (t.replaces || []).join(',')],
      ['Security Audit / CVEs', () => 'Unknown — verify upstream', () => 'unknown'],
      ['Verification Status', t => window.UTKARSH_MONITOR?.healthBadgeHtml(t.id) || 'Not checked', t => window.UTKARSH_MONITOR?.getHealth?.(t.id)?.verificationStatus || 'not-checked'],
      ['Best For', t => esc(t.bestFor || '—'), t => t.bestFor || '—'],
      ['Honest Caveat', t => esc(t.caveats || '—'), t => t.caveats || '—']
    ];
    body.innerHTML = `
      <table class="compare-table">
        <thead><tr><th>Feature</th>${tools.map(t => `<th>${I().toolAvatar(t, 28)} ${esc(t.name)}</th>`).join('')}</tr></thead>
        <tbody>${rows.map(([label, fn, rawFn]) => {
          const uniq = new Set(tools.map(rawFn)).size > 1;
          return `<tr class="${state.compareDiffOnly && uniq ? 'is-diff' : ''}"><td><strong>${label}</strong></td>${tools.map(t => `<td>${fn(t)}</td>`).join('')}</tr>`;
        }).join('')}</tbody>
      </table>
    `;
    modal.classList.add('is-open');
    bd.classList.add('is-open');
  }

  const securitySessionCache = new Map();

  async function loadDrawerSecurity(repo, boxEl) {
    if (!boxEl || !repo) return;
    const key = repo.toLowerCase();
    const renderReport = (rep) => {
      if (!boxEl.isConnected) return;
      const viewer = safeUrl(rep.scorecardViewer || `https://securityscorecards.dev/viewer/?uri=github.com/${encodeURIComponent(repo)}`);
      const osv = safeUrl(rep.osvUrl || `https://osv.dev/list?q=${encodeURIComponent(repo)}`);
      if (rep.available && typeof rep.score === 'number') {
        const tone = rep.score >= 7 ? 'is-online' : rep.score >= 4.5 ? 'is-warn' : 'is-offline';
        const checksHtml = (rep.checks || []).map(c =>
          `<span class="badge badge-license" title="${esc(c.reason || '')}">${esc(c.name)}: ${esc(c.score)}/10</span>`
        ).join('');
        boxEl.innerHTML = `
          <div class="evidence-box">
            <div class="evidence-box-row">
              <strong>OpenSSF Score</strong>
              <span><span class="health-pill ${tone}">${esc(rep.score)} / 10</span>${rep.date ? ` <span class="muted-note">(${esc(rep.date)})</span>` : ''}</span>
            </div>
            ${checksHtml ? `<div class="tool-meta-row" style="margin-top:8px;">${checksHtml}</div>` : ''}
            <div class="flex-row" style="margin-top:8px;">
              <a class="btn btn-sm" href="${viewer}" target="_blank" rel="noopener noreferrer">OpenSSF Scorecard ↗</a>
              <a class="btn btn-sm" href="${osv}" target="_blank" rel="noopener noreferrer">OSV.dev Advisories ↗</a>
            </div>
          </div>`;
      } else {
        boxEl.innerHTML = `
          <div class="evidence-box">
            <div class="evidence-box-row"><strong>OpenSSF Scorecard</strong><span>${esc(rep.note || 'Not yet indexed — inspect upstream advisories')}</span></div>
            <div class="flex-row" style="margin-top:8px;">
              <a class="btn btn-sm" href="${viewer}" target="_blank" rel="noopener noreferrer">Check Scorecard ↗</a>
              <a class="btn btn-sm" href="${osv}" target="_blank" rel="noopener noreferrer">OSV.dev Advisories ↗</a>
            </div>
          </div>`;
      }
    };

    if (securitySessionCache.has(key)) {
      renderReport(securitySessionCache.get(key));
      return;
    }

    let report = null;
    const isKnownStaticHost = /\.(github\.io|vercel\.app|netlify\.app|pages\.dev)$/i.test(location.hostname);
    const isHttp = location.protocol.startsWith('http') && !isKnownStaticHost;
    if (isHttp) {
      try {
        const res = await fetch(`/api/security?repo=${encodeURIComponent(repo)}`);
        if (res.ok) report = await res.json();
      } catch {}
    }
    if (!report) {
      try {
        const res = await fetch(`https://api.securityscorecards.dev/projects/github.com/${repo}`);
        if (res.ok) {
          const parsed = await res.json();
          const priority = ['Maintained', 'Vulnerabilities', 'Code-Review', 'Signed-Releases', 'Binary-Artifacts', 'Branch-Protection'];
          report = {
            repo,
            available: true,
            score: typeof parsed.score === 'number' ? Number(parsed.score.toFixed(1)) : null,
            date: parsed.date || null,
            checks: (parsed.checks || []).filter(c => priority.includes(c.name)).map(c => ({ name: c.name, score: c.score, reason: c.reason || '' }))
          };
        } else {
          report = { repo, available: false, note: res.status === 404 ? 'Repository not yet indexed by OpenSSF Scorecard' : `HTTP ${res.status}` };
        }
      } catch {
        report = { repo, available: false, note: 'Offline or blocked — open external links below when online' };
      }
    }
    securitySessionCache.set(key, report);
    renderReport(report);
  }

  /* ── Deep Rich Tool Detail Dossier Drawer ────────────────────────────────── */
  function openDrawer(id) {
    const t = window.UTKARSH_TOOLS.find(x => x.id === id);
    if (!t) return;
    const drawer = document.getElementById('toolDrawer');
    const bd = document.getElementById('drawerBackdrop');
    const body = document.getElementById('drawerBody');
    const health = window.UTKARSH_MONITOR?.healthBadgeHtml(t.id) || '';
    const rel = window.UTKARSH_MONITOR?.getLatestRelease(t.repo);
    const fh = window.UTKARSH_MONITOR?.getFlathubInfo(t.id);
    const ev = getPrivacyEvidence(t);

    document.getElementById('drawerBadgeRow').innerHTML = `${I().toolAvatar(t, 60)} <div><div class="tool-meta-row">${tierBadge(t)} ${licenseBadge(t)} ${health}</div></div>`;
    document.getElementById('drawerTitle').textContent = t.name;
    document.getElementById('drawerRepo').textContent = t.repo || t.url;

    const cliEntries = Object.entries(t.cli || {}).map(([mgr, cmd]) => {
      const fullCmd = mgr === 'winget' ? `winget install --id ${cmd} -e`
        : mgr === 'flatpak' ? `flatpak install flathub ${cmd}`
        : mgr === 'fdroid' ? `F-Droid Package ID: ${cmd}`
        : cmd;
      return `<div class="mb-sm"><div class="field-label">${esc(mgr.toUpperCase())}</div><div class="cli-box"><code>${esc(fullCmd)}</code><button class="btn btn-sm" data-copy-cli="${esc(fullCmd)}">Copy</button></div></div>`;
    }).join('');

    const relatedTools = (t.related || []).map(rid => window.UTKARSH_TOOLS.find(x => x.id === rid)).filter(Boolean);

    body.innerHTML = `
      <div class="drawer-section">
        <h4>Overview</h4>
        <p style="margin:0;color:var(--ink);font-size:15px;line-height:1.58;">${esc(t.tagline)}</p>
        ${fh?.summary ? `<p class="muted-note mt-sm"><strong>Flathub Verified:</strong> ${esc(fh.summary)}</p>` : ''}
      </div>

      <div class="spec-grid">
        <div class="spec-tile"><span>Privacy</span><strong>${esc(t.privacy || 'Open')}</strong></div>
        <div class="spec-tile"><span>Offline</span><strong>${t.offline ? 'Yes · Local' : 'Online / Hybrid'}</strong></div>
        <div class="spec-tile"><span>Difficulty</span><strong>${esc(t.difficulty || 'Beginner')}</strong></div>
        <div class="spec-tile"><span>Footprint</span><strong>${esc(t.footprint || 'Light')}</strong></div>
      </div>

      <div class="drawer-section">
        <h4>License &amp; Privacy Evidence</h4>
        <div class="evidence-box">
          <div class="evidence-box-row"><strong>License</strong><span>${esc(t.license)} — ${esc(ev.famLabel)}</span></div>
          <div class="evidence-box-row"><strong>Telemetry / Network</strong><span>${esc(ev.telemetry)}</span></div>
        </div>
      </div>

      ${t.repo ? `
        <div class="drawer-section">
          <h4>Supply-Chain Security (OpenSSF &amp; OSV)</h4>
          <div id="drawerSecurityBox"><div class="muted-note">Checking OpenSSF Scorecard…</div></div>
        </div>
      ` : ''}

      <div class="drawer-section" style="background:var(--gem-soft);padding:14px 16px;border-radius:var(--radius-sm);">
        <h4 style="color:var(--gem);margin-bottom:4px;">Why It's Essential / Underrated</h4>
        <p style="margin:0;font-size:13.5px;color:var(--ink);">${esc(t.whyGem)}</p>
      </div>

      <div class="flex-row">
        <a class="btn btn-primary btn-sm" href="${safeUrl(t.url)}" target="_blank" rel="noopener noreferrer">Official Website ↗</a>
        ${t.repo ? `<a class="btn btn-sm" href="https://github.com/${esc(t.repo)}" target="_blank" rel="noopener noreferrer">GitHub ↗</a>` : ''}
        <button class="btn btn-sm" id="drawerAskAiBtn">${I().svg('spark', 13)} Ask AI vs Alternatives</button>
        ${t.repo ? `<button class="btn btn-sm" id="drawerInspectGh">Inspect Live</button>` : ''}
        <button class="btn btn-sm" id="drawerSaveBtn" data-tool-id="${esc(t.id)}">${state.saved.has(t.id) ? '★ Saved in My Stack' : '☆ Save'}</button>
      </div>

      ${t.capabilities?.length ? `
        <div class="drawer-section">
          <h4>Key Capabilities</h4>
          <ul class="cap-list">${t.capabilities.map(c => `<li>${esc(c)}</li>`).join('')}</ul>
        </div>
      ` : ''}

      <div class="drawer-split-notes">
        <div class="note-box is-pro"><strong>Best For</strong><p>${esc(t.bestFor)}</p></div>
        <div class="note-box is-con"><strong>Honest Caveat</strong><p>${esc(t.caveats)}</p></div>
      </div>

      ${rel ? `
        <div class="drawer-section">
          <h4>Latest Verified Release (GitHub Atom)</h4>
          <a class="release-item" href="${safeUrl(rel.url)}" target="_blank" rel="noopener noreferrer">
            <strong>${esc(rel.version)}</strong>
            <span>${esc(new Date(rel.updated).toLocaleDateString())} · Open release notes ↗</span>
          </a>
        </div>
      ` : ''}

      <div class="drawer-section">
        <h4>Replaces Paid / Bloated Software</h4>
        <div class="tool-meta-row">${(t.replaces || []).map(r => `<span class="badge badge-freeware">${esc(r)}</span>`).join('') || '<span class="muted-note">Standalone open-source tool</span>'}</div>
      </div>

      <div class="drawer-section">
        <h4>Supported Platforms</h4>
        <div class="tool-meta-row">${t.platforms.map(p => `<span class="badge badge-license">${esc(p)}</span>`).join('')}</div>
      </div>

      ${cliEntries ? `<div class="drawer-section"><h4>Install Commands</h4>${cliEntries}</div>` : ''}

      ${relatedTools.length ? `
        <div class="drawer-section">
          <h4>Related &amp; Complementary Tools</h4>
          <div class="flex-row">
            ${relatedTools.map(rt => `<button class="chip" type="button" data-jump-tool="${esc(rt.id)}">${I().svg(rt.category, 13)} ${esc(rt.name)}</button>`).join('')}
          </div>
        </div>
      ` : ''}
    `;

    body.querySelectorAll('[data-copy-cli]').forEach(b => b.onclick = () => copyText(b.dataset.copyCli, 'Install command copied'));
    body.querySelectorAll('[data-jump-tool]').forEach(b => b.onclick = () => openDrawer(b.dataset.jumpTool));
    if (t.repo) loadDrawerSecurity(t.repo, body.querySelector('#drawerSecurityBox'));
    body.querySelector('#drawerSaveBtn')?.addEventListener('click', () => toggleSave(t.id));
    body.querySelector('#drawerInspectGh')?.addEventListener('click', () => { closeDrawer(); window.UTKARSH_GITHUB.inspectRepo(t.repo); });
    body.querySelector('#drawerAskAiBtn')?.addEventListener('click', () => {
      closeDrawer();
      switchView('ai');
      window.UTKARSH_MONITOR?.runAiAdvisor(`Compare ${t.name} with its best free alternatives for ${(t.replaces || [t.category])[0]}`);
    });

    drawer.classList.add('is-open');
    bd.classList.add('is-open');
  }
  window.UTKARSH_OPEN_DRAWER = openDrawer;

  function closeDrawer() {
    document.getElementById('toolDrawer')?.classList.remove('is-open');
    document.getElementById('drawerBackdrop')?.classList.remove('is-open');
  }
  function closeModals() {
    document.getElementById('cmdModal')?.classList.remove('is-open');
    document.getElementById('compareModal')?.classList.remove('is-open');
    document.getElementById('previewModal')?.classList.remove('is-open');
    document.getElementById('modalBackdrop')?.classList.remove('is-open');
  }
  window.UTKARSH_CLOSE_MODALS = closeModals;

  /* ── Ctrl+K Command Palette (with AI Reasoning jump!) ────────────────────── */
  function openCmdModal() {
    const m = document.getElementById('cmdModal');
    const bd = document.getElementById('modalBackdrop');
    const inp = document.getElementById('cmdInput');
    m.classList.add('is-open'); bd.classList.add('is-open');
    inp.value = ''; renderCmdResults('');
    setTimeout(() => inp.focus(), 40);
  }

  function renderCmdResults(q) {
    const out = document.getElementById('cmdResults');
    if (!out) return;
    const needle = q.trim().toLowerCase();
    const matchesTools = window.UTKARSH_TOOLS.filter(t => !needle || [t.name, t.repo, t.tagline, ...(t.replaces || []), ...(t.tags || [])].join(' ').toLowerCase().includes(needle)).slice(0, 7);
    const matchesLab = window.UTKARSH_LAB.tools.filter(t => !needle || t.label.toLowerCase().includes(needle)).slice(0, 3);
    out.innerHTML = `
      ${needle ? `<button class="cmd-item" type="button" id="cmdAskAiNow"><div style="display:flex;align-items:center;gap:10px;">${I().svg('spark', 16)}<div><strong>Ask AI Advisor: "${esc(q)}"</strong><span>Rank &amp; explain best free tools with reasons</span></div></div><span class="badge badge-classic">AI</span></button>` : ''}
      ${matchesTools.map(t => `<button class="cmd-item" type="button" data-cmd-tool="${esc(t.id)}"><div style="display:flex;align-items:center;gap:10px;">${I().toolAvatar(t, 28)}<div><strong>${esc(t.name)}</strong><span>${esc(t.tagline.slice(0, 74))}…</span></div></div>${tierBadge(t)}</button>`).join('')}
      ${matchesLab.map(t => `<button class="cmd-item" type="button" data-cmd-lab="${esc(t.id)}"><div><strong>Lab: ${esc(t.label)}</strong><span>Built-in offline browser utility</span></div><span class="badge badge-license">Tool</span></button>`).join('')}
    `;
    out.querySelector('#cmdAskAiNow')?.addEventListener('click', () => { closeModals(); switchView('ai'); window.UTKARSH_MONITOR?.runAiAdvisor(q); });
    out.querySelectorAll('[data-cmd-tool]').forEach(b => b.onclick = () => { closeModals(); openDrawer(b.dataset.cmdTool); });
    out.querySelectorAll('[data-cmd-lab]').forEach(b => b.onclick = () => { closeModals(); switchView('lab'); window.UTKARSH_SELECT_LAB?.(b.dataset.cmdLab); });
  }

  let billingPeriod = 'year';
  const CUSTOM_PRICES_KEY = 'utkarsh_custom_alt_prices_v4';
  const customPrices = loadJson(CUSTOM_PRICES_KEY, {});

  /* ── Paid → Free Alternatives Calculator (User-Editable & Honest) ───────── */
  function renderAlternatives() {
    const grid = document.getElementById('altGrid');
    const fig = document.getElementById('savingsFigure');
    const count = document.getElementById('savingsCount');
    if (!grid) return;

    const getAnnualUsd = (a) => {
      const ov = Number(customPrices[a.id]);
      if (Number.isFinite(ov) && ov >= 0) return ov;
      return a.costUsd;
    };
    const totalAnnualUsd = window.UTKARSH_ALTERNATIVES.filter(a => state.selectedAlts.has(a.id)).reduce((s, a) => s + getAnnualUsd(a), 0);
    const displayTotal = billingPeriod === 'month' ? totalAnnualUsd / 12 : totalAnnualUsd;
    if (fig) fig.textContent = `${formatMoney(Math.round(displayTotal))}/${billingPeriod === 'month' ? 'mo' : 'yr'}`;
    if (count) count.textContent = `${state.selectedAlts.size} items selected · Indicative defaults (editable per app) · Migration/support effort not priced`;

    grid.innerHTML = window.UTKARSH_ALTERNATIVES.map(a => {
      const sel = state.selectedAlts.has(a.id);
      const t = window.UTKARSH_TOOLS.find(x => x.id === a.toolId);
      const isCustom = customPrices[a.id] !== undefined;
      const annual = getAnnualUsd(a);
      const shownVal = billingPeriod === 'month' ? Math.round((annual / 12) * 100) / 100 : annual;
      return `
        <div class="alt-card ${sel ? 'is-selected' : ''}" data-alt-id="${esc(a.id)}">
          <div class="alt-top">
            <label style="display:flex;align-items:center;gap:8px;cursor:pointer;font-weight:600;font-size:14.5px;">
              <input type="checkbox" class="alt-check" ${sel ? 'checked' : ''} tabindex="-1" />
              ${t ? I().toolAvatar(t, 26) : ''}
              <span>${esc(a.paid)}</span>
            </label>
            <div style="display:flex;align-items:center;gap:4px;" data-no-toggle="1">
              <span class="muted-note" style="font-size:11px;">USD/${billingPeriod === 'month' ? 'mo' : 'yr'}</span>
              <input type="number" min="0" step="1" class="text-input alt-price-inp" data-price-id="${esc(a.id)}" value="${shownVal}" style="width:76px;padding:3px 6px;font-size:12.5px;font-family:var(--font-mono);" aria-label="Annual or monthly USD cost for ${esc(a.paid)}" />
            </div>
          </div>
          <div style="font-size:13.5px;color:var(--accent);font-weight:600;">→ ${esc(a.replacement)}</div>
          <p style="margin:0;font-size:12px;color:var(--ink-muted);">${esc(a.note)} · <em>${isCustom ? 'User-entered price' : 'Indicative example — verify vendor price'}</em></p>
        </div>
      `;
    }).join('');
    grid.querySelectorAll('.alt-card').forEach(card => card.addEventListener('click', (e) => {
      if (e.target.closest('[data-no-toggle]')) return;
      const id = card.dataset.altId;
      state.selectedAlts.has(id) ? state.selectedAlts.delete(id) : state.selectedAlts.add(id);
      renderAlternatives();
    }));
    grid.querySelectorAll('[data-price-id]').forEach(inp => inp.addEventListener('change', () => {
      const id = inp.dataset.priceId;
      const v = Math.max(0, Number(inp.value) || 0);
      customPrices[id] = billingPeriod === 'month' ? v * 12 : v;
      try { localStorage.setItem(CUSTOM_PRICES_KEY, JSON.stringify(customPrices)); } catch {}
      renderAlternatives();
    }));
  }

  /* ── Free Web Universe ───────────────────────────────────────────────────── */
  function renderWebUniverse() {
    const chips = document.getElementById('webGroupChips');
    const grid = document.getElementById('webGrid');
    if (!grid || !chips) return;
    const groups = ['all', ...new Set(window.UTKARSH_WEB_UNIVERSE.map(x => x.group))];
    chips.innerHTML = groups.map(g => `<button class="chip ${state.webGroup === g ? 'is-active' : ''}" type="button" data-web-group="${esc(g)}">${g === 'all' ? 'All Free Resources' : esc(g)}</button>`).join('');
    chips.querySelectorAll('[data-web-group]').forEach(b => b.onclick = () => { state.webGroup = b.dataset.webGroup; renderWebUniverse(); });

    const list = state.webGroup === 'all' ? window.UTKARSH_WEB_UNIVERSE : window.UTKARSH_WEB_UNIVERSE.filter(x => x.group === state.webGroup);
    const groupIcon = (g) => g.includes('Security') ? 'privacy-security' : g.includes('3D') || g.includes('Media') ? 'media-creative' : g.includes('API') ? 'dev-tools' : g.includes('Host') || g.includes('Infra') ? 'self-hosted' : g.includes('Educ') || g.includes('Learn') || g.includes('Book') ? 'learning-lists' : 'web-utilities';
    grid.innerHTML = list.map((x, idx) => `
      <article class="web-card ${x.isNew ? 'is-new-v6' : ''}" style="--anim-delay:${Math.min(idx * 25, 380)}ms;">
        ${I().cardSketch ? I().cardSketch(groupIcon(x.group), Boolean(x.isNew), x.group) : ''}
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
          <div style="display:flex;align-items:center;gap:10px;">
            ${I().categoryBadge(groupIcon(x.group), 32)}
            <span class="badge badge-web">${esc(x.group)}</span>
          </div>
          <button class="btn btn-sm btn-ghost" type="button" data-preview-web="${idx}" style="padding:3px 8px;font-size:11.5px;">Preview</button>
        </div>
        <h4><a href="${safeUrl(x.url)}" target="_blank" rel="noopener noreferrer" style="color:var(--ink);">${esc(x.name)} ↗</a></h4>
        <p>${esc(x.desc)}</p>
        ${x.limit ? `<div class="web-card-note">${esc(x.limit)}</div>` : ''}
      </article>
    `).join('');
    grid.querySelectorAll('[data-preview-web]').forEach(btn => {
      btn.addEventListener('click', () => {
        const item = list[Number(btn.dataset.previewWeb)];
        if (!item) return;
        const h = window.UTKARSH_MONITOR?.getHealth?.('web_' + item.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'));
        window.UTKARSH_SETTINGS?.openQuickPreview?.({
          kind: 'resource',
          badge: item.group,
          title: item.name,
          subtitle: 'UTKARSH Free Web Universe',
          description: item.desc,
          limit: item.limit,
          url: item.url,
          note: h ? `${h.verificationStatus || h.state} (HTTP ${h.status || 'ERR'}) · ${h.source || 'HTTP probe'}` : 'Not checked yet'
        });
      });
    });
  }

  /* ── Exports & Safe Collection Import ────────────────────────────────────── */
  function downloadFile(name, content, type = 'text/plain') {
    const blob = new Blob([content], { type });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name; a.click();
    URL.revokeObjectURL(a.href); toast(`Downloaded ${name}`);
    window.UTKARSH_AUDIO?.play?.('success');
  }
  function exportStack(format, ids = [...state.saved]) {
    const list = window.UTKARSH_TOOLS.filter(t => ids.includes(t.id));
    if (!list.length) { toast('Nothing selected to export'); return; }
    if (format === 'json') {
      downloadFile('utkarsh-stack.json', JSON.stringify({
        platform: 'UTKARSH-OSS-ATLAS-v6V',
        collection: state.collections.active,
        exportedAt: new Date().toISOString(),
        tools: list.map(t => ({ id: t.id, name: t.name, repo: t.repo, url: t.url, license: t.license, cli: t.cli }))
      }, null, 2), 'application/json');
    } else if (format === 'md') downloadFile('utkarsh-stack.md', `# ${state.collections.active} (UTKARSH v6.0.0 V6V)\n\n` + list.map(t => `- **${t.name}** (${t.license}) — ${t.tagline} [Site](${t.url})`).join('\n'), 'text/markdown');
    else if (format === 'ps1') downloadFile('utkarsh-install.ps1', ['# UTKARSH v6.0.0 (V6V) Installer (Windows winget)', ...list.map(t => t.cli?.winget ? `winget install --id ${t.cli.winget} -e --accept-source-agreements` : `# ${t.name}: ${t.url}`)].join('\n'));
    else if (format === 'sh') downloadFile('utkarsh-install-macos.sh', ['#!/usr/bin/env bash', '# UTKARSH v6.0.0 (V6V) Installer (macOS Homebrew)', ...list.map(t => t.cli?.brew || `# ${t.name}: ${t.url}`)].join('\n'));
    else if (format === 'linux') downloadFile('utkarsh-install-linux.sh', ['#!/usr/bin/env bash', '# UTKARSH v6.0.0 (V6V) Installer (Linux apt / Flatpak)', ...list.map(t => t.cli?.flatpak ? `flatpak install -y flathub ${t.cli.flatpak}` : (t.cli?.apt || `# ${t.name}: ${t.url}`))].join('\n'));
  }

  function importCollectionJson(file) {
    if (!file) return;
    if (file.size > 100 * 1024) { toast('Import rejected: file larger than 100 KB'); return; }
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result || ''));
        const rawList = Array.isArray(data) ? data : (Array.isArray(data.tools) ? data.tools : null);
        if (!rawList) throw new Error('Expected JSON object with tools[] array');
        const validIds = new Set(window.UTKARSH_TOOLS.map(t => t.id));
        const matched = [];
        for (const item of rawList) {
          const id = typeof item === 'string' ? item : item?.id;
          const byName = !id && item?.name ? window.UTKARSH_TOOLS.find(t => t.name.toLowerCase() === String(item.name).toLowerCase())?.id : null;
          const resolved = (id && validIds.has(id)) ? id : byName;
          if (resolved && !matched.includes(resolved)) matched.push(resolved);
        }
        if (!matched.length) throw new Error('No recognized UTKARSH tool IDs found in JSON');
        const rawName = String(data.collection || file.name.replace(/\.json$/i, '') || 'Imported Stack').replace(/[^\w\s-]/g, '').trim().slice(0, 32) || 'Imported Stack';
        state.collections.lists[rawName] = matched;
        state.collections.active = rawName;
        state.saved = new Set(matched);
        persistActiveCollection();
        updateStackCounters();
        renderStackView();
        renderDiscoverGrid();
        toast(`Imported ${matched.length} verified tool(s) into "${rawName}"`);
        window.UTKARSH_AUDIO?.play?.('success');
      } catch (err) {
        toast(`Import failed: ${err.message}`);
        window.UTKARSH_AUDIO?.play?.('warn');
      }
    };
    reader.readAsText(file);
  }

  function exportCompareMarkdown() {
    const tools = state.compare.map(id => window.UTKARSH_TOOLS.find(t => t.id === id)).filter(Boolean);
    if (!tools.length) return;
    const header = `| Feature | ${tools.map(t => t.name).join(' | ')} |`;
    const sep = `| --- | ${tools.map(() => '---').join(' | ')} |`;
    const rows = [
      ['License', t => t.license],
      ['Offline', t => t.offline ? 'Yes' : 'No'],
      ['Privacy', t => t.privacy || 'Unknown'],
      ['Footprint', t => t.footprint || 'Unknown'],
      ['Platforms', t => t.platforms.join(', ')],
      ['Security Audit / CVEs', () => 'Unknown — verify upstream'],
      ['Best For', t => t.bestFor || '—'],
      ['Caveat', t => t.caveats || '—']
    ].map(([k, fn]) => `| **${k}** | ${tools.map(t => String(fn(t)).replace(/\|/g, '/')).join(' | ')} |`);
    downloadFile('utkarsh-compare.md', ['# UTKARSH v6.0.0 (V6V) Comparison', '', header, sep, ...rows].join('\n'), 'text/markdown');
  }

  function exportCompareJson() {
    const tools = state.compare.map(id => window.UTKARSH_TOOLS.find(t => t.id === id)).filter(Boolean);
    if (!tools.length) return;
    downloadFile('utkarsh-compare.json', JSON.stringify({
      platform: 'UTKARSH-OSS-ATLAS-v6V',
      exportedAt: new Date().toISOString(),
      tools: tools.map(t => ({ id: t.id, name: t.name, license: t.license, offline: !!t.offline, privacy: t.privacy || 'Unknown', footprint: t.footprint || 'Unknown', platforms: t.platforms, bestFor: t.bestFor, caveats: t.caveats, url: t.url }))
    }, null, 2), 'application/json');
  }

  function syncFilterInputs() {
    if (document.getElementById('discoverSearch')) document.getElementById('discoverSearch').value = state.query;
    if (document.getElementById('platformFilter')) document.getElementById('platformFilter').value = state.platform;
    if (document.getElementById('licenseFilter')) document.getElementById('licenseFilter').value = state.licenseFilter;
    if (document.getElementById('footprintFilter')) document.getElementById('footprintFilter').value = state.footprintFilter;
    if (document.getElementById('sortSelect')) document.getElementById('sortSelect').value = state.sort;
    document.querySelectorAll('[data-tier]').forEach(b => b.classList.toggle('is-active', b.dataset.tier === state.tier));
    document.querySelectorAll('[data-cat]').forEach(b => b.classList.toggle('is-active', b.dataset.cat === state.category));
    const offBtn = document.getElementById('offlineOnlyToggle');
    if (offBtn) { offBtn.classList.toggle('is-active', state.offlineOnly); offBtn.setAttribute('aria-pressed', String(state.offlineOnly)); }
    const verBtn = document.getElementById('verifiedOnlyToggle');
    if (verBtn) { verBtn.classList.toggle('is-active', state.verifiedOnly); verBtn.setAttribute('aria-pressed', String(state.verifiedOnly)); }
    const clrBtn = document.getElementById('clearAllFiltersBtn');
    const hasFilter = state.tier !== 'all' || state.category !== 'all' || state.platform !== 'all' || state.licenseFilter !== 'all' || state.footprintFilter !== 'all' || state.offlineOnly || state.verifiedOnly || state.query.trim() !== '';
    if (clrBtn) clrBtn.style.display = hasFilter ? '' : 'none';
  }

  function renderPresetCollections() {
    const strip = document.getElementById('presetCollectionsStrip');
    if (!strip) return;
    strip.innerHTML = Object.keys(PRESET_COLLECTIONS).map(name =>
      `<button class="chip" type="button" data-load-preset="${esc(name)}">+ ${esc(name)}</button>`
    ).join('');
    strip.querySelectorAll('[data-load-preset]').forEach(btn => {
      btn.addEventListener('click', () => {
        const name = btn.dataset.loadPreset;
        const validIds = new Set(window.UTKARSH_TOOLS.map(t => t.id));
        const ids = (PRESET_COLLECTIONS[name] || []).filter(id => validIds.has(id));
        state.collections.lists[name] = ids;
        state.collections.active = name;
        state.saved = new Set(ids);
        persistActiveCollection();
        updateStackCounters();
        renderStackView();
        renderDiscoverGrid();
        toast(`Loaded preset "${name}" (${ids.length} tools)`);
        window.UTKARSH_AUDIO?.play?.('success');
      });
    });
  }

  function syncOfflineBanner() {
    const b = document.getElementById('offlineBanner');
    if (b) b.hidden = navigator.onLine !== false;
  }

  function init() {
    initTheme();
    syncOfflineBanner();
    window.addEventListener('online', syncOfflineBanner);
    window.addEventListener('offline', syncOfflineBanner);

    // Category chips with crisp inline SVG icons!
    const catStrip = document.getElementById('categoryChips');
    if (catStrip) {
      catStrip.innerHTML = window.UTKARSH_CATEGORIES.map(c =>
        `<button class="chip ${c.id === 'all' ? 'is-active' : ''}" type="button" data-cat="${c.id}">${c.id === 'all' ? '' : I().svg(c.id, 13)}${esc(c.label)}</button>`
      ).join('');
      catStrip.querySelectorAll('[data-cat]').forEach(btn => btn.addEventListener('click', () => { state.category = btn.dataset.cat; syncFilterInputs(); renderDiscoverGrid(); }));
    }

    document.querySelectorAll('[data-tier]').forEach(btn => btn.addEventListener('click', () => { state.tier = btn.dataset.tier; currentPageLimit = PAGE_SIZE; syncFilterInputs(); renderDiscoverGrid(); }));
    let searchDebounce = null;
    document.getElementById('discoverSearch')?.addEventListener('input', (e) => {
      state.query = e.target.value;
      currentPageLimit = PAGE_SIZE;
      clearTimeout(searchDebounce);
      searchDebounce = setTimeout(() => { syncFilterInputs(); renderDiscoverGrid(); }, 90);
    });
    document.getElementById('platformFilter')?.addEventListener('change', (e) => { state.platform = e.target.value; currentPageLimit = PAGE_SIZE; syncFilterInputs(); renderDiscoverGrid(); });
    document.getElementById('licenseFilter')?.addEventListener('change', (e) => { state.licenseFilter = e.target.value; currentPageLimit = PAGE_SIZE; syncFilterInputs(); renderDiscoverGrid(); });
    document.getElementById('footprintFilter')?.addEventListener('change', (e) => { state.footprintFilter = e.target.value; currentPageLimit = PAGE_SIZE; syncFilterInputs(); renderDiscoverGrid(); });
    document.getElementById('sortSelect')?.addEventListener('change', (e) => { state.sort = e.target.value; renderDiscoverGrid(); });
    document.getElementById('offlineOnlyToggle')?.addEventListener('click', () => { state.offlineOnly = !state.offlineOnly; currentPageLimit = PAGE_SIZE; syncFilterInputs(); renderDiscoverGrid(); });
    document.getElementById('verifiedOnlyToggle')?.addEventListener('click', () => { state.verifiedOnly = !state.verifiedOnly; currentPageLimit = PAGE_SIZE; syncFilterInputs(); renderDiscoverGrid(); });
    document.getElementById('clearAllFiltersBtn')?.addEventListener('click', () => { currentPageLimit = PAGE_SIZE; resetAllFilters(); });

    // Collections create / delete / compare / import / presets
    renderPresetCollections();
    document.getElementById('compareCollectionBtn')?.addEventListener('click', () => {
      const ids = [...state.saved].slice(0, 5);
      if (ids.length < 2) { toast('Save at least 2 tools to compare your collection'); return; }
      compareIds(ids);
    });
    document.getElementById('importCollectionInput')?.addEventListener('change', (e) => {
      importCollectionJson(e.target.files?.[0]);
      e.target.value = '';
    });
    document.getElementById('createCollectionBtn')?.addEventListener('click', () => {
      const inp = document.getElementById('newCollectionInput');
      const name = (inp?.value || '').trim().slice(0, 32);
      if (!name) { toast('Enter a collection name'); return; }
      if (!state.collections.lists[name]) state.collections.lists[name] = [];
      state.collections.active = name;
      state.saved = new Set(state.collections.lists[name]);
      if (inp) inp.value = '';
      persistActiveCollection();
      updateStackCounters();
      renderStackView();
      renderDiscoverGrid();
      toast(`Switched to collection "${name}"`);
    });
    document.getElementById('deleteCollectionBtn')?.addEventListener('click', () => {
      const keys = Object.keys(state.collections.lists);
      if (keys.length <= 1) return;
      const dead = state.collections.active;
      delete state.collections.lists[dead];
      const next = Object.keys(state.collections.lists)[0];
      state.collections.active = next;
      state.saved = new Set(state.collections.lists[next] || []);
      persistActiveCollection();
      updateStackCounters();
      renderStackView();
      renderDiscoverGrid();
      toast(`Deleted collection "${dead}"`);
    });

    const heroSearch = document.getElementById('heroSearchInput');
    document.getElementById('heroSearchBtn')?.addEventListener('click', () => {
      state.query = heroSearch.value; state.tier = 'all'; state.category = 'all';
      currentPageLimit = PAGE_SIZE;
      syncFilterInputs(); renderDiscoverGrid();
      document.getElementById('atlasAnchor')?.scrollIntoView({ behavior: 'smooth' });
    });
    document.getElementById('heroAskAiBtn')?.addEventListener('click', () => {
      const q = (heroSearch?.value || '').trim();
      switchView('ai');
      window.UTKARSH_MONITOR?.runAiAdvisor(q || 'lightweight completely free offline Photoshop alternative for Windows 8GB RAM');
    });
    heroSearch?.addEventListener('keydown', (e) => { if (e.key === 'Enter') document.getElementById('heroSearchBtn')?.click(); });

    document.querySelectorAll('[data-quick-query]').forEach(btn => btn.addEventListener('click', () => {
      state.query = btn.dataset.quickQuery; state.tier = 'all'; state.category = 'all';
      currentPageLimit = PAGE_SIZE;
      if (heroSearch) heroSearch.value = state.query;
      syncFilterInputs(); renderDiscoverGrid();
      document.getElementById('atlasAnchor')?.scrollIntoView({ behavior: 'smooth' });
    }));

    document.querySelectorAll('[data-nav]').forEach(btn => btn.addEventListener('click', () => switchView(btn.dataset.nav)));
    document.querySelectorAll('[data-gh-tab]').forEach(btn => btn.addEventListener('click', () => openGhTab(btn.dataset.ghTab)));

    const billBtn = document.getElementById('billingToggle');
    if (billBtn) {
      billBtn.onclick = () => {
        billingPeriod = billingPeriod === 'year' ? 'month' : 'year';
        billBtn.textContent = billingPeriod === 'month' ? 'Monthly (/mo)' : 'Annual (/yr)';
        renderAlternatives();
      };
    }

    const currBtn = document.getElementById('currencyToggle');
    if (currBtn) {
      currBtn.textContent = state.currency === 'INR' ? '₹ INR' : '$ USD';
      currBtn.onclick = () => {
        state.currency = state.currency === 'INR' ? 'USD' : 'INR';
        localStorage.setItem(CURRENCY_KEY, state.currency);
        currBtn.textContent = state.currency === 'INR' ? '₹ INR' : '$ USD';
        renderAlternatives();
      };
    }

    document.querySelectorAll('[data-export-stack]').forEach(b => b.onclick = () => exportStack(b.dataset.exportStack));
    document.getElementById('altExportPs1')?.addEventListener('click', () => exportStack('ps1', window.UTKARSH_ALTERNATIVES.filter(a => state.selectedAlts.has(a.id)).map(a => a.toolId)));
    document.getElementById('altExportSh')?.addEventListener('click', () => exportStack('sh', window.UTKARSH_ALTERNATIVES.filter(a => state.selectedAlts.has(a.id)).map(a => a.toolId)));
    document.getElementById('altSaveToStack')?.addEventListener('click', () => addManyToStack(window.UTKARSH_ALTERNATIVES.filter(a => state.selectedAlts.has(a.id)).map(a => a.toolId)));

    document.getElementById('drawerClose')?.addEventListener('click', closeDrawer);
    document.getElementById('drawerBackdrop')?.addEventListener('click', closeDrawer);
    document.getElementById('modalBackdrop')?.addEventListener('click', closeModals);
    document.getElementById('previewCloseBtn')?.addEventListener('click', closeModals);
    document.getElementById('cmdTrigger')?.addEventListener('click', openCmdModal);
    document.getElementById('cmdInput')?.addEventListener('input', (e) => renderCmdResults(e.target.value));
    document.getElementById('compareOpenBtn')?.addEventListener('click', openCompareModal);
    document.getElementById('compareDiffToggle')?.addEventListener('change', (e) => { state.compareDiffOnly = e.target.checked; openCompareModal(); });
    document.getElementById('compareExportMd')?.addEventListener('click', exportCompareMarkdown);
    document.getElementById('compareExportJson')?.addEventListener('click', exportCompareJson);
    document.getElementById('compareClearBtn')?.addEventListener('click', () => { state.compare = []; renderCompareTray(); refreshAllCards(); });
    document.getElementById('compareCloseBtn')?.addEventListener('click', closeModals);

    document.addEventListener('keydown', (e) => {
      const inInput = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '');
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openCmdModal(); }
      if (e.key === '/' && !inInput) {
        e.preventDefault();
        switchView('discover');
        setTimeout(() => document.getElementById('discoverSearch')?.focus(), 50);
      }
      if (e.key === 'Escape') { closeDrawer(); closeModals(); }
    });

    window.addEventListener('hashchange', () => {
      const target = location.hash.replace('#', '') || 'discover';
      if (target !== state.view) switchView(target, false);
    });

    // Init subsystems
    window.UTKARSH_GITHUB.init();
    window.UTKARSH_LAB.init();
    updateStackCounters();
    syncFilterInputs();
    renderDiscoverGrid();
    renderAlternatives();
    renderWebUniverse();

    function syncDynamicCounts() {
      const tools = window.UTKARSH_TOOLS || [];
      const counts = {
        tools: tools.length,
        gems: tools.filter(t => t.tier === 'gem').length,
        cats: new Set(tools.map(t => t.category)).size,
        web: (window.UTKARSH_WEB_UNIVERSE || []).length,
        lab: (window.UTKARSH_LAB?.tools || []).length,
        newV6: tools.filter(t => t.isNew).length,
        newWeb: (window.UTKARSH_WEB_UNIVERSE || []).filter(w => w.isNew).length
      };
      const totalEl = document.getElementById('statTotalTools');
      const gemsEl = document.getElementById('statGemCount');
      const catsEl = document.getElementById('statCatCount');
      if (totalEl) totalEl.textContent = counts.tools;
      if (gemsEl) gemsEl.textContent = counts.gems;
      if (catsEl) catsEl.textContent = counts.cats;
      document.querySelectorAll('[data-count]').forEach(el => {
        const key = el.dataset.count;
        if (counts[key] !== undefined) el.textContent = counts[key];
      });
    }
    function renderStudentFinder() {
      const box = document.getElementById('finderTop3');
      const meta = document.getElementById('finderTop3Meta');
      const heading = document.getElementById('finderTop3Heading');
      if (!box) return;
      const task = document.getElementById('finderTask')?.value || 'all';
      const device = document.getElementById('finderDevice')?.value || 'all';
      const ram = document.getElementById('finderRam')?.value || 'all';
      const q = (document.getElementById('heroSearchInput')?.value || '').trim().toLowerCase();

      const matches = (window.UTKARSH_TOOLS || []).filter(t => {
        if (task !== 'all' && t.category !== task) return false;
        if (device !== 'all' && !(t.platforms || []).some(p => p.toLowerCase().includes(device))) return false;
        if (ram === '4') {
          const f = String(t.footprint || '').toLowerCase();
          if (/heavy|gpu|large|docker|server/.test(f)) return false;
        } else if (ram === '8') {
          const f = String(t.footprint || '').toLowerCase();
          if (/heavy|gpu/.test(f)) return false;
        }
        if (q) {
          const hay = [t.name, t.tagline, t.whyGem, t.category, ...(t.tags || []), ...(t.replaces || [])].join(' ').toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      // Prefer gems, offline-friendly, and well-known picks deterministically
      matches.sort((a, b) => {
        const sa = (a.tier === 'gem' ? 2 : 0) + (a.offline ? 2 : 0) + ((a.stars || 0) / 100000);
        const sb = (b.tier === 'gem' ? 2 : 0) + (b.offline ? 2 : 0) + ((b.stars || 0) / 100000);
        return sb - sa;
      });

      const top3 = matches.slice(0, 3);
      if (meta) meta.textContent = `${matches.length} matching in catalog · showing top ${top3.length}`;
      if (heading) {
        const devLabel = device === 'all' ? 'your device' : device.charAt(0).toUpperCase() + device.slice(1);
        const ramLabel = ram === 'all' ? '' : ` · ${ram} GB RAM`;
        heading.textContent = `Top ${top3.length || 0} free picks for ${devLabel}${ramLabel}`;
      }
      if (!top3.length) {
        box.innerHTML = `<div class="muted-note">No exact match for those filters. Try choosing <strong>Any RAM</strong> or <strong>Any Device</strong>.</div>`;
        return;
      }
      box.innerHTML = top3.map((t, i) => {
        const reason = t.whyGem || t.bestFor || t.tagline;
        return `
          <article class="finder-pick-card">
            <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px;">
              ${I().toolAvatar(t, 44)}
              <div style="min-width:0;">
                <span class="badge ${i === 0 ? 'badge-classic' : 'badge-gem'}">#${i + 1} Pick</span>
                <h3 style="margin:2px 0 0;font-size:17px;">${esc(t.name)}</h3>
              </div>
            </div>
            <p style="margin:0 0 8px;font-size:13px;color:var(--ink-muted);line-height:1.5;"><strong>Why:</strong> ${esc(reason)}</p>
            <div class="tool-meta-row" style="margin-bottom:10px;">
              <span class="badge badge-license">${esc(t.license || 'Open Source')}</span>
              <span class="badge badge-license">${t.offline ? 'Offline OK' : 'Online'}</span>
              <span class="badge badge-license">${esc(t.footprint || 'Standard')}</span>
            </div>
            <div class="flex-row">
              <button class="btn btn-primary btn-sm" type="button" data-open-tool="${esc(t.id)}">View &amp; Install</button>
              <a class="btn btn-sm" href="${safeUrl(t.url)}" target="_blank" rel="noopener noreferrer">Official Site ↗</a>
            </div>
          </article>`;
      }).join('');
      bindCardEvents(box);
    }

    ['finderTask', 'finderDevice', 'finderRam'].forEach(id => {
      document.getElementById(id)?.addEventListener('change', renderStudentFinder);
    });
    document.getElementById('heroSearchInput')?.addEventListener('input', renderStudentFinder);
    document.getElementById('heroSearchBtn')?.addEventListener('click', renderStudentFinder);
    renderStudentFinder();

    syncDynamicCounts();
    window.addEventListener('offline', () => { window.UTKARSH_MONITOR?.updatePulseBar?.(); refreshAllCards(); });
    window.addEventListener('online', () => { window.UTKARSH_MONITOR?.updatePulseBar?.(); refreshAllCards(); });

    // Decorate Awesome List buttons with crisp icons
    document.querySelectorAll('.awesome-source-btn').forEach(btn => {
      const iconHtml = I().listIcon(btn.dataset.awesomeId, 30);
      btn.innerHTML = `<div style="display:flex;align-items:center;gap:10px;">${iconHtml}<div style="min-width:0;">${btn.innerHTML}</div></div>`;
    });

    // Boot startup verifier + hourly auto-updater + live AI router!
    window.UTKARSH_MONITOR?.init();

    // Register offline PWA Service Worker when served over HTTP/HTTPS
    if ('serviceWorker' in navigator && location.protocol !== 'file:') {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }

    const h = location.hash.replace('#', '');
    if (h) switchView(h, false);
  }

  document.addEventListener('DOMContentLoaded', init);
})();
