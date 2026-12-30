import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {
  ALPHA_COMPOSITE_SHADER,
  PARTICLE_VERTEX_SHADER,
  SHOCKWAVE_FRAGMENT_SHADER,
  SHOCKWAVE_VERTEX_SHADER,
  SPARK_FRAGMENT_SHADER,
  TRAIL_FRAGMENT_SHADER,
  TRAIL_VERTEX_SHADER,
} from './shaders';

/**
 * Color palettes matching the BAD BARAATIS poster identity:
 * - Opening burst: incandescent champagne gold, warm amber & deep royal maroon
 * - Finale burst: massive electric-blue, cyan-white & deep sapphire
 */
const PALETTES = {
  goldMaroon: {
    sparks: [
      new THREE.Color('#ffcf5c'),
      new THREE.Color('#ffb03a'),
      new THREE.Color('#ffe8a6'),
      new THREE.Color('#c8283e'),
      new THREE.Color('#8f1826'),
      new THREE.Color('#e8b244'),
    ],
    trails: [
      new THREE.Color('#f7bc42'),
      new THREE.Color('#ff9d3b'),
      new THREE.Color('#a61c2e'),
      new THREE.Color('#ffd87a'),
    ],
    smoke: new THREE.Color('#7a594d'),
    shockwave: new THREE.Color('#ffd068'),
    flash: new THREE.Color('#ffe39c'),
    bloomRgb: { r: 245, g: 185, b: 88 },
  },
  electricBlue: {
    sparks: [
      new THREE.Color('#00d8ff'),
      new THREE.Color('#38f2ff'),
      new THREE.Color('#008cff'),
      new THREE.Color('#c4fbff'),
      new THREE.Color('#1c5bff'),
      new THREE.Color('#7ceeff'),
    ],
    trails: [
      new THREE.Color('#00bfff'),
      new THREE.Color('#0078ff'),
      new THREE.Color('#66f3ff'),
      new THREE.Color('#1b4eff'),
    ],
    smoke: new THREE.Color('#3f7099'),
    shockwave: new THREE.Color('#3ce8ff'),
    flash: new THREE.Color('#aaf7ff'),
    bloomRgb: { r: 0, g: 196, b: 255 },
  },
};

function randomRange(min, max) {
  return min + Math.random() * (max - min);
}

/**
 * Photorealistic Real-Time 3D Fireworks Engine.
 *
 * Renders ONLY two strictly one-time cinematic firework shows per page visit:
 * 1. Opening show: golden & royal maroon shell launching upward on site open.
 * 2. Grand Finale show: massive electric-blue rocket explosion triggered ONLY
 *    when the visitor scrolls to the absolute bottom of the page.
 *
 * Built with:
 * - Three.js WebGL + EffectComposer + UnrealBloomPass + alpha-preserving composite pass
 * - Streaking 3D incandescent filament trails (BufferGeometry LineSegments)
 * - 3D spherical Fibonacci shells with velocity, drag, gravity & glittering tips
 * - Radial detonation light rays
 * - Expanding tilted 3D shockwave rings
 * - Secondary crackling sub-bursts & illuminated smoke clouds
 */
export class FireworksEngine {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.onIllumination = options.onIllumination || (() => {});
    this.onAtmosphere = options.onAtmosphere || (() => {});
    this.onFinalePeak = options.onFinalePeak || (() => {});
    this.isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

    this.hasFiredOpening = false;
    this.hasFiredFinale = false;

    this.maxParticles = this.isMobile ? 4200 : 10500;
    this.maxTrailSegments = this.isMobile ? 2200 : 5800;
    this.maxRings = 12;

    this.particleCursor = 0;
    this.trailCursor = 0;

    this.rockets = [];
    this.streakStars = [];
    this.delayedBursts = [];
    this.shockwaves = [];

    this.flashIntensity = 0;
    this.flashColor = { r: 255, g: 204, b: 96 };
    this.flashDecay = 2.0;

    this.veilIntensity = 0;
    this.veilTarget = 0;
    this.veilColor = 'warm';
    this.veilHoldTimer = 0;

    this.elapsed = 0;
    this.lastTime = 0;
    this.rafId = null;
    this.paused = false;
    this.disposed = false;
    this.contextLost = false;

    this.width = Math.max(1, window.innerWidth);
    this.height = Math.max(1, window.innerHeight);

    this.camera = new THREE.PerspectiveCamera(50, this.width / this.height, 0.1, 260);
    this.camera.position.set(0, 0, 56);
    this.scene = new THREE.Scene();

