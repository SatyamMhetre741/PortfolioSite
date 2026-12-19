"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

// Seeded deterministic 2D hash & smooth value noise
function hash2(ix, iz) {
  const n = Math.sin(ix * 127.1 + iz * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function valueNoise(x, z) {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);

  const a = hash2(ix, iz);
  const b = hash2(ix + 1, iz);
  const c = hash2(ix, iz + 1);
  const d = hash2(ix + 1, iz + 1);

  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}

function ridgedFbm(x, z, octaves = 6) {
  let sum = 0;
  let amp = 0.55;
  let freq = 1.0;
  let weight = 1.0;

  for (let i = 0; i < octaves; i++) {
    let n = valueNoise(x * freq, z * freq);
    n = 1.0 - Math.abs(n * 2.0 - 1.0);
    n *= n * weight;
    weight = Math.min(1.0, Math.max(0.22, n * 1.65));
    sum += n * amp;
    freq *= 2.08;
    amp *= 0.48;
  }
  return sum;
}

function gauss(x, z, cx, cz, sx, sz, amp) {
  const dx = x - cx;
  const dz = z - cz;
  return amp * Math.exp(-((dx * dx) / (2 * sx * sx) + (dz * dz) / (2 * sz * sz)));
}

const SUMMIT_XZ = [0, -41];

/**
 * High-detail alpine heightfield:
 * Gentle sweeping approach slopes (7.6°–9.7°), steady mid ridge (22°–23°),
 * and a dramatic steep summit horn at the final pitch (51.9°, y ≈ 70.2).
 */
function getTerrainHeight(x, z) {
  let h = gauss(x, z, 0, 22, 54, 48, 12.0);
  h += gauss(x, z, 0, -4, 44, 38, 14.5);
  h += gauss(x, z, 0, -24, 32, 26, 12.0);

  // Steep dramatic summit horn
  h += gauss(x, z, 0, -42, 13.5, 11.5, 31.0);
  h += gauss(x, z, 0, -42, 6.2, 6.0, 10.5);

  // Flanking mid-ground shoulders framing the main massif
  h += gauss(x, z, -68, -14, 32, 30, 16.0);
  h += gauss(x, z, 70, -18, 34, 28, 17.5);
  h += gauss(x, z, -88, -88, 42, 34, 21.0);
  h += gauss(x, z, 22, -108, 46, 34, 19.5);
  h += gauss(x, z, 92, -84, 38, 32, 20.5);

  const wx = x * 0.028 + 3.1;
  const wz = z * 0.028 + 7.4;
  const warpX = valueNoise(wx, wz) * 1.4 - 0.7;
  const warpZ = valueNoise(wx + 5.2, wz + 1.3) * 1.4 - 0.7;
  const macro = ridgedFbm(wx + warpX * 0.35, wz + warpZ * 0.35, 6);
  const fine = ridgedFbm(x * 0.11 - 2.3, z * 0.11 + 5.7, 3);
  const mask = Math.min(1.0, Math.max(0.16, h / 28.0));
  h += macro * (6.2 * mask + 1.6);
  h += fine * (1.8 * mask);

  const d = Math.hypot(x, z + 42);
  if (d > 30 && h > 27.0) {
    const t = Math.min(1.0, (d - 30) / 24.0);
    h = h * (1 - t) + (27.0 + Math.tanh((h - 27.0) * 0.12) * 2.5) * t;
  }

  return h - 3.0;
}

const WAYPOINT_XZ = [
  [-18, 54],                    // 0: Base Camp
  [16, 35],                     // 1: Camp I · Experience
  [-16, 17],                    // 2: Ridge II · SnapRoom
  [14, 0],                      // 3: Ridge III · TripNest
  [-11, -15],                   // 4: Ridge IV · Project Archive
  [9, -27],                     // 5: High Camp · Skills & Credentials
  [-5, -35],                    // 6: North Ridge · CP & DSA
  [SUMMIT_XZ[0], SUMMIT_XZ[1]], // 7: The Summit (y ≈ 70.2)
];

function createSoftTexture(size, innerAlpha = 0.9, midColor = "255,255,255") {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  const r = size / 2;
  const g = ctx.createRadialGradient(r, r, 0, r, r, r);
  g.addColorStop(0, `rgba(${midColor}, ${innerAlpha})`);
  g.addColorStop(0.42, `rgba(${midColor}, ${innerAlpha * 0.48})`);
  g.addColorStop(0.75, `rgba(${midColor}, ${innerAlpha * 0.14})`);
  g.addColorStop(1, `rgba(${midColor}, 0)`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

/**
 * Generates a panoramic distant mountain silhouette ring around the scene
 * so stacked lavender/pink/purple Himalayan peaks are clearly visible in the distance.
 */
function createDistantRangeMesh({
  radius,
  baseY,
  minHeight,
  maxHeight,
  seedOffset,
  colorBottom,
  colorTop,
  opacity,
  segments = 240,
}) {
  const positions = [];
  const colors = [];
  const indices = [];
  const colBot = new THREE.Color(colorBottom);
  const colTop = new THREE.Color(colorTop);
  const tmp = new THREE.Color();

  for (let i = 0; i <= segments; i++) {
    const u = i / segments;
    const angle = u * Math.PI * 2;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius - 36;

    // Multi-frequency jagged alpine skyline silhouette (periodic via cos/sin)
    const p1 = ridgedFbm(
      Math.cos(angle) * 2.4 + seedOffset,
      Math.sin(angle) * 2.4 + seedOffset * 0.6,
      5
    );
    const p2 = ridgedFbm(
      Math.cos(angle) * 5.8 - seedOffset * 0.5,
      Math.sin(angle) * 5.8 + seedOffset * 1.1,
      4
    );

    // Subtle harmonic variation creating grand flanking peaks + lower saddle directly behind summit
    const behindHero = Math.exp(-Math.pow(Math.sin((angle + Math.PI * 0.5) * 0.5), 2) * 16.0);
    const raw = p1 * 0.68 + p2 * 0.32;
    const peakY =
      minHeight +
      raw * (maxHeight - minHeight) * (1.0 - behindHero * 0.34);

    // Bottom skirt vertex
    positions.push(x, baseY, z);
    colors.push(colBot.r, colBot.g, colBot.b);

    // Ridge crest vertex (slightly sunlit pink/purple tint on top edge)
    positions.push(x, peakY, z);
    tmp.lerpColors(colBot, colTop, 0.55 + raw * 0.45);
    colors.push(tmp.r, tmp.g, tmp.b);

    if (i < segments) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);

  const mat = new THREE.MeshBasicMaterial({
    vertexColors: true,
    transparent: opacity < 1,
    opacity,
    side: THREE.DoubleSide,
    depthWrite: true,
  });

  const mesh = new THREE.Mesh(geo, mat);
  return { mesh, geo, mat };
}

export function MountainScene({ activeStep = 0, onProjectWaypoints }) {
  const containerRef = useRef(null);
  const stepRef = useRef(activeStep);
  const projectCbRef = useRef(onProjectWaypoints);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  useEffect(() => {
    stepRef.current = activeStep;
  }, [activeStep]);

  useEffect(() => {
    projectCbRef.current = onProjectWaypoints;
  }, [onProjectWaypoints]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: "high-performance",
        alpha: false,
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.14;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      50,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.5,
      820
    );

    const waypointPositions = WAYPOINT_XZ.map(([wx, wz]) => {
      return new THREE.Vector3(wx, getTerrainHeight(wx, wz), wz);
    });
    const summitPos = waypointPositions[waypointPositions.length - 1];

    // Switchback trail curve hugging terrain smoothly
    const horizontalSpline = new THREE.CatmullRomCurve3(
      waypointPositions.map((p) => new THREE.Vector3(p.x, 0, p.z)),
      false,
      "catmullrom",
      0.5
    );

    const TRAIL_SAMPLES = 200;
    const trailPoints = [];
    for (let i = 0; i <= TRAIL_SAMPLES; i++) {
      const t = i / TRAIL_SAMPLES;
      const p = horizontalSpline.getPoint(t);
      const y = getTerrainHeight(p.x, p.z) + 0.55;
      trailPoints.push(new THREE.Vector3(p.x, y, p.z));
    }
    const trailCurve = new THREE.CatmullRomCurve3(trailPoints);

    const arcSamples = 450;
    const arcPoints = [];
    for (let i = 0; i <= arcSamples; i++) {
      arcPoints.push(trailCurve.getPointAt(i / arcSamples));
    }
    const waypointU = waypointPositions.map((wp) => {
      let bestU = 0;
      let bestD = Infinity;
      for (let i = 0; i <= arcSamples; i++) {
        const d = Math.hypot(arcPoints[i].x - wp.x, arcPoints[i].z - wp.z);
        if (d < bestD) {
          bestD = d;
          bestU = i / arcSamples;
        }
      }
      return bestU;
    });

    // Pink · Yellow · Purple sunrise palette inspired directly by 6.jpeg!
    const atmosUniforms = {
      uProgress: { value: waypointU[stepRef.current] },
      uTime: { value: 0 },
      uSunDir: { value: new THREE.Vector3(0.28, 0.16, -0.94).normalize() },
      uFogColor: { value: new THREE.Color("#886794") },
      uSkyTop: { value: new THREE.Color("#2b2654") },       // Deep twilight purple
      uSkyLavender: { value: new THREE.Color("#6e5b96") },  // Periwinkle-purple
      uSkyPink: { value: new THREE.Color("#e884a0") },      // Luminous rose-pink
      uHorizon: { value: new THREE.Color("#ffd270") },      // Golden-yellow sunrise
      uSunGlow: { value: new THREE.Color("#ffe79e") },      // Soft yellow-gold glow
      uSnowLight: { value: new THREE.Color("#ffebd9") },    // Warm peachy-pink sunlit snow
      uSnowShadow: { value: new THREE.Color("#5a528c") },   // Soft purple-blue alpine shadow
    };

    // ------------------------------------------------------------
    // 1. PINK · YELLOW · PURPLE SUNRISE SKY DOME
    // ------------------------------------------------------------
    const skyGeo = new THREE.SphereGeometry(560, 40, 26);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: atmosUniforms,
      vertexShader: `
        varying vec3 vDir;
        void main() {
          vDir = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uSunDir;
        uniform vec3 uSkyTop;
        uniform vec3 uSkyLavender;
        uniform vec3 uSkyPink;
        uniform vec3 uHorizon;
        uniform vec3 uSunGlow;
        uniform float uProgress;
        uniform float uTime;
        varying vec3 vDir;

        void main() {
          vec3 d = normalize(vDir);
          float up = clamp(d.y, 0.0, 1.0);

          // Layered yellow horizon -> rose pink -> lavender purple -> twilight violet zenith
          vec3 col = mix(uHorizon, uSkyPink, smoothstep(0.0, 0.16, up));
          col = mix(col, uSkyLavender, smoothstep(0.14, 0.36, up));
          col = mix(col, uSkyTop, smoothstep(0.32, 0.80, up));

          // Wispy sunlit pink/yellow dawn cloud streaks across the sky band
          float band1 = exp(-pow((d.y - 0.13) * 10.0, 2.0));
          float band2 = exp(-pow((d.y - 0.25) * 12.0, 2.0));
          float streak1 = sin(d.x * 16.0 + d.z * 5.0 + uTime * 0.06) * 0.5 + 0.5;
          float streak2 = cos(d.x * 9.0 - d.z * 11.0 - uTime * 0.04) * 0.5 + 0.5;
          col = mix(col, mix(uSkyPink, uHorizon, 0.58), band1 * streak1 * 0.36);
          col = mix(col, mix(uSkyPink, uSkyLavender, 0.32), band2 * streak2 * 0.28);

          // Radiant sunrise solar glow peaking behind the mountain ridge
          float sunDot = max(dot(d, normalize(uSunDir)), 0.0);
          float boost = mix(0.75, 1.25, uProgress);
          col += uSunGlow * pow(sunDot, 5.5) * 0.34 * boost;
          col += mix(uSkyPink, uSunGlow, 0.65) * pow(sunDot, 22.0) * 0.55 * boost;
          col += vec3(1.0, 0.96, 0.82) * smoothstep(0.9965, 0.9994, sunDot) * 1.15;

          // Subtle fading stars near the deep purple zenith at lower camps
          float starMask = smoothstep(0.40, 0.80, up) * (1.0 - uProgress * 0.55);
          vec2 sg = floor(d.xz / max(0.15, d.y) * 135.0);
          float rnd = fract(sin(dot(sg, vec2(127.1, 311.7))) * 43758.5453);
          float twinkle = 0.65 + 0.35 * sin(uTime * (1.5 + rnd * 3.0) + rnd * 20.0);
          col += vec3(0.96, 0.9, 1.0) * step(0.995, rnd) * starMask * twinkle * 0.7;

          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    scene.add(new THREE.Mesh(skyGeo, skyMat));

    // ------------------------------------------------------------
    // 2. DISTANT LAYERED MOUNTAIN RANGES (3 Sweeping Horizon Rings!)
    // ------------------------------------------------------------
    const distantRanges = [
      // Nearest background ridge — rich dusty violet-plum peaks framing hero horn
      createDistantRangeMesh({
        radius: 178,
        baseY: -35,
        minHeight: 16,
        maxHeight: 54,
        seedOffset: 4.2,
        colorBottom: "#352c54",
        colorTop: "#6d4e7d",
        opacity: 0.96,
      }),
      // Mid-far ridge — misty lavender-rose peaks catching sunrise glow
      createDistantRangeMesh({
        radius: 258,
        baseY: -35,
        minHeight: 20,
        maxHeight: 62,
        seedOffset: 11.7,
        colorBottom: "#5c4878",
        colorTop: "#b87496",
        opacity: 0.88,
      }),
      // Furthest ethereal horizon range — soft pink-amber haze silhouettes
      createDistantRangeMesh({
        radius: 342,
        baseY: -35,
        minHeight: 22,
        maxHeight: 68,
        seedOffset: 19.3,
        colorBottom: "#8f6994",
        colorTop: "#e6a09a",
        opacity: 0.74,
      }),
    ];
    distantRanges.forEach((r) => scene.add(r.mesh));

    // ------------------------------------------------------------
    // 3. HIGH-DETAIL MAIN MOUNTAIN (220×220 Grid + Rock Strata Shader)
    // ------------------------------------------------------------
    const TERRAIN_SIZE = 300;
    const TERRAIN_SEG = 220;
    const terrainGeo = new THREE.PlaneGeometry(TERRAIN_SIZE, TERRAIN_SIZE, TERRAIN_SEG, TERRAIN_SEG);
    terrainGeo.rotateX(-Math.PI / 2);

    const posAttr = terrainGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const vx = posAttr.getX(i);
      const vz = posAttr.getZ(i);
      posAttr.setY(i, getTerrainHeight(vx, vz));
    }
    terrainGeo.computeVertexNormals();

    const terrainMat = new THREE.ShaderMaterial({
      uniforms: atmosUniforms,
      vertexShader: `
        varying vec3 vWorldPos;
        varying vec3 vSmoothNormal;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          vSmoothNormal = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uSunDir;
        uniform vec3 uFogColor;
        uniform vec3 uSunGlow;
        uniform vec3 uSnowLight;
        uniform vec3 uSnowShadow;
        uniform vec3 uSkyPink;
        uniform vec3 uSkyLavender;
        uniform float uProgress;
        varying vec3 vWorldPos;
        varying vec3 vSmoothNormal;

        float hash21(vec2 p) {
          p = fract(p * vec2(123.34, 456.21));
          p += dot(p, p + 45.32);
          return fract(p.x * p.y);
        }

        float vnoise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          float a = hash21(i);
          float b = hash21(i + vec2(1.0, 0.0));
          float c = hash21(i + vec2(0.0, 1.0));
          float d = hash21(i + vec2(1.0, 1.0));
          return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
        }

        float fbm(vec2 p) {
          float s = 0.0;
          float a = 0.5;
          for (int i = 0; i < 4; i++) {
            s += a * vnoise(p);
            p *= 2.13;
            a *= 0.5;
          }
          return s;
        }

        void main() {
          vec3 facetN = normalize(cross(dFdx(vWorldPos), dFdy(vWorldPos)));
          vec3 n = normalize(mix(vSmoothNormal, facetN, 0.62));

          float h = vWorldPos.y;
          float slope = n.y;

          float micro = fbm(vWorldPos.xz * 0.24 + vWorldPos.y * 0.14);
          float grain = fbm(vWorldPos.xz * 0.85);
          float strata = sin(h * 1.45 + micro * 3.8) * 0.5 + 0.5;

          // Rich alpine palette harmonized with pink/yellow/purple sunrise
          vec3 pineMoss = mix(vec3(0.09, 0.14, 0.18), vec3(0.14, 0.20, 0.24), micro);
          vec3 meadowTundra = mix(vec3(0.18, 0.18, 0.26), vec3(0.28, 0.25, 0.34), micro);
          vec3 darkCliff = vec3(0.14, 0.12, 0.24);
          vec3 midGranite = vec3(0.27, 0.24, 0.38);
          vec3 warmCliff = vec3(0.56, 0.36, 0.42);

          vec3 rock = mix(darkCliff, midGranite, clamp(strata * 0.48 + micro * 0.55, 0.0, 1.0));
          float ndlRaw = max(dot(n, normalize(uSunDir)), 0.0);
          rock = mix(rock, warmCliff, ndlRaw * 0.48 * (0.6 + strata * 0.4));
          rock *= (0.82 + grain * 0.32);

          vec3 ground = mix(pineMoss, meadowTundra, smoothstep(11.0, 21.0, h + micro * 4.0));
          vec3 baseCol = mix(ground, rock, smoothstep(16.0, 27.0, h + (1.0 - slope) * 14.0));
          baseCol = mix(baseCol, rock, smoothstep(0.84, 0.58, slope));

          float snowBreak = (micro - 0.35) * 9.0;
          float snowLine = smoothstep(23.0, 35.0, h + snowBreak) * smoothstep(0.42, 0.74, slope);
          float upperSnow = smoothstep(41.0, 56.0, h + snowBreak * 0.7) * smoothstep(0.24, 0.58, slope);
          float snowMask = clamp(max(snowLine, upperSnow), 0.0, 1.0);

          float sparkle = smoothstep(0.76, 0.94, vnoise(vWorldPos.xz * 3.4 + vWorldPos.y * 1.9));
          vec3 litSnow = mix(uSnowShadow, uSnowLight, smoothstep(0.02, 0.58, ndlRaw + 0.16));
          litSnow += vec3(1.0, 0.94, 0.80) * sparkle * ndlRaw * 0.25;
          baseCol = mix(baseCol, litSnow, snowMask);

          // Delicate faint contours on lower rocky flanks
          float contourStep = 3.2;
          float cPhase = abs(fract(h / contourStep - 0.5) - 0.5) / max(fwidth(h / contourStep), 0.001);
          float cLine = 1.0 - smoothstep(0.0, 1.25, cPhase);
          baseCol = mix(baseCol, vec3(0.92, 0.74, 0.86), cLine * 0.075 * (1.0 - snowMask * 0.75));

          // Purple-lavender skylight fill + golden-pink sunrise key light
          float hemi = n.y * 0.5 + 0.5;
          vec3 ambient = mix(vec3(0.16, 0.13, 0.28), mix(uSkyLavender, uSkyPink, 0.25) * 0.82, hemi);
          vec3 sunColor = mix(vec3(1.0, 0.72, 0.60), vec3(1.0, 0.86, 0.58), uProgress);
          vec3 lit = baseCol * (ambient * 0.76 + sunColor * ndlRaw * (1.08 + uProgress * 0.25));

          vec3 viewDir = normalize(cameraPosition - vWorldPos);
          float rim = pow(1.0 - max(dot(n, viewDir), 0.0), 2.6);
          lit += mix(uSkyPink, uSunGlow, 0.52) * rim * smoothstep(14.0, 58.0, h) * 0.42;

          // Luminous pink-lavender valley haze
          float dist = length(cameraPosition - vWorldPos);
          float distFog = 1.0 - exp(-pow(dist * mix(0.0068, 0.0052, uProgress), 1.42));
          float valleyFog = exp(-max(h - 10.0, 0.0) * 0.072) * 0.66;
          float fogAmt = clamp(max(distFog, valleyFog), 0.0, 0.88);

          vec3 valleyMistCol = mix(uFogColor, mix(uSkyPink, uSunGlow, 0.35), 0.34);
          vec3 finalCol = mix(lit, valleyMistCol, fogAmt);
          gl_FragColor = vec4(finalCol, 1.0);
        }
      `,
    });
    scene.add(new THREE.Mesh(terrainGeo, terrainMat));

    // ------------------------------------------------------------
    // 4. EXPEDITION TRAIL LINE (No Floating/Pulsing Save-Point Beacons!)
    // ------------------------------------------------------------
    const trailGeo = new THREE.TubeGeometry(trailCurve, 260, 0.26, 8, false);
    const trailMat = new THREE.ShaderMaterial({
      uniforms: {
        uTrailProgress: { value: waypointU[stepRef.current] },
        uTime: atmosUniforms.uTime,
      },
      transparent: true,
      depthWrite: false,
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTrailProgress;
        uniform float uTime;
        varying vec2 vUv;

        void main() {
          float t = vUv.x;
          float climbed = 1.0 - smoothstep(uTrailProgress - 0.012, uTrailProgress + 0.012, t);
          float flow = 0.88 + 0.12 * sin(t * 72.0 - uTime * 2.8);

          vec3 climbedCol = vec3(1.0, 0.78, 0.38) * (1.28 * flow);
          float dash = step(0.42, fract(t * 64.0));
          vec3 aheadCol = vec3(0.96, 0.78, 0.90);

          vec3 col = mix(aheadCol, climbedCol, climbed);
          float alpha = mix(dash * 0.65, 0.95, climbed);

          if (alpha < 0.05) discard;
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
    scene.add(new THREE.Mesh(trailGeo, trailMat));

    // ------------------------------------------------------------
    // 5. TWO-TIER ALPINE PINES + GRANITE BOULDERS
    // ------------------------------------------------------------
    const rand = (() => {
      let seed = 137;
      return () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
      };
    })();

    const treeCount = 280;
    const lowerBoughGeo = new THREE.ConeGeometry(1.15, 2.7, 6);
    lowerBoughGeo.translate(0, 1.4, 0);
    const upperBoughGeo = new THREE.ConeGeometry(0.8, 2.5, 6);
    upperBoughGeo.translate(0, 2.95, 0);
    const lowerTreeMat = new THREE.MeshBasicMaterial({ color: "#151d2e" });
    const upperTreeMat = new THREE.MeshBasicMaterial({ color: "#212e42" });

    const lowerTrees = new THREE.InstancedMesh(lowerBoughGeo, lowerTreeMat, treeCount);
    const upperTrees = new THREE.InstancedMesh(upperBoughGeo, upperTreeMat, treeCount);
    const dummy = new THREE.Object3D();
    let placedTrees = 0;

    for (let attempt = 0; attempt < 1300 && placedTrees < treeCount; attempt++) {
      const tx = (rand() - 0.5) * 185;
      const tz = -10 + rand() * 98;
      const ty = getTerrainHeight(tx, tz);
      if (ty < 4.0 || ty > 25.5) continue;

      let nearTrail = false;
      for (let i = 0; i < arcSamples; i += 6) {
        if (Math.hypot(tx - arcPoints[i].x, tz - arcPoints[i].z) < 4.8) {
          nearTrail = true;
          break;
        }
      }
      if (nearTrail) continue;

      const s = 0.6 + rand() * 1.1;
      dummy.position.set(tx, ty - 0.25, tz);
      dummy.rotation.set(0, rand() * Math.PI * 2, 0);
      dummy.scale.set(s, s * (0.9 + rand() * 0.45), s);
      dummy.updateMatrix();
      lowerTrees.setMatrixAt(placedTrees, dummy.matrix);
      upperTrees.setMatrixAt(placedTrees, dummy.matrix);
      placedTrees++;
    }
    lowerTrees.count = placedTrees;
    upperTrees.count = placedTrees;
    lowerTrees.instanceMatrix.needsUpdate = true;
    upperTrees.instanceMatrix.needsUpdate = true;
    scene.add(lowerTrees, upperTrees);

    const rockCount = 150;
    const boulderGeo = new THREE.DodecahedronGeometry(0.95, 0);
    const boulderMat = new THREE.MeshBasicMaterial({ color: "#322b4f" });
    const boulders = new THREE.InstancedMesh(boulderGeo, boulderMat, rockCount);
    let placedRocks = 0;

    for (let attempt = 0; attempt < 900 && placedRocks < rockCount; attempt++) {
      const rx = (rand() - 0.5) * 120;
      const rz = -56 + rand() * 115;
      const ry = getTerrainHeight(rx, rz);
      if (ry < 18.0 || ry > 60.0) continue;

      let nearTrail = false;
      for (let i = 0; i < arcSamples; i += 8) {
        if (Math.hypot(rx - arcPoints[i].x, rz - arcPoints[i].z) < 3.6) {
          nearTrail = true;
          break;
        }
      }
      if (nearTrail) continue;

      dummy.position.set(rx, ry - 0.25, rz);
      dummy.rotation.set(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI);
      dummy.scale.set(0.5 + rand() * 1.4, 0.35 + rand() * 0.9, 0.5 + rand() * 1.3);
      dummy.updateMatrix();
      boulders.setMatrixAt(placedRocks, dummy.matrix);
      placedRocks++;
    }
    boulders.count = placedRocks;
    boulders.instanceMatrix.needsUpdate = true;
    scene.add(boulders);

    // ------------------------------------------------------------
    // 6. DRIFTING PINK-LAVENDER CLOUD SEA
    // ------------------------------------------------------------
    const cloudTex = createSoftTexture(128, 0.36, "250, 198, 214");
    const cloudMat = new THREE.SpriteMaterial({
      map: cloudTex,
      transparent: true,
      opacity: 0.44,
      depthWrite: false,
    });
    const clouds = [];
    for (let i = 0; i < 44; i++) {
      const sprite = new THREE.Sprite(cloudMat);
      sprite.position.set(
        (rand() - 0.5) * 225,
        24.5 + rand() * 12.0,
        -120 + rand() * 190
      );
      sprite.scale.set(34 + rand() * 52, 8 + rand() * 11, 1);
      scene.add(sprite);
      clouds.push({ sprite, speed: 1.4 + rand() * 2.5 });
    }

    // ------------------------------------------------------------
    // 7. SUMMIT BANNER WIND PLUME
    // ------------------------------------------------------------
    const plumeTex = createSoftTexture(64, 0.4, "255, 224, 210");
    const plumeMat = new THREE.SpriteMaterial({
      map: plumeTex,
      transparent: true,
      opacity: 0.46,
      depthWrite: false,
    });
    const plumes = [];
    for (let i = 0; i < 16; i++) {
      const s = new THREE.Sprite(plumeMat);
      s.position.copy(summitPos);
      scene.add(s);
      plumes.push({ sprite: s, phase: i / 16, yOff: (rand() - 0.5) * 1.4, zOff: (rand() - 0.5) * 1.8 });
    }

    // ------------------------------------------------------------
    // 8. LIVE SNOWFALL + WIND-DRIVEN SPINDRIFT
    // ------------------------------------------------------------
    const snowTex = createSoftTexture(32, 0.92, "255, 245, 242");
    const snowCount = 440;
    const snowPos = new Float32Array(snowCount * 3);
    const snowVel = new Float32Array(snowCount * 2);
    for (let i = 0; i < snowCount; i++) {
      snowPos[i * 3] = (Math.random() - 0.5) * 170;
      snowPos[i * 3 + 1] = 8 + Math.random() * 88;
      snowPos[i * 3 + 2] = -75 + Math.random() * 165;
      snowVel[i * 2] = 1.8 + Math.random() * 4.2;
      snowVel[i * 2 + 1] = 1.1 + Math.random() * 2.7;
    }
    const snowGeo = new THREE.BufferGeometry();
    snowGeo.setAttribute("position", new THREE.BufferAttribute(snowPos, 3));
    const snowMat = new THREE.PointsMaterial({
      size: 0.78,
      map: snowTex,
      transparent: true,
      opacity: 0.64,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    scene.add(new THREE.Points(snowGeo, snowMat));

    const streakCount = 90;
    const streakPositions = new Float32Array(streakCount * 6);
    const streakOrigins = [];
    for (let i = 0; i < streakCount; i++) {
      streakOrigins.push({
        x: (Math.random() - 0.5) * 130,
        y: 10 + Math.random() * 82,
        z: -60 + Math.random() * 135,
        speed: 15 + Math.random() * 14,
        len: 2.0 + Math.random() * 2.6,
      });
    }
    const streakGeo = new THREE.BufferGeometry();
    streakGeo.setAttribute("position", new THREE.BufferAttribute(streakPositions, 3));
    const streakMat = new THREE.LineBasicMaterial({
      color: "#ffe6ee",
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    });
    scene.add(new THREE.LineSegments(streakGeo, streakMat));

    // ------------------------------------------------------------
    // 9. SOARING ALPINE BIRDS
    // ------------------------------------------------------------
    const birdGeo = new THREE.BufferGeometry();
    birdGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(
        new Float32Array([
          -1.1, 0.25, 0.3, 0, 0, -0.35, 0, 0, 0.35,
          1.1, 0.25, 0.3, 0, 0, 0.35, 0, 0, -0.35,
        ]),
        3
      )
    );
    const birdMat = new THREE.MeshBasicMaterial({ color: "#231a3d", side: THREE.DoubleSide });
    const birds = [];
    for (let i = 0; i < 6; i++) {
      const mesh = new THREE.Mesh(birdGeo, birdMat);
      scene.add(mesh);
      birds.push({
        mesh,
        radius: 26 + rand() * 22,
        alt: 54 + rand() * 22,
        speed: 0.14 + rand() * 0.08,
        angle: rand() * Math.PI * 2,
      });
    }

    const pointer = { tx: 0, ty: 0, x: 0, y: 0 };
    const onPointerMove = (e) => {
      if (prefersReduced) return;
      pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const onResize = () => {
      const w = container.clientWidth;
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    // Dynamic sunrise evolution: lavender-pink pre-dawn → vivid yellow/pink/purple summit sunrise!
    const fogStart = new THREE.Color("#795d8f");
    const fogEnd = new THREE.Color("#a8789e");
    const pinkStart = new THREE.Color("#d9789d");
    const pinkEnd = new THREE.Color("#f59393");
    const horStart = new THREE.Color("#f7be72");
    const horEnd = new THREE.Color("#ffe38a");
    const topStart = new THREE.Color("#241f4c");
    const topEnd = new THREE.Color("#3c2f6e");

    let curveU = waypointU[stepRef.current];
    let lastTime = performance.now();
    let rafId = 0;

    const desiredCamPos = new THREE.Vector3();
    const desiredLookAt = new THREE.Vector3();
    const smoothCamPos = new THREE.Vector3();
    const smoothLookAt = new THREE.Vector3();
    const projVec = new THREE.Vector3();
    const projectedList = waypointPositions.map(() => ({
      x: 0,
      y: 0,
      visible: false,
      dist: 0,
    }));

    const computeTrailPose = (u, outCam, outLook) => {
      const isNarrow = container.clientWidth < 768;
      const clampedU = Math.max(0.0, Math.min(1.0, u));
      const backDelta = THREE.MathUtils.lerp(0.14, 0.11, clampedU);
      const camU = Math.max(0.0, clampedU - backDelta);

      const baseCam = trailCurve.getPointAt(camU);
      const wpPt = trailCurve.getPointAt(clampedU);

      if (clampedU < 0.03) {
        outCam.set(-16, waypointPositions[0].y + 9.5, 82 + (isNarrow ? 12 : 0));
        outLook.set(0, summitPos.y * 0.56, -18);
        return;
      }

      const camLift = isNarrow ? 8.2 : 6.4;
      outCam.set(baseCam.x, baseCam.y + camLift, baseCam.z + (isNarrow ? 10 : 5));

      const summitPull = THREE.MathUtils.smoothstep(clampedU, 0.12, 0.94);
      outLook.lerpVectors(wpPt, summitPos, 0.3 + summitPull * 0.5);
      outLook.y = THREE.MathUtils.lerp(wpPt.y + 3.6, summitPos.y - 1.5, summitPull);

      // Panoramic sunrise overlook from summit showcasing layered distant mountains
      if (clampedU > 0.92) {
        const sFactor = THREE.MathUtils.smoothstep(clampedU, 0.92, 1.0);
        const sCam = new THREE.Vector3(
          summitPos.x,
          summitPos.y + 6.5,
          summitPos.z + (isNarrow ? 34 : 26)
        );
        const sLook = new THREE.Vector3(summitPos.x, summitPos.y - 9.0, summitPos.z - 62);
        outCam.lerp(sCam, sFactor);
        outLook.lerp(sLook, sFactor);
      }

      const groundAtCam = getTerrainHeight(outCam.x, outCam.z);
      if (outCam.y < groundAtCam + 4.4) {
        outCam.y = groundAtCam + 4.4;
      }
    };

    computeTrailPose(curveU, smoothCamPos, smoothLookAt);
    camera.position.copy(smoothCamPos);
    camera.lookAt(smoothLookAt);

    const animate = (now) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - lastTime) * 0.001);
      lastTime = now;

      const t = now * 0.001;
      atmosUniforms.uTime.value = t;

      const step = stepRef.current;
      const goalU = waypointU[step];
      const followSpeed = prefersReduced ? 1.0 : Math.min(1.0, dt * 1.85);
      curveU += (goalU - curveU) * followSpeed;

      atmosUniforms.uProgress.value = curveU;
      trailMat.uniforms.uTrailProgress.value = Math.max(0.02, curveU);

      atmosUniforms.uFogColor.value.lerpColors(fogStart, fogEnd, curveU);
      atmosUniforms.uSkyPink.value.lerpColors(pinkStart, pinkEnd, curveU);
      atmosUniforms.uHorizon.value.lerpColors(horStart, horEnd, curveU);
      atmosUniforms.uSkyTop.value.lerpColors(topStart, topEnd, curveU);

      pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 3.0);
      pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 3.0);

      computeTrailPose(curveU, desiredCamPos, desiredLookAt);
      desiredCamPos.x += pointer.x * 1.5;
      desiredCamPos.y -= pointer.y * 0.6;

      const camSmooth = prefersReduced ? 1.0 : Math.min(1.0, dt * 3.4);
      smoothCamPos.lerp(desiredCamPos, camSmooth);
      smoothLookAt.lerp(desiredLookAt, camSmooth);

      camera.position.copy(smoothCamPos);
      camera.lookAt(smoothLookAt);

      if (!prefersReduced) {
        for (const c of clouds) {
          c.sprite.position.x += c.speed * dt;
          if (c.sprite.position.x > 120) c.sprite.position.x = -120;
        }

        for (const p of plumes) {
          const life = (p.phase + t * 0.16) % 1.0;
          p.sprite.position.set(
            summitPos.x + life * 30,
            summitPos.y + life * 3.4 + p.yOff,
            summitPos.z + Math.sin(life * 5 + t) * 1.4 + p.zOff
          );
          const sz = 4.5 + life * 16.5;
          p.sprite.scale.set(sz * 1.6, sz * 0.68, 1);
        }

        const arr = snowGeo.attributes.position.array;
        const windBoost = 1.0 + curveU * 1.15;
        for (let i = 0; i < snowCount; i++) {
          const xi = i * 3;
          const yi = xi + 1;
          arr[xi] += snowVel[i * 2] * dt * windBoost;
          arr[yi] -= snowVel[i * 2 + 1] * dt;
          if (arr[xi] > 85) arr[xi] = -85;
          if (arr[yi] < 6) arr[yi] = 96;
        }
        snowGeo.attributes.position.needsUpdate = true;

        const sArr = streakGeo.attributes.position.array;
        for (let i = 0; i < streakCount; i++) {
          const o = streakOrigins[i];
          o.x += o.speed * dt * windBoost;
          o.y -= o.speed * 0.28 * dt;
          if (o.x > 64) o.x = -64;
          if (o.y < 8) o.y = 92;
          const idx = i * 6;
          sArr[idx] = o.x;
          sArr[idx + 1] = o.y;
          sArr[idx + 2] = o.z;
          sArr[idx + 3] = o.x + o.len * 1.3;
          sArr[idx + 4] = o.y - o.len * 0.36;
          sArr[idx + 5] = o.z;
        }
        streakGeo.attributes.position.needsUpdate = true;

        for (const b of birds) {
          b.angle += b.speed * dt;
          b.mesh.position.set(
            SUMMIT_XZ[0] + Math.cos(b.angle) * b.radius,
            b.alt + Math.sin(t * 0.9 + b.angle) * 1.6,
            SUMMIT_XZ[1] + Math.sin(b.angle) * b.radius * 0.8
          );
          b.mesh.rotation.y = -b.angle;
          b.mesh.rotation.z = Math.sin(t * 2.8 + b.radius) * 0.28;
        }
      }

      renderer.render(scene, camera);

      // Project every 3D terrain waypoint into exact 2D screen coordinates for DOM anchors
      if (projectCbRef.current) {
        const w = container.clientWidth;
        const h = container.clientHeight;
        for (let i = 0; i < waypointPositions.length; i++) {
          const wp = waypointPositions[i];
          projVec.set(wp.x, wp.y + 1.8, wp.z);
          const dist = camera.position.distanceTo(projVec);
          projVec.project(camera);
          const sx = (projVec.x * 0.5 + 0.5) * w;
          const sy = (-projVec.y * 0.5 + 0.5) * h;
          const inFront = projVec.z >= -1 && projVec.z <= 1;
          const onScreen = sx > -40 && sx < w + 40 && sy > -40 && sy < h + 40;
          projectedList[i].x = sx;
          projectedList[i].y = sy;
          projectedList[i].dist = dist;
          projectedList[i].visible = inFront && onScreen;
        }
        projectCbRef.current(projectedList, w, h, curveU, waypointU[step]);
      }
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);

      skyGeo.dispose();
      skyMat.dispose();
      distantRanges.forEach((r) => {
        r.geo.dispose();
        r.mat.dispose();
      });
      terrainGeo.dispose();
      terrainMat.dispose();
      trailGeo.dispose();
      trailMat.dispose();
      lowerBoughGeo.dispose();
      upperBoughGeo.dispose();
      lowerTreeMat.dispose();
      upperTreeMat.dispose();
      boulderGeo.dispose();
      boulderMat.dispose();
      cloudTex.dispose();
      cloudMat.dispose();
      plumeTex.dispose();
      plumeMat.dispose();
      snowGeo.dispose();
      snowMat.dispose();
      snowTex.dispose();
      streakGeo.dispose();
      streakMat.dispose();
      birdGeo.dispose();
      birdMat.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglUnavailable) {
    return (
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 overflow-hidden"
        style={{
          background:
            "linear-gradient(180deg, #2b2654 0%, #6e5b96 34%, #e884a0 64%, #ffd270 100%)",
        }}
      >
        <svg
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMax slice"
          className="absolute inset-0 w-full h-full"
          fill="none"
        >
          <path
            d="M0 900 L0 560 L210 470 L390 520 L600 410 L820 490 L1060 390 L1280 480 L1440 430 L1440 900 Z"
            fill="#8a608f"
            fillOpacity="0.65"
          />
          <path
            d="M0 900 L0 680 L280 570 L500 610 L720 190 L940 600 L1180 520 L1440 660 L1440 900 Z"
            fill="#3b2f60"
            fillOpacity="0.9"
          />
          <path
            d="M0 900 L0 740 L310 610 L540 670 L720 260 L920 640 L1180 570 L1440 690 L1440 900 Z"
            fill="#1d1838"
          />
        </svg>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 w-full h-full bg-[var(--alpine-void)]"
    />
  );
}
