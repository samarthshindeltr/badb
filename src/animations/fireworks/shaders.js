/**
 * Custom GLSL shaders for the photorealistic 3D Three.js fireworks engine
 * with HDR bloom post-processing and alpha-preserving compositing.
 */

export const PARTICLE_VERTEX_SHADER = /* glsl */ `
  attribute float aSize;
  attribute float aAlpha;
  attribute float aKind;
  attribute vec3 aColor;
  attribute float aSeed;

  uniform float uPixelRatio;
  uniform float uTime;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vKind;
  varying float vSeed;
  varying float vTime;

  void main() {
    vColor = aColor;
    vAlpha = aAlpha;
    vKind = aKind;
    vSeed = aSeed;
    vTime = uTime;

    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    float dist = max(-mvPosition.z, 6.0);

    float pointSize = aSize * uPixelRatio * (190.0 / dist);
    gl_PointSize = clamp(pointSize, 0.0, 180.0);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

/**
 * Luminous additive spark/smoke/core shader.
 * Values above 1.0 feed directly into UnrealBloomPass for genuine optical glow.
 */
export const SPARK_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  varying float vKind;
  varying float vSeed;
  varying float vTime;

  void main() {
    if (vAlpha <= 0.004) discard;

    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    // Kind 2.0: soft illuminated smoke cloud
    if (vKind > 1.5 && vKind < 2.5) {
      float cloud = smoothstep(0.5, 0.06, d);
      float wisp = 0.72 + 0.28 * sin(uv.x * 14.0 + vSeed * 6.283 + vTime * 0.5);
      float a = cloud * cloud * vAlpha * 0.26 * wisp;
      gl_FragColor = vec4(vColor * 0.85, a);
      return;
    }

    // Kind 3.0: rocket comet head with incandescent cross-flare spikes
    if (vKind > 2.5) {
      float sx = exp(-abs(uv.y) * 28.0) * smoothstep(0.5, 0.0, abs(uv.x));
      float sy = exp(-abs(uv.x) * 28.0) * smoothstep(0.5, 0.0, abs(uv.y));
      float flare = (sx + sy) * 1.15;
      float core = smoothstep(0.18, 0.0, d) * 2.2;
      float halo = pow(smoothstep(0.5, 0.02, d), 2.0) * 1.2;
      vec3 col = mix(vColor * 1.3, vec3(2.4, 2.35, 2.2), clamp(core * 0.45, 0.0, 1.0));
      float intensity = (core + halo + flare) * vAlpha;
      gl_FragColor = vec4(col * intensity, clamp(intensity, 0.0, 1.0));
      return;
    }

    // Kind 4.0: central detonation flash burst
    if (vKind > 3.5) {
      float flashCore = pow(smoothstep(0.5, 0.0, d), 2.4) * 2.6;
      vec3 col = mix(vColor * 1.4, vec3(2.6, 2.5, 2.35), smoothstep(0.28, 0.0, d));
      float a = flashCore * vAlpha;
      gl_FragColor = vec4(col * a, clamp(a, 0.0, 1.0));
      return;
    }

    // Kind 1.0: crackling glittering star tip
    float twinkle = 1.0;
    if (vKind > 0.5 && vKind < 1.5) {
      twinkle = 0.55 + 0.45 * sin(vTime * 38.0 + vSeed * 67.0);
    }

    float hotCore = smoothstep(0.17, 0.0, d);
    float midGlow = pow(smoothstep(0.5, 0.02, d), 2.1);

    // Push hot spark cores past 1.0 so UnrealBloomPass blooms them realistically
    vec3 col = mix(vColor * 1.25, vColor * 2.2 + vec3(0.95), hotCore * 0.85);
    float intensity = (hotCore * 1.15 + midGlow * 0.72) * vAlpha * twinkle;

    gl_FragColor = vec4(col * intensity, clamp(intensity, 0.0, 1.0));
  }
`;

export const TRAIL_VERTEX_SHADER = /* glsl */ `
  attribute vec3 aColor;
  attribute float aAlpha;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vColor = aColor;
    vAlpha = aAlpha;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const TRAIL_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    if (vAlpha <= 0.005) discard;
    gl_FragColor = vec4(vColor * (1.25 * vAlpha), clamp(vAlpha, 0.0, 1.0));
  }
`;

export const SHOCKWAVE_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const SHOCKWAVE_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    if (uOpacity <= 0.004) discard;
    vec2 p = vUv - vec2(0.5);
    float r = length(p) * 2.0;
    float edge = smoothstep(0.68, 0.89, r) * smoothstep(1.01, 0.91, r);
    float innerHalo = smoothstep(0.42, 0.89, r) * smoothstep(1.01, 0.89, r) * 0.35;
    float a = (edge * 1.35 + innerHalo) * uOpacity;
    gl_FragColor = vec4(uColor * (1.45 * a), clamp(a, 0.0, 1.0));
  }
`;

/**
 * Alpha-preserving final composite shader so UnrealBloomPass runs at full HDR
 * quality WITHOUT painting an opaque black rectangle over the poster webpage.
 */
export const ALPHA_COMPOSITE_SHADER = {
  uniforms: {
    tDiffuse: { value: null },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    varying vec2 vUv;

    void main() {
      vec4 tex = texture2D(tDiffuse, vUv);
      vec3 rgb = max(tex.rgb, vec3(0.0));

      // Gentle HDR filmic roll-off so hot bloom cores stay crisp & vibrant
      vec3 mapped = rgb / (vec3(1.0) + rgb * 0.45);

      // CRITICAL: Ignore tex.a because UnrealBloomPass writes alpha=1 across empty pixels!
      // Derive transparency strictly from emitted brightness so empty sky is 100% transparent.
      float lum = max(mapped.r, max(mapped.g, mapped.b));
      float alpha = clamp(smoothstep(0.004, 0.06, lum) * min(1.0, lum * 2.4 + 0.12), 0.0, 1.0);

      // Properly premultiplied output for premultipliedAlpha:true WebGL canvas
      if (alpha <= 0.002) {
        gl_FragColor = vec4(0.0, 0.0, 0.0, 0.0);
      } else {
        gl_FragColor = vec4(mapped * min(1.0, alpha * 1.15), alpha);
      }
    }
  `,
};
