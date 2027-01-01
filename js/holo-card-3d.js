(function () {
  'use strict';

  /**
   * HOLO-CARD-3D Interactive Delegated Engine
   * Implements deepslit/holo-card-3d optical physics across ALL cards in Aether Spire:
   * - Real 3D perspective tilt (rotateX / rotateY) driven by pointer position
   * - Holographic spectral foil position tracking (--hc-mx / --hc-my / --hc-px / --hc-py)
   * - Flowing quicksand glitter parallax shift (--hc-qx / --hc-qy)
   * - Smooth spring recovery on pointer leave
   * - Zero overhead for 120-card grids (single global delegated listener!)
   * - Live Craft Preset Switcher on the enlarged collector lightbox (#zoom-card-frame)
   */

  const CARD_SELECTOR = [
    '.tb-slot-btn',
    '.tb-box-card',
    '.dex-tile',
    '.fusion-main-pick-card',
    '.bag-card-btn',
    '.gbp-card',
    '.gacha-result-card',
    '.party-bar .hero-card',
    '.enemy-card-shell',
    '#zoom-card-frame'
  ].join(', ');

  let activeCard = null;
  let rafPending = false;
  let lastEv = null;
  let autoPhase = 0;

  function isNonBgDexCard(el) {
    if (!el) return false;
    return (el.classList.contains('dex-tile') || el.id === 'zoom-card-frame') &&
      !el.classList.contains('rarity-blackgold');
  }

  function applyTilt(el, clientX, clientY) {
    if (isNonBgDexCard(el)) {
      resetTilt(el);
      return;
    }
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const ny = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
    const isZoom = el.id === 'zoom-card-frame';
    const maxDeg = isZoom ? 16 : 11;
    const rx = (0.5 - ny) * (maxDeg * 2);
    const ry = (nx - 0.5) * (maxDeg * 2);
    const qx = (nx - 0.5) * (isZoom ? -14 : -7);
    const qy = (ny - 0.5) * (isZoom ? -14 : -7);

    el.classList.add('hc3d-host', 'is-hc3d-active');
    el.style.setProperty('--hc-rx', `${rx.toFixed(2)}deg`);
    el.style.setProperty('--hc-ry', `${ry.toFixed(2)}deg`);
    el.style.setProperty('--hc-mx', `${(nx * 100).toFixed(1)}%`);
    el.style.setProperty('--hc-my', `${(ny * 100).toFixed(1)}%`);
    el.style.setProperty('--hc-px', `${(20 + nx * 60).toFixed(1)}%`);
    el.style.setProperty('--hc-py', `${(20 + ny * 60).toFixed(1)}%`);
    el.style.setProperty('--hc-qx', `${qx.toFixed(1)}px`);
    el.style.setProperty('--hc-qy', `${qy.toFixed(1)}px`);
    el.style.setProperty('--hc-scale', isZoom ? '1.03' : '1.045');
  }

  function resetTilt(el) {
    if (!el) return;
    el.classList.remove('is-hc3d-active');
    el.style.setProperty('--hc-rx', '0deg');
    el.style.setProperty('--hc-ry', '0deg');
    el.style.setProperty('--hc-qx', '0px');
    el.style.setProperty('--hc-qy', '0px');
    el.style.setProperty('--hc-scale', '1');
  }

  function onPointerMove(e) {
    // Skip hover tilt on touch devices & while dragging runestones so mobile scroll/board FPS stays silky!
    if (e.pointerType === 'touch' || document.body.classList.contains('is-orb-dragging')) return;
    lastEv = e;
    if (rafPending) return;
    rafPending = true;
    requestAnimationFrame(() => {
      rafPending = false;
      const ev = lastEv;
      if (!ev || !ev.target || typeof ev.target.closest !== 'function') return;
      const card = ev.target.closest(CARD_SELECTOR);
      if (activeCard && activeCard !== card) {
        resetTilt(activeCard);
      }
      if (card) {
        activeCard = card;
        applyTilt(card, ev.clientX, ev.clientY);
      } else {
        activeCard = null;
      }
    });
  }

  function onPointerLeaveWindow() {
    if (activeCard) {
      resetTilt(activeCard);
      activeCard = null;
    }
  }

  let idleRafId = null;

  // Gentle auto-orbit holographic breathing ONLY while the zoom modal is actually open (prevents permanent 60fps loop on iPhone!)
  function tickZoomIdle() {
    idleRafId = null;
    const zf = document.getElementById('zoom-card-frame');
    const modal = document.getElementById('card-zoom-modal');
    if (document.hidden || !modal || modal.classList.contains('hidden')) {
      return;
    }
    if (zf && activeCard !== zf) {
      if (!zf.classList.contains('rarity-blackgold')) {
        zf.classList.remove('is-hc3d-active');
        zf.style.transform = 'none';
      } else {
        autoPhase += 0.022;
        const rx = Math.sin(autoPhase * 0.9) * 5.2;
        const ry = Math.cos(autoPhase * 0.7) * 6.8;
        const mx = 50 + Math.cos(autoPhase * 0.7) * 28;
        const my = 50 + Math.sin(autoPhase * 0.9) * 26;
        zf.classList.add('hc3d-host');
        zf.style.setProperty('--hc-rx', `${rx.toFixed(2)}deg`);
        zf.style.setProperty('--hc-ry', `${ry.toFixed(2)}deg`);
        zf.style.setProperty('--hc-mx', `${mx.toFixed(1)}%`);
        zf.style.setProperty('--hc-my', `${my.toFixed(1)}%`);
        zf.style.setProperty('--hc-px', `${mx.toFixed(1)}%`);
        zf.style.setProperty('--hc-py', `${my.toFixed(1)}%`);
        zf.style.setProperty('--hc-qx', `${(Math.cos(autoPhase * 0.7) * -6).toFixed(1)}px`);
        zf.style.setProperty('--hc-qy', `${(Math.sin(autoPhase * 0.9) * -6).toFixed(1)}px`);
        zf.style.transform = `perspective(820px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
      }
    }
    idleRafId = requestAnimationFrame(tickZoomIdle);
  }

  function startIdleObserver() {
    const modal = document.getElementById('card-zoom-modal');
    if (!modal) return;
    const sync = () => {
      const isOpen = !modal.classList.contains('hidden');
      if (isOpen && !idleRafId) {
        idleRafId = requestAnimationFrame(tickZoomIdle);
      } else if (!isOpen && idleRafId) {
        cancelAnimationFrame(idleRafId);
        idleRafId = null;
      }
    };
    if (typeof MutationObserver === 'function') {
      new MutationObserver(sync).observe(modal, { attributes: true, attributeFilter: ['class'] });
    }
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && idleRafId) {
        cancelAnimationFrame(idleRafId);
        idleRafId = null;
      } else {
        sync();
      }
    });
    sync();
  }

  function initCraftPresets() {
    const zf = document.getElementById('zoom-card-frame');
    if (!zf) return;
    if (!zf.getAttribute('data-holo-preset')) {
      zf.setAttribute('data-holo-preset', 'sar_quicksand');
    }
    // Ensure optical layers exist inside #zoom-card-frame
    if (!zf.querySelector('.hc3d-foil-layer')) {
      const foil = document.createElement('div');
      foil.className = 'hc3d-foil-layer';
      foil.setAttribute('aria-hidden', 'true');
      zf.appendChild(foil);
    }
    if (!zf.querySelector('.hc3d-glare-layer')) {
      const glare = document.createElement('div');
      glare.className = 'hc3d-glare-layer';
      glare.setAttribute('aria-hidden', 'true');
      zf.appendChild(glare);
    }

    document.addEventListener('click', (e) => {
      const btn = e.target && e.target.closest ? e.target.closest('.hc3d-preset-btn') : null;
      if (!btn) return;
      const preset = btn.getAttribute('data-holo-preset') || 'sar_quicksand';
      zf.setAttribute('data-holo-preset', preset);
      document.querySelectorAll('.hc3d-preset-btn').forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
    });
  }

  document.addEventListener('pointermove', onPointerMove, { passive: true });
  document.addEventListener('pointerleave', onPointerLeaveWindow, { passive: true });
  window.addEventListener('blur', onPointerLeaveWindow);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      initCraftPresets();
      startIdleObserver();
    });
  } else {
    initCraftPresets();
    startIdleObserver();
  }
})();