    try {
      this.renderer = new THREE.WebGLRenderer({
        canvas: this.canvas,
        alpha: true,
        antialias: !this.isMobile,
        powerPreference: 'high-performance',
        premultipliedAlpha: true,
      });
    } catch {
      this.disposed = true;
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, this.isMobile ? 1.5 : 2);
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(this.width, this.height, false);
    this.renderer.toneMapping = THREE.NoToneMapping;

    this._initComposer(dpr);
    this._initParticles(dpr);
    this._initTrails();
    this._initShockwaves();
    this._updateViewportBounds();

    this._onResize = this._handleResize.bind(this);
    this._onVisibility = this._handleVisibility.bind(this);
    this._onContextLost = this._handleContextLost.bind(this);

    window.addEventListener('resize', this._onResize, { passive: true });
    document.addEventListener('visibilitychange', this._onVisibility);
    this.canvas.addEventListener('webglcontextlost', this._onContextLost, false);

    this.lastTime = performance.now();
    this._loop(this.lastTime);
  }

  _initComposer(dpr) {
    this.usePostProcessing = true;
    try {
      const renderTarget = new THREE.WebGLRenderTarget(
        Math.max(1, Math.floor(this.width * dpr)),
        Math.max(1, Math.floor(this.height * dpr)),
        {
          type: THREE.HalfFloatType,
          format: THREE.RGBAFormat,
          depthBuffer: false,
          stencilBuffer: false,
        },
      );
      this.composerTarget = renderTarget;
      this.composer = new EffectComposer(this.renderer, renderTarget);
      this.composer.setPixelRatio(dpr);
      this.composer.setSize(this.width, this.height);

      const renderPass = new RenderPass(this.scene, this.camera);
      renderPass.clear = true;
      renderPass.clearAlpha = 0;
      renderPass.clearColor = new THREE.Color(0x000000);
      this.composer.addPass(renderPass);

      this.bloomPass = new UnrealBloomPass(
        new THREE.Vector2(this.width, this.height),
        this.isMobile ? 0.65 : 0.88,
        0.58,
        0.22,
      );
      this.composer.addPass(this.bloomPass);

      const compositePass = new ShaderPass(ALPHA_COMPOSITE_SHADER);
      this.composer.addPass(compositePass);
    } catch {
      this.usePostProcessing = false;
    }
  }

  _initParticles(dpr) {
    const n = this.maxParticles;
    this.pPos = new Float32Array(n * 3);
    this.pCol = new Float32Array(n * 3);
    this.pSize = new Float32Array(n);
    this.pAlpha = new Float32Array(n);
    this.pKind = new Float32Array(n);
    this.pSeed = new Float32Array(n);

    this.pVx = new Float32Array(n);
    this.pVy = new Float32Array(n);
    this.pVz = new Float32Array(n);
    this.pAge = new Float32Array(n);
    this.pLife = new Float32Array(n);
    this.pGrav = new Float32Array(n);
    this.pDrag = new Float32Array(n);
    this.pBaseSize = new Float32Array(n);
    this.pActive = new Uint8Array(n);

    for (let i = 0; i < n; i += 1) {
      this.pPos[i * 3 + 1] = -9999;
      this.pSeed[i] = Math.random();
    }

    this.pGeo = new THREE.BufferGeometry();
    this.pGeo.setAttribute('position', new THREE.BufferAttribute(this.pPos, 3));
    this.pGeo.setAttribute('aColor', new THREE.BufferAttribute(this.pCol, 3));
    this.pGeo.setAttribute('aSize', new THREE.BufferAttribute(this.pSize, 1));
    this.pGeo.setAttribute('aAlpha', new THREE.BufferAttribute(this.pAlpha, 1));
    this.pGeo.setAttribute('aKind', new THREE.BufferAttribute(this.pKind, 1));
    this.pGeo.setAttribute('aSeed', new THREE.BufferAttribute(this.pSeed, 1));

    this.pMat = new THREE.ShaderMaterial({
      uniforms: {
        uPixelRatio: { value: dpr },
        uTime: { value: 0 },
      },
      vertexShader: PARTICLE_VERTEX_SHADER,
      fragmentShader: SPARK_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.pPoints = new THREE.Points(this.pGeo, this.pMat);
    this.pPoints.frustumCulled = false;
    this.scene.add(this.pPoints);
  }

  /**
   * Pooled LineSegments geometry for blazing curved pyrotechnic streak trails
   * and radial detonation light rays.
   */
  _initTrails() {
    const segs = this.maxTrailSegments;
    const verts = segs * 2;
    this.tPos = new Float32Array(verts * 3);
    this.tCol = new Float32Array(verts * 3);
    this.tAlpha = new Float32Array(verts);
    this.tAge = new Float32Array(segs);
    this.tLife = new Float32Array(segs);
    this.tActive = new Uint8Array(segs);
    this.tHeadAlpha = new Float32Array(segs);

    for (let i = 0; i < verts; i += 1) {
      this.tPos[i * 3 + 1] = -9999;
    }

    this.tGeo = new THREE.BufferGeometry();
    this.tGeo.setAttribute('position', new THREE.BufferAttribute(this.tPos, 3));
    this.tGeo.setAttribute('aColor', new THREE.BufferAttribute(this.tCol, 3));
    this.tGeo.setAttribute('aAlpha', new THREE.BufferAttribute(this.tAlpha, 1));

    this.tMat = new THREE.ShaderMaterial({
      vertexShader: TRAIL_VERTEX_SHADER,
      fragmentShader: TRAIL_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.tLines = new THREE.LineSegments(this.tGeo, this.tMat);
    this.tLines.frustumCulled = false;
    this.scene.add(this.tLines);
  }

  _initShockwaves() {
    this.ringGeo = new THREE.PlaneGeometry(2, 2);
    for (let i = 0; i < this.maxRings; i += 1) {
      const mat = new THREE.ShaderMaterial({
        uniforms: {
          uColor: { value: new THREE.Color('#ffd36b') },
          uOpacity: { value: 0 },
        },
        vertexShader: SHOCKWAVE_VERTEX_SHADER,
        fragmentShader: SHOCKWAVE_FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      });
      const mesh = new THREE.Mesh(this.ringGeo, mat);
      mesh.visible = false;
      this.scene.add(mesh);
      this.shockwaves.push({
        mesh,
        mat,
        active: false,
        age: 0,
        life: 0.9,
        maxRadius: 20,
        opacity: 0.9,
      });
    }
  }

  _updateViewportBounds() {
    const vFov = THREE.MathUtils.degToRad(this.camera.fov);
    this.halfHeight = Math.tan(vFov / 2) * this.camera.position.z;
    this.halfWidth = this.halfHeight * this.camera.aspect;
  }

  _spawnParticle(opts) {
    const i = this.particleCursor;
    this.particleCursor = (i + 1) % this.maxParticles;
    const i3 = i * 3;

    this.pPos[i3] = opts.x;
    this.pPos[i3 + 1] = opts.y;
    this.pPos[i3 + 2] = opts.z;

    this.pCol[i3] = opts.color.r;
    this.pCol[i3 + 1] = opts.color.g;
    this.pCol[i3 + 2] = opts.color.b;

    this.pVx[i] = opts.vx;
    this.pVy[i] = opts.vy;
    this.pVz[i] = opts.vz;
    this.pAge[i] = 0;
    this.pLife[i] = opts.life;
    this.pGrav[i] = opts.gravity ?? 8.5;
    this.pDrag[i] = opts.drag ?? 0.962;
    this.pBaseSize[i] = opts.size;
    this.pSize[i] = opts.size;
    this.pAlpha[i] = opts.alpha ?? 1;
    this.pKind[i] = opts.kind ?? 0;
    this.pActive[i] = 1;
  }

  _spawnTrailSegment(x0, y0, z0, x1, y1, z1, color, life, headAlpha = 0.95) {
    const i = this.trailCursor;
    this.trailCursor = (i + 1) % this.maxTrailSegments;
    const v0 = i * 6;
    const a0 = i * 2;

    this.tPos[v0] = x0;
    this.tPos[v0 + 1] = y0;
    this.tPos[v0 + 2] = z0;
    this.tPos[v0 + 3] = x1;
    this.tPos[v0 + 4] = y1;
    this.tPos[v0 + 5] = z1;

    this.tCol[v0] = color.r;
    this.tCol[v0 + 1] = color.g;
    this.tCol[v0 + 2] = color.b;
    this.tCol[v0 + 3] = color.r * 1.15;
    this.tCol[v0 + 4] = color.g * 1.15;
    this.tCol[v0 + 5] = color.b * 1.15;

    this.tAlpha[a0] = headAlpha * 0.3;
    this.tAlpha[a0 + 1] = headAlpha;

    this.tHeadAlpha[i] = headAlpha;
    this.tAge[i] = 0;
    this.tLife[i] = life;
    this.tActive[i] = 1;
  }

  _spawnShockwave(x, y, z, color, maxRadius, life, opacity) {
    const ring = this.shockwaves.find((r) => !r.active) || this.shockwaves[0];
    ring.active = true;
    ring.age = 0;
    ring.life = life;
    ring.maxRadius = maxRadius;
    ring.opacity = opacity;
    ring.mat.uniforms.uColor.value.copy(color);
    ring.mat.uniforms.uOpacity.value = opacity;
    ring.mesh.position.set(x, y, z);
    ring.mesh.rotation.set(
      randomRange(-0.45, 0.45),
      randomRange(-0.45, 0.45),
      randomRange(0, Math.PI * 2),
    );
    ring.mesh.scale.set(0.5, 0.5, 1);
    ring.mesh.visible = true;
  }

  _triggerVeil(colorKey, targetOpacity, holdSeconds) {
    this.veilColor = colorKey;
    this.veilTarget = Math.max(this.veilTarget, targetOpacity);
    this.veilHoldTimer = Math.max(this.veilHoldTimer, holdSeconds);
  }

  /**
   * FIREWORK 1 — Strictly ONE-TIME golden & royal maroon opening rocket.
   */
  triggerOpeningShow() {
    if (this.hasFiredOpening || this.disposed || this.contextLost) return;
    this.hasFiredOpening = true;

    this._triggerVeil('warm', 0.46, 2.55);

    this.rockets.push({
      delay: 0.15,
      elapsed: 0,
      duration: 1.02,
      startX: -0.06 * this.halfWidth,
      startY: -this.halfHeight - 10,
      startZ: -2,
      targetX: 0.02 * this.halfWidth,
      targetY: 0.44 * this.halfHeight,
      targetZ: 0,
      curveX: 2.8,
      curveZ: 1.6,
      paletteKey: 'goldMaroon',
      scale: 1.18,
      isFinale: false,
      x: 0,
      y: -this.halfHeight - 10,
      z: -2,
    });
  }

  /**
   * FIREWORK 2 — Strictly ONE-TIME massive electric-blue grand finale rocket.
   * Triggered ONLY when the visitor reaches the absolute bottom of the page.
   */
  triggerFinaleShow() {
    if (this.hasFiredFinale || this.disposed || this.contextLost) return;
    this.hasFiredFinale = true;

    this._triggerVeil('electric', 0.72, 3.9);

    // Main gigantic centerpiece electric-blue shell sweeping the entire screen height
    this.rockets.push({
      delay: 0,
      elapsed: 0,
      duration: 1.05,
      startX: 0,
      startY: -this.halfHeight - 12,
      startZ: -3,
      targetX: 0,
      targetY: 0.42 * this.halfHeight,
      targetZ: 2,
      curveX: 1.6,
      curveZ: 1.2,
      paletteKey: 'electricBlue',
      scale: 1.85,
      isFinale: true,
      x: 0,
      y: -this.halfHeight - 12,
      z: -3,
    });
  }

  _detonate(x, y, z, paletteKey, scale, isFinale, allowSecondary = true) {
    const pal = PALETTES[paletteKey] || PALETTES.goldMaroon;
    const density = this.isMobile ? 0.5 : 1.0;

    // 1. Intense instantaneous core detonation flash
    this._spawnParticle({
      x,
      y,
      z,
      vx: 0,
      vy: 0,
      vz: 0,
      color: pal.flash,
      size: (isFinale ? 58 : 34) * Math.sqrt(scale),
      alpha: 1.0,
      life: isFinale ? 0.34 : 0.24,
      gravity: 0,
      drag: 1,
      kind: 4,
    });

    // 2. Crisp radial detonation light rays
    const rayCount = isFinale ? (this.isMobile ? 18 : 32) : (this.isMobile ? 12 : 20);
    for (let i = 0; i < rayCount; i += 1) {
      const ang = (i / rayCount) * Math.PI * 2 + randomRange(-0.1, 0.1);
      const len = (isFinale ? randomRange(16, 30) : randomRange(9, 17)) * Math.sqrt(scale);
      this._spawnTrailSegment(
        x,
        y,
        z,
        x + Math.cos(ang) * len,
        y + Math.sin(ang) * len,
        z + randomRange(-3, 3),
        pal.flash,
        isFinale ? 0.42 : 0.28,
        isFinale ? 0.9 : 0.72,
      );
    }

    // 3. Spherical 3D incandescent burst with streaking star physics
    const primaryCount = Math.floor((isFinale ? 1150 : 480) * density * (allowSecondary ? 1 : 0.45));
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));

    for (let i = 0; i < primaryCount; i += 1) {
      const t = (i + 0.5) / primaryCount;
      const ny = 1 - t * 2;
      const rAtY = Math.sqrt(Math.max(0, 1 - ny * ny));
      const theta = goldenAngle * i + randomRange(-0.14, 0.14);

      const dx = Math.cos(theta) * rAtY + randomRange(-0.07, 0.07);
      const dy = ny + randomRange(-0.07, 0.07);
      const dz = Math.sin(theta) * rAtY + randomRange(-0.07, 0.07);
      const len = Math.hypot(dx, dy, dz) || 1;

      const speed = (isFinale ? randomRange(18, 39) : randomRange(12, 24)) * Math.sqrt(scale);
      const vx = (dx / len) * speed;
      const vy = (dy / len) * speed;
      const vz = (dz / len) * speed;

      const col = pal.sparks[i % pal.sparks.length];
      const trailCol = pal.trails[i % pal.trails.length];
      const life = isFinale ? randomRange(2.1, 3.6) : randomRange(1.45, 2.5);

      // Register streaking pyrotechnic filament star
      this.streakStars.push({
        x,
        y,
        z,
        px: x,
        py: y,
        pz: z,
        vx,
        vy,
        vz,
        age: 0,
        life,
        gravity: isFinale ? randomRange(5.6, 8.6) : randomRange(6.8, 9.6),
        drag: isFinale ? 0.964 : 0.958,
        trailColor: trailCol,
        sparkColor: col,
        size: isFinale ? randomRange(1.8, 3.3) : randomRange(1.3, 2.4),
        isFinale,
      });

      // Spawn bright sparkling core tip directly
      this._spawnParticle({
        x,
        y,
        z,
        vx,
        vy,
        vz,
        color: col,
        size: isFinale ? randomRange(2.2, 4.0) : randomRange(1.6, 2.9),
        alpha: 1,
        life,
        gravity: isFinale ? randomRange(5.6, 8.6) : randomRange(6.8, 9.6),
        drag: isFinale ? 0.964 : 0.958,
        kind: i % 2 === 0 ? 1 : 0,
      });
    }

    // 4. Illuminated wispy smoke clouds around blast origin
    const smokeCount = Math.floor((isFinale ? 30 : 18) * density);
    for (let i = 0; i < smokeCount; i += 1) {
      const a = Math.random() * Math.PI * 2;
      const spd = randomRange(1.5, 5.2) * Math.sqrt(scale);
      this._spawnParticle({
        x: x + randomRange(-2, 2),
        y: y + randomRange(-2, 2),
        z: z + randomRange(-2, 2),
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd + randomRange(0.5, 2.2),
        vz: randomRange(-2, 2),
        color: pal.smoke,
        size: (isFinale ? randomRange(10, 20) : randomRange(6.5, 12.5)) * Math.sqrt(scale),
        alpha: 0.42,
        life: randomRange(1.9, 3.2),
        gravity: -0.7,
        drag: 0.92,
        kind: 2,
      });
    }

    // 5. Tilted 3D Shockwave Rings
    if (isFinale && allowSecondary) {
      this._spawnShockwave(x, y, z, pal.shockwave, 28, 1.05, 0.95);
      this._spawnShockwave(x, y, z, new THREE.Color('#b5fbff'), 44, 1.45, 0.72);
      this._spawnShockwave(x, y, z, new THREE.Color('#0078ff'), 62, 1.9, 0.55);
      this.flashColor = pal.bloomRgb;
      this.flashIntensity = 0.92;
      this.flashDecay = 1.05;
      this.onFinalePeak();
    } else if (allowSecondary) {
      this._spawnShockwave(x, y, z, pal.shockwave, 19 * Math.sqrt(scale), 0.9, 0.78);
      this.flashColor = pal.bloomRgb;
      this.flashIntensity = 0.42;
      this.flashDecay = 1.85;
    } else {
      this.flashColor = pal.bloomRgb;
      this.flashIntensity = Math.max(this.flashIntensity, 0.25);
    }

    // 6. Secondary crackling sub-bursts radiating outward
    if (allowSecondary) {
      const subCount = isFinale ? 5 : 3;
      for (let s = 0; s < subCount; s += 1) {
        const ang = (s / subCount) * Math.PI * 2 + randomRange(-0.3, 0.3);
        const dist = (isFinale ? randomRange(14, 24) : randomRange(7, 13)) * Math.sqrt(scale);
        this.delayedBursts.push({
          delay: isFinale ? randomRange(0.32, 0.85) : randomRange(0.28, 0.6),
          x: x + Math.cos(ang) * dist,
          y: y + Math.sin(ang) * dist * 0.68,
          z: z + randomRange(-5, 5),
          paletteKey,
          scale: isFinale ? 0.88 : 0.48,
          isFinale,
        });
      }
    }
  }

  _updateRockets(dt) {
    for (let i = this.rockets.length - 1; i >= 0; i -= 1) {
      const r = this.rockets[i];
      if (r.delay > 0) {
        r.delay -= dt;
        continue;
      }

      const prevX = r.x;
      const prevY = r.y;
      const prevZ = r.z;

      r.elapsed += dt;
      const t = Math.min(1, r.elapsed / r.duration);
      // Realistic lift-off deceleration curve near apex
      const ease = 1 - Math.pow(1 - t, 1.72);
      const arc = Math.sin(t * Math.PI);

      r.x = THREE.MathUtils.lerp(r.startX, r.targetX, ease) + arc * r.curveX;
      r.y = THREE.MathUtils.lerp(r.startY, r.targetY, ease);
      r.z = THREE.MathUtils.lerp(r.startZ, r.targetZ, ease) + arc * r.curveZ;

      const pal = PALETTES[r.paletteKey];

      // Blazing continuous rocket trail line segment
      if (r.elapsed > dt) {
        this._spawnTrailSegment(
          prevX,
          prevY,
          prevZ,
          r.x,
          r.y,
          r.z,
          pal.flash,
          r.isFinale ? 0.85 : 0.68,
          r.isFinale ? 1.0 : 0.92,
        );
      }

      // Bright incandescent comet flare head
      this._spawnParticle({
        x: r.x,
        y: r.y,
        z: r.z,
        vx: 0,
        vy: 0,
        vz: 0,
        color: pal.flash,
        size: r.isFinale ? 11.5 : 7.8,
        alpha: 1,
        life: 0.1,
        gravity: 0,
        drag: 1,
        kind: 3,
      });

      // Scattering embers & smoke behind the rocket
      const count = r.isFinale ? 7 : 4;
      for (let k = 0; k < count; k += 1) {
        const sub = k / count;
        const sx = THREE.MathUtils.lerp(prevX, r.x, sub);
        const sy = THREE.MathUtils.lerp(prevY, r.y, sub);
        const sz = THREE.MathUtils.lerp(prevZ, r.z, sub);
        this._spawnParticle({
          x: sx + randomRange(-0.25, 0.25),
          y: sy + randomRange(-0.25, 0.25),
          z: sz + randomRange(-0.25, 0.25),
          vx: randomRange(-4.5, 4.5),
          vy: randomRange(-6.5, -1.5),
          vz: randomRange(-2.5, 2.5),
          color: pal.sparks[k % pal.sparks.length],
          size: r.isFinale ? randomRange(1.8, 3.5) : randomRange(1.2, 2.4),
          alpha: 0.95,
          life: randomRange(0.35, 0.72),
          gravity: 5.5,
          drag: 0.93,
          kind: 1,
        });
      }

      if (t >= 1) {
        this._detonate(r.x, r.y, r.z, r.paletteKey, r.scale, r.isFinale, true);
        this.rockets.splice(i, 1);
      }
    }
  }

  _updateStreakStars(dt) {
    const dragPow = Math.max(0.01, dt * 60);
    for (let i = this.streakStars.length - 1; i >= 0; i -= 1) {
      const s = this.streakStars[i];
      s.age += dt;
      if (s.age >= s.life) {
        this.streakStars.splice(i, 1);
        continue;
      }

      s.px = s.x;
      s.py = s.y;
      s.pz = s.z;

      const d = Math.pow(s.drag, dragPow);
      s.vx *= d;
      s.vy = s.vy * d - s.gravity * dt;
      s.vz *= d;

      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.z += s.vz * dt;

      const progress = s.age / s.life;
      const fade = Math.pow(1 - progress, 1.35);

      // Elongated motion-blur trail segment connecting previous position to current
      const tailStretch = s.isFinale ? 2.4 : 2.0;
      const tx = s.x - (s.x - s.px) * tailStretch;
      const ty = s.y - (s.y - s.py) * tailStretch;
      const tz = s.z - (s.z - s.pz) * tailStretch;

      this._spawnTrailSegment(
        tx,
        ty,
        tz,
        s.x,
        s.y,
        s.z,
        s.trailColor,
        s.isFinale ? 0.36 : 0.28,
        fade * (s.isFinale ? 0.92 : 0.85),
      );
    }
  }

  _updateDelayedBursts(dt) {
    for (let i = this.delayedBursts.length - 1; i >= 0; i -= 1) {
      const b = this.delayedBursts[i];
      b.delay -= dt;
      if (b.delay <= 0) {
        this._detonate(b.x, b.y, b.z, b.paletteKey, b.scale, b.isFinale, false);
        this.delayedBursts.splice(i, 1);
      }
    }
  }

  _updateParticles(dt) {
    const dragPow = Math.max(0.01, dt * 60);
    let any = false;
    for (let i = 0; i < this.maxParticles; i += 1) {
      if (!this.pActive[i]) continue;
      any = true;

      this.pAge[i] += dt;
      if (this.pAge[i] >= this.pLife[i]) {
        this.pActive[i] = 0;
        this.pAlpha[i] = 0;
        this.pPos[i * 3 + 1] = -9999;
        continue;
      }

      const d = Math.pow(this.pDrag[i], dragPow);
      this.pVx[i] *= d;
      this.pVy[i] = this.pVy[i] * d - this.pGrav[i] * dt;
      this.pVz[i] *= d;

      const i3 = i * 3;
      this.pPos[i3] += this.pVx[i] * dt;
      this.pPos[i3 + 1] += this.pVy[i] * dt;
      this.pPos[i3 + 2] += this.pVz[i] * dt;

      const p = this.pAge[i] / this.pLife[i];
      const kind = this.pKind[i];

      if (kind > 1.5 && kind < 2.5) {
        this.pSize[i] = this.pBaseSize[i] * (0.7 + p * 1.35);
        this.pAlpha[i] = Math.sin(Math.min(1, p * 3.2) * Math.PI * 0.5) * (1 - p) * 0.35;
      } else if (kind > 3.5) {
        this.pAlpha[i] = Math.pow(1 - p, 2.2);
        this.pSize[i] = this.pBaseSize[i] * (1 + p * 0.9);
      } else {
        this.pAlpha[i] = Math.pow(1 - p, 1.45);
        this.pSize[i] = this.pBaseSize[i] * (1 - p * 0.42);
      }
    }

    if (any) {
      this.pGeo.attributes.position.needsUpdate = true;
      this.pGeo.attributes.aSize.needsUpdate = true;
      this.pGeo.attributes.aAlpha.needsUpdate = true;
    }
    this.pMat.uniforms.uTime.value = this.elapsed;
    return any;
  }

  _updateTrails(dt) {
    let any = false;
    for (let i = 0; i < this.maxTrailSegments; i += 1) {
      if (!this.tActive[i]) continue;
      any = true;
      this.tAge[i] += dt;
      if (this.tAge[i] >= this.tLife[i]) {
        this.tActive[i] = 0;
        const a0 = i * 2;
        this.tAlpha[a0] = 0;
        this.tAlpha[a0 + 1] = 0;
        this.tPos[i * 6 + 1] = -9999;
        this.tPos[i * 6 + 4] = -9999;
        continue;
      }

      const fade = Math.pow(1 - this.tAge[i] / this.tLife[i], 1.35);
      const a0 = i * 2;
      this.tAlpha[a0] = fade * this.tHeadAlpha[i] * 0.28;
      this.tAlpha[a0 + 1] = fade * this.tHeadAlpha[i];
    }

    if (any) {
      this.tGeo.attributes.position.needsUpdate = true;
      this.tGeo.attributes.aAlpha.needsUpdate = true;
    }
    return any;
  }

  _updateShockwaves(dt) {
    let any = false;
    for (let i = 0; i < this.shockwaves.length; i += 1) {
      const r = this.shockwaves[i];
      if (!r.active) continue;
      any = true;
      r.age += dt;
      if (r.age >= r.life) {
        r.active = false;
        r.mesh.visible = false;
        continue;
      }
      const t = r.age / r.life;
      const easeOut = 1 - Math.pow(1 - t, 3);
      const rad = THREE.MathUtils.lerp(0.6, r.maxRadius, easeOut);
      r.mesh.scale.set(rad, rad, 1);
      r.mat.uniforms.uOpacity.value = Math.pow(1 - t, 1.85) * r.opacity;
    }
    return any;
  }

  _updateLighting(dt) {
    if (this.flashIntensity > 0.004) {
      this.flashIntensity = Math.max(
        0,
        this.flashIntensity - dt * this.flashDecay * (0.45 + this.flashIntensity),
      );
      this.onIllumination(this.flashIntensity, this.flashColor);
    } else if (this.flashIntensity > 0) {
      this.flashIntensity = 0;
      this.onIllumination(0, this.flashColor);
    }

    if (this.veilHoldTimer > 0) {
      this.veilHoldTimer -= dt;
      this.veilIntensity += (this.veilTarget - this.veilIntensity) * Math.min(1, dt * 6);
      this.onAtmosphere(this.veilIntensity, this.veilColor);
    } else if (this.veilIntensity > 0.004) {
      this.veilTarget = 0;
      this.veilIntensity = Math.max(0, this.veilIntensity - dt * 0.65);
      this.onAtmosphere(this.veilIntensity, this.veilColor);
    } else if (this.veilIntensity > 0) {
      this.veilIntensity = 0;
      this.onAtmosphere(0, this.veilColor);
    }
  }

  _loop(now) {
    if (this.disposed || this.paused || this.contextLost) return;

    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;
    this.elapsed += dt;

    this._updateRockets(dt);
    this._updateStreakStars(dt);
    this._updateDelayedBursts(dt);
    const hasParticles = this._updateParticles(dt);
    const hasTrails = this._updateTrails(dt);
    const hasRings = this._updateShockwaves(dt);
    this._updateLighting(dt);

    const hasAnything =
      this.rockets.length > 0 ||
      this.delayedBursts.length > 0 ||
      hasParticles ||
      hasTrails ||
      hasRings;

    if (hasAnything) {
      if (this.usePostProcessing && this.composer) {
        this.composer.render();
      } else {
        this.renderer.render(this.scene, this.camera);
      }
    } else if (!this._clearedIdle) {
      this._clearedIdle = true;
      this.renderer.setRenderTarget(null);
      this.renderer.setClearColor(0x000000, 0);
      this.renderer.clear(true, true, true);
    }
    if (hasAnything) {
      this._clearedIdle = false;
    }

    this.rafId = window.requestAnimationFrame((t) => this._loop(t));
  }

  _handleResize() {
    if (this.disposed || !this.renderer) return;
    this.width = Math.max(1, window.innerWidth);
    this.height = Math.max(1, window.innerHeight);
    this.isMobile = this.width < 768;

    this.camera.aspect = this.width / this.height;
    this.camera.updateProjectionMatrix();
    this._updateViewportBounds();

    const dpr = Math.min(window.devicePixelRatio || 1, this.isMobile ? 1.5 : 2);
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(this.width, this.height, false);
    this.pMat.uniforms.uPixelRatio.value = dpr;

    if (this.usePostProcessing && this.composer && this.bloomPass) {
      this.composer.setPixelRatio(dpr);
      this.composer.setSize(this.width, this.height);
      this.bloomPass.setSize(this.width, this.height);
    }
  }

  _handleVisibility() {
    if (document.hidden) {
      this.paused = true;
      if (this.rafId) {
        window.cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    } else if (this.paused && !this.disposed && !this.contextLost) {
      this.paused = false;
      this.lastTime = performance.now();
      this._loop(this.lastTime);
    }
  }

  _handleContextLost(e) {
    e.preventDefault();
    this.contextLost = true;
    if (this.rafId) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  dispose() {
    this.disposed = true;
    if (this.rafId) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    window.removeEventListener('resize', this._onResize);
    document.removeEventListener('visibilitychange', this._onVisibility);
    if (this.canvas) {
      this.canvas.removeEventListener('webglcontextlost', this._onContextLost);
    }

    this.pGeo?.dispose();
    this.pMat?.dispose();
    this.tGeo?.dispose();
    this.tMat?.dispose();
    this.ringGeo?.dispose();
    for (const r of this.shockwaves) {
      r.mat.dispose();
    }
    this.composerTarget?.dispose();
    this.bloomPass?.dispose?.();
    this.renderer?.dispose();

    this.onIllumination(0, this.flashColor);
    this.onAtmosphere(0, this.veilColor);
  }
}
