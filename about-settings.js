/* ==========================================================================
   UTKARSH v3 — Settings Manager, 3D Tilt VFX, Quick Preview Modal,
   About / Free Plans / Guide / Help / Benefits & Contact (Gmail) Controller
   ========================================================================== */

(function () {
  const SETTINGS_KEY = 'utkarsh_settings_v4';
  const THEME_KEY = 'utkarsh_theme';
  const CONTACT_EMAIL = 'UTKARSHSOLUNKE@gmail.com';
  const PLATFORM_ID = 'UTKARSH-OSS-ATLAS-v6V';

  const DEFAULT_WEIGHTS = {
    compatibility: 30,
    features: 20,
    privacy: 15,
    maintenance: 15,
    ux: 10,
    efficiency: 10
  };

  const DEFAULT_SETTINGS = {
    theme: 'dark', // dark | contrast
    soundEnabled: true,
    soundVolume: 0.25,
    effects3d: true,
    animations: 'auto', // auto | on | off
    density: 'comfortable', // comfortable | compact
    weights: { ...DEFAULT_WEIGHTS }
  };

  function loadSettings() {
    let raw = {};
    try { raw = JSON.parse(localStorage.getItem(SETTINGS_KEY) || localStorage.getItem('utkarsh_settings_v3') || '{}') || {}; } catch {}
    const legacyTheme = localStorage.getItem(THEME_KEY);
    const merged = {
      ...DEFAULT_SETTINGS,
      ...raw,
      weights: { ...DEFAULT_WEIGHTS, ...(raw.weights || {}) }
    };
    if (!raw.theme && legacyTheme) merged.theme = legacyTheme === 'contrast' ? 'contrast' : 'dark';
    if (merged.theme !== 'contrast') merged.theme = 'dark';
    return merged;
  }

  let settings = loadSettings();

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function resolveTheme() {
    return 'dark';
  }

  function applySettings() {
    const html = document.documentElement;
    if (settings.theme !== 'contrast') settings.theme = 'dark';
    const resolved = resolveTheme();
    html.setAttribute('data-theme', resolved);
    html.setAttribute('data-contrast', settings.theme === 'contrast' ? 'high' : 'normal');
    html.setAttribute('data-density', settings.density || 'comfortable');
    const motionOff = settings.animations === 'off' || (settings.animations === 'auto' && prefersReducedMotion());
    html.setAttribute('data-motion', motionOff ? 'reduced' : 'full');
    html.setAttribute('data-3d', (!motionOff && settings.effects3d) ? 'on' : 'off');
    try { localStorage.setItem(THEME_KEY, settings.theme); } catch {}
    window.UTKARSH_SYNC_THEME_ICON?.(settings.theme);
  }

  function saveSettings() {
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch {}
    applySettings();
    window.dispatchEvent(new CustomEvent('utkarsh:settings-changed', { detail: settings }));
  }

  function getNormalizedWeights() {
    const w = settings.weights || DEFAULT_WEIGHTS;
    const sum = Object.values(w).reduce((a, b) => a + Math.max(0, Number(b) || 0), 0) || 100;
    const out = {};
    for (const k of Object.keys(DEFAULT_WEIGHTS)) {
      out[k] = Math.round(((Math.max(0, Number(w[k]) || 0)) / sum) * 100);
    }
    return out;
  }

  const esc = (s) => String(s ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const safeUrl = (u) => /^https?:\/\//i.test(String(u || '').trim()) ? String(u).trim() : '#';

  /* ── Subtle CSS 3D Perspective Tilt VFX (disabled — no cursor glow/tilt) ─── */
  function init3DTilt() {
    // Cursor-tracking glow & tilt intentionally disabled for crisp static UX.
  }

  /* ── Universal Quick Preview Modal (Tools, Awesome Lists, Web Universe) ──── */
  function openQuickPreview(payload) {
    const modal = document.getElementById('previewModal');
    const body = document.getElementById('previewModalBody');
    const bd = document.getElementById('modalBackdrop');
    if (!modal || !body || !payload) return;

    const I = window.UTKARSH_ICONS;
    const isTool = payload.kind === 'tool' && payload.tool;
    if (isTool) {
      const t = payload.tool;
      const h = window.UTKARSH_MONITOR?.getHealth?.(t.id);
      const rel = window.UTKARSH_MONITOR?.getLatestRelease?.(t.repo);
      body.innerHTML = `
        <div class="preview-hero">
          <div style="display:flex;align-items:center;gap:14px;min-width:0;">
            ${I.toolAvatar(t, 52)}
            <div style="min-width:0;">
              <div class="tool-meta-row" style="margin:0 0 6px;">
                <span class="badge ${t.tier === 'gem' ? 'badge-gem' : t.tier === 'classic' ? 'badge-classic' : 'badge-web'}">${t.tier === 'gem' ? 'Hidden Gem' : t.tier === 'classic' ? 'Classic' : 'Free Web'}</span>
                <span class="badge badge-license">${esc(t.license)}</span>
                ${window.UTKARSH_MONITOR?.healthBadgeHtml?.(t.id) || ''}
              </div>
              <h3 style="font-family:var(--font-serif);font-size:26px;margin:0;line-height:1.15;">${esc(t.name)}</h3>
              <div class="tool-repo">${esc(t.repo || t.url)}</div>
            </div>
          </div>
        </div>
        <p style="font-size:14.5px;line-height:1.6;color:var(--ink);margin:12px 0;">${esc(t.tagline)}</p>
        <div class="spec-grid">
          <div class="spec-tile"><span>Offline</span><strong>${t.offline ? 'Yes · Local' : 'Internet Req.'}</strong></div>
          <div class="spec-tile"><span>Privacy</span><strong>${esc(t.privacy || 'Unknown')}</strong></div>
          <div class="spec-tile"><span>Footprint</span><strong>${esc(t.footprint || 'Unknown')}</strong></div>
          <div class="spec-tile"><span>Status</span><strong>${esc(h?.verificationStatus || 'not-checked')}</strong></div>
        </div>
        ${(t.capabilities || []).length ? `<div class="mt-sm"><div class="field-label">Capabilities Preview</div><div class="tool-meta-row">${t.capabilities.slice(0, 6).map(c => `<span class="badge badge-license">✓ ${esc(c)}</span>`).join('')}</div></div>` : ''}
        <div class="evidence-box mt-sm">
          <div class="evidence-box-row"><strong>Source Check</strong><span>${esc(h?.source || 'Not checked yet')}${h?.checkedAt ? ` · ${esc(new Date(h.checkedAt).toLocaleString())}` : ''}</span></div>
          <div class="evidence-box-row"><strong>Latest Release</strong><span>${rel ? esc(rel.version) : 'Unknown (open GitHub Releases)'}</span></div>
          <div class="evidence-box-row"><strong>Checksum / Audit</strong><span>Unknown — verify SHA-256 on official release page</span></div>
        </div>
        <div class="flex-row mt-md" style="justify-content:flex-end;">
          <button class="btn btn-sm" type="button" id="pvFullDossierBtn">Open Full Dossier</button>
          <a class="btn btn-primary btn-sm" href="${safeUrl(t.url)}" target="_blank" rel="noopener noreferrer">Official Website ↗</a>
        </div>
      `;
      body.querySelector('#pvFullDossierBtn')?.addEventListener('click', () => {
        window.UTKARSH_CLOSE_MODALS?.();
        window.UTKARSH_OPEN_DRAWER?.(t.id);
      });
    } else {
      body.innerHTML = `
        <div class="preview-hero">
          <span class="badge badge-web">${esc(payload.badge || 'Free Resource Preview')}</span>
          <h3 style="font-family:var(--font-serif);font-size:26px;margin:8px 0 4px;">${esc(payload.title || 'Resource')}</h3>
          <div class="tool-repo">${esc(payload.subtitle || payload.url || '')}</div>
        </div>
        <p style="font-size:14.5px;line-height:1.6;color:var(--ink);margin:12px 0;">${esc(payload.description || 'No description provided.')}</p>
        <div class="evidence-box">
          ${payload.limit ? `<div class="evidence-box-row"><strong>Free Tier / Scope</strong><span>${esc(payload.limit)}</span></div>` : ''}
          <div class="evidence-box-row"><strong>Destination URL</strong><span style="word-break:break-all;font-family:var(--font-mono);font-size:11.5px;">${esc(payload.url || '—')}</span></div>
          ${payload.note ? `<div class="evidence-box-row"><strong>Verification Note</strong><span>${esc(payload.note)}</span></div>` : ''}
          <div class="evidence-box-row"><strong>Security Reminder</strong><span>Always verify domain spelling, HTTPS certificate, and license before downloading.</span></div>
        </div>
        <div class="flex-row mt-md" style="justify-content:flex-end;">
          <button class="btn btn-sm" type="button" id="pvCopyUrlBtn">Copy URL</button>
          <button class="btn btn-sm" type="button" id="pvAskAiBtn">Ask AI About This</button>
          <a class="btn btn-primary btn-sm" href="${safeUrl(payload.url)}" target="_blank" rel="noopener noreferrer">Open Resource ↗</a>
        </div>
      `;
      body.querySelector('#pvCopyUrlBtn')?.addEventListener('click', () => {
        navigator.clipboard?.writeText(payload.url || '').then(() => window.UTKARSH_TOAST?.('Resource URL copied')).catch(() => {});
      });
      body.querySelector('#pvAskAiBtn')?.addEventListener('click', () => {
        window.UTKARSH_CLOSE_MODALS?.();
        window.UTKARSH_SWITCH_VIEW?.('ai');
        window.UTKARSH_MONITOR?.runAiAdvisor(`Explain ${payload.title} and compare free open-source alternatives`);
      });
    }

    modal.classList.add('is-open');
    bd?.classList.add('is-open');
    window.UTKARSH_AUDIO?.play?.('open');
  }

  /* ── Render Settings Panel ───────────────────────────────────────────────── */
  function renderSettingsView() {
    const wrap = document.getElementById('settingsContainer');
    if (!wrap) return;
    const w = settings.weights || DEFAULT_WEIGHTS;
    const norm = getNormalizedWeights();

    wrap.innerHTML = `
      <div class="settings-grid">
        <div class="surface-card">
          <span class="section-eyebrow">Appearance &amp; VFX</span>
          <h3 style="font-family:var(--font-serif);font-size:22px;margin:0 0 12px;">Visual Theme, 3D Depth &amp; Motion</h3>

          <label class="field-label" for="setTheme">Theme Mode</label>
          <select id="setTheme" class="select-input mb-sm">
            <option value="dark" ${settings.theme !== 'contrast' ? 'selected' : ''}>UTKARSH Dark</option>
            <option value="contrast" ${settings.theme === 'contrast' ? 'selected' : ''}>High-Contrast Dark (WCAG AAA)</option>
          </select>

          <label class="field-label" for="setDensity">Card Density</label>
          <select id="setDensity" class="select-input mb-sm">
            <option value="comfortable" ${settings.density === 'comfortable' ? 'selected' : ''}>Comfortable (Spacious)</option>
            <option value="compact" ${settings.density === 'compact' ? 'selected' : ''}>Compact (More Per Screen)</option>
          </select>

          <label class="field-label" for="setMotion">Animations &amp; Transitions</label>
          <select id="setMotion" class="select-input mb-sm">
            <option value="auto" ${settings.animations === 'auto' ? 'selected' : ''}>Auto (Respect OS Reduced Motion)</option>
            <option value="on" ${settings.animations === 'on' ? 'selected' : ''}>Enabled (Smooth VFX)</option>
            <option value="off" ${settings.animations === 'off' ? 'selected' : ''}>Disabled (Instant / Zero Motion)</option>
          </select>

          <label class="setting-toggle-row mt-sm">
            <input type="checkbox" id="set3dTilt" ${settings.effects3d ? 'checked' : ''} />
            <span><strong>3D Perspective Card Tilt &amp; Glow</strong><br /><span class="muted-note">Subtle GPU-friendly hover tilt and ambient spotlight texture.</span></span>
          </label>
        </div>

        <div class="surface-card">
          <span class="section-eyebrow">Interactive Audio</span>
          <h3 style="font-family:var(--font-serif);font-size:22px;margin:0 0 12px;">UI Sound Feedback (Web Audio)</h3>
          <p class="muted-note" style="margin:0 0 12px;">Procedural clicks, toggles, drawer swooshes, and success chimes generated locally with zero audio file downloads.</p>

          <label class="setting-toggle-row mb-sm">
            <input type="checkbox" id="setSoundEnabled" ${settings.soundEnabled ? 'checked' : ''} />
            <span><strong>Enable Click &amp; Interaction Sounds</strong><br /><span class="muted-note">Turn off anytime for silent browsing.</span></span>
          </label>

          <label class="field-label" for="setSoundVol">Volume: <strong id="setSoundVolLbl">${Math.round((settings.soundVolume ?? 0.25) * 100)}%</strong></label>
          <input type="range" id="setSoundVol" min="0" max="100" value="${Math.round((settings.soundVolume ?? 0.25) * 100)}" style="width:100%;" />

          <div class="flex-row mt-md">
            <button class="btn btn-sm" type="button" id="soundTestBtn">Test Click</button>
            <button class="btn btn-sm" type="button" id="soundSuccessTestBtn">Test Chime</button>
          </div>
        </div>

        <div class="surface-card" style="grid-column:1/-1;">
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px;">
            <div>
              <span class="section-eyebrow">Transparent Recommendation Weights</span>
              <h3 style="font-family:var(--font-serif);font-size:22px;margin:0;">Customize AI Advisor Ranking Model</h3>
              <p class="muted-note" style="margin:4px 0 0;">Automatically normalized to 100%. Defaults: Compatibility 30%, Features 20%, Privacy 15%, Maintenance 15%, UX 10%, Efficiency 10%.</p>
            </div>
            <button class="btn btn-sm" type="button" id="resetWeightsBtn">Reset Default Weights</button>
          </div>
          <div class="weights-grid">
            ${[
              ['compatibility', 'Requirement Compatibility'],
              ['features', 'Features & Capabilities'],
              ['privacy', 'Privacy & Security'],
              ['maintenance', 'Maintenance & Reliability'],
              ['ux', 'User Experience'],
              ['efficiency', 'Resource Efficiency']
            ].map(([key, label]) => `
              <div class="weight-item">
                <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:4px;">
                  <strong>${label}</strong>
                  <span style="font-family:var(--font-mono);color:var(--accent);" id="wLbl_${key}">${norm[key]}%</span>
                </div>
                <input type="range" min="0" max="60" value="${w[key]}" data-weight-key="${key}" style="width:100%;" aria-label="${label} weight" />
              </div>
            `).join('')}
          </div>
        </div>

        <div class="surface-card" style="grid-column:1/-1;">
          <span class="section-eyebrow">Privacy Disclosure &amp; Local Storage</span>
          <h3 style="font-family:var(--font-serif);font-size:22px;margin:0 0 8px;">What Stays Local vs What Calls External Services</h3>
          <div class="benefits-grid mb-sm">
            <div class="note-box is-pro"><strong>100% Local (Never Leaves Device)</strong><p>Catalog search/filtering, 5-tool comparisons, collections, recently viewed, theme/sound preferences, and all 10 Lab browser utilities (including image compression &amp; JWT decoding).</p></div>
            <div class="note-box is-con"><strong>Optional External Network Calls</strong><p>GitHub Hub (<code>api.github.com</code> / <code>raw.githubusercontent.com</code>), live verification probes (server mode), Hacker News/Flathub feeds, and optional external AI providers when enabled.</p></div>
          </div>
          <div class="flex-row">
            <button class="btn btn-sm" type="button" id="resetAllSettingsBtn">Reset UI Preferences</button>
            <button class="btn btn-sm" type="button" id="clearAiChatHistoryBtn">Clear AI Chat History</button>
            <button class="btn btn-sm" type="button" id="clearSwCacheBtn">Refresh Offline PWA Cache</button>
          </div>
        </div>
      </div>
    `;

    wrap.querySelector('#setTheme').onchange = (e) => { settings.theme = e.target.value; saveSettings(); };
    wrap.querySelector('#setDensity').onchange = (e) => { settings.density = e.target.value; saveSettings(); };
    wrap.querySelector('#setMotion').onchange = (e) => { settings.animations = e.target.value; saveSettings(); };
    wrap.querySelector('#set3dTilt').onchange = (e) => { settings.effects3d = e.target.checked; saveSettings(); };
    wrap.querySelector('#setSoundEnabled').onchange = (e) => { settings.soundEnabled = e.target.checked; saveSettings(); if (e.target.checked) window.UTKARSH_AUDIO?.play?.('toggle'); };
    wrap.querySelector('#setSoundVol').oninput = (e) => {
      settings.soundVolume = Number(e.target.value) / 100;
      wrap.querySelector('#setSoundVolLbl').textContent = `${e.target.value}%`;
      saveSettings();
    };
    wrap.querySelector('#soundTestBtn').onclick = () => window.UTKARSH_AUDIO?.play?.('click');
    wrap.querySelector('#soundSuccessTestBtn').onclick = () => window.UTKARSH_AUDIO?.play?.('success');

    wrap.querySelectorAll('[data-weight-key]').forEach(sl => {
      sl.oninput = () => {
        settings.weights[sl.dataset.weightKey] = Number(sl.value);
        saveSettings();
        const nextNorm = getNormalizedWeights();
        Object.keys(DEFAULT_WEIGHTS).forEach(k => {
          const el = wrap.querySelector(`#wLbl_${k}`);
          if (el) el.textContent = `${nextNorm[k]}%`;
        });
      };
    });
    wrap.querySelector('#resetWeightsBtn').onclick = () => {
      settings.weights = { ...DEFAULT_WEIGHTS };
      saveSettings();
      renderSettingsView();
      window.UTKARSH_TOAST?.('AI weights reset to 30/20/15/15/10/10');
    };
    wrap.querySelector('#resetAllSettingsBtn').onclick = () => {
      settings = { ...DEFAULT_SETTINGS, weights: { ...DEFAULT_WEIGHTS } };
      saveSettings();
      renderSettingsView();
      window.UTKARSH_TOAST?.('All UI settings reset to defaults');
    };
    wrap.querySelector('#clearAiChatHistoryBtn').onclick = () => {
      window.UTKARSH_MONITOR?.clearChatHistory?.();
      window.UTKARSH_TOAST?.('AI chat history cleared');
    };
    wrap.querySelector('#clearSwCacheBtn').onclick = async () => {
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map(k => caches.delete(k)));
      }
      window.UTKARSH_TOAST?.('Offline cache cleared — reload to fetch latest files');
    };
  }

  /* ── Render About, Free-Forever Plans, Benefits, Guide, Help & Contact ───── */
  function renderAboutView() {
    const wrap = document.getElementById('aboutContainer');
    if (!wrap) return;
    const I = window.UTKARSH_ICONS;
    const tools = window.UTKARSH_TOOLS || [];
    const top3Ids = ['localsend', 'stirling-pdf', 'ventoy'];
    const top3 = top3Ids.map(id => tools.find(t => t.id === id)).filter(Boolean);

    wrap.innerHTML = `
      <div class="about-hero surface-card mb-sm">
        <div>
          <span class="section-eyebrow">Platform Identity · ${PLATFORM_ID}</span>
          <h3 style="font-family:var(--font-serif);font-size:32px;margin:0 0 8px;">About UTKARSH (उत्कर्ष — Elevation)</h3>
          <p style="font-size:15px;line-height:1.65;color:var(--ink-muted);max-width:68ch;margin:0 0 12px;">
            UTKARSH is a free, open-source software discovery atlas built for students, developers, creators, and privacy-conscious users. Every listing, license badge, AI score breakdown, and live HTTP check follows a strict honesty rule: <strong>never fabricate stats, never hide limitations, never paywall core tools.</strong>
          </p>
          <div class="flex-row">
            <span class="badge badge-classic">ID: ${PLATFORM_ID}</span>
            <span class="badge badge-license">MIT Open Architecture</span>
            <a class="badge badge-gem" href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>
            <button class="btn btn-sm" type="button" id="copyContactEmailBtn">Copy Gmail</button>
          </div>
        </div>
      </div>

      <!-- Top 3 Spotlight with Reasoning & Capabilities -->
      <div class="surface-card mb-sm">
        <span class="section-eyebrow">Top 3 Essential Picks · Evidence-Based Spotlight</span>
        <h3 style="font-family:var(--font-serif);font-size:24px;margin:0 0 12px;">Flagship Free Tools &amp; Why They Lead</h3>
        <div class="spotlight-grid">
          ${top3.map((t, i) => `
            <article class="spotlight-card">
              <div style="display:flex;align-items:center;gap:12px;margin-bottom:8px;">
                ${I.toolAvatar(t, 44)}
                <div>
                  <span class="badge ${i === 0 ? 'badge-classic' : 'badge-gem'}">#${i + 1} Spotlight</span>
                  <h4 style="font-family:var(--font-serif);font-size:20px;margin:3px 0 0;">${esc(t.name)}</h4>
                </div>
              </div>
              <p style="font-size:13.5px;color:var(--ink-muted);margin:0 0 8px;">${esc(t.whyGem || t.tagline)}</p>
              <div class="tool-meta-row" style="margin-bottom:8px;">
                ${(t.capabilities || []).slice(0, 3).map(c => `<span class="badge badge-license">✓ ${esc(c)}</span>`).join('')}
              </div>
              <div class="flex-row" style="justify-content:space-between;margin-top:auto;">
                <span class="muted-note">Replaces: ${esc((t.replaces || []).slice(0, 2).join(', '))}</span>
                <button class="btn btn-sm" type="button" data-about-preview="${esc(t.id)}">Preview</button>
              </div>
            </article>
          `).join('')}
        </div>
      </div>

      <!-- Free-Forever Subscription Plans (Honest $0 Architecture) -->
      <div class="surface-card mb-sm">
        <span class="section-eyebrow">Transparent Plans · Zero Mandatory Subscriptions</span>
        <h3 style="font-family:var(--font-serif);font-size:24px;margin:0 0 6px;">UTKARSH Plans &amp; Cost Structure</h3>
        <p class="muted-note" style="margin:0 0 14px;">UTKARSH never charges paywalls for software discovery, AI ranking, or browser utilities. Choose how you want to run it:</p>
        <div class="plans-grid">
          <article class="plan-card is-featured">
            <span class="badge badge-classic" style="align-self:flex-start;">Recommended · Active Now</span>
            <h4>Community Free</h4>
            <div class="plan-price">₹0 <span>/ $0 forever</span></div>
            <ul class="cap-list">
              <li>All 134+ verified free tools &amp; 28 web resources</li>
              <li>AI Chat &amp; Weighted Ranking Engine (local + keyless fallback)</li>
              <li>5-Tool Side-by-Side Comparison &amp; Exports</li>
              <li>All 10 Offline Browser Utilities</li>
              <li>Preset Collections, Import/Export &amp; PWA Offline Mode</li>
            </ul>
            <button class="btn btn-primary btn-sm" type="button" data-nav="discover">Start Using Free</button>
          </article>
          <article class="plan-card">
            <span class="badge badge-license" style="align-self:flex-start;">Open Source · MIT</span>
            <h4>Self-Hosted / Campus</h4>
            <div class="plan-price">₹0 <span>/ run locally</span></div>
            <ul class="cap-list">
              <li>Zero-dependency Node.js server (<code>node server.js</code>)</li>
              <li>Hourly automated URL verification &amp; Atom/HN sync</li>
              <li>Works offline on school/lab LAN with Ollama local LLM</li>
              <li>No accounts, trackers, or external database required</li>
            </ul>
            <button class="btn btn-sm" type="button" data-nav="status">Open Live Monitor</button>
          </article>
          <article class="plan-card">
            <span class="badge badge-gem" style="align-self:flex-start;">Optional BYO Key</span>
            <h4>Power User AI Pool</h4>
            <div class="plan-price">₹0 <span>+ your own free key</span></div>
            <ul class="cap-list">
              <li>Connect personal free-tier Gemini, Groq, OpenRouter, or SambaNova keys</li>
              <li>Keys stay strictly on your local server (blocked from HTTP)</li>
              <li>Auto-rotates on HTTP 429/401/5xx or timeouts</li>
              <li>Instant fallback to deterministic local engine anytime</li>
            </ul>
            <button class="btn btn-sm" type="button" data-nav="status">Configure Keys</button>
          </article>
        </div>
      </div>

      <!-- How It Benefits You / Real Value & Profit (Savings) -->
      <div class="surface-card mb-sm">
        <span class="section-eyebrow">Real-World Value, Benefits &amp; Cost Savings</span>
        <h3 style="font-family:var(--font-serif);font-size:24px;margin:0 0 12px;">How UTKARSH Benefits You (Zero Fake "Profit" Promises)</h3>
        <div class="benefits-grid">
          <div class="note-box is-pro">
            <strong>Direct Financial Savings</strong>
            <p>Replacing common paid subscriptions (Adobe Creative Cloud, Acrobat Pro, MS 365, Notion Plus, 1Password, TeamViewer) can save roughly <strong>\$600–\$1,000+ / year (₹50,000–₹84,000+ / yr)</strong> depending on plan pricing.</p>
          </div>
          <div class="note-box is-pro">
            <strong>Time &amp; Research Value</strong>
            <p>Stop chasing malware-ridden download aggregators. Official links, live HTTP checks, OS package commands (<code>winget</code>, <code>brew</code>, <code>flatpak</code>), and AI rankings put real options in front of you in seconds.</p>
          </div>
          <div class="note-box is-pro">
            <strong>Privacy &amp; Digital Sovereignty</strong>
            <p>Prefer offline-first, open-source, auditable software with transparent license families (MIT/Apache/GPL) and zero forced cloud lock-in.</p>
          </div>
          <div class="note-box is-con">
            <strong>Honest Trade-Off Note</strong>
            <p>UTKARSH creates savings &amp; productivity gains — not guaranteed business income. Some open-source tools have steeper learning curves or lack vendor phone support, documented honestly under each tool's caveat.</p>
          </div>
        </div>
      </div>

      <!-- Guide, Examples & Interactive Help FAQ -->
      <div class="feed-grid-2 mb-sm">
        <div class="surface-card">
          <span class="section-eyebrow">Quick Start Guide &amp; Examples</span>
          <h3 style="font-family:var(--font-serif);font-size:22px;margin:0 0 10px;">How To Get The Most Out Of UTKARSH</h3>
          <ol style="padding-left:18px;font-size:14px;line-height:1.7;margin:0;color:var(--ink);">
            <li><strong>Smart Search (with Typo Tolerance):</strong> Type <code>"photshoop"</code>, <code>"acrobat"</code>, or <code>"offline ai"</code> in Discover or press <kbd>Ctrl</kbd>+<kbd>K</kbd>.</li>
            <li><strong>AI Advisor Chat:</strong> Ask <em>"lightweight free offline Photoshop alternative for Windows 8GB RAM"</em> or <em>"Why does HTTP 403 show partially verified?"</em></li>
            <li><strong>Compare Up to 5 Tools:</strong> Click the compare icon on 2–5 cards, then toggle <em>Highlight Differences</em> and export Markdown/JSON.</li>
            <li><strong>Preset Collections:</strong> Open <em>Stack</em> and load <em>Student Productivity</em> or <em>Privacy-First Setup</em> in one click, then export install scripts.</li>
            <li><strong>Preview Everything:</strong> Click <em>Preview</em> or <em>Details</em> on any tool, Awesome List, or Free Web item before leaving the site.</li>
          </ol>
        </div>

        <div class="surface-card">
          <span class="section-eyebrow">Help &amp; FAQ</span>
          <h3 style="font-family:var(--font-serif);font-size:22px;margin:0 0 10px;">Common Questions</h3>
          <details class="faq-item" open>
            <summary>Does "Verified" mean a security audit was completed?</summary>
            <p>No. HTTP verification confirms the official URL responded over HTTP/HTTPS. Security audits, checksums, and CVEs are marked <em>Unknown</em> unless genuinely sourced.</p>
          </details>
          <details class="faq-item">
            <summary>Why is HTTP 403 labeled "Partially Verified" instead of Offline?</summary>
            <p>Cloudflare/WAF bot protection often returns 403/429/503 to automated probes even while working normally in a regular browser.</p>
          </details>
          <details class="faq-item">
            <summary>Are the 10 Lab tools truly offline and private?</summary>
            <p>Yes — JSON, Base64, SHA/UUID/Password, Markdown, Regex, Image Compressor, Diff, Contrast, JWT Decoder, and CLI Builder all run in your browser memory.</p>
          </details>
          <details class="faq-item">
            <summary>Does decoding a JWT verify its signature?</summary>
            <p>No. The JWT tool decodes Base64URL header/payload locally so you can inspect claims, but never verifies cryptographic signatures.</p>
          </details>
        </div>
      </div>

      <!-- Submit a Tool Form (Honest mailto draft — zero backend, works on static hosts) -->
      <div class="surface-card mt-md" id="submitToolCard">
        <span class="section-eyebrow">Community Contributions</span>
        <h3 style="font-family:var(--font-serif);font-size:22px;margin:0 0 6px;">Submit a Free Tool</h3>
        <p class="muted-note" style="margin:0 0 12px;">Know a great free, open-source app that helps Indian students? Submit it below — opens a pre-filled email draft to <strong>${CONTACT_EMAIL}</strong> (no server, zero tracking).</p>
        <form id="submitToolForm" class="contact-form">
          <div class="feed-grid-2">
            <div><label class="field-label" for="stName">Tool Name</label><input id="stName" class="text-input" required placeholder="e.g. Obsidian / SumatraPDF" /></div>
            <div><label class="field-label" for="stUrl">Official Website or GitHub URL</label><input id="stUrl" type="url" class="text-input" required placeholder="https://example.org" /></div>
          </div>
          <div class="feed-grid-2 mt-sm">
            <div><label class="field-label" for="stPlatform">Best Device / Platform</label>
              <select id="stPlatform" class="select-input">
                <option value="Windows">Windows PC</option>
                <option value="Android">Android Phone</option>
                <option value="Linux">Linux</option>
                <option value="macOS">macOS</option>
                <option value="Web">Web Browser</option>
                <option value="Cross-platform">Cross-platform</option>
              </select>
            </div>
            <div><label class="field-label" for="stLicense">License / Cost</label><input id="stLicense" class="text-input" placeholder="e.g. MIT, GPL-3.0, Free forever" /></div>
          </div>
          <label class="field-label mt-sm" for="stWhy">Why should students use it?</label>
          <textarea id="stWhy" class="textarea-input" rows="2" required placeholder="Lightweight, offline, replaces paid app…"></textarea>
          <div class="flex-row mt-sm">
            <button class="btn btn-primary btn-sm" type="submit">Submit via Email Draft</button>
          </div>
        </form>
      </div>

      <!-- Local-Only Zero-Tracking Analytics Summary -->
      <div class="surface-card mt-md" id="privacySummaryCard">
        <span class="section-eyebrow">Privacy Policy &amp; Local-Only Analytics</span>
        <h3 style="font-family:var(--font-serif);font-size:20px;margin:0 0 8px;">Your Data Stays on Your Device</h3>
        <p class="muted-note" style="margin:0 0 10px;">UTKARSH uses <strong>zero cookies, zero ad pixels, and zero third-party analytics</strong>. Saved lists, settings, and the visit counter below live strictly inside your own browser's local storage. Optional API keys use <code>sessionStorage</code> and clear when you close the tab.</p>
        <div class="flex-row">
          <span class="badge badge-license" id="localVisitCount">Visits on this device: —</span>
          <button class="btn btn-sm btn-ghost" type="button" id="resetLocalAnalyticsBtn">Reset Local Counter</button>
        </div>
      </div>

      <!-- Contact Form (Honest mailto draft — no fake backend email sender) -->
      <div class="surface-card">
        <span class="section-eyebrow">Contact &amp; Feedback</span>
        <h3 style="font-family:var(--font-serif);font-size:22px;margin:0 0 6px;">Contact UTKARSH</h3>
        <p class="muted-note" style="margin:0 0 12px;">Direct Gmail: <a href="mailto:${CONTACT_EMAIL}"><strong>${CONTACT_EMAIL}</strong></a> · Platform ID: <code>${PLATFORM_ID}</code></p>
        <form id="contactDraftForm" class="contact-form">
          <div class="feed-grid-2">
            <div><label class="field-label" for="ctName">Your Name</label><input id="ctName" class="text-input" required placeholder="e.g. Alex" /></div>
            <div><label class="field-label" for="ctTopic">Topic</label>
              <select id="ctTopic" class="select-input">
                <option value="Suggest a Free Tool">Suggest a Free / Open-Source Tool</option>
                <option value="Report Broken Link / Bug">Report a Broken Link or Bug</option>
                <option value="AI Ranking Feedback">AI Ranking / Accuracy Feedback</option>
                <option value="General Inquiry">General Question</option>
              </select>
            </div>
          </div>
          <label class="field-label mt-sm" for="ctMsg">Message</label>
          <textarea id="ctMsg" class="textarea-input" rows="3" required placeholder="Write your message, tool URL, or bug details…"></textarea>
          <p class="muted-note mt-sm" style="margin-bottom:8px;">Honest note: No backend email server is used (zero third-party tracking). Submitting opens a pre-filled draft in your email app addressed to ${CONTACT_EMAIL}.</p>
          <div class="flex-row">
            <button class="btn btn-primary btn-sm" type="submit">Open Email Draft (mailto:)</button>
            <button class="btn btn-sm" type="button" id="copyContactTemplateBtn">Copy Message &amp; Gmail</button>
          </div>
        </form>
      </div>
    `;

    wrap.querySelector('#copyContactEmailBtn')?.addEventListener('click', () => {
      navigator.clipboard?.writeText(CONTACT_EMAIL).then(() => window.UTKARSH_TOAST?.(`Copied ${CONTACT_EMAIL}`)).catch(() => {});
    });
    wrap.querySelectorAll('[data-about-preview]').forEach(btn => {
      btn.addEventListener('click', () => {
        const t = (window.UTKARSH_TOOLS || []).find(x => x.id === btn.dataset.aboutPreview);
        if (t) openQuickPreview({ kind: 'tool', tool: t });
      });
    });
    wrap.querySelectorAll('[data-nav]').forEach(btn => btn.addEventListener('click', () => window.UTKARSH_SWITCH_VIEW?.(btn.dataset.nav)));
    wrap.querySelector('#contactDraftForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = wrap.querySelector('#ctName').value.trim();
      const topic = wrap.querySelector('#ctTopic').value;
      const msg = wrap.querySelector('#ctMsg').value.trim();
      const subject = `[UTKARSH] ${topic} — from ${name}`;
      const body = `Hi Utkarsh,\n\n${msg}\n\n— ${name}\n(Sent from ${PLATFORM_ID})`;
      location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      window.UTKARSH_TOAST?.('Opening email client draft…');
    });
    wrap.querySelector('#submitToolForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = wrap.querySelector('#stName').value.trim();
      const url = wrap.querySelector('#stUrl').value.trim();
      const plat = wrap.querySelector('#stPlatform').value;
      const lic = wrap.querySelector('#stLicense').value.trim() || 'Unknown';
      const why = wrap.querySelector('#stWhy').value.trim();
      const subject = `[UTKARSH Submit Tool] ${name}`;
      const body = `Tool Name: ${name}\nOfficial URL: ${url}\nPlatform: ${plat}\nLicense/Cost: ${lic}\nWhy students need it: ${why}\n\n(From ${PLATFORM_ID})`;
      location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      window.UTKARSH_TOAST?.('Opening tool submission email draft…');
    });
    const ANALYTICS_KEY = 'utkarsh_local_analytics_v1';
    const visitsEl = wrap.querySelector('#localVisitCount');
    try {
      const a = JSON.parse(localStorage.getItem(ANALYTICS_KEY) || '{"visits":0}');
      a.visits = Number(a.visits || 0) + 1;
      a.lastVisit = new Date().toISOString().slice(0, 10);
      localStorage.setItem(ANALYTICS_KEY, JSON.stringify(a));
      if (visitsEl) visitsEl.textContent = `Visits on this device: ${a.visits} (last: ${a.lastVisit})`;
    } catch {}
    wrap.querySelector('#resetLocalAnalyticsBtn')?.addEventListener('click', () => {
      try { localStorage.removeItem(ANALYTICS_KEY); } catch {}
      if (visitsEl) visitsEl.textContent = 'Visits on this device: 0';
      window.UTKARSH_TOAST?.('Local visit counter reset.');
    });
    wrap.querySelector('#copyContactTemplateBtn')?.addEventListener('click', () => {
      const msg = wrap.querySelector('#ctMsg').value.trim() || '(Your message)';
      const txt = `To: ${CONTACT_EMAIL}\nSubject: [UTKARSH v4] Feedback\n\n${msg}`;
      navigator.clipboard?.writeText(txt).then(() => window.UTKARSH_TOAST?.('Message draft copied')).catch(() => {});
    });
  }

  applySettings();
  document.addEventListener('DOMContentLoaded', () => {
    applySettings();
    init3DTilt();
  });

  window.UTKARSH_SETTINGS = {
    get: () => settings,
    getNormalizedWeights,
    setTheme: (t) => { settings.theme = t === 'contrast' ? 'contrast' : 'dark'; saveSettings(); },
    toggleTheme: () => { settings.theme = settings.theme === 'contrast' ? 'dark' : 'contrast'; saveSettings(); },
    renderSettingsView,
    renderAboutView,
    openQuickPreview,
    CONTACT_EMAIL,
    PLATFORM_ID
  };
})();
