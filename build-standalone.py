#!/usr/bin/env python3
"""Packages UTKARSH v6.0.0 (V6V) (all JS, CSS, Blender 3D renders, and pre-verified data snapshots)
into a single self-contained UTKARSH.html file + UTKARSH-v6V-Complete.zip."""

import base64, io, json, pathlib, re, zipfile

BASE = pathlib.Path(__file__).resolve().parent.parent
ROOT = BASE.parent

html = (BASE / 'index.html').read_text(encoding='utf-8')
css = (BASE / 'css/styles.css').read_text(encoding='utf-8')
html = html.replace('<link rel="stylesheet" href="./css/styles.css" />', f'<style>\n{css}\n</style>')

fav_svg = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64' fill='none'%3E%3Crect width='64' height='64' rx='14' fill='%230F5C4D'/%3E%3Cpath d='M32 10L50 28L32 54L14 28L32 10Z' stroke='%23F7F6F2' stroke-width='3' stroke-linejoin='round'/%3E%3Cpath d='M14 28H50' stroke='%23F7F6F2' stroke-width='2.2' stroke-opacity='0.75'/%3E%3Cpath d='M32 10L24 28L32 54L40 28L32 10Z' stroke='%23E2A24F' stroke-width='2.2' stroke-linejoin='round'/%3E%3C/svg%3E"
html = html.replace('./assets/favicon.svg', fav_svg)

for rel in ['hero-archive.webp', 'gem-emblem.webp', 'gems-banner.webp', 'hero-archive.jpg', 'gem-emblem.jpg', 'gems-banner.jpg']:
    p_asset = BASE / 'assets' / rel
    if not p_asset.exists():
        continue
    data = p_asset.read_bytes()
    mime = 'image/webp' if rel.endswith('.webp') else 'image/jpeg'
    if not rel.endswith('.webp'):
        try:
            from PIL import Image
            im = Image.open(io.BytesIO(data)).convert('RGB')
            im.thumbnail((1100, 1100))
            buf = io.BytesIO()
            im.save(buf, format='JPEG', quality=78, optimize=True)
            data = buf.getvalue()
        except Exception:
            pass
    b64 = base64.b64encode(data).decode('ascii')
    html = re.sub(rf'\./assets/{re.escape(rel)}(?:\?[^"\']*)?', f'data:{mime};base64,{b64}', html)

# Embed pre-verified live snapshots so standalone UTKARSH.html immediately shows verified badges!
seeds = []
for name, fname in [
    ('UTKARSH_SEED_HEALTH', 'health-status.json'),
    ('UTKARSH_SEED_FEED', 'live-feed.json'),
    ('UTKARSH_SEED_PROVIDERS', 'providers-status.json'),
]:
    p = BASE / 'data' / fname
    if p.exists():
        obj = json.loads(p.read_text(encoding='utf-8'))
        seeds.append(f'window.{name} = {json.dumps(obj, separators=(",", ":"))};')

js_order = ['js/catalog.js', 'js/catalog-v2.js', 'js/catalog-v6.js', 'js/icons.js', 'js/about-settings.js', 'js/audio-fx.js', 'js/ai-engine.js', 'js/github.js', 'js/tools.js', 'js/monitor.js', 'js/app.js', 'js/vfx-3d.js']
js_parts = seeds + [(BASE / p).read_text(encoding='utf-8') for p in js_order]
script_block = '<script>\n' + '\n;\n'.join(js_parts) + '\n</script>'

html = html.replace('  <link rel="manifest" href="./manifest.webmanifest" />\n', '')
html = re.sub(
    r'<script src="\./js/catalog\.js"></script>[\s\S]*?<script src="\./js/vfx-3d\.js"></script>',
    lambda _: script_block,
    html,
    flags=re.S
)

standalone = ROOT / 'UTKARSH.html'
standalone.write_text(html, encoding='utf-8')
print(f'Wrote {standalone} ({standalone.stat().st_size / 1024:.1f} KB)')

guide_text = """UTKARSH v6.0.0 (V6V) — Encrypted Open-Source Software Intelligence Platform
=====================================================================
Contact: UTKARSHSOLUNKE@gmail.com | ID: UTKARSH-OSS-ATLAS-v6V

OPTION A — Instant Open (No Setup, Edge / Chrome / Firefox):
  Double-click "UTKARSH.html" in this folder!
  Includes 164 curated free/open-source tools & 40 free web resources/artifacts,
  AES-256-GCM encryption vault (PBKDF2-SHA256 310k iterations), live OpenSSF
  Scorecard + OSV.dev supply-chain checks, Blender 5.3 3D renders, live 3D VFX
  canvas, online multi-turn AI chatbot, 5-tool comparison, Stack Intelligence,
  editable Savings Calculator, GitHub Hub, and 11 hardened browser tools.

OPTION B — Full Live Node.js Server (Recommended):
  1. Ensure Node.js 18+ is installed (https://nodejs.org).
  2. Open PowerShell / Terminal inside the "utkarsh" folder.
  3. Run:  node server.js
  4. Visit http://127.0.0.1:8080 in your browser.

OPTION C — Run Tests / Manual Re-Verification:
  cd utkarsh && npm test
  cd utkarsh && node scripts/verify-catalog.js
"""
guide = ROOT / 'HOW-TO-RUN.txt'
guide.write_text(guide_text, encoding='utf-8')

for zip_name in ['UTKARSH-v6V-Complete.zip', 'UTKARSH-v6-Complete.zip', 'UTKARSH-Complete.zip']:
    zp = ROOT / zip_name
    with zipfile.ZipFile(zp, 'w', compression=zipfile.ZIP_DEFLATED, compresslevel=6) as zf:
        zf.write(standalone, 'UTKARSH.html')
        zf.write(guide, 'HOW-TO-RUN.txt')
        for p in sorted(BASE.rglob('*')):
            if p.is_file() and 'providers.local.json' not in p.name and '.env' != p.name:
                zf.write(p, str(p.relative_to(ROOT)))
    print(f'Wrote {zp} ({zp.stat().st_size / 1024:.1f} KB)')

guide.unlink()
