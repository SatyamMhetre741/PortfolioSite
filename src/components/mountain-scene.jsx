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

// Sharp power-ridged multifractal noise (knife-edge Himalayan arêtes & crags)
function ridgedFbm(x, z, octaves = 6) {
  let sum = 0;
  let amp = 0.56;
  let freq = 1.0;
  let weight = 1.0;

  for (let i = 0; i < octaves; i++) {
    let n = valueNoise(x * freq, z * freq);
    n = 1.0 - Math.abs(n * 2.0 - 1.0);
    n = Math.pow(n, 1.18) * wClamp(weight);
    weight = Math.min(1.0, Math.max(0.2, n * 1.7));
    sum += n * amp;
    freq *= 2.08;
    amp *= 0.48;
  }
  return sum;
}

function wClamp(v) {
  return Math.max(0.0, v);
}

function gauss(x, z, cx, cz, sx, sz, amp) {
  const dx = x - cx;
  const dz = z - cz;
  return amp * Math.exp(-((dx * dx) / (2 * sx * sx) + (dz * dz) / (2 * sz * sz)));
}

const PEAK_CENTER_XZ = [0, -40];
const SUMMIT_XZ = [-3, -39];

/**
 * Rough, sharp, snow-clad Himalayan massif:
 * - Broad walkable glacial pedestal
 * - Sharp star-ribbed Himalayan summit crest with gentler final ridge pitch (y ≈ 77.4)
 * - Surrounding outer peaks capped far lower (max ≈ 32)
 */
function getTerrainHeight(x, z) {
  const dx = x - PEAK_CENTER_XZ[0];
  const dz = z - PEAK_CENTER_XZ[1];
  const r = Math.hypot(dx, dz);
  const theta = Math.atan2(dz, dx);

  let h = 24.0 * Math.exp(-(r * r) / (2 * 60 * 60));
  h += 14.0 * Math.exp(-(r * r) / (2 * 34 * 34));

  // Star-ribbed Himalayan peak with a slightly smoothed summit crown
  const starRidges =
    0.86 +
    0.14 * Math.pow(Math.abs(Math.cos(theta * 2.0 + 0.35)), 1.6) +
    0.08 * Math.pow(Math.abs(Math.sin(theta * 3.0 - 0.6)), 2.0);
  h += 28.0 * Math.exp(-Math.pow(r / 31.0, 1.78)) * starRidges;

  // Flanking jagged sub-peaks
  h += gauss(x, z, -66, -12, 26, 22, 16.0);
  h += gauss(x, z, 68, -16, 28, 22, 17.5);
  h += gauss(x, z, -82, -84, 34, 28, 20.0);
  h += gauss(x, z, 84, -80, 34, 28, 19.5);

  const wx = x * 0.032 + 2.8;
  const wz = z * 0.032 + 6.9;
  const warpX = valueNoise(wx, wz) * 1.8 - 0.9;
  const warpZ = valueNoise(wx + 4.7, wz + 2.1) * 1.8 - 0.9;
  const crags = ridgedFbm(wx + warpX * 0.42, wz + warpZ * 0.42, 6);
  const rough = ridgedFbm(x * 0.135 - 1.9, z * 0.135 + 4.6, 4);
  const mask = Math.min(1.0, Math.max(0.22, h / 26.0));
  const capSmooth = 0.45 + 0.55 * Math.min(1.0, Math.max(0.0, (r - 2.0) / 14.0));
  h += (crags * (7.2 * mask + 1.6) + rough * (2.5 * mask + 0.5)) * capSmooth;

  if (r > 34 && h > 29.0) {
    const t = Math.min(1.0, (r - 34) / 22.0);
    h = h * (1 - t) + (29.0 + Math.tanh((h - 29.0) * 0.12) * 3.0) * t;
  }

  return h - 3.5;
}

