/* ==========================================================================
   UTKARSH v2 — Crisp Inline SVG Icon System & Category Visual Tints
   Zero external icon CDN requests; works 100% offline in any browser.
   ========================================================================== */

(function () {
  const PATHS = {
    'file-transfer': '<path d="M17 3l4 4-4 4"/><path d="M3 7h18"/><path d="M7 21l-4-4 4-4"/><path d="M21 17H3"/>',
    'pdf-docs': '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8M8 17h5"/>',
    'media-creative': '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>',
    'audio-music': '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
    'dev-tools': '<path d="m16 18 6-6-6-6"/><path d="m8 6-6 6 6 6"/>',
    'cli-terminal': '<polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/>',
    'productivity': '<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
    'privacy-security': '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
    'system-utils': '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>',
    'self-hosted': '<rect x="2" y="3" width="20" height="8" rx="2"/><rect x="2" y="13" width="20" height="8" rx="2"/><circle cx="6" cy="7" r="1" fill="currentColor"/><circle cx="6" cy="17" r="1" fill="currentColor"/>',
    'ai-local': '<path d="M12 2a4 4 0 0 1 4 4v1a3 3 0 0 1 3 3v1a2 2 0 0 1 2 2 2 2 0 0 1-2 2v1a3 3 0 0 1-3 3v1a4 4 0 0 1-8 0v-1a3 3 0 0 1-3-3v-1a2 2 0 0 1-2-2 2 2 0 0 1 2-2v-1a3 3 0 0 1 3-3V6a4 4 0 0 1 4-4z"/>',
    'web-utilities': '<circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
    'learning-lists': '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
    'science-data': '<path d="M9 3h6M10 3v6l-5.5 9.5A2 2 0 0 0 6.2 21h11.6a2 2 0 0 0 1.7-2.5L14 9V3"/><path d="M7 16h10"/>',
    'hardware-maker': '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
    'android-foss': '<rect x="6" y="2" width="12" height="20" rx="3"/><line x1="11" y1="18" x2="13" y2="18"/>',
    // UI utility icons
    'spark': '<path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z"/>',
    'shield-check': '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
    'refresh': '<path d="M21 12a9 9 0 1 1-2.64-6.36"/><polyline points="21 3 21 9 15 9"/>',
    'activity': '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>',
    'gem': '<path d="M6 3h12l4 6-10 12L2 9z"/><path d="M2 9h20"/><path d="M12 21L8 9l4-6 4 6z"/>',
    'star': '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
    'github': '<path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/>',
    'cpu': '<rect x="5" y="5" width="14" height="14" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v4M15 1v4M9 19v4M15 19v4M1 9h4M1 15h4M19 9h4M19 15h4"/>',
    'check-circle': '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
    'alert': '<path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
    'clock': '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    'bolt': '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
    'layers': '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
    'bookmark': '<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>',
    'compare': '<path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>',
    'external': '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>'
  };

  // Muted archival palette tints (zero neon, zero purple-on-dark)
  const TINTS = {
    'file-transfer': ['#0F5C4D', 'rgba(15,92,77,0.11)'],
    'pdf-docs': ['#9E3528', 'rgba(158,53,40,0.11)'],
    'media-creative': ['#96550A', 'rgba(150,85,10,0.11)'],
    'audio-music': ['#8C4D27', 'rgba(140,77,39,0.11)'],
    'dev-tools': ['#225478', 'rgba(34,84,120,0.11)'],
    'cli-terminal': ['#2F4F4F', 'rgba(47,79,79,0.12)'],
    'productivity': ['#3E6B48', 'rgba(62,107,72,0.11)'],
    'privacy-security': ['#1F5947', 'rgba(31,89,71,0.12)'],
    'system-utils': ['#525860', 'rgba(82,88,96,0.11)'],
    'self-hosted': ['#245C66', 'rgba(36,92,102,0.11)'],
    'ai-local': ['#0F5C4D', 'rgba(15,92,77,0.12)'],
    'web-utilities': ['#2B5D7A', 'rgba(43,93,122,0.11)'],
    'learning-lists': ['#7D5A1F', 'rgba(125,90,31,0.11)'],
    'science-data': ['#2A5D4E', 'rgba(42,93,78,0.12)'],
    'hardware-maker': ['#80462C', 'rgba(128,70,44,0.11)'],
    'android-foss': ['#2E6B4E', 'rgba(46,107,78,0.12)']
  };

  function svg(name, size = 16, cls = '') {
    const body = PATHS[name] || PATHS['spark'];
    return `<svg class="u-icon ${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  }

  function categoryBadge(catId, size = 34) {
    const [fg, bg] = TINTS[catId] || TINTS['dev-tools'];
    return `<span class="cat-icon-tile" style="--tile-fg:${fg};--tile-bg:${bg};width:${size}px;height:${size}px;" aria-hidden="true">${svg(catId, Math.round(size * 0.5))}</span>`;
  }

  // Brand-inspired preferred icon color pairs for flagship tools (instant visual ID)
  const TOOL_ICON_BRAND = {
    blender: ['#ea7600', '#265787'],
    signal: ['#3a76f0', '#00f0ff'],
    wireguard: ['#c0392b', '#ff4757'],
    vaultwarden: ['#175ddc', '#00f0ff'],
    bitwarden: ['#175ddc', '#00d2ff'],
    keepassxc: ['#6cac4d', '#00ff9f'],
    neovim: ['#57a143', '#38bdf8'],
    helix: ['#6d28d9', '#f472b6'],
    zed: ['#084ccf', '#00f0ff'],
    vscodium: ['#2f80ed', '#56ccf2'],
    grafana: ['#f46800', '#fcee0a'],
    prometheus: ['#e6522c', '#fcee0a'],
    supabase: ['#3ecf8e', '#0f766e'],
    appwrite: ['#f02e65', '#ff7eb3'],
    podman: ['#892ca0', '#00f0ff'],
    caddy: ['#1f88c0', '#00ff9f'],
    obsidian: ['#7c3aed', '#a78bfa'],
    logseq: ['#85c8c8', '#38bdf8'],
    vlc: ['#ff8800', '#fcee0a'],
    obs: ['#6b7280', '#38bdf8'],
    godot: ['#478cbf', '#00f0ff'],
    krita: ['#e040fb', '#00f0ff'],
    inkscape: ['#1f2937', '#00f0ff'],
    gimp: ['#9ca3af', '#f59e0b'],
    ffmpeg: ['#007808', '#00ff9f'],
    'stirling-pdf': ['#e11d48', '#f59e0b'],
    sumatrapdf: ['#eab308', '#f97316'],
    ollama: ['#e2e8f0', '#00f0ff'],
    librewolf: ['#00acff', '#6366f1'],
    'mullvad-browser': ['#fcee0a', '#294d73'],
    gnupg: ['#0093dd', '#00f0ff'],
    picocrypt: ['#00f0ff', '#a855f7'],
    trivy: ['#1904da', '#00f0ff'],
    semgrep: ['#2cbba0', '#00ff9f'],
    n8n: ['#ea4b71', '#fcee0a'],
    nextcloud: ['#0082c9', '#00f0ff'],
    immich: ['#4250af', '#f43f5e'],
    jellyfin: ['#aa5cc3', '#00a4dc'],
    digikam: ['#0ea5e9', '#a855f7'],
    wezterm: ['#4e49ee', '#00f0ff'],
    alacritty: ['#f46d01', '#fcee0a'],
    '7zip': ['#16a34a', '#fcee0a'],
    localsend: ['#0d9488', '#00f0ff'],
    syncthing: ['#0891b2', '#38bdf8'],
    bruno: ['#f4a261', '#fcee0a'],
    hoppscotch: ['#10b981', '#00f0ff']
  };

  function toolAvatar(tool, size = 46) {
    const brand = TOOL_ICON_BRAND[tool.id];
    const [sc1, sc2] = SKETCH_COLORS[tool.category] || ['#00f0ff', '#fcee0a'];
    const c1 = brand ? brand[0] : sc1;
    const c2 = brand ? brand[1] : sc2;
    const iconName = PATHS[tool.icon] ? tool.icon : (PATHS[tool.category] ? tool.category : 'spark');
    return `<span class="tool-avatar is-3d-icon" style="--ic-1:${c1};--ic-2:${c2};--tile-fg:${c2};--tile-bg:${c1};width:${size}px;height:${size}px;" aria-hidden="true">${svg(iconName, Math.round(size * 0.54))}</span>`;
  }

  function listIcon(id, size = 28) {
    const map = {
      sindresorhus: 'learning-lists',
      'free-for-dev': 'self-hosted',
      'public-apis': 'web-utilities',
      selfhosted: 'self-hosted',
      privacy: 'privacy-security',
      books: 'learning-lists',
      definitive: 'gem',
      useful: 'spark',
      'android-foss': 'android-foss',
      hardware: 'hardware-maker'
    };
    const key = map[id] || 'learning-lists';
    const [fg, bg] = TINTS[key] || TINTS['learning-lists'];
    return `<span class="cat-icon-tile" style="--tile-fg:${fg};--tile-bg:${bg};width:${size}px;height:${size}px;" aria-hidden="true">${svg(key, Math.round(size * 0.52))}</span>`;
  }

  // Rich multi-color blueprint/sketch palette per category
  const SKETCH_COLORS = {
    'file-transfer': ['#0f766e', '#22d3ee', 'Transfer'],
    'pdf-docs': ['#be123c', '#f59e0b', 'Docs & PDF'],
    'media-creative': ['#7c3aed', '#f43f5e', 'Creative'],
    'audio-music': ['#c2410c', '#ec4899', 'Audio'],
    'dev-tools': ['#2563eb', '#06b6d4', 'Dev Tools'],
    'cli-terminal': ['#0f766e', '#6366f1', 'Terminal'],
    'productivity': ['#15803d', '#14b8a6', 'Productivity'],
    'privacy-security': ['#0f5c4d', '#8b5cf6', 'Security'],
    'system-utils': ['#475569', '#0ea5e9', 'System'],
    'self-hosted': ['#0369a1', '#10b981', 'Self-Hosted'],
    'ai-local': ['#6d28d9', '#06b6d4', 'AI & Local'],
    'web-utilities': ['#0284c7', '#8b5cf6', 'Web Apps'],
    'learning-lists': ['#b45309', '#ec4899', 'Knowledge'],
    'science-data': ['#047857', '#3b82f6', 'Data & Sci'],
    'hardware-maker': ['#9a3412', '#eab308', 'Hardware'],
    'android-foss': ['#16a34a', '#06b6d4', 'Android FOSS']
  };

  const SKETCH_ART = {
    'privacy-security': '<path d="M18 36l14-8 14 8v14c0 11-7 19-14 23-7-4-14-12-14-23z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M26 48l5 5 10-11" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="72" cy="24" r="10" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 3"/><line x1="60" y1="42" x2="96" y2="42" stroke="currentColor" stroke-width="1.5" stroke-dasharray="4 4"/><line x1="60" y1="54" x2="88" y2="54" stroke="currentColor" stroke-width="1.5"/>',
    'media-creative': '<rect x="14" y="20" width="38" height="28" rx="4" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="26" cy="30" r="4" fill="currentColor" opacity="0.5"/><path d="M14 44l12-10 10 8 8-6 8 8" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M62 24c10 0 18 14 28 14" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="62" cy="24" r="3" fill="currentColor"/><circle cx="90" cy="38" r="3" fill="currentColor"/>',
    'dev-tools': '<path d="M24 28l-10 12 10 12M40 28l10 12-10 12M35 24l-6 32" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="72" cy="28" r="4" fill="currentColor" opacity="0.7"/><circle cx="88" cy="40" r="4" fill="currentColor" opacity="0.5"/><circle cx="72" cy="52" r="4" fill="currentColor" opacity="0.7"/><path d="M72 28l16 12-16 12" fill="none" stroke="currentColor" stroke-width="1.5"/>',
    'cli-terminal': '<rect x="12" y="18" width="84" height="44" rx="5" fill="none" stroke="currentColor" stroke-width="1.8"/><polyline points="22,34 30,40 22,46" fill="none" stroke="currentColor" stroke-width="2"/><line x1="36" y1="46" x2="54" y2="46" stroke="currentColor" stroke-width="2"/><polyline points="62,48 70,38 78,42 88,28" fill="none" stroke="currentColor" stroke-width="1.8"/>',
    'self-hosted': '<rect x="16" y="18" width="46" height="16" rx="3" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="16" y="42" width="46" height="16" rx="3" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="24" cy="26" r="2.2" fill="currentColor"/><circle cx="24" cy="50" r="2.2" fill="currentColor"/><path d="M70 30c8 0 14 6 14 14M70 38c4 0 6 2 6 6" fill="none" stroke="currentColor" stroke-width="1.8"/>',
    'ai-local': '<circle cx="26" cy="30" r="5" fill="currentColor" opacity="0.65"/><circle cx="26" cy="52" r="5" fill="currentColor" opacity="0.65"/><circle cx="56" cy="22" r="5" fill="currentColor" opacity="0.45"/><circle cx="56" cy="41" r="6" fill="currentColor" opacity="0.85"/><circle cx="56" cy="58" r="5" fill="currentColor" opacity="0.45"/><circle cx="86" cy="41" r="5" fill="currentColor" opacity="0.7"/><path d="M26 30L56 22M26 30L56 41M26 52L56 41M26 52L56 58M56 22L86 41M56 41L86 41M56 58L86 41" stroke="currentColor" stroke-width="1.3" opacity="0.75"/>',
    'audio-music': '<rect x="16" y="34" width="6" height="20" rx="3" fill="currentColor" opacity="0.6"/><rect x="28" y="22" width="6" height="36" rx="3" fill="currentColor" opacity="0.8"/><rect x="40" y="30" width="6" height="24" rx="3" fill="currentColor" opacity="0.5"/><rect x="52" y="16" width="6" height="44" rx="3" fill="currentColor" opacity="0.9"/><rect x="64" y="28" width="6" height="28" rx="3" fill="currentColor" opacity="0.6"/><rect x="76" y="24" width="6" height="34" rx="3" fill="currentColor" opacity="0.75"/><rect x="88" y="36" width="6" height="16" rx="3" fill="currentColor" opacity="0.45"/>',
    'pdf-docs': '<path d="M20 16h26l12 12v34H20z" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M46 16v12h12" fill="none" stroke="currentColor" stroke-width="1.6"/><line x1="28" y1="38" x2="48" y2="38" stroke="currentColor" stroke-width="1.8"/><line x1="28" y1="46" x2="48" y2="46" stroke="currentColor" stroke-width="1.5"/><line x1="28" y1="54" x2="40" y2="54" stroke="currentColor" stroke-width="1.5"/><circle cx="78" cy="40" r="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="4 3"/>',
    'science-data': '<polyline points="16,54 32,38 46,44 64,22 80,30 96,16" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="32" cy="38" r="3" fill="currentColor"/><circle cx="64" cy="22" r="3" fill="currentColor"/><circle cx="96" cy="16" r="3" fill="currentColor"/><line x1="16" y1="58" x2="98" y2="58" stroke="currentColor" stroke-width="1.2" opacity="0.5"/>',
    'default': '<polygon points="34,16 52,28 52,50 34,62 16,50 16,28" fill="none" stroke="currentColor" stroke-width="1.8"/><line x1="16" y1="28" x2="34" y2="39" stroke="currentColor" stroke-width="1.4"/><line x1="52" y1="28" x2="34" y2="39" stroke="currentColor" stroke-width="1.4"/><line x1="34" y1="39" x2="34" y2="62" stroke="currentColor" stroke-width="1.4"/><circle cx="78" cy="38" r="16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-dasharray="4 4"/><circle cx="78" cy="38" r="5" fill="currentColor" opacity="0.65"/>'
  };

  function cardSketch(catId, isNew = false, labelOverride = null) {
    const [c1, c2, label] = SKETCH_COLORS[catId] || ['#0f5c4d', '#6d3fc0', 'Open Tool'];
    const art = SKETCH_ART[catId] || SKETCH_ART['default'];
    const shownLabel = labelOverride || label;
    return `
      <div class="card-sketch-banner" style="--sk-c1:${c1};--sk-c2:${c2};" aria-hidden="true">
        <span class="card-sketch-label">${shownLabel}</span>
        ${isNew ? '<span class="badge-new-v6">NEW · V6V</span>' : ''}
        <svg class="card-sketch-svg" viewBox="0 0 112 72" fill="none" preserveAspectRatio="xMidYMid meet">${art}</svg>
      </div>
    `;
  }

  function escIcon(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function hashStr(str) {
    let h = 0;
    for (let i = 0; i < str.length; i++) h = ((h << 5) - h + str.charCodeAt(i)) | 0;
    return Math.abs(h);
  }

  function toolInitials(name) {
    const clean = String(name || 'U').replace(/[^A-Za-z0-9\s-]/g, ' ').trim();
    const parts = clean.split(/[\s-]+/).filter(Boolean);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return clean.slice(0, 2).toUpperCase();
  }

  // Interactive, tool-specific mini-UI visual preview stage so every tool is
  // instantly recognizable, understandable, premium, and inviting to try.
  function toolVisualStage(tool) {
    const [c1, c2, catLabel] = SKETCH_COLORS[tool.category] || ['#00f0ff', '#fcee0a', 'Open Tool'];
    const h = hashStr(tool.id || tool.name || 'tool');
    const initials = escIcon(toolInitials(tool.name));
    const safeCat = escIcon(catLabel);
    const shortName = escIcon(String(tool.name || '').split('(')[0].trim());
    const firstCap = escIcon((tool.capabilities && tool.capabilities[0]) || tool.bestFor || tool.tagline || '');
    const cliRaw = tool.cli?.winget || tool.cli?.brew || tool.cli?.apt || tool.cli?.flatpak || '';
    const cmdPreview = escIcon(
      cliRaw
        ? (tool.cli?.brew || tool.cli?.apt || `install ${cliRaw}`).slice(0, 28)
        : (tool.repo ? `gh ${tool.repo.split('/')[1] || tool.id}` : `open ${tool.id}`)
    );

    let miniScene = '';
    const cat = tool.category;
    if (cat === 'cli-terminal' || cat === 'dev-tools') {
      miniScene = `
        <div class="tvs-term">
          <div class="tvs-term-bar"><i></i><i></i><i></i><span>${shortName}</span></div>
          <div class="tvs-term-body">$ ${cmdPreview}<span class="tvs-cursor">▌</span></div>
        </div>`;
    } else if (cat === 'privacy-security') {
      miniScene = `
        <div class="tvs-radar">
          <span class="tvs-ring"></span>
          <span class="tvs-sweep"></span>
          <span class="tvs-core-hex">${svg('privacy-security', 18)}</span>
          <div class="tvs-meta-tag">${tool.offline ? 'E2EE · LOCAL' : 'SHIELDED'}</div>
        </div>`;
    } else if (cat === 'audio-music') {
      const bars = [0,1,2,3,4,5,6,7,8].map(i => `<i style="--bh:${28 + ((h + i * 19) % 62)}%;--bd:${i * 90}ms;"></i>`).join('');
      miniScene = `<div class="tvs-wave">${bars}</div>`;
    } else if (cat === 'media-creative') {
      miniScene = `
        <div class="tvs-layers">
          <span class="tvs-layer l1"></span>
          <span class="tvs-layer l2"></span>
          <span class="tvs-layer l3">${svg('media-creative', 15)}</span>
          <span class="tvs-timeline"><i></i></span>
        </div>`;
    } else if (cat === 'ai-local') {
      miniScene = `
        <div class="tvs-neural">
          <span class="tvs-node n1"></span>
          <span class="tvs-node n2"></span>
          <span class="tvs-node n3"></span>
          <span class="tvs-node n4"></span>
          <span class="tvs-pulse-line"></span>
          <div class="tvs-ai-chip">LOCAL AI</div>
        </div>`;
    } else if (cat === 'self-hosted' || cat === 'system-utils') {
      const bars = [0,1,2,3,4,5,6].map(i => `<i style="--bh:${32 + ((h + i * 23) % 60)}%;--bd:${i * 110}ms;"></i>`).join('');
      miniScene = `
        <div class="tvs-server">
          <div class="tvs-led-row"><span class="tvs-led"></span><span>LIVE</span></div>
          <div class="tvs-bars">${bars}</div>
        </div>`;
    } else if (cat === 'file-transfer') {
      miniScene = `
        <div class="tvs-transfer">
          <span class="tvs-dev">PC</span>
          <span class="tvs-arc"><i class="tvs-pkt"></i></span>
          <span class="tvs-dev">DEV</span>
        </div>`;
    } else if (cat === 'pdf-docs' || cat === 'productivity' || cat === 'learning-lists') {
      miniScene = `
        <div class="tvs-pages">
          <span class="tvs-pg p1"></span>
          <span class="tvs-pg p2"></span>
          <span class="tvs-pg p3"><i></i><i></i><i></i></span>
        </div>`;
    } else {
      miniScene = `
        <div class="tvs-chart">
          <svg viewBox="0 0 96 42" fill="none">
            <polyline points="4,36 22,${18 + (h % 14)} 40,${22 + ((h >> 2) % 10)} 58,${10 + ((h >> 3) % 12)} 78,${14 + ((h >> 1) % 8)} 92,6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
            <circle cx="92" cy="6" r="3.2" fill="currentColor"/>
          </svg>
        </div>`;
    }

    return `
      <div class="tool-visual-stage" style="--sk-c1:${c1};--sk-c2:${c2};" data-open-tool="${escIcon(tool.id)}" role="button" tabindex="0" aria-label="Explore ${shortName}">
        <div class="tvs-top-row">
          <span class="tvs-monogram">${initials}</span>
          <span class="tvs-cat-pill">${safeCat}</span>
          ${tool.isNew ? '<span class="badge-new-v6">NEW · V6V</span>' : ''}
        </div>
        <div class="tvs-scene-wrap">${miniScene}</div>
        <div class="tvs-bottom-row">
          <span class="tvs-cap-hint" title="${firstCap}">${firstCap}</span>
          <span class="tvs-try-cta">Try &amp; Inspect →</span>
        </div>
      </div>
    `;
  }

  window.UTKARSH_ICONS = { svg, categoryBadge, toolAvatar, listIcon, cardSketch, toolVisualStage, TINTS, SKETCH_COLORS };
})();
