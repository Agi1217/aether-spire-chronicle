(function (NS) {
  'use strict';

  /**
   * Three.js WebGL 3D Luxury Combat & Ultimate Skill VFX Engine
   * Renders refined, high-elegance 3D projectiles, tilted celestial astrolabes,
   * 3D frost crystals, 3D tumbling blossoms, 3D double-helix flames,
   * 3D spatial lightning bolts, and 3D wing-flapping shadow bats.
   */
  class ThreeVfxEngine {
    constructor(canvasEl) {
      this.canvas = canvasEl;
      this.enabled = false;
      this.effects = [];
      this._rafId = null;
      this._lastTime = 0;

      if (!canvasEl || typeof window.THREE === 'undefined') return;
      const THREE = window.THREE;
      const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent || '') || (window.innerWidth || 999) <= 520;
      // CRITICAL iOS SAFARI STABILITY GUARD: Combat already renders full 60fps 11-style Canvas2D VFX
      // via SkillVfxEngine + BattleAmbientVfx; skipping a live WebGL context on mobile saves ~180-250MB VRAM
      // and eliminates mid-battle JetSam tab reloads/crashes!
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
      }, false);
      this.renderer.setClearColor(0x000000, 0);
      this.renderer.setPixelRatio(isMobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.5));

      this.scene = new THREE.Scene();
      this.camZ = 12;
      this.camera = new THREE.PerspectiveCamera(45, window.innerWidth / Math.max(1, window.innerHeight), 0.1, 100);
      this.camera.position.set(0, 0, this.camZ);

      // Subtle luxury lighting for 3D crystalline meshes
      const amb = new THREE.AmbientLight(0xffffff, 0.9);
      const dir1 = new THREE.DirectionalLight(0xfff4d6, 1.4);
      dir1.position.set(4, 7, 8);
      const dir2 = new THREE.DirectionalLight(0x7dd3fc, 0.8);
      dir2.position.set(-5, -4, 6);
      this.scene.add(amb, dir1, dir2);

      this.glowTex = this._createGlowTexture();
      this.shared = {
        octa: new THREE.OctahedronGeometry(1, 0),
        icosa: new THREE.IcosahedronGeometry(1, 0),
        torusThin: new THREE.TorusGeometry(1, 0.013, 14, 96),
        torusBold: new THREE.TorusGeometry(1, 0.028, 16, 96),
        petal: this._createPetalGeometry(),
        slash: new THREE.PlaneGeometry(2.6, 0.09),
        wingTri: this._createBatWingGeometry()
      };

      this.palettes = {
        light: { main: 0xfef08a, accent: 0xfacc15, sub: 0x7dd3fc },
        fire:  { main: 0xfb923c, accent: 0xef4444, sub: 0xfef08a },
        water: { main: 0x7dd3fc, accent: 0x38bdf8, sub: 0xe0f2fe },
        wood:  { main: 0x4ade80, accent: 0x10b981, sub: 0xfbcfe8 },
        dark:  { main: 0xc084fc, accent: 0x9333ea, sub: 0xf43f5e },
        heart: { main: 0xf472b6, accent: 0xec4899, sub: 0xfef08a }
      };

      this.resize();
      window.addEventListener('resize', () => this.resize());
      this.enabled = true;
    }

    _createGlowTexture() {
      const THREE = window.THREE;
      const c = document.createElement('canvas');
      c.width = 128;
      c.height = 128;
      const g = c.getContext('2d');
      const grad = g.createRadialGradient(64, 64, 2, 64, 64, 62);
      grad.addColorStop(0, 'rgba(255,255,255,1)');
      grad.addColorStop(0.24, 'rgba(255,255,255,0.88)');
      grad.addColorStop(0.55, 'rgba(255,255,255,0.24)');
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = grad;
      g.fillRect(0, 0, 128, 128);
      const tex = new THREE.CanvasTexture(c);
      tex.needsUpdate = true;
      return tex;
    }

    _createPetalGeometry() {
      const THREE = window.THREE;
      const shape = new THREE.Shape();
      shape.moveTo(0, -0.22);
      shape.bezierCurveTo(0.18, -0.06, 0.16, 0.14, 0, 0.24);
      shape.bezierCurveTo(-0.16, 0.14, -0.18, -0.06, 0, -0.22);
      shape.closePath();
      return new THREE.ShapeGeometry(shape, 10);
    }

    _createBatWingGeometry() {
      const THREE = window.THREE;
      const shape = new THREE.Shape();
      shape.moveTo(0, 0);
      shape.quadraticCurveTo(0.28, 0.32, 0.62, 0.14);
      shape.quadraticCurveTo(0.45, -0.06, 0.34, -0.03);
      shape.quadraticCurveTo(0.18, -0.14, 0, -0.06);
      shape.closePath();
      return new THREE.ShapeGeometry(shape);
    }

    resize() {
      if (!this.renderer || !this.camera) return;
      const w = window.innerWidth || 1280;
      const h = Math.max(1, window.innerHeight || 800);
      this.width = w;
      this.height = h;
      this.renderer.setSize(w, h, false);
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
    }

    screenToWorld(px, py, z = 0) {
      const THREE = window.THREE;
      const w = this.width || window.innerWidth || 1280;
      const h = Math.max(1, this.height || window.innerHeight || 800);
      const ndcX = (px / w) * 2 - 1;
      const ndcY = -(py / h) * 2 + 1;
      const fovRad = (this.camera.fov * Math.PI) / 180;
      const dist = this.camZ - z;
      const visH = 2 * Math.tan(fovRad / 2) * dist;
      const visW = visH * this.camera.aspect;
      return new THREE.Vector3(ndcX * (visW * 0.5), ndcY * (visH * 0.5), z);
    }

    _getPal(element) {
      return this.palettes[element] || this.palettes.light;
    }

    _addEffect(eff) {
      if (!this.enabled) return;
      this.effects.push(eff);
      if (!this._rafId) {
        this._lastTime = performance.now();
        this._rafId = requestAnimationFrame((now) => this._loop(now));
      }
    }

    _loop(now) {
      const dt = Math.min(0.05, Math.max(0.001, (now - this._lastTime) / 1000));
      this._lastTime = now;

      for (let i = this.effects.length - 1; i >= 0; i--) {
        const eff = this.effects[i];
        eff.elapsed += dt;
        const t = Math.min(1, eff.elapsed / eff.duration);
        try {
          eff.update(t, dt, now * 0.001);
        } catch (err) {
          t >= 1;
        }
        if (eff.elapsed >= eff.duration) {
          if (eff.dispose) eff.dispose();
          this.effects.splice(i, 1);
        }
      }

      this.renderer.render(this.scene, this.camera);

      if (this.effects.length > 0) {
        this._rafId = requestAnimationFrame((n) => this._loop(n));
      } else {
        this.renderer.clear();
        this._rafId = null;
      }
    }

    /* =====================================================================
       1. HERO NORMAL ATTACK 3D COMET + ELEGANT ELEMENTAL IMPACT BLOOM
       ===================================================================== */
    playHeroAttack3D({ element = 'light', x0, y0, x1, y1, isCrit = false } = {}) {
      if (!this.enabled) return;
      const THREE = window.THREE;
      const pal = this._getPal(element);
      const p0 = this.screenToWorld(x0, y0, 0.4);
      const p2 = this.screenToWorld(x1, y1, 0.2);
      const midX = (p0.x + p2.x) * 0.5 + (Math.random() - 0.5) * 1.4;
      const midY = (p0.y + p2.y) * 0.5 + 0.65;
      const p1 = new THREE.Vector3(midX, midY, 2.2);

      const group = new THREE.Group();
      this.scene.add(group);
      const ownMats = [];
      const ownGeos = [];

      // Crystalline rotating comet core
      const coreMat = new THREE.MeshPhongMaterial({
        color: pal.main,
        emissive: pal.accent,
        emissiveIntensity: 1.1,
        shininess: 120,
        transparent: true,
        opacity: 0.95
      });
      ownMats.push(coreMat);
      const core = new THREE.Mesh(this.shared.octa, coreMat);
      core.scale.setScalar(isCrit ? 0.24 : 0.18);
      group.add(core);

      const haloMat = new THREE.SpriteMaterial({
        map: this.glowTex,
        color: pal.main,
        blending: THREE.AdditiveBlending,
        transparent: true,
        opacity: 0.92,
        depthWrite: false
      });
      ownMats.push(haloMat);
      const halo = new THREE.Sprite(haloMat);
      halo.scale.setScalar(isCrit ? 1.45 : 1.15);
      core.add(halo);

      // Trailing luminous starlight dust (36 particles)
      const trailCount = 36;
      const trailPos = new Float32Array(trailCount * 3);
      for (let i = 0; i < trailCount; i++) {
        trailPos[i * 3] = p0.x;
        trailPos[i * 3 + 1] = p0.y;
        trailPos[i * 3 + 2] = p0.z;
      }
      const trailGeo = new THREE.BufferGeometry();
      trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPos, 3));
      ownGeos.push(trailGeo);
      const trailMat = new THREE.PointsMaterial({
        map: this.glowTex,
        color: pal.sub,
        size: isCrit ? 0.34 : 0.26,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      ownMats.push(trailMat);
      const trailPoints = new THREE.Points(trailGeo, trailMat);
      group.add(trailPoints);

      // Impact 3D Tilted Ring + Crystalline Shards
      const ringMat = new THREE.MeshBasicMaterial({
        color: pal.main,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      ownMats.push(ringMat);
      const ring1 = new THREE.Mesh(this.shared.torusThin, ringMat);
      ring1.position.copy(p2);
      ring1.rotation.set(Math.PI * 0.32, Math.PI * 0.18, 0);
      group.add(ring1);

      const ring2Mat = new THREE.MeshBasicMaterial({
        color: pal.sub,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      ownMats.push(ring2Mat);
      const ring2 = new THREE.Mesh(this.shared.torusThin, ring2Mat);
      ring2.position.copy(p2);
      ring2.rotation.set(-Math.PI * 0.28, -Math.PI * 0.24, 0.5);
      group.add(ring2);

      // Impact 3D shards (10 graceful polyhedrons or slash blades)
      const shards = [];
      const shardCount = isCrit ? 12 : 8;
      for (let i = 0; i < shardCount; i++) {
        const sMat = new THREE.MeshBasicMaterial({
          color: i % 2 === 0 ? pal.main : pal.sub,
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide
        });
        ownMats.push(sMat);
        const geo = element === 'light' && i < 2 ? this.shared.slash : this.shared.octa;
        const m = new THREE.Mesh(geo, sMat);
        m.position.copy(p2);
        const ang = (Math.PI * 2 * i) / shardCount + (Math.random() - 0.5) * 0.3;
        const spd = 2.4 + Math.random() * 2.6;
        if (geo === this.shared.slash) {
          m.rotation.z = i === 0 ? Math.PI * 0.25 : -Math.PI * 0.25;
          m.scale.set(0.1, 1, 1);
        } else {
          m.scale.setScalar(0.06 + Math.random() * 0.08);
        }
        group.add(m);
        shards.push({
          mesh: m,
          mat: sMat,
          isSlash: geo === this.shared.slash,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          vz: (Math.random() - 0.5) * 2.4
        });
      }

      const history = [];
      const travelPortion = 0.42;

      this._addEffect({
        elapsed: 0,
        duration: 0.72,
        update: (t, dt) => {
          if (t < travelPortion) {
            const ft = t / travelPortion;
            const inv = 1 - ft;
            const cx = inv * inv * p0.x + 2 * inv * ft * p1.x + ft * ft * p2.x;
            const cy = inv * inv * p0.y + 2 * inv * ft * p1.y + ft * ft * p2.y;
            const cz = inv * inv * p0.z + 2 * inv * ft * p1.z + ft * ft * p2.z;
            core.position.set(cx, cy, cz);
            core.rotation.x += dt * 11;
            core.rotation.y += dt * 14;
            history.unshift([cx, cy, cz]);
            if (history.length > trailCount) history.pop();
            const arr = trailGeo.attributes.position.array;
            for (let i = 0; i < trailCount; i++) {
              const pt = history[Math.min(i, history.length - 1)] || [p0.x, p0.y, p0.z];
              arr[i * 3] = pt[0] + (Math.random() - 0.5) * 0.06;
              arr[i * 3 + 1] = pt[1] + (Math.random() - 0.5) * 0.06;
              arr[i * 3 + 2] = pt[2];
            }
            trailGeo.attributes.position.needsUpdate = true;
          } else {
            const it = (t - travelPortion) / (1 - travelPortion);
            const easeOut = 1 - Math.pow(1 - it, 3);
            core.visible = false;
            trailMat.opacity = Math.max(0, 0.75 * (1 - it * 1.4));

            // Dual tilted 3D impact rings
            const rScale = 0.25 + easeOut * (isCrit ? 1.85 : 1.4);
            ring1.scale.setScalar(rScale);
            ring1.rotation.z += dt * 3.5;
            ringMat.opacity = Math.max(0, (1 - it) * 0.92);

            ring2.scale.setScalar(rScale * 0.78);
            ring2.rotation.z -= dt * 4.2;
            ring2Mat.opacity = Math.max(0, (1 - it) * 0.76);

            for (const s of shards) {
              if (s.isSlash) {
                s.mesh.scale.set(0.4 + easeOut * 1.35, 1.2 * (1 - it * 0.7), 1);
                s.mat.opacity = Math.max(0, (1 - it) * 0.95);
              } else {
                s.mesh.position.x += s.vx * dt;
                s.mesh.position.y += s.vy * dt;
                s.mesh.position.z += s.vz * dt;
                s.vx *= 0.94;
                s.vy *= 0.94;
                s.mesh.rotation.x += dt * 9;
                s.mesh.rotation.y += dt * 11;
                s.mat.opacity = Math.max(0, (1 - it) * 0.95);
              }
            }
          }
        },
        dispose: () => {
          this.scene.remove(group);
          ownMats.forEach((m) => m.dispose());
          ownGeos.forEach((g) => g.dispose());
        }
      });
    }

    /* =====================================================================
       2. ENEMY ATTACK 3D ABYSSAL STRIKE & SHOCKWAVE
       ===================================================================== */
    playEnemyAttack3D({ element = 'dark', x0, y0, x1, y1, isBoss = false } = {}) {
      if (!this.enabled) return;
      const THREE = window.THREE;
      const pal = isBoss ? { main: 0xf43f5e, accent: 0xbe123c, sub: 0xfde047 } : this._getPal(element);
      const p0 = this.screenToWorld(x0, y0, 0.5);
      const p2 = this.screenToWorld(x1, y1, 0.6);

      const group = new THREE.Group();
      this.scene.add(group);
      const ownMats = [];

      const orbMat = new THREE.MeshPhongMaterial({
        color: pal.main,
        emissive: pal.accent,
        emissiveIntensity: 1.35,
        wireframe: isBoss,
        transparent: true,
        opacity: 0.95
      });
      ownMats.push(orbMat);
      const meteor = new THREE.Mesh(this.shared.icosa, orbMat);
      meteor.position.copy(p0);
      meteor.scale.setScalar(isBoss ? 0.42 : 0.28);
      group.add(meteor);

      const glowMat = new THREE.SpriteMaterial({
        map: this.glowTex,
        color: pal.main,
        blending: THREE.AdditiveBlending,
        transparent: true,
        opacity: 0.95,
        depthWrite: false
      });
      ownMats.push(glowMat);
      const glow = new THREE.Sprite(glowMat);
      glow.scale.setScalar(isBoss ? 2.2 : 1.5);
      meteor.add(glow);

      const waveMat = new THREE.MeshBasicMaterial({
        color: pal.main,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      ownMats.push(waveMat);
      const wave = new THREE.Mesh(this.shared.torusBold, waveMat);
      wave.position.copy(p2);
      wave.rotation.set(Math.PI * 0.42, 0, 0);
      group.add(wave);

      this._addEffect({
        elapsed: 0,
        duration: 0.68,
        update: (t, dt) => {
          const split = 0.45;
          if (t < split) {
            const ft = t / split;
            const ease = ft * ft;
            meteor.position.lerpVectors(p0, p2, ease);
            meteor.position.z = 0.5 + Math.sin(ft * Math.PI) * 1.8;
            meteor.rotation.x += dt * 9;
            meteor.rotation.y += dt * 12;
          } else {
            const it = (t - split) / (1 - split);
            const easeOut = 1 - Math.pow(1 - it, 3);
            meteor.scale.setScalar((isBoss ? 0.42 : 0.28) * (1 + easeOut * 1.4));
            orbMat.opacity = Math.max(0, 1 - it * 1.5);
            glowMat.opacity = Math.max(0, 1 - it * 1.3);

            wave.scale.setScalar(0.4 + easeOut * (isBoss ? 3.2 : 2.3));
            wave.rotation.z += dt * 3;
            waveMat.opacity = Math.max(0, (1 - it) * 0.95);
          }
        },
        dispose: () => {
          this.scene.remove(group);
          ownMats.forEach((m) => m.dispose());
        }
      });
    }

    /* =====================================================================
       3. HERO ULTIMATE SKILL 3D CELESTIAL SPECTACLE (5 ELEMENTS + BLACK-GOLD)
       ===================================================================== */
    playUltimate3D({ element = 'light', isBlackGold = false, durationMs = 1480 } = {}) {
      if (!this.enabled) return;
      const THREE = window.THREE;
      const pal = this._getPal(element);
      const group = new THREE.Group();
      this.scene.add(group);
      const ownMats = [];
      const ownGeos = [];

      // Center of cut-in portrait in 3D space
      const center = this.screenToWorld((this.width || 1280) * 0.5, (this.height || 800) * 0.43, 0);
      group.position.copy(center);

      // A. 3-Tier Tilted 3D Celestial Astrolabe Rings (Refined & Luxurious)
      const astrolabeRings = [];
      const ringSpecs = [
        { r: 2.3, color: pal.main, tiltX: 0.65, tiltY: 0.35, spin: 1.6 },
        { r: 3.1, color: isBlackGold ? 0xfef08a : pal.sub, tiltX: -0.58, tiltY: 0.52, spin: -1.25 },
        { r: 3.9, color: pal.accent, tiltX: 0.42, tiltY: -0.68, spin: 0.95 }
      ];
      for (const spec of ringSpecs) {
        const mat = new THREE.MeshBasicMaterial({
          color: spec.color,
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        });
        ownMats.push(mat);
        const mesh = new THREE.Mesh(this.shared.torusThin, mat);
        mesh.rotation.set(spec.tiltX, spec.tiltY, 0);
        group.add(mesh);
        astrolabeRings.push({ mesh, mat, targetR: spec.r, spin: spec.spin });
      }

      // B. Black-Gold Exclusive: Sacred Rotating 3D Golden Wireframe Icosahedron
      let bgCore = null;
      let bgMat = null;
      if (isBlackGold) {
        bgMat = new THREE.MeshBasicMaterial({
          color: 0xfef08a,
          wireframe: true,
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        });
        ownMats.push(bgMat);
        bgCore = new THREE.Mesh(this.shared.icosa, bgMat);
        group.add(bgCore);
      }

      // C. Element-Specific 3D Signature Spectacle
      const dynamicItems = [];
      let helixPoints = null;
      let helixMat = null;
      let helixGeo = null;
      const bolts3D = [];

      if (element === 'fire') {
        // Double-Helix 3D Rising Flame Vortex (220 particles)
        const count = 220;
        const pos = new Float32Array(count * 3);
        const meta = [];
        for (let i = 0; i < count; i++) {
          const strand = i % 2 === 0 ? 0 : Math.PI;
          const h = -4.2 + (i / count) * 8.4;
          const r = 1.4 + Math.random() * 1.9;
          const a = strand + h * 1.15 + (Math.random() - 0.5) * 0.4;
          pos[i * 3] = Math.cos(a) * r;
          pos[i * 3 + 1] = h;
          pos[i * 3 + 2] = Math.sin(a) * r;
          meta.push({ a, r, y: h, spdY: 3.8 + Math.random() * 3.5, spdA: 3.2 + Math.random() * 1.8 });
        }
        helixGeo = new THREE.BufferGeometry();
        helixGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        ownGeos.push(helixGeo);
        helixMat = new THREE.PointsMaterial({
          map: this.glowTex,
          color: 0xfb923c,
          size: 0.44,
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        });
        ownMats.push(helixMat);
        helixPoints = new THREE.Points(helixGeo, helixMat);
        helixPoints.userData.meta = meta;
        group.add(helixPoints);
      } else if (element === 'water') {
        // 32 Shimmering 3D Octahedron Frost Crystals orbiting in 3D space
        for (let i = 0; i < 32; i++) {
          const mat = new THREE.MeshPhongMaterial({
            color: i % 2 === 0 ? 0xe0f2fe : 0x38bdf8,
            emissive: 0x0284c7,
            emissiveIntensity: 0.85,
            shininess: 140,
            transparent: true,
            opacity: 0
          });
          ownMats.push(mat);
          const mesh = new THREE.Mesh(this.shared.octa, mat);
          const ang = (Math.PI * 2 * i) / 32;
          const dist = 1.2 + Math.random() * 2.8;
          mesh.position.set(Math.cos(ang) * dist, (Math.random() - 0.5) * 4.5, (Math.random() - 0.5) * 3.5);
          mesh.scale.set(0.14 + Math.random() * 0.14, 0.24 + Math.random() * 0.22, 0.14 + Math.random() * 0.14);
          group.add(mesh);
          dynamicItems.push({
            kind: 'crystal',
            mesh,
            mat,
            ang,
            dist,
            vy: (Math.random() - 0.5) * 0.9,
            spin: 2.2 + Math.random() * 3.2
          });
        }
      } else if (element === 'wood') {
        // 48 3D Tumbling Emerald Leaves & Pink-Gold Blossoms swirling gracefully
        for (let i = 0; i < 48; i++) {
          const isBlossom = i % 2 === 0;
          const mat = new THREE.MeshBasicMaterial({
            color: isBlossom ? (i % 4 === 0 ? 0xfbcfe8 : 0xfef08a) : 0x4ade80,
            transparent: true,
            opacity: 0,
            side: THREE.DoubleSide,
            blending: THREE.AdditiveBlending,
            depthWrite: false
          });
          ownMats.push(mat);
          const mesh = new THREE.Mesh(this.shared.petal, mat);
          const ang = Math.random() * Math.PI * 2;
          const dist = 0.8 + Math.random() * 3.2;
          mesh.position.set(Math.cos(ang) * dist, -2.5 + Math.random() * 5.0, (Math.random() - 0.5) * 3.0);
          mesh.scale.setScalar(0.8 + Math.random() * 0.7);
          group.add(mesh);
          dynamicItems.push({
            kind: 'petal',
            mesh,
            mat,
            ang,
            dist,
            vy: 0.9 + Math.random() * 1.4,
            rx: 3 + Math.random() * 4,
            ry: 2 + Math.random() * 4
          });
        }
      } else if (element === 'dark') {
        // 24 Animated 3D Wing-Flapping Shadow Bats swooping from deep z toward camera!
        for (let i = 0; i < 24; i++) {
          const batGroup = new THREE.Group();
          const mat = new THREE.MeshBasicMaterial({
            color: 0x1e0b36,
            transparent: true,
            opacity: 0,
            side: THREE.DoubleSide
          });
          const edgeMat = new THREE.MeshBasicMaterial({
            color: i % 3 === 0 ? 0xf43f5e : 0xc084fc,
            wireframe: true,
            transparent: true,
            opacity: 0,
            blending: THREE.AdditiveBlending
          });
          ownMats.push(mat, edgeMat);

          const leftWing = new THREE.Mesh(this.shared.wingTri, mat);
          const leftEdge = new THREE.Mesh(this.shared.wingTri, edgeMat);
          leftWing.add(leftEdge);
          leftWing.scale.x = -1;

          const rightWing = new THREE.Mesh(this.shared.wingTri, mat);
          const rightEdge = new THREE.Mesh(this.shared.wingTri, edgeMat);
          rightWing.add(rightEdge);

          batGroup.add(leftWing, rightWing);
          const ang = (Math.PI * 2 * i) / 24 + (Math.random() - 0.5) * 0.3;
          const r = 0.6 + Math.random() * 1.5;
          batGroup.position.set(Math.cos(ang) * r, Math.sin(ang) * r, -5.5 - Math.random() * 4.5);
          batGroup.scale.setScalar(0.55 + Math.random() * 0.55);
          group.add(batGroup);
          dynamicItems.push({
            kind: 'bat',
            mesh: batGroup,
            leftWing,
            rightWing,
            mat,
            edgeMat,
            vx: Math.cos(ang) * (2.2 + Math.random() * 2.5),
            vy: Math.sin(ang) * (1.8 + Math.random() * 2.2),
            vz: 6.5 + Math.random() * 4.5,
            phase: Math.random() * Math.PI * 2
          });
        }
      } else {
        // Light / Thunder: 10 Branching 3D Spatial Lightning Bolts
        for (let i = 0; i < 10; i++) {
          const pts = [];
          const ang = (Math.PI * 2 * i) / 10 + (Math.random() - 0.5) * 0.3;
          let x = 0, y = i % 2 === 0 ? 0 : 4.2, z = 0;
          pts.push(new THREE.Vector3(x, y, z));
          for (let s = 1; s <= 7; s++) {
            if (i % 2 === 0) {
              x += Math.cos(ang) * 0.72 + (Math.random() - 0.5) * 0.45;
              y += Math.sin(ang) * 0.72 + (Math.random() - 0.5) * 0.45;
            } else {
              x += (Math.random() - 0.5) * 0.9;
              y -= 1.15;
            }
            z += (Math.random() - 0.5) * 0.85;
            pts.push(new THREE.Vector3(x, y, z));
          }
          const bGeo = new THREE.BufferGeometry().setFromPoints(pts);
          ownGeos.push(bGeo);
          const bMat = new THREE.LineBasicMaterial({
            color: i % 2 === 0 ? 0xfef08a : 0x7dd3fc,
            transparent: true,
            opacity: 0,
            blending: THREE.AdditiveBlending
          });
          ownMats.push(bMat);
          const line = new THREE.Line(bGeo, bMat);
          group.add(line);
          bolts3D.push({ line, mat: bMat, delay: Math.random() * 0.45, life: 0.28 + Math.random() * 0.2 });
        }
      }

      this._addEffect({
        elapsed: 0,
        duration: durationMs / 1000,
        update: (t, dt, sec) => {
          const env = t < 0.16 ? t / 0.16 : t > 0.78 ? Math.max(0, (1 - t) / 0.22) : 1;
          const expand = 1 - Math.pow(1 - Math.min(1, t * 2.2), 3);

          // 3D Astrolabe Rings
          for (const rg of astrolabeRings) {
            rg.mesh.scale.setScalar(0.35 + expand * rg.targetR);
            rg.mesh.rotation.z += dt * rg.spin;
            rg.mesh.rotation.x += dt * rg.spin * 0.25;
            rg.mat.opacity = env * 0.64;
          }

          // Black-Gold Sacred Wireframe Icosahedron
          if (bgCore && bgMat) {
            bgCore.scale.setScalar(0.8 + expand * 2.6);
            bgCore.rotation.x += dt * 1.1;
            bgCore.rotation.y += dt * 1.5;
            bgMat.opacity = env * 0.55;
          }

          // Fire Double-Helix Vortex
          if (helixPoints && helixGeo && helixMat) {
            const arr = helixGeo.attributes.position.array;
            const meta = helixPoints.userData.meta;
            for (let i = 0; i < meta.length; i++) {
              const m = meta[i];
              m.a += m.spdA * dt;
              m.y += m.spdY * dt;
              if (m.y > 4.6) m.y = -4.2;
              arr[i * 3] = Math.cos(m.a) * m.r;
              arr[i * 3 + 1] = m.y;
              arr[i * 3 + 2] = Math.sin(m.a) * m.r;
            }
            helixGeo.attributes.position.needsUpdate = true;
            helixMat.opacity = env * 0.92;
          }

          // Water Crystals / Wood Petals / Dark 3D Bats
          for (const item of dynamicItems) {
            if (item.kind === 'crystal') {
              item.ang += dt * 0.95;
              const r = item.dist * (0.65 + expand * 0.55);
              item.mesh.position.x = Math.cos(item.ang) * r;
              item.mesh.position.z = Math.sin(item.ang) * r;
              item.mesh.position.y += item.vy * dt;
              item.mesh.rotation.y += dt * item.spin;
              item.mesh.rotation.x += dt * item.spin * 0.6;
              item.mat.opacity = env * 0.88;
            } else if (item.kind === 'petal') {
              item.ang += dt * 1.35;
              const r = item.dist * (0.6 + expand * 0.7);
              item.mesh.position.x = Math.cos(item.ang) * r;
              item.mesh.position.z = Math.sin(item.ang) * r;
              item.mesh.position.y += item.vy * dt;
              item.mesh.rotation.x += dt * item.rx;
              item.mesh.rotation.y += dt * item.ry;
              item.mat.opacity = env * 0.9;
            } else if (item.kind === 'bat') {
              item.mesh.position.x += item.vx * dt;
              item.mesh.position.y += item.vy * dt;
              item.mesh.position.z += item.vz * dt;
              const flap = Math.sin(sec * 24 + item.phase) * 0.85;
              item.leftWing.rotation.z = flap;
              item.rightWing.rotation.z = -flap;
              item.mat.opacity = env * 0.95;
              item.edgeMat.opacity = env * 0.85;
            }
          }

          // Light 3D Bolts
          for (const b of bolts3D) {
            if (t >= b.delay && t <= b.delay + b.life) {
              const bt = (t - b.delay) / b.life;
              b.mat.opacity = Math.sin(bt * Math.PI) * 0.95;
              b.line.rotation.z += dt * 0.4;
            } else {
              b.mat.opacity = 0;
            }
          }
        },
        dispose: () => {
          this.scene.remove(group);
          ownMats.forEach((m) => m.dispose());
          ownGeos.forEach((g) => g.dispose());
        }
      });
    }
  }

  NS.ThreeVfxEngine = ThreeVfxEngine;
})(window.AetherSpire);
