/* ==========================================================================
   UTKARSH v4 — Search Reasoning, Fuzzy Matcher, Knowledge QA & Weighted Ranker
   Shared isomorphic module (Node.js server.js + Browser!).
   Implements exact transparent customizable weights:
     Compatibility 30% · Features 20% · Privacy/Security 15%
     Maintenance/Reliability 15% · UX 10% · Resource Efficiency 10%
   Never fabricates security audits, CVEs, or live LLM responses.
   ========================================================================== */

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.UTKARSH_REASONER = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  const DEFAULT_WEIGHTS = {
    compatibility: 30,
    features: 20,
    privacy: 15,
    maintenance: 15,
    ux: 10,
    efficiency: 10
  };

  const SYNONYMS = {
    pdf: ['acrobat', 'ilovepdf', 'smallpdf', 'ocr', 'merge', 'split', 'redact', 'scanner', 'pdfsam', 'stirling'],
    photo: ['photoshop', 'lightroom', 'picture', 'raw', 'upscale', 'psd', 'gallery', 'retouch', 'gimp', 'darktable', 'krita', 'photopea'],
    image: ['photoshop', 'upscale', 'webp', 'png', 'svg', 'vector', 'squoosh', 'upscayl', 'inkscape'],
    video: ['premiere', 'filmora', 'trim', 'encode', 'ffmpeg', 'youtube', 'stream', 'obs', 'kdenlive', 'shotcut', 'lossless', 'capcut', 'davinci'],
    audio: ['music', 'podcast', 'audition', 'fl studio', 'daw', 'voice', 'transcribe', 'whisper', 'flac', 'mp3', 'audacity', 'ardour', 'lmms'],
    notes: ['note', 'notion', 'evernote', 'onenote', 'obsidian', 'wiki', 'markdown', 'knowledge', 'journal', 'joplin', 'appflowy', 'zettlr', 'silverbullet', 'logseq'],
    transfer: ['airdrop', 'shareit', 'wetransfer', 'lan', 'wifi', 'p2p', 'localsend', 'croc', 'pairdrop'],
    sync: ['dropbox', 'onedrive', 'google drive', 'mirror', 'syncthing', 'rclone', 'nextcloud'],
    backup: ['acronis', 'backblaze', 'snapshot', 'kopia', 'restic', 'clonezilla', 'restore', 'clone'],
    password: ['1password', 'lastpass', 'dashlane', 'bitwarden', 'keepass', 'vault', '2fa', 'totp', 'passkey', 'aegis'],
    api: ['postman', 'insomnia', 'rest', 'graphql', 'grpc', 'http', 'webhook', 'bruno', 'yaak', 'hoppscotch'],
    code: ['ide', 'vscode', 'sublime', 'git', 'github', 'rust', 'python', 'javascript', 'terminal', 'zed', 'vscodium', 'helix'],
    ai: ['llm', 'gpt', 'chatgpt', 'claude', 'ollama', 'rag', 'whisper', 'transcription', 'chatbot', 'gguf', 'gpt4all'],
    remote: ['teamviewer', 'anydesk', 'parsec', 'rdp', 'vnc', 'rustdesk', 'sunshine'],
    design: ['figma', 'sketch', 'canva', 'ui', 'ux', 'svg', 'vector', 'illustrator', 'diagram', 'flowchart', 'miro', 'lucidchart', 'penpot', 'excalidraw'],
    office: ['microsoft 365', 'word', 'excel', 'powerpoint', 'spreadsheet', 'csv', 'resume', 'latex', 'thesis', 'typst', 'libreoffice', 'onlyoffice'],
    privacy: ['encrypted', 'e2ee', 'zero knowledge', 'tracker', 'anonymous', 'cryptomator', 'veracrypt', 'searxng', 'tor', 'vpn'],
    android: ['f-droid', 'fdroid', 'apk', 'phone', 'mobile', 'obtainium', 'newpipe', 'antennapod', 'fossify'],
    science: ['gis', 'qgis', 'math', 'matlab', 'octave', 'calculator', 'qalculate', 'research', 'citation', 'zotero', 'parquet', 'sql', 'duckdb'],
    hardware: ['pcb', 'kicad', 'electronics', 'arduino', 'cad', '3d print', 'slicer', 'solidworks', 'stl', 'openscad', 'freecad'],
    selfhost: ['docker', 'homelab', 'vps', 'self-hosted', 'selfhost', 'paas', 'heroku', 'firebase', 'monitoring', 'uptime', 'coolify', 'pocketbase'],
    download: ['idm', 'torrent', 'utorrent', 'aria2', 'yt-dlp', 'qbittorrent'],
    student: ['college', 'school', 'thesis', 'study', 'flashcard', 'anki', 'zotero', 'exam', 'resume', 'typst'],
    lightweight: ['low ram', '8gb', '4gb', 'old pc', 'portable', 'tiny', 'low-end', 'low end']
  };

  const DOMAIN_CATEGORIES = {
    pdf: ['pdf-docs'],
    photo: ['media-creative', 'web-utilities'],
    image: ['media-creative', 'web-utilities'],
    video: ['media-creative', 'cli-terminal'],
    audio: ['audio-music', 'ai-local'],
    notes: ['productivity'],
    transfer: ['file-transfer', 'web-utilities'],
    sync: ['file-transfer', 'system-utils'],
    backup: ['system-utils', 'self-hosted'],
    password: ['privacy-security', 'android-foss'],
    api: ['dev-tools'],
    code: ['dev-tools', 'cli-terminal'],
    ai: ['ai-local'],
    remote: ['system-utils'],
    design: ['media-creative', 'web-utilities', 'dev-tools'],
    office: ['pdf-docs', 'productivity'],
    privacy: ['privacy-security', 'android-foss'],
    android: ['android-foss'],
    science: ['science-data', 'dev-tools'],
    hardware: ['hardware-maker', 'media-creative'],
    selfhost: ['self-hosted'],
    download: ['cli-terminal', 'file-transfer'],
    student: ['productivity', 'pdf-docs', 'learning-lists', 'science-data']
  };

  const STOPWORDS = new Set([
    'a', 'an', 'the', 'is', 'are', 'to', 'for', 'of', 'in', 'on', 'with', 'and', 'or', 'i', 'me', 'my', 'we',
    'need', 'want', 'best', 'good', 'free', 'open', 'source', 'software', 'tool', 'tools', 'app', 'apps', 'which',
    'what', 'should', 'use', 'can', 'that', 'this', 'from', 'have', 'like', 'replace', 'alternative', 'instead',
    'give', 'tell', 'rank', 'compare', 'please', 'something', 'about', 'very', 'am', 'be', 'do', 'does', 'editor',
    'edit', 'manager', 'client', 'viewer', 'using', 'ram', 'laptop', 'computer', 'needing', 'run', 'local', 'completely',
    'alternatives'
  ]);

  function normalizeWeights(custom) {
    const src = custom && typeof custom === 'object' ? custom : DEFAULT_WEIGHTS;
    const keys = Object.keys(DEFAULT_WEIGHTS);
    const cleaned = {};
    let sum = 0;
    for (const k of keys) {
      const v = Math.max(0, Number(src[k] ?? DEFAULT_WEIGHTS[k]) || 0);
      cleaned[k] = v;
      sum += v;
    }
    if (sum <= 0) return { ...DEFAULT_WEIGHTS };
    const out = {};
    for (const k of keys) out[k] = cleaned[k] / sum;
    return out;
  }

  function levenshtein(a, b) {
    if (a === b) return 0;
    const al = a.length, bl = b.length;
    if (!al) return bl;
    if (!bl) return al;
    if (Math.abs(al - bl) > 2) return 3;
    const prev = Array.from({ length: bl + 1 }, (_, i) => i);
    for (let i = 1; i <= al; i++) {
      let cur = [i];
      for (let j = 1; j <= bl; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      }
      for (let j = 0; j <= bl; j++) prev[j] = cur[j];
    }
    return prev[bl];
  }

  function fuzzyMatchText(text, token) {
    if (!token || token.length < 4) return false;
    const words = String(text || '').toLowerCase().split(/[^a-z0-9]+/);
    const maxDist = token.length >= 7 ? 2 : 1;
    return words.some(w => w.length >= 3 && Math.abs(w.length - token.length) <= maxDist && levenshtein(w, token) <= maxDist);
  }

  function hasWord(text, phrase) {
    const escaped = String(phrase).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i').test(text);
  }

  function tokenize(text) {
    return String(text || '')
      .toLowerCase()
      .replace(/[^a-z0-9.+_-]+/g, ' ')
      .split(/\s+/)
      .filter(w => w.length > 1 && !STOPWORDS.has(w));
  }

  /* ── Knowledge Base Q&A for Platform, Security, License & Help Questions ─── */
  function answerDirectQuestion(query) {
    const q = String(query || '').trim().toLowerCase();
    if (!q) return null;

    if (/\b(contact|gmail|email|author|creator|owner|reach|support email|feedback)\b/.test(q)) {
      return {
        headline: 'Contact UTKARSH',
        body: 'You can reach UTKARSH directly at **UTKARSHSOLUNKE@gmail.com** (Platform ID: `UTKARSH-OSS-ATLAS-v6V`). Open the **About & Guide** tab for the pre-filled `mailto:` draft composer.',
        nextStep: 'Open About & Guide → Contact section to copy the email or launch a draft.'
      };
    }
    if (/\b(plan|plans|subscription|price|pricing|cost|paid|profit|benefit|how will it benefit|earn)\b/.test(q) && /\b(utkarsh|this app|this site|platform|website)\b/.test(q) || /^(plans?|pricing|subscriptions?|benefits?|profit)\??$/.test(q)) {
      return {
        headline: 'UTKARSH Is Free Forever ($0 / ₹0)',
        body: 'All features — 134+ tools, AI Advisor, 5-tool Comparison, GitHub Hub, 10 offline browser utilities, collections, and live verification — are **₹0 / $0 forever** with zero mandatory accounts or paywalls. The real "profit" is **direct savings & productivity**: replacing paid apps (Adobe CC, Acrobat, MS 365, Notion, 1Password, TeamViewer) can save roughly **$600–$1,000+ / year (₹50,000–₹84,000+ / yr)**, while avoiding unsafe download sites. *(No fake income guarantees.)*',
        nextStep: 'Visit About & Guide for all 3 free deployment tiers (Community, Self-Hosted, BYO Free Key) or Save Money calculator.'
      };
    }
    if (/\b(403|partially verified|waf|bot shield|cloudflare|429|503)\b/.test(q)) {
      return {
        headline: 'Why HTTP 403 Shows "Partially Verified" (Not Offline)',
        body: 'Many official software sites use Cloudflare or WAF bot protection that blocks automated `HEAD`/`GET` scripts with HTTP `401`, `403`, `429`, or `503`. That proves a server responded — it does **not** prove the site is down for real browsers. UTKARSH honestly marks these as **Partially Verified** instead of falsely labeling them offline or online.',
        nextStep: 'Click the official link directly in your browser to confirm access.'
      };
    }
    if (/\b(mit|gpl|agpl|apache|bsd|mpl|copyleft|permissive|license)\b/.test(q) && !/\b(alternative|replace|recommend|best|tool|app)\b/.test(q)) {
      return {
        headline: 'Open-Source License Families Explained',
        body: '**Permissive** (`MIT`, `Apache-2.0`, `BSD`, `ISC`): Very flexible — modify, use commercially, or redistribute with attribution. **Copyleft** (`GPL`, `AGPL`, `LGPL`, `MPL`): Derivatives/modifications must generally remain open-source (AGPL even covers networked SaaS). **Proprietary Freeware**: Gratis to use, source code is closed — inspect license carefully before business use.',
        nextStep: 'Use the License Family filter in Discover to isolate Permissive, Copyleft, or Open Source Only tools.'
      };
    }
    if (/\b(jwt|signature|verify token|decode jwt)\b/.test(q)) {
      return {
        headline: 'JWT Decoding vs Signature Verification',
        body: 'The built-in **Lab → JWT Decoder** only decodes the Base64URL header and payload in your browser memory so you can inspect claims (`sub`, `exp`, `iat`). It **never** verifies the cryptographic signature — never trust an unverified JWT for authentication.',
        nextStep: 'Use server-side libraries with explicit expected algorithms to verify JWT signatures.'
      };
    }
    if (/\b(how to run|start server|install utkarsh|node server|localhost|port 8080|shortcuts?|keyboard)\b/.test(q)) {
      return {
        headline: 'Running UTKARSH Locally & Keyboard Shortcuts',
        body: 'Extract the ZIP, open a terminal inside `utkarsh/`, and run `node server.js` (zero `npm install` needed; Node 18+). Open `http://127.0.0.1:8080`. Run `npm test` for automated checks and `node scripts/verify-catalog.js` to refresh live URL health. Shortcuts: **Ctrl+K** opens quick search, **/** focuses Discover search, **Esc** closes drawers/modals.',
        nextStep: 'Visit About & Guide for step-by-step usage examples and FAQ.'
      };
    }
    if (/\b(github rate limit|rate limit|60 requests|api limit)\b/.test(q)) {
      return {
        headline: 'GitHub REST API Rate Limits & Zero-Quota Fallbacks',
        body: 'Unauthenticated `api.github.com` requests are capped at **60/hour per IP**. When exhausted, UTKARSH refuses to invent star counts or commit dates — instead it gracefully falls back to **GitHub Atom release feeds** and **`raw.githubusercontent.com`** README fetches, while labeling cached data clearly.',
        nextStep: 'Open GitHub Hub to browse the 10 curated Awesome Lists or load raw READMEs without REST quota limits.'
      };
    }
    if (/\b(sound|audio|volume|mute|3d|tilt|theme|dark mode|contrast|weights?|settings?)\b/.test(q) && /\b(how|change|turn off|mute|disable|enable|where|utkarsh)\b/.test(q)) {
      return {
        headline: 'Customize Sound, Theme, 3D VFX & AI Weights',
        body: 'Open the **Settings** tab in the top navigation bar to toggle **UI Click Sounds & Volume**, **Theme** (Light / Obsidian Dark / High-Contrast), **3D Card Tilt & Ambient Glow**, **Card Density**, **Animations**, and **custom AI ranking weights** (defaulting to 30% Compatibility, 20% Features, 15% Privacy, 15% Maintenance, 10% UX, 10% Efficiency).',
        nextStep: 'Click Settings in the top bar.'
      };
    }
    if (/\b(checksum|sha256|sha-256|security audit|cve|safe to download|verified mean)\b/.test(q) && !/\b(hash tool|generate hash)\b/.test(q)) {
      return {
        headline: 'What Live Verification Guarantees (and What It Doesn’t)',
        body: 'An HTTP `200` check proves the **official URL responded** over HTTP/HTTPS at the logged timestamp — it does **not** mean UTKARSH performed a security audit, source review, or malware scan. Checksums, signatures, and CVE advisories are marked **Unknown** unless genuinely sourced from upstream.',
        nextStep: 'Always download from official release pages and compare published SHA-256 checksums using Lab → Crypto/Hash.'
      };
    }
    if (/\b(who are you|what is utkarsh|what can you do|help me|list utilities|10 tools|built[- ]in tools)\b/.test(q)) {
      return {
        headline: 'UTKARSH v4 Capabilities Overview',
        body: 'UTKARSH unites **134+ curated free/open-source tools**, **28 Free Web Universe resources**, **10 curated Awesome Lists**, **AI Chat & customizable 6-factor weighted ranker**, **5-tool side-by-side comparison**, **preset/importable collections (My Stack)**, **live verification monitor**, and **10 offline browser utilities** (JSON, Base64/URL/HTML, SHA-256/512/1 + UUID + Password, Markdown, Regex, Image Compressor, Diff, WCAG Contrast, JWT/Timestamp, CLI Builder).',
        nextStep: 'Try asking: "lightweight completely free offline Photoshop alternative for Windows 8GB RAM".'
      };
    }
    return null;
  }

  function detectIntent(query) {
    const q = String(query || '').toLowerCase();
    const rawTokens = [...new Set(tokenize(q))];
    const expanded = new Set(rawTokens);
    const matchedDomains = [];

    for (const [domain, words] of Object.entries(SYNONYMS)) {
      const direct = hasWord(q, domain) || words.some(w => hasWord(q, w));
      const fuzzy = !direct && rawTokens.some(tk => (tk.length >= 5 && (levenshtein(tk, domain) <= 1 || words.some(w => w.length >= 5 && levenshtein(tk, w) <= 1))));
      if (direct || fuzzy) {
        matchedDomains.push(domain);
        expanded.add(domain);
        words.forEach(w => expanded.add(w));
      }
    }

    const wantPlatforms = [];
    if (/\bwindows\b|\bwin11\b|\bwin10\b|\bpc\b/.test(q)) wantPlatforms.push('Windows');
    if (/\bmac\b|\bmacos\b|\bapple\b|\bmacbook\b/.test(q)) wantPlatforms.push('macOS');
    if (/\blinux\b|\bubuntu\b|\bfedora\b|\bdebian\b/.test(q)) wantPlatforms.push('Linux');
    if (/\bandroid\b|\bf-droid\b|\bphone\b|\bmobile\b/.test(q)) wantPlatforms.push('Android');
    if (/\bios\b|\biphone\b|\bipad\b/.test(q)) wantPlatforms.push('iOS');
    if (/\bweb\b|\bbrowser\b|\bonline\b|\bno install\b/.test(q)) wantPlatforms.push('Web');
    if (/\bdocker\b|\bself[- ]?host|\bserver\b|\bhomelab\b/.test(q)) wantPlatforms.push('Docker');
    if (/\bcli\b|\bterminal\b|\bshell\b/.test(q)) wantPlatforms.push('CLI');

    const wantOffline = /\boffline\b|\blocal\b|\bno internet\b|\bno cloud\b|\bair[- ]?gapped\b|\bprivate\b|\bprivacy\b|\bno tracker\b/.test(q);
    const wantLightweight = /\blow ram\b|\blow[- ]?end\b|\b8\s?gb\b|\b4\s?gb\b|\bold pc\b|\blightweight\b|\btiny\b|\bportable\b/.test(q);
    const wantOpenSourceOnly = /\bopen[- ]?source only\b|\bfoss\b|\bno freeware\b|\bstrictly open\b/.test(q);
    const wantGem = /\bhidden\b|\bgem\b|\bunderrated\b|\bunknown\b|\blesser\b|\bsecret\b/.test(q);
    const isCompare = /\bvs\b|\bversus\b|\bcompare\b|\bbetter than\b/.test(q);

    return { q, rawTokens, expanded: [...expanded], matchedDomains, wantPlatforms, wantOffline, wantLightweight, wantOpenSourceOnly, wantGem, isCompare };
  }

  function scoreTool(tool, intent, healthMap = {}, customWeights = null) {
    const reasons = [];
    const matchedCaps = [];
    const nameL = (tool.name || '').toLowerCase();
    const repoL = (tool.repo || '').toLowerCase();
    const tagsStr = (tool.tags || []).join(' ').toLowerCase();
    const hay = [
      tool.name, tool.repo, tool.tagline, tool.whyGem, tool.category, tool.bestFor,
      ...(tool.replaces || []), ...(tool.tags || []), ...(tool.capabilities || []), ...(tool.platforms || [])
    ].join(' ').toLowerCase();

    // Gate relevance first
    let relSignal = 0;
    let rawHits = 0;
    let catMatches = 0;
    const ignoreAsRaw = new Set(['windows', 'mac', 'macos', 'linux', 'android', 'ios', 'web', 'docker', 'cli', 'offline', 'local', 'student', '8gb', '4gb', 'low', 'ram']);

    if (nameL.length > 2 && hasWord(intent.q, nameL)) {
      relSignal += 60;
      reasons.push(`Directly matches "${tool.name}" in your query`);
    } else if (intent.rawTokens.some(tk => !ignoreAsRaw.has(tk) && tk.length >= 4 && levenshtein(nameL.replace(/[^a-z0-9]/g, ''), tk) <= 1)) {
      relSignal += 48;
      reasons.push(`Close match for "${tool.name}" (typo-tolerant)`);
      rawHits++;
    }

    for (const rep of (tool.replaces || [])) {
      const rl = rep.toLowerCase();
      if (hasWord(intent.q, rl) || rl.split(/[\s,/]+/).some(p => p.length > 3 && !STOPWORDS.has(p) && intent.rawTokens.includes(p))) {
        relSignal += 45;
        reasons.push(`Directly replaces "${rep}"`);
        rawHits++;
        break;
      }
    }

    const coreDomains = intent.matchedDomains.filter(d => !['student', 'lightweight', 'privacy', 'offline'].includes(d));
    for (const dom of coreDomains) {
      const targetCats = DOMAIN_CATEGORIES[dom] || [];
      if (targetCats.includes(tool.category)) { relSignal += 28; catMatches++; }
      else if (hasWord(tagsStr, dom)) { relSignal += 16; catMatches++; }
    }

    for (const tk of intent.rawTokens) {
      if (ignoreAsRaw.has(tk)) continue;
      if (hasWord(nameL, tk) || hasWord(repoL, tk)) { relSignal += 24; rawHits++; }
      else if (hasWord(tagsStr, tk)) { relSignal += 16; rawHits++; }
      else if (hasWord(hay, tk)) { relSignal += 8; rawHits++; }
      else if (tk.length >= 5 && fuzzyMatchText(nameL + ' ' + tagsStr, tk)) { relSignal += 10; rawHits++; }
    }

    for (const cap of (tool.capabilities || [])) {
      if (intent.rawTokens.some(tk => tk.length > 2 && !ignoreAsRaw.has(tk) && (hasWord(cap, tk) || fuzzyMatchText(cap, tk)))) {
        if (matchedCaps.length < 4) matchedCaps.push(cap);
      }
    }
    if (matchedCaps.length) relSignal += matchedCaps.length * 6;
    if (intent.matchedDomains.includes('student') && /student|thesis|study|research|resume|flashcard|pdf|notes/i.test(hay)) {
      relSignal += 12;
      if (catMatches === 0) catMatches++;
    }

    if (rawHits === 0 && catMatches === 0 && relSignal === 0) {
      return { tool, score: 0, total: 0, breakdown: {}, reasons: [], matchedCaps: [], healthState: 'not-checked', unknownFields: [] };
    }

    // Hard preference check (deterministic filter signal)
    const isFreeware = /freeware/i.test(tool.license || '');
    const compatPenalty = (intent.wantOpenSourceOnly && isFreeware) ? 45 : 0;

    // 6 Normalized Dimensions (0–100 each)
    let platFit = 78;
    if (intent.wantPlatforms.length) {
      const matchedPlats = intent.wantPlatforms.filter(p => (tool.platforms || []).some(tp => tp.toLowerCase().includes(p.toLowerCase())));
      if (matchedPlats.length) {
        platFit = Math.min(100, 78 + (matchedPlats.length / intent.wantPlatforms.length) * 22);
        reasons.push(`Runs natively on ${matchedPlats.join(', ')}`);
      } else {
        platFit = 18;
      }
    }
    const compatibility = Math.max(0, Math.min(100, Math.round(Math.min(100, relSignal * 1.15) * 0.65 + platFit * 0.35 - compatPenalty)));

    const capCount = (tool.capabilities || []).length;
    const features = Math.max(20, Math.min(100, Math.round(45 + Math.min(35, capCount * 7) + Math.min(20, matchedCaps.length * 8))));

    let privacy = isFreeware ? 38 : 74;
    if (tool.offline) {
      privacy += intent.wantOffline ? 24 : 14;
      if (intent.wantOffline) reasons.push('Works offline / locally without mandatory cloud uploads');
    } else if (intent.wantOffline) {
      privacy -= 35;
    }
    if (/zero|no-account|local|e2ee|encrypted/i.test(tool.privacy || '')) privacy += 8;
    privacy = Math.max(0, Math.min(100, privacy));

    const h = healthMap[tool.id] || healthMap[tool.url];
    const healthState = h?.verificationStatus || h?.state || 'not-checked';
    let maintenance = 55;
    if (healthState === 'verified' || healthState === 'online') maintenance = 90;
    else if (healthState === 'partially-verified' || healthState === 'protected' || healthState === 'warn') maintenance = 72;
    else if (healthState === 'slow' || healthState === 'redirect') maintenance = 78;
    else if (healthState === 'confirmed-unavailable' || healthState === 'broken') maintenance = 10;
    else if (healthState === 'temporarily-unreachable' || healthState === 'unreachable' || healthState === 'offline') maintenance = 25;
    if (h?.archived === true) maintenance = Math.min(maintenance, 20);
    if (tool.stars) maintenance = Math.min(100, maintenance + Math.min(10, Math.round(Math.log10(Math.max(10, tool.stars)) * 2)));

    let ux = 70;
    if (/beginner|easy|simple/i.test(tool.difficulty || '')) ux = 92;
    else if (/intermediate/i.test(tool.difficulty || '')) ux = 74;
    else if (/advanced|expert/i.test(tool.difficulty || '')) ux = 52;
    if (tool.tier === 'gem' && intent.wantGem) ux = Math.min(100, ux + 8);

    let efficiency = 68;
    if (/tiny|ultra|light|fast|low|small|portable|web/i.test(tool.footprint || '')) {
      efficiency = 95;
      if (intent.wantLightweight) reasons.push(`Resource-efficient footprint (${tool.footprint || 'lightweight'})`);
    } else if (/gpu|heavy|1\.2 gb|docker|large/i.test(tool.footprint || '')) {
      efficiency = intent.wantLightweight ? 28 : 50;
    }

    const w = normalizeWeights(customWeights);
    const weightedTotal =
      compatibility * w.compatibility +
      features * w.features +
      privacy * w.privacy +
      maintenance * w.maintenance +
      ux * w.ux +
      efficiency * w.efficiency;

    const gemTie = tool.tier === 'gem' ? (intent.wantGem ? 4 : 1.5) : 0;
    const displayScore = Math.max(0, Math.min(99, Math.round(weightedTotal + (relSignal >= 40 ? 2 : -4) + gemTie)));

    if (!reasons.length && matchedCaps.length) reasons.push(`Capability match: ${matchedCaps[0]}`);
    if (!reasons.length) reasons.push(tool.whyGem || tool.tagline);

    const unknownFields = [];
    if (!tool.privacy) unknownFields.push('Privacy details');
    if (!tool.footprint) unknownFields.push('RAM/disk footprint');
    unknownFields.push('Independent security audit', 'Published checksum status');

    const popScore = tool.stars ? Math.min(10, Math.round(Math.log10(Math.max(10, tool.stars)) * 2)) : 3;

    return {
      tool,
      score: displayScore,
      total: weightedTotal + gemTie,
      breakdown: {
        compatibility,
        features,
        privacy,
        maintenance,
        ux,
        efficiency,
        // legacy aliases kept for compatibility
        relevance: compatibility,
        platform: Math.round(platFit),
        fit: efficiency,
        gem: tool.tier === 'gem' ? 10 : 5,
        health: maintenance,
        community: popScore
      },
      weightsUsed: {
        compatibility: Math.round(w.compatibility * 100),
        features: Math.round(w.features * 100),
        privacy: Math.round(w.privacy * 100),
        maintenance: Math.round(w.maintenance * 100),
        ux: Math.round(w.ux * 100),
        efficiency: Math.round(w.efficiency * 100)
      },
      reasons: reasons.slice(0, 3),
      matchedCaps,
      healthState,
      unknownFields
    };
  }

  function reasonLocally(query, catalog, healthMap = {}, limit = 6, customWeights = null) {
    const directQa = answerDirectQuestion(query);
    const intent = detectIntent(query);

    if (directQa && !intent.matchedDomains.length) {
      return {
        engine: 'utkarsh-local-reasoner',
        isDirectAnswer: true,
        directAnswer: directQa,
        summary: `${directQa.headline}: ${directQa.body.replace(/\*\*/g, '')}`,
        intent: { domains: ['utkarsh-help'], platforms: [], offline: false, lightweight: false },
        ranked: [],
        comparison: '',
        synergy: []
      };
    }

    if (!intent.rawTokens.length && !intent.matchedDomains.length) {
      const topGems = catalog
        .filter(t => t.tier === 'gem')
        .sort((a, b) => (b.stars || 0) - (a.stars || 0))
        .slice(0, limit)
        .map(t => scoreTool(t, { ...intent, rawTokens: [t.name.toLowerCase()], matchedDomains: [] }, healthMap, customWeights));
      return {
        engine: 'utkarsh-local-reasoner',
        summary: 'Showing top featured hidden-gem tools ranked with your active weights. Ask any software, OS, RAM, privacy, license, or UTKARSH platform question.',
        intent: { domains: ['general-gems'], platforms: [] },
        ranked: topGems,
        comparison: 'Pick any tool below or type a concrete goal (e.g., "lightweight completely free offline Photoshop alternative for Windows 8GB RAM").',
        synergy: []
      };
    }

    const scored = catalog
      .map(t => scoreTool(t, intent, healthMap, customWeights))
      .filter(s => s.score > 18)
      .sort((a, b) => b.total - a.total);

    const ranked = scored.slice(0, limit);
    if (!ranked.length) {
      return {
        engine: 'utkarsh-local-reasoner',
        isDirectAnswer: Boolean(directQa),
        directAnswer: directQa,
        summary: directQa
          ? `${directQa.headline}: ${directQa.body.replace(/\*\*/g, '')}`
          : `No exact catalog match found for "${query}". Try broader terms (PDF, photo, video, backup, sync, password, AI, Android, CAD, API) or check GitHub Live Search.`,
        intent: { domains: intent.matchedDomains, platforms: intent.wantPlatforms },
        ranked: [],
        comparison: '',
        synergy: []
      };
    }

    const top = ranked[0];
    const second = ranked[1];
    let comparison = '';
    if (second) {
      const topAdv = [];
      if (top.breakdown.compatibility > second.breakdown.compatibility) topAdv.push(`stronger compatibility (${top.breakdown.compatibility} vs ${second.breakdown.compatibility})`);
      if (top.tool.offline && !second.tool.offline) topAdv.push('works fully offline');
      if (top.breakdown.efficiency > second.breakdown.efficiency) topAdv.push('lighter resource efficiency');
      if (!/freeware/i.test(top.tool.license) && /freeware/i.test(second.tool.license)) topAdv.push('genuinely open-source');
      const advStr = topAdv.length ? topAdv.join(', ') : `higher weighted score (${top.score} vs ${second.score})`;
      comparison = `Why #1 (${top.tool.name}) leads #2 (${second.tool.name}) under your weights: ${advStr}. Choose ${second.tool.name} instead for: ${second.tool.bestFor || second.tool.tagline.slice(0, 90)}.`;
    }

    const usedIds = new Set(ranked.map(r => r.tool.id));
    const synIds = [];
    for (const r of ranked.slice(0, 2)) {
      for (const rel of (r.tool.related || [])) {
        if (!usedIds.has(rel) && !synIds.includes(rel)) synIds.push(rel);
      }
    }
    const synergy = synIds.map(id => catalog.find(t => t.id === id)).filter(Boolean).slice(0, 3);

    const summary = `Evaluated ${catalog.length} tools using weighted model (Compatibility ${top.weightsUsed.compatibility}%, Features ${top.weightsUsed.features}%, Privacy ${top.weightsUsed.privacy}%, Maintenance ${top.weightsUsed.maintenance}%, UX ${top.weightsUsed.ux}%, Efficiency ${top.weightsUsed.efficiency}%). Top pick: ${top.tool.name} (${top.score}/100).`;

    return {
      engine: 'utkarsh-local-reasoner',
      isDirectAnswer: Boolean(directQa),
      directAnswer: directQa,
      summary,
      intent: { domains: intent.matchedDomains, platforms: intent.wantPlatforms, offline: intent.wantOffline, lightweight: intent.wantLightweight },
      ranked,
      comparison,
      synergy
    };
  }

  return { DEFAULT_WEIGHTS, normalizeWeights, levenshtein, fuzzyMatchText, answerDirectQuestion, detectIntent, scoreTool, reasonLocally };
});

