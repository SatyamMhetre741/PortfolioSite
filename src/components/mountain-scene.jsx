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

// 6-octave ridged multifractal alpine noise (crisp carved gullies & arêtes)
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
 * - Broad, gentle rolling meadow & glacial approach (7.6°–9.7° across lower 50%)
 * - Steady rocky ridge shoulder (22°–23°)
 * - Dramatic steep summit horn erupting at the final pitch (51.9°, y ≈ 70.2!)
 * - Surrounding distant range strictly capped below y ≈ 30 (40+ units lower)
 */
function getTerrainHeight(x, z) {
  // Broad gentle valley & walkable glacial approach
  let h = gauss(x, z, 0, 22, 54, 48, 12.0);
  h += gauss(x, z, 0, -4, 44, 38, 14.5);
  h += gauss(x, z, 0, -24, 32, 26, 12.0);

  // Steep dramatic summit horn at the final push
  h += gauss(x, z, 0, -42, 13.5, 11.5, 31.0);
  h += gauss(x, z, 0, -42, 6.2, 6.0, 10.5);

  // Lower surrounding mountain ranges framing the horizon
  h += gauss(x, z, -68, -14, 32, 30, 16.0);
  h += gauss(x, z, 70, -18, 34, 28, 17.5);
  h += gauss(x, z, -88, -88, 42, 34, 21.0);
  h += gauss(x, z, 22, -108, 46, 34, 19.5);
  h += gauss(x, z, 92, -84, 38, 32, 20.5);

  // Domain-warped rugged geological detail (gullies, ribs, crags)
  const wx = x * 0.028 + 3.1;
  const wz = z * 0.028 + 7.4;
  const warpX = valueNoise(wx, wz) * 1.4 - 0.7;
  const warpZ = valueNoise(wx + 5.2, wz + 1.3) * 1.4 - 0.7;
  const macro = ridgedFbm(wx + warpX * 0.35, wz + warpZ * 0.35, 6);
  const fine = ridgedFbm(x * 0.11 - 2.3, z * 0.11 + 5.7, 3);
  const mask = Math.min(1.0, Math.max(0.16, h / 28.0));
  h += macro * (6.2 * mask + 1.6);
  h += fine * (1.8 * mask);

  // Hard radial outer ceiling so Summit is indisputably the highest peak
  const d = Math.hypot(x, z + 42);
  if (d > 30 && h > 27.0) {
    const t = Math.min(1.0, (d - 30) / 24.0);
    h = h * (1 - t) + (27.0 + Math.tanh((h - 27.0) * 0.12) * 2.5) * t;
  }

  return h - 3.0;
}

