/* =========================================================================
   Aether Spire - High-Craft Painterly Fantasy World Map Engine (1400 x 780)
   Generates TWO distinct, ultra-detailed illustrated RPG Continent Atlases:
   1) NS.WORLD_MAP_URLS.lower -> 星穹下界 (第 1~5 封印：灰燼／迷森／古堡／神殿／冰海主塔)
   2) NS.WORLD_MAP_URLS.upper -> 神域上界 (第 6~10 封印：機械神都／冥淵／烈日／幻夢／聖塔之巔)
   Also preserves optional drop-in override paths (lowerOverride / upperOverride).
   ========================================================================= */
window.AetherSpire = window.AetherSpire || {};

(function (NS) {
  function makeRng(seed) {
    let s = seed >>> 0;
    return () => {
      s = (Math.imul(1664525, s) + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  // Sculpted organic island landmass with bathymetry shoreline glow & beveled elevation
  function drawContinent(ctx, cx, cy, rx, ry, rng, opts) {
    const pts = [];
    const steps = 32;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const wobble = 0.8 + 0.32 * Math.sin(a * 3 + opts.phase) + 0.14 * Math.cos(a * 5 - opts.phase) + (rng() - 0.5) * 0.12;
      pts.push([cx + Math.cos(a) * rx * wobble, cy + Math.sin(a) * ry * wobble]);
    }

    const tracePath = (scale = 1, offY = 0) => {
      ctx.beginPath();
      for (let i = 0; i < pts.length; i++) {
        const cur = pts[i];
        const next = pts[(i + 1) % pts.length];
        const x1 = cx + (cur[0] - cx) * scale;
        const y1 = cy + (cur[1] - cy) * scale + offY;
        const x2 = cx + (next[0] - cx) * scale;
        const y2 = cy + (next[1] - cy) * scale + offY;
        const mx = (x1 + x2) * 0.5;
        const my = (y1 + y2) * 0.5;
        if (i === 0) ctx.moveTo(mx, my);
        else ctx.quadraticCurveTo(x1, y1, mx, my);
      }
      ctx.closePath();
    };

    // 1. Bathymetry coastal ripples (2 translucent ocean contour rings)
    ctx.save();
    tracePath(1.16, 4);
    ctx.strokeStyle = opts.coastGlow;
    ctx.globalAlpha = 0.22;
    ctx.lineWidth = 4;
    ctx.stroke();

    tracePath(1.08, 2);
    ctx.strokeStyle = opts.coastGlow;
    ctx.globalAlpha = 0.42;
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // 2. Deep drop-cliff shadow beneath continent
    tracePath(1.02, 12);
    ctx.fillStyle = 'rgba(2, 4, 14, 0.72)';
    ctx.globalAlpha = 1;
    ctx.fill();

    // 3. Textured painterly terrain fill
    tracePath(1.0, 0);
    const g = ctx.createRadialGradient(cx - rx * 0.2, cy - ry * 0.22, rx * 0.1, cx, cy, Math.max(rx, ry) * 1.15);
    g.addColorStop(0, opts.landHi);
    g.addColorStop(0.55, opts.landMid);
    g.addColorStop(1, opts.landDark);
    ctx.fillStyle = g;
    ctx.fill();

    // Gilded shoreline bevel highlight
    ctx.strokeStyle = opts.rim || 'rgba(254, 240, 138, 0.45)';
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.restore();
  }

  function drawMountainRange(ctx, cx, cy, count, spreadX, maxH, colLit, colDark, lavaGlow = null) {
    ctx.save();
    for (let i = 0; i < count; i++) {
      const t = count === 1 ? 0 : (i / (count - 1)) - 0.5;
      const mx = cx + t * spreadX;
      const mh = maxH * (1 - Math.abs(t) * 0.45);
      const mw = mh * 0.92;
      const my = cy + Math.abs(t) * 18;

      // Lit left face
      ctx.fillStyle = colLit;
      ctx.beginPath();
      ctx.moveTo(mx, my - mh);
      ctx.lineTo(mx - mw * 0.65, my);
      ctx.lineTo(mx + mw * 0.08, my);
      ctx.closePath();
      ctx.fill();

      // Shadowed right face
      ctx.fillStyle = colDark;
      ctx.beginPath();
      ctx.moveTo(mx, my - mh);
      ctx.lineTo(mx + mw * 0.08, my);
      ctx.lineTo(mx + mw * 0.7, my);
      ctx.closePath();
      ctx.fill();

      if (lavaGlow && i % 2 === 0) {
        ctx.strokeStyle = lavaGlow;
        ctx.lineWidth = 2;
        ctx.shadowColor = lavaGlow;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.moveTo(mx, my - mh * 0.85);
        ctx.lineTo(mx - 4, my - mh * 0.35);
        ctx.lineTo(mx + 6, my - 4);
        ctx.stroke();
        ctx.shadowBlur = 0;
      }
    }
    ctx.restore();
  }

  function drawGothicSpire(ctx, cx, cy, h, w, colMain, colGold, glowCol) {
    ctx.save();
    ctx.shadowColor = glowCol;
    ctx.shadowBlur = 24;
    // Tall crystalline central spire tower
    const g = ctx.createLinearGradient(cx, cy - h, cx, cy + 20);
    g.addColorStop(0, '#fffbeb');
    g.addColorStop(0.28, colGold);
    g.addColorStop(0.7, colMain);
    g.addColorStop(1, '#0c1026');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(cx, cy - h);
    ctx.lineTo(cx + w * 0.22, cy - h * 0.62);
    ctx.lineTo(cx + w * 0.44, cy - h * 0.25);
    ctx.lineTo(cx + w * 0.64, cy + 16);
    ctx.lineTo(cx - w * 0.64, cy + 16);
    ctx.lineTo(cx - w * 0.44, cy - h * 0.25);
    ctx.lineTo(cx - w * 0.22, cy - h * 0.62);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Flanking Gothic buttress pinnacles
    for (const d of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + d * w * 0.48, cy - h * 0.56);
      ctx.lineTo(cx + d * w * 0.68, cy + 12);
      ctx.lineTo(cx + d * w * 0.28, cy + 12);
      ctx.closePath();
      ctx.fillStyle = colMain;
      ctx.fill();
      ctx.stroke();
    }

    // Glowing stained-glass rose window core
    ctx.fillStyle = '#fffbeb';
    ctx.beginPath();
    ctx.arc(cx, cy - h * 0.36, w * 0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawAntiqueCompassRose(ctx, cx, cy, r) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.globalAlpha = 0.72;
    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, r * 0.82, 0, Math.PI * 2); ctx.stroke();

    // 8 minor diagonal points
    for (let i = 0; i < 8; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 4);
      const len = i % 2 === 0 ? r * 1.15 : r * 0.72;
      ctx.fillStyle = i % 2 === 0 ? '#fde047' : '#b45309';
      ctx.beginPath();
      ctx.moveTo(0, -len); ctx.lineTo(len * 0.16, 0); ctx.lineTo(0, 0);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = i % 2 === 0 ? '#78350f' : '#fef08a';
      ctx.beginPath();
      ctx.moveTo(0, -len); ctx.lineTo(-len * 0.16, 0); ctx.lineTo(0, 0);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fffbeb'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.restore();
  }

  function drawCartographyOverlay(ctx, W, H, accentCol, rng) {
    // 1. Antique rhumb lines & subtle latitude/longitude arcs
    ctx.save();
    ctx.strokeStyle = accentCol;
    ctx.globalAlpha = 0.13;
    ctx.lineWidth = 1;
    const cx = W * 0.5, cy = H * 0.47;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * W * 0.75, cy + Math.sin(a) * W * 0.75);
      ctx.stroke();
    }
    [130, 260, 410, 560].forEach((rad) => {
      ctx.beginPath();
      ctx.ellipse(cx, cy, rad * 1.18, rad * 0.72, 0, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.restore();

    // 2. Drifting starlight motes & cloud wisps
    for (let i = 0; i < 65; i++) {
      const x = rng() * W;
      const y = rng() * H;
      const r = 1 + rng() * 2.4;
      ctx.save();
      ctx.globalAlpha = 0.2 + rng() * 0.55;
      ctx.fillStyle = rng() > 0.5 ? '#fef9c3' : accentCol;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // 3. Ornate Gilded Cartography Corner Frame & Vignette
    const vig = ctx.createRadialGradient(W * 0.5, H * 0.5, W * 0.28, W * 0.5, H * 0.5, W * 0.66);
    vig.addColorStop(0, 'transparent');
    vig.addColorStop(1, 'rgba(3, 4, 14, 0.72)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.55)';
    ctx.lineWidth = 2.4;
    ctx.strokeRect(12, 12, W - 24, H - 24);
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.28)';
    ctx.lineWidth = 1;
    ctx.strokeRect(20, 20, W - 40, H - 40);

    // Filigree corner diamonds
    [[20, 20], [W - 20, 20], [20, H - 20], [W - 20, H - 20]].forEach(([x, y]) => {
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(x, y - 7); ctx.lineTo(x + 7, y); ctx.lineTo(x, y + 7); ctx.lineTo(x - 7, y);
      ctx.closePath(); ctx.fill();
    });
    ctx.restore();
  }

  /* =========================================================================
     REALM 1: 星穹下界・第 1~5 封印奇幻大陸地圖 (1400 x 780)
     ========================================================================= */
  function paintLowerRealmMap() {
    const W = 1400, H = 780;
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    const rng = makeRng(202601);

    // Rich deep cartographic sapphire-obsidian ocean
    const sea = ctx.createRadialGradient(W * 0.5, H * 0.47, 60, W * 0.5, H * 0.5, W * 0.68);
    sea.addColorStop(0, '#0c2a54');
    sea.addColorStop(0.45, '#091b3a');
    sea.addColorStop(0.85, '#071126');
    sea.addColorStop(1, '#040814');
    ctx.fillStyle = sea;
    ctx.fillRect(0, 0, W, H);

    // Subtle ocean wave texture lines
    ctx.save();
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.08)';
    ctx.lineWidth = 1.4;
    for (let y = 30; y < H; y += 26) {
      ctx.beginPath();
      for (let x = 0; x <= W; x += 40) {
        const wy = y + Math.sin(x * 0.015 + y * 0.1) * 5;
        if (x === 0) ctx.moveTo(x, wy); else ctx.lineTo(x, wy);
      }
      ctx.stroke();
    }
    ctx.restore();

    // 1. SW (19%, 70%): 第一封印・灰燼邊境 (Volcanic Ash & Gothic Ruins)
    drawContinent(ctx, W * 0.19, H * 0.70, 215, 138, rng, {
      phase: 0.4, coastGlow: '#c084fc', landHi: '#4c1d59', landMid: '#271333', landDark: '#12081a', rim: '#d8b4fe'
    });
    drawMountainRange(ctx, W * 0.18, H * 0.72, 5, 210, 82, '#581c87', '#1a0b26', '#fb7185');

    // 2. NW (21%, 27%): 第二封印・翠葉迷森 (Emerald Ancient Forest & World Tree)
    drawContinent(ctx, W * 0.21, H * 0.27, 225, 132, rng, {
      phase: 1.5, coastGlow: '#4ade80', landHi: '#15803d', landMid: '#0f4c2c', landDark: '#062618', rim: '#86efac'
    });
    // Giant luminous World Tree canopy & lush forest clusters
    for (let i = 0; i < 16; i++) {
      const tx = W * 0.21 + (rng() - 0.5) * 240;
      const ty = H * 0.27 + (rng() - 0.5) * 115;
      const tr = 16 + rng() * 22;
      const tg = ctx.createRadialGradient(tx - 4, ty - 5, 2, tx, ty, tr);
      tg.addColorStop(0, '#86efac'); tg.addColorStop(0.55, '#16a34a'); tg.addColorStop(1, '#052e16');
      ctx.fillStyle = tg;
      ctx.beginPath(); ctx.arc(tx, ty, tr, 0, Math.PI * 2); ctx.fill();
    }
    // World tree glowing golden trunk center
    ctx.fillStyle = '#fef08a';
    ctx.shadowColor = '#4ade80'; ctx.shadowBlur = 20;
    ctx.beginPath(); ctx.arc(W * 0.21, H * 0.25, 24, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;

    // 3. NE (80%, 28%): 第三封印・赤焰古堡 (Volcanic Obsidian Lava Fortress)
    drawContinent(ctx, W * 0.80, H * 0.28, 225, 134, rng, {
      phase: 2.8, coastGlow: '#fb923c', landHi: '#991b1b', landMid: '#521010', landDark: '#210506', rim: '#fdba74'
    });
    drawMountainRange(ctx, W * 0.80, H * 0.30, 5, 220, 88, '#b91c1c', '#2a0709', '#fde047');
    drawGothicSpire(ctx, W * 0.80, H * 0.26, 94, 62, '#7f1d1d', '#fb923c', '#ef4444');

    // 4. SE (81%, 71%): 第四封印・蒼穹神殿 (Golden Marble Floating Sky Temple)
    drawContinent(ctx, W * 0.81, H * 0.71, 218, 135, rng, {
      phase: 4.1, coastGlow: '#fde047', landHi: '#fef3c7', landMid: '#b48a3e', landDark: '#473618', rim: '#fffbeb'
    });
    // Sunlit cumulus clouds around sky island
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const cx2 = W * 0.81 + Math.cos(a) * 165;
      const cy2 = H * 0.71 + Math.sin(a) * 95;
      ctx.fillStyle = 'rgba(255, 251, 235, 0.34)';
      ctx.beginPath(); ctx.arc(cx2, cy2, 26 + (i % 3) * 10, 0, Math.PI * 2); ctx.fill();
    }
    drawGothicSpire(ctx, W * 0.81, H * 0.69, 88, 66, '#e2e8f0', '#fde047', '#38bdf8');

    // 5. Center (50%, 47%): 主塔・第五封印 深淵冰海與星穹聖塔
    // Glowing sapphire whirlpool abyssal ring
    ctx.save();
    for (let r = 185; r >= 65; r -= 28) {
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.26)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(W * 0.5, H * 0.47, r * 1.25, r * 0.76, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
    drawContinent(ctx, W * 0.5, H * 0.49, 155, 98, rng, {
      phase: 5.2, coastGlow: '#38bdf8', landHi: '#1e40af', landMid: '#172554', landDark: '#081229', rim: '#7dd3fc'
    });
    drawGothicSpire(ctx, W * 0.5, H * 0.48, 168, 92, '#1e3a8a', '#fef08a', '#38bdf8');

    drawAntiqueCompassRose(ctx, W * 0.495, H * 0.84, 48);
    drawCartographyOverlay(ctx, W, H, '#fde047', rng);
    return c.toDataURL('image/jpeg', 0.9);
  }

  /* =========================================================================
     REALM 2: 神域上界・第 6~10 封印星界神國地圖 (1400 x 780)
     ========================================================================= */
  function paintUpperRealmMap() {
    const W = 1400, H = 780;
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    const rng = makeRng(202602);

    // Transcendent Astral Nebula & Celestial Void Sea
    const sky = ctx.createRadialGradient(W * 0.5, H * 0.47, 40, W * 0.5, H * 0.5, W * 0.72);
    sky.addColorStop(0, '#3b0764');
    sky.addColorStop(0.38, '#1e1044');
    sky.addColorStop(0.75, '#0c0824');
    sky.addColorStop(1, '#04030e');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Sweeping Cosmic Milky-Way Nebula Ribbons
    ctx.save();
    const neb = ctx.createLinearGradient(0, H, W, 0);
    neb.addColorStop(0, 'rgba(56, 189, 248, 0.14)');
    neb.addColorStop(0.5, 'rgba(192, 132, 252, 0.24)');
    neb.addColorStop(1, 'rgba(251, 191, 36, 0.18)');
    ctx.fillStyle = neb;
    ctx.beginPath();
    ctx.moveTo(0, H * 0.78);
    ctx.bezierCurveTo(W * 0.35, H * 0.58, W * 0.65, H * 0.42, W, H * 0.14);
    ctx.lineTo(W, H * 0.38);
    ctx.bezierCurveTo(W * 0.65, H * 0.62, W * 0.35, H * 0.78, 0, H);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 6. SW (19%, 70%): 第六封印・雷霆機械神都 (Golden Clockwork Steampunk Citadel)
    drawContinent(ctx, W * 0.19, H * 0.70, 215, 134, rng, {
      phase: 0.9, coastGlow: '#38bdf8', landHi: '#475569', landMid: '#1e293b', landDark: '#0f172a', rim: '#7dd3fc'
    });
    // Giant interlocking golden gears
    ctx.save();
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 4;
    [[W * 0.16, H * 0.69, 44], [W * 0.23, H * 0.72, 32]].forEach(([gx, gy, gr]) => {
      ctx.beginPath(); ctx.arc(gx, gy, gr, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([8, 6]);
      ctx.beginPath(); ctx.arc(gx, gy, gr + 7, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
    });
    ctx.restore();

    // 7. NW (21%, 27%): 第七封印・永夜冥淵死國 (Underworld Eclipse & Styx Rift)
    drawContinent(ctx, W * 0.21, H * 0.27, 222, 132, rng, {
      phase: 2.1, coastGlow: '#a855f7', landHi: '#3b0764', landMid: '#1f0738', landDark: '#0a0214', rim: '#e879f9'
    });
    drawMountainRange(ctx, W * 0.21, H * 0.29, 5, 200, 82, '#6b21a8', '#140424', '#c084fc');

    // 8. NE (80%, 28%): 第八封印・黃金烈日神域 (Radiant Golden Solar Pyramids)
    drawContinent(ctx, W * 0.80, H * 0.28, 224, 134, rng, {
      phase: 3.3, coastGlow: '#f97316', landHi: '#f59e0b', landMid: '#9a3412', landDark: '#431407', rim: '#fef08a'
    });
    drawMountainRange(ctx, W * 0.80, H * 0.30, 3, 175, 96, '#fde047', '#b45309', '#fffbeb');

    // 9. SE (81%, 71%): 第九封印・翠星幻夢仙境 (Aurora Star-Forest Islands)
    drawContinent(ctx, W * 0.81, H * 0.71, 218, 135, rng, {
      phase: 4.8, coastGlow: '#4ade80', landHi: '#059669', landMid: '#064e3b', landDark: '#022c22', rim: '#a7f3d0'
    });
    for (let i = 0; i < 14; i++) {
      const fx = W * 0.81 + (rng() - 0.5) * 210;
      const fy = H * 0.71 + (rng() - 0.5) * 105;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(134, 239, 172, 0.55)' : 'rgba(244, 114, 182, 0.45)';
      ctx.beginPath(); ctx.arc(fx, fy, 14 + rng() * 14, 0, Math.PI * 2); ctx.fill();
    }

    // 10. Center (50%, 47%): 第十封印・創世星穹聖塔之巔 (Black-Gold Cosmic Apex Spire!)
    ctx.save();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const rg = ctx.createLinearGradient(W * 0.5, H * 0.47, W * 0.5 + Math.cos(a) * 240, H * 0.47 + Math.sin(a) * 160);
      rg.addColorStop(0, 'rgba(254, 240, 138, 0.48)');
      rg.addColorStop(1, 'transparent');
      ctx.strokeStyle = rg;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(W * 0.5, H * 0.47);
      ctx.lineTo(W * 0.5 + Math.cos(a) * 240, H * 0.47 + Math.sin(a) * 160);
      ctx.stroke();
    }
    ctx.restore();
    drawContinent(ctx, W * 0.5, H * 0.49, 162, 102, rng, {
      phase: 6.1, coastGlow: '#fde047', landHi: '#581c87', landMid: '#1e1038', landDark: '#090414', rim: '#fef08a'
    });
    drawGothicSpire(ctx, W * 0.5, H * 0.48, 178, 98, '#3b0764', '#fef08a', '#facc15');

    drawAntiqueCompassRose(ctx, W * 0.495, H * 0.84, 48);
    drawCartographyOverlay(ctx, W, H, '#e879f9', rng);
    return c.toDataURL('image/jpeg', 0.9);
  }

  const cgManifest = NS.GEMINI_CG_MANIFEST || {};
  NS.WORLD_MAP_URLS = {
    lower: 'assets/world_map_v2/world_map_lower_v2.jpg?v=20261227_157',
    upper: 'assets/world_map_v2/world_map_upper_v2.jpg?v=20261227_157',
    lowerOverride: 'assets/world_map_v2/world_map_lower_v2.jpg?v=20261227_157',
    upperOverride: 'assets/world_map_v2/world_map_upper_v2.jpg?v=20261227_157'
  };
})(window.AetherSpire);