// Append Deep Synthesis Builder for UTKARSH Built-In AI (Browser + Node)
(function (root) {
  const target = (typeof module === 'object' && module.exports) ? module.exports : root.UTKARSH_REASONER;
  if (!target) return;

  target.buildDeepAnswer = function (query, grounded, webResearch = {}) {
    if (grounded.isDirectAnswer && grounded.directAnswer) {
      return {
        headline: grounded.directAnswer.headline,
        recommendation: grounded.directAnswer.body.replace(/\*\*/g, ''),
        vsText: '',
        tradeoffs: 'Answered deterministically from UTKARSH’s verified local knowledge base (no fabricated external LLM response).',
        researchNote: 'Source: UTKARSH v4 documentation & security architecture.',
        nextStep: grounded.directAnswer.nextStep
      };
    }

    const top = grounded.ranked?.[0];
    const second = grounded.ranked?.[1];
    const flathub = webResearch.flathub || [];
    const hn = webResearch.hn || [];
    const gh = webResearch.github || [];

    if (!top) {
      const webHints = [...flathub.map(f => f.name), ...gh.map(g => g.full_name)].slice(0, 4);
      return {
        headline: 'No exact curated catalog match — check web discoveries below.',
        recommendation: webHints.length
          ? `While "${query}" didn't match our curated catalog directly, background search found related open-source projects (${webHints.join(', ')}).`
          : `Try asking with a workflow term (e.g. "offline PDF editor", "Windows video cutter", "private cloud sync", "Android YouTube client") or ask a question about UTKARSH.`,
        tradeoffs: 'Independent security audits & checksums are unknown for external links — verify before installing.',
        nextStep: 'Switch to GitHub Hub to inspect discovered repositories directly.'
      };
    }

    const t1 = top.tool;
    const platNote = grounded.intent?.platforms?.length
      ? `Matches your ${grounded.intent.platforms.join('/')} requirement`
      : `Available on ${t1.platforms.slice(0, 4).join(', ')}`;

    const recommendation = `Best match: ${t1.name} (${top.score}/100 weighted score). ${t1.whyGem || t1.tagline} ${platNote}, licensed under ${t1.license}, ${t1.offline ? 'supports offline/local execution' : 'requires internet/hosted access'} (${t1.footprint || 'footprint unknown'}).`;

    let vsText = '';
    if (second) {
      const t2 = second.tool;
      vsText = `${t1.name} ranks ahead of ${t2.name} (${top.score} vs ${second.score}), while ${t2.name} shines if you prioritize: ${t2.bestFor || t2.tagline}`;
    }

    const webParts = [];
    if (flathub.length) webParts.push(`${flathub.length} Flathub apps`);
    if (hn.length) webParts.push(`${hn.length} HN discussions`);
    if (gh.length) webParts.push(`${gh.length} live GitHub repos`);

    const researchNote = webParts.length
      ? `Deterministic local ranking + live background context: ${webParts.join(', ')}.`
      : 'Deterministic local ranking grounded in UTKARSH’s curated archive (no fake LLM text).';

    const synNames = (grounded.synergy || []).map(s => s.name);
    const nextStep = synNames.length
      ? `Complementary tools: pair ${t1.name} with ${synNames.join(' + ')}.`
      : `Open ${t1.name}’s Full Dossier or Preview for official links and install commands.`;

    return {
      headline: `${t1.name} — #1 Weighted Match (${top.score}/100)`,
      recommendation,
      vsText,
      tradeoffs: `Limitation: ${t1.caveats || 'Unknown — inspect upstream docs.'} · Unknown: independent security audit & CVE history.`,
      researchNote,
      nextStep
    };
  };
})(typeof self !== 'undefined' ? self : this);
