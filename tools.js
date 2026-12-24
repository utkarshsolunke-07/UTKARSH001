/* ==========================================================================
   UTKARSH — Built-in Free Browser Utility Lab (100% Client-Side)
   Zero uploads, zero API keys, zero tracking. Every tool runs natively
   inside the user's browser and works offline.
   ========================================================================== */

(function () {
  const esc = (s) => String(s ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

  const copy = (txt, msg = 'Copied to clipboard') => {
    if (!txt) return;
    navigator.clipboard?.writeText(txt).then(() => window.UTKARSH_TOAST?.(msg));
  };

  const TOOLS = [
    { id: 'vault', label: 'AES-256-GCM Vault' },
    { id: 'json', label: 'JSON Formatter' },
    { id: 'encode', label: 'Base64 / URL / HTML' },
    { id: 'crypto', label: 'Hash, UUID & Password' },
    { id: 'markdown', label: 'Markdown Previewer' },
    { id: 'regex', label: 'Regex Tester' },
    { id: 'image', label: 'Image Compressor' },
    { id: 'diff', label: 'Text Diff Checker' },
    { id: 'color', label: 'Color & Contrast' },
    { id: 'jwt', label: 'JWT & Timestamp' },
    { id: 'cli', label: 'CLI Recipe Builder' }
  ];

  function renderTool(id, stage) {
    switch (id) {
      case 'vault': renderVaultTool(stage); break;
      case 'json': renderJsonTool(stage); break;
      case 'encode': renderEncodeTool(stage); break;
      case 'crypto': renderCryptoTool(stage); break;
      case 'markdown': renderMarkdownTool(stage); break;
      case 'regex': renderRegexTool(stage); break;
      case 'image': renderImageTool(stage); break;
      case 'diff': renderDiffTool(stage); break;
      case 'color': renderColorTool(stage); break;
      case 'jwt': renderJwtTool(stage); break;
      case 'cli': renderCliTool(stage); break;
      default: renderJsonTool(stage);
    }
  }

  /* 1. JSON Formatter */
  function renderJsonTool(stage) {
    stage.innerHTML = `
      <h3>JSON Formatter, Validator &amp; Minifier</h3>
      <p class="lab-desc">Format, validate, sort keys, or minify JSON payloads privately in your browser.</p>
      <div class="lab-toolbar">
        <button class="btn btn-primary btn-sm" id="jFormat">Format (2 spaces)</button>
        <button class="btn btn-sm" id="jSort">Format + Sort Keys</button>
        <button class="btn btn-sm" id="jMinify">Minify</button>
        <button class="btn btn-sm" id="jSample">Load Sample</button>
        <button class="btn btn-sm" id="jDownload">Download .json</button>
        <button class="btn btn-sm btn-ghost" id="jCopy">Copy Output</button>
        <button class="btn btn-sm btn-ghost" id="jClear">Clear</button>
      </div>
      <div class="lab-split">
        <div>
          <label class="field-label" for="jIn">Input JSON</label>
          <textarea id="jIn" class="code-area" spellcheck="false" placeholder='{"name":"UTKARSH","free":true}'></textarea>
        </div>
        <div>
          <label class="field-label" for="jOut">Result <span id="jStatus" class="muted-note"></span></label>
          <textarea id="jOut" class="code-area" readonly spellcheck="false"></textarea>
        </div>
      </div>
    `;
    const inp = stage.querySelector('#jIn');
    const out = stage.querySelector('#jOut');
    const st = stage.querySelector('#jStatus');
    const sortObj = (v) => {
      if (Array.isArray(v)) return v.map(sortObj);
      if (v && typeof v === 'object') {
        return Object.keys(v).sort().reduce((acc, k) => { acc[k] = sortObj(v[k]); return acc; }, {});
      }
      return v;
    };
    const run = (mode) => {
      if (inp.value.length > 2 * 1024 * 1024) {
        out.value = 'Input exceeds 2 MB browser safety limit.';
        st.textContent = '· Input too large';
        st.style.color = 'var(--danger)';
        return;
      }
      try {
        const parsed = JSON.parse(inp.value);
        const res = mode === 'min' ? JSON.stringify(parsed)
          : mode === 'sort' ? JSON.stringify(sortObj(parsed), null, 2)
          : JSON.stringify(parsed, null, 2);
        out.value = res;
        const keys = JSON.stringify(parsed).match(/"[^"]+"\s*:/g)?.length || 0;
        st.textContent = `· Valid JSON · ${res.length.toLocaleString()} chars · ~${keys} keys`;
        st.style.color = 'var(--accent)';
      } catch (e) {
        out.value = e.message;
        st.textContent = '· Invalid JSON';
        st.style.color = 'var(--danger)';
      }
    };
    stage.querySelector('#jFormat').onclick = () => run('fmt');
    stage.querySelector('#jSort').onclick = () => run('sort');
    stage.querySelector('#jMinify').onclick = () => run('min');
    stage.querySelector('#jCopy').onclick = () => copy(out.value);
    stage.querySelector('#jClear').onclick = () => { inp.value = ''; out.value = ''; st.textContent = ''; };
    stage.querySelector('#jDownload').onclick = () => {
      if (!out.value) return;
      const blob = new Blob([out.value], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'formatted.json'; a.click(); URL.revokeObjectURL(a.href);
    };
    stage.querySelector('#jSample').onclick = () => {
      inp.value = '{"project":"UTKARSH","version":"6.0.0-V6V","cost":0,"openSource":true,"highlights":["LocalSend","Stirling-PDF","Ventoy","Typst","GnuPG","Vaultwarden"],"meta":{"year":2026,"encryption":"AES-256-GCM","privacy":"client-side"}}';
      run('fmt');
    };
  }

  /* 2. Base64 / URL / HTML Encoder */
  function renderEncodeTool(stage) {
    stage.innerHTML = `
      <h3>Base64, URL &amp; HTML Entity Encoder</h3>
      <p class="lab-desc">UTF-8 safe encoding and decoding — handles emojis and non-ASCII scripts cleanly. <strong>Note: Base64 is encoding, not encryption.</strong></p>
      <div class="lab-toolbar">
        <select id="eMode" class="select-input" style="width:auto;">
          <option value="b64">Base64 (UTF-8)</option>
          <option value="url">URL Component</option>
          <option value="html">HTML Entities</option>
        </select>
        <button class="btn btn-primary btn-sm" id="eEnc">Encode →</button>
        <button class="btn btn-sm" id="eDec">← Decode</button>
        <button class="btn btn-sm btn-ghost" id="eCopy">Copy Output</button>
        <button class="btn btn-sm btn-ghost" id="eClear">Clear</button>
      </div>
      <div class="lab-split">
        <div>
          <label class="field-label" for="eIn">Input</label>
          <textarea id="eIn" class="code-area" placeholder="Type text, URL, HTML, or Base64 string…">UTKARSH — उत्कर्ष (100% Free & Open)</textarea>
        </div>
        <div>
          <label class="field-label" for="eOut">Output</label>
          <textarea id="eOut" class="code-area" readonly></textarea>
        </div>
      </div>
    `;
    const mode = stage.querySelector('#eMode');
    const inp = stage.querySelector('#eIn');
    const out = stage.querySelector('#eOut');
    const utf8ToB64 = (s) => {
      const bytes = new TextEncoder().encode(s);
      let bin = '';
      bytes.forEach(b => bin += String.fromCharCode(b));
      return btoa(bin);
    };
    const b64ToUtf8 = (s) => {
      const bin = atob(s.trim());
      const bytes = Uint8Array.from(bin, c => c.charCodeAt(0));
      return new TextDecoder().decode(bytes);
    };
    stage.querySelector('#eEnc').onclick = () => {
      try {
        if (mode.value === 'b64') out.value = utf8ToB64(inp.value);
        else if (mode.value === 'url') out.value = encodeURIComponent(inp.value);
        else out.value = esc(inp.value);
      } catch (e) { out.value = 'Error: ' + e.message; }
    };
    stage.querySelector('#eDec').onclick = () => {
      try {
        if (mode.value === 'b64') out.value = b64ToUtf8(inp.value);
        else if (mode.value === 'url') out.value = decodeURIComponent(inp.value);
        else {
          const doc = new DOMParser().parseFromString(inp.value, 'text/html');
          out.value = doc.documentElement.textContent || '';
        }
      } catch (e) { out.value = 'Error: ' + e.message; }
    };
    stage.querySelector('#eCopy').onclick = () => copy(out.value);
    stage.querySelector('#eClear').onclick = () => { inp.value = ''; out.value = ''; };
  }

  /* 3. Crypto Hash, UUID & Password Generator */
  function renderCryptoTool(stage) {
    stage.innerHTML = `
      <h3>Hash, UUID &amp; Secure Password Generator</h3>
      <p class="lab-desc">Powered by your browser's native Web Crypto API (<code>crypto.subtle</code> &amp; CSPRNG) — nothing ever leaves your device.</p>

      <div class="surface-card mb-sm" style="background:var(--bg-elevated);">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;">
          <strong style="font-size:14px;">Secure Password Generator</strong>
          <span id="pwEntropy" class="badge badge-classic">— bits entropy</span>
        </div>
        <div class="cli-box">
          <code id="pwOut" style="font-size:14px;white-space:normal;">Click Generate</code>
          <button class="btn btn-sm" id="pwCopy">Copy</button>
        </div>
        <div class="lab-toolbar mt-sm" style="margin-bottom:0;">
          <label class="muted-note">Length <strong id="pwLenLbl">20</strong>
            <input type="range" id="pwLen" min="10" max="48" value="20" style="vertical-align:middle;accent-color:var(--accent);" />
          </label>
          <label class="muted-note"><input type="checkbox" id="pwUpper" checked /> A-Z</label>
          <label class="muted-note"><input type="checkbox" id="pwNum" checked /> 0-9</label>
          <label class="muted-note"><input type="checkbox" id="pwSym" checked /> !@#</label>
          <button class="btn btn-primary btn-sm" id="pwGen">Generate</button>
          <button class="btn btn-sm" id="uuidGen">New UUID v4</button>
        </div>
      </div>

      <div class="mt-md">
        <label class="field-label" for="hashIn">SHA-256 / SHA-512 / SHA-1 Checksum</label>
        <input id="hashIn" class="text-input" placeholder="Type text to compute cryptographic hashes…" value="utkarsh-open-source" />
        <div class="mt-sm" style="display:flex;flex-direction:column;gap:8px;">
          <div class="cli-box" style="overflow-x:visible;"><code id="h256" style="white-space:normal;word-break:break-all;font-size:11.5px;">SHA-256: …</code><button class="btn btn-sm" id="h256Copy" style="flex-shrink:0;">Copy</button></div>
          <div class="cli-box" style="overflow-x:visible;"><code id="h512" style="white-space:normal;word-break:break-all;font-size:11.5px;">SHA-512: …</code><button class="btn btn-sm" id="h512Copy" style="flex-shrink:0;">Copy</button></div>
          <div class="cli-box" style="overflow-x:visible;"><code id="h1" style="white-space:normal;word-break:break-all;font-size:11.5px;">SHA-1: …</code><button class="btn btn-sm" id="h1Copy" style="flex-shrink:0;">Copy</button></div>
        </div>
      </div>
    `;

    const pwOut = stage.querySelector('#pwOut');
    const pwLen = stage.querySelector('#pwLen');
    const pwLenLbl = stage.querySelector('#pwLenLbl');
    const pwEntropy = stage.querySelector('#pwEntropy');

    const genPw = () => {
      let chars = 'abcdefghijklmnopqrstuvwxyz';
      if (stage.querySelector('#pwUpper').checked) chars += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
      if (stage.querySelector('#pwNum').checked) chars += '0123456789';
      if (stage.querySelector('#pwSym').checked) chars += '!@#$%^&*()-_=+[]{}?';
      const len = Number(pwLen.value);
      pwLenLbl.textContent = len;
      const arr = new Uint32Array(len);
      crypto.getRandomValues(arr);
      pwOut.textContent = Array.from(arr, x => chars[x % chars.length]).join('');
      const bits = Math.round(len * Math.log2(chars.length));
      pwEntropy.textContent = `${bits} bits entropy`;
    };
    pwLen.oninput = genPw;
    stage.querySelector('#pwGen').onclick = genPw;
    stage.querySelector('#pwCopy').onclick = () => copy(pwOut.textContent);
    stage.querySelector('#uuidGen').onclick = () => {
      const id = crypto.randomUUID
        ? crypto.randomUUID()
        : Array.from(crypto.getRandomValues(new Uint8Array(16)), (b, i) => {
            if (i === 6) b = (b & 0x0f) | 0x40;
            if (i === 8) b = (b & 0x3f) | 0x80;
            const hex = b.toString(16).padStart(2, '0');
            return ([4, 6, 8, 10].includes(i) ? '-' : '') + hex;
          }).join('');
      pwOut.textContent = id;
      pwEntropy.textContent = '122 bits (CSPRNG UUID v4)';
      copy(id, 'UUID generated & copied');
    };
    genPw();

    let last256 = '', last512 = '', last1 = '';
    const updateHash = async () => {
      const hashIn = stage.querySelector('#hashIn');
      const h256 = stage.querySelector('#h256');
      const h512 = stage.querySelector('#h512');
      const h1 = stage.querySelector('#h1');
      if (!hashIn || !h256 || !h512 || !h1) return;
      const enc = new TextEncoder().encode(hashIn.value);
      if (!crypto.subtle) {
        h256.textContent = 'Web Crypto requires HTTPS or localhost';
        h512.textContent = 'Unavailable in insecure context';
        h1.textContent = 'Unavailable in insecure context';
        return;
      }
      const toHex = (buf) => Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
      const [d256, d512, d1] = await Promise.all([
        crypto.subtle.digest('SHA-256', enc),
        crypto.subtle.digest('SHA-512', enc),
        crypto.subtle.digest('SHA-1', enc)
      ]);
      if (!h256.isConnected || !h512.isConnected || !h1.isConnected) return;
      last256 = toHex(d256);
      last512 = toHex(d512);
      last1 = toHex(d1);
      h256.textContent = 'SHA-256: ' + last256;
      h512.textContent = 'SHA-512: ' + last512;
      h1.textContent = 'SHA-1: ' + last1;
    };
    stage.querySelector('#hashIn').oninput = updateHash;
    stage.querySelector('#h256Copy').onclick = () => copy(last256);
    stage.querySelector('#h512Copy').onclick = () => copy(last512);
    stage.querySelector('#h1Copy').onclick = () => copy(last1);
    updateHash();
  }

  /* 4. Markdown Previewer */
  function renderMarkdownTool(stage) {
    stage.innerHTML = `
      <h3>Markdown Live Previewer &amp; Exporter</h3>
      <p class="lab-desc">Write notes, READMEs, or documentation with live XSS-safe preview and one-click HTML/MD download.</p>
      <div class="lab-toolbar">
        <span id="mdStats" class="badge badge-license">0 words</span>
        <button class="btn btn-sm" id="mdDlHtml">Download .html</button>
        <button class="btn btn-sm" id="mdDlMd">Download .md</button>
        <button class="btn btn-sm btn-ghost" id="mdCopyHtml">Copy HTML</button>
      </div>
      <div class="lab-split">
        <div>
          <label class="field-label" for="mdIn">Markdown Source</label>
          <textarea id="mdIn" class="code-area" style="min-height:300px;"># Hello from UTKARSH

An open-source stack you **actually own**:

- **LocalSend** — cross-platform AirDrop
- **Stirling-PDF** — offline PDF workbench
- **Typst** — modern LaTeX alternative

> Keep your tools free, open, and local-first.

\`\`\`bash
brew install localsend yazi lazygit
\`\`\`</textarea>
        </div>
        <div>
          <label class="field-label">Live Preview</label>
          <div id="mdPreview" class="readme-view" style="min-height:300px;max-height:420px;"></div>
        </div>
      </div>
    `;
    const inp = stage.querySelector('#mdIn');
    const prev = stage.querySelector('#mdPreview');
    const stats = stage.querySelector('#mdStats');
    const draw = () => {
      const html = window.UTKARSH_GITHUB.renderMarkdownSafe(inp.value);
      prev.innerHTML = html;
      const words = inp.value.trim() ? inp.value.trim().split(/\s+/).length : 0;
      stats.textContent = `${words} words · ${Math.max(1, Math.ceil(words / 200))} min read`;
    };
    const download = (name, content, type) => {
      const blob = new Blob([content], { type });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = name;
      a.click();
      URL.revokeObjectURL(a.href);
    };
    inp.oninput = draw;
    stage.querySelector('#mdCopyHtml').onclick = () => copy(prev.innerHTML, 'HTML copied');
    stage.querySelector('#mdDlMd').onclick = () => download('document.md', inp.value, 'text/markdown');
    stage.querySelector('#mdDlHtml').onclick = () => download('document.html', `<!doctype html><html><meta charset="utf-8"><body style="max-width:760px;margin:40px auto;font-family:system-ui,sans-serif;line-height:1.6;">${prev.innerHTML}</body></html>`, 'text/html');
    draw();
  }

  /* 5. Regex Tester */
  function renderRegexTool(stage) {
    stage.innerHTML = `
      <h3>Live Regex Tester</h3>
      <p class="lab-desc">Test JavaScript regular expressions with instant match highlighting and capture group readout.</p>
      <div class="lab-toolbar">
        <button class="chip" data-rx-preset="email">Email</button>
        <button class="chip" data-rx-preset="url">URL</button>
        <button class="chip" data-rx-preset="hex">Hex Color</button>
        <button class="chip" data-rx-preset="semver">SemVer</button>
      </div>
      <div class="flex-row mb-sm">
        <input id="rxPattern" class="text-input" style="flex:3;font-family:var(--font-mono);" value="[a-z0-9._%+-]+@[a-z0-9.-]+\\.[a-z]{2,}" placeholder="Regex pattern" />
        <input id="rxFlags" class="text-input" style="flex:0 0 80px;font-family:var(--font-mono);" value="gi" placeholder="flags" />
      </div>
      <label class="field-label" for="rxText">Test String</label>
      <textarea id="rxText" class="code-area" style="min-height:110px;">Contact hello@utkarsh.dev or team@localsend.org. Visit https://localsend.org v1.19.1 #0F5C4D</textarea>
      <div class="mt-sm">
        <label class="field-label">Highlighted Matches <span id="rxCount" class="muted-note"></span></label>
        <div id="rxOut" class="regex-highlight"></div>
      </div>
    `;
    const pat = stage.querySelector('#rxPattern');
    const flags = stage.querySelector('#rxFlags');
    const txt = stage.querySelector('#rxText');
    const out = stage.querySelector('#rxOut');
    const cnt = stage.querySelector('#rxCount');
    const PRESETS = {
      email: ['[a-z0-9._%+-]+@[a-z0-9.-]+\\.[a-z]{2,}', 'gi'],
      url: ['https?:\\/\\/[^\\s]+', 'gi'],
      hex: ['#[0-9a-f]{3,6}\\b', 'gi'],
      semver: ['\\bv?\\d+\\.\\d+\\.\\d+(?:-[\\w.-]+)?\\b', 'g']
    };
    const hasUnsafeNesting = (p) => /\((?:[^()\\]|\\.)*[+*](?:[^()\\]|\\.)*\)[+*]/.test(p) || /\(\.\*\)\*/.test(p);
    const draw = () => {
      if (pat.value.length > 300) {
        out.innerHTML = '<span style="color:var(--danger);">Pattern too long (max 300 chars).</span>';
        cnt.textContent = '· Guarded';
        return;
      }
      if (hasUnsafeNesting(pat.value)) {
        out.innerHTML = '<span style="color:var(--danger);">Potentially slow nested quantifier detected (ReDoS safeguard). Simplify the pattern before running.</span>';
        cnt.textContent = '· Blocked unsafe regex';
        return;
      }
      try {
        const t0 = performance.now();
        const safeFlags = flags.value.replace(/[^gimsuy]/g, '');
        const finalFlags = safeFlags.includes('g') ? safeFlags : safeFlags + 'g';
        const re = new RegExp(pat.value, finalFlags);
        const s = txt.value.slice(0, 50000);
        let last = 0, matches = 0, html = '';
        for (const m of s.matchAll(re)) {
          if (m[0] === '') { re.lastIndex++; continue; }
          html += esc(s.slice(last, m.index)) + `<mark>${esc(m[0])}</mark>`;
          last = m.index + m[0].length;
          matches++;
          if (matches > 300) break;
        }
        html += esc(s.slice(last));
        out.innerHTML = html || '<span class="muted-note">Empty input</span>';
        cnt.textContent = `· ${matches} match${matches === 1 ? '' : 'es'} (${(performance.now() - t0).toFixed(1)}ms)${txt.value.length > 50000 ? ' · truncated at 50k chars' : ''}`;
        cnt.style.color = 'var(--accent)';
      } catch (e) {
        out.innerHTML = `<span style="color:var(--danger);">${esc(e.message)}</span>`;
        cnt.textContent = '· Invalid regex';
      }
    };
    pat.oninput = flags.oninput = txt.oninput = draw;
    stage.querySelectorAll('[data-rx-preset]').forEach(b => {
      b.onclick = () => {
        const [p, f] = PRESETS[b.dataset.rxPreset];
        pat.value = p; flags.value = f; draw();
      };
    });
    draw();
  }

  /* 6. Local Image Compressor & Converter */
  function renderImageTool(stage) {
    stage.innerHTML = `
      <h3>Local Image Compressor &amp; Converter</h3>
      <p class="lab-desc">Convert PNG, JPG, or WebP and shrink file weight via your browser's Canvas engine. <strong>Zero uploads — 100% private.</strong></p>
      <div class="dropzone" id="imgDrop">
        <p style="margin:0 0 6px;font-weight:600;">Drop an image here or click to pick a file</p>
        <p class="muted-note" style="margin:0;">Supports PNG, JPEG, WebP, GIF</p>
        <input type="file" id="imgFile" accept="image/*" class="hidden" />
      </div>
      <div class="lab-toolbar mt-md">
        <label class="muted-note">Format
          <select id="imgFmt" class="select-input" style="width:auto;padding:6px 8px;">
            <option value="image/webp">WebP (Smallest)</option>
            <option value="image/jpeg">JPEG</option>
            <option value="image/png">PNG</option>
          </select>
        </label>
        <label class="muted-note">Quality <strong id="imgQLbl">80%</strong>
          <input type="range" id="imgQ" min="15" max="100" value="80" style="vertical-align:middle;accent-color:var(--accent);" />
        </label>
        <label class="muted-note">Max Width
          <input type="number" id="imgMaxW" class="text-input" style="width:92px;padding:6px 8px;" value="1920" min="100" max="8000" />
        </label>
      </div>
      <div id="imgResult" class="mt-sm"></div>
    `;
    const drop = stage.querySelector('#imgDrop');
    const fileInp = stage.querySelector('#imgFile');
    const fmt = stage.querySelector('#imgFmt');
    const q = stage.querySelector('#imgQ');
    const qLbl = stage.querySelector('#imgQLbl');
    const maxW = stage.querySelector('#imgMaxW');
    const result = stage.querySelector('#imgResult');
    let currentFile = null;
    let lastBlobUrl = null;

    const process = () => {
      if (!currentFile) return;
      if (!String(currentFile.type || '').startsWith('image/')) {
        result.innerHTML = '<div class="note-box is-con">Please choose a valid image file (PNG, JPEG, WebP, GIF).</div>';
        return;
      }
      if (currentFile.size > 25 * 1024 * 1024) {
        result.innerHTML = '<div class="note-box is-con">File exceeds 25 MB local browser limit. Use a desktop tool like Caesium or Squoosh CLI.</div>';
        return;
      }
      qLbl.textContent = q.value + '%';
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const limit = Math.max(100, Number(maxW.value) || 1920);
          let w = img.width, h = img.height;
          if (w > limit) { h = Math.round(h * (limit / w)); w = limit; }
          const canvas = document.createElement('canvas');
          canvas.width = w; canvas.height = h;
          const ctx = canvas.getContext('2d');
          if (fmt.value === 'image/jpeg') { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h); }
          ctx.drawImage(img, 0, 0, w, h);
          canvas.toBlob((blob) => {
            if (!blob) return;
            if (lastBlobUrl) URL.revokeObjectURL(lastBlobUrl);
            const url = URL.createObjectURL(blob);
            lastBlobUrl = url;
            const saved = Math.round((1 - blob.size / currentFile.size) * 100);
            const ext = fmt.value.split('/')[1];
            const outName = currentFile.name.replace(/\.[^.]+$/, '') + '_utkarsh.' + ext;
            result.innerHTML = `
              <div class="surface-card" style="background:var(--bg-elevated);">
                <div class="flex-row" style="justify-content:space-between;">
                  <div>
                    <strong>${w}×${h}px · ${(currentFile.size / 1024).toFixed(1)} KB → ${(blob.size / 1024).toFixed(1)} KB</strong>
                    <span class="badge ${saved >= 0 ? 'badge-classic' : 'badge-gem'}">${saved >= 0 ? `${saved}% smaller` : `${Math.abs(saved)}% larger`}</span>
                  </div>
                  <a class="btn btn-primary btn-sm" href="${url}" download="${esc(outName)}">Download ${esc(ext.toUpperCase())}</a>
                </div>
                <img src="${url}" alt="Compressed preview" style="max-height:240px;margin:14px auto 0;border-radius:var(--radius-xs);border:1px solid var(--border);" />
              </div>
            `;
          }, fmt.value, Number(q.value) / 100);
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(currentFile);
    };

    drop.onclick = () => fileInp.click();
    drop.ondragover = (e) => { e.preventDefault(); drop.classList.add('is-drag'); };
    drop.ondragleave = () => drop.classList.remove('is-drag');
    drop.ondrop = (e) => {
      e.preventDefault(); drop.classList.remove('is-drag');
      if (e.dataTransfer.files[0]) { currentFile = e.dataTransfer.files[0]; process(); }
    };
    fileInp.onchange = () => { if (fileInp.files[0]) { currentFile = fileInp.files[0]; process(); } };
    fmt.onchange = q.oninput = maxW.onchange = process;
  }

  /* 7. Text Diff Checker (LCS line diff) */
  function renderDiffTool(stage) {
    stage.innerHTML = `
      <h3>Line-by-Line Text Diff Checker</h3>
      <p class="lab-desc">Compare two versions of configs, code, or notes instantly with green/red line diffing.</p>
      <div class="lab-toolbar">
        <label class="chip" style="cursor:pointer;"><input type="checkbox" id="dIgnoreWs" style="margin-right:4px;" />Ignore trailing/extra whitespace</label>
        <button class="btn btn-sm btn-ghost" type="button" id="dCopy">Copy Diff</button>
        <button class="btn btn-sm btn-ghost" type="button" id="dClear">Clear</button>
      </div>
      <div class="lab-split">
        <div>
          <label class="field-label" for="dA">Original Text</label>
          <textarea id="dA" class="code-area" style="min-height:150px;">editor=proprietary
pdf=adobe-acrobat
sync=dropbox
transfer=airdrop
notes=notion</textarea>
        </div>
        <div>
          <label class="field-label" for="dB">Modified Text</label>
          <textarea id="dB" class="code-area" style="min-height:150px;">editor=VSCodium + Zed
pdf=Stirling-PDF
sync=Syncthing
transfer=LocalSend
notes=AppFlowy
backup=Kopia</textarea>
        </div>
      </div>
      <div class="mt-md">
        <label class="field-label">Diff Output <span id="dStats" class="muted-note"></span></label>
        <div id="dOut" class="diff-output"></div>
      </div>
    `;
    const aEl = stage.querySelector('#dA');
    const bEl = stage.querySelector('#dB');
    const wsEl = stage.querySelector('#dIgnoreWs');
    const out = stage.querySelector('#dOut');
    const stats = stage.querySelector('#dStats');
    let lastPlain = '';
    const norm = (line) => wsEl.checked ? line.trim().replace(/\s+/g, ' ') : line;
    const compute = () => {
      const a = aEl.value.split('\n');
      const b = bEl.value.split('\n');
      const m = a.length, n = b.length;
      if (m * n > 250000) {
        out.innerHTML = '<div class="diff-line">Input too large for instant browser LCS diff (limit ~500 lines each).</div>';
        return;
      }
      const dp = Array.from({ length: m + 1 }, () => new Uint16Array(n + 1));
      for (let i = m - 1; i >= 0; i--) {
        for (let j = n - 1; j >= 0; j--) {
          dp[i][j] = norm(a[i]) === norm(b[j]) ? 1 + dp[i + 1][j + 1] : Math.max(dp[i + 1][j], dp[i][j + 1]);
        }
      }
      const rows = [], plain = [];
      let i = 0, j = 0, added = 0, removed = 0;
      while (i < m && j < n) {
        if (norm(a[i]) === norm(b[j])) { rows.push(`<div class="diff-line">  ${esc(a[i])}</div>`); plain.push('  ' + a[i]); i++; j++; }
        else if (dp[i + 1][j] >= dp[i][j + 1]) { rows.push(`<div class="diff-line diff-del">- ${esc(a[i])}</div>`); plain.push('- ' + a[i]); i++; removed++; }
        else { rows.push(`<div class="diff-line diff-add">+ ${esc(b[j])}</div>`); plain.push('+ ' + b[j]); j++; added++; }
      }
      while (i < m) { const l = a[i++]; rows.push(`<div class="diff-line diff-del">- ${esc(l)}</div>`); plain.push('- ' + l); removed++; }
      while (j < n) { const l = b[j++]; rows.push(`<div class="diff-line diff-add">+ ${esc(l)}</div>`); plain.push('+ ' + l); added++; }
      out.innerHTML = rows.join('');
      lastPlain = plain.join('\n');
      stats.textContent = `· +${added} added · -${removed} removed`;
    };
    aEl.oninput = bEl.oninput = wsEl.onchange = compute;
    stage.querySelector('#dCopy').onclick = () => copy(lastPlain, 'Diff copied');
    stage.querySelector('#dClear').onclick = () => { aEl.value = ''; bEl.value = ''; compute(); };
    compute();
  }

  /* 8. Color Contrast & Palette Generator */
  function renderColorTool(stage) {
    stage.innerHTML = `
      <h3>WCAG Color Contrast &amp; Palette Studio</h3>
      <p class="lab-desc">Verify AA/AAA readability ratios and generate click-to-copy tonal scales.</p>
      <div class="lab-toolbar">
        <label class="muted-note">Foreground <input type="color" id="cFg" value="#F7F6F2" /> <input id="cFgTxt" class="text-input" style="width:94px;padding:5px 8px;font-family:var(--font-mono);" value="#F7F6F2" /></label>
        <label class="muted-note">Background <input type="color" id="cBg" value="#0F5C4D" /> <input id="cBgTxt" class="text-input" style="width:94px;padding:5px 8px;font-family:var(--font-mono);" value="#0F5C4D" /></label>
        <button class="btn btn-sm" id="cSwap">⇄ Swap</button>
      </div>
      <div id="cPreview" class="contrast-preview">
        <div id="cRatio" style="font-family:var(--font-serif);font-size:44px;line-height:1.1;">7.24 : 1</div>
        <p style="margin:6px 0 12px;font-size:15px;">Readable typography earns every pixel on screen.</p>
        <div id="cBadges" class="flex-row" style="justify-content:center;"></div>
      </div>
      <label class="field-label mt-md">Tonal Shades from Background (click any swatch to copy)</label>
      <div id="cPalette" class="palette-row"></div>
    `;
    const fg = stage.querySelector('#cFg'), fgT = stage.querySelector('#cFgTxt');
    const bg = stage.querySelector('#cBg'), bgT = stage.querySelector('#cBgTxt');
    const prev = stage.querySelector('#cPreview'), ratioEl = stage.querySelector('#cRatio');
    const badges = stage.querySelector('#cBadges'), pal = stage.querySelector('#cPalette');
    const hexToRgb = (hex) => {
      let h = hex.replace('#', '');
      if (h.length === 3) h = h.split('').map(c => c + c).join('');
      const n = parseInt(h, 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    };
    const lum = ([r, g, b]) => {
      const a = [r, g, b].map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
      return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2];
    };
    const shade = (hex, pct) => {
      const [r, g, b] = hexToRgb(hex);
      const t = pct < 0 ? 0 : 255;
      const p = Math.abs(pct);
      const conv = (v) => Math.round((t - v) * p + v).toString(16).padStart(2, '0');
      return '#' + conv(r) + conv(g) + conv(b);
    };
    const draw = () => {
      const f = /^#[0-9a-f]{3,6}$/i.test(fg.value) ? fg.value : '#FFFFFF';
      const b = /^#[0-9a-f]{3,6}$/i.test(bg.value) ? bg.value : '#0F5C4D';
      const l1 = lum(hexToRgb(f)), l2 = lum(hexToRgb(b));
      const r = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
      prev.style.color = f; prev.style.background = b;
      ratioEl.textContent = r.toFixed(2) + ' : 1';
      badges.innerHTML = [
        ['AA Large (3:1)', r >= 3],
        ['AA Normal (4.5:1)', r >= 4.5],
        ['AAA Large (4.5:1)', r >= 4.5],
        ['AAA Normal (7:1)', r >= 7]
      ].map(([lbl, ok]) => `<span class="badge" style="background:rgba(255,255,255,0.18);color:${f};border:1px solid ${f}44;">${ok ? '✓' : '✗'} ${lbl}</span>`).join('');
      const shades = [shade(b, -0.45), shade(b, -0.2), b, shade(b, 0.35), shade(b, 0.72)];
      pal.innerHTML = shades.map(c => `
        <div class="swatch" data-copy-hex="${c}">
          <div class="swatch-color" style="background:${c};"></div>
          <div class="swatch-code">${c.toUpperCase()}</div>
        </div>
      `).join('');
      pal.querySelectorAll('[data-copy-hex]').forEach(el => el.onclick = () => copy(el.dataset.copyHex));
    };
    fg.oninput = () => { fgT.value = fg.value.toUpperCase(); draw(); };
    bg.oninput = () => { bgT.value = bg.value.toUpperCase(); draw(); };
    fgT.oninput = () => { if (/^#[0-9a-f]{6}$/i.test(fgT.value)) { fg.value = fgT.value; draw(); } };
    bgT.oninput = () => { if (/^#[0-9a-f]{6}$/i.test(bgT.value)) { bg.value = bgT.value; draw(); } };
    stage.querySelector('#cSwap').onclick = () => {
      const t = fg.value; fg.value = bg.value; bg.value = t;
      fgT.value = fg.value.toUpperCase(); bgT.value = bg.value.toUpperCase(); draw();
    };
    draw();
  }

  /* 9. JWT Decoder & Unix Timestamp Converter */
  function renderJwtTool(stage) {
    stage.innerHTML = `
      <h3>JWT Decoder &amp; Unix Timestamp Converter</h3>
      <p class="lab-desc">Inspect JSON Web Tokens locally (never transmitted) and convert epoch timestamps bidirectionally.</p>
      <div class="note-box is-con mb-sm" role="alert">
        <strong>Security Warning — Signature NOT Verified:</strong> Decoding a JWT only reads its Base64URL header and payload. It does <em>not</em> verify authenticity or cryptographic signatures. Never trust decoded claims for security decisions.
      </div>
      <div class="flex-row" style="justify-content:space-between;">
        <label class="field-label" for="jwtIn" style="margin:0;">Paste JWT Token</label>
        <button class="btn btn-sm btn-ghost" type="button" id="jwtClear">Clear</button>
      </div>
      <textarea id="jwtIn" class="code-area mt-sm" style="min-height:80px;" placeholder="eyJhbGciOi..."></textarea>
      <div class="lab-split mt-sm">
        <div><label class="field-label">Header (Unverified)</label><div id="jwtH" class="mono-out">—</div></div>
        <div><label class="field-label">Payload (Unverified) <span id="jwtExp" class="muted-note"></span></label><div id="jwtP" class="mono-out">—</div></div>
      </div>

      <div class="mt-md pt-md" style="border-top:1px solid var(--border);padding-top:18px;">
        <label class="field-label" for="tsIn">Unix Epoch (seconds or ms) ↔ Human Date</label>
        <div class="flex-row">
          <input id="tsIn" class="text-input" style="max-width:260px;font-family:var(--font-mono);" value="${Math.floor(Date.now() / 1000)}" />
          <button class="btn btn-sm" id="tsNow">Use Now</button>
          <button class="btn btn-sm btn-ghost" id="tsCopyIso">Copy ISO</button>
        </div>
        <div id="tsOut" class="mono-out mt-sm"></div>
      </div>
    `;
    const jwtIn = stage.querySelector('#jwtIn');
    jwtIn.value = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1dGthcnNoLWRlbW8iLCJuYW1lIjoiT3BlbiBTb3VyY2UgQnVpbGRlciIsImlhdCI6MTc2NjQyODgwMCwiZXhwIjoxNzk4MDYxOTk5fQ.signature_not_verified_locally';
    const decodeB64Url = (seg) => {
      const pad = seg.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(seg.length / 4) * 4, '=');
      const bin = atob(pad);
      const bytes = Uint8Array.from(bin, c => c.charCodeAt(0));
      return JSON.stringify(JSON.parse(new TextDecoder().decode(bytes)), null, 2);
    };
    const parseJwt = () => {
      const parts = jwtIn.value.trim().split('.');
      if (parts.length < 2) {
        stage.querySelector('#jwtH').textContent = 'Invalid JWT format';
        stage.querySelector('#jwtP').textContent = 'Expected header.payload.signature';
        return;
      }
      try {
        stage.querySelector('#jwtH').textContent = decodeB64Url(parts[0]);
        const payload = decodeB64Url(parts[1]);
        stage.querySelector('#jwtP').textContent = payload;
        const obj = JSON.parse(payload);
        const expEl = stage.querySelector('#jwtExp');
        if (obj.exp) {
          const d = new Date(obj.exp * 1000);
          expEl.textContent = `· ${d < new Date() ? 'Expired' : 'Expires'} ${d.toISOString().slice(0, 10)}`;
          expEl.style.color = d < new Date() ? 'var(--danger)' : 'var(--accent)';
        } else expEl.textContent = '';
      } catch (e) {
        stage.querySelector('#jwtP').textContent = 'Decode error: ' + e.message;
      }
    };
    jwtIn.oninput = parseJwt;
    stage.querySelector('#jwtClear')?.addEventListener('click', () => { jwtIn.value = ''; parseJwt(); });
    parseJwt();

    const tsIn = stage.querySelector('#tsIn'), tsOut = stage.querySelector('#tsOut');
    let lastIso = '';
    const parseTs = () => {
      const raw = tsIn.value.trim();
      const num = Number(raw);
      if (!raw || Number.isNaN(num)) { tsOut.textContent = 'Enter a numeric Unix timestamp'; return; }
      const ms = raw.length >= 13 ? num : num * 1000;
      const d = new Date(ms);
      lastIso = d.toISOString();
      tsOut.textContent = `UTC / ISO: ${d.toISOString()}\nLocal:     ${d.toString()}\nSeconds:   ${Math.floor(ms / 1000)}`;
    };
    tsIn.oninput = parseTs;
    stage.querySelector('#tsNow').onclick = () => { tsIn.value = Math.floor(Date.now() / 1000); parseTs(); };
    stage.querySelector('#tsCopyIso').onclick = () => copy(lastIso);
    parseTs();
  }

  /* 10. CLI Recipe Builder (FFmpeg, yt-dlp, Git) */
  function renderCliTool(stage) {
    stage.innerHTML = `
      <h3>CLI Power-Recipe Builder</h3>
      <p class="lab-desc">Generate safe, ready-to-paste commands for <code>ffmpeg</code>, <code>yt-dlp</code>, and <code>git</code> without memorizing flags.</p>
      <div class="lab-split">
        <div class="surface-card" style="background:var(--bg-elevated);">
          <strong style="font-size:14px;">FFmpeg Video Utility</strong>
          <div class="mt-sm" style="display:flex;flex-direction:column;gap:8px;">
            <input id="ffIn" class="text-input" value="input.mp4" placeholder="Input file" />
            <select id="ffTask" class="select-input">
              <option value="compress">Compress sharply (H.265 / CRF 26)</option>
              <option value="trim">Lossless trim (00:01:00 → 00:02:30)</option>
              <option value="mp3">Extract MP3 audio</option>
              <option value="gif">Convert to crisp 12fps GIF</option>
              <option value="mute">Strip audio track cleanly</option>
            </select>
            <div class="cli-box"><code id="ffOut"></code><button class="btn btn-sm" id="ffCopy">Copy</button></div>
          </div>
        </div>
        <div class="surface-card" style="background:var(--bg-elevated);">
          <strong style="font-size:14px;">yt-dlp Media Archiver</strong>
          <div class="mt-sm" style="display:flex;flex-direction:column;gap:8px;">
            <input id="ydUrl" class="text-input" value="https://example.org/lecture" placeholder="Media page URL" />
            <select id="ydTask" class="select-input">
              <option value="best">Best MP4 + subtitles</option>
              <option value="1080">Cap at 1080p MP4</option>
              <option value="audio">Best Audio → MP3</option>
              <option value="subs">Download subtitles only (.srt)</option>
            </select>
            <div class="cli-box"><code id="ydOut"></code><button class="btn btn-sm" id="ydCopy">Copy</button></div>
          </div>
        </div>
      </div>
      <div class="surface-card mt-md" style="background:var(--bg-elevated);">
        <strong style="font-size:14px;">Essential Git Rescue Commands</strong>
        <div style="display:flex;flex-direction:column;gap:8px;margin-top:10px;">
          ${[
            ['Undo last commit (keep edits)', 'git reset --soft HEAD~1'],
            ['Shallow clone fastest (latest commit only)', 'git clone --depth 1 <repo-url>'],
            ['Discard uncommitted changes safely', 'git stash push -u'],
            ['Compact branch history graph', 'git log --oneline --graph --all -n 20']
          ].map(([lbl, cmd]) => `
            <div class="flex-row" style="justify-content:space-between;">
              <span class="muted-note">${esc(lbl)}</span>
              <div class="cli-box" style="flex:1;max-width:420px;"><code>${esc(cmd)}</code><button class="btn btn-sm" data-git-copy="${esc(cmd)}">Copy</button></div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
    const ffIn = stage.querySelector('#ffIn'), ffTask = stage.querySelector('#ffTask'), ffOut = stage.querySelector('#ffOut');
    const ydUrl = stage.querySelector('#ydUrl'), ydTask = stage.querySelector('#ydTask'), ydOut = stage.querySelector('#ydOut');
    const safeArg = (s) => String(s || '').replace(/([\\"`$])/g, '\\$1');
    const drawFf = () => {
      const f = safeArg(ffIn.value.trim() || 'input.mp4');
      const cmds = {
        compress: `ffmpeg -i "${f}" -vcodec libx265 -crf 26 -acodec copy "compressed_${f}"`,
        trim: `ffmpeg -ss 00:01:00 -to 00:02:30 -i "${f}" -c copy "clip_${f}"`,
        mp3: `ffmpeg -i "${f}" -vn -ab 192k -ar 44100 "audio.mp3"`,
        gif: `ffmpeg -i "${f}" -vf "fps=12,scale=640:-1:flags=lanczos" -loop 0 "output.gif"`,
        mute: `ffmpeg -i "${f}" -c copy -an "muted_${f}"`
      };
      ffOut.textContent = cmds[ffTask.value];
    };
    const drawYd = () => {
      const u = safeArg(ydUrl.value.trim() || '<URL>');
      const cmds = {
        best: `yt-dlp -f "bv*+ba/b" --merge-output-format mp4 --write-subs "${u}"`,
        1080: `yt-dlp -f "bv*[height<=1080]+ba/b[height<=1080]" --merge-output-format mp4 "${u}"`,
        audio: `yt-dlp -x --audio-format mp3 --audio-quality 0 "${u}"`,
        subs: `yt-dlp --write-auto-subs --sub-format srt --skip-download "${u}"`
      };
      ydOut.textContent = cmds[ydTask.value];
    };
    ffIn.oninput = ffTask.onchange = drawFf;
    ydUrl.oninput = ydTask.onchange = drawYd;
    stage.querySelector('#ffCopy').onclick = () => copy(ffOut.textContent);
    stage.querySelector('#ydCopy').onclick = () => copy(ydOut.textContent);
    stage.querySelectorAll('[data-git-copy]').forEach(b => b.onclick = () => copy(b.dataset.gitCopy));
    drawFf(); drawYd();
  }

  /* 11. Real AES-256-GCM Authenticated Encryption Vault (Web Crypto API) */
  function renderVaultTool(stage) {
    stage.innerHTML = `
      <h3>AES-256-GCM Encryption Vault (Client-Side)</h3>
      <p class="lab-desc">Encrypt and decrypt secrets privately in your browser using <strong>AES-256-GCM</strong> authenticated encryption + <strong>PBKDF2-SHA256 (310,000 iterations)</strong> with random 16-byte salt &amp; 12-byte IV. Zero server uploads.</p>
      <div class="mb-sm">
        <label class="field-label" for="vPass">Passphrase</label>
        <input id="vPass" type="password" class="text-input" placeholder="Enter a strong passphrase (never sent anywhere)…" autocomplete="off" />
      </div>
      <div class="lab-toolbar">
        <button class="btn btn-primary btn-sm" id="vEncrypt">Encrypt (AES-256-GCM)</button>
        <button class="btn btn-sm" id="vDecrypt">Decrypt Envelope</button>
        <button class="btn btn-sm btn-ghost" id="vCopy">Copy Output</button>
        <button class="btn btn-sm btn-ghost" id="vClear">Clear</button>
      </div>
      <div id="vStatus" class="muted-note mb-sm"></div>
      <div class="lab-split">
        <div>
          <label class="field-label" for="vIn">Input (Plaintext or Encrypted JSON Envelope)</label>
          <textarea id="vIn" class="code-area" spellcheck="false" placeholder="Enter text to encrypt, or paste an AES-256-GCM JSON envelope to decrypt…"></textarea>
        </div>
        <div>
          <label class="field-label" for="vOut">Output</label>
          <textarea id="vOut" class="code-area" readonly spellcheck="false"></textarea>
        </div>
      </div>
    `;
    const passEl = stage.querySelector('#vPass');
    const inEl = stage.querySelector('#vIn');
    const outEl = stage.querySelector('#vOut');
    const stEl = stage.querySelector('#vStatus');

    const toB64 = (buf) => {
      const bytes = new Uint8Array(buf);
      let s = '';
      for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
      return btoa(s);
    };
    const fromB64 = (str) => Uint8Array.from(atob(str), c => c.charCodeAt(0));

    async function deriveKey(passphrase, salt, usage) {
      const enc = new TextEncoder();
      const baseKey = await crypto.subtle.importKey('raw', enc.encode(passphrase), 'PBKDF2', false, ['deriveKey']);
      return crypto.subtle.deriveKey(
        { name: 'PBKDF2', salt, iterations: 310000, hash: 'SHA-256' },
        baseKey,
        { name: 'AES-GCM', length: 256 },
        false,
        [usage]
      );
    }

    stage.querySelector('#vEncrypt').onclick = async () => {
      if (!window.crypto?.subtle) { stEl.textContent = 'Web Crypto requires http://127.0.0.1:8080 or HTTPS.'; return; }
      const pw = passEl.value;
      const text = inEl.value;
      if (!pw || pw.length < 4) { stEl.textContent = 'Enter a passphrase (at least 4 characters; 12+ recommended).'; return; }
      if (!text) { stEl.textContent = 'Enter plaintext to encrypt.'; return; }
      try {
        const salt = crypto.getRandomValues(new Uint8Array(16));
        const iv = crypto.getRandomValues(new Uint8Array(12));
        const key = await deriveKey(pw, salt, 'encrypt');
        const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(text));
        const env = { alg: 'AES-256-GCM', kdf: 'PBKDF2-SHA256', iterations: 310000, salt: toB64(salt), iv: toB64(iv), data: toB64(ct) };
        outEl.value = JSON.stringify(env, null, 2);
        stEl.textContent = 'Encrypted with AES-256-GCM (310,000 PBKDF2-SHA256 iterations).';
      } catch (e) {
        stEl.textContent = `Encryption failed: ${e.message}`;
      }
    };

    stage.querySelector('#vDecrypt').onclick = async () => {
      if (!window.crypto?.subtle) { stEl.textContent = 'Web Crypto requires http://127.0.0.1:8080 or HTTPS.'; return; }
      const pw = passEl.value;
      if (!pw) { stEl.textContent = 'Enter the passphrase used to encrypt this envelope.'; return; }
      try {
        const env = JSON.parse(inEl.value.trim());
        if (env.alg !== 'AES-256-GCM' || !env.salt || !env.iv || !env.data) throw new Error('Invalid AES-256-GCM envelope');
        const salt = fromB64(env.salt);
        const iv = fromB64(env.iv);
        const data = fromB64(env.data);
        const key = await deriveKey(pw, salt, 'decrypt');
        const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, data);
        outEl.value = new TextDecoder().decode(pt);
        stEl.textContent = 'Decrypted and authentication tag verified.';
      } catch {
        outEl.value = '';
        stEl.textContent = 'Decryption failed — wrong passphrase or tampered ciphertext.';
      }
    };

    stage.querySelector('#vCopy').onclick = () => copy(outEl.value, 'Vault output copied');
    stage.querySelector('#vClear').onclick = () => { inEl.value = ''; outEl.value = ''; passEl.value = ''; stEl.textContent = ''; };
  }

  function initLab() {
    const nav = document.getElementById('labNav');
    const stage = document.getElementById('labStage');
    if (!nav || !stage) return;

    nav.innerHTML = TOOLS.map((t, i) => `
      <button class="lab-nav-btn ${i === 0 ? 'is-active' : ''}" type="button" data-lab-tool="${t.id}">
        <span>${esc(t.label)}</span>
      </button>
    `).join('');

    const select = (id) => {
      nav.querySelectorAll('.lab-nav-btn').forEach(b => b.classList.toggle('is-active', b.dataset.labTool === id));
      renderTool(id, stage);
    };

    nav.querySelectorAll('.lab-nav-btn').forEach(btn => {
      btn.addEventListener('click', () => select(btn.dataset.labTool));
    });

    select('json');
    window.UTKARSH_SELECT_LAB = select;
  }

  window.UTKARSH_LAB = { init: initLab, tools: TOOLS };
})();
