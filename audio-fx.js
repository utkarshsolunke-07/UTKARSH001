/* ==========================================================================
   UTKARSH v3 — Procedural Web Audio API Micro-Sound Engine
   100% offline, zero external MP3s, respectful defaults, user-controllable.
   ========================================================================== */

(function () {
  let ctx = null;
  let lastHoverAt = 0;

  function getSettings() {
    return window.UTKARSH_SETTINGS?.get?.() || { soundEnabled: true, soundVolume: 0.28 };
  }

  function ensureContext() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) {
      try { ctx = new AudioCtx(); } catch { return null; }
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, duration, type = 'sine', gainScale = 1, slideTo = null) {
    const s = getSettings();
    if (!s.soundEnabled) return;
    const vol = Math.max(0, Math.min(1, Number(s.soundVolume ?? 0.28)));
    if (vol <= 0.001) return;
    const ac = ensureContext();
    if (!ac) return;

    try {
      const now = ac.currentTime;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);

      const peak = 0.14 * vol * gainScale;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(peak, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + duration + 0.015);
    } catch {}
  }

  function play(kind = 'click') {
    switch (kind) {
      case 'hover': {
        const now = Date.now();
        if (now - lastHoverAt < 90) return;
        lastHoverAt = now;
        tone(540, 0.032, 'sine', 0.22, 620);
        break;
      }
      case 'click':
        tone(420, 0.055, 'triangle', 0.62, 310);
        break;
      case 'toggle':
        tone(480, 0.05, 'sine', 0.55, 640);
        break;
      case 'open':
        tone(340, 0.09, 'sine', 0.55, 520);
        setTimeout(() => tone(520, 0.08, 'triangle', 0.35, 660), 42);
        break;
      case 'close':
        tone(480, 0.07, 'sine', 0.45, 290);
        break;
      case 'success':
        tone(523.25, 0.09, 'sine', 0.55);
        setTimeout(() => tone(659.25, 0.11, 'sine', 0.5), 75);
        setTimeout(() => tone(783.99, 0.14, 'triangle', 0.42), 145);
        break;
      case 'warn':
        tone(300, 0.11, 'sawtooth', 0.25, 240);
        setTimeout(() => tone(240, 0.12, 'sawtooth', 0.2, 200), 110);
        break;
      default:
        tone(420, 0.05, 'triangle', 0.5);
    }
  }

  function bindGlobalUiSounds() {
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('button, a, [role="button"], summary');
      if (!btn || btn.disabled) return;
      if (btn.id === 'soundTestBtn') return;
      if (btn.classList.contains('chip') || btn.classList.contains('mini-action')) play('toggle');
      else if (btn.id === 'drawerClose' || btn.id === 'compareCloseBtn') play('close');
      else if (btn.dataset.openTool || btn.dataset.previewWeb || btn.dataset.previewAwesome) play('open');
      else play('click');
    }, true);

    document.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse') return;
      const el = e.target.closest?.('.nav-btn, .pillar-card, .tool-card');
      if (el) play('hover');
    }, true);
  }

  document.addEventListener('DOMContentLoaded', bindGlobalUiSounds);
  window.UTKARSH_AUDIO = { play };
})();
