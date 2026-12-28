(function (NS) {
  'use strict';

  /**
   * Three.js 3D Tower-of-Saviors Seal Card-Box (卡匣抽卡) Engine
   * Completely replaces Sword-in-the-Stone with a sculpted 3D Card-Box (封印卡匣):
   * 1) ThreeGachaAltar: Interactive 3D Seal Card-Box inside #hub-view-gacha.
   *    Dragging up/down or clicking slides the glowing sealed card right out of the 3D box!
   * 2) ThreeGachaCinematic: Full-screen 3D Card-Box Summoning Theater:
   *    - Act 1: 3D Seal Card-Box hovering in cosmic starlight, seal clasp unlocks & box trembles.
   *    - Act 2: Sealed 3D card(s) slide rapidly UP & OUT of the glowing card-box slot with
   *             3D light burst, crystal shatter, and Black-Gold lightning surge!
   *    - Act 3: 3D double-sided BoxGeometry card(s) fan out in front of camera, 540° flip reveal
   *             with Raycaster click & mouse 3D parallax inspection.
   */

  function createSoftGlowTex() {
    const THREE = window.THREE;
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(64, 64, 2, 64, 64, 62);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.28, 'rgba(255,255,255,0.86)');
    grad.addColorStop(0.6, 'rgba(255,255,255,0.22)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function createBoxFrontEmblemTex() {
    const THREE = window.THREE;
    const c = document.createElement('canvas');
    c.width = 384;
    c.height = 512;
    const g = c.getContext('2d');

    // Deep royal obsidian-indigo metallic card-box face
    const bg = g.createLinearGradient(0, 0, 384, 512);
    bg.addColorStop(0, '#131d42');
    bg.addColorStop(0.5, '#0b1026');
    bg.addColorStop(1, '#181038');
    g.fillStyle = bg;
    g.fillRect(0, 0, 384, 512);

    // Ornate double gold filigree border
    g.strokeStyle = '#facc15';
    g.lineWidth = 10;
    g.strokeRect(14, 14, 356, 484);
    g.strokeStyle = 'rgba(254, 240, 138, 0.55)';
    g.lineWidth = 3;
    g.strokeRect(28, 28, 328, 456);

    // Celestial astrolabe & 8-point star crest on card-box front
    g.save();
    g.translate(192, 246);
    g.strokeStyle = 'rgba(250, 204, 21, 0.85)';
    g.lineWidth = 4;
    g.beginPath();
    g.arc(0, 0, 112, 0, Math.PI * 2);
    g.stroke();

    g.strokeStyle = 'rgba(125, 211, 252, 0.72)';
    g.lineWidth = 2.5;
    g.setLineDash([10, 7]);
    g.beginPath();
    g.arc(0, 0, 88, 0, Math.PI * 2);
    g.stroke();
    g.setLineDash([]);

    // Hexagram inside seal
    g.strokeStyle = 'rgba(254, 240, 138, 0.78)';
    g.lineWidth = 2.5;
    for (let k = 0; k < 2; k++) {
      g.beginPath();
      for (let i = 0; i < 3; i++) {
        const a = (Math.PI * 2 * i) / 3 + (k === 0 ? -Math.PI / 2 : Math.PI / 2);
        const px = Math.cos(a) * 82;
        const py = Math.sin(a) * 82;
        if (i === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      }
      g.closePath();
      g.stroke();
    }

    // Center radiant diamond core
    const rad = g.createRadialGradient(0, 0, 4, 0, 0, 48);
    rad.addColorStop(0, '#ffffff');
    rad.addColorStop(0.35, '#fef08a');
    rad.addColorStop(0.7, '#a855f7');
    rad.addColorStop(1, 'rgba(168, 85, 247, 0)');
    g.fillStyle = rad;
    g.beginPath();
    g.arc(0, 0, 48, 0, Math.PI * 2);
    g.fill();
    g.restore();

    // Top & bottom subtle seal chevrons
    g.fillStyle = '#fde047';
    g.beginPath();
    g.moveTo(192, 52); g.lineTo(222, 82); g.lineTo(192, 96); g.lineTo(162, 82);
    g.closePath();
    g.fill();

    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  /**
   * Builds a sculpted 3D Tower-of-Saviors Card-Box (封印卡匣) with:
   * - Hollow open-top metallic obsidian/gold deck box (front/back/left/right/bottom walls + gold corner trims)
   * - Glowing slit light inside the top opening
   * - Hinged / detachable golden seal clasp across the top
   * - A real 3D double-sided sealed card peeking out of the box slot ready to be pulled upward!
   */
  function build3DCardBoxGroup(backTex, glowTex, boxTex) {
    const THREE = window.THREE;
    const boxRoot = new THREE.Group();

    const frontTex = (boxTex && boxTex.front) ? boxTex.front : createBoxFrontEmblemTex();
    const sideTex = (boxTex && boxTex.side) ? boxTex.side : null;
    const claspTex = (boxTex && boxTex.clasp) ? boxTex.clasp : null;

    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xe7c268,
      emissive: 0x7c5410,
      emissiveIntensity: 0.32,
      metalness: 0.9,
      roughness: 0.2
    });
    const darkMetalMat = sideTex
      ? new THREE.MeshStandardMaterial({
          map: sideTex,
          emissive: 0x101836,
          emissiveIntensity: 0.28,
          metalness: 0.65,
          roughness: 0.28
        })
      : new THREE.MeshStandardMaterial({
          color: 0x0f172a,
          emissive: 0x1e1b4b,
          emissiveIntensity: 0.35,
          metalness: 0.78,
          roughness: 0.28
        });
    const frontFaceMat = new THREE.MeshStandardMaterial({
      map: frontTex,
      emissive: 0x141d42,
      emissiveIntensity: 0.32,
      metalness: 0.45,
      roughness: 0.26
    });

    const W = 2.05;
    const H = 2.55;
    const D = 0.62;
    const t = 0.08;

    // Front, Back, Left, Right, Bottom walls forming an open-top 3D card-box!
    const frontWall = new THREE.Mesh(new THREE.BoxGeometry(W, H, t), frontFaceMat);
    frontWall.position.set(0, -0.35, D * 0.5);
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(W, H, t), frontFaceMat);
    backWall.position.set(0, -0.35, -D * 0.5);
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(t, H, D), darkMetalMat);
    leftWall.position.set(-W * 0.5, -0.35, 0);
    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(t, H, D), darkMetalMat);
    rightWall.position.set(W * 0.5, -0.35, 0);
    const bottomWall = new THREE.Mesh(new THREE.BoxGeometry(W + t, t, D + t), goldMat);
    bottomWall.position.set(0, -0.35 - H * 0.5, 0);

    // Ornate golden rim collar around the top slot opening
    const rimFront = new THREE.Mesh(new THREE.BoxGeometry(W + 0.14, 0.11, 0.12), goldMat);
    rimFront.position.set(0, -0.35 + H * 0.5, D * 0.5);
    const rimBack = new THREE.Mesh(new THREE.BoxGeometry(W + 0.14, 0.11, 0.12), goldMat);
    rimBack.position.set(0, -0.35 + H * 0.5, -D * 0.5);
    const rimLeft = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.11, D + 0.14), goldMat);
    rimLeft.position.set(-W * 0.5, -0.35 + H * 0.5, 0);
    const rimRight = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.11, D + 0.14), goldMat);
    rimRight.position.set(W * 0.5, -0.35 + H * 0.5, 0);

    // Glowing arcane energy core inside the top opening slot
    const slotGlowMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xfef08a,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const slotGlow = new THREE.Sprite(slotGlowMat);
    slotGlow.scale.set(2.8, 1.4, 1);
    slotGlow.position.set(0, 0.96, 0.04);

    // Stacked inner decoy cards resting inside the box
    const innerStackMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, emissive: 0x38bdf8, emissiveIntensity: 0.25, metalness: 0.4, roughness: 0.3 });
    const innerStack = new THREE.Mesh(new THREE.BoxGeometry(W - 0.24, H - 0.22, D - 0.24), innerStackMat);
    innerStack.position.set(0, -0.3, -0.05);

    // Hero Pullable 3D Card peeking out of the box top slot!
    const cardEdgeMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xd97706, emissiveIntensity: 0.55, metalness: 0.9, roughness: 0.15 });
    const cardFaceMat = new THREE.MeshStandardMaterial({
      map: backTex,
      emissive: 0x3b0764,
      emissiveIntensity: 0.22,
      metalness: 0.28,
      roughness: 0.28
    });
    const peekCard = new THREE.Mesh(
      new THREE.BoxGeometry(1.74, 2.42, 0.06),
      [cardEdgeMat, cardEdgeMat, cardEdgeMat, cardEdgeMat, cardFaceMat, cardFaceMat]
    );
    peekCard.position.set(0, 0.42, 0.06); // Peeks out ~0.7 units above the rim!

    // Sculpted Gemini golden-gem seal medallion clasp hovering cleanly on the front face
    let claspGem;
    let claspGemMat;
    if (claspTex) {
      claspGemMat = new THREE.MeshBasicMaterial({
        map: claspTex,
        transparent: true,
        depthWrite: false
      });
      claspGem = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.92), claspGemMat);
      claspGem.position.set(0, -0.35, D * 0.5 + 0.085);
    } else {
      claspGemMat = new THREE.MeshStandardMaterial({
        color: 0x7dd3fc,
        emissive: 0x38bdf8,
        emissiveIntensity: 1.2,
        metalness: 0.2,
        roughness: 0.1
      });
      claspGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), claspGemMat);
      claspGem.position.set(0, -0.35, D * 0.5 + 0.14);
    }

    boxRoot.add(
      frontWall, backWall, leftWall, rightWall, bottomWall,
      rimFront, rimBack, rimLeft, rimRight,
      innerStack, peekCard, slotGlow, claspGem
    );

    boxRoot.userData = { peekCard, slotGlow, slotGlowMat, claspGem, claspGemMat, cardFaceMat, isClaspMedallion: !!claspTex };
    return boxRoot;
  }

  /**
   * Builds the Flagship Dual-Layer 3D Magic Crystal (選項 B — Gemini 精繪紫／金星雲內核＋十字星芒!)
   * Supports smooth live morphing between:
   * - 'violet' (單抽・魔法紫水晶)
   * - 'gold'   (五連抽・聖耀金水晶)
   */
  function build3DMagicCrystalGroup(texs, glowTex) {
    const THREE = window.THREE;
    const root = new THREE.Group();

    const makeBipyramid = (radius, halfH, radialSegs) => {
      const geo = new THREE.OctahedronGeometry(radius, 0);
      // Use crisp octagonal bipyramid proportions by merging upper + lower ConeGeometry
      geo.dispose();
      const g = new THREE.BufferGeometry();
      const verts = [];
      const uvs = [];
      for (let i = 0; i < radialSegs; i++) {
        const a0 = (i / radialSegs) * Math.PI * 2;
        const a1 = ((i + 1) / radialSegs) * Math.PI * 2;
        const x0 = Math.cos(a0) * radius;
        const z0 = Math.sin(a0) * radius;
        const x1 = Math.cos(a1) * radius;
        const z1 = Math.sin(a1) * radius;
        const u0 = i / radialSegs;
        const u1 = (i + 1) / radialSegs;
        // Upper triangular facet
        verts.push(0, halfH, 0, x1, 0, z1, x0, 0, z0);
        uvs.push((u0 + u1) * 0.5, 1, u1, 0.5, u0, 0.5);
        // Lower triangular facet
        verts.push(0, -halfH, 0, x0, 0, z0, x1, 0, z1);
        uvs.push((u0 + u1) * 0.5, 0, u0, 0.5, u1, 0.5);
      }
      g.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      g.computeVertexNormals();
      return g;
    };

    // Inner Glowing Nebula Core (textured with Gemini crystal_core_violet / gold!)
    const coreGeo = makeBipyramid(0.76, 1.38, 8);
    const coreMat = new THREE.MeshBasicMaterial({
      map: texs.violetCore || null,
      color: 0xe9d5ff,
      transparent: true,
      opacity: 0.96
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);

    // Outer Faceted Semi-Transparent Refracting Shell
    const shellGeo = makeBipyramid(1.06, 1.88, 8);
    const shellMat = new THREE.MeshStandardMaterial({
      color: 0xa855f7,
      emissive: 0x6b21a8,
      emissiveIntensity: 0.58,
      metalness: 0.82,
      roughness: 0.14,
      flatShading: true,
      transparent: true,
      opacity: 0.62,
      depthWrite: false
    });
    const shellMesh = new THREE.Mesh(shellGeo, shellMat);

    // Razor-Sharp Facet Edge Rim
    const edgeGeo = new THREE.EdgesGeometry(shellGeo, 12);
    const edgeMat = new THREE.LineBasicMaterial({
      color: 0xf5d0fe,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending
    });
    const edgeLines = new THREE.LineSegments(edgeGeo, edgeMat);

    // Soft Inner Aura Sprite
    const auraMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xc084fc,
      transparent: true,
      opacity: 0.68,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const auraSprite = new THREE.Sprite(auraMat);
    auraSprite.scale.set(3.8, 4.4, 1);

    // Gemini Razor-Sharp 8-Point Cross Lens Flare Sprites (Center, Top Tip, Bottom Tip)
    const flareTex = texs.flare || glowTex;
    const centerFlareMat = new THREE.SpriteMaterial({
      map: flareTex,
      color: 0xf5d0fe,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const centerFlare = new THREE.Sprite(centerFlareMat);
    centerFlare.scale.set(3.4, 3.4, 1);
    centerFlare.position.set(0, 0, 1.15);

    const topFlareMat = new THREE.SpriteMaterial({
      map: flareTex,
      color: 0xffffff,
      transparent: true,
      opacity: 0.86,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const topFlare = new THREE.Sprite(topFlareMat);
    topFlare.scale.set(2.0, 2.0, 1);
    topFlare.position.set(0, 1.88, 0.3);

    const botFlareMat = topFlareMat.clone();
    const botFlare = new THREE.Sprite(botFlareMat);
    botFlare.scale.set(1.8, 1.8, 1);
    botFlare.position.set(0, -1.88, 0.3);

    // Vertical Light Beam connecting Magic Circle platform -> Crystal bottom tip
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xc084fc,
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const beamMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.28, 3.2, 14, 1, true), beamMat);
    beamMesh.position.set(0, -3.1, 0);

    // 10 Orbiting Mini-Crystal Shards
    const shardGeo = makeBipyramid(0.14, 0.28, 6);
    const shardMat = new THREE.MeshStandardMaterial({
      color: 0xd8b4fe,
      emissive: 0x9333ea,
      emissiveIntensity: 0.72,
      metalness: 0.75,
      roughness: 0.18,
      flatShading: true,
      transparent: true,
      opacity: 0.88
    });
    const shards = [];
    for (let i = 0; i < 10; i++) {
      const m = new THREE.Mesh(shardGeo, shardMat);
      const sc = 0.55 + Math.random() * 0.95;
      m.scale.setScalar(sc);
      const angle = (i / 10) * Math.PI * 2;
      const dist = 1.55 + (i % 3) * 0.38;
      const yOff = -0.9 + (i % 5) * 0.46;
      const spd = 0.45 + Math.random() * 0.55;
      const tilt = (Math.random() - 0.5) * 0.55;
      m.userData = { angle, dist, yOff, spd, tilt, baseScale: sc };
      shards.push(m);
      root.add(m);
    }

    // Morph Transition Pulse Ring
    const pulseRingMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const pulseRing = new THREE.Mesh(new THREE.RingGeometry(0.85, 1.08, 48), pulseRingMat);
    pulseRing.rotation.x = 0.25;

    const spinGroup = new THREE.Group();
    spinGroup.add(coreMesh, shellMesh, edgeLines);
    root.add(beamMesh, auraSprite, spinGroup, centerFlare, topFlare, botFlare, pulseRing);

    root.userData = {
      spinGroup, coreMesh, coreMat, shellMesh, shellMat, edgeMat,
      auraMat, centerFlare, centerFlareMat, topFlare, topFlareMat, botFlare, botFlareMat,
      beamMat, shardMat, shards, pulseRing, pulseRingMat, texs
    };
    return root;
  }

  const CRYSTAL_PALETTES = {
    violet: {
      shell: 0x9333ea, emissive: 0x6b21a8, edge: 0xf5d0fe, aura: 0xa855f7,
      flare: 0xe9d5ff, beam: 0xc084fc, shard: 0xd8b4fe, shardEmissive: 0x7e22ce,
      ring0: 0xc084fc, ring1: 0x7dd3fc, dust: 0xe9d5ff, coreTint: 0xf3e8ff
    },
    gold: {
      shell: 0xf59e0b, emissive: 0xb45309, edge: 0xfef9c3, aura: 0xfacc15,
      flare: 0xfef08a, beam: 0xfbbf24, shard: 0xfde047, shardEmissive: 0xd97706,
      ring0: 0xfacc15, ring1: 0xfef08a, dust: 0xfef08a, coreTint: 0xfffbeb
    },
    blackgold: {
      shell: 0xfacc15, emissive: 0x92400e, edge: 0xffffff, aura: 0xfde047,
      flare: 0xffffff, beam: 0xfacc15, shard: 0xfef08a, shardEmissive: 0x7e22ce,
      ring0: 0xfef08a, ring1: 0xc084fc, dust: 0xfef9c3, coreTint: 0xffffff
    }
  };

  /* =====================================================================
     1. INTERACTIVE 3D SEAL CARD-BOX ALTAR INSIDE #hub-view-gacha
     ===================================================================== */
  class ThreeGachaAltar {
    constructor(canvasEl) {
      this.canvas = canvasEl;
      this.enabled = false;
      this.active = false;
      this._rafId = null;
      this.pullProgress = 0; // 0..1 as player drags card out of the box!
      this.mouseX = 0;
      this.mouseY = 0;

      if (!canvasEl || typeof window.THREE === 'undefined') return;
      const THREE = window.THREE;
      const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent || '') || (window.innerWidth || 999) <= 520;
      // CRITICAL iOS SAFARI STABILITY GUARD: Avoid holding idle WebGL contexts on mobile (saves ~150-250MB VRAM!)
      // Mobile uses the crisp 2D Gemini painted crystal altar & rotating CSS gear animations natively.
      if (isMobile) {
        try { canvasEl.style.display = 'none'; } catch (_) {}
        return;
      }

      try {
        this.renderer = new THREE.WebGLRenderer({
          canvas: canvasEl,
          alpha: true,
          antialias: !isMobile,
          powerPreference: isMobile ? 'low-power' : 'high-performance'
        });
      } catch (e) {
        return;
      }
      canvasEl.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        this.enabled = false;
        this.stop();
      }, false);
      this.renderer.setClearColor(0x000000, 0);
      this.renderer.setPixelRatio(isMobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.5));

      this.scene = new THREE.Scene();
      this.camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
      this.camera.position.set(0, 0.85, 7.2);
      this.camera.lookAt(0, 0.1, 0);

      const amb = new THREE.AmbientLight(0xdbeafe, 0.95);
      const key = new THREE.DirectionalLight(0xfffbeb, 1.8);
      key.position.set(4, 7, 6);
      const rim = new THREE.PointLight(0xa855f7, 2.4, 20);
      rim.position.set(-3, 2, 3);
      const goldPt = new THREE.PointLight(0xfacc15, 2.2, 16);
      goldPt.position.set(0, 1.4, 2.5);
      this.scene.add(amb, key, rim, goldPt);

      this.glowTex = createSoftGlowTex();
      this.texLoader = new THREE.TextureLoader();
      this.crystalTex = {
        violetCore: this.texLoader.load('assets/gacha_crystal/crystal_core_violet.jpg?v=20261226_86'),
        goldCore: this.texLoader.load('assets/gacha_crystal/crystal_core_gold.jpg?v=20261226_86'),
        flare: this.texLoader.load('assets/gacha_crystal/crystal_flare_star.webp?v=20261226_86')
      };

      // Mode state ('violet' = Single Pull 1, 'gold' = Multi Pull 5)
      this.crystalMode = 'violet';
      this.targetPalette = CRYSTAL_PALETTES.violet;
      this.morphPulse = 0;

      // Central Dual-Layer 3D Magic Crystal (Option B: hidden when Gemini hero crystal overlay is active!)
      this.crystal = build3DMagicCrystalGroup(this.crystalTex, this.glowTex);
      this.crystal.position.set(0, 0.25, 0);
      this.useHybridSprite = !!(document.getElementById('gacha-hero-crystal-wrap'));
      if (this.useHybridSprite) {
        this.crystal.userData.spinGroup.visible = false;
        this.crystal.userData.beamMat.opacity = 0.0;
        this.crystal.userData.centerFlareMat.opacity = 0.0;
        this.crystal.userData.topFlareMat.opacity = 0.0;
        this.crystal.userData.botFlareMat.opacity = 0.0;
      }
      this.scene.add(this.crystal);

      // Tilted 3D Celestial Orbit Rings framing the Crystal
      const r1 = new THREE.Mesh(
        new THREE.TorusGeometry(2.15, 0.015, 12, 84),
        new THREE.MeshBasicMaterial({ color: 0xc084fc, transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending })
      );
      r1.rotation.set(Math.PI * 0.44, 0.24, 0);
      r1.position.y = 0.25;

      const r2 = new THREE.Mesh(
        new THREE.TorusGeometry(2.58, 0.012, 12, 84),
        new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.56, blending: THREE.AdditiveBlending })
      );
      r2.rotation.set(-Math.PI * 0.36, -0.28, 0);
      r2.position.y = 0.25;

      this.rings = [r1, r2];
      this.scene.add(r1, r2);

      // Rising Starlight Particles (110)
      const pCount = 110;
      const pPos = new Float32Array(pCount * 3);
      for (let i = 0; i < pCount; i++) {
        const a = Math.random() * Math.PI * 2;
        const r = 0.5 + Math.random() * 2.8;
        pPos[i * 3] = Math.cos(a) * r;
        pPos[i * 3 + 1] = -2.4 + Math.random() * 5.2;
        pPos[i * 3 + 2] = Math.sin(a) * r;
      }
      const pGeo = new THREE.BufferGeometry();
      pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
      this.dustGeo = pGeo;
      this.dust = new THREE.Points(
        pGeo,
        new THREE.PointsMaterial({
          map: this.glowTex,
          color: 0xfef08a,
          size: 0.21,
          transparent: true,
          opacity: 0.85,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      );
      this.scene.add(this.dust);

      this.enabled = true;
    }

    setMode(mode) {
      const next = mode === 'gold' ? 'gold' : 'violet';
      if (this.crystalMode === next && this.morphPulse <= 0.01) return;
      this.crystalMode = next;
      this.targetPalette = CRYSTAL_PALETTES[next];
      this.morphPulse = 1.0; // Triggers crisp 0.45s burst ring & flash transition!
      if (this.crystal && this.crystal.userData && this.crystal.userData.coreMat) {
        this.crystal.userData.coreMat.map = next === 'gold' ? this.crystalTex.goldCore : this.crystalTex.violetCore;
        this.crystal.userData.coreMat.needsUpdate = true;
      }
    }

    setPullProgress(ratio) {
      this.pullProgress = Math.max(0, Math.min(1, ratio || 0));
    }

    setPointer(nx, ny) {
      this.mouseX = nx;
      this.mouseY = ny;
    }

    resize() {
      if (!this.enabled || !this.canvas) return;
      const rect = this.canvas.parentElement ? this.canvas.parentElement.getBoundingClientRect() : null;
      const w = Math.max(200, Math.floor((rect && rect.width) || 340));
      const h = Math.max(200, Math.floor((rect && rect.height) || 300));
      this.renderer.setSize(w, h, false);
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
    }

    start() {
      if (!this.enabled || this.active) return;
      this.active = true;
      this.resize();
      const tick = (now) => {
        if (!this.active) return;
        const sec = now * 0.001;
        const boost = 1 + this.pullProgress * 3.6 + this.morphPulse * 2.4;
        const lerpF = 0.1;
        const pal = this.targetPalette || CRYSTAL_PALETTES.violet;

        if (this.morphPulse > 0) this.morphPulse = Math.max(0, this.morphPulse - 0.032);

        this.rings[0].rotation.z = sec * 0.58 * boost;
        this.rings[1].rotation.z = -sec * 0.44 * boost;
        this.rings[0].material.color.lerp(new THREE.Color(pal.ring0), lerpF);
        this.rings[1].material.color.lerp(new THREE.Color(pal.ring1), lerpF);
        this.dust.material.color.lerp(new THREE.Color(pal.dust), lerpF);

        if (this.crystal) {
          const u = this.crystal.userData;
          // Smooth color morph (Violet <-> Gold)
          u.shellMat.color.lerp(new THREE.Color(pal.shell), lerpF);
          u.shellMat.emissive.lerp(new THREE.Color(pal.emissive), lerpF);
          u.edgeMat.color.lerp(new THREE.Color(pal.edge), lerpF);
          u.auraMat.color.lerp(new THREE.Color(pal.aura), lerpF);
          u.centerFlareMat.color.lerp(new THREE.Color(pal.flare), lerpF);
          u.beamMat.color.lerp(new THREE.Color(pal.beam), lerpF);
          u.shardMat.color.lerp(new THREE.Color(pal.shard), lerpF);
          u.shardMat.emissive.lerp(new THREE.Color(pal.shardEmissive), lerpF);
          u.coreMat.color.lerp(new THREE.Color(pal.coreTint), lerpF);

          // Levitating breathing + graceful 3D rotation + pointer tilt
          this.crystal.position.y = 0.28 + Math.sin(sec * 1.9) * 0.12;
          this.crystal.rotation.x = 0.04 + this.mouseY * 0.16;
          this.crystal.rotation.z = -this.mouseX * 0.1;
          u.spinGroup.rotation.y += 0.013 * boost;
          u.coreMesh.rotation.y -= 0.021 * boost;

          // Star flare breathing & morph burst flash
          const flScale = 3.2 + Math.sin(sec * 3.1) * 0.25 + this.morphPulse * 2.2 + this.pullProgress * 1.2;
          u.centerFlare.scale.set(flScale, flScale, 1);
          const tipS = 1.85 + Math.sin(sec * 2.7 + 1) * 0.18 + this.morphPulse * 0.85;
          u.topFlare.scale.set(tipS, tipS, 1);
          u.botFlare.scale.set(tipS * 0.92, tipS * 0.92, 1);

          // Morph transition expanding pulse ring
          if (this.morphPulse > 0.01) {
            const mp = 1 - this.morphPulse;
            u.pulseRing.scale.setScalar(1 + mp * 3.6);
            u.pulseRingMat.color.setHex(pal.flare);
            u.pulseRingMat.opacity = this.morphPulse * 0.85;
          } else {
            u.pulseRingMat.opacity = 0;
          }

          // Orbiting mini-crystal shards
          for (const m of u.shards) {
            const d = m.userData;
            const a = d.angle + sec * d.spd * (1 + this.morphPulse * 1.8);
            const r = d.dist + this.morphPulse * 0.35;
            m.position.set(Math.cos(a) * r, d.yOff + Math.sin(sec * 2.1 + d.angle) * 0.16, Math.sin(a) * r);
            m.rotation.y += 0.025;
            m.rotation.z = d.tilt;
          }
        }

        // Rising cosmic sparks
        const arr = this.dustGeo.attributes.position.array;
        for (let i = 0; i < arr.length; i += 3) {
          arr[i + 1] += 0.018 * boost;
          if (arr[i + 1] > 2.8) arr[i + 1] = -2.4;
        }
        this.dustGeo.attributes.position.needsUpdate = true;

        this.camera.lookAt(0, 0.15, 0);
        this.renderer.render(this.scene, this.camera);
        this._rafId = requestAnimationFrame(tick);
      };
      this._rafId = requestAnimationFrame(tick);
    }

    stop() {
      this.active = false;
      if (this._rafId) {
        cancelAnimationFrame(this._rafId);
        this._rafId = null;
      }
    }
  }

  /* =====================================================================
     2. FULL-SCREEN THREE.JS 3D CARD-BOX EXTRACTION & 540° CARD-FLIP THEATER
     ===================================================================== */
  class ThreeGachaCinematic {
    constructor(canvasEl) {
      this.canvas = canvasEl;
      this.enabled = false;
      this.active = false;
      this._rafId = null;
      this.cards3D = [];
      this.extractedFlyers = [];
      this.bursts = [];
      this.bolts = [];
      this.phase = 'idle'; // 'charge' | 'draw' | 'cards'
      this.phaseTime = 0;
      this.bestTier = 'standard';
      this.mouseNdc = { x: 0, y: 0 };
      this.onCardClick = null;

      if (!canvasEl || typeof window.THREE === 'undefined') return;
      const THREE = window.THREE;
      const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent || '') || (window.innerWidth || 999) <= 520;
      // CRITICAL iOS SAFARI STABILITY GUARD: Avoid holding idle WebGL contexts on mobile (saves ~150-250MB VRAM!)
      // Mobile uses the crisp 2D Gemini painted crystal altar & rotating CSS gear animations natively.
      if (isMobile) {
        try { canvasEl.style.display = 'none'; } catch (_) {}
        return;
      }

      try {
        this.renderer = new THREE.WebGLRenderer({
          canvas: canvasEl,
          alpha: true,
          antialias: !isMobile,
          powerPreference: isMobile ? 'low-power' : 'high-performance'
        });
      } catch (e) {
        return;
      }
      canvasEl.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        this.enabled = false;
        this.stop();
      }, false);
      this.renderer.setClearColor(0x03050f, 0.95);
      this.renderer.setPixelRatio(isMobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.5));

      this.scene = new THREE.Scene();
      this.camera = new THREE.PerspectiveCamera(44, window.innerWidth / Math.max(1, window.innerHeight), 0.1, 120);
      this.camera.position.set(0, 0.4, 11);

      const amb = new THREE.AmbientLight(0xdbeafe, 0.85);
      const key = new THREE.DirectionalLight(0xfffbeb, 0.95);
      key.position.set(4, 8, 9);
      const backRim = new THREE.PointLight(0xc084fc, 1.0, 26);
      backRim.position.set(0, 2.5, -4);
      this.scene.add(amb, key, backRim);

      this.glowTex = createSoftGlowTex();
      this.texLoader = new THREE.TextureLoader();
      this.raycaster = new THREE.Raycaster();
      this.root = new THREE.Group();
      this.scene.add(this.root);

      this.backTextures = {
        blackgold: this.texLoader.load('assets/gacha_back_blackgold.jpg'),
        ssr: this.texLoader.load('assets/gacha_back_ssr.jpg'),
        standard: this.texLoader.load('assets/gacha_back_standard.jpg')
      };

      canvasEl.addEventListener('pointermove', (e) => {
        if (!this.active) return;
        const rect = canvasEl.getBoundingClientRect();
        this.mouseNdc.x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
        this.mouseNdc.y = -((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
      });
      canvasEl.addEventListener('pointerdown', (e) => {
        if (!this.active || this.phase !== 'cards' || !this.cards3D.length) return;
        const rect = canvasEl.getBoundingClientRect();
        const ndc = new THREE.Vector2(
          ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1,
          -((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1
        );
        this.raycaster.setFromCamera(ndc, this.camera);
        const meshes = this.cards3D.map((c) => c.mesh);
        const hits = this.raycaster.intersectObjects(meshes, false);
        if (hits.length > 0 && typeof this.onCardClick === 'function') {
          const hitIdx = hits[0].object.userData.cardIndex;
          if (typeof hitIdx === 'number') this.onCardClick(hitIdx);
        }
      });

      window.addEventListener('resize', () => {
        if (this.active) this.resize();
      });

      this.enabled = true;
    }

    resize() {
      if (!this.enabled) return;
      const w = window.innerWidth || 1280;
      const h = Math.max(1, window.innerHeight || 800);
      this.renderer.setSize(w, h, false);
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
    }

    _tierColor(tier) {
      if (tier === 'blackgold') return 0xfef08a;
      if (tier === 'ssr') return 0xfacc15;
      return 0x38bdf8;
    }

    _clearRoot() {
      while (this.root.children.length > 0) {
        this.root.remove(this.root.children[0]);
      }
      this.cards3D = [];
      this.extractedFlyers = [];
      this.bursts = [];
      this.bolts = [];
      this.cardBoxObj = null;
      this.pillarMesh = null;
      this.sealRings = [];
      this.bgIcosa = null;
    }

    _createFrontCardTexture(card, tierMeta, isNew) {
      const THREE = window.THREE;
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 720;
      const g = c.getContext('2d');

      const borderCol = tierMeta.key === 'blackgold' ? '#fef08a' : tierMeta.key === 'ssr' ? '#facc15' : '#7dd3fc';
      const bgGrad = g.createLinearGradient(0, 0, 0, 720);
      bgGrad.addColorStop(0, tierMeta.key === 'blackgold' ? '#1e1038' : '#0f172a');
      bgGrad.addColorStop(1, '#04060f');
      g.fillStyle = bgGrad;
      g.fillRect(0, 0, 512, 720);

      const drawOverlay = () => {
        const footGrad = g.createLinearGradient(0, 500, 0, 720);
        footGrad.addColorStop(0, 'rgba(4,6,18,0)');
        footGrad.addColorStop(0.35, 'rgba(6,8,22,0.88)');
        footGrad.addColorStop(1, 'rgba(4,6,16,0.98)');
        g.fillStyle = footGrad;
        g.fillRect(0, 500, 512, 220);

        g.strokeStyle = borderCol;
        g.lineWidth = 14;
        g.strokeRect(7, 7, 498, 706);

        g.fillStyle = '#fde047';
        g.font = 'bold 28px serif';
        g.textAlign = 'center';
        g.fillText('★'.repeat(Math.min(7, tierMeta.stars || 5)), 256, 588);

        g.fillStyle = '#ffffff';
        g.font = '900 38px "Noto Serif TC", sans-serif';
        g.fillText(card.shortName || card.name || '', 256, 642);

        g.fillStyle = borderCol;
        g.font = '700 22px "Noto Sans TC", sans-serif';
        g.fillText(`${card.cardNo || ''} ・ ${card.rarity || tierMeta.label}`, 256, 682);

        if (isNew) {
          g.fillStyle = '#ef4444';
          g.fillRect(24, 24, 118, 44);
          g.strokeStyle = '#fef08a';
          g.lineWidth = 3;
          g.strokeRect(24, 24, 118, 44);
          g.fillStyle = '#ffffff';
          g.font = '900 24px sans-serif';
          g.fillText('NEW!', 83, 55);
        }
      };

      drawOverlay();
      const tex = new THREE.CanvasTexture(c);
      tex.needsUpdate = true;

      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        const iw = img.naturalWidth || 512;
        const ih = img.naturalHeight || 512;
        const scale = Math.max(512 / iw, 590 / ih);
        const dw = iw * scale;
        const dh = ih * scale;
        g.drawImage(img, (512 - dw) * 0.5, Math.min(0, (590 - dh) * 0.22), dw, dh);
        drawOverlay();
        tex.needsUpdate = true;
      };
      img.src = card.portrait;
      return tex;
    }

    startSummon(bestTier = 'standard') {
      if (!this.enabled) return;
      const THREE = window.THREE;
      this.stop();
      this._clearRoot();
      this.active = true;
      this.bestTier = bestTier;
      this.phase = 'charge';
      this.phaseTime = 0;
      this.resize();
      this.camera.position.set(0, 0.9, 10.2);
      this.camera.lookAt(0, 0, 0);

      const mainCol = this._tierColor(bestTier);
      const secCol = bestTier === 'blackgold' ? 0xc084fc : bestTier === 'ssr' ? 0xfb923c : 0x7dd3fc;

      // 3-tier tilted celestial seal rings behind the 3D Card-Box
      const ringDefs = [
        { r: 2.5, col: mainCol, tx: Math.PI * 0.44, ty: 0.16, spd: 1.45 },
        { r: 3.4, col: secCol, tx: -Math.PI * 0.38, ty: 0.34, spd: -1.1 },
        { r: 4.3, col: mainCol, tx: Math.PI * 0.34, ty: -0.34, spd: 0.8 }
      ];
      for (const rd of ringDefs) {
        const m = new THREE.Mesh(
          new THREE.TorusGeometry(rd.r, 0.018, 14, 96),
          new THREE.MeshBasicMaterial({ color: rd.col, transparent: true, opacity: 0.82, blending: THREE.AdditiveBlending })
        );
        m.rotation.set(rd.tx, rd.ty, 0);
        m.userData.spd = rd.spd;
        this.root.add(m);
        this.sealRings.push(m);
      }

      if (bestTier === 'blackgold') {
        this.bgIcosa = new THREE.Mesh(
          new THREE.IcosahedronGeometry(3.3, 0),
          new THREE.MeshBasicMaterial({ color: 0xfef08a, wireframe: true, transparent: true, opacity: 0.38, blending: THREE.AdditiveBlending })
        );
        this.root.add(this.bgIcosa);
      }

      // Dual-Layer 3D Magic Crystal (Option B: Gemini nebula core + flares!)
      if (!this.crystalTex) {
        this.crystalTex = {
          violetCore: this.texLoader.load('assets/gacha_crystal/crystal_core_violet.jpg?v=20261226_86'),
          goldCore: this.texLoader.load('assets/gacha_crystal/crystal_core_gold.jpg?v=20261226_86'),
          flare: this.texLoader.load('assets/gacha_crystal/crystal_flare_star.webp?v=20261226_86')
        };
      }
      this.cardBoxObj = build3DMagicCrystalGroup(this.crystalTex, this.glowTex);
      const palKey = (bestTier === 'blackgold' || bestTier === 'ssr') ? 'gold' : 'violet';
      const cPal = CRYSTAL_PALETTES[bestTier === 'blackgold' ? 'blackgold' : palKey];
      const cu = this.cardBoxObj.userData;
      cu.coreMat.map = palKey === 'gold' ? this.crystalTex.goldCore : this.crystalTex.violetCore;
      cu.coreMat.needsUpdate = true;
      cu.shellMat.color.setHex(cPal.shell);
      cu.shellMat.emissive.setHex(cPal.emissive);
      cu.edgeMat.color.setHex(cPal.edge);
      cu.auraMat.color.setHex(cPal.aura);
      cu.centerFlareMat.color.setHex(cPal.flare);
      cu.beamMat.color.setHex(cPal.beam);
      cu.shardMat.color.setHex(cPal.shard);
      cu.shardMat.emissive.setHex(cPal.shardEmissive);
      this.cardBoxObj.scale.setScalar(1.32);
      this.cardBoxObj.position.set(0, 0.15, 0);
      this.root.add(this.cardBoxObj);

      // Skyward Energy Light Pillar erupting from the Card-Box slot
      this.pillarMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.65, 22, 24, 1, true),
        new THREE.MeshBasicMaterial({
          color: mainCol,
          transparent: true,
          opacity: 0.0,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      );
      this.pillarMesh.position.y = 4.2;
      this.root.add(this.pillarMesh);

      // Cosmic Starlight Vortex
      const sc = 180;
      const sp = new Float32Array(sc * 3);
      for (let i = 0; i < sc; i++) {
        const a = Math.random() * Math.PI * 2;
        const r = 1.4 + Math.random() * 6.5;
        sp[i * 3] = Math.cos(a) * r;
        sp[i * 3 + 1] = -6 + Math.random() * 12;
        sp[i * 3 + 2] = Math.sin(a) * r - 2;
      }
      const sGeo = new THREE.BufferGeometry();
      sGeo.setAttribute('position', new THREE.BufferAttribute(sp, 3));
      this.starGeo = sGeo;
      this.starField = new THREE.Points(
        sGeo,
        new THREE.PointsMaterial({
          map: this.glowTex,
          color: mainCol,
          size: 0.26,
          transparent: true,
          opacity: 0.88,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      );
      this.root.add(this.starField);

      this._lastTime = performance.now();
      this._rafId = requestAnimationFrame((now) => this._loop(now));
    }

    /** Act 2: Extract glowing sealed card(s) straight UP & OUT of the 3D Card-Box! */
    triggerSwordDraw() {
      if (!this.active) return;
      this.phase = 'draw';
      this.phaseTime = 0;
      this.spawnBurst3D(0, 0.85, 0.2, this.bestTier, 48);
      if (this.bestTier === 'blackgold' || this.bestTier === 'ssr') {
        this._spawnLightning3D(this.bestTier === 'blackgold' ? 12 : 6);
      }
    }

    _spawnLightning3D(count) {
      const THREE = window.THREE;
      for (let i = 0; i < count; i++) {
        const pts = [];
        let x = (Math.random() - 0.5) * 4;
        let y = 7;
        let z = (Math.random() - 0.5) * 3;
        pts.push(new THREE.Vector3(x, y, z));
        for (let s = 0; s < 8; s++) {
          x += (Math.random() - 0.5) * 1.4;
          y -= 1.65;
          z += (Math.random() - 0.5) * 1.2;
          pts.push(new THREE.Vector3(x, y, z));
        }
        const geo = new THREE.BufferGeometry().setFromPoints(pts);
        const mat = new THREE.LineBasicMaterial({
          color: i % 2 === 0 ? 0xfef08a : 0xc084fc,
          transparent: true,
          opacity: 1,
          blending: THREE.AdditiveBlending
        });
        const line = new THREE.Line(geo, mat);
        this.root.add(line);
        this.bolts.push({ line, geo, mat, life: 0.45 + Math.random() * 0.25, elapsed: 0 });
      }
    }

    spawnBurst3D(x, y, z, tier = 'standard', count = 36) {
      const THREE = window.THREE;
      const col = this._tierColor(tier);
      const octGeo = new THREE.OctahedronGeometry(0.1, 0);
      const grp = new THREE.Group();
      grp.position.set(x, y, z);
      const shards = [];
      for (let i = 0; i < count; i++) {
        const mat = new THREE.MeshBasicMaterial({
          color: i % 3 === 0 ? 0xffffff : i % 3 === 1 ? col : (tier === 'blackgold' ? 0xc084fc : 0xfacc15),
          transparent: true,
          opacity: 1,
          blending: THREE.AdditiveBlending
        });
        const m = new THREE.Mesh(octGeo, mat);
        const a = Math.random() * Math.PI * 2;
        const elev = (Math.random() - 0.5) * Math.PI;
        const spd = 2.8 + Math.random() * 5.2;
        grp.add(m);
        shards.push({
          m, mat,
          vx: Math.cos(a) * Math.cos(elev) * spd,
          vy: Math.sin(elev) * spd,
          vz: Math.sin(a) * Math.cos(elev) * spd
        });
      }
      const ringMat = new THREE.MeshBasicMaterial({
        color: col,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending
      });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.025, 12, 64), ringMat);
      grp.add(ring);
      this.root.add(grp);
      this.bursts.push({ grp, octGeo, shards, ring, ringMat, elapsed: 0, duration: 0.95 });
    }

    dealCards3D(pulls, onCardClick) {
      if (!this.active) return;
      const THREE = window.THREE;
      this.phase = 'cards';
      this.phaseTime = 0;
      this.onCardClick = onCardClick;

      if (this.cardBoxObj) this.cardBoxObj.visible = false;
      if (this.pillarMesh) {
        this.pillarMesh.visible = false;
        this.pillarMesh.material.opacity = 0;
      }
      this.spawnBurst3D(0, 0, 0, this.bestTier, 54);

      const total = pulls.length;
      const isSingle = total === 1;
      const cardW = isSingle ? 2.68 : 1.66;
      const cardH = isSingle ? 3.76 : 2.32;
      const cardGeo = new THREE.BoxGeometry(cardW, cardH, 0.09);

      // Exact portrait 3-row formation (2 + 2 + 1) matching mobile vertical play!
      const portrait5Slots = [
        { tx: -0.98, ty:  2.42, tz: 0.08, rotY:  0.04 }, // Row 1 Left
        { tx:  0.98, ty:  2.42, tz: 0.08, rotY: -0.04 }, // Row 1 Right
        { tx: -0.98, ty: -0.06, tz: 0.04, rotY:  0.04 }, // Row 2 Left
        { tx:  0.98, ty: -0.06, tz: 0.04, rotY: -0.04 }, // Row 2 Right
        { tx:  0.00, ty: -2.54, tz: 0.14, rotY:  0.00 }  // Row 3 Center Hero
      ];

      pulls.forEach(({ card, tier, isNew }, idx) => {
        const tierMeta = NS.getCardRarityTier(card, false);
        const backTex = this.backTextures[tierMeta.key] || this.backTextures.standard;
        const frontTex = this._createFrontCardTexture(card, tierMeta, isNew);

        const edgeCol = tierMeta.key === 'blackgold' ? 0xfef08a : tierMeta.key === 'ssr' ? 0xfacc15 : 0x6ee7b7;
        const sideMat = new THREE.MeshBasicMaterial({ color: edgeCol });
        // Use unlit MeshBasicMaterial so card illustrations render at true 1:1 colors with ZERO glare/overexposure!
        const backMat = new THREE.MeshBasicMaterial({ map: backTex });
        const frontMat = new THREE.MeshBasicMaterial({ map: frontTex });

        const mesh = new THREE.Mesh(cardGeo, [sideMat, sideMat, sideMat, sideMat, backMat, frontMat]);
        mesh.userData.cardIndex = idx;

        let tx = 0, ty = -0.05, tz = 0.6, baseRotY = 0;
        if (!isSingle) {
          if (total === 5) {
            const sl = portrait5Slots[idx];
            tx = sl.tx;
            ty = sl.ty;
            tz = sl.tz;
            baseRotY = sl.rotY;
          } else {
            const col = idx % 2;
            const row = Math.floor(idx / 2);
            const rows = Math.ceil(total / 2);
            const isOddLast = (total % 2 === 1) && (idx === total - 1);
            tx = isOddLast ? 0 : (col === 0 ? -0.98 : 0.98);
            ty = ((rows - 1) / 2 - row) * 2.48;
            tz = 0.08;
            baseRotY = isOddLast ? 0 : (col === 0 ? 0.04 : -0.04);
          }
        }

        // Emerge upward from the card-box slot position!
        mesh.position.set(0, -3.2 - idx * 0.4, -4.5);
        mesh.rotation.set(0.25, Math.PI * 2, 0);
        this.root.add(mesh);

        // No additive glow sprite attached to revealed cards (keeps artwork razor-clear with zero blowout!)

        this.cards3D.push({
          idx,
          tier: tierMeta.key,
          mesh,
          tx, ty, tz,
          baseRotY,
          dealDelay: idx * 0.11,
          flipped: false,
          flipProgress: 0,
          targetRotY: baseRotY
        });
      });
    }

    flipCard3D(idx) {
      const c = this.cards3D[idx];
      if (!c || c.flipped) return;
      c.flipped = true;
      c.flipProgress = 0;
      c.targetRotY = c.baseRotY + Math.PI * 3;
      this.spawnBurst3D(c.tx, c.ty, c.tz + 0.3, c.tier, c.tier === 'blackgold' ? 56 : c.tier === 'ssr' ? 38 : 24);
      if (c.tier === 'blackgold') {
        this._spawnLightning3D(10);
      }
    }

    _loop(now) {
      if (!this.active) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - this._lastTime) / 1000));
      this._lastTime = now;
      this.phaseTime += dt;
      const sec = now * 0.001;

      const spinBoost = this.phase === 'draw' ? 4.8 : this.phase === 'charge' ? 2.4 : 0.7;
      for (const r of this.sealRings) {
        r.rotation.z += dt * r.userData.spd * spinBoost;
      }
      if (this.bgIcosa) {
        this.bgIcosa.rotation.x += dt * 0.7 * spinBoost * 0.5;
        this.bgIcosa.rotation.y += dt * 0.9 * spinBoost * 0.5;
      }
      if (this.starGeo) {
        const arr = this.starGeo.attributes.position.array;
        for (let i = 0; i < arr.length; i += 3) {
          arr[i + 1] += dt * (this.phase === 'draw' ? 8.5 : 1.6);
          if (arr[i + 1] > 6.5) arr[i + 1] = -6;
        }
        this.starGeo.attributes.position.needsUpdate = true;
      }

      // Act 1: 3D Magic Crystal Spinning Up & Charging with Orbiting Shards!
      if (this.phase === 'charge' && this.cardBoxObj && this.cardBoxObj.userData.spinGroup) {
        const u = this.cardBoxObj.userData;
        const speed = 2.4 + this.phaseTime * 11.0;
        u.spinGroup.rotation.y += dt * speed;
        u.coreMesh.rotation.y -= dt * speed * 1.4;
        this.cardBoxObj.position.y = 0.15 + Math.sin(sec * 18) * 0.06;
        const fl = 3.4 + this.phaseTime * 2.8;
        u.centerFlare.scale.set(fl, fl, 1);
        for (const m of u.shards) {
          const d = m.userData;
          const a = d.angle + sec * d.spd * (2.6 + this.phaseTime * 3.5);
          const r = Math.max(0.6, d.dist - this.phaseTime * 0.72);
          m.position.set(Math.cos(a) * r, d.yOff * Math.max(0.4, 1 - this.phaseTime * 0.4), Math.sin(a) * r);
          m.rotation.y += dt * 7;
        }
        this.camera.position.z += (8.2 - this.camera.position.z) * 0.06;
        if (this.pillarMesh) this.pillarMesh.material.opacity = Math.min(0.42, this.phaseTime * 0.65);
      } else if (this.phase === 'draw' && this.cardBoxObj && this.cardBoxObj.userData.spinGroup) {
        // Act 2: High-Speed Crystal Bloom & Light Burst right before cards fan out!
        const u = this.cardBoxObj.userData;
        u.spinGroup.rotation.y += dt * 19;
        u.coreMesh.rotation.y -= dt * 24;
        const bloom = 1.32 + this.phaseTime * 1.4;
        this.cardBoxObj.scale.setScalar(bloom);
        const fl = 5.2 + this.phaseTime * 8.5;
        u.centerFlare.scale.set(fl, fl, 1);
        u.pulseRing.scale.setScalar(1 + this.phaseTime * 7.5);
        u.pulseRingMat.opacity = Math.max(0, 0.95 - this.phaseTime * 1.2);
        if (this.pillarMesh) {
          const s = 1 + this.phaseTime * 4.2;
          this.pillarMesh.scale.set(s, 1, s);
          this.pillarMesh.material.opacity = Math.max(0.28, 0.96 - this.phaseTime * 0.55);
        }
        this.camera.position.z += (11.2 - this.camera.position.z) * 0.08;
      }

      // Act 3: 3D Cards Deal, Hover Parallax & 540° Flip Reveal
      if (this.phase === 'cards') {
        this.camera.position.x += (this.mouseNdc.x * 0.35 - this.camera.position.x) * 0.06;
        this.camera.position.y += (0.05 + this.mouseNdc.y * 0.22 - this.camera.position.y) * 0.06;
        this.camera.position.z += (11.8 - this.camera.position.z) * 0.07;
        this.camera.lookAt(0, -0.05, 0);

        for (const c of this.cards3D) {
          if (this.phaseTime < c.dealDelay) continue;
          const hoverY = Math.sin(sec * 2.2 + c.idx * 1.1) * 0.1;
          c.mesh.position.x += (c.tx - c.mesh.position.x) * 0.12;
          c.mesh.position.y += (c.ty + hoverY - c.mesh.position.y) * 0.12;
          const popZ = c.flipped && c.flipProgress < 1 ? Math.sin(c.flipProgress * Math.PI) * 1.6 : 0;
          c.mesh.position.z += (c.tz + popZ - c.mesh.position.z) * 0.12;

          if (c.flipped) {
            c.flipProgress = Math.min(1, c.flipProgress + dt * 1.85);
            const ease = 1 - Math.pow(1 - c.flipProgress, 3);
            const desiredY = c.baseRotY + Math.PI * 3 * ease + this.mouseNdc.x * 0.22;
            c.mesh.rotation.y += (desiredY - c.mesh.rotation.y) * 0.22;
            c.mesh.rotation.x += (-this.mouseNdc.y * 0.16 - c.mesh.rotation.x) * 0.14;
          } else {
            const desiredY = c.baseRotY + Math.sin(sec * 1.6 + c.idx) * 0.1 + this.mouseNdc.x * 0.14;
            c.mesh.rotation.y += (desiredY - c.mesh.rotation.y) * 0.12;
            c.mesh.rotation.x += (-this.mouseNdc.y * 0.12 - c.mesh.rotation.x) * 0.12;
          }
        }
      }

      for (let i = this.bursts.length - 1; i >= 0; i--) {
        const b = this.bursts[i];
        b.elapsed += dt;
        const t = Math.min(1, b.elapsed / b.duration);
        b.ring.scale.setScalar(1 + t * 8.5);
        b.ringMat.opacity = Math.max(0, (1 - t) * 0.9);
        for (const s of b.shards) {
          s.m.position.x += s.vx * dt;
          s.m.position.y += s.vy * dt;
          s.m.position.z += s.vz * dt;
          s.m.rotation.x += dt * 9;
          s.m.rotation.y += dt * 11;
          s.mat.opacity = Math.max(0, 1 - t);
        }
        if (t >= 1) {
          this.root.remove(b.grp);
          b.octGeo.dispose();
          b.ring.geometry.dispose();
          b.ringMat.dispose();
          b.shards.forEach((s) => s.mat.dispose());
          this.bursts.splice(i, 1);
        }
      }

      for (let i = this.bolts.length - 1; i >= 0; i--) {
        const bl = this.bolts[i];
        bl.elapsed += dt;
        const t = Math.min(1, bl.elapsed / bl.life);
        bl.mat.opacity = Math.sin(t * Math.PI);
        if (t >= 1) {
          this.root.remove(bl.line);
          bl.geo.dispose();
          bl.mat.dispose();
          this.bolts.splice(i, 1);
        }
      }

      this.renderer.render(this.scene, this.camera);
      this._rafId = requestAnimationFrame((n) => this._loop(n));
    }

    stop() {
      this.active = false;
      if (this._rafId) {
        cancelAnimationFrame(this._rafId);
        this._rafId = null;
      }
      this._clearRoot();
      if (this.renderer) this.renderer.clear();
    }
  }

  NS.ThreeGachaAltar = ThreeGachaAltar;
  NS.ThreeGachaCinematic = ThreeGachaCinematic;
})(window.AetherSpire);
