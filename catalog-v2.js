/* ==========================================================================
   UTKARSH v2 — Expanded Research Pack & Rich Tool Dossiers
   Adds 4 new categories (Audio/Music, Science/Data, Hardware/CAD, Android FOSS),
   24 newly verified free/open-source gems, 2026 Free AI API registry,
   and enriches EVERY tool with capabilities, bestFor, caveats, privacy,
   offline flag, footprint, difficulty, and complementary related tools.
   Works in both browser (`window.*`) and Node.js (`module.exports`).
   ========================================================================== */

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory;
  } else {
    factory(root);
  }
})(typeof self !== 'undefined' ? self : this, function (scope) {
  const EXTRA_CATEGORIES = [
    { id: 'audio-music', label: 'Audio & Music DAWs' },
    { id: 'science-data', label: 'Science, Math & GIS' },
    { id: 'hardware-maker', label: 'Hardware, PCB & CAD' },
    { id: 'android-foss', label: 'Android FOSS (F-Droid)' }
  ];

  // Add missing categories cleanly
  const cats = scope.UTKARSH_CATEGORIES || [];
  EXTRA_CATEGORIES.forEach(ec => {
    if (!cats.some(c => c.id === ec.id)) cats.push(ec);
  });

  const NEW_TOOLS = [
    // ── ANDROID FOSS (F-DROID) HIDDEN GEMS ──────────────────────────────────
    {
      id: 'obtainium',
      name: 'Obtainium',
      tier: 'gem',
      category: 'android-foss',
      repo: 'ImranR98/Obtainium',
      url: 'https://obtainium.imranr.dev',
      license: 'GPL-3.0',
      stars: 11500,
      platforms: ['Android'],
      replaces: ['Sideloading APKs manually'],
      tagline: 'Install and automatically update open-source Android apps straight from their official GitHub, GitLab, Codeberg, or F-Droid releases.',
      whyGem: 'Cuts out middleman app stores completely — gets official verified updates the minute maintainers publish them.',
      cli: { fdroid: 'dev.imranr.obtainium' },
      tags: ['android', 'fdroid', 'updater', 'github', 'apk'],
      capabilities: ['Tracks GitHub/GitLab/Codeberg releases directly', 'One-tap batch background updates', 'Export/import app list JSON', 'SHA-256 verification options'],
      bestFor: 'Android users who want fresh official FOSS releases without Play Store accounts.',
      caveats: 'Requires enabling "Install unknown apps" permission; user should only add trusted repos.',
      footprint: 'Tiny (<15 MB)',
      related: ['localsend', 'newpipe', 'antennapod']
    },
    {
      id: 'newpipe',
      name: 'NewPipe',
      tier: 'gem',
      category: 'android-foss',
      repo: 'TeamNewPipe/NewPipe',
      url: 'https://newpipe.net',
      license: 'GPL-3.0',
      stars: 34000,
      platforms: ['Android'],
      replaces: ['YouTube Premium (background/audio)'],
      tagline: 'Lightweight ad-free Android player for YouTube, PeerTube, SoundCloud, and Bandcamp with background play, pop-up window, and offline downloads.',
      whyGem: 'Zero Google account needed, zero trackers, local subscriptions stored strictly on your phone.',
      cli: { fdroid: 'org.schabi.newpipe' },
      tags: ['android', 'video', 'youtube', 'audio', 'privacy'],
      capabilities: ['Ad-free playback & Sponsor-free control', 'Background audio & picture-in-picture', 'Offline audio/video/subtitle saves', 'Local playlists & subscriptions'],
      bestFor: 'Listening to lectures, podcasts, and music without ads or Google tracking.',
      caveats: 'Cannot post comments or sync with a Google account (by design).',
      footprint: 'Tiny (<15 MB)',
      related: ['yt-dlp', 'antennapod', 'obtainium']
    },
    {
      id: 'antennapod',
      name: 'AntennaPod',
      tier: 'gem',
      category: 'android-foss',
      repo: 'AntennaPod/AntennaPod',
      url: 'https://antennapod.org',
      license: 'MIT',
      stars: 7000,
      platforms: ['Android'],
      replaces: ['Pocket Casts Plus', 'Spotify Podcasts'],
      tagline: 'Polished, zero-ad, community-built podcast manager with variable speed, auto-downloads, chapter marks, and OPML import/export.',
      whyGem: 'Cleanest podcast player on Android — never locks basic features behind monthly subscriptions.',
      cli: { fdroid: 'de.danoeh.antennapod' },
      tags: ['android', 'podcast', 'audio', 'offline'],
      capabilities: ['Open podcast directory search', 'Auto-download & sleep timer', 'Playback speed & silence skipping', 'Full OPML backup & restore'],
      bestFor: 'Daily podcast listeners wanting a calm, ad-free library.',
      caveats: 'Android-only (pair with Audiobookshelf for cross-device sync).',
      footprint: 'Tiny (<20 MB)',
      related: ['audiobookshelf', 'newpipe', 'obtainium']
    },
    {
      id: 'aegis-2fa',
      name: 'Aegis Authenticator',
      tier: 'gem',
      category: 'android-foss',
      repo: 'beemdevelopment/Aegis',
      url: 'https://getaegis.app',
      license: 'GPL-3.0',
      stars: 10500,
      platforms: ['Android'],
      replaces: ['Google Authenticator', 'Authy'],
      tagline: 'Encrypted, open-source 2FA/TOTP vault for Android supporting biometric lock, icon packs, and automatic encrypted backups you actually own.',
      whyGem: 'Unlike Authy (which killed desktop apps) or unencrypted apps, Aegis keeps your 2FA tokens portable and AES-256 protected.',
      cli: { fdroid: 'com.beemdevelopment.aegis' },
      tags: ['android', '2fa', 'totp', 'security', 'privacy'],
      capabilities: ['TOTP & HOTP standard codes', 'Encrypted vault + auto-backup', 'Import from Google Auth / Authy / Steam', 'Screenshot blocking & biometric unlock'],
      bestFor: 'Anyone protecting banking, email, and GitHub accounts with 2FA.',
      caveats: 'Android only; keep an encrypted backup copy in Syncthing or cloud vault.',
      footprint: 'Tiny (<15 MB)',
      related: ['bitwarden', 'keepassxc', 'keepassdx']
    },
    {
      id: 'keepassdx',
      name: 'KeePassDX',
      tier: 'gem',
      category: 'android-foss',
      repo: 'Kunzisoft/KeePassDX',
      url: 'https://www.keepassdx.com',
      license: 'GPL-3.0',
      stars: 5500,
      platforms: ['Android'],
      replaces: ['1Password Mobile', 'LastPass Mobile'],
      tagline: 'Material-designed offline KeePass password & passkey manager for Android with zero internet permission required and biometric unlock.',
      whyGem: 'Pairs seamlessly with KeePassXC on desktop + Syncthing for a 100% cloudless password ecosystem.',
      cli: { fdroid: 'com.kunzisoft.keepass.libre' },
      tags: ['android', 'passwords', 'offline', 'security'],
      capabilities: ['Opens `.kdbx` KeePassXC databases', 'Zero network permissions', 'Android Autofill & Passkeys', 'Built-in Magikeyboard & TOTP'],
      bestFor: 'Privacy-first mobile users avoiding cloud password servers.',
      caveats: 'Does not sync by itself — pair with Syncthing or WebDAV.',
      footprint: 'Tiny (<20 MB)',
      related: ['keepassxc', 'syncthing', 'aegis-2fa']
    },
    {
      id: 'kde-connect',
      name: 'KDE Connect',
      tier: 'gem',
      category: 'android-foss',
      repo: 'KDE/kdeconnect-kde',
      url: 'https://kdeconnect.kde.org',
      license: 'GPL-2.0',
      stars: 3400,
      platforms: ['Android', 'Windows', 'macOS', 'Linux', 'iOS'],
      replaces: ['Phone Link', 'Pushbullet'],
      tagline: 'Bridge your phone and computer securely over Wi-Fi: shared clipboard, SMS notifications, mouse touchpad, media pause, and instant file push.',
      whyGem: 'Turns your phone into a presentation clicker and remote touchpad while sharing clipboards silently.',
      cli: { winget: 'KDE.KDEConnect', flatpak: 'org.kde.kdeconnect', fdroid: 'org.kde.kdeconnect_tp' },
      tags: ['android', 'clipboard', 'sync', 'remote', 'lan'],
      capabilities: ['Universal clipboard sync', 'PC notifications & SMS reply', 'Remote trackpad & keyboard', 'Find my phone & media control'],
      bestFor: 'Seamless phone-to-PC integration across Windows, Linux, and macOS.',
      caveats: 'Both devices must be on the same local Wi-Fi network.',
      footprint: 'Light (<50 MB)',
      related: ['localsend', 'syncthing', 'deskflow']
    },
    {
      id: 'organic-maps',
      name: 'Organic Maps',
      tier: 'gem',
      category: 'android-foss',
      repo: 'organicmaps/organicmaps',
      url: 'https://organicmaps.app',
      license: 'Apache-2.0',
      stars: 11500,
      platforms: ['Android', 'iOS', 'Linux'],
      replaces: ['Google Maps (offline/hiking)'],
      tagline: 'Fast, privacy-first offline maps and turn-by-turn GPS powered by OpenStreetMap — zero ads, zero tracking, zero battery drain.',
      whyGem: 'Works brilliantly on treks, trains, and flights with zero cellular signal across India and worldwide.',
      cli: { fdroid: 'app.organicmaps' },
      tags: ['maps', 'gps', 'offline', 'android', 'travel'],
      capabilities: ['Full offline country/state maps', 'Car, cycling & hiking routing', 'Contour lines & transit stops', 'Zero ads & zero telemetry'],
      bestFor: 'Travelers, hikers, and privacy users needing fast offline navigation.',
      caveats: 'No live traffic congestion data (since it collects zero user location data).',
      footprint: 'Light (app tiny; maps optional)',
      related: ['qgis', 'obtainium', 'fossify-gallery']
    },
    {
      id: 'fossify-gallery',
      name: 'Fossify Gallery',
      tier: 'gem',
      category: 'android-foss',
      repo: 'FossifyOrg/Gallery',
      url: 'https://github.com/FossifyOrg/Gallery',
      license: 'GPL-3.0',
      stars: 3200,
      platforms: ['Android'],
      replaces: ['Ad-filled phone gallery apps'],
      tagline: 'Clean, lightning-fast offline Android photo/video gallery with built-in crop/rotate editor, hidden PIN folders, and zero ads or cloud nagging.',
      whyGem: 'Revived open-source successor to Simple Gallery — zero permissions creep, pure speed.',
      cli: { fdroid: 'org.fossify.gallery' },
      tags: ['android', 'photos', 'gallery', 'offline', 'privacy'],
      capabilities: ['Instant local photo/video browsing', 'Built-in image editor & EXIF view', 'PIN/fingerprint hidden folder lock', 'Recycle bin & custom folder hiding'],
      bestFor: 'Replacing bloated OEM phone galleries on Android.',
      caveats: 'Local-only gallery — pair with Immich for automated backup.',
      footprint: 'Tiny (<15 MB)',
      related: ['immich', 'localsend', 'obtainium']
    },

    // ── HARDWARE, PCB, ELECTRONICS & CAD ────────────────────────────────────
    {
      id: 'kicad',
      name: 'KiCad EDA',
      tier: 'classic',
      category: 'hardware-maker',
      repo: 'KiCad/kicad-source-mirror',
      url: 'https://www.kicad.org',
      license: 'GPL-3.0',
      stars: 3000,
      platforms: ['Windows', 'macOS', 'Linux'],
      replaces: ['Altium Designer ($3,000+)', 'Autodesk Eagle'],
      tagline: 'Industry-grade open-source schematic capture and multi-layer PCB layout suite with integrated SPICE simulator and real-time 3D board viewer.',
      whyGem: 'Used commercially by major hardware startups — zero pin/board-size limits ever.',
      cli: { winget: 'KiCad.KiCad', brew: 'brew install --cask kicad', flatpak: 'org.kicad.KiCad' },
      tags: ['pcb', 'electronics', 'hardware', 'eda', 'kicad'],
      capabilities: ['Schematic + multi-layer PCB routing', 'Built-in 3D ray-traced board viewer', 'Integrated ngspice circuit simulation', 'Huge standard footprint libraries'],
      bestFor: 'Electrical engineers, hobbyists, Arduino/ESP32 makers, and students.',
      caveats: 'Steep learning curve for first-time PCB designers (great free YouTube tutorials).',
      footprint: 'Medium (~1.2 GB with libs)',
      related: ['freecad', 'openscad', 'orcaslicer']
    },
    {
      id: 'openscad',
      name: 'OpenSCAD',
      tier: 'gem',
      category: 'hardware-maker',
      repo: 'openscad/openscad',
      url: 'https://openscad.org',
      license: 'GPL-2.0',
      stars: 8200,
      platforms: ['Windows', 'macOS', 'Linux', 'Web'],
      replaces: ['Manual parametric tweaking'],
      tagline: 'The programmer\'s 3D CAD modeler: write concise geometry scripts to produce exact, Git-versioned, customizable STL models for 3D printing.',
      whyGem: 'Change one variable (`wall_thickness = 3`) and every screw hole, hinge, and lid updates automatically.',
      cli: { winget: 'OpenSCAD.OpenSCAD', brew: 'brew install --cask openscad' },
      tags: ['cad', '3d-printing', 'code', 'parametric'],
      capabilities: ['Code-driven CSG solid modeling', 'Fully parametric STL/3MF export', 'Git-friendly plain `.scad` files', 'Perfect for enclosures & brackets'],
      bestFor: 'Developers and makers designing functional mechanical parts.',
      caveats: 'Not meant for organic sculpting (use Blender for characters/art).',
      footprint: 'Light (<100 MB)',
      related: ['freecad', 'orcaslicer', 'kicad']
    },

    // ── SCIENCE, MATH, GIS & DATA ───────────────────────────────────────────
    {
      id: 'qgis',
      name: 'QGIS',
      tier: 'classic',
      category: 'science-data',
      repo: 'qgis/QGIS',
      url: 'https://qgis.org',
      license: 'GPL-2.0',
      stars: 11800,
      platforms: ['Windows', 'macOS', 'Linux'],
      replaces: ['Esri ArcGIS ($1,500+/yr)'],
      tagline: 'Professional geographic information system (GIS) to create, analyze, visualize, and publish geospatial maps, satellite layers, and urban datasets.',
      whyGem: 'Powers national mapping agencies, environmental scientists, and researchers worldwide at $0.',
      cli: { winget: 'OSGeo.QGIS_LTR', brew: 'brew install --cask qgis', flatpak: 'org.qgis.qgis' },
      tags: ['gis', 'maps', 'science', 'geospatial', 'data'],
      capabilities: ['Vector/raster spatial analysis', 'Python PyQGIS automation & plugins', 'Print-ready cartographic layouts', 'Reads GeoJSON, Shapefile, PostGIS'],
      bestFor: 'Geography students, urban planners, researchers, and climate analysts.',
      caveats: 'Large ecosystem of plugins — start with the LTR (Long-Term Release) build.',
      footprint: 'Medium (~1 GB)',
      related: ['duckdb', 'openrefine', 'organic-maps']
    },
    {
      id: 'qalculate',
      name: 'Qalculate!',
      tier: 'gem',
      category: 'science-data',
      repo: 'Qalculate/libqalculate',
      url: 'https://qalculate.github.io',
      license: 'GPL-2.0',
      stars: 2200,
      platforms: ['Windows', 'macOS', 'Linux', 'Android'],
      replaces: ['Wolfram Alpha (offline basics)', 'OEM calculators'],
      tagline: 'Insanely capable desktop calculator that understands physical units, live currencies, calculus, symbolic algebra, matrices, and programming bases.',
      whyGem: 'Type `500 INR to USD` or `integrate(x^2, 0, 5)` or `250 MB / 12 Mbps` and get exact answers instantly.',
      cli: { winget: 'Qalculate.Qalculate-Qt', brew: 'brew install qalculate-gtk', flatpak: 'io.github.Qalculate' },
      tags: ['calculator', 'math', 'units', 'physics', 'science'],
      capabilities: ['Unit conversion & dimensional analysis', 'Symbolic algebra & calculus', 'Currency conversion (optional fetch)', 'Binary/hex/bitwise programmer mode'],
      bestFor: 'Students, engineers, physicists, and everyday quick conversions.',
      caveats: 'Dense interface at first, yet works effortlessly as a simple calculator.',
      footprint: 'Tiny (<30 MB)',
      related: ['typst', 'marimo', 'octave']
    },
    {
      id: 'octave',
      name: 'GNU Octave',
      tier: 'classic',
      category: 'science-data',
      repo: 'gnu-octave/octave',
      url: 'https://octave.org',
      license: 'GPL-3.0',
      stars: 200,
      platforms: ['Windows', 'macOS', 'Linux'],
      replaces: ['MATLAB ($800+/yr)'],
      tagline: 'Free scientific programming environment largely syntax-compatible with MATLAB for numerical computing, signal processing, and plotting.',
      whyGem: 'Run university engineering `.m` scripts and control-system labs with zero student license expiry.',
      cli: { winget: 'GNU.Octave', brew: 'brew install octave', flatpak: 'org.octave.Octave' },
      tags: ['math', 'matlab', 'science', 'engineering', 'simulation'],
      capabilities: ['Linear algebra & differential equations', 'MATLAB `.m` script compatibility', '2D/3D scientific plotting', 'Signal & image processing packages'],
      bestFor: 'Engineering students and researchers escaping MATLAB licenses.',
      caveats: 'No direct Simulink clone; pair with Python + marimo for ML workloads.',
      footprint: 'Medium (~600 MB)',
      related: ['marimo', 'qalculate', 'duckdb']
    },
    {
      id: 'tesseract',
      name: 'Tesseract OCR',
      tier: 'classic',
      category: 'science-data',
      repo: 'tesseract-ocr/tesseract',
      url: 'https://github.com/tesseract-ocr/tesseract',
      license: 'Apache-2.0',
      stars: 68000,
      platforms: ['Windows', 'macOS', 'Linux', 'CLI'],
      replaces: ['Paid OCR APIs'],
      tagline: 'Open-source optical character recognition engine supporting 100+ languages (including Hindi, Tamil, Bengali, English) completely offline.',
      whyGem: 'Powers Stirling-PDF, NAPS2, and Paperless-ngx under the hood for extracting text from scanned books.',
      cli: { winget: 'UB-Mannheim.TesseractOCR', brew: 'brew install tesseract', apt: 'sudo apt install tesseract-ocr' },
      tags: ['ocr', 'pdf', 'hindi', 'multilingual', 'cli'],
      capabilities: ['100+ human languages offline', 'Outputs searchable PDF, TSV, TXT', 'LSTM neural text recognition', 'CLI batch processing scripts'],
      bestFor: 'Developers and archivists extracting text from scanned PDFs/images.',
      caveats: 'CLI tool — for GUI, install NAPS2 or Stirling-PDF.',
      footprint: 'Light (~60 MB)',
      related: ['naps2', 'stirling-pdf', 'paperless-ngx']
    },
    {
      id: 'zettlr',
      name: 'Zettlr',
      tier: 'gem',
      category: 'productivity',
      repo: 'Zettlr/Zettlr',
      url: 'https://www.zettlr.com',
      license: 'GPL-3.0',
      stars: 11200,
      platforms: ['Windows', 'macOS', 'Linux'],
      replaces: ['Scrivener', 'Word (academic theses)'],
      tagline: 'Markdown publication editor built for academics, journalists, and authors with direct Zotero citations, Zettelkasten links, and Pandoc PDF export.',
      whyGem: 'Bridges note-taking and journal-ready DOCX/PDF/LaTeX publishing seamlessly.',
      cli: { winget: 'Zettlr.Zettlr', brew: 'brew install --cask zettlr' },
      tags: ['writing', 'markdown', 'research', 'zotero', 'thesis'],
      capabilities: ['Direct Zotero citation autocomplete', 'Export DOCX/PDF/HTML via Pandoc', 'Zettelkasten ID linking & word goals', 'Clean distraction-free writing'],
      bestFor: 'Students writing theses, papers, books, or long-form articles.',
      caveats: 'Best PDF output requires Pandoc + LaTeX or pairing with Typst.',
      footprint: 'Light (~150 MB)',
      related: ['zotero', 'typst', 'joplin']
    },

    // ── AUDIO, MUSIC DAWS & VIDEO ───────────────────────────────────────────
    {
      id: 'ardour',
      name: 'Ardour',
      tier: 'classic',
      category: 'audio-music',
      repo: 'Ardour/ardour',
      url: 'https://ardour.org',
      license: 'GPL-2.0',
      stars: 4200,
      platforms: ['Windows', 'macOS', 'Linux'],
      replaces: ['Pro Tools', 'Adobe Audition', 'Logic Pro'],
      tagline: 'Full professional multi-track digital audio workstation (DAW) for recording bands, mixing podcasts, mastering audio, and scoring video.',
      whyGem: 'Unlimited audio/MIDI tracks, full automation, and non-destructive editing.',
      cli: { apt: 'sudo apt install ardour', flatpak: 'org.ardour.Ardour' },
      tags: ['daw', 'audio', 'recording', 'mixing', 'music'],
      capabilities: ['Unlimited multi-track audio & MIDI', 'VST3 / LV2 / AU plugin hosting', 'Video timeline sync for scoring', 'Non-destructive mixing & mastering'],
      bestFor: 'Musicians, podcasters, and sound engineers recording studio audio.',
      caveats: 'Official prebuilt Windows/macOS installers ask optional small donation; Linux/source builds are 100% free.',
      footprint: 'Medium (~250 MB)',
      related: ['audacity', 'lmms', 'kdenlive']
    },
    {
      id: 'lmms',
      name: 'LMMS',
      tier: 'gem',
      category: 'audio-music',
      repo: 'LMMS/lmms',
      url: 'https://lmms.io',
      license: 'GPL-2.0',
      stars: 8200,
      platforms: ['Windows', 'macOS', 'Linux'],
      replaces: ['FL Studio'],
      tagline: 'Free cross-platform beat maker and electronic music workstation with step sequencer, piano roll, built-in synths, and sample mixer.',
      whyGem: 'Closest open-source workflow to FL Studio for creating beats and game soundtracks.',
      cli: { winget: 'LMMS.LMMS', brew: 'brew install --cask lmms', flatpak: 'io.lmms.LMMS' },
      tags: ['music', 'beats', 'daw', 'midi', 'fl-studio'],
      capabilities: ['Beat/bassline step sequencer', 'Piano roll & automation tracks', '16 built-in synthesizer instruments', 'MIDI keyboard & VST support'],
      bestFor: 'Indie game devs, beatmakers, and beginners learning music production.',
      caveats: 'Audio clip recording directly on the timeline is weaker than Ardour.',
      footprint: 'Light (~120 MB)',
      related: ['ardour', 'audacity', 'godot']
    },
    {
      id: 'shotcut',
      name: 'Shotcut',
      tier: 'classic',
      category: 'media-creative',
      repo: 'mltframework/shotcut',
      url: 'https://shotcut.org',
      license: 'GPL-3.0',
      stars: 13200,
      platforms: ['Windows', 'macOS', 'Linux'],
      replaces: ['iMovie', 'Filmora', 'Camtasia'],
      tagline: 'Approachable cross-platform open-source video editor with 4K support, wide codec compatibility, keyframes, and portable USB builds.',
      whyGem: 'Slightly gentler learning curve than Kdenlive on Windows laptops with integrated graphics.',
      cli: { winget: 'Meltytech.Shotcut', brew: 'brew install --cask shotcut', flatpak: 'org.shotcut.Shotcut' },
      tags: ['video', 'editor', 'portable', 'youtube'],
      capabilities: ['Wide native FFmpeg format support', 'No-import direct timeline editing', 'Audio filters & waveform scopes', 'Portable zero-install Windows zip'],
      bestFor: 'Beginners and students editing quick YouTube/college project videos.',
      caveats: 'Slightly fewer nested transition effects than Kdenlive.',
      footprint: 'Light (~200 MB)',
      related: ['kdenlive', 'losslesscut', 'obs']
    },

    // ── DEV, DATABASE, AI & RESCUE TOOLS ────────────────────────────────────
    {
      id: 'dbeaver',
      name: 'DBeaver Community',
      tier: 'classic',
      category: 'dev-tools',
      repo: 'dbeaver/dbeaver',
      url: 'https://dbeaver.io',
      license: 'Apache-2.0',
      stars: 45000,
      platforms: ['Windows', 'macOS', 'Linux'],
      replaces: ['TablePlus', 'Navicat ($300+)', 'DataGrip'],
      tagline: 'Universal open-source SQL database client supporting PostgreSQL, MySQL, SQLite, DuckDB, ClickHouse, MariaDB, and 80+ engines.',
      whyGem: 'One free tool connects to every database you will ever encounter with ER diagrams included.',
      cli: { winget: 'dbeaver.dbeaver', brew: 'brew install --cask dbeaver-community', flatpak: 'io.dbeaver.DBeaverCommunity' },
      tags: ['sql', 'database', 'postgres', 'sqlite', 'gui'],
      capabilities: ['Supports 80+ SQL databases', 'Auto-generated ER diagrams', 'Visual data editor & CSV/JSON export', 'SQL autocomplete & SSH tunnels'],
      bestFor: 'Backend devs, analysts, and students managing local or cloud DBs.',
      caveats: 'Uses Java runtime so takes a few seconds to launch on older laptops.',
      footprint: 'Medium (~250 MB RAM)',
      related: ['duckdb', 'pocketbase', 'bruno']
    },
    {
      id: 'hoppscotch',
      name: 'Hoppscotch',
      tier: 'gem',
      category: 'dev-tools',
      repo: 'hoppscotch/hoppscotch',
      url: 'https://hoppscotch.io',
      license: 'MIT',
      stars: 74000,
      platforms: ['Web', 'Docker', 'Windows', 'macOS', 'Linux'],
      replaces: ['Postman Web'],
      tagline: 'Ultra-fast open-source browser & desktop API ecosystem for REST, GraphQL, WebSocket, SSE, and MQTT — no bloated Electron startup.',
      whyGem: 'Opens instantaneously right in the browser when you just need to test one API endpoint.',
      cli: { docker: 'docker run -p 3000:3000 hoppscotch/hoppscotch' },
      tags: ['api', 'rest', 'graphql', 'websocket', 'browser'],
      capabilities: ['REST, GraphQL, WebSocket, MQTT', 'Zero-install browser workspace', 'Team self-hosted Docker option', 'Code snippet generator (cURL/JS/Py)'],
      bestFor: 'Web developers wanting instant API debugging in a browser tab.',
      caveats: 'Pair with Bruno if you prefer plain-text `.bru` files inside Git.',
      footprint: 'Tiny (Web/PWA)',
      related: ['bruno', 'yaak', 'devtoys']
    },
    {
      id: 'llama-cpp',
      name: 'llama.cpp',
      tier: 'gem',
      category: 'ai-local',
      repo: 'ggml-org/llama.cpp',
      url: 'https://github.com/ggml-org/llama.cpp',
      license: 'MIT',
      stars: 86000,
      platforms: ['Windows', 'macOS', 'Linux', 'CLI'],
      replaces: ['Cloud LLM inference fees'],
      tagline: 'Pure C/C++ LLM inference engine powering quantized GGUF models on laptops, CPUs, Apple Silicon, CUDA, and Vulkan with zero Python bloat.',
      whyGem: 'The core engine behind Ollama and LM Studio — includes a built-in OpenAI-compatible HTTP server (`llama-server`).',
      cli: { winget: 'ggml.llamacpp', brew: 'brew install llama.cpp' },
      tags: ['ai', 'llm', 'gguf', 'cpp', 'offline', 'api'],
      capabilities: ['Runs 4-bit quantized GGUF models', 'Built-in web UI & REST API server', 'CPU + Metal + CUDA + Vulkan support', 'Zero Python or container required'],
      bestFor: 'Power users maximizing AI speed on modest laptops.',
      caveats: 'Download `.gguf` weights manually (Ollama is simpler for beginners).',
      footprint: 'Tiny binary (+ model weights)',
      related: ['ollama', 'open-webui', 'whisper-cpp']
    },
    {
      id: 'gpt4all',
      name: 'GPT4All',
      tier: 'gem',
      category: 'ai-local',
      repo: 'nomic-ai/gpt4all',
      url: 'https://www.nomic.ai/gpt4all',
      license: 'MIT',
      stars: 74000,
      platforms: ['Windows', 'macOS', 'Linux'],
      replaces: ['Paid desktop AI chat apps'],
      tagline: 'Beginner-friendly offline desktop AI chat & LocalDocs assistant — install once, pick a model, and query local PDFs privately on CPU.',
      whyGem: 'No terminal, no Docker, no account — easiest way for non-programmers to run private AI offline.',
      cli: { winget: 'nomic-ai.GPT4All' },
      tags: ['ai', 'offline', 'pdf', 'desktop', 'beginner'],
      capabilities: ['Point-and-click model library', 'LocalDocs PDF/TXT private Q&A', 'CPU-friendly quantized inference', 'OpenAI-compatible local server mode'],
      bestFor: 'Students and everyday users wanting private offline AI without CLI.',
      caveats: 'Large models (8B+) run comfortably only with 16GB RAM (use 3B on 8GB).',
      footprint: 'Light app (+ 2–5 GB models)',
      related: ['ollama', 'anything-llm', 'llama-cpp']
    },
    {
      id: 'clonezilla',
      name: 'Clonezilla',
      tier: 'gem',
      category: 'system-utils',
      repo: '',
      url: 'https://clonezilla.org',
      license: 'GPL-2.0',
      stars: 0,
      platforms: ['Linux', 'Bootable USB'],
      replaces: ['Norton Ghost', 'Acronis Disk Cloning'],
      tagline: 'Rock-solid bootable disk imaging and partition cloning tool — back up an entire Windows/Linux SSD before upgrading or rescuing data.',
      whyGem: 'Put its ISO onto your Ventoy USB and clone laptops safely in minutes with zero subscription.',
      cli: {},
      tags: ['backup', 'disk', 'clone', 'usb', 'rescue'],
      capabilities: ['Full bare-metal disk & partition clone', 'Smart used-block-only imaging', 'AES-256 encrypted backup images', 'Runs from Ventoy bootable USB'],
      bestFor: 'Upgrading laptop SSDs and creating disaster-recovery backups.',
      caveats: 'Text-mode menu UI — double-check source vs target disk letters!',
      footprint: 'Tiny (~400 MB ISO)',
      related: ['ventoy', 'kopia', 'restic']
    },
    {
      id: 'pdfsam',
      name: 'PDFsam Basic',
      tier: 'gem',
      category: 'pdf-docs',
      repo: 'torakiki/pdfsam',
      url: 'https://pdfsam.org',
      license: 'AGPL-3.0',
      stars: 2800,
      platforms: ['Windows', 'macOS', 'Linux'],
      replaces: ['Smallpdf', 'Adobe split/merge'],
      tagline: 'Dedicated, zero-nonsense desktop PDF utility for splitting, merging, rotating, extracting, and alternating-mixing pages locally.',
      whyGem: 'When you don\'t need Docker or Stirling-PDF\'s full server — tiny native app for fast daily PDF slicing.',
      cli: { winget: 'PDFsam.PDFsam', brew: 'brew install --cask pdfsam-basic', flatpak: 'org.pdfsam.Pdfsam' },
      tags: ['pdf', 'merge', 'split', 'offline', 'desktop'],
      capabilities: ['Visual page range split & merge', 'Mix alternate scanned odd/even pages', 'Rotate & extract pages locally', '100% offline processing'],
      bestFor: 'Office workers and students combining/splitting PDFs quickly.',
      caveats: 'Does not include PDF editing/OCR (use Stirling-PDF or NAPS2 for OCR).',
      footprint: 'Light (~80 MB)',
      related: ['stirling-pdf', 'naps2', 'libreoffice']
    }
  ];

  // Add new tools cleanly without duplicating IDs
  const tools = scope.UTKARSH_TOOLS || [];
  const existingIds = new Set(tools.map(t => t.id));
  NEW_TOOLS.forEach(nt => {
    if (!existingIds.has(nt.id)) {
      tools.push(nt);
      existingIds.add(nt.id);
    }
  });

  // Add new Awesome Lists for live raw.githubusercontent.com reading
  const lists = scope.UTKARSH_AWESOME_LISTS || [];
  const extraLists = [
    { id: 'android-foss', name: 'Android FOSS Directory', repo: 'offa/android-foss', branch: 'master', path: 'README.md', desc: 'Hundreds of verified open-source Android apps from F-Droid & GitHub.' },
    { id: 'hardware', name: 'Open-Source Hardware', repo: 'aolofsson/awesome-opensource-hardware', branch: 'master', path: 'README.md', desc: 'PCB, FPGA, CAD, robotics & electronics open-source tools.' }
  ];
  extraLists.forEach(el => {
    if (!lists.some(l => l.id === el.id)) lists.push(el);
  });

  // Enrich EVERY tool with rich dossier metadata if missing (capabilities, bestFor, caveats, privacy, offline, footprint, difficulty, related)
  const CAT_DEFAULTS = {
    'file-transfer': {
      caps: ['Direct encrypted transfer without cloud storage', 'Zero account or file-size paywall', 'Cross-device local or remote sync', 'Open verifiable protocol'],
      bestFor: 'Moving private files swiftly between phones, laptops, and desktops.',
      caveats: 'Best speeds require both devices online or on the same Wi-Fi network.',
      privacy: 'End-to-End Encrypted', offline: true, difficulty: 'Beginner', footprint: 'Light', related: ['localsend', 'syncthing', 'croc']
    },
    'pdf-docs': {
      caps: ['Offline document creation or manipulation', 'Preserves formatting without cloud uploads', 'Standard PDF / OpenDocument formats', 'Batch & export workflows'],
      bestFor: 'Keeping contracts, resumes, textbooks, and IDs completely private.',
      caveats: 'Advanced proprietary macro/form edge cases may differ slightly from Adobe/MS Office.',
      privacy: 'Local-Only', offline: true, difficulty: 'Beginner', footprint: 'Light', related: ['stirling-pdf', 'typst', 'libreoffice']
    },
    'media-creative': {
      caps: ['Zero watermarks on exports', 'Industry-standard file formats', 'Hardware-accelerated rendering', 'Extensible community plugins'],
      bestFor: 'Creators, editors, and designers escaping recurring creative-suite subscriptions.',
      caveats: 'UI layout differs from Adobe/paid tools — give shortcuts a day to click.',
      privacy: 'Local-Only', offline: true, difficulty: 'Intermediate', footprint: 'Medium', related: ['blender', 'losslesscut', 'upscayl']
    },
    'audio-music': {
      caps: ['Zero-watermark audio recording & editing', 'Standard WAV/FLAC/MP3 exports', 'Open plugin ecosystem (VST3/LV2)', 'Multi-track timeline support'],
      bestFor: 'Podcasters, musicians, and video creators mastering crisp audio.',
      caveats: 'High-sample-rate multi-track projects benefit from SSD storage & audio interfaces.',
      privacy: 'Local-Only', offline: true, difficulty: 'Intermediate', footprint: 'Light–Medium', related: ['audacity', 'ardour', 'lmms']
    },
    'dev-tools': {
      caps: ['Git & plain-text friendly workflows', 'Zero telemetry / zero forced cloud login', 'Modern extensible architecture', 'Fast startup & keyboard navigation'],
      bestFor: 'Software developers, students, and analysts upgrading daily engineering speed.',
      caveats: 'Verify project version compatibility with legacy enterprise toolchains.',
      privacy: 'Local-Only', offline: true, difficulty: 'Intermediate', footprint: 'Light', related: ['bruno', 'devtoys', 'zed']
    },
    'cli-terminal': {
      caps: ['Instant sub-second native speed', 'Scriptable & pipe-friendly automation', 'Works effortlessly over SSH & remote servers', 'Cross-platform single binary'],
      bestFor: 'Developers, sysadmins, and keyboard power users.',
      caveats: 'Command-line interface — check UTKARSH CLI Recipe Builder for ready examples.',
      privacy: 'Local-Only', offline: true, difficulty: 'Intermediate', footprint: 'Tiny (<20 MB)', related: ['ripgrep', 'yazi', 'lazygit']
    },
    'productivity': {
      caps: ['Open human-readable storage (Markdown/SQLite/JSON)', 'Zero vendor lock-in or ransom pricing', 'Searchable long-term archive', 'Keyboard-first quick capture'],
      bestFor: 'Students, writers, researchers, and thinkers owning their notes forever.',
      caveats: 'Cloud sync is optional — pair with Syncthing or WebDAV for free sync.',
      privacy: 'Local-Only', offline: true, difficulty: 'Beginner', footprint: 'Light', related: ['appflowy', 'zotero', 'espanso']
    },
    'privacy-security': {
      caps: ['Open, auditable cryptography', 'Zero backdoors or silent telemetry', 'Protects secrets & network traffic locally', 'Strong community security reviews'],
      bestFor: 'Hardening passwords, backups, networks, and daily browsing privacy.',
      caveats: 'Keep recovery keys/backups safely — zero-knowledge means no password reset button!',
      privacy: 'End-to-End Encrypted', offline: true, difficulty: 'Beginner', footprint: 'Tiny–Light', related: ['bitwarden', 'keepassxc', 'cryptomator']
    },
    'system-utils': {
      caps: ['Replaces ad-ridden utility suites cleanly', 'Lightweight native background footprint', 'Portable or single-installer options', 'Deep OS-level control'],
      bestFor: 'Power users maintaining fast, reliable, well-backed-up computers.',
      caveats: 'System/disk utilities should be run carefully — always double-check target drives.',
      privacy: 'Local-Only', offline: true, difficulty: 'Intermediate', footprint: 'Tiny–Light', related: ['ventoy', 'rclone', 'kopia']
    },
    'self-hosted': {
      caps: ['Full data ownership on your own hardware/VPS', 'Docker one-command deployment', 'Replaces recurring per-seat SaaS bills', 'Active open-source community'],
      bestFor: 'Homelab owners, indie makers, and families replacing cloud subscriptions.',
      caveats: 'Requires a PC, Raspberry Pi, or budget VPS running Docker for 24/7 access.',
      privacy: 'Self-Hosted', offline: false, difficulty: 'Intermediate', footprint: 'Docker / Server', related: ['coolify', 'uptime-kuma', 'pocketbase']
    },
    'ai-local': {
      caps: ['Zero per-token billing forever', 'Runs privately on your own GPU or CPU', 'No prompt logging by cloud vendors', 'Supports open-weight models (Llama/Qwen/Gemma)'],
      bestFor: 'Users wanting private, offline AI chat, coding, RAG, or speech transcription.',
      caveats: 'Speed depends on RAM/GPU; use quantized 3B–4B models on 8GB RAM laptops.',
      privacy: 'Local-Only', offline: true, difficulty: 'Intermediate', footprint: 'GPU / 2–8 GB models', related: ['ollama', 'open-webui', 'whisper-cpp']
    },
    'web-utilities': {
      caps: ['Runs straight in your browser — zero install', 'Fast keyboard-friendly workflow', 'Zero account required for core features', 'Works on Chromebooks & borrowed PCs'],
      bestFor: 'Instant diagrams, editing, conversion, and developer lookups anywhere.',
      caveats: 'Always double-check whether an entry is Open Source vs ad-supported Freeware.',
      privacy: 'Open Web / Client-Side', offline: false, difficulty: 'Beginner', footprint: 'Zero Install', related: ['excalidraw', 'squoosh', 'it-tools']
    },
    'learning-lists': {
      caps: ['Community-maintained curated index', 'Direct official links without SEO spam', 'Regularly updated on GitHub', 'Streams live inside UTKARSH Awesome Reader'],
      bestFor: 'Discovering hundreds of verified APIs, books, free tiers, and hidden projects.',
      caveats: 'Individual external items have their own licenses & free-tier limits.',
      privacy: 'Open Web', offline: false, difficulty: 'Beginner', footprint: 'Zero Install', related: ['awesome-master', 'free-for-dev', 'public-apis']
    },
    'science-data': {
      caps: ['Reproducible scientific & analytical workflows', 'Standard open data formats (GeoJSON/Parquet/CSV)', 'Automation via Python/CLI scripts', 'Zero academic license expiry'],
      bestFor: 'Students, researchers, analysts, and engineers.',
      caveats: 'Large datasets may require extra disk space or 16GB RAM.',
      privacy: 'Local-Only', offline: true, difficulty: 'Intermediate', footprint: 'Medium', related: ['qgis', 'qalculate', 'duckdb']
    },
    'hardware-maker': {
      caps: ['Zero pin/dimension/commercial paywalls', 'Open editable engineering files', '3D preview & manufacturing export (STL/Gerber)', 'Thriving maker community'],
      bestFor: 'Electronics engineers, 3D printers, robotics clubs, and makers.',
      caveats: 'First-time CAD/PCB learners should follow a quick starter project guide.',
      privacy: 'Local-Only', offline: true, difficulty: 'Power User', footprint: 'Medium', related: ['kicad', 'openscad', 'freecad']
    },
    'android-foss': {
      caps: ['Zero ads, zero tracking SDKs', 'Available via F-Droid or direct GitHub APK', 'Full offline-friendly mobile design', 'Open source & community audited'],
      bestFor: 'Reclaiming speed, battery life, and privacy on Android phones.',
      caveats: 'Install updates cleanly via Obtainium or F-Droid rather than random APK mirrors.',
      privacy: 'Local-Only', offline: true, difficulty: 'Beginner', footprint: 'Tiny (<25 MB)', related: ['obtainium', 'localsend', 'aegis-2fa']
    }
  };

  // Curated verified Flathub app IDs for live Linux metadata enrichment
  const FLATHUB_MAP = {
    localsend: 'org.localsend.localsend_app',
    upscayl: 'org.upscayl.Upscayl',
    imhex: 'net.werwolv.ImHex',
    deskflow: 'org.deskflow.deskflow',
    blender: 'org.blender.Blender',
    obs: 'com.obsproject.Studio',
    vlc: 'org.videolan.VLC',
    gimp: 'org.gimp.GIMP',
    inkscape: 'org.inkscape.Inkscape',
    krita: 'org.kde.krita',
    darktable: 'org.darktable.Darktable',
    kdenlive: 'org.kde.kdenlive',
    audacity: 'org.audacityteam.Audacity',
    libreoffice: 'org.libreoffice.LibreOffice',
    kicad: 'org.kicad.KiCad',
    qgis: 'org.qgis.qgis',
    shotcut: 'org.shotcut.Shotcut',
    lmms: 'io.lmms.LMMS',
    dbeaver: 'io.dbeaver.DBeaverCommunity',
    pdfsam: 'org.pdfsam.Pdfsam',
    'kde-connect': 'org.kde.kdeconnect'
  };

  tools.forEach(t => {
    const def = CAT_DEFAULTS[t.category] || CAT_DEFAULTS['dev-tools'];
    const isFreeware = /freeware/i.test(t.license || '');
    if (!t.capabilities) t.capabilities = def.caps;
    if (!t.bestFor) t.bestFor = def.bestFor;
    if (!t.caveats) t.caveats = isFreeware ? 'Closed-source ad-supported freeware (flagged honestly vs open-source).' : def.caveats;
    if (!t.privacy) t.privacy = isFreeware ? 'Ad-Supported Freeware' : def.privacy;
    if (t.offline === undefined) t.offline = def.offline;
    if (!t.difficulty) t.difficulty = def.difficulty;
    if (!t.footprint) t.footprint = def.footprint;
    if (!t.related) t.related = def.related.filter(id => id !== t.id).slice(0, 3);
    if (FLATHUB_MAP[t.id] && !t.flathub) t.flathub = FLATHUB_MAP[t.id];
  });

  // Documented 2026 Free AI APIs Registry (honest, verified; zero leaked keys!)
  scope.UTKARSH_FREE_AI_APIS = [
    { id: 'ollama', name: 'Ollama (Local)', auth: 'No Key · Unlimited', endpoint: 'http://127.0.0.1:11434/api/chat', note: 'Runs Llama, Qwen, Gemma & DeepSeek offline on your PC. Never expires.' },
    { id: 'pollinations', name: 'Pollinations.ai Public Text', auth: 'Keyless Public', endpoint: 'https://text.pollinations.ai/', note: 'Keyless open text generation endpoint. Verified live; auto-rotates away if throttled.' },
    { id: 'gemini', name: 'Google Gemini API (AI Studio)', auth: 'Free Key (No Card)', endpoint: 'https://generativelanguage.googleapis.com', note: 'No-card free tier available in India (use Flash-Lite for higher quotas). Free tier logs prompts.' },
    { id: 'groq', name: 'Groq Free Tier', auth: 'Free Key (No Card)', endpoint: 'https://api.groq.com/openai/v1/chat/completions', note: 'Ultra-fast inference on open-weight Llama & Qwen models. Strict per-minute rate cap.' },
    { id: 'openrouter', name: 'OpenRouter :free Models', auth: 'Free Key (No Card)', endpoint: 'https://openrouter.ai/api/v1/chat/completions', note: 'Single OpenAI-compatible key rotating across free community models.' },
    { id: 'sambanova', name: 'SambaNova Free Tier', auth: 'Free Key (No Card)', endpoint: 'https://api.sambanova.ai/v1/chat/completions', note: 'Fast open-weight model API while no billing card is attached.' },
    { id: 'cloudflare', name: 'Cloudflare Workers AI', auth: 'Free Key + Account ID', endpoint: 'https://api.cloudflare.com', note: 'Daily free neuron quota for edge inference without credit card.' },
    { id: 'local-reasoner', name: 'UTKARSH Local AI Reasoner', auth: 'Built-In · Always On', endpoint: 'local://utkarsh-reasoner', note: 'Zero-latency deterministic semantic ranking & explanation engine. Never expires, works offline.' }
  ];

  // Add Free AI API notes into Free Web Universe
  const webU = scope.UTKARSH_WEB_UNIVERSE || [];
  const extraWeb = [
    { group: 'Free Public APIs', name: 'Hacker News Algolia API', url: 'https://hn.algolia.com/api', desc: 'Real-time JSON search of Show HN launches, developer discussions, and open-source tools.', limit: 'Free · No API key · Commercial OK' },
    { group: 'Free Public APIs', name: 'Flathub API v2', url: 'https://flathub.org', desc: 'Rich metadata, summaries, and appstream icons for Linux open-source desktop software.', limit: 'Free · Open source · No key' },
    { group: 'Free Public APIs', name: 'GitHub Atom Release Feeds', url: 'https://github.com/trending', desc: 'Track latest releases via github.com/owner/repo/releases.atom with zero REST API quota.', limit: 'Free · Unlimited Atom XML' },
    { group: 'Free Public APIs', name: 'Pollinations.ai Text API', url: 'https://text.pollinations.ai/', desc: 'Public keyless text generation endpoint (note: GitHub Models was retired July 30, 2026).', limit: 'Free public · Fair-use throttled' }
  ];
  extraWeb.forEach(ew => {
    if (!webU.some(x => x.name === ew.name)) webU.push(ew);
  });

  return scope;
});
