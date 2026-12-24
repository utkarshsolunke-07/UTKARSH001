/* ==========================================================================
   UTKARSH v2 — Live Startup Verifier, Hourly Auto-Updater,
   AI Reasoning Advisor UI & Auto-Rotating Free API Pool Manager
   Works seamlessly with BOTH:
   - Live Node.js server (server.js -> /api/* + SSE /api/events)
   - Standalone static HTML (browser-side fallback + pre-seeded snapshots)
   ========================================================================== */

(function () {
  const esc = (s) => String(s ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const safeUrl = (u) => /^https?:\/\//i.test(String(u || '').trim()) ? String(u).trim() : '#';
  const HOURLY_MS = 60 * 60 * 1000;
  const LOCAL_KEYS_STORE = 'utkarsh_local_ai_keys_v2';

  const monitor = {
    serverMode: false,
    health: { checkedAt: null, summary: {}, results: {} },
    feed: { updatedAt: null, hnTrends: [], releases: [], flathub: {} },
    ai: { activeProviderId: 'pollinations', autoSwitchCount: 0, lastRotationReason: 'Ready', providers: [] },
    logs: [],
    nextUpdateAt: Date.now() + HOURLY_MS,
    countdownTimer: null,
    hourlyTimer: null
  };

  const STALE_CHECK_MS = 7 * 24 * 60 * 60 * 1000;

  function formatIsoDate(iso) {
    if (!iso) return null;
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return null;
    return d.toISOString().slice(0, 10);
  }

  function healthBadgeHtml(toolId) {
    const h = monitor.health.results?.[toolId];
    const checkDate = h ? formatIsoDate(h.checkedAt) : null;
    if (!h || !checkDate) {
      return `<span class="health-pill is-slow" title="No check date recorded"><span class="h-dot"></span>Unchecked</span>`;
    }
    const ageMs = Date.now() - new Date(h.checkedAt).getTime();
    if (ageMs > STALE_CHECK_MS) {
      return `<span class="health-pill is-slow" title="Last checked ${checkDate} (older than 7 days)"><span class="h-dot"></span>Stale · ${checkDate}</span>`;
    }
    const isOffline = !navigator.onLine;
    const isCached = isOffline || !monitor.serverMode;
    const vs = h.verificationStatus || '';
    if (vs === 'verified' || h.state === 'online') {
      if (isCached) {
        const why = isOffline ? 'Offline — showing saved check' : 'Cached snapshot (not checked live right now)';
        return `<span class="health-pill is-warn" title="${why} · HTTP ${h.status} on ${checkDate}"><span class="h-dot"></span>Cached · ${checkDate}</span>`;
      }
      return `<span class="health-pill is-online" title="HTTP ${h.status} · ${h.latencyMs}ms · Checked ${checkDate} · Reachability only (not a security audit)"><span class="h-dot"></span>Verified · ${checkDate}</span>`;
    }
    if (h.state === 'slow' || h.state === 'redirect') {
      return `<span class="health-pill is-slow" title="HTTP ${h.status} · ${h.latencyMs}ms · Checked ${checkDate}${h.note ? ' · ' + esc(h.note) : ''}"><span class="h-dot"></span>${isCached ? 'Cached' : 'Slow'} · ${checkDate}</span>`;
    }
    if (vs === 'partially-verified' || h.state === 'protected' || h.state === 'warn') {
      return `<span class="health-pill is-warn" title="HTTP ${h.status} (${esc(h.note || 'WAF/bot shield — server responded')}) · Checked ${checkDate}"><span class="h-dot"></span>Partial · ${checkDate}</span>`;
    }
    if (vs === 'confirmed-unavailable' || h.state === 'broken') {
      return `<span class="health-pill is-offline" title="HTTP ${h.status} · Checked ${checkDate} · ${esc(h.note || 'Unavailable')}"><span class="h-dot"></span>Unavailable · ${checkDate}</span>`;
    }
    if (vs === 'temporarily-unreachable' || h.state === 'unreachable' || h.state === 'offline') {
      return `<span class="health-pill is-offline" title="Temporarily unreachable: ${esc(h.error || h.note || h.status)} · Checked ${checkDate}"><span class="h-dot"></span>Unreachable · ${checkDate}</span>`;
    }
    return `<span class="health-pill is-slow" title="Status unknown"><span class="h-dot"></span>Unchecked</span>`;
  }

  function formatCountdown(targetMs) {
    const left = Math.max(0, Math.floor((targetMs - Date.now()) / 1000));
    const m = Math.floor(left / 60);
    const s = left % 60;
    return `${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`;
  }

  function formatShortTime(iso) {
    if (!iso) return '—';
    const diff = Date.now() - new Date(iso).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  }

  function updatePulseBar() {
    const bar = document.getElementById('livePulseBar');
    if (!bar) return;
    const sum = monitor.health.summary || {};
    const checkedDate = formatIsoDate(monitor.health.checkedAt);
    const isOffline = !navigator.onLine;
    let onlineTxt = 'Unchecked';
    if (sum.total && checkedDate) {
      if (isOffline) {
        onlineTxt = `Offline · Cached ${checkedDate}`;
      } else if (monitor.serverMode) {
        onlineTxt = `${sum.online || 0}/${sum.total} verified · ${checkedDate}`;
      } else {
        onlineTxt = `${sum.online || 0}/${sum.total} cached · ${checkedDate}`;
      }
    }
    const activeObj = (monitor.ai.providers || []).find(p => p.id === monitor.ai.activeProviderId);
    const activeName = activeObj?.name || monitor.ai.activeProviderId || 'Local Reasoner';
    const activeState = activeObj?.status || 'healthy';

    const modeEl = document.getElementById('pulseMode');
    const urlEl = document.getElementById('pulseUrls');
    const aiEl = document.getElementById('pulseAi');
    const cdEl = document.getElementById('pulseCountdown');

    if (modeEl) modeEl.textContent = isOffline ? 'Offline Mode' : (monitor.serverMode ? 'Node Live Server' : 'Static / Cached Mode');
    if (urlEl) {
      urlEl.textContent = onlineTxt;
      urlEl.className = `pulse-chip ${!isOffline && monitor.serverMode ? 'is-ok' : 'is-warn'}`;
    }
    if (aiEl) {
      aiEl.textContent = isOffline ? 'AI: Local Only' : `AI: ${activeName}`;
      aiEl.className = `pulse-chip ${!isOffline && activeState === 'healthy' ? 'is-ok' : 'is-warn'}`;
    }
    if (cdEl) cdEl.textContent = isOffline ? 'Sync paused offline' : `Refresh in ${formatCountdown(monitor.nextUpdateAt)}`;
    const spotStatus = document.getElementById('spotStatusBtn');
    if (spotStatus) {
      spotStatus.textContent = sum.total && checkedDate
        ? `${sum.online || 0}/${sum.total} ${monitor.serverMode && !isOffline ? 'verified' : 'cached'} · ${checkedDate}`
        : 'View Status';
    }
  }

  function pushLocalLog(msg, level = 'info') {
    monitor.logs.unshift({ ts: new Date().toISOString(), level, msg });
    if (monitor.logs.length > 40) monitor.logs.pop();
    renderStatusLogs();
  }

  function renderStatusLogs() {
    const wrap = document.getElementById('statusLogsList');
    if (!wrap) return;
    wrap.innerHTML = monitor.logs.slice(0, 14).map(l => `
      <div class="log-row log-${esc(l.level)}">
        <span class="log-time">${esc(new Date(l.ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }))}</span>
        <span>${esc(l.msg)}</span>
      </div>
    `).join('') || `<div class="muted-note">No events logged yet.</div>`;
  }

  /* ── Data Loading (Node API first, pre-seeded static fallback) ───────────── */
  async function fetchJsonSafe(url, timeoutMs = 4500) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const res = await fetch(url, { signal: ctrl.signal, cache: 'no-store' });
      clearTimeout(timer);
      if (!res.ok) return null;
      return await res.json();
    } catch {
      clearTimeout(timer);
      return null;
    }
  }

  async function initMonitor() {
    // 1. Apply embedded pre-seeded snapshot immediately if present (for standalone UTKARSH.html!)
    if (window.UTKARSH_SEED_HEALTH) monitor.health = window.UTKARSH_SEED_HEALTH;
    if (window.UTKARSH_SEED_FEED) monitor.feed = window.UTKARSH_SEED_FEED;
    if (window.UTKARSH_SEED_PROVIDERS) monitor.ai = window.UTKARSH_SEED_PROVIDERS;

    // 2. Try live Node.js server API first (skip on known static hosts to avoid 404 noise)
    const isKnownStaticHost = /\.(github\.io|vercel\.app|netlify\.app|pages\.dev)$/i.test(location.hostname);
    const status = (!isKnownStaticHost && location.protocol.startsWith('http')) ? await fetchJsonSafe('/api/status', 2000) : null;
    if (status && status.serverMode === 'node-live') {
      monitor.serverMode = true;
      monitor.logs = status.logs || [];
      monitor.ai = status.ai || monitor.ai;
      monitor.nextUpdateAt = new Date(status.nextUpdateAt).getTime();
      const [h, f] = await Promise.all([
        fetchJsonSafe('/api/health'),
        fetchJsonSafe('/api/feed')
      ]);
      if (h) monitor.health = h;
      if (f) monitor.feed = f;
      connectSSE();
      pushLocalLog('Connected to UTKARSH Node.js Live Server (SSE active).');
    } else {
      // Standalone HTTP/file mode: try fetching ./data/*.json relative files cleanly when not already embedded
      if (location.protocol !== 'file:' && !window.UTKARSH_SEED_HEALTH) {
        const [h, f, p] = await Promise.all([
          fetchJsonSafe('./data/health-status.json'),
          fetchJsonSafe('./data/live-feed.json'),
          fetchJsonSafe('./data/providers-status.json')
        ]);
        if (h) monitor.health = h;
        if (f) monitor.feed = f;
        if (p) monitor.ai = p;
      }
      if (!monitor.ai.providers?.length) {
        monitor.ai = {
          activeProviderId: 'pollinations',
          autoSwitchCount: 0,
          lastRotationReason: 'Browser autonomous pool initialized',
          providers: (window.UTKARSH_FREE_AI_APIS || []).map(a => ({
            id: a.id, name: a.name, status: a.id === 'local-reasoner' ? 'healthy' : 'unchecked',
            latencyMs: a.id === 'local-reasoner' ? 1 : null, note: a.note
          }))
        };
      }
      pushLocalLog('Running in static/browser mode (cached snapshot + live public APIs).');
      // On startup, verify AI & refresh live HN feed in background automatically!
      setTimeout(() => runStandaloneStartupCheck(), 900);
    }

    updatePulseBar();
    renderStatusView();
    window.UTKARSH_REFRESH_CARDS?.();

    // Live 1-second countdown + hourly auto-refresh timer!
    if (monitor.countdownTimer) clearInterval(monitor.countdownTimer);
    monitor.countdownTimer = setInterval(() => {
      updatePulseBar();
      if (!monitor.serverMode && Date.now() >= monitor.nextUpdateAt) {
        monitor.nextUpdateAt = Date.now() + HOURLY_MS;
        runStandaloneStartupCheck(true);
      }
    }, 1000);

    // Bind Status & AI buttons
    document.getElementById('pulseVerifyBtn')?.addEventListener('click', triggerVerifyAll);
    document.getElementById('statusVerifyBtn')?.addEventListener('click', triggerVerifyAll);
    document.getElementById('statusRefreshBtn')?.addEventListener('click', triggerRefreshFeeds);
    document.getElementById('statusProbeAiBtn')?.addEventListener('click', triggerProbeAi);
    document.getElementById('statusRotateAiBtn')?.addEventListener('click', triggerRotateAi);
    document.getElementById('aiAskBtn')?.addEventListener('click', () => runAiAdvisor());
    document.getElementById('aiQueryInput')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); runAiAdvisor(); }
    });
    document.querySelectorAll('[data-ai-preset]').forEach(btn => {
      btn.addEventListener('click', () => {
        const inp = document.getElementById('aiQueryInput');
        if (inp) inp.value = btn.dataset.aiPreset;
        runAiAdvisor();
      });
    });
    document.getElementById('saveFreeKeysBtn')?.addEventListener('click', saveFreeKeys);
    loadKeysForm();
  }

  function connectSSE() {
    if (!window.EventSource) return;
    try {
      const es = new EventSource('/api/events');
      es.addEventListener('log', (e) => {
        const entry = JSON.parse(e.data);
        monitor.logs.unshift(entry);
        if (monitor.logs.length > 40) monitor.logs.pop();
        renderStatusLogs();
      });
      es.addEventListener('verify-progress', (e) => {
        const p = JSON.parse(e.data);
        const el = document.getElementById('pulseUrls');
        if (el) el.textContent = `Verifying ${p.done}/${p.total}…`;
      });
      es.addEventListener('verify-done', async () => {
        const h = await fetchJsonSafe('/api/health');
        if (h) monitor.health = h;
        updatePulseBar();
        renderStatusView();
        window.UTKARSH_REFRESH_CARDS?.();
        window.UTKARSH_TOAST?.('All tool URLs verified live!');
      });
      es.addEventListener('feed-done', async () => {
        const f = await fetchJsonSafe('/api/feed');
        if (f) monitor.feed = f;
        renderStatusView();
      });
      es.addEventListener('ai-rotated', async () => {
        const p = await fetchJsonSafe('/api/providers');
        if (p) monitor.ai = p;
        updatePulseBar();
        renderStatusView();
      });
      es.addEventListener('cycle-done', (e) => {
        const d = JSON.parse(e.data);
        if (d.nextUpdateAt) monitor.nextUpdateAt = new Date(d.nextUpdateAt).getTime();
        updatePulseBar();
      });
    } catch {}
  }

  async function runStandaloneStartupCheck(isHourly = false) {
    pushLocalLog(isHourly ? 'Hourly auto-refresh started…' : 'Startup check: verifying AI provider & live community feed…');
    // 1. Live HN Algolia refresh (CORS-open, zero key!)
    const hn = await fetchJsonSafe('https://hn.algolia.com/api/v1/search_by_date?query=open+source&tags=show_hn&hitsPerPage=12', 6500);
    if (hn?.hits?.length) {
      monitor.feed.hnTrends = hn.hits.map(h => ({
        title: h.title,
        url: h.url || `https://news.ycombinator.com/item?id=${h.objectID}`,
        points: h.points || 0,
        comments: h.num_comments || 0,
        createdAt: h.created_at
      }));
      monitor.feed.updatedAt = new Date().toISOString();
      pushLocalLog(`Live HN feed updated (${hn.hits.length} fresh open-source launches).`);
    }
    // 2. Quick probe Pollinations public AI endpoint
    await probePollinationsBrowser();
    monitor.nextUpdateAt = Date.now() + HOURLY_MS;
    updatePulseBar();
    renderStatusView();
  }

  async function probePollinationsBrowser() {
    const t0 = Date.now();
    const res = await fetch('https://text.pollinations.ai/OK', { cache: 'no-store' }).catch(() => null);
    const ok = res && res.ok;
    const poll = (monitor.ai.providers || []).find(p => p.id === 'pollinations');
    if (poll) {
      poll.status = ok ? 'healthy' : 'down';
      poll.latencyMs = ok ? (Date.now() - t0) : null;
      poll.lastChecked = new Date().toISOString();
    }
    if (!ok && monitor.ai.activeProviderId === 'pollinations') {
      monitor.ai.activeProviderId = 'local-reasoner';
      monitor.ai.autoSwitchCount = (monitor.ai.autoSwitchCount || 0) + 1;
      monitor.ai.lastRotationReason = 'pollinations → local-reasoner: auto-switched on failed health probe';
      pushLocalLog('Auto-rotated AI to built-in UTKARSH Local Reasoner (always healthy).', 'warn');
    } else if (ok) {
      pushLocalLog(`Pollinations.ai AI endpoint verified healthy (${Date.now() - t0}ms).`);
    }
  }

  async function triggerVerifyAll() {
    if (monitor.serverMode) {
      window.UTKARSH_TOAST?.('Verifying all 134 tool URLs live…');
      await fetch('/api/verify', { method: 'POST' });
    } else {
      window.UTKARSH_TOAST?.('Refreshing live public feed & AI health (start node server.js for full HEAD/GET check of all 134 sites)');
      await runStandaloneStartupCheck(false);
    }
  }

  async function triggerRefreshFeeds() {
    if (monitor.serverMode) {
      window.UTKARSH_TOAST?.('Refreshing HN, GitHub Atom releases & Flathub metadata…');
      await fetch('/api/refresh', { method: 'POST' });
    } else {
      await runStandaloneStartupCheck(false);
      window.UTKARSH_TOAST?.('Live HN open-source feed refreshed!');
    }
  }

  async function triggerProbeAi() {
    if (monitor.serverMode) {
      const res = await fetch('/api/providers/check', { method: 'POST' }).then(r => r.json()).catch(() => null);
      if (res) monitor.ai = res;
    } else {
      await probePollinationsBrowser();
    }
    updatePulseBar();
    renderStatusView();
    window.UTKARSH_TOAST?.(`Active AI: ${monitor.ai.activeProviderId}`);
  }

  async function triggerRotateAi() {
    if (monitor.serverMode) {
      const res = await fetch('/api/providers/rotate', { method: 'POST' }).then(r => r.json()).catch(() => null);
      if (res) monitor.ai = res;
    } else {
      const list = monitor.ai.providers || [];
      const curIdx = list.findIndex(p => p.id === monitor.ai.activeProviderId);
      const next = list[(curIdx + 1) % list.length];
      monitor.ai.activeProviderId = next?.id === 'local-reasoner' || next?.status === 'healthy' ? next.id : 'local-reasoner';
      monitor.ai.autoSwitchCount = (monitor.ai.autoSwitchCount || 0) + 1;
      monitor.ai.lastRotationReason = `Manual rotation → ${monitor.ai.activeProviderId}`;
      pushLocalLog(monitor.ai.lastRotationReason);
    }
    updatePulseBar();
    renderStatusView();
    window.UTKARSH_TOAST?.(`Switched AI engine to ${monitor.ai.activeProviderId}`);
  }

  function loadKeysForm() {
    try {
      localStorage.removeItem(LOCAL_KEYS_STORE);
      const saved = JSON.parse(sessionStorage.getItem(LOCAL_KEYS_STORE) || '{}');
      if (saved.ollamaUrl && document.getElementById('cfgOllamaUrl')) document.getElementById('cfgOllamaUrl').value = saved.ollamaUrl;
    } catch {}
  }

  async function saveFreeKeys() {
    const payload = {
      ollamaUrl: document.getElementById('cfgOllamaUrl')?.value.trim() || '',
      geminiKey: document.getElementById('cfgGeminiKey')?.value.trim() || '',
      groqKey: document.getElementById('cfgGroqKey')?.value.trim() || '',
      openrouterKey: document.getElementById('cfgOpenRouterKey')?.value.trim() || '',
      sambanovaKey: document.getElementById('cfgSambaNovaKey')?.value.trim() || ''
    };
    if (monitor.serverMode) {
      const res = await fetch('/api/providers/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }).then(r => r.json()).catch(() => null);
      if (res) monitor.ai = res;
      window.UTKARSH_TOAST?.('Keys saved locally on your Node server & probed!');
    } else {
      try {
        localStorage.removeItem(LOCAL_KEYS_STORE);
        sessionStorage.setItem(LOCAL_KEYS_STORE, JSON.stringify(payload));
      } catch {}
      window.UTKARSH_TOAST?.('Saved in sessionStorage (clears when tab closes — run server.js for local file storage)');
    }
    ['cfgGeminiKey', 'cfgGroqKey', 'cfgOpenRouterKey', 'cfgSambaNovaKey'].forEach(id => {
      const el = document.getElementById(id); if (el) el.value = '';
    });
    updatePulseBar();
    renderStatusView();
  }

  /* ── Search Reasoning, Background Web Research & Ranking AI View ─────────── */
  async function browserBackgroundResearch(query, intent) {
    const clean = (intent?.rawTokens || []).slice(0, 4).join(' ') || query;
    if (!clean.trim()) return { flathub: [], hn: [], github: [], sourcesChecked: [`UTKARSH Catalog (${(window.UTKARSH_TOOLS || []).length} tools)`] };
    const sourcesChecked = ['UTKARSH Catalog (134 tools)'];
    const [hnData, ghData] = await Promise.all([
      fetchJsonSafe(`https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(clean)}&tags=story&hitsPerPage=5`, 4500),
      fetchJsonSafe(`https://api.github.com/search/repositories?q=${encodeURIComponent(clean + ' open source')}&sort=stars&per_page=5`, 4500)
    ]);
    const hn = [];
    if (hnData?.hits) {
      sourcesChecked.push('Hacker News Algolia');
      hnData.hits.slice(0, 5).forEach(h => {
        if (h.title) hn.push({ title: h.title, url: h.url || `https://news.ycombinator.com/item?id=${h.objectID}`, points: h.points || 0, comments: h.num_comments || 0 });
      });
    }
    const github = [];
    if (ghData?.items) {
      sourcesChecked.push('GitHub Live Search');
      ghData.items.slice(0, 5).forEach(r => {
        github.push({ full_name: r.full_name, description: r.description || '', stars: r.stargazers_count || 0, url: r.html_url });
      });
    }
    return { flathub: [], hn, github, sourcesChecked };
  }

  const CHAT_STORE_KEY = 'utkarsh_ai_chat_v3';
  function loadChatHistory() {
    try { return JSON.parse(localStorage.getItem(CHAT_STORE_KEY) || '[]') || []; } catch { return []; }
  }
  function saveChatHistory(hist) {
    try { localStorage.setItem(CHAT_STORE_KEY, JSON.stringify(hist.slice(-12))); } catch {}
  }
  function renderChatLog() {
    const wrap = document.getElementById('aiChatHistory');
    if (!wrap) return;
    const hist = loadChatHistory();
    if (!hist.length) { wrap.innerHTML = ''; return; }
    wrap.innerHTML = `
      <div class="surface-card mb-sm ai-chat-thread">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <span class="section-eyebrow" style="margin:0;">Conversation History (${hist.length})</span>
          <button class="btn btn-sm btn-ghost" type="button" id="aiClearChatBtn">Clear Chat</button>
        </div>
        ${hist.slice(-5).map(m => `
          <div class="chat-bubble-pair">
            <div class="chat-msg is-user"><strong>You:</strong> ${esc(m.q)}</div>
            <div class="chat-msg is-ai">
              <span class="badge ${m.isLiveLlm ? 'badge-gem' : 'badge-license'}" style="margin-bottom:4px;">${esc(m.engineLabel)}</span>
              <div>${esc(m.reply)}</div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
    wrap.querySelector('#aiClearChatBtn')?.addEventListener('click', () => {
      clearChatHistory();
      window.UTKARSH_TOAST?.('Chat history cleared');
    });
  }
  function clearChatHistory() {
    try { localStorage.removeItem(CHAT_STORE_KEY); } catch {}
    renderChatLog();
  }

  async function runAiAdvisor(customQuery = null) {
    const inp = document.getElementById('aiQueryInput');
    const sel = document.getElementById('aiProviderSelect');
    const out = document.getElementById('aiResults');
    const query = (customQuery !== null ? customQuery : (inp?.value || '')).trim();
    const provider = sel?.value || 'auto';
    const weights = window.UTKARSH_SETTINGS?.getNormalizedWeights?.() || null;
    if (inp && customQuery !== null) inp.value = customQuery;
    if (!out) return;

    renderChatLog();
    out.innerHTML = `<div class="empty-state"><h3>UTKARSH AI Is Thinking…</h3><p>Routing to the best live online AI model, preserving conversation context, and checking open-source intel when relevant.</p><div class="ai-typing-wave" aria-hidden="true"><span></span><span></span><span></span><span></span></div></div>`;

    const prevHist = loadChatHistory().slice(-6).flatMap(h => [
      { role: 'user', content: h.q },
      { role: 'assistant', content: h.reply }
    ]);

    let result;
    if (monitor.serverMode) {
      try {
        const res = await fetch('/api/ai/reason', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query, provider, weights, history: prevHist })
        });
        if (res.ok) result = await res.json();
      } catch {}
      if (result?.pool) {
        monitor.ai = result.pool;
        updatePulseBar();
      }
    }

    if (!result) {
      const local = window.UTKARSH_REASONER.reasonLocally(query, window.UTKARSH_TOOLS, monitor.health.results || {}, 6, weights);
      const qLower = query.toLowerCase();
      const toolIntent = /\b(alternative|replace|open[- ]?source|foss|free tool|free app|software|app for|best tool|compare|vs\.?|linux|windows|macos|android|f-?droid|self[- ]?host|docker|cli tool|github repo|license|gpl|mit|agpl)\b/.test(qLower);
      const isGeneral = Boolean(query && !local.isDirectAnswer && (!toolIntent && (/^(hi|hey|hello|hola|namaste|sup|yo|good\s+(morning|afternoon|evening)|how are you|thanks|thank you|who are you|what can you do|bye)\b/.test(qLower) || /\b(write|code|script|function|python|javascript|explain|define|what is|how does|how to|why is|solve|calculate|translate|summarize|poem|story|joke|essay|recipe|plan|help me|tell me)\b/.test(qLower) || !local.ranked.length || (local.ranked[0]?.score || 0) < 42)));

      const webResearch = (isGeneral || (local.isDirectAnswer && !local.ranked.length))
        ? { flathub: [], hn: [], github: [], sourcesChecked: [isGeneral ? 'Online LLM Chat' : 'UTKARSH v5 Knowledge Base'] }
        : await browserBackgroundResearch(query, local.intent);
      const deepAnswer = isGeneral ? null : window.UTKARSH_REASONER.buildDeepAnswer(query, local, webResearch);
      let llmInsight = null;
      let usedProvider = 'local-reasoner';

      let retryAfterSec = null;
      if (query && !local.isDirectAnswer && provider !== 'local-reasoner') {
        try {
          const msgs = isGeneral
            ? [
                { role: 'system', content: 'You are UTKARSH AI — a helpful, accurate, friendly online AI assistant inside the UTKARSH v6.0 (V6V) Open-Source Software Atlas. Answer ANY question clearly and concisely.' },
                ...prevHist.slice(-8),
                { role: 'user', content: query }
              ]
            : [
                { role: 'system', content: 'You are UTKARSH AI Advisor. Recommend open-source tools honestly and concisely.' },
                { role: 'user', content: `User wants: "${query}". Verified free tools ranked: ${local.ranked.slice(0, 3).map((r, i) => `${i + 1}. ${r.tool.name} (${r.tool.license}, ${r.tool.platforms.join('/')})`).join('; ')}. In 2-3 crisp sentences explain which one to pick first and why, plus one honest caveat.` }
              ];
          const r = await fetch('https://text.pollinations.ai/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ model: 'openai-fast', messages: msgs })
          });
          const txt = (await r.text()).trim();
          if (r.status === 402 || r.status === 429 || /free limit reached|please wait|enter\.pollinations\.ai/i.test(txt)) {
            const wm = txt.match(/please\s+wait\s+(\d+)\s*seconds?/i);
            retryAfterSec = wm ? parseInt(wm[1], 10) : 45;
          } else if (r.ok && txt.length > 0 && txt.length < 3200) {
            llmInsight = txt; usedProvider = 'pollinations';
          }
        } catch {}

        // Free instant online fallback (Wikipedia summary) if Pollinations is in 45s cooldown!
        if (!llmInsight && isGeneral) {
          try {
            const topic = query.replace(/^(what is|what are|who is|who was|tell me about|explain|define)\s+(a |an |the )?/i, '').replace(/[?!.]+$/g, '').trim();
            const sr = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(topic.replace(/ /g, '_'))}`);
            if (sr.ok) {
              const sj = await sr.json();
              if (sj.extract && sj.extract.length > 20) {
                llmInsight = sj.extract.slice(0, 1400);
                usedProvider = 'wikipedia-live';
              }
            }
          } catch {}
        }
      }
      result = {
        ...local,
        chatMode: isGeneral ? 'general' : (local.isDirectAnswer ? 'direct' : 'catalog'),
        retryAfterSec,
        deepAnswer: deepAnswer || {
          recommendation: llmInsight || (retryAfterSec
            ? `Free online LLM (Pollinations.ai) allows 1 reply per 45s on shared networks — ready again in ~${retryAfterSec}s.`
            : 'Could not reach an online AI answer right now — try again in a moment.'),
          researchNote: llmInsight ? `Answered live via ${usedProvider}.` : 'Cooldown / offline.'
        },
        webResearch,
        usedProvider,
        isLiveLlm: Boolean(llmInsight),
        providerName: usedProvider === 'pollinations'
          ? (isGeneral ? 'Pollinations.ai (Live Online AI Chat)' : 'Pollinations.ai (Live LLM) + Deterministic Ranker')
          : usedProvider === 'wikipedia-live'
            ? 'Wikipedia Live Fallback (Instant Answer)'
            : 'UTKARSH Built-In AI (Deterministic Local)',
        llmInsight
      };
    }

    if (query) {
      const hist = loadChatHistory();
      hist.push({
        q: query,
        reply: result.llmInsight || result.deepAnswer?.recommendation || result.summary || 'Ranked options shown below.',
        engineLabel: result.isLiveLlm ? `Live AI · ${result.usedProvider}` : 'Local Deterministic Engine',
        isLiveLlm: Boolean(result.isLiveLlm),
        at: new Date().toISOString()
      });
      saveChatHistory(hist);
      renderChatLog();
    }

    window.UTKARSH_AUDIO?.play?.('success');
    renderAiOutput(out, result);
  }

  function formatChatReply(text) {
    return esc(String(text || ''))
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  }

  function renderAiOutput(out, res) {
    const I = window.UTKARSH_ICONS;
    if (res.chatMode === 'general') {
      const cooldownNote = res.retryAfterSec
        ? `<div class="ai-cooldown-pill">Pollinations LLM cooling down (~${esc(res.retryAfterSec)}s) — answered via live fallback where available. <button class="btn btn-sm btn-ghost" type="button" id="aiRetryLastBtn" style="padding:2px 8px;font-size:11.5px;">Retry LLM</button></div>`
        : '';
      out.innerHTML = `
        <div class="ai-summary-card">
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;align-items:center;margin-bottom:12px;">
            <span class="badge ${res.isLiveLlm ? 'badge-gem' : 'badge-classic'}">${I.svg('spark', 13)} ${esc(res.providerName || 'Live Online AI')}</span>
            <span class="pulse-chip">${res.isLiveLlm ? 'Live Online Answer' : 'Cooldown / Fallback'}</span>
          </div>
          <div class="ai-general-reply">${formatChatReply(res.llmInsight || res.deepAnswer?.recommendation || res.summary || '')}</div>
          ${cooldownNote}
        </div>
      `;
      out.querySelector('#aiRetryLastBtn')?.addEventListener('click', () => runAiAdvisor());
      return;
    }
    const wr = res.webResearch || {};
    const da = res.deepAnswer || {};
    const wUsed = res.ranked?.[0]?.weightsUsed;

    const tracePills = [
      ...(wr.sourcesChecked || ['UTKARSH Catalog']),
      wr.flathub?.length ? `Flathub: ${wr.flathub.length}` : null,
      wr.hn?.length ? `HN Buzz: ${wr.hn.length}` : null,
      wr.github?.length ? `GitHub: ${wr.github.length}` : null,
      res.intent?.platforms?.length ? `Platform: ${res.intent.platforms.join(', ')}` : null,
      res.intent?.offline ? 'Constraint: Offline/Private' : null,
      res.intent?.lightweight ? 'Constraint: Lightweight' : null
    ].filter(Boolean);

    const rankCards = (res.ranked || []).map((r, i) => {
      const t = r.tool;
      const b = r.breakdown || {};
      const medal = i === 0 ? '#1 Best Match' : i === 1 ? '#2 Alternative' : i === 2 ? '#3 Top Pick' : `#${i + 1} Option`;
      return `
        <article class="ai-rank-card ${i === 0 ? 'is-top' : ''}">
          <div class="ai-rank-head">
            <div style="display:flex;align-items:center;gap:12px;min-width:0;">
              ${I.toolAvatar(t, 42)}
              <div style="min-width:0;">
                <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">
                  <span class="badge ${i === 0 ? 'badge-classic' : 'badge-license'}">${medal}</span>
                  ${t.tier === 'gem' ? '<span class="badge badge-gem">Hidden Gem</span>' : ''}
                  ${healthBadgeHtml(t.id)}
                </div>
                <h4 class="tool-name" data-ai-open="${esc(t.id)}" style="margin-top:3px;">${esc(t.name)}</h4>
              </div>
            </div>
            <div class="ai-score-box">
              <strong>${r.score}</strong>
              <span>/100 weighted</span>
            </div>
          </div>
          <div class="ai-score-bar"><div style="width:${r.score}%"></div></div>
          <div class="ai-breakdown-row" aria-label="Weighted score breakdown">
            <span class="ai-bd-pill" title="Requirement compatibility">Compat <strong>${b.compatibility ?? b.relevance ?? 0}</strong></span>
            <span class="ai-bd-pill" title="Features &amp; capabilities">Features <strong>${b.features ?? 0}</strong></span>
            <span class="ai-bd-pill" title="Privacy &amp; security signals">Privacy <strong>${b.privacy ?? 0}</strong></span>
            <span class="ai-bd-pill" title="Maintenance &amp; reachability">Maint <strong>${b.maintenance ?? b.health ?? 0}</strong></span>
            <span class="ai-bd-pill" title="Ease of use / UX">UX <strong>${b.ux ?? 0}</strong></span>
            <span class="ai-bd-pill" title="Resource efficiency">Eff <strong>${b.efficiency ?? b.fit ?? 0}</strong></span>
          </div>
          <p style="margin:0;font-size:13.5px;color:var(--ink-muted);">${esc(t.tagline)}</p>
          <div class="ai-reasons">
            <strong>Evidence &amp; compatibility:</strong>
            <ul>${(r.reasons || []).map(rs => `<li>${esc(rs)}</li>`).join('')}</ul>
            ${t.caveats ? `<div class="muted-note mt-sm"><strong>Limitation:</strong> ${esc(t.caveats)}</div>` : ''}
            ${r.unknownFields?.length ? `<div class="muted-note" style="font-size:11.5px;"><strong>Unknown:</strong> ${esc(r.unknownFields.join(', '))}</div>` : ''}
          </div>
          ${r.matchedCaps?.length ? `<div class="tool-meta-row">${r.matchedCaps.map(c => `<span class="badge badge-license">✓ ${esc(c)}</span>`).join('')}</div>` : ''}
          <div class="ai-rank-foot">
            <span class="muted-note"><strong>Best for:</strong> ${esc(t.bestFor)}</span>
            <div class="flex-row">
              <button class="btn btn-sm btn-ghost" type="button" data-ai-preview="${esc(t.id)}">Preview</button>
              <button class="btn btn-sm" type="button" data-ai-open="${esc(t.id)}">Full Dossier</button>
              <a class="btn btn-sm btn-ghost" href="${safeUrl(t.url)}" target="_blank" rel="noopener noreferrer">↗</a>
            </div>
          </div>
        </article>
      `;
    }).join('');

    const webDiscoveriesHtml = (wr.flathub?.length || wr.hn?.length || wr.github?.length) ? `
      <div class="surface-card mt-md">
        <span class="section-eyebrow">Live Background Web Research</span>
        <h4 style="font-family:var(--font-serif);font-size:21px;margin:0 0 12px;">Additional Discoveries Considered From Across the Web</h4>
        <div class="web-discover-grid">
          ${(wr.flathub || []).map(f => `
            <a class="release-item" href="${safeUrl(f.url)}" target="_blank" rel="noopener noreferrer">
              <span class="badge badge-web" style="align-self:flex-start;">Flathub Linux</span>
              <strong>${esc(f.name)} ↗</strong>
              <span>${esc(f.summary)}</span>
            </a>
          `).join('')}
          ${(wr.github || []).map(g => `
            <a class="release-item" href="${safeUrl(g.url)}" target="_blank" rel="noopener noreferrer">
              <span class="badge badge-license" style="align-self:flex-start;">GitHub · ★ ${g.stars.toLocaleString()}</span>
              <strong>${esc(g.full_name)} ↗</strong>
              <span>${esc(g.description)}</span>
            </a>
          `).join('')}
          ${(wr.hn || []).map(h => `
            <a class="release-item" href="${safeUrl(h.url)}" target="_blank" rel="noopener noreferrer">
              <span class="badge badge-gem" style="align-self:flex-start;">Hacker News · ${h.points} pts</span>
              <strong>${esc(h.title)} ↗</strong>
              <span>${h.comments} comments</span>
            </a>
          `).join('')}
        </div>
      </div>
    ` : '';

    const synergyHtml = (res.synergy || []).length ? `
      <div class="surface-card mt-md">
        <span class="section-eyebrow">Related &amp; Complementary Stack</span>
        <h4 style="font-family:var(--font-serif);font-size:20px;margin:0 0 10px;">Pair your top pick with these free tools</h4>
        <div class="flex-row">
          ${res.synergy.map(s => `<button class="chip" type="button" data-ai-open="${esc(s.id)}">${I.svg(s.category, 14)} ${esc(s.name)} — ${esc(s.tagline.slice(0, 46))}…</button>`).join('')}
        </div>
      </div>
    ` : '';

    out.innerHTML = `
      <div class="ai-summary-card">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;align-items:center;margin-bottom:10px;">
          <span class="badge ${res.isLiveLlm ? 'badge-gem' : 'badge-classic'}">${I.svg('spark', 13)} ${esc(res.providerName || 'UTKARSH Deterministic Engine')}</span>
          ${res.autoRotated ? '<span class="badge badge-gem">Auto-rotated provider seamlessly</span>' : ''}
          ${wUsed ? `<span class="muted-note" style="font-size:11.5px;">Weights: ${wUsed.compatibility}/${wUsed.features}/${wUsed.privacy}/${wUsed.maintenance}/${wUsed.ux}/${wUsed.efficiency} (<button class="link-inline" type="button" data-nav-settings="1">customize</button>)</span>` : ''}
        </div>
        <div class="tool-meta-row mb-sm">
          ${tracePills.map(tp => `<span class="pulse-chip">${esc(tp)}</span>`).join('')}
        </div>
        ${da.headline ? `<h3 style="font-family:var(--font-serif);font-size:24px;margin:4px 0 8px;">${esc(da.headline)}</h3>` : ''}
        <p style="margin:0 0 8px;font-size:14.5px;color:var(--ink);line-height:1.58;">${esc(da.recommendation || res.summary)}</p>
        ${res.llmInsight ? `<div class="ai-llm-box"><strong>Live External Free AI Response:</strong> ${esc(res.llmInsight)}</div>` : ''}
        ${da.vsText ? `<p style="margin:10px 0 0;font-size:13.5px;color:var(--ink-muted);"><strong>Head-to-Head:</strong> ${esc(da.vsText)}</p>` : ''}
        ${da.tradeoffs ? `<p style="margin:6px 0 0;font-size:13px;color:var(--ink-muted);"><strong>Caveats &amp; Unknowns:</strong> ${esc(da.tradeoffs)}</p>` : ''}
        ${da.researchNote ? `<p style="margin:6px 0 0;font-size:12.5px;color:var(--ink-subtle);">${esc(da.researchNote)} ${esc(da.nextStep || '')}</p>` : ''}
        ${res.ranked?.length ? `<div class="mt-sm flex-row"><button class="btn btn-primary btn-sm" id="aiSaveTopStack">Save Top 3 Picks to My Stack</button><button class="btn btn-sm" id="aiCompareTopBtn">Compare Top 3</button></div>` : ''}
      </div>
      ${rankCards ? `<div class="ai-rank-grid mt-md">${rankCards}</div>` : (res.isDirectAnswer ? '' : '<div class="empty-state mt-md"><h3>No matching catalog tools</h3><p>Check the live web discoveries below or try broader keywords.</p></div>')}
      ${webDiscoveriesHtml}
      ${synergyHtml}
    `;

    out.querySelectorAll('[data-ai-open]').forEach(el => el.addEventListener('click', () => window.UTKARSH_OPEN_DRAWER?.(el.dataset.aiOpen)));
    out.querySelectorAll('[data-ai-preview]').forEach(el => el.addEventListener('click', () => {
      const t = window.UTKARSH_TOOLS.find(x => x.id === el.dataset.aiPreview);
      if (t) window.UTKARSH_SETTINGS?.openQuickPreview?.({ kind: 'tool', tool: t });
    }));
    out.querySelector('[data-nav-settings]')?.addEventListener('click', () => window.UTKARSH_SWITCH_VIEW?.('settings'));
    out.querySelector('#aiSaveTopStack')?.addEventListener('click', () => window.UTKARSH_ADD_MANY_STACK?.(res.ranked.slice(0, 3).map(r => r.tool.id)));
    out.querySelector('#aiCompareTopBtn')?.addEventListener('click', () => window.UTKARSH_COMPARE_IDS?.(res.ranked.slice(0, 3).map(r => r.tool.id)));
  }

  /* ── Live Status, API Pool & Multi-Platform Feed View ────────────────────── */
  function renderStatusView() {
    const sum = monitor.health.summary || {};
    const sumEl = document.getElementById('statusSummaryCards');
    if (sumEl) {
      const slowCount = (sum.slow || 0) + (sum.redirect || 0);
      const shieldCount = sum.protected ?? sum.warn ?? 0;
      const errCount = (sum.broken || 0) + (sum.unreachable || 0) + (sum.offline || 0);
      sumEl.innerHTML = `
        <div class="stat-tile"><span>Verified Online</span><strong style="color:var(--accent);">${sum.online ?? '—'}</strong></div>
        <div class="stat-tile"><span>Slow / Redirect</span><strong>${slowCount}</strong></div>
        <div class="stat-tile"><span>Protected (403/429)</span><strong style="color:var(--gem);">${shieldCount}</strong></div>
        <div class="stat-tile"><span>Broken / Unreachable</span><strong style="color:var(--danger);">${errCount}</strong></div>
        <div class="stat-tile"><span>Last Check</span><strong style="font-size:14px;">${formatShortTime(monitor.health.checkedAt)}</strong></div>
      `;
    }

    // AI Provider Pool Table
    const poolEl = document.getElementById('aiPoolList');
    if (poolEl) {
      const list = monitor.ai.providers || [];
      poolEl.innerHTML = list.map(p => {
        const isActive = p.id === monitor.ai.activeProviderId;
        const stCls = p.status === 'healthy' ? 'is-online' : p.status === 'down' ? 'is-offline' : 'is-warn';
        return `
          <div class="provider-row ${isActive ? 'is-active' : ''}">
            <div style="min-width:0;">
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <strong>${esc(p.name)}</strong>
                ${isActive ? '<span class="badge badge-classic">Active</span>' : ''}
                <span class="health-pill ${stCls}"><span class="h-dot"></span>${esc(p.status)}</span>
              </div>
              <div class="muted-note" style="margin-top:2px;">${esc(p.note || '')} ${p.lastError ? `· Last issue: ${esc(p.lastError)}` : ''}</div>
            </div>
            <div class="provider-meta">
              <span>${p.latencyMs ? p.latencyMs + 'ms' : '—'}</span>
              <span>${p.remainingQuota !== null && p.remainingQuota !== undefined ? p.remainingQuota + ' left' : 'Auto'}</span>
            </div>
          </div>
        `;
      }).join('');
      const metaEl = document.getElementById('aiPoolMeta');
      if (metaEl) metaEl.textContent = `Auto-switches: ${monitor.ai.autoSwitchCount || 0} · Last event: ${monitor.ai.lastRotationReason || 'Initialized'}`;
    }

    // Live Multi-Platform Releases Feed (GitHub Atom)
    const relEl = document.getElementById('liveReleasesList');
    if (relEl) {
      const rels = monitor.feed.releases || [];
      relEl.innerHTML = rels.map(r => `
        <a class="release-item" href="${safeUrl(r.url)}" target="_blank" rel="noopener noreferrer">
          <strong>${esc(r.repo)}</strong>
          <span>${esc(r.version)} · ${formatShortTime(r.updated)}</span>
        </a>
      `).join('') || `<p class="muted-note">Start the Node server or run <code>node scripts/verify-catalog.js</code> to load Atom release feeds.</p>`;
    }

    // Live Hacker News Open-Source Show HN Feed
    const hnEl = document.getElementById('liveHnList');
    if (hnEl) {
      const items = monitor.feed.hnTrends || [];
      hnEl.innerHTML = items.map(h => `
        <a class="release-item" href="${safeUrl(h.url)}" target="_blank" rel="noopener noreferrer">
          <strong>${esc(h.title)}</strong>
          <span>${h.points} pts · ${h.comments} comments · ${formatShortTime(h.createdAt)}</span>
        </a>
      `).join('') || `<p class="muted-note">Click "Refresh Live Feeds" to stream recent open-source Show HN launches.</p>`;
    }

    // Verified URL Report Table
    const tbl = document.getElementById('healthTableBody');
    if (tbl) {
      const rankState = (st) => (st === 'broken' || st === 'unreachable' || st === 'offline') ? 0 : (st === 'protected' || st === 'warn') ? 1 : (st === 'slow' || st === 'redirect') ? 2 : 3;
      const pillClass = (st) => st === 'online' ? 'is-online' : (st === 'protected' || st === 'warn') ? 'is-warn' : (st === 'broken' || st === 'unreachable' || st === 'offline') ? 'is-offline' : 'is-slow';
      const rows = Object.values(monitor.health.results || {});
      rows.sort((a, b) => rankState(a.state) - rankState(b.state) || (a.latencyMs || 9999) - (b.latencyMs || 9999));
      tbl.innerHTML = rows.slice(0, 200).map(r => `
        <tr>
          <td><strong>${esc(r.name)}</strong>${r.kind === 'web' ? ' <span class="badge badge-web">Web</span>' : ''}</td>
          <td><a href="${safeUrl(r.url)}" target="_blank" rel="noopener noreferrer" style="font-family:var(--font-mono);font-size:11.5px;">${esc(r.url.replace(/^https?:\/\//, '').slice(0, 42))}</a></td>
          <td><span class="health-pill ${pillClass(r.state)}" title="${esc(r.note || r.error || '')}"><span class="h-dot"></span>${esc(r.state)} (${r.status || 'ERR'})</span></td>
          <td style="font-family:var(--font-mono);">${r.latencyMs ? r.latencyMs + 'ms' : '—'}</td>
        </tr>
      `).join('') || `<tr><td colspan="4" class="muted-note">No health checks cached yet.</td></tr>`;
    }

    renderStatusLogs();
  }

  function getLatestRelease(repo) {
    if (!repo) return null;
    return (monitor.feed.releases || []).find(r => r.repo.toLowerCase() === repo.toLowerCase()) || null;
  }

  function getFlathubInfo(toolId) {
    return (monitor.feed.flathub || {})[toolId] || null;
  }

  window.UTKARSH_MONITOR = {
    init: initMonitor,
    healthBadgeHtml,
    getHealth: (id) => monitor.health.results?.[id] || null,
    getLatestRelease,
    getAllReleases: () => monitor.feed.releases || [],
    getFlathubInfo,
    runAiAdvisor,
    renderChatLog,
    clearChatHistory,
    renderStatusView,
    isServerMode: () => monitor.serverMode
  };
})();