// 7 switchback waypoints: gentle lower approach → moderate ridge → steep summit horn!
const WAYPOINT_XZ = [
  [-18, 54],          // 0: Base Camp (y ≈ 13.4)
  [16, 35],           // 1: Camp I · Experience (y ≈ 20.0, 9.7° grade)
  [-16, 17],          // 2: Ridge II · Projects (y ≈ 25.1, 7.9° grade)
  [14, 0],            // 3: Ridge III · Published Paper (y ≈ 29.7, 7.6° grade)
  [-11, -15],         // 4: Ridge IV · All Project Links (y ≈ 41.8, 22.5° grade)
  [8, -29],           // 5: High Camp · Skills & Credentials (y ≈ 51.8, 23.0° grade)
  [SUMMIT_XZ[0], SUMMIT_XZ[1]], // 6: The Summit (y ≈ 70.2, steep 51.9° final push!)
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

export function MountainScene({ activeStep = 0 }) {
  const containerRef = useRef(null);
  const stepRef = useRef(activeStep);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  useEffect(() => {
    stepRef.current = activeStep;
  }, [activeStep]);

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
    renderer.toneMappingExposure = 1.16;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      50,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.5,
      620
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

    // Exact arc-length parameter u ∈ [0, 1] for each waypoint beacon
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

    const atmosUniforms = {
      uProgress: { value: waypointU[stepRef.current] },
      uTime: { value: 0 },
      uSunDir: { value: new THREE.Vector3(0.24, 0.2, -0.95).normalize() },
      uFogColor: { value: new THREE.Color("#42588c") },
      uSkyTop: { value: new THREE.Color("#091433") },
      uSkyMid: { value: new THREE.Color("#263f77") },
      uSkyRose: { value: new THREE.Color("#9e5676") },
      uHorizon: { value: new THREE.Color("#ffbf78") },
      uSunGlow: { value: new THREE.Color("#ffd494") },
      uSnowLight: { value: new THREE.Color("#fff3e2") },
      uSnowShadow: { value: new THREE.Color("#4c79ad") },
    };

    // ------------------------------------------------------------
    // 1. DRAMATIC SUNRISE ALPINE SKY DOME
    // ------------------------------------------------------------
    const skyGeo = new THREE.SphereGeometry(420, 36, 24);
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
        uniform vec3 uSkyMid;
        uniform vec3 uSkyRose;
        uniform vec3 uHorizon;
        uniform vec3 uSunGlow;
        uniform float uProgress;
        uniform float uTime;
        varying vec3 vDir;

        void main() {
          vec3 d = normalize(vDir);
          float up = clamp(d.y, 0.0, 1.0);

          vec3 col = mix(uHorizon, uSkyRose, smoothstep(0.0, 0.18, up));
          col = mix(col, uSkyMid, smoothstep(0.14, 0.42, up));
          col = mix(col, uSkyTop, smoothstep(0.36, 0.88, up));

          // Subtle shimmering dawn cirrus clouds
          float cloudBand = exp(-pow((d.y - 0.12) * 8.5, 2.0));
          float cloudWave = sin(d.x * 11.0 + uTime * 0.07) * cos(d.z * 7.0 - uTime * 0.04) * 0.5 + 0.5;
          col = mix(col, mix(uSkyRose, uSunGlow, 0.55), cloudBand * cloudWave * 0.24);

          // Radiant sun disc & golden Mie halo behind the summit horn
          float sunDot = max(dot(d, normalize(uSunDir)), 0.0);
          float strength = mix(0.68, 1.18, uProgress);
          col += uSunGlow * pow(sunDot, 7.0) * 0.36 * strength;
          col += uSunGlow * pow(sunDot, 42.0) * 0.65 * strength;
          col += vec3(1.0, 0.96, 0.88) * smoothstep(0.9968, 0.9994, sunDot) * 1.15;

          // Subtle twinkling zenith stars
          float starMask = smoothstep(0.32, 0.72, up) * (1.0 - uProgress * 0.35);
          vec2 sg = floor(d.xz / max(0.15, d.y) * 135.0);
          float rnd = fract(sin(dot(sg, vec2(127.1, 311.7))) * 43758.5453);
          float twinkle = 0.65 + 0.35 * sin(uTime * (1.5 + rnd * 3.0) + rnd * 20.0);
          col += vec3(0.92, 0.95, 1.0) * step(0.994, rnd) * starMask * twinkle * 0.85;

          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    scene.add(new THREE.Mesh(skyGeo, skyMat));

    // ------------------------------------------------------------
    // 2. HIGH-DETAIL SCULPTED TERRAIN (220×220 Grid + Rock Strata Shader)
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
        uniform vec3 uSkyRose;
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

          // Procedural rock micro-detail, stratified cliff bands & alpine scree texture
          float micro = fbm(vWorldPos.xz * 0.24 + vWorldPos.y * 0.14);
          float grain = fbm(vWorldPos.xz * 0.85);
          float strata = sin(h * 1.45 + micro * 3.8) * 0.5 + 0.5;

          // Lower alpine meadow / pine moss -> scree granite -> steep basalt cliffs
          vec3 pineMoss = mix(vec3(0.055, 0.165, 0.16), vec3(0.11, 0.24, 0.20), micro);
          vec3 meadowTundra = mix(vec3(0.14, 0.22, 0.22), vec3(0.24, 0.28, 0.30), micro);
          vec3 darkCliff = vec3(0.095, 0.13, 0.225);
          vec3 midGranite = vec3(0.23, 0.27, 0.365);
          vec3 warmCliff = vec3(0.47, 0.37, 0.39);

          // Blend rock strata + crevice AO based on micro noise & steepness
          vec3 rock = mix(darkCliff, midGranite, clamp(strata * 0.48 + micro * 0.55, 0.0, 1.0));
          float ndlRaw = max(dot(n, normalize(uSunDir)), 0.0);
          rock = mix(rock, warmCliff, ndlRaw * 0.44 * (0.6 + strata * 0.4));
          rock *= (0.82 + grain * 0.32); // crisp micro rock grain

          // Smooth organic lower vegetation -> rocky scree transition
          vec3 ground = mix(pineMoss, meadowTundra, smoothstep(11.0, 21.0, h + micro * 4.0));
          vec3 baseCol = mix(ground, rock, smoothstep(16.0, 27.0, h + (1.0 - slope) * 14.0));
          // Expose granite rock on steep walls everywhere
          baseCol = mix(baseCol, rock, smoothstep(0.84, 0.58, slope));

          // Detailed snowfields broken organically by noise & wind-scoured rock ridges
          float snowBreak = (micro - 0.35) * 9.0;
          float snowLine = smoothstep(23.0, 35.0, h + snowBreak) * smoothstep(0.42, 0.74, slope);
          float upperSnow = smoothstep(41.0, 56.0, h + snowBreak * 0.7) * smoothstep(0.24, 0.58, slope);
          float snowMask = clamp(max(snowLine, upperSnow), 0.0, 1.0);

          // Warm golden sunlit snow vs crisp sapphire shadowed snow + tiny ice sparkle
          float sparkle = smoothstep(0.76, 0.94, vnoise(vWorldPos.xz * 3.4 + vWorldPos.y * 1.9));
          vec3 litSnow = mix(uSnowShadow, uSnowLight, smoothstep(0.02, 0.62, ndlRaw + 0.16));
          litSnow += vec3(1.0, 0.95, 0.85) * sparkle * ndlRaw * 0.22;
          baseCol = mix(baseCol, litSnow, snowMask);

          // Subtle etched topographic survey contours on lower/mid rocky slopes
          float contourStep = 3.2;
          float cPhase = abs(fract(h / contourStep - 0.5) - 0.5) / max(fwidth(h / contourStep), 0.001);
          float cLine = 1.0 - smoothstep(0.0, 1.25, cPhase);
          baseCol = mix(baseCol, vec3(0.68, 0.86, 1.0), cLine * 0.075 * (1.0 - snowMask * 0.75));

          // Lighting: crisp directional dawn key + cool cobalt skylight fill + alpenglow rim
          float hemi = n.y * 0.5 + 0.5;
          vec3 ambient = mix(vec3(0.09, 0.14, 0.28), vec3(0.44, 0.56, 0.80), hemi);
          vec3 sunColor = mix(vec3(1.0, 0.74, 0.48), vec3(1.0, 0.82, 0.58), uProgress);
          vec3 lit = baseCol * (ambient * 0.78 + sunColor * ndlRaw * (1.05 + uProgress * 0.24));

          vec3 viewDir = normalize(cameraPosition - vWorldPos);
          float rim = pow(1.0 - max(dot(n, viewDir), 0.0), 2.8);
          lit += mix(uSkyRose, uSunGlow, 0.65) * rim * smoothstep(14.0, 58.0, h) * 0.34;

          // Layered distance haze + valley cloud-sea fog
          float dist = length(cameraPosition - vWorldPos);
          float distFog = 1.0 - exp(-pow(dist * mix(0.0072, 0.0054, uProgress), 1.45));
          float valleyFog = exp(-max(h - 11.0, 0.0) * 0.072) * 0.68;
          float fogAmt = clamp(max(distFog, valleyFog), 0.0, 0.92);

          vec3 valleyMistCol = mix(uFogColor, uSkyRose * 0.85 + vec3(0.18, 0.14, 0.22), 0.35);
          vec3 finalCol = mix(lit, valleyMistCol, fogAmt);
          gl_FragColor = vec4(finalCol, 1.0);
        }
      `,
    });
    scene.add(new THREE.Mesh(terrainGeo, terrainMat));

    // ------------------------------------------------------------
    // 3. GLOWING EXPEDITION TRAIL (Follows Every Gentle Switchback + Steep Horn)
    // ------------------------------------------------------------
    const trailGeo = new THREE.TubeGeometry(trailCurve, 260, 0.28, 8, false);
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
          float flow = 0.82 + 0.18 * sin(t * 78.0 - uTime * 3.8);

          vec3 climbedCol = vec3(1.0, 0.66, 0.28) * (1.45 * flow);
          float dash = step(0.4, fract(t * 64.0 - uTime * 0.14));
          vec3 aheadCol = vec3(0.62, 0.90, 1.0);

          vec3 col = mix(aheadCol, climbedCol, climbed);
          float alpha = mix(dash * 0.72, 0.98, climbed);

          if (alpha < 0.05) discard;
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
    scene.add(new THREE.Mesh(trailGeo, trailMat));

    // ------------------------------------------------------------
    // 4. WAYPOINT CAIRN BEACONS + SUMMIT LIGHTHOUSE SHAFT
    // ------------------------------------------------------------
    const beaconGeos = [];
    const beaconMats = [];
    const beaconNodes = [];

    const poleGeo = new THREE.CylinderGeometry(0.06, 0.09, 2.3, 6);
    const gemGeo = new THREE.OctahedronGeometry(0.48, 0);
    const ringGeo = new THREE.RingGeometry(0.85, 1.18, 32);
    ringGeo.rotateX(-Math.PI / 2);
    const beamGeo = new THREE.CylinderGeometry(0.18, 1.25, 28, 16, 1, true);
    beamGeo.translate(0, 14, 0);
    beaconGeos.push(poleGeo, gemGeo, ringGeo, beamGeo);

    waypointPositions.forEach((wp, i) => {
      const g = new THREE.Group();
      const isSummit = i === waypointPositions.length - 1;
      const scale = isSummit ? 1.85 : 1.05;
      g.position.set(wp.x, wp.y + 0.15, wp.z);

      const poleMat = new THREE.MeshBasicMaterial({
        color: isSummit ? "#ffd08a" : "#e3eef8",
        transparent: true,
        opacity: 0.85,
      });
      const gemMat = new THREE.MeshBasicMaterial({
        color: i === stepRef.current ? "#ffb054" : "#9ed8ff",
      });
      const ringMat = new THREE.MeshBasicMaterial({
        color: "#ff9f4a",
        transparent: true,
        opacity: i === stepRef.current ? 0.9 : 0.0,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      beaconMats.push(poleMat, gemMat, ringMat);

      const pole = new THREE.Mesh(poleGeo, poleMat);
      pole.position.y = 1.15 * scale;
      pole.scale.setScalar(scale);
      g.add(pole);

      const gem = new THREE.Mesh(gemGeo, gemMat);
      gem.position.y = 2.65 * scale;
      gem.scale.setScalar(scale);
      g.add(gem);

      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.y = 0.35;
      ring.scale.setScalar(scale);
      g.add(ring);

      if (isSummit) {
        const beamMat = new THREE.MeshBasicMaterial({
          color: "#ffc070",
          transparent: true,
          opacity: 0.22,
          side: THREE.DoubleSide,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        });
        beaconMats.push(beamMat);
        const beam = new THREE.Mesh(beamGeo, beamMat);
        beam.position.y = 2.0;
        g.add(beam);
      }

      beaconNodes.push({ gem, ring, ringMat, gemMat, scale, isSummit });
      scene.add(g);
    });

    // ------------------------------------------------------------
    // 5. DETAILED TWO-TIER ALPINE PINES + GRANITE BOULDERS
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
    const lowerTreeMat = new THREE.MeshBasicMaterial({ color: "#0b2223" });
    const upperTreeMat = new THREE.MeshBasicMaterial({ color: "#143536" });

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

    // Scattered alpine granite boulders along mid/upper ridges for tactile rocky detail
    const rockCount = 150;
    const boulderGeo = new THREE.DodecahedronGeometry(0.95, 0);
    const boulderMat = new THREE.MeshBasicMaterial({ color: "#28334e" });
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

      const sx = 0.5 + rand() * 1.4;
      const sy = 0.35 + rand() * 0.9;
      const sz = 0.5 + rand() * 1.3;
      dummy.position.set(rx, ry - 0.25, rz);
      dummy.rotation.set(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI);
      dummy.scale.set(sx, sy, sz);
      dummy.updateMatrix();
      boulders.setMatrixAt(placedRocks, dummy.matrix);
      placedRocks++;
    }
    boulders.count = placedRocks;
    boulders.instanceMatrix.needsUpdate = true;
    scene.add(boulders);

    // ------------------------------------------------------------
    // 6. DRIFTING CLOUD SEA (Mid-Altitude Sea Below Upper Horn)
    // ------------------------------------------------------------
    const cloudTex = createSoftTexture(128, 0.34, "244, 212, 224");
    const cloudMat = new THREE.SpriteMaterial({
      map: cloudTex,
      transparent: true,
      opacity: 0.44,
      depthWrite: false,
    });
    const clouds = [];
    for (let i = 0; i < 44; i++) {
      const sprite = new THREE.Sprite(cloudMat);
      const cx = (rand() - 0.5) * 220;
      const cy = 24.5 + rand() * 11.5;
      const cz = -115 + rand() * 185;
      const sx = 34 + rand() * 52;
      const sy = 8 + rand() * 11;
      sprite.position.set(cx, cy, cz);
      sprite.scale.set(sx, sy, 1);
      scene.add(sprite);
      clouds.push({ sprite, speed: 1.4 + rand() * 2.5 });
    }

    // ------------------------------------------------------------
    // 7. SUMMIT BANNER WIND PLUME
    // ------------------------------------------------------------
    const plumeTex = createSoftTexture(64, 0.4, "255, 234, 216");
    const plumeMat = new THREE.SpriteMaterial({
      map: plumeTex,
      transparent: true,
      opacity: 0.48,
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
    // 8. LIVE SNOWFALL + WIND-DRIVEN SPINDRIFT STREAKS
    // ------------------------------------------------------------
    const snowTex = createSoftTexture(32, 0.95, "255, 255, 255");
    const snowCount = 460;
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
      color: "#dcedff",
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
    const birdMat = new THREE.MeshBasicMaterial({ color: "#111a30", side: THREE.DoubleSide });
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

    const fogStart = new THREE.Color("#42588c");
    const fogEnd = new THREE.Color("#73668e");
    const roseStart = new THREE.Color("#8a4f78");
    const roseEnd = new THREE.Color("#c96b6e");
    const horStart = new THREE.Color("#f0a66e");
    const horEnd = new THREE.Color("#ffd896");

    let curveU = waypointU[stepRef.current];
    let lastTime = performance.now();
    let rafId = 0;

    const desiredCamPos = new THREE.Vector3();
    const desiredLookAt = new THREE.Vector3();
    const smoothCamPos = new THREE.Vector3();
    const smoothLookAt = new THREE.Vector3();
    const activeGemColor = new THREE.Color("#ffb054");
    const visitedGemColor = new THREE.Color("#ff8f3a");
    const aheadGemColor = new THREE.Color("#9ed8ff");

    const computeTrailPose = (u, outCam, outLook) => {
      const isNarrow = container.clientWidth < 768;
      const clampedU = Math.max(0.0, Math.min(1.0, u));
      const backDelta = THREE.MathUtils.lerp(0.14, 0.11, clampedU);
      const camU = Math.max(0.0, clampedU - backDelta);

      const baseCam = trailCurve.getPointAt(camU);
      const wpPt = trailCurve.getPointAt(clampedU);

      if (clampedU < 0.03) {
        // Grand Base Camp vista showing gentle sweeping trail ascending toward steep summit horn
        outCam.set(-16, waypointPositions[0].y + 9.5, 82 + (isNarrow ? 12 : 0));
        outLook.set(0, summitPos.y * 0.56, -18);
        return;
      }

      const camLift = isNarrow ? 8.2 : 6.4;
      outCam.set(baseCam.x, baseCam.y + camLift, baseCam.z + (isNarrow ? 10 : 5));

      // Frame waypoint trail beacon cleanly while lifting eyes toward the steep summit horn
      const summitPull = THREE.MathUtils.smoothstep(clampedU, 0.12, 0.94);
      outLook.lerpVectors(wpPt, summitPos, 0.3 + summitPull * 0.5);
      outLook.y = THREE.MathUtils.lerp(wpPt.y + 3.6, summitPos.y - 1.5, summitPull);

      // Dramatic summit overlook looking across clouds and lower range far below
      if (clampedU > 0.92) {
        const sFactor = THREE.MathUtils.smoothstep(clampedU, 0.92, 1.0);
        const sCam = new THREE.Vector3(summitPos.x, summitPos.y + 6.5, summitPos.z + (isNarrow ? 34 : 26));
        const sLook = new THREE.Vector3(summitPos.x, summitPos.y - 12.0, summitPos.z - 46);
        outCam.lerp(sCam, sFactor);
        outLook.lerp(sLook, sFactor);
      }

      // Clamp safely above sculpted mountain rock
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
      atmosUniforms.uSkyRose.value.lerpColors(roseStart, roseEnd, curveU);
      atmosUniforms.uHorizon.value.lerpColors(horStart, horEnd, curveU);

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

      beaconNodes.forEach((node, idx) => {
        const isActive = idx === step;
        const isVisited = idx < step;
        node.gem.rotation.y = t * (isActive ? 1.8 : 0.6) + idx;
        if (isActive) {
          node.gemMat.color.copy(activeGemColor);
          const pulse = 1.0 + Math.sin(t * 3.2) * 0.35;
          node.ring.scale.setScalar(node.scale * pulse);
          node.ringMat.opacity = 0.82 - Math.sin(t * 3.2) * 0.24;
        } else {
          node.gemMat.color.copy(isVisited ? visitedGemColor : aheadGemColor);
          node.ringMat.opacity = 0.0;
        }
      });

      if (!prefersReduced) {
        for (const c of clouds) {
          c.sprite.position.x += c.speed * dt;
          if (c.sprite.position.x > 115) c.sprite.position.x = -115;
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
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);

      skyGeo.dispose();
      skyMat.dispose();
      terrainGeo.dispose();
      terrainMat.dispose();
      trailGeo.dispose();
      trailMat.dispose();
      beaconGeos.forEach((g) => g.dispose());
      beaconMats.forEach((m) => m.dispose());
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
            "linear-gradient(180deg, #091433 0%, #263f77 38%, #9e5676 68%, #ffbf78 100%)",
        }}
      >
        <svg
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMax slice"
          className="absolute inset-0 w-full h-full"
          fill="none"
        >
          <path
            d="M0 900 L0 680 L280 570 L500 610 L720 190 L940 600 L1180 520 L1440 660 L1440 900 Z"
            fill="#1e315d"
            fillOpacity="0.88"
          />
          <path
            d="M0 900 L0 740 L310 610 L540 670 L720 260 L920 640 L1180 570 L1440 690 L1440 900 Z"
            fill="#0b132b"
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
