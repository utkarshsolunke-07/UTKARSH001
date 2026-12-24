/* ==========================================================================
   UTKARSH v5.0 — Live 3D Particle, Constellation & Wireframe Polyhedron VFX
   Pure zero-dependency HTML5 Canvas 3D projection engine.
   Respects Settings (3D toggle), prefers-reduced-motion, and tab visibility.
   ========================================================================== */

(function () {
  if (typeof window === 'undefined' || !document.body) return;

  const prefersReduced = () =>
    document.documentElement.getAttribute('data-motion') === 'reduced' ||
    document.documentElement.getAttribute('data-3d') === 'off' ||
    (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  const canvas = document.createElement('canvas');
  canvas.id = 'utkarshVfxCanvas';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:0;opacity:0.72;';
  document.body.prepend(canvas);

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let W = 0, H = 0, dpr = 1;
  let mx = 0, my = 0, tx = 0, ty = 0;
  let angle = 0;
  let rafId = null;

  const LIGHT_PALETTE = ['#0f5c4d', '#6d3fc0', '#0b7a8e', '#96550a', '#b83b66'];
  const DARK_PALETTE = ['#00f0ff', '#fcee0a', '#ff0055', '#00ff9f', '#9d4edd'];

  function palette() {
    return document.documentElement.getAttribute('data-theme') === 'dark' ? DARK_PALETTE : LIGHT_PALETTE;
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('mousemove', (e) => {
    tx = (e.clientX / (W || 1) - 0.5) * 2;
    ty = (e.clientY / (H || 1) - 0.5) * 2;
  }, { passive: true });

  // Floating multi-color particles with gentle 3D depth
  const COUNT = W < 640 ? 28 : 48;
  const particles = Array.from({ length: COUNT }, (_, i) => ({
    x: Math.random() * W,
    y: Math.random() * H,
    z: 0.35 + Math.random() * 0.9,
    vx: (Math.random() - 0.5) * 0.32,
    vy: (Math.random() - 0.5) * 0.28,
    r: 1.4 + Math.random() * 2.4,
    c: i % 5
  }));

  // 3D Octahedron vertices & edges for subtle floating geometric centerpiece
  const OCTA_V = [
    [0, 1.45, 0], [0, -1.45, 0],
    [1.05, 0, 0], [-1.05, 0, 0],
    [0, 0, 1.05], [0, 0, -1.05]
  ];
  const OCTA_E = [
    [0, 2], [0, 3], [0, 4], [0, 5],
    [1, 2], [1, 3], [1, 4], [1, 5],
    [2, 4], [4, 3], [3, 5], [5, 2]
  ];

  function project3D(v, cx, cy, scale, rx, ry) {
    let [x, y, z] = v;
    // Rotate Y
    const cyr = Math.cos(ry), syr = Math.sin(ry);
    const x1 = x * cyr - z * syr;
    const z1 = x * syr + z * cyr;
    // Rotate X
    const cxr = Math.cos(rx), sxr = Math.sin(rx);
    const y2 = y * cxr - z1 * sxr;
    const z2 = y * sxr + z1 * cxr;
    const persp = 4.2 / (4.2 + z2);
    return [cx + x1 * scale * persp, cy + y2 * scale * persp];
  }

  function frame() {
    if (document.hidden || prefersReduced()) {
      ctx.clearRect(0, 0, W, H);
      rafId = null;
      return;
    }

    ctx.clearRect(0, 0, W, H);
    mx += (tx - mx) * 0.04;
    my += (ty - my) * 0.04;
    angle += 0.0045;

    const pal = palette();
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const baseAlpha = isDark ? 0.42 : 0.24;

    // 1. Update & draw floating multi-color particles + constellation lines
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx * p.z;
      p.y += p.vy * p.z;
      if (p.x < -10) p.x = W + 10;
      if (p.x > W + 10) p.x = -10;
      if (p.y < -10) p.y = H + 10;
      if (p.y > H + 10) p.y = -10;

      const px = p.x + mx * 14 * p.z;
      const py = p.y + my * 10 * p.z;

      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        const qx = q.x + mx * 14 * q.z;
        const qy = q.y + my * 10 * q.z;
        const dx = px - qx, dy = py - qy;
        const d2 = dx * dx + dy * dy;
        if (d2 < 14500) {
          const a = (1 - d2 / 14500) * (isDark ? 0.16 : 0.09);
          ctx.strokeStyle = pal[p.c];
          ctx.globalAlpha = a;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(qx, qy);
          ctx.stroke();
        }
      }

      ctx.fillStyle = pal[p.c];
      ctx.globalAlpha = baseAlpha * p.z;
      ctx.beginPath();
      ctx.arc(px, py, p.r * p.z, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Draw subtle 3D rotating wireframe octahedron in upper-right viewport corner
    const ox = W - Math.min(180, W * 0.18) + mx * 18;
    const oy = Math.min(260, H * 0.34) + my * 14;
    const scale = W < 640 ? 44 : 68;
    const pts = OCTA_V.map(v => project3D(v, ox, oy, scale, 0.35 + my * 0.3, angle + mx * 0.4));

    ctx.lineWidth = 1.1;
    ctx.globalAlpha = isDark ? 0.28 : 0.16;
    OCTA_E.forEach(([a, b], idx) => {
      ctx.strokeStyle = pal[idx % pal.length];
      ctx.beginPath();
      ctx.moveTo(pts[a][0], pts[a][1]);
      ctx.lineTo(pts[b][0], pts[b][1]);
      ctx.stroke();
    });
    pts.forEach((pt, idx) => {
      ctx.fillStyle = pal[idx % pal.length];
      ctx.globalAlpha = isDark ? 0.5 : 0.3;
      ctx.beginPath();
      ctx.arc(pt[0], pt[1], 2.5, 0, Math.PI * 2);
      ctx.fill();
    });

    // 3. Draw smaller counter-rotating 3D octahedron in lower-left corner
    if (W >= 720) {
      const lx = Math.min(130, W * 0.10) - mx * 12;
      const ly = H - 150 - my * 10;
      const lpts = OCTA_V.map(v => project3D(v, lx, ly, 42, -0.45 - my * 0.25, -angle * 1.25));
      ctx.lineWidth = 0.9;
      ctx.globalAlpha = isDark ? 0.22 : 0.12;
      OCTA_E.forEach(([a, b], idx) => {
        ctx.strokeStyle = pal[(idx + 2) % pal.length];
        ctx.beginPath();
        ctx.moveTo(lpts[a][0], lpts[a][1]);
        ctx.lineTo(lpts[b][0], lpts[b][1]);
        ctx.stroke();
      });
    }

    ctx.globalAlpha = 1;
    rafId = requestAnimationFrame(frame);
  }

  function start() {
    if (!rafId && !prefersReduced() && !document.hidden) {
      rafId = requestAnimationFrame(frame);
    }
  }

  document.addEventListener('visibilitychange', start);
  const obs = new MutationObserver(() => {
    if (prefersReduced()) {
      ctx.clearRect(0, 0, W, H);
    } else {
      start();
    }
  });
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-motion', 'data-3d', 'data-theme'] });

  start();
})();
