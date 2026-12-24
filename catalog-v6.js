/* ==========================================================================
   UTKARSH v6.0 (V6V) — Security, Encryption, Free Software & Artifacts Pack
   Adds 30 verified open-source tools + 12 free security/3D/learning web resources.
   Works identically in browser (<script>) and Node.js (require).
   ========================================================================== */

(function (factory) {
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = factory;
  } else {
    factory(window);
  }
})(function (target) {
  const V6_TOOLS = [
    {
      id: 'gnupg', name: 'GnuPG (GPG)', category: 'privacy-security', tier: 'classic',
      license: 'GPL-3.0', stars: 1200, url: 'https://gnupg.org', repo: 'gpg/gnupg',
      tagline: 'Industry-standard OpenPGP encryption, digital signatures, and key management.',
      whyGem: 'Verifies software checksums, signs Git commits, and encrypts files with zero vendor lock-in.',
      replaces: ['Commercial PGP Suites'], platforms: ['Windows', 'macOS', 'Linux', 'CLI'],
      privacy: 'Zero telemetry', offline: true, difficulty: 'Intermediate', footprint: 'Light',
      capabilities: ['File & email OpenPGP encryption', 'Detached signature verification', 'Git commit signing', 'Hardware smartcard / YubiKey support'],
      bestFor: 'Verifying download signatures and encrypting archives offline.',
      caveats: 'CLI key management has a learning curve; back up revocation certificates.',
      cli: { winget: 'GnuPG.Gpg4win', brew: 'brew install gnupg', apt: 'sudo apt install gnupg' },
      related: ['age', 'picocrypt', 'keepassxc']
    },
    {
      id: 'signal', name: 'Signal', category: 'privacy-security', tier: 'classic',
      license: 'AGPL-3.0', stars: 26000, url: 'https://signal.org', repo: 'signalapp/Signal-Desktop',
      tagline: 'End-to-end encrypted messaging, voice, and video powered by the Signal Protocol.',
      whyGem: 'Open-source, audited cryptography with minimal metadata retention and zero ads.',
      replaces: ['WhatsApp', 'Telegram (non-secret chats)'], platforms: ['Windows', 'macOS', 'Linux', 'Android', 'iOS'],
      privacy: 'E2EE · Minimal metadata', offline: false, difficulty: 'Beginner', footprint: 'Medium',
      capabilities: ['E2EE text, voice & video calls', 'Disappearing messages', 'Sealed sender metadata reduction', 'Desktop & mobile sync'],
      bestFor: 'Private everyday messaging with strong audited encryption.',
      caveats: 'Requires a phone number to register (usernames hide it after setup).',
      cli: { winget: 'OpenWhisperSystems.Signal', brew: 'brew install --cask signal', flatpak: 'org.signal.Signal' },
      related: ['bitwarden', 'keepassxc', 'mullvad-browser']
    },
    {
      id: 'librewolf', name: 'LibreWolf', category: 'privacy-security', tier: 'gem',
      license: 'MPL-2.0', stars: 1600, url: 'https://librewolf.net', repo: 'librewolf-community/browser',
      tagline: 'Privacy-hardened, telemetry-free Firefox fork with uBlock Origin pre-configured.',
      whyGem: 'Strips out Pocket, sponsored tiles, and telemetry while shipping strong fingerprinting defenses.',
      replaces: ['Chrome', 'Edge', 'Stock Firefox'], platforms: ['Windows', 'macOS', 'Linux'],
      privacy: 'Zero telemetry · Hardened', offline: false, difficulty: 'Beginner', footprint: 'Medium',
      capabilities: ['No telemetry or experiments', 'Built-in uBlock Origin', 'ResistFingerprinting defaults', 'Automatic cookie clearing options'],
      bestFor: 'Daily private web browsing without manual about:config tweaking.',
      caveats: 'Strict defaults can break DRM video or canvas-heavy web apps until toggled.',
      cli: { winget: 'LibreWolf.LibreWolf', brew: 'brew install --cask librewolf', flatpak: 'io.gitlab.librewolf-community' },
      related: ['mullvad-browser', 'searxng', 'bitwarden']
    },
    {
      id: 'mullvad-browser', name: 'Mullvad Browser', category: 'privacy-security', tier: 'gem',
      license: 'MPL-2.0', stars: 2600, url: 'https://mullvad.net/en/browser', repo: 'mullvad/mullvad-browser',
      tagline: 'Anti-tracking browser built by Mullvad VPN and the Tor Project for non-Tor use.',
      whyGem: 'Delivers Tor-Browser-grade anti-fingerprinting uniformity without routing through Tor relays.',
      replaces: ['Chrome Incognito', 'Safari Private'], platforms: ['Windows', 'macOS', 'Linux'],
      privacy: 'Zero telemetry · Anti-fingerprint', offline: false, difficulty: 'Beginner', footprint: 'Medium',
      capabilities: ['Uniform browser fingerprint', 'Private-by-default session reset', 'uBlock Origin & NoScript included', 'No account or VPN required'],
      bestFor: 'Minimizing cross-site tracking and fingerprinting on normal broadband speeds.',
      caveats: 'Resets tabs/cookies on close by design — use another browser for persistent logins.',
      cli: { winget: 'MullvadVPN.MullvadBrowser', brew: 'brew install --cask mullvad-browser', flatpak: 'net.mullvad.MullvadBrowser' },
      related: ['librewolf', 'wireguard', 'searxng']
    },
    {
      id: 'wireguard', name: 'WireGuard', category: 'privacy-security', tier: 'classic',
      license: 'GPL-2.0', stars: 8000, url: 'https://www.wireguard.com', repo: 'WireGuard/wireguard-tools',
      tagline: 'Ultra-fast, minimal-code modern VPN protocol using ChaCha20 and Curve25519.',
      whyGem: 'Tiny auditable codebase (~4,000 lines) inside the Linux kernel with dramatically lower latency than OpenVPN.',
      replaces: ['Legacy OpenVPN', 'IPsec VPNs'], platforms: ['Windows', 'macOS', 'Linux', 'Android', 'iOS', 'CLI'],
      privacy: 'Zero telemetry · Audited crypto', offline: false, difficulty: 'Intermediate', footprint: 'Light',
      capabilities: ['ChaCha20-Poly1305 & Curve25519', 'Sub-second roaming handshakes', 'Kernel-level throughput', 'QR config pairing for mobile'],
      bestFor: 'Fast encrypted site-to-site and personal home-lab VPN tunnels.',
      caveats: 'Static peer key configs require manual management unless paired with Headscale.',
      cli: { winget: 'WireGuard.WireGuard', brew: 'brew install wireguard-tools', apt: 'sudo apt install wireguard' },
      related: ['headscale', 'caddy', 'rustdesk']
    },
    {
      id: 'headscale', name: 'Headscale', category: 'self-hosted', tier: 'gem',
      license: 'BSD-3-Clause', stars: 26000, url: 'https://headscale.net', repo: 'juanfont/headscale',
      tagline: 'Open-source, self-hosted implementation of the Tailscale control server.',
      whyGem: 'Lets you build an encrypted zero-config mesh VPN across your own devices with complete control.',
      replaces: ['Tailscale Cloud Control Plane', 'LogMeIn Hamachi'], platforms: ['Linux', 'Docker', 'CLI'],
      privacy: 'Self-hosted · Zero cloud lock-in', offline: false, difficulty: 'Intermediate', footprint: 'Light',
      capabilities: ['Encrypted WireGuard mesh', 'ACL policy engine', 'MagicDNS internal hostnames', 'Works with official Tailscale clients'],
      bestFor: 'Private homelab mesh networking without depending on a third-party control plane.',
      caveats: 'Single-tailnet design; requires a small public VPS with TLS.',
      cli: { brew: 'brew install headscale' },
      related: ['wireguard', 'caddy', 'uptime-kuma']
    },
    {
      id: 'nmap', name: 'Nmap', category: 'privacy-security', tier: 'classic',
      license: 'NPSL (Source-Available)', stars: 11000, url: 'https://nmap.org', repo: 'nmap/nmap',
      tagline: 'Gold-standard network discovery, port auditing, and service fingerprinting tool.',
      whyGem: 'Essential for verifying which ports and TLS services are actually exposed on your own hosts.',
      replaces: ['Commercial Port Scanners'], platforms: ['Windows', 'macOS', 'Linux', 'CLI'],
      privacy: 'Local CLI · Zero telemetry', offline: true, difficulty: 'Intermediate', footprint: 'Light',
      capabilities: ['TCP/UDP port discovery', 'OS & service version detection', 'NSE scripting engine', 'XML/JSON output for audits'],
      bestFor: 'Auditing your own LAN, firewall rules, and self-hosted servers.',
      caveats: 'Only scan networks and hosts you own or have explicit permission to test.',
      cli: { winget: 'Insecure.Nmap', brew: 'brew install nmap', apt: 'sudo apt install nmap' },
      related: ['wireshark', 'trivy', 'caddy']
    },
    {
      id: 'caddy', name: 'Caddy', category: 'self-hosted', tier: 'classic',
      license: 'Apache-2.0', stars: 62000, url: 'https://caddyserver.com', repo: 'caddyserver/caddy',
      tagline: 'Modern web server and reverse proxy with automatic HTTPS via Let’s Encrypt.',
      whyGem: 'Replaces dozens of fragile Nginx TLS lines with a 3-line Caddyfile that renews certs automatically.',
      replaces: ['Manual Nginx + Certbot', 'Commercial Load Balancers'], platforms: ['Windows', 'macOS', 'Linux', 'Docker', 'CLI'],
      privacy: 'Self-hosted · Auto TLS', offline: true, difficulty: 'Beginner', footprint: 'Light',
      capabilities: ['Automatic HTTPS & OCSP stapling', 'HTTP/3 (QUIC) out of the box', 'Reverse proxy & load balancing', 'Simple Caddyfile syntax'],
      bestFor: 'Securing self-hosted web apps with HTTPS in minutes.',
      caveats: 'Automatic ACME cert issuance needs public port 80/443 or DNS challenge plugin.',
      cli: { winget: 'CaddyServer.Caddy', brew: 'brew install caddy', apt: 'sudo apt install caddy' },
      related: ['coolify', 'uptime-kuma', 'vaultwarden']
    },
    {
      id: 'vaultwarden', name: 'Vaultwarden', category: 'self-hosted', tier: 'gem',
      license: 'GPL-3.0', stars: 43000, url: 'https://github.com/dani-garcia/vaultwarden', repo: 'dani-garcia/vaultwarden',
      tagline: 'Lightweight Rust server compatible with official Bitwarden password manager clients.',
      whyGem: 'Runs on a Raspberry Pi using ~15 MB RAM while supporting TOTP, attachments, and organizations.',
      replaces: ['1Password', 'LastPass', 'Paid Bitwarden Teams'], platforms: ['Linux', 'Docker'],
      privacy: 'Self-hosted · E2EE Vault', offline: true, difficulty: 'Intermediate', footprint: 'Light',
      capabilities: ['Bitwarden desktop/mobile/browser compat', 'Zero-knowledge AES-256 vault sync', 'SQLite/PostgreSQL backends', 'Built-in WebAuthn/2FA support'],
      bestFor: 'Self-hosting your encrypted password vault at home or on a tiny VPS.',
      caveats: 'Requires HTTPS (use Caddy) and regular encrypted backups of your data folder.',
      cli: {},
      related: ['bitwarden', 'caddy', 'keepassxc']
    },
    {
      id: 'trivy', name: 'Trivy', category: 'privacy-security', tier: 'gem',
      license: 'Apache-2.0', stars: 25000, url: 'https://trivy.dev', repo: 'aquasecurity/trivy',
      tagline: 'All-in-one vulnerability, misconfiguration, SBOM, and secret scanner.',
      whyGem: 'Single static binary scans Docker images, repos, lockfiles, and IaC before you deploy.',
      replaces: ['Snyk Paid', 'Prisma Cloud Basic'], platforms: ['Windows', 'macOS', 'Linux', 'Docker', 'CLI'],
      privacy: 'Local CLI · Open vuln DB', offline: true, difficulty: 'Beginner', footprint: 'Light',
      capabilities: ['OS & language CVE scanning', 'Hardcoded secret detection', 'SBOM generation (CycloneDX/SPDX)', 'Dockerfile & K8s misconfig checks'],
      bestFor: 'Checking container images and project dependencies for known CVEs.',
      caveats: 'Needs periodic vulnerability DB updates to detect newly published CVEs.',
      cli: { winget: 'AquaSecurity.Trivy', brew: 'brew install trivy' },
      related: ['semgrep', 'sops', 'podman']
    },
    {
      id: 'semgrep', name: 'Semgrep', category: 'privacy-security', tier: 'gem',
      license: 'LGPL-2.1', stars: 11000, url: 'https://semgrep.dev', repo: 'semgrep/semgrep',
      tagline: 'Fast, lightweight static analysis tool for catching security bugs in source code.',
      whyGem: 'Write readable pattern-matching rules that understand code ASTs across 30+ languages.',
      replaces: ['SonarQube Enterprise', 'Checkmarx'], platforms: ['macOS', 'Linux', 'Docker', 'CLI'],
      privacy: 'Local CLI mode available', offline: true, difficulty: 'Intermediate', footprint: 'Medium',
      capabilities: ['30+ language AST scanning', 'OWASP Top 10 community rules', 'Custom YAML rule authoring', 'SARIF/JSON CI output'],
      bestFor: 'Catching injection, XSS, and secret bugs directly in local dev or CI.',
      caveats: 'Use `--metrics=off` for fully private local scans.',
      cli: { brew: 'brew install semgrep' },
      related: ['trivy', 'ghidra', 'sops']
    },
    {
      id: 'sops', name: 'SOPS (Secrets OPerationS)', category: 'privacy-security', tier: 'gem',
      license: 'MPL-2.0', stars: 17000, url: 'https://getsops.io', repo: 'getsops/sops',
      tagline: 'Encrypt YAML, JSON, ENV, and INI secret files safely inside Git repositories.',
      whyGem: 'Encrypts only values (not keys) so Git diffs remain readable while secrets stay AES-256 encrypted.',
      replaces: ['Vault Enterprise', 'Doppler Paid'], platforms: ['Windows', 'macOS', 'Linux', 'CLI'],
      privacy: 'Local CLI · Zero telemetry', offline: true, difficulty: 'Intermediate', footprint: 'Light',
      capabilities: ['Works with age, GPG, KMS', 'Value-only encryption keeps diffs readable', 'Supports YAML/JSON/ENV/INI', 'Atomic in-place editing'],
      bestFor: 'Keeping encrypted environment secrets versioned safely in Git.',
      caveats: 'Pair with `age` for the simplest key management workflow.',
      cli: { winget: 'Mozilla.SOPS', brew: 'brew install sops' },
      related: ['age', 'gnupg', 'trivy']
    },
    {
      id: 'picocrypt', name: 'Picocrypt', category: 'privacy-security', tier: 'gem',
      license: 'GPL-3.0', stars: 4600, url: 'https://github.com/Picocrypt/Picocrypt', repo: 'Picocrypt/Picocrypt',
      tagline: 'Tiny, dead-simple, high-security file encryptor using XChaCha20 and Argon2id.',
      whyGem: 'Auditable single executable designed for maximum cryptographic strength without complex menus.',
      replaces: ['AxCrypt Paid', 'WinZip AES'], platforms: ['Windows', 'macOS', 'Linux'],
      privacy: '100% offline · Zero telemetry', offline: true, difficulty: 'Beginner', footprint: 'Light',
      capabilities: ['XChaCha20 + BLAKE2b + Argon2id', 'Optional Reed-Solomon corruption repair', 'Keyfile + password support', 'Drag-and-drop minimal GUI'],
      bestFor: 'Fast, ultra-strong one-click encryption of sensitive files before backup or sharing.',
      caveats: 'No partial container mounting — use VeraCrypt or Cryptomator for mounted drives.',
      cli: { winget: 'EvanSu.Picocrypt' },
      related: ['age', 'veracrypt', 'cryptomator']
    },
    {
      id: 'magic-wormhole', name: 'Magic Wormhole', category: 'file-transfer', tier: 'gem',
      license: 'MIT', stars: 20000, url: 'https://magic-wormhole.readthedocs.io', repo: 'magic-wormhole/magic-wormhole',
      tagline: 'Send encrypted files between computers using a short human-readable code word.',
      whyGem: 'Uses PAKE cryptography so a 3-word phrase establishes an encrypted peer-to-peer transfer.',
      replaces: ['WeTransfer', 'Unencrypted Email Attachments'], platforms: ['Windows', 'macOS', 'Linux', 'CLI'],
      privacy: 'E2EE · PAKE handshake', offline: false, difficulty: 'Beginner', footprint: 'Light',
      capabilities: ['E2EE file & text transfer', 'Human-friendly one-time code', 'Direct P2P when possible', 'Zero account or storage'],
      bestFor: 'Sending private files across the internet from terminal with zero accounts.',
      caveats: 'Both sender and receiver must be online at the same time.',
      cli: { brew: 'brew install magic-wormhole', apt: 'sudo apt install magic-wormhole' },
      related: ['croc', 'localsend', 'pairdrop']
    },
    {
      id: 'neovim', name: 'Neovim', category: 'dev-tools', tier: 'classic',
      license: 'Apache-2.0', stars: 88000, url: 'https://neovim.io', repo: 'neovim/neovim',
      tagline: 'Hyperextensible, Lua-configured modal text editor with native LSP and Tree-sitter.',
      whyGem: 'Blazingly fast keyboard-first coding with rich plugin ecosystems and zero Electron bloat.',
      replaces: ['Sublime Text Paid', 'Heavy IDEs'], platforms: ['Windows', 'macOS', 'Linux', 'CLI'],
      privacy: 'Local · Zero telemetry', offline: true, difficulty: 'Advanced', footprint: 'Light',
      capabilities: ['Built-in LSP client & Tree-sitter', 'Lua plugin architecture', 'Remote SSH editing friendly', 'Ultra-low RAM & instant startup'],
      bestFor: 'Developers who want maximum editing speed and complete customization.',
      caveats: 'Steep learning curve; starter distros like LazyVim or kickstart.nvim help.',
      cli: { winget: 'Neovim.Neovim', brew: 'brew install neovim', apt: 'sudo apt install neovim' },
      related: ['helix', 'zed', 'lazygit']
    },
    {
      id: 'podman', name: 'Podman', category: 'dev-tools', tier: 'classic',
      license: 'Apache-2.0', stars: 25000, url: 'https://podman.io', repo: 'containers/podman',
      tagline: 'Daemonless, rootless OCI container engine drop-in replacement for Docker.',
      whyGem: 'No root background daemon reduces attack surface while remaining CLI-compatible with Docker.',
      replaces: ['Docker Desktop (Commercial)'], platforms: ['Windows', 'macOS', 'Linux', 'CLI'],
      privacy: 'Rootless · Zero telemetry', offline: true, difficulty: 'Intermediate', footprint: 'Medium',
      capabilities: ['Rootless container security', 'Daemonless architecture', 'Docker CLI compatibility', 'Podman Desktop GUI available'],
      bestFor: 'Running containers securely without Docker Desktop licensing fees.',
      caveats: 'Some Docker-socket tools need `podman.socket` enabled manually.',
      cli: { winget: 'RedHat.Podman', brew: 'brew install podman', apt: 'sudo apt install podman' },
      related: ['trivy', 'coolify', 'caddy']
    },
    {
      id: 'supabase', name: 'Supabase', category: 'self-hosted', tier: 'classic',
      license: 'Apache-2.0', stars: 80000, url: 'https://supabase.com', repo: 'supabase/supabase',
      tagline: 'Open-source Postgres platform with auth, storage, realtime, and edge functions.',
      whyGem: 'Gives you a full open-source Firebase alternative built directly on standard PostgreSQL.',
      replaces: ['Firebase', 'Proprietary BaaS'], platforms: ['Web', 'Docker', 'Linux', 'CLI'],
      privacy: 'Self-hostable · Postgres RLS', offline: false, difficulty: 'Intermediate', footprint: 'Heavy',
      capabilities: ['PostgreSQL with Row Level Security', 'Auth, OAuth & MFA built in', 'Auto-generated REST & Realtime APIs', 'S3-compatible file storage'],
      bestFor: 'Full-stack web/mobile apps needing relational SQL plus instant auth/APIs.',
      caveats: 'Self-hosting the full stack uses multiple Docker containers and ~2 GB+ RAM.',
      cli: { brew: 'brew install supabase/tap/supabase' },
      related: ['pocketbase', 'appwrite', 'directus']
    },
    {
      id: 'appwrite', name: 'Appwrite', category: 'self-hosted', tier: 'gem',
      license: 'BSD-3-Clause', stars: 48000, url: 'https://appwrite.io', repo: 'appwrite/appwrite',
      tagline: 'End-to-end self-hosted backend server for web, mobile, and Flutter developers.',
      whyGem: 'Clean Docker Compose setup providing auth, databases, storage, messaging, and functions.',
      replaces: ['Firebase', 'AWS Amplify'], platforms: ['Web', 'Docker', 'Linux'],
      privacy: 'Self-hostable · Open source', offline: false, difficulty: 'Intermediate', footprint: 'Heavy',
      capabilities: ['Auth & team permissions', 'Multi-runtime serverless functions', 'Realtime WebSocket subscriptions', 'SDKs for JS, Flutter, Android, iOS'],
      bestFor: 'Teams wanting a cohesive self-hosted backend with a polished admin console.',
      caveats: 'Heavier resource footprint than single-binary alternatives like PocketBase.',
      cli: {},
      related: ['pocketbase', 'supabase', 'coolify']
    },
    {
      id: 'directus', name: 'Directus', category: 'self-hosted', tier: 'gem',
      license: 'BSL-1.1 (Source-Available)', stars: 30000, url: 'https://directus.io', repo: 'directus/directus',
      tagline: 'Instant REST/GraphQL API and clean no-code admin studio over any SQL database.',
      whyGem: 'Wraps your existing database without vendor lock-in or forcing proprietary table schemas.',
      replaces: ['Contentful', 'Strapi Cloud', 'Airtable'], platforms: ['Web', 'Docker', 'Linux'],
      privacy: 'Self-hostable · SQL-native', offline: false, difficulty: 'Intermediate', footprint: 'Medium',
      capabilities: ['Instant REST & GraphQL APIs', 'Role-based permissions & flows', 'No-code data studio & dashboards', 'Supports Postgres, MySQL, SQLite'],
      bestFor: 'Internal tools, headless CMS, and admin portals over existing SQL databases.',
      caveats: 'BSL-1.1 converts to GPL-3.0 after 3 years; commercial SaaS above revenue cap needs license.',
      cli: {},
      related: ['supabase', 'metabase', 'n8n']
    },
    {
      id: 'metabase', name: 'Metabase', category: 'science-data', tier: 'classic',
      license: 'AGPL-3.0', stars: 40000, url: 'https://www.metabase.com', repo: 'metabase/metabase',
      tagline: 'Simple open-source BI and analytics dashboards anyone on a team can query.',
      whyGem: 'Turns SQL databases into interactive charts, filters, and scheduled reports in minutes.',
      replaces: ['Tableau', 'Power BI Pro', 'Looker'], platforms: ['Web', 'Docker', 'Linux'],
      privacy: 'Self-hostable · Open source', offline: false, difficulty: 'Beginner', footprint: 'Medium',
      capabilities: ['Visual query builder + raw SQL', 'Interactive dashboards & alerts', 'CSV/XLSX/JSON exports', 'Connects to 20+ databases'],
      bestFor: 'Self-service business intelligence without per-seat BI fees.',
      caveats: 'JVM-based — give the container at least 1–2 GB RAM for smooth startup.',
      cli: {},
      related: ['duckdb', 'grafana', 'directus']
    },
    {
      id: 'grafana', name: 'Grafana', category: 'self-hosted', tier: 'classic',
      license: 'AGPL-3.0', stars: 67000, url: 'https://grafana.com', repo: 'grafana/grafana',
      tagline: 'Open-source observability, metrics, logs, and interactive dashboard platform.',
      whyGem: 'Unifies Prometheus, Loki, SQL, and API telemetry into stunning real-time monitoring boards.',
      replaces: ['Datadog Dashboards', 'New Relic'], platforms: ['Windows', 'macOS', 'Linux', 'Docker', 'Web'],
      privacy: 'Self-hostable · Open source', offline: true, difficulty: 'Intermediate', footprint: 'Medium',
      capabilities: ['100+ data source plugins', 'Rich time-series & alert panels', 'Unified logs/metrics/traces', 'Public & team dashboard sharing'],
      bestFor: 'Monitoring servers, homelabs, APIs, and production apps.',
      caveats: 'Needs a backend store like Prometheus or Loki to collect metrics/logs.',
      cli: { winget: 'GrafanaLabs.Grafana.OSS', brew: 'brew install grafana' },
      related: ['prometheus', 'uptime-kuma', 'metabase']
    },
    {
      id: 'prometheus', name: 'Prometheus', category: 'self-hosted', tier: 'classic',
      license: 'Apache-2.0', stars: 57000, url: 'https://prometheus.io', repo: 'prometheus/prometheus',
      tagline: 'CNCF-graduated time-series monitoring system and PromQL alerting toolkit.',
      whyGem: 'Reliable pull-based metrics scraping with powerful alerting and tiny operational overhead.',
      replaces: ['Datadog Agent', 'CloudWatch Paid'], platforms: ['Linux', 'Docker', 'Windows', 'macOS', 'CLI'],
      privacy: 'Self-hostable · Local TSDB', offline: true, difficulty: 'Intermediate', footprint: 'Light',
      capabilities: ['Multi-dimensional time-series DB', 'PromQL query language', 'Alertmanager integration', 'Thousands of community exporters'],
      bestFor: 'Collecting server, container, and app metrics for Grafana.',
      caveats: 'Built for short/medium retention; pair with Thanos/Mimir for multi-year storage.',
      cli: { brew: 'brew install prometheus' },
      related: ['grafana', 'uptime-kuma', 'podman']
    },
    {
      id: 'n8n', name: 'n8n', category: 'self-hosted', tier: 'gem',
      license: 'Sustainable Use License (Source-Available)', stars: 82000, url: 'https://n8n.io', repo: 'n8n-io/n8n',
      tagline: 'Fair-code visual workflow automation with 400+ integrations and native AI nodes.',
      whyGem: 'Connects webhooks, APIs, databases, and LLMs visually while running on your own server.',
      replaces: ['Zapier', 'Make.com'], platforms: ['Web', 'Docker', 'Linux', 'CLI'],
      privacy: 'Self-hostable · Fair-code', offline: true, difficulty: 'Beginner', footprint: 'Medium',
      capabilities: ['Visual node-based automation', 'Custom JS/Python code nodes', 'AI agent & RAG workflow nodes', 'Self-hosted unlimited executions'],
      bestFor: 'Automating repetitive tasks and AI pipelines without per-task Zapier bills.',
      caveats: 'Source-available Sustainable Use License restricts reselling it as a hosted SaaS.',
      cli: {},
      related: ['ollama', 'pocketbase', 'directus']
    },
    {
      id: 'logseq', name: 'Logseq', category: 'productivity', tier: 'gem',
      license: 'AGPL-3.0', stars: 35000, url: 'https://logseq.com', repo: 'logseq/logseq',
      tagline: 'Privacy-first, local-first outliner and knowledge graph using plain Markdown/Org files.',
      whyGem: 'Your notes remain plain local text forever with backlinks, flashcards, and whiteboards.',
      replaces: ['Notion', 'Roam Research'], platforms: ['Windows', 'macOS', 'Linux', 'Android', 'iOS'],
      privacy: 'Local-first · Zero lock-in', offline: true, difficulty: 'Beginner', footprint: 'Medium',
      capabilities: ['Bi-directional linking & graph', 'Built-in spaced repetition flashcards', 'PDF annotation & whiteboards', 'Plain Markdown/Org storage'],
      bestFor: 'Personal knowledge bases, daily journals, and research notes owned offline.',
      caveats: 'Graph indexing can feel slower on very large vaults with thousands of pages.',
      cli: { winget: 'Logseq.Logseq', brew: 'brew install --cask logseq', flatpak: 'com.logseq.Logseq' },
      related: ['joplin', 'zettlr', 'silverbullet']
    },
    {
      id: 'nextcloud', name: 'Nextcloud', category: 'self-hosted', tier: 'classic',
      license: 'AGPL-3.0', stars: 29000, url: 'https://nextcloud.com', repo: 'nextcloud/server',
      tagline: 'Complete self-hosted productivity suite: Drive, Calendar, Contacts, Docs & Talk.',
      whyGem: 'Replaces Google Drive, Dropbox, and Office cloud collaboration on hardware you own.',
      replaces: ['Google Drive', 'Dropbox', 'OneDrive'], platforms: ['Web', 'Docker', 'Linux', 'Windows', 'macOS', 'Android', 'iOS'],
      privacy: 'Self-hosted · Full data ownership', offline: false, difficulty: 'Intermediate', footprint: 'Heavy',
      capabilities: ['File sync & encrypted sharing', 'Calendar, Contacts & Mail apps', 'Collabora/OnlyOffice integration', 'End-to-end encrypted folders'],
      bestFor: 'Families and small teams replacing cloud file & calendar subscriptions.',
      caveats: 'PHP stack needs periodic updates and tuning for snappy performance.',
      cli: {},
      related: ['immich', 'paperless-ngx', 'syncthing']
    },
    {
      id: '7zip', name: '7-Zip', category: 'system-utils', tier: 'classic',
      license: 'LGPL-2.1', stars: 5600, url: 'https://www.7-zip.org', repo: 'ip7z/7zip',
      tagline: 'Fast, lightweight file archiver with high-ratio 7z compression and AES-256 encryption.',
      whyGem: 'Tiny footprint, zero ads, opens virtually every archive format including ISO, TAR, and ZIP.',
      replaces: ['WinRAR', 'WinZip'], platforms: ['Windows', 'Linux', 'CLI'],
      privacy: '100% offline · Zero telemetry', offline: true, difficulty: 'Beginner', footprint: 'Light',
      capabilities: ['AES-256 encrypted 7z/ZIP archives', 'High-ratio LZMA2 compression', 'Header encryption option', 'Fast command-line automation'],
      bestFor: 'Everyday archiving and quick AES-256 password-protected backups.',
      caveats: 'Windows GUI looks dated; pair with NanaZip on Windows 11 for modern menus.',
      cli: { winget: '7zip.7zip', apt: 'sudo apt install 7zip' },
      related: ['hatchzip', 'picocrypt', 'age']
    },
    {
      id: 'sumatrapdf', name: 'SumatraPDF', category: 'pdf-docs', tier: 'classic',
      license: 'GPL-3.0', stars: 14500, url: 'https://www.sumatrapdfreader.org', repo: 'sumatrapdfreader/sumatrapdf',
      tagline: 'Blazing-fast, tiny Windows reader for PDF, EPUB, MOBI, CBZ, DjVu, and XPS.',
      whyGem: 'Launches instantaneously using a fraction of Adobe Reader’s memory with zero bloat.',
      replaces: ['Adobe Acrobat Reader', 'Foxit Reader'], platforms: ['Windows'],
      privacy: '100% offline · Zero telemetry', offline: true, difficulty: 'Beginner', footprint: 'Light',
      capabilities: ['Instant cold launch', 'PDF, eBook & comic formats', 'Portable single-EXE option', 'Clean keyboard navigation'],
      bestFor: 'Reading PDFs, textbooks, and eBooks instantly on Windows.',
      caveats: 'Windows-only reader; use Stirling-PDF or PDFsam for editing/merging.',
      cli: { winget: 'SumatraPDF.SumatraPDF' },
      related: ['stirling-pdf', 'pdfsam', 'calibre']
    },
    {
      id: 'alacritty', name: 'Alacritty', category: 'cli-terminal', tier: 'classic',
      license: 'Apache-2.0', stars: 58000, url: 'https://alacritty.org', repo: 'alacritty/alacritty',
      tagline: 'Cross-platform, OpenGL GPU-accelerated terminal emulator built in Rust.',
      whyGem: 'Minimal latency and rock-solid stability — pair with Zellij or tmux for panes/tabs.',
      replaces: ['Default OS Terminals', 'Paid Terminal Apps'], platforms: ['Windows', 'macOS', 'Linux', 'CLI'],
      privacy: 'Local · Zero telemetry', offline: true, difficulty: 'Intermediate', footprint: 'Light',
      capabilities: ['GPU-accelerated rendering', 'Vi copy mode & instant search', 'TOML config simplicity', 'Cross-platform consistency'],
      bestFor: 'Developers who want maximum terminal speed and zero distractions.',
      caveats: 'No built-in tabs/splits by design (use Zellij or WezTerm if you want built-in tabs).',
      cli: { winget: 'Alacritty.Alacritty', brew: 'brew install --cask alacritty', apt: 'sudo apt install alacritty' },
      related: ['wezterm', 'zellij', 'yazi']
    },
    {
      id: 'wezterm', name: 'WezTerm', category: 'cli-terminal', tier: 'gem',
      license: 'MIT', stars: 19500, url: 'https://wezfurlong.org/wezterm', repo: 'wez/wezterm',
      tagline: 'GPU-accelerated terminal emulator and multiplexer configured in Lua.',
      whyGem: 'Includes built-in tabs, split panes, SSH domains, ligatures, and image protocol support.',
      replaces: ['iTerm2', 'Hyper', 'Tmux + Terminal'], platforms: ['Windows', 'macOS', 'Linux', 'CLI'],
      privacy: 'Local · Zero telemetry', offline: true, difficulty: 'Intermediate', footprint: 'Light',
      capabilities: ['Built-in multiplexer & tabs', 'Lua scripting configuration', 'GPU rendering & font ligatures', 'Native SSH & serial multiplexing'],
      bestFor: 'Users wanting a single powerful cross-platform terminal with built-in panes.',
      caveats: 'Full customization happens inside a Lua config file.',
      cli: { winget: 'wez.wezterm', brew: 'brew install --cask wezterm', flatpak: 'org.wezfurlong.wezterm' },
      related: ['alacritty', 'zellij', 'neovim']
    },
    {
      id: 'digikam', name: 'digiKam', category: 'media-creative', tier: 'gem',
      license: 'GPL-2.0', stars: 4600, url: 'https://www.digikam.org', repo: 'KDE/digikam',
      tagline: 'Professional open-source digital photo management, tagging, and RAW cataloging.',
      whyGem: 'Handles hundreds of thousands of photos locally with AI face tagging and similarity search.',
      replaces: ['Adobe Lightroom Library', 'ACDSee'], platforms: ['Windows', 'macOS', 'Linux'],
      privacy: '100% offline · Local AI tagging', offline: true, difficulty: 'Intermediate', footprint: 'Medium',
      capabilities: ['Local RAW cataloging & metadata', 'Offline face & object recognition', 'Duplicate & similarity finder', 'Batch rename & export tools'],
      bestFor: 'Photographers organizing massive local libraries without cloud subscriptions.',
      caveats: 'Dense interface at first; pair with Darktable for deep RAW grading.',
      cli: { winget: 'KDE.digiKam', brew: 'brew install --cask digikam', flatpak: 'org.kde.digikam' },
      related: ['darktable', 'immich', 'gimp']
    }
  ];

  const V6_WEB = [
    { name: 'OpenSSF Scorecard', group: 'Security & Audits', url: 'https://securityscorecards.dev', desc: 'Automated supply-chain security health scores (0–10) for open-source GitHub repos.' },
    { name: 'OSV.dev', group: 'Security & Audits', url: 'https://osv.dev', desc: 'Google-backed open-source vulnerability database spanning npm, PyPI, Go, Rust, and Linux.' },
    { name: 'CISA KEV Catalog', group: 'Security & Audits', url: 'https://www.cisa.gov/known-exploited-vulnerabilities-catalog', desc: 'Authoritative feed of actively exploited software vulnerabilities.' },
    { name: 'OWASP Cheat Sheets', group: 'Security & Audits', url: 'https://cheatsheetseries.owasp.org', desc: 'Free, concise developer guides for auth, encryption, headers, and secure coding.' },
    { name: 'SSL Labs Server Test', group: 'Security & Audits', url: 'https://www.ssllabs.com/ssltest/', desc: 'Free deep TLS/HTTPS configuration grading for any public web server.' },
    { name: 'Have I Been Pwned', group: 'Security & Audits', url: 'https://haveibeenpwned.com', desc: 'Free breach check service with k-anonymity password verification.' },
    { name: 'Let’s Encrypt', group: 'Free Hosting & Infra', url: 'https://letsencrypt.org', desc: 'Free, automated, open certificate authority issuing TLS certificates for millions of sites.' },
    { name: 'Sigstore', group: 'Security & Audits', url: 'https://www.sigstore.dev', desc: 'Free keyless software signing and transparency logs to verify open-source artifacts.' },
    { name: 'Project Gutenberg', group: 'Learning & Books', url: 'https://www.gutenberg.org', desc: '70,000+ free public-domain eBooks in EPUB, Kindle, and plain text.' },
    { name: 'MIT OpenCourseWare', group: 'Learning & Books', url: 'https://ocw.mit.edu', desc: 'Free lecture notes, exams, and videos from thousands of real MIT courses.' },
    { name: 'Blender Studio Open Movies', group: 'Free Media & 3D Artifacts', url: 'https://studio.blender.org', desc: 'Free open-source 3D films, `.blend` project files, rigs, and creative artifacts.' },
    { name: 'ambientCG (CC0 3D)', group: 'Free Media & 3D Artifacts', url: 'https://ambientcg.com', desc: '2,000+ free CC0 public-domain PBR materials, HDRIs, and 3D assets for Blender/Godot.' }
  ];

  // Append safely with zero duplicate IDs / names
  target.UTKARSH_TOOLS = target.UTKARSH_TOOLS || [];
  const existingIds = new Set(target.UTKARSH_TOOLS.map(t => t.id));
  for (const t of V6_TOOLS) {
    if (!existingIds.has(t.id)) {
      t.isNew = true;
      t.addedIn = 'v6V';
      target.UTKARSH_TOOLS.push(t);
      existingIds.add(t.id);
    }
  }

  target.UTKARSH_WEB_UNIVERSE = target.UTKARSH_WEB_UNIVERSE || [];
  const existingWeb = new Set(target.UTKARSH_WEB_UNIVERSE.map(w => w.name.toLowerCase()));
  for (const w of V6_WEB) {
    if (!existingWeb.has(w.name.toLowerCase())) {
      w.isNew = true;
      w.addedIn = 'v6V';
      target.UTKARSH_WEB_UNIVERSE.push(w);
      existingWeb.add(w.name.toLowerCase());
    }
  }
});