// Organic mountaineering switchback route (authentic traverses & doglegs, NOT a perfect circle!)
const WAYPOINT_XZ = [
  [-44, 28],                    // 0: Base Camp (SW meadow, y ≈ 14.8)
  [-6, 21],                     // 1: Camp I · Experience (broad S traverse, y ≈ 25.2)
  [21, 1],                      // 2: Ridge II · SnapRoom (swing east, y ≈ 30.7)
  [3, -12],                     // 3: Ridge III · TripNest (switchback west onto glacier, y ≈ 49.5)
  [22, -26],                    // 4: Ridge IV · Project Archive (dogleg east onto rocky spur, y ≈ 51.6)
  [-15, -27],                   // 5: High Camp · Skills (long diagonal traverse west, y ≈ 57.9)
  [4, -32],                     // 6: North Ridge · CP & DSA (angled upper shoulder ramp, y ≈ 69.0)
  [SUMMIT_XZ[0], SUMMIT_XZ[1]], // 7: The Summit (climbable snowy crest, y ≈ 77.4 — dy just +8.4!)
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
 * Generates sweeping jagged distant Himalayan horizon ranges around 360°.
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
  segments = 280,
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
    const z = Math.sin(angle) * radius - 38;

    const p1 = ridgedFbm(
      Math.cos(angle) * 2.8 + seedOffset,
      Math.sin(angle) * 2.8 + seedOffset * 0.6,
      5
    );
    const p2 = ridgedFbm(
      Math.cos(angle) * 6.8 - seedOffset * 0.5,
      Math.sin(angle) * 6.8 + seedOffset * 1.1,
      4
    );

    const raw = p1 * 0.65 + p2 * 0.35;
    const peakY = minHeight + raw * (maxHeight - minHeight);

    positions.push(x, baseY, z);
    colors.push(colBot.r, colBot.g, colBot.b);

    positions.push(x, peakY, z);
    tmp.lerpColors(colBot, colTop, 0.5 + raw * 0.5);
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

  return { mesh: new THREE.Mesh(geo, mat), geo, mat };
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
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      50,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.5,
      880
    );

    const waypointPositions = WAYPOINT_XZ.map(([wx, wz]) => {
      return new THREE.Vector3(wx, getTerrainHeight(wx, wz), wz);
    });
    const summitPos = waypointPositions[waypointPositions.length - 1];

    // Smooth organic trail hugged tightly to the terrain (centripetal prevents overshoot loops/spikes!)
    const horizontalSpline = new THREE.CatmullRomCurve3(
      waypointPositions.map((p) => new THREE.Vector3(p.x, 0, p.z)),
      false,
      "centripetal",
      0.5
    );

    const TRAIL_SAMPLES = 220;
    const rawTrailY = [];
    const trailXZ = [];
    for (let i = 0; i <= TRAIL_SAMPLES; i++) {
      const t = i / TRAIL_SAMPLES;
      const p = horizontalSpline.getPoint(t);
      trailXZ.push(p);
      // Taper offset down near summit so the path never floats up into the sky!
      const summitTaper = 1.0 - THREE.MathUtils.smoothstep(t, 0.9, 1.0) * 0.72;
      rawTrailY.push(getTerrainHeight(p.x, p.z) + 0.34 * summitTaper);
    }

    // Gentle moving-average vertical smoothing to eliminate jagged vertical V spikes
    const trailPoints = trailXZ.map((p, i) => {
      let sum = 0;
      let count = 0;
      for (let k = -3; k <= 3; k++) {
        const idx = Math.max(0, Math.min(TRAIL_SAMPLES, i + k));
        sum += rawTrailY[idx];
        count++;
      }
      const avgY = sum / count;
      const safeY = Math.max(rawTrailY[i] - 0.12, avgY);
      return new THREE.Vector3(p.x, safeY, p.z);
    });
    const trailCurve = new THREE.CatmullRomCurve3(trailPoints, false, "centripetal", 0.5);

    const arcSamples = 480;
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

    // Pink · Yellow · Purple Himalayan sunrise palette
    const atmosUniforms = {
      uProgress: { value: waypointU[stepRef.current] },
      uTime: { value: 0 },
      uSunDir: { value: new THREE.Vector3(0.18, 0.24, -0.95).normalize() },
      uFogColor: { value: new THREE.Color("#886794") },
      uSkyTop: { value: new THREE.Color("#2b2654") },
      uSkyLavender: { value: new THREE.Color("#6e5b96") },
      uSkyPink: { value: new THREE.Color("#e884a0") },
      uHorizon: { value: new THREE.Color("#ffd270") },
      uSunGlow: { value: new THREE.Color("#ffe79e") },
      uSnowLight: { value: new THREE.Color("#fff5eb") },
      uSnowShadow: { value: new THREE.Color("#6d6ca6") },
    };

    // ------------------------------------------------------------
    // 1. PINK · YELLOW · PURPLE SUNRISE SKY DOME
    // ------------------------------------------------------------
    const skyGeo = new THREE.SphereGeometry(580, 40, 26);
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

          vec3 col = mix(uHorizon, uSkyPink, smoothstep(0.0, 0.17, up));
          col = mix(col, uSkyLavender, smoothstep(0.14, 0.37, up));
          col = mix(col, uSkyTop, smoothstep(0.32, 0.80, up));

          // Wispy sunlit pink/yellow dawn cloud bands
          float band1 = exp(-pow((d.y - 0.13) * 10.0, 2.0));
          float band2 = exp(-pow((d.y - 0.25) * 12.0, 2.0));
          float streak1 = sin(d.x * 16.0 + d.z * 5.0 + uTime * 0.06) * 0.5 + 0.5;
          float streak2 = cos(d.x * 9.0 - d.z * 11.0 - uTime * 0.04) * 0.5 + 0.5;
          col = mix(col, mix(uSkyPink, uHorizon, 0.58), band1 * streak1 * 0.36);
          col = mix(col, mix(uSkyPink, uSkyLavender, 0.32), band2 * streak2 * 0.28);

          // Radiant sunrise solar glow
          float sunDot = max(dot(d, normalize(uSunDir)), 0.0);
          float boost = mix(0.75, 1.25, uProgress);
          col += uSunGlow * pow(sunDot, 5.5) * 0.34 * boost;
          col += mix(uSkyPink, uSunGlow, 0.65) * pow(sunDot, 22.0) * 0.55 * boost;
          col += vec3(1.0, 0.96, 0.82) * smoothstep(0.9965, 0.9994, sunDot) * 1.15;

          // Subtle twinkling zenith stars fading higher up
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
    // 2. DISTANT SNOW-CAPPED HIMALAYAN HORIZON RANGES (3 Rings!)
    // ------------------------------------------------------------
    const distantRanges = [
      createDistantRangeMesh({
        radius: 185,
        baseY: -35,
        minHeight: 18,
        maxHeight: 58,
        seedOffset: 4.2,
        colorBottom: "#352c54",
        colorTop: "#9a82ab",
        opacity: 0.96,
      }),
      createDistantRangeMesh({
        radius: 268,
        baseY: -35,
        minHeight: 22,
        maxHeight: 68,
        seedOffset: 11.7,
        colorBottom: "#5c4878",
        colorTop: "#d49eb8",
        opacity: 0.88,
      }),
      createDistantRangeMesh({
        radius: 356,
        baseY: -35,
        minHeight: 24,
        maxHeight: 76,
        seedOffset: 19.3,
        colorBottom: "#8f6994",
        colorTop: "#f5c2b8",
        opacity: 0.74,
      }),
    ];
    distantRanges.forEach((r) => scene.add(r.mesh));

    // ------------------------------------------------------------
    // 3. ROUGH, SNOWY, SHARP HIMALAYAN MASSIF (240×240 High-Detail Grid)
    // ------------------------------------------------------------
    const TERRAIN_SIZE = 300;
    const TERRAIN_SEG = 240;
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
          for (int i = 0; i < 5; i++) {
            s += a * vnoise(p);
            p *= 2.18;
            a *= 0.5;
          }
          return s;
        }

        void main() {
          // Balanced faceted normal blend (0.62) — rugged rock without overly spiky shading
          vec3 facetN = normalize(cross(dFdx(vWorldPos), dFdy(vWorldPos)));
          vec3 n = normalize(mix(vSmoothNormal, facetN, 0.62));

          float h = vWorldPos.y;
          float slope = n.y;

          // Aggressive rough rock & wind-scoured snow micro-detail
          float micro = fbm(vWorldPos.xz * 0.34 + vWorldPos.y * 0.22);
          float crag = fbm(vWorldPos.xz * 1.15 - vWorldPos.y * 0.38);
          float grain = vnoise(vWorldPos.xz * 3.1);
          float strata = sin(h * 1.85 + micro * 5.2) * 0.5 + 0.5;

          // Dark jagged Himalayan slate/granite cliffs poking boldly through snowpack
          vec3 darkSlate = vec3(0.11, 0.11, 0.20);
          vec3 roughGranite = vec3(0.24, 0.22, 0.35);
          vec3 warmCrag = vec3(0.50, 0.36, 0.44);

          vec3 rock = mix(darkSlate, roughGranite, clamp(strata * 0.5 + crag * 0.65, 0.0, 1.0));
          float ndlRaw = max(dot(n, normalize(uSunDir)), 0.0);
          rock = mix(rock, warmCrag, ndlRaw * 0.42 * (0.5 + strata * 0.5));
          // Deepen micro crevice contrast for rugged tactile stone
          rock *= (0.68 + crag * 0.46 + grain * 0.14);

          // HEAVY SNOW COVERAGE across lower flanks, ledges, ridges & sharp upper spire!
          float snowBreak = (micro - 0.38) * 11.5 + (crag - 0.5) * 4.5;
          float lowSnow = smoothstep(11.5, 21.0, h + snowBreak) * smoothstep(0.32, 0.60, slope);
          float midSnow = smoothstep(24.0, 36.0, h + snowBreak * 0.7) * smoothstep(0.22, 0.50, slope);
          float highSnow = smoothstep(42.0, 62.0, h + snowBreak * 0.4) * smoothstep(0.14, 0.42, slope);
          float snowMask = clamp(max(max(lowSnow, midSnow), highSnow), 0.0, 1.0);

          // Crisp sunlit peach-white snow vs rich lavender-indigo snow shadows + icy glint
          float windDrift = 0.88 + fbm(vWorldPos.xz * 0.55) * 0.22;
          float sparkle = smoothstep(0.70, 0.92, vnoise(vWorldPos.xz * 4.2 + vWorldPos.y * 2.4));
          vec3 litSnow = mix(uSnowShadow, uSnowLight, smoothstep(0.02, 0.54, ndlRaw + 0.18)) * windDrift;
          litSnow += vec3(1.0, 0.95, 0.86) * sparkle * (0.14 + ndlRaw * 0.28);

          vec3 baseCol = mix(rock, litSnow, snowMask);

          // Keep faint topographic rock contours subtle under exposed stone only
          float contourStep = 3.5;
          float cPhase = abs(fract(h / contourStep - 0.5) - 0.5) / max(fwidth(h / contourStep), 0.001);
          float cLine = 1.0 - smoothstep(0.0, 1.2, cPhase);
          baseCol = mix(baseCol, vec3(0.92, 0.78, 0.90), cLine * 0.06 * (1.0 - snowMask));

          // Purple-lavender skylight + golden-pink sunrise lighting
          float hemi = n.y * 0.5 + 0.5;
          vec3 ambient = mix(vec3(0.20, 0.18, 0.34), mix(uSkyLavender, uSkyPink, 0.22) * 0.92, hemi);
          vec3 sunColor = mix(vec3(1.0, 0.76, 0.64), vec3(1.0, 0.88, 0.66), uProgress);
          vec3 lit = baseCol * (ambient * 0.78 + sunColor * ndlRaw * (1.12 + uProgress * 0.22));

          // Crisp sunlit snow rim alpenglow
          vec3 viewDir = normalize(cameraPosition - vWorldPos);
          float rim = pow(1.0 - max(dot(n, viewDir), 0.0), 2.4);
          lit += mix(uSkyPink, uSunGlow, 0.55) * rim * smoothstep(14.0, 72.0, h) * 0.44;

          // Atmospheric lavender-pink valley haze
          float dist = length(cameraPosition - vWorldPos);
          float distFog = 1.0 - exp(-pow(dist * mix(0.0064, 0.0048, uProgress), 1.42));
          float valleyFog = exp(-max(h - 12.0, 0.0) * 0.072) * 0.62;
          float fogAmt = clamp(max(distFog, valleyFog), 0.0, 0.86);

          vec3 valleyMistCol = mix(uFogColor, mix(uSkyPink, uSunGlow, 0.35), 0.34);
          vec3 finalCol = mix(lit, valleyMistCol, fogAmt);
          gl_FragColor = vec4(finalCol, 1.0);
        }
      `,
    });
    scene.add(new THREE.Mesh(terrainGeo, terrainMat));

    // ------------------------------------------------------------
    // 4. EXPEDITION TRAIL LINE (Sleek, grounded, fades softly at the summit)
    // ------------------------------------------------------------
    const trailGeo = new THREE.TubeGeometry(trailCurve, 300, 0.17, 8, false);
    const trailMat = new THREE.ShaderMaterial({
      uniforms: {
        uTrailProgress: { value: waypointU[stepRef.current] },
        uTime: atmosUniforms.uTime,
        uSummitFade: { value: stepRef.current === waypointPositions.length - 1 ? 0.22 : 1.0 },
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
        uniform float uSummitFade;
        varying vec2 vUv;

        void main() {
          float t = vUv.x;
          float climbed = 1.0 - smoothstep(uTrailProgress - 0.012, uTrailProgress + 0.012, t);
          float flow = 0.88 + 0.12 * sin(t * 78.0 - uTime * 2.8);

          // Softly taper off opacity at the very start and summit tip (no blunt floating tube cap!)
          float endFade = smoothstep(0.0, 0.018, t) * (1.0 - smoothstep(0.93, 0.995, t));

          vec3 climbedCol = vec3(1.0, 0.72, 0.28) * (1.28 * flow);
          float dash = step(0.42, fract(t * 68.0));
          vec3 aheadCol = vec3(0.95, 0.56, 0.78);

          vec3 col = mix(aheadCol, climbedCol, climbed);
          float alpha = mix(dash * 0.72, 0.92, climbed) * endFade * uSummitFade;

          if (alpha < 0.04) discard;
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
    scene.add(new THREE.Mesh(trailGeo, trailMat));

    // ------------------------------------------------------------
    // 5. SNOW-DUSTED ALPINE PINES + ROUGH JAGGED BOULDERS
    // ------------------------------------------------------------
    const rand = (() => {
      let seed = 211;
      return () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
      };
    })();

    const treeCount = 260;
    const lowerBoughGeo = new THREE.ConeGeometry(1.15, 2.7, 6);
    lowerBoughGeo.translate(0, 1.4, 0);
    const upperBoughGeo = new THREE.ConeGeometry(0.82, 2.4, 6);
    upperBoughGeo.translate(0, 2.95, 0);
    const lowerTreeMat = new THREE.MeshBasicMaterial({ color: "#1d2236" });
    // Soft snow-dusted upper boughs!
    const upperTreeMat = new THREE.MeshBasicMaterial({ color: "#9c99bd" });

    const lowerTrees = new THREE.InstancedMesh(lowerBoughGeo, lowerTreeMat, treeCount);
    const upperTrees = new THREE.InstancedMesh(upperBoughGeo, upperTreeMat, treeCount);
    const dummy = new THREE.Object3D();
    let placedTrees = 0;

    for (let attempt = 0; attempt < 1500 && placedTrees < treeCount; attempt++) {
      const ang = rand() * Math.PI * 2;
      const rad = 42 + rand() * 58;
      const tx = PEAK_CENTER_XZ[0] + Math.cos(ang) * rad;
      const tz = PEAK_CENTER_XZ[1] + Math.sin(ang) * rad;
      const ty = getTerrainHeight(tx, tz);
      if (ty < 4.5 || ty > 23.0) continue;

      let nearTrail = false;
      for (let i = 0; i < arcSamples; i += 6) {
        if (Math.hypot(tx - arcPoints[i].x, tz - arcPoints[i].z) < 5.0) {
          nearTrail = true;
          break;
        }
      }
      if (nearTrail) continue;

      const s = 0.65 + rand() * 1.1;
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

    // 220 rough jagged dark rock outcrops poking through the snowpack
    const rockCount = 220;
    const boulderGeo = new THREE.DodecahedronGeometry(1.05, 0);
    const boulderMat = new THREE.MeshBasicMaterial({ color: "#2d2647" });
    const boulders = new THREE.InstancedMesh(boulderGeo, boulderMat, rockCount);
    let placedRocks = 0;

    for (let attempt = 0; attempt < 1500 && placedRocks < rockCount; attempt++) {
      const ang = rand() * Math.PI * 2;
      const rad = 10 + rand() * 68;
      const rx = PEAK_CENTER_XZ[0] + Math.cos(ang) * rad;
      const rz = PEAK_CENTER_XZ[1] + Math.sin(ang) * rad;
      const ry = getTerrainHeight(rx, rz);
      if (ry < 16.0 || ry > 78.0) continue;

      let nearTrail = false;
      for (let i = 0; i < arcSamples; i += 8) {
        if (Math.hypot(rx - arcPoints[i].x, rz - arcPoints[i].z) < 3.6) {
          nearTrail = true;
          break;
        }
      }
      if (nearTrail) continue;

      dummy.position.set(rx, ry - 0.35, rz);
      dummy.rotation.set(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI);
      dummy.scale.set(0.55 + rand() * 1.65, 0.4 + rand() * 1.15, 0.55 + rand() * 1.45);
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
    for (let i = 0; i < 48; i++) {
      const sprite = new THREE.Sprite(cloudMat);
      sprite.position.set(
        (rand() - 0.5) * 260,
        28.0 + rand() * 14.0,
        -140 + rand() * 210
      );
      sprite.scale.set(36 + rand() * 54, 8 + rand() * 12, 1);
      scene.add(sprite);
      clouds.push({ sprite, speed: 1.4 + rand() * 2.5 });
    }

    // ------------------------------------------------------------
    // 7. SUMMIT BANNER WIND PLUME (blowing off y ≈ 92.8 pinnacle!)
    // ------------------------------------------------------------
    const plumeTex = createSoftTexture(64, 0.42, "255, 228, 218");
    const plumeMat = new THREE.SpriteMaterial({
      map: plumeTex,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
    });
    const plumes = [];
    for (let i = 0; i < 18; i++) {
      const s = new THREE.Sprite(plumeMat);
      s.position.copy(summitPos);
      scene.add(s);
      plumes.push({ sprite: s, phase: i / 18, yOff: (rand() - 0.5) * 1.4, zOff: (rand() - 0.5) * 1.8 });
    }

    // ------------------------------------------------------------
    // 8. LIVE SNOWFALL + WIND-DRIVEN SPINDRIFT
    // ------------------------------------------------------------
    const snowTex = createSoftTexture(32, 0.94, "255, 248, 246");
    const snowCount = 520;
    const snowPos = new Float32Array(snowCount * 3);
    const snowVel = new Float32Array(snowCount * 2);
    for (let i = 0; i < snowCount; i++) {
      snowPos[i * 3] = (Math.random() - 0.5) * 190;
      snowPos[i * 3 + 1] = 10 + Math.random() * 108;
      snowPos[i * 3 + 2] = -95 + Math.random() * 185;
      snowVel[i * 2] = 2.0 + Math.random() * 4.5;
      snowVel[i * 2 + 1] = 1.2 + Math.random() * 2.9;
    }
    const snowGeo = new THREE.BufferGeometry();
    snowGeo.setAttribute("position", new THREE.BufferAttribute(snowPos, 3));
    const snowMat = new THREE.PointsMaterial({
      size: 0.82,
      map: snowTex,
      transparent: true,
      opacity: 0.68,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    scene.add(new THREE.Points(snowGeo, snowMat));

    const streakCount = 95;
    const streakPositions = new Float32Array(streakCount * 6);
    const streakOrigins = [];
    for (let i = 0; i < streakCount; i++) {
      streakOrigins.push({
        x: (Math.random() - 0.5) * 150,
        y: 12 + Math.random() * 102,
        z: -80 + Math.random() * 155,
        speed: 15 + Math.random() * 14,
        len: 2.0 + Math.random() * 2.6,
      });
    }
    const streakGeo = new THREE.BufferGeometry();
    streakGeo.setAttribute("position", new THREE.BufferAttribute(streakPositions, 3));
    const streakMat = new THREE.LineBasicMaterial({
      color: "#ffedf4",
      transparent: true,
      opacity: 0.24,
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
        radius: 26 + rand() * 24,
        alt: 68 + rand() * 28,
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

    const fogStart = new THREE.Color("#795d8f");
    const fogEnd = new THREE.Color("#a8789e");
    const pinkStart = new THREE.Color("#d9789d");
    const pinkEnd = new THREE.Color("#f59393");
    const horStart = new THREE.Color("#f7be72");
    const horEnd = new THREE.Color("#ffe38a");
    const topStart = new THREE.Color("#241f4c");
    const topEnd = new THREE.Color("#3c2f6e");

    let curveU = waypointU[stepRef.current];
    let smoothTravel = 0;
    let smoothFov = 50;
    let lastTime = performance.now();
    let rafId = 0;

    const desiredCamPos = new THREE.Vector3();
    const desiredLookAt = new THREE.Vector3();
    const smoothCamPos = new THREE.Vector3();
    const smoothLookAt = new THREE.Vector3();
    const projVec = new THREE.Vector3();
    const outRadial = new THREE.Vector3();
    const projectedList = waypointPositions.map(() => ({
      x: 0,
      y: 0,
      visible: false,
      dist: 0,
    }));

    // Dynamic zoom: pulls back & lifts while travelling the path, swoops closer onto checkpoints 1..6,
    // and preserves exact framing/zoom at the Summit (and Base Camp opening vista).
    const computeTrailPose = (u, travelAmt, outCam, outLook) => {
      const isNarrow = container.clientWidth < 768;
      const clampedU = Math.max(0.0, Math.min(1.0, u));
      const backDelta =
        THREE.MathUtils.lerp(0.08, 0.055, clampedU) + travelAmt * 0.045;
      const camU = Math.max(0.0, clampedU - backDelta);

      const baseCam = trailCurve.getPointAt(camU);
      const wpPt = trailCurve.getPointAt(clampedU);

      // Compute outward radial direction away from the central mountain spire
      outRadial.set(baseCam.x - PEAK_CENTER_XZ[0], 0, baseCam.z - PEAK_CENTER_XZ[1]);
      if (outRadial.lengthSq() < 0.001) outRadial.set(0, 0, 1);
      outRadial.normalize();

      if (clampedU < 0.025) {
        // Grand SW Base Camp vista showcasing the mountain peak & sweeping trail
        const push = isNarrow ? 18 : 0;
        outCam.set(-58 - push * 0.6, waypointPositions[0].y + 13.5, 48 + push * 0.7);
        outLook.set(2, summitPos.y * 0.56, -24);
        return;
      }

      // Settled closer onto each checkpoint; zoomed out gracefully while travelling along the path
      const settledRadial = THREE.MathUtils.lerp(
        isNarrow ? 17 : 10.5,
        isNarrow ? 14 : 8.0,
        clampedU
      );
      const settledLift = THREE.MathUtils.lerp(isNarrow ? 8.2 : 6.4, 5.5, clampedU);
      const radialPush = settledRadial + travelAmt * 12.5;
      const lift = settledLift + travelAmt * 5.8;

      outCam.set(
        baseCam.x + outRadial.x * radialPush,
        baseCam.y + lift,
        baseCam.z + outRadial.z * radialPush
      );

      // Aim smoothly across the approaching checkpoint toward the ridge/summit ahead
      const summitPull = THREE.MathUtils.smoothstep(clampedU, 0.08, 0.94);
      outLook.lerpVectors(wpPt, summitPos, 0.28 + summitPull * 0.52);
      outLook.y = THREE.MathUtils.lerp(wpPt.y + 3.6, summitPos.y - 2.0, summitPull);

      // Final Summit panorama: keep exact existing zoom/framing facing straight into the sunrise
      if (clampedU > 0.9) {
        const sFactor = THREE.MathUtils.smoothstep(clampedU, 0.9, 1.0);
        const sDist = isNarrow ? 34 : 28;
        const sCam = new THREE.Vector3(
          summitPos.x - 4,
          summitPos.y + 7.5,
          summitPos.z + sDist
        );
        const sLook = new THREE.Vector3(
          summitPos.x + 6,
          summitPos.y + 2.5,
          summitPos.z - 44
        );
        outCam.lerp(sCam, sFactor);
        outLook.lerp(sLook, sFactor);
      }

      // Strictly keep camera safely above rough rock ridges
      const groundAtCam = getTerrainHeight(outCam.x, outCam.z);
      if (outCam.y < groundAtCam + 5.2) {
        outCam.y = groundAtCam + 5.2;
      }
    };

    computeTrailPose(curveU, 0, smoothCamPos, smoothLookAt);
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
      const followSpeed = prefersReduced ? 1.0 : Math.min(1.0, dt * 1.75);
      curveU += (goalU - curveU) * followSpeed;

      // Measure how actively we're travelling between checkpoints (0 settled -> 1 mid-transit)
      const isSummit = step === waypointPositions.length - 1;
      const rawTravel = prefersReduced
        ? 0
        : Math.min(1.0, Math.abs(goalU - curveU) / 0.09);
      smoothTravel += (rawTravel - smoothTravel) * Math.min(1.0, dt * 4.5);

      atmosUniforms.uProgress.value = curveU;
      trailMat.uniforms.uTrailProgress.value = Math.max(0.02, curveU);
      // Softly fade the trail down once standing on the summit overlook so nothing pokes behind the text
      const targetSummitFade = isSummit ? 0.22 : 1.0;
      trailMat.uniforms.uSummitFade.value +=
        (targetSummitFade - trailMat.uniforms.uSummitFade.value) * Math.min(1.0, dt * 3.5);

      atmosUniforms.uFogColor.value.lerpColors(fogStart, fogEnd, curveU);
      atmosUniforms.uSkyPink.value.lerpColors(pinkStart, pinkEnd, curveU);
      atmosUniforms.uHorizon.value.lerpColors(horStart, horEnd, curveU);
      atmosUniforms.uSkyTop.value.lerpColors(topStart, topEnd, curveU);

      pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 3.0);
      pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 3.0);

      computeTrailPose(curveU, smoothTravel, desiredCamPos, desiredLookAt);
      desiredCamPos.x += pointer.x * 1.6;
      desiredCamPos.y -= pointer.y * 0.65;

      const camSmooth = prefersReduced ? 1.0 : Math.min(1.0, dt * 3.2);
      smoothCamPos.lerp(desiredCamPos, camSmooth);
      smoothLookAt.lerp(desiredLookAt, camSmooth);

      // Subtle dynamic FOV: wider while travelling path, slightly tighter on checkpoints 1..6, unchanged (50°) on Base & Summit
      const settledFov = step === 0 || isSummit ? 50.0 : 45.5;
      const targetFov = THREE.MathUtils.lerp(settledFov, 56.5, smoothTravel);
      if (Math.abs(targetFov - smoothFov) > 0.02) {
        smoothFov += (targetFov - smoothFov) * Math.min(1.0, dt * 3.8);
        camera.fov = smoothFov;
        camera.updateProjectionMatrix();
      }

      camera.position.copy(smoothCamPos);
      camera.lookAt(smoothLookAt);

      if (!prefersReduced) {
        for (const c of clouds) {
          c.sprite.position.x += c.speed * dt;
          if (c.sprite.position.x > 135) c.sprite.position.x = -135;
        }

        for (const p of plumes) {
          const life = (p.phase + t * 0.16) % 1.0;
          p.sprite.position.set(
            summitPos.x + life * 34,
            summitPos.y + life * 3.6 + p.yOff,
            summitPos.z + Math.sin(life * 5 + t) * 1.6 + p.zOff
          );
          const sz = 5.0 + life * 17.5;
          p.sprite.scale.set(sz * 1.6, sz * 0.68, 1);
        }

        const arr = snowGeo.attributes.position.array;
        const windBoost = 1.0 + curveU * 1.15;
        for (let i = 0; i < snowCount; i++) {
          const xi = i * 3;
          const yi = xi + 1;
          arr[xi] += snowVel[i * 2] * dt * windBoost;
          arr[yi] -= snowVel[i * 2 + 1] * dt;
          if (arr[xi] > 95) arr[xi] = -95;
          if (arr[yi] < 8) arr[yi] = 118;
        }
        snowGeo.attributes.position.needsUpdate = true;

        const sArr = streakGeo.attributes.position.array;
        for (let i = 0; i < streakCount; i++) {
          const o = streakOrigins[i];
          o.x += o.speed * dt * windBoost;
          o.y -= o.speed * 0.28 * dt;
          if (o.x > 75) o.x = -75;
          if (o.y < 10) o.y = 114;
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
            PEAK_CENTER_XZ[0] + Math.cos(b.angle) * b.radius,
            b.alt + Math.sin(t * 0.9 + b.angle) * 1.8,
            PEAK_CENTER_XZ[1] + Math.sin(b.angle) * b.radius * 0.85
          );
          b.mesh.rotation.y = -b.angle;
          b.mesh.rotation.z = Math.sin(t * 2.8 + b.radius) * 0.28;
        }
      }

      renderer.render(scene, camera);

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
            "linear-gradient(180deg, #2b2654 0%, #6e5b96 36%, #e884a0 68%, #ffd270 100%)",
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
            d="M0 900 L0 680 L280 570 L500 610 L720 140 L940 600 L1180 520 L1440 660 L1440 900 Z"
            fill="#3b2f60"
            fillOpacity="0.9"
          />
          <path
            d="M0 900 L0 740 L310 610 L540 670 L720 200 L920 640 L1180 570 L1440 690 L1440 900 Z"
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
