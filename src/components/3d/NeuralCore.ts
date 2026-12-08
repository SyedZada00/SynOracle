import * as THREE from 'three';
import type {
  GlobeStoryState,
  GlobeTouchImpulse,
  ScenePresetConfig,
} from '../../context/SceneContext';

// Pre-allocated scratch math objects (zero GC churn inside animation loop)
const _targetAccentColor = new THREE.Color();
const _targetEmissiveColor = new THREE.Color();
const _raycaster = new THREE.Raycaster();
const _pointerNdc = new THREE.Vector2();
const _invGroupMatrix = new THREE.Matrix4();
const _localHit = new THREE.Vector3();
const _sphereCenterWorld = new THREE.Vector3();
const _raySphere = new THREE.Sphere(new THREE.Vector3(), 1.75);

export interface NeuralSceneHandle {
  updateConfig: (preset: ScenePresetConfig, energyBoost: number) => void;
  setEnergy: (energyBoost: number) => void;
  setStory: (story: GlobeStoryState) => void;
  applyTouchImpulse: (impulse: GlobeTouchImpulse) => void;
  setViewportActive: (active: boolean) => void;
  dispose: () => void;
  isSoftwareRenderer: boolean;
}

type QualityTier = 'high' | 'balanced' | 'low';

const SYN_PALETTE_HEX = [
  '#4f46e5', // Synoracle primary indigo
  '#6366f1', // Indigo accent
  '#7c3aed', // Electric violet
  '#8b5cf6', // Violet glow
  '#a78bfa', // Soft lavender highlight
  '#22d3ee', // Signature cyan accent
];

const STORY_STAGE_ACCENTS = [
  '#6366f1', // 01 Discover
  '#7c3aed', // 02 Imagine
  '#8b5cf6', // 03 Build
  '#4f46e5', // 04 Transform
  '#22d3ee', // 05 Connect
];

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function resolveQualityTier(isSoftwareGl: boolean, isMobileViewport: boolean): QualityTier {
  if (isSoftwareGl) return 'low';
  if (typeof navigator === 'undefined') return isMobileViewport ? 'balanced' : 'high';

  const cores = navigator.hardwareConcurrency || 4;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory || 4;
  const saveData = Boolean(
    (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
  );

  if (saveData || cores <= 2 || memory <= 2 || (isMobileViewport && cores <= 4)) {
    return 'low';
  }
  if (isMobileViewport || cores <= 6 || memory <= 4) {
    return 'balanced';
  }
  return 'high';
}

function resolvePixelRatio(tier: QualityTier, isMobile: boolean, steppedDown = false): number {
  const nativeDpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
  if (tier === 'low' || steppedDown) return 1;
  if (isMobile) return Math.min(nativeDpr, 1.25);
  return Math.min(nativeDpr, tier === 'balanced' ? 1.5 : 1.75);
}

function createStageHaloTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const half = size / 2;
    const grad = ctx.createRadialGradient(half, half, 4, half, half, half);
    grad.addColorStop(0, 'rgba(124, 58, 237, 0.42)');
    grad.addColorStop(0.38, 'rgba(79, 70, 229, 0.20)');
    grad.addColorStop(0.7, 'rgba(34, 211, 238, 0.05)');
    grad.addColorStop(1, 'rgba(3, 2, 8, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCodeGlyphAtlasTexture(): THREE.CanvasTexture {
  const size = 256;
  const cols = 4;
  const rows = 2;
  const cellW = size / cols;
  const cellH = size / rows;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '600 28px "JetBrains Mono", ui-monospace, monospace';
    const tokens = ['01', '{}', '/>', 'Λ', '0x', '::', '[]', '=>'];
    tokens.forEach((tok, idx) => {
      const cx = (idx % cols) * cellW + cellW / 2;
      const cy = Math.floor(idx / cols) * cellH + cellH / 2;
      ctx.fillStyle = 'rgba(226, 232, 240, 0.92)';
      ctx.fillText(tok, cx, cy);
    });
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Deterministic Fibonacci sphere distribution */
function fibonacciSpherePoint(index: number, total: number, radius: number, out: THREE.Vector3) {
  const phi = Math.acos(1 - (2 * (index + 0.5)) / total);
  const theta = Math.PI * (1 + Math.sqrt(5)) * index;
  out.set(
    radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

export function mountNeuralCoreScene(
  container: HTMLElement,
  initialPreset: ScenePresetConfig,
  onContextLost?: () => void,
  onContextRestored?: () => void
): NeuralSceneHandle {
  const isSoftwareGl = detectSoftwareWebGL();
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const hasFinePointer =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(pointer: fine)').matches;

  let cachedWidth = container.clientWidth || window.innerWidth;
  let cachedHeight = container.clientHeight || window.innerHeight;
  let cachedIsMobile = cachedWidth < 768;
  let cachedIsNarrow = cachedWidth < 1024;
  let cachedMaxScroll = Math.max(
    1,
    document.documentElement.scrollHeight - window.innerHeight
  );

  const tier = resolveQualityTier(isSoftwareGl, cachedIsMobile);
  let adaptiveSteppedDown = false;

  const renderer = new THREE.WebGLRenderer({
    antialias: tier !== 'low',
    alpha: false,
    powerPreference: tier === 'low' ? 'default' : 'high-performance',
    preserveDrawingBuffer: false,
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  const baseDpr = resolvePixelRatio(tier, cachedIsMobile, false);
  renderer.setPixelRatio(baseDpr);
  renderer.setSize(cachedWidth, cachedHeight);
  renderer.shadowMap.enabled = false;
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#030208');
  scene.fog = new THREE.FogExp2('#030208', 0.042);

  const camera = new THREE.PerspectiveCamera(42, cachedWidth / cachedHeight, 0.1, 100);
  camera.position.set(0, 0, initialPreset.cameraDistance);

  // Master Nano-Particle Digital Globe Assembly
  const globeGroup = new THREE.Group();
  globeGroup.position.set(1.55, 0.08, 0);
  scene.add(globeGroup);

  const GLOBE_RADIUS = 1.72;
  const paletteColors = SYN_PALETTE_HEX.map((hex) => new THREE.Color(hex));

  // Shared GPU shader uniforms
  const globeUniforms = {
    uTime: { value: 0 },
    uPixelRatio: { value: baseDpr },
    uSpread: { value: initialPreset.morphSpread },
    uEnergy: { value: 0 },
    uPointerLocal: { value: new THREE.Vector3(0, 0, 1) },
    uPointerActive: { value: 0 },
    uAccentColor: { value: new THREE.Color(initialPreset.accentColor) },
    uEmissiveColor: { value: new THREE.Color(initialPreset.emissiveColor) },
  };

  // =========================================================================
  // 1. SPHERICAL NANO-PARTICLE CLOUD (Outer High-Density + Inner Core Shell)
  // =========================================================================
  const OUTER_PARTICLES = tier === 'high' ? 3600 : tier === 'balanced' ? 2100 : 1100;
  const INNER_PARTICLES = tier === 'high' ? 850 : tier === 'balanced' ? 450 : 240;
  const TOTAL_SPHERE_PARTICLES = OUTER_PARTICLES + INNER_PARTICLES;

  const npPositions = new Float32Array(TOTAL_SPHERE_PARTICLES * 3);
  const npNormals = new Float32Array(TOTAL_SPHERE_PARTICLES * 3);
  const npColors = new Float32Array(TOTAL_SPHERE_PARTICLES * 3);
  const npSizes = new Float32Array(TOTAL_SPHERE_PARTICLES);
  const npSeeds = new Float32Array(TOTAL_SPHERE_PARTICLES);

  const tempVec = new THREE.Vector3();
  for (let i = 0; i < TOTAL_SPHERE_PARTICLES; i++) {
    const isOuter = i < OUTER_PARTICLES;
    const idx = isOuter ? i : i - OUTER_PARTICLES;
    const total = isOuter ? OUTER_PARTICLES : INNER_PARTICLES;
    const jitter = (Math.sin(i * 12.9898) * 43758.5453) % 1;
    const r = isOuter
      ? GLOBE_RADIUS + Math.abs(jitter) * 0.045
      : GLOBE_RADIUS * 0.72 + Math.abs(jitter) * 0.08;

    fibonacciSpherePoint(idx, total, r, tempVec);
    npPositions[i * 3] = tempVec.x;
    npPositions[i * 3 + 1] = tempVec.y;
    npPositions[i * 3 + 2] = tempVec.z;

    tempVec.normalize();
    npNormals[i * 3] = tempVec.x;
    npNormals[i * 3 + 1] = tempVec.y;
    npNormals[i * 3 + 2] = tempVec.z;

    // Latitude-guided Synoracle gradient coloring with sparse cyan highlights
    const latMix = Math.abs(tempVec.y);
    const col =
      i % 23 === 0
        ? paletteColors[5] // subtle cyan highlight node
        : latMix > 0.65
        ? paletteColors[4] // lavender poles
        : i % 3 === 0
        ? paletteColors[2] // electric violet
        : paletteColors[0]; // Synoracle indigo

    npColors[i * 3] = col.r;
    npColors[i * 3 + 1] = col.g;
    npColors[i * 3 + 2] = col.b;

    npSizes[i] = isOuter ? (i % 17 === 0 ? 2.15 : 1.0 + (i % 5) * 0.2) : 0.85;
    npSeeds[i] = ((i * 0.6180339887) % 1) * Math.PI * 2;
  }

  const nanoGeo = new THREE.BufferGeometry();
  nanoGeo.setAttribute('position', new THREE.BufferAttribute(npPositions, 3));
  nanoGeo.setAttribute('aNormal', new THREE.BufferAttribute(npNormals, 3));
  nanoGeo.setAttribute('aColor', new THREE.BufferAttribute(npColors, 3));
  nanoGeo.setAttribute('aSize', new THREE.BufferAttribute(npSizes, 1));
  nanoGeo.setAttribute('aSeed', new THREE.BufferAttribute(npSeeds, 1));

  const nanoMat = new THREE.ShaderMaterial({
    uniforms: globeUniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: `
      attribute vec3 aNormal;
      attribute vec3 aColor;
      attribute float aSize;
      attribute float aSeed;

      uniform float uTime;
      uniform float uPixelRatio;
      uniform float uSpread;
      uniform float uEnergy;
      uniform vec3 uPointerLocal;
      uniform float uPointerActive;

      varying vec3 vColor;
      varying float vAlpha;
      varying float vProximity;

      void main() {
        vec3 n = normalize(aNormal);
        float wave = sin(position.y * 3.4 - uTime * 1.45 + aSeed) * 0.024 * uSpread;
        float distCursor = distance(n, normalize(uPointerLocal));
        float prox = (1.0 - smoothstep(0.0, 0.56, distCursor)) * uPointerActive;

        vec3 displaced = position * (0.96 + uSpread * 0.04) + n * (wave + prox * (0.17 + uEnergy * 0.06));
        vec4 mvPosition = modelViewMatrix * vec4(displaced, 1.0);
        gl_Position = projectionMatrix * mvPosition;

        // Subtle spherical depth attenuation (front crisp, far hemisphere soft)
        vec3 viewNormal = normalize(normalMatrix * n);
        float frontWeight = smoothstep(-0.65, 0.85, viewNormal.z);

        float twinkle = 0.72 + 0.28 * sin(uTime * 2.1 + aSeed * 3.0);
        float pointSize = (aSize * (18.5 + prox * 16.0) * uPixelRatio) / max(1.0, -mvPosition.z);
        gl_PointSize = clamp(pointSize, 1.25, 16.0);

        vColor = aColor;
        vProximity = prox;
        vAlpha = mix(0.22, 0.96, frontWeight) * twinkle;
      }
    `,
    fragmentShader: `
      uniform vec3 uAccentColor;
      varying vec3 vColor;
      varying float vAlpha;
      varying float vProximity;

      void main() {
        vec2 uv = gl_PointCoord - vec2(0.5);
        float d = length(uv);
        if (d > 0.5) discard;

        float core = smoothstep(0.5, 0.04, d);
        vec3 cyanTint = vec3(0.133, 0.827, 0.933);
        vec3 finalColor = mix(vColor, mix(uAccentColor, cyanTint, 0.45), vProximity * 0.78);
        gl_FragColor = vec4(finalColor + core * 0.25, core * vAlpha);
      }
    `,
  });

  const nanoPoints = new THREE.Points(nanoGeo, nanoMat);
  globeGroup.add(nanoPoints);

  // =========================================================================
  // 2. PRECISION DIGITAL LATITUDE/LONGITUDE GRID LINES
  // =========================================================================
  const gridVertices: number[] = [];
  const latRings = 7;
  const lonMeridians = 12;
  const gridRadius = GLOBE_RADIUS * 0.988;
  const ringSegs = tier === 'low' ? 40 : 64;

  for (let i = 1; i < latRings; i++) {
    const phi = (i / latRings) * Math.PI;
    const y = Math.cos(phi) * gridRadius;
    const r = Math.sin(phi) * gridRadius;
    for (let j = 0; j < ringSegs; j++) {
      const a0 = (j / ringSegs) * Math.PI * 2;
      const a1 = ((j + 1) / ringSegs) * Math.PI * 2;
      gridVertices.push(
        Math.cos(a0) * r,
        y,
        Math.sin(a0) * r,
        Math.cos(a1) * r,
        y,
        Math.sin(a1) * r
      );
    }
  }
  for (let m = 0; m < lonMeridians; m++) {
    const theta = (m / lonMeridians) * Math.PI;
    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);
    for (let j = 0; j < ringSegs; j++) {
      const p0 = (j / ringSegs) * Math.PI * 2;
      const p1 = ((j + 1) / ringSegs) * Math.PI * 2;
      gridVertices.push(
        Math.cos(p0) * gridRadius * cosT,
        Math.sin(p0) * gridRadius,
        Math.cos(p0) * gridRadius * sinT,
        Math.cos(p1) * gridRadius * cosT,
        Math.sin(p1) * gridRadius,
        Math.cos(p1) * gridRadius * sinT
      );
    }
  }

  const gridGeo = new THREE.BufferGeometry();
  gridGeo.setAttribute('position', new THREE.Float32BufferAttribute(gridVertices, 3));
  const gridMat = new THREE.LineBasicMaterial({
    color: '#4f46e5',
    transparent: true,
    opacity: 0.14,
    depthWrite: false,
  });
  const digitalGrid = new THREE.LineSegments(gridGeo, gridMat);
  globeGroup.add(digitalGrid);

  // =========================================================================
  // 3. INTERCONNECTED HUB NETWORK, CURVED GREAT-CIRCLE ARCS & GLOWING NODES
  // =========================================================================
  const HUB_COUNT = tier === 'high' ? 54 : tier === 'balanced' ? 38 : 24;
  const hubPoints: THREE.Vector3[] = [];
  const hubPosArr = new Float32Array(HUB_COUNT * 3);
  const hubColArr = new Float32Array(HUB_COUNT * 3);
  const hubSeeds = new Float32Array(HUB_COUNT);

  for (let i = 0; i < HUB_COUNT; i++) {
    const p = new THREE.Vector3();
    fibonacciSpherePoint(i, HUB_COUNT, GLOBE_RADIUS * 1.015, p);
    hubPoints.push(p);
    hubPosArr[i * 3] = p.x;
    hubPosArr[i * 3 + 1] = p.y;
    hubPosArr[i * 3 + 2] = p.z;

    const c = i % 5 === 0 ? paletteColors[5] : paletteColors[4];
    hubColArr[i * 3] = c.r;
    hubColArr[i * 3 + 1] = c.g;
    hubColArr[i * 3 + 2] = c.b;
    hubSeeds[i] = i * 0.71;
  }

  // Build nearest-neighbor network chords + elevated geodesic arcs
  const netPositions: number[] = [];
  const netColors: number[] = [];
  const arcPairs: Array<{ a: THREE.Vector3; b: THREE.Vector3; lift: number }> = [];
  const seenEdges = new Set<string>();

  for (let i = 0; i < HUB_COUNT; i++) {
    const dists: Array<{ j: number; d: number }> = [];
    for (let j = 0; j < HUB_COUNT; j++) {
      if (i === j) continue;
      dists.push({ j, d: hubPoints[i].distanceTo(hubPoints[j]) });
    }
    dists.sort((a, b) => a.d - b.d);

    const neighborCount = tier === 'low' ? 2 : 3;
    for (let k = 0; k < neighborCount; k++) {
      const target = dists[k].j;
      const edgeKey = i < target ? `${i}-${target}` : `${target}-${i}`;
      if (seenEdges.has(edgeKey)) continue;
      seenEdges.add(edgeKey);

      const pa = hubPoints[i];
      const pb = hubPoints[target];
      const c1 = paletteColors[0];
      const c2 = paletteColors[3];
      netPositions.push(pa.x, pa.y, pa.z, pb.x, pb.y, pb.z);
      netColors.push(c1.r, c1.g, c1.b, c2.r, c2.g, c2.b);
      arcPairs.push({ a: pa, b: pb, lift: 0.04 });
    }

    // Add curved long-range data arcs every few nodes
    if (i % 3 === 0) {
      const farIdx = (i + Math.floor(HUB_COUNT * 0.37)) % HUB_COUNT;
      const pa = hubPoints[i];
      const pb = hubPoints[farIdx];
      const arcSegs = tier === 'low' ? 12 : 18;
      const lift = 0.22 + (i % 3) * 0.06;
      arcPairs.push({ a: pa, b: pb, lift });

      const mid = new THREE.Vector3();
      const prev = new THREE.Vector3().copy(pa);
      for (let s = 1; s <= arcSegs; s++) {
        const t = s / arcSegs;
        mid.lerpVectors(pa, pb, t).normalize().multiplyScalar(
          GLOBE_RADIUS * 1.015 + Math.sin(t * Math.PI) * lift
        );
        const colA = paletteColors[2];
        const colB = paletteColors[5];
        const mixFactor = Math.sin(t * Math.PI);
        netPositions.push(prev.x, prev.y, prev.z, mid.x, mid.y, mid.z);
        netColors.push(
          THREE.MathUtils.lerp(colA.r, colB.r, mixFactor * 0.55),
          THREE.MathUtils.lerp(colA.g, colB.g, mixFactor * 0.55),
          THREE.MathUtils.lerp(colA.b, colB.b, mixFactor * 0.55),
          THREE.MathUtils.lerp(colA.r, colB.r, mixFactor * 0.75),
          THREE.MathUtils.lerp(colA.g, colB.g, mixFactor * 0.75),
          THREE.MathUtils.lerp(colA.b, colB.b, mixFactor * 0.75)
        );
        prev.copy(mid);
      }
    }
  }

  const networkGeo = new THREE.BufferGeometry();
  networkGeo.setAttribute('position', new THREE.Float32BufferAttribute(netPositions, 3));
  networkGeo.setAttribute('color', new THREE.Float32BufferAttribute(netColors, 3));

  const networkMat = new THREE.ShaderMaterial({
    uniforms: globeUniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: `
      attribute vec3 color;
      uniform vec3 uPointerLocal;
      uniform float uPointerActive;
      varying vec3 vColor;
      varying float vProx;
      varying float vFront;

      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mvPos;
        vec3 n = normalize(position);
        float d = distance(n, normalize(uPointerLocal));
        vProx = (1.0 - smoothstep(0.0, 0.62, d)) * uPointerActive;
        vec3 vn = normalize(normalMatrix * n);
        vFront = smoothstep(-0.55, 0.85, vn.z);
        vColor = color;
      }
    `,
    fragmentShader: `
      uniform float uEnergy;
      varying vec3 vColor;
      varying float vProx;
      varying float vFront;

      void main() {
        float baseAlpha = mix(0.08, 0.36, vFront) + uEnergy * 0.08 + vProx * 0.44;
        vec3 col = mix(vColor, vec3(0.655, 0.545, 0.980), vProx * 0.65);
        gl_FragColor = vec4(col, clamp(baseAlpha, 0.04, 0.82));
      }
    `,
  });
  const networkLines = new THREE.LineSegments(networkGeo, networkMat);
  globeGroup.add(networkLines);

  // Glowing Hub Nodes
  const hubGeo = new THREE.BufferGeometry();
  hubGeo.setAttribute('position', new THREE.BufferAttribute(hubPosArr, 3));
  hubGeo.setAttribute('aColor', new THREE.BufferAttribute(hubColArr, 3));
  hubGeo.setAttribute('aSeed', new THREE.BufferAttribute(hubSeeds, 1));

  const hubMat = new THREE.ShaderMaterial({
    uniforms: globeUniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: `
      attribute vec3 aColor;
      attribute float aSeed;
      uniform float uTime;
      uniform float uPixelRatio;
      uniform vec3 uPointerLocal;
      uniform float uPointerActive;

      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        vec3 n = normalize(position);
        float d = distance(n, normalize(uPointerLocal));
        float prox = (1.0 - smoothstep(0.0, 0.55, d)) * uPointerActive;
        vec4 mvPos = modelViewMatrix * vec4(position + n * (prox * 0.14), 1.0);
        gl_Position = projectionMatrix * mvPos;

        float pulse = 0.78 + 0.22 * sin(uTime * 2.5 + aSeed);
        gl_PointSize = clamp(((32.0 + prox * 22.0) * pulse * uPixelRatio) / max(1.0, -mvPos.z), 3.0, 22.0);
        vec3 vn = normalize(normalMatrix * n);
        vAlpha = mix(0.25, 1.0, smoothstep(-0.5, 0.75, vn.z));
        vColor = mix(aColor, vec3(0.133, 0.827, 0.933), prox * 0.6);
      }
    `,
    fragmentShader: `
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        if (d > 0.5) discard;
        float glow = exp(-d * 6.5);
        float center = smoothstep(0.22, 0.02, d);
        gl_FragColor = vec4(vColor + center * 0.5, (glow * 0.75 + center * 0.4) * vAlpha);
      }
    `,
  });
  const hubNodes = new THREE.Points(hubGeo, hubMat);
  globeGroup.add(hubNodes);

  // =========================================================================
  // 4. TRAVELLING DATA PACKETS ALONG ARCS (GPU-Interpolated Great-Circle Flow)
  // =========================================================================
  const PACKET_COUNT = tier === 'high' ? 96 : tier === 'balanced' ? 60 : 34;
  const pktPos = new Float32Array(PACKET_COUNT * 3);
  const pktStart = new Float32Array(PACKET_COUNT * 3);
  const pktEnd = new Float32Array(PACKET_COUNT * 3);
  const pktMeta = new Float32Array(PACKET_COUNT * 3); // x: phase, y: speed, z: arcLift

  for (let i = 0; i < PACKET_COUNT; i++) {
    const pair = arcPairs[i % arcPairs.length];
    pktStart[i * 3] = pair.a.x;
    pktStart[i * 3 + 1] = pair.a.y;
    pktStart[i * 3 + 2] = pair.a.z;
    pktEnd[i * 3] = pair.b.x;
    pktEnd[i * 3 + 1] = pair.b.y;
    pktEnd[i * 3 + 2] = pair.b.z;
    pktMeta[i * 3] = (i * 0.37) % 1;
    pktMeta[i * 3 + 1] = 0.22 + (i % 5) * 0.065;
    pktMeta[i * 3 + 2] = pair.lift;
  }

  const packetGeo = new THREE.BufferGeometry();
  packetGeo.setAttribute('position', new THREE.BufferAttribute(pktPos, 3));
  packetGeo.setAttribute('aStart', new THREE.BufferAttribute(pktStart, 3));
  packetGeo.setAttribute('aEnd', new THREE.BufferAttribute(pktEnd, 3));
  packetGeo.setAttribute('aMeta', new THREE.BufferAttribute(pktMeta, 3));

  const packetMat = new THREE.ShaderMaterial({
    uniforms: globeUniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: `
      attribute vec3 aStart;
      attribute vec3 aEnd;
      attribute vec3 aMeta;
      uniform float uTime;
      uniform float uPixelRatio;
      uniform float uEnergy;
      varying float vFade;

      void main() {
        float t = fract(aMeta.x + uTime * (aMeta.y + uEnergy * 0.18));
        vec3 baseDir = normalize(mix(aStart, aEnd, t));
        float arch = sin(t * 3.14159265) * aMeta.z;
        vec3 worldP = baseDir * (1.745 + arch);
        vec4 mvPos = modelViewMatrix * vec4(worldP, 1.0);
        gl_Position = projectionMatrix * mvPos;
        gl_PointSize = clamp((28.0 * uPixelRatio) / max(1.0, -mvPos.z), 2.5, 16.0);
        vFade = sin(t * 3.14159265);
      }
    `,
    fragmentShader: `
      varying float vFade;
      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        if (d > 0.5) discard;
        float spark = exp(-d * 7.0);
        gl_FragColor = vec4(vec3(0.45, 0.88, 1.0), spark * vFade * 0.95);
      }
    `,
  });
  const dataPackets = new THREE.Points(packetGeo, packetMat);
  globeGroup.add(dataPackets);

  // =========================================================================
  // 5. CODING-INSPIRED ORBITING MICRO-FRAGMENTS (Procedural Texture Atlas)
  // =========================================================================
  const CODE_COUNT = tier === 'high' ? 48 : tier === 'balanced' ? 30 : 16;
  const codePos = new Float32Array(CODE_COUNT * 3);
  const codeIdxAttr = new Float32Array(CODE_COUNT);
  const codeSeeds = new Float32Array(CODE_COUNT);
  for (let i = 0; i < CODE_COUNT; i++) {
    const p = new THREE.Vector3();
    fibonacciSpherePoint(i, CODE_COUNT, 1.98 + (i % 4) * 0.12, p);
    codePos[i * 3] = p.x;
    codePos[i * 3 + 1] = p.y * 0.78;
    codePos[i * 3 + 2] = p.z;
    codeIdxAttr[i] = i % 8;
    codeSeeds[i] = i * 1.13;
  }
  const codeAtlasTex = createCodeGlyphAtlasTexture();
  const codeGeo = new THREE.BufferGeometry();
  codeGeo.setAttribute('position', new THREE.BufferAttribute(codePos, 3));
  codeGeo.setAttribute('aGlyphIndex', new THREE.BufferAttribute(codeIdxAttr, 1));
  codeGeo.setAttribute('aSeed', new THREE.BufferAttribute(codeSeeds, 1));

  const codeMat = new THREE.ShaderMaterial({
    uniforms: {
      ...globeUniforms,
      uAtlas: { value: codeAtlasTex },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: `
      attribute float aGlyphIndex;
      attribute float aSeed;
      uniform float uTime;
      uniform float uPixelRatio;
      varying float vGlyph;
      varying float vAlpha;

      void main() {
        vec3 p = position;
        p.y += sin(uTime * 0.9 + aSeed) * 0.08;
        vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mvPos;
        gl_PointSize = clamp((58.0 * uPixelRatio) / max(1.0, -mvPos.z), 10.0, 32.0);
        vec3 vn = normalize(normalMatrix * normalize(p));
        vAlpha = smoothstep(-0.2, 0.85, vn.z) * (0.28 + 0.14 * sin(uTime * 1.4 + aSeed));
        vGlyph = aGlyphIndex;
      }
    `,
    fragmentShader: `
      uniform sampler2D uAtlas;
      varying float vGlyph;
      varying float vAlpha;

      void main() {
        float col = mod(vGlyph, 4.0);
        float row = floor(vGlyph / 4.0);
        vec2 padded = vec2(0.1 + 0.8 * gl_PointCoord.x, 0.1 + 0.8 * gl_PointCoord.y);
        vec2 atlasUv = vec2((col + padded.x) / 4.0, 1.0 - (row + padded.y) / 2.0);
        vec4 tex = texture2D(uAtlas, atlasUv);
        if (tex.a < 0.08) discard;
        vec3 tint = mix(vec3(0.655, 0.545, 0.980), vec3(0.133, 0.827, 0.933), step(6.0, vGlyph) * 0.7);
        gl_FragColor = vec4(tint, tex.a * vAlpha);
      }
    `,
  });
  const codeFragments = new THREE.Points(codeGeo, codeMat);
  globeGroup.add(codeFragments);

  // =========================================================================
  // 6. ATMOSPHERIC FRESNEL SHELL + FINE ORBITAL TELEMETRY RINGS
  // =========================================================================
  const atmoGeo = new THREE.SphereGeometry(GLOBE_RADIUS * 1.07, tier === 'low' ? 28 : 40, tier === 'low' ? 20 : 32);
  const atmoMat = new THREE.ShaderMaterial({
    uniforms: globeUniforms,
    transparent: true,
    depthWrite: false,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    vertexShader: `
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      void main() {
        vNormalView = normalize(normalMatrix * normal);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mv.xyz;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform vec3 uAccentColor;
      uniform vec3 uEmissiveColor;
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      void main() {
        float rim = pow(1.0 - abs(dot(normalize(vViewPos), vNormalView)), 2.8);
        vec3 glow = mix(uEmissiveColor, uAccentColor, 0.55);
        gl_FragColor = vec4(glow, rim * 0.42);
      }
    `,
  });
  const atmosphereMesh = new THREE.Mesh(atmoGeo, atmoMat);
  globeGroup.add(atmosphereMesh);

  const ringTubular = tier === 'low' ? 56 : 88;
  const ring1Geo = new THREE.TorusGeometry(2.14, 0.008, 6, ringTubular);
  const ring1Mat = new THREE.MeshBasicMaterial({
    color: '#6366f1',
    transparent: true,
    opacity: 0.34,
  });
  const ring1Mesh = new THREE.Mesh(ring1Geo, ring1Mat);
  ring1Mesh.rotation.set(Math.PI * 0.35, Math.PI * 0.16, 0);
  globeGroup.add(ring1Mesh);

  const ring2Geo = new THREE.TorusGeometry(2.42, 0.006, 6, ringTubular);
  const ring2Mat = new THREE.MeshBasicMaterial({
    color: '#8b5cf6',
    transparent: true,
    opacity: 0.24,
  });
  const ring2Mesh = new THREE.Mesh(ring2Geo, ring2Mat);
  ring2Mesh.rotation.set(-Math.PI * 0.28, Math.PI * 0.42, 0);
  globeGroup.add(ring2Mesh);

  // =========================================================================
  // 7. AMBIENT DEEP-SPACE DUST & VOLUMETRIC STAGE HALO
  // =========================================================================
  const stageHaloTex = createStageHaloTexture();
  const auraGeo = new THREE.PlaneGeometry(7.2, 7.2);
  const auraMat = new THREE.MeshBasicMaterial({
    map: stageHaloTex,
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const coreAura = new THREE.Mesh(auraGeo, auraMat);
  coreAura.position.set(1.55, 0.08, -1.8);
  scene.add(coreAura);

  const DUST_COUNT = tier === 'low' ? 80 : cachedIsMobile ? 120 : 200;
  const dustPositions = new Float32Array(DUST_COUNT * 3);
  const dustColors = new Float32Array(DUST_COUNT * 3);
  for (let i = 0; i < DUST_COUNT; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const r = 3.2 + Math.random() * 6.5;
    dustPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    dustPositions[i * 3 + 1] = (Math.random() - 0.5) * 7.2;
    dustPositions[i * 3 + 2] = r * Math.cos(phi) - 1.5;
    const c = paletteColors[i % paletteColors.length];
    dustColors[i * 3] = c.r;
    dustColors[i * 3 + 1] = c.g;
    dustColors[i * 3 + 2] = c.b;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
  dustGeo.setAttribute('color', new THREE.BufferAttribute(dustColors, 3));
  const dustMat = new THREE.PointsMaterial({
    size: 0.055,
    vertexColors: true,
    transparent: true,
    opacity: 0.58,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const dustField = new THREE.Points(dustGeo, dustMat);
  scene.add(dustField);

  // =========================================================================
  // INTERACTIVE POINTER, TOUCH, SCROLL & ADAPTIVE QUALITY ENGINE
  // =========================================================================
  let activePreset = { ...initialPreset };
  let activeEnergy = 0;
  let storyStageIndex = 0;
  let storyProgress = 0;
  let viewportActive = true;

  let pointerX = 0;
  let pointerY = 0;
  let smoothPointerX = 0;
  let smoothPointerY = 0;
  let pointerHoverStrength = 0;
  let lastPointerMoveAt = 0;

  let touchVelX = 0;
  let touchVelY = 0;
  let touchDragAngleX = 0;
  let touchDragAngleY = 0;
  let isTouchDragging = false;

  let scrollProgress = 0;
  let currentScroll = 0;
  let lastScrollY = typeof window !== 'undefined' ? window.scrollY : 0;
  let scrollVelocity = 0;

  let currentRotSpeed = initialPreset.rotationSpeed;
  let currentSpread = initialPreset.morphSpread;
  let currentCamX = initialPreset.cameraTargetX;
  let currentCamY = initialPreset.cameraTargetY;
  let currentCamDist = initialPreset.cameraDistance;

  let emaFrameMs = 16.6;
  let slowFrameStreak = 0;

  const updateScrollBounds = () => {
    cachedMaxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight
    );
    const nextY = window.scrollY;
    lastScrollY = nextY;
    scrollProgress = Math.min(1, Math.max(0, nextY / cachedMaxScroll));
  };

  const handlePointerMove = (e: PointerEvent) => {
    if (e.pointerType === 'touch' || cachedWidth <= 0 || cachedHeight <= 0) return;
    pointerX = (e.clientX / cachedWidth) * 2 - 1;
    pointerY = -((e.clientY / cachedHeight) * 2 - 1);
    pointerHoverStrength = 1;
    lastPointerMoveAt = performance.now();
  };

  const handlePointerLeave = () => {
    pointerHoverStrength = 0;
  };

  const handleScroll = () => {
    const nextY = window.scrollY;
    const delta = Math.abs(nextY - lastScrollY);
    lastScrollY = nextY;
    scrollProgress = Math.min(1, Math.max(0, nextY / cachedMaxScroll));
    scrollVelocity = Math.min(1.4, scrollVelocity + delta * 0.002);
  };

  const handleResize = () => {
    cachedWidth = container.clientWidth || window.innerWidth;
    cachedHeight = container.clientHeight || window.innerHeight;
    cachedIsMobile = cachedWidth < 768;
    cachedIsNarrow = cachedWidth < 1024;
    camera.aspect = cachedWidth / cachedHeight;
    camera.updateProjectionMatrix();
    const nextDpr = resolvePixelRatio(tier, cachedIsMobile, adaptiveSteppedDown);
    renderer.setSize(cachedWidth, cachedHeight);
    renderer.setPixelRatio(nextDpr);
    globeUniforms.uPixelRatio.value = nextDpr;
    updateScrollBounds();
  };

  const handleLost = (e: Event) => {
    e.preventDefault();
    onContextLost?.();
  };

  const handleRestored = () => {
    onContextRestored?.();
  };

  if (hasFinePointer) {
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave, { passive: true });
  }
  window.addEventListener('scroll', handleScroll, { passive: true });
  window.addEventListener('resize', handleResize);
  renderer.domElement.addEventListener('webglcontextlost', handleLost);
  renderer.domElement.addEventListener('webglcontextrestored', handleRestored);

  let resizeObserver: ResizeObserver | null = null;
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(updateScrollBounds);
    resizeObserver.observe(document.documentElement);
  }

  let disposed = false;
  let frameId = 0;
  let timeoutId = 0;
  let lastTime = performance.now();
  let elapsed = 0;

  const canRenderNow = () => !disposed && !document.hidden && viewportActive;

  const scheduleNextFrame = () => {
    if (!canRenderNow()) return;
    if (prefersReducedMotion && isSoftwareGl) return;

    if (isSoftwareGl) {
      afterDraw(() => stepFrame(performance.now()));
    } else {
      frameId = requestAnimationFrame(stepFrame);
    }
  };

  function afterDraw(cb: () => void) {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    if (typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (!canRenderNow()) return;
        const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (status === gl.UNSIGNALED) {
          timeoutId = window.setTimeout(poll, 6);
        } else {
          if (sync) gl.deleteSync(sync);
          timeoutId = window.setTimeout(cb, 85);
        }
      };
      timeoutId = window.setTimeout(poll, 6);
    } else {
      timeoutId = window.setTimeout(cb, 95);
    }
  }

  const startOrResumeLoop = () => {
    if (!canRenderNow()) return;
    if (frameId === 0 && timeoutId === 0) {
      lastTime = performance.now();
      frameId = requestAnimationFrame(stepFrame);
    }
  };

  const pauseLoop = () => {
    cancelAnimationFrame(frameId);
    clearTimeout(timeoutId);
    frameId = 0;
    timeoutId = 0;
  };

  function stepFrame(now: number) {
    frameId = 0;
    if (!canRenderNow()) return;

    const rawMs = now - lastTime;
    const rawDt = rawMs / 1000;
    lastTime = now;
    const dt = Math.min(Math.max(rawDt, 0.001), 0.1);
    const motionFactor = prefersReducedMotion ? 0.18 : 1;
    elapsed += dt * motionFactor;

    // Runtime adaptive FPS governor (steps down pixel ratio & secondary sprites if sustained lag)
    if (!isSoftwareGl && !adaptiveSteppedDown && rawMs < 150) {
      emaFrameMs = emaFrameMs * 0.92 + rawMs * 0.08;
      if (emaFrameMs > 28) {
        slowFrameStreak += 1;
        if (slowFrameStreak > 42) {
          adaptiveSteppedDown = true;
          const lowDpr = resolvePixelRatio(tier, cachedIsMobile, true);
          renderer.setPixelRatio(lowDpr);
          globeUniforms.uPixelRatio.value = lowDpr;
          codeFragments.visible = false;
        }
      } else {
        slowFrameStreak = Math.max(0, slowFrameStreak - 1);
      }
    }

    // Idle return when cursor stops moving for > 2.2s
    const pointerIdle = now - lastPointerMoveAt > 2200;
    const targetHover = pointerIdle && !isTouchDragging ? 0 : pointerHoverStrength;
    globeUniforms.uPointerActive.value = THREE.MathUtils.damp(
      globeUniforms.uPointerActive.value,
      targetHover,
      3.5,
      dt
    );

    const targetPtrX = pointerIdle ? 0 : pointerX;
    const targetPtrY = pointerIdle ? 0 : pointerY;
    smoothPointerX = THREE.MathUtils.damp(smoothPointerX, targetPtrX, 4.2, dt);
    smoothPointerY = THREE.MathUtils.damp(smoothPointerY, targetPtrY, 4.2, dt);

    // Touch drag inertia decay
    if (!isTouchDragging) {
      touchVelX = THREE.MathUtils.damp(touchVelX, 0, 4.5, dt);
      touchVelY = THREE.MathUtils.damp(touchVelY, 0, 4.5, dt);
      touchDragAngleX += touchVelX * dt;
      touchDragAngleY += touchVelY * dt;
      // Gently relax vertical touch tilt back toward equilibrium
      touchDragAngleX = THREE.MathUtils.damp(touchDragAngleX, 0, 1.4, dt);
    }

    currentScroll = THREE.MathUtils.damp(currentScroll, scrollProgress, 5.2, dt);
    scrollVelocity = THREE.MathUtils.damp(scrollVelocity, 0, 5.5, dt);

    const storyBoost = storyProgress > 0.01 ? 0.16 + storyStageIndex * 0.04 : 0;
    const targetSpeed =
      activePreset.rotationSpeed +
      activeEnergy * 0.38 +
      storyBoost +
      scrollVelocity * 0.55 * motionFactor;
    currentRotSpeed = THREE.MathUtils.damp(currentRotSpeed, targetSpeed, 4.2, dt);
    currentSpread = THREE.MathUtils.damp(
      currentSpread,
      activePreset.morphSpread + Math.min(0.22, scrollVelocity * 0.22 * motionFactor),
      3.8,
      dt
    );

    const mobileOffset = cachedIsNarrow ? 0 : activePreset.cameraTargetX;
    currentCamX = THREE.MathUtils.damp(currentCamX, mobileOffset, 3.6, dt);
    currentCamY = THREE.MathUtils.damp(currentCamY, activePreset.cameraTargetY, 3.6, dt);
    currentCamDist = THREE.MathUtils.damp(currentCamDist, activePreset.cameraDistance, 3.6, dt);

    // Blend subtle stage color harmony if inside Landing Storytelling
    const stageAccentHex =
      activePreset.route === '/' && storyProgress > 0.05
        ? STORY_STAGE_ACCENTS[storyStageIndex % STORY_STAGE_ACCENTS.length]
        : activePreset.accentColor;

    _targetAccentColor.set(stageAccentHex);
    _targetEmissiveColor.set(activePreset.emissiveColor);
    const colorAlpha = 1 - Math.exp(-3.5 * dt);

    globeUniforms.uAccentColor.value.lerp(_targetAccentColor, colorAlpha);
    globeUniforms.uEmissiveColor.value.lerp(_targetEmissiveColor, colorAlpha);
    globeUniforms.uTime.value = elapsed;
    globeUniforms.uSpread.value = currentSpread;
    globeUniforms.uEnergy.value = THREE.MathUtils.damp(
      globeUniforms.uEnergy.value,
      activeEnergy + storyBoost,
      4.5,
      dt
    );
    ring2Mat.color.lerp(_targetAccentColor, colorAlpha);

    // Positioning: right showcase on desktop Hero, floating nicely at center-top on narrow mobile
    const scrollArcX = Math.sin(currentScroll * Math.PI * 1.2) * 0.35 * motionFactor;
    const targetGroupX = cachedIsNarrow ? 0 : currentCamX - scrollArcX;
    const targetGroupY =
      (cachedIsNarrow ? 0.45 : currentCamY) +
      Math.sin(elapsed * 0.85) * 0.08 -
      Math.sin(currentScroll * Math.PI) * 0.22 * motionFactor;
    const targetScale = cachedIsNarrow ? 0.68 : activePreset.route === '/' ? 1.0 : 0.82;

    globeGroup.scale.setScalar(THREE.MathUtils.damp(globeGroup.scale.x, targetScale, 4.2, dt));
    globeGroup.position.x = THREE.MathUtils.damp(globeGroup.position.x, targetGroupX, 4.2, dt);
    globeGroup.position.y = THREE.MathUtils.damp(globeGroup.position.y, targetGroupY, 4.2, dt);

    // Cursor + Touch + Scroll rotation on the spherical globe
    globeGroup.rotation.y += dt * currentRotSpeed * motionFactor;
    const desiredRotX =
      smoothPointerY * 0.34 +
      touchDragAngleX +
      currentScroll * 0.72 * motionFactor;
    const desiredRotZ =
      -smoothPointerX * 0.22 +
      Math.sin(currentScroll * Math.PI * 1.2) * 0.22 * motionFactor;
    globeGroup.rotation.x = THREE.MathUtils.damp(globeGroup.rotation.x, desiredRotX, 4.6, dt);
    globeGroup.rotation.z = THREE.MathUtils.damp(globeGroup.rotation.z, desiredRotZ, 4.6, dt);

    // Apply pointer horizontal sweep + touch spin to inner nano lattice for extra responsive depth
    nanoPoints.rotation.y = smoothPointerX * 0.55 + touchDragAngleY + elapsed * 0.05;
    networkLines.rotation.y = nanoPoints.rotation.y;
    hubNodes.rotation.y = nanoPoints.rotation.y;
    dataPackets.rotation.y = nanoPoints.rotation.y;
    digitalGrid.rotation.y = nanoPoints.rotation.y * 0.85;
    codeFragments.rotation.y = -elapsed * 0.08 + smoothPointerX * 0.25;

    ring1Mesh.rotation.z += dt * (0.18 + scrollVelocity * 0.35) * motionFactor;
    ring1Mesh.rotation.x = Math.PI * 0.35 + currentScroll * 0.65 * motionFactor;
    ring2Mesh.rotation.x -= dt * (0.15 + scrollVelocity * 0.3) * motionFactor;
    ring2Mesh.rotation.y = Math.PI * 0.42 - currentScroll * 0.72 * motionFactor;

    coreAura.position.x = globeGroup.position.x;
    coreAura.position.y = globeGroup.position.y;
    auraMat.opacity = 0.52 + Math.sin(elapsed * 1.2) * 0.07;

    dustField.rotation.y = elapsed * 0.025 + smoothPointerX * 0.06 + currentScroll * 0.25;
    dustField.rotation.x = smoothPointerY * 0.04;
    dustField.position.y = currentScroll * 0.9 * motionFactor;

    // Gentle camera parallax
    camera.position.x = THREE.MathUtils.damp(camera.position.x, smoothPointerX * 0.32, 3.4, dt);
    camera.position.y = THREE.MathUtils.damp(
      camera.position.y,
      smoothPointerY * 0.22 - currentScroll * 0.45 * motionFactor,
      3.4,
      dt
    );
    camera.position.z = THREE.MathUtils.damp(
      camera.position.z,
      currentCamDist - Math.sin(currentScroll * Math.PI) * 0.55 * motionFactor,
      3.4,
      dt
    );
    camera.lookAt(0, -currentScroll * 0.18 * motionFactor, 0);

    // Analytical ray-sphere intersection into local particle space for GPU proximity push
    if (globeUniforms.uPointerActive.value > 0.01) {
      _pointerNdc.set(smoothPointerX, smoothPointerY);
      _raycaster.setFromCamera(_pointerNdc, camera);
      globeGroup.updateMatrixWorld();
      _sphereCenterWorld.copy(globeGroup.position);
      _raySphere.center.copy(_sphereCenterWorld);
      _raySphere.radius = GLOBE_RADIUS * globeGroup.scale.x * 1.28;

      if (_raycaster.ray.intersectSphere(_raySphere, _localHit)) {
        _invGroupMatrix.copy(nanoPoints.matrixWorld).invert();
        _localHit.applyMatrix4(_invGroupMatrix).normalize();
        globeUniforms.uPointerLocal.value.lerp(_localHit, 0.35);
      }
    }

    renderer.render(scene, camera);
    scheduleNextFrame();
  }

  const handleVisibilityChange = () => {
    if (disposed) return;
    if (document.hidden) {
      pauseLoop();
    } else {
      startOrResumeLoop();
    }
  };

  document.addEventListener('visibilitychange', handleVisibilityChange);
  updateScrollBounds();
  if (canRenderNow()) {
    frameId = requestAnimationFrame(stepFrame);
  }

  return {
    isSoftwareRenderer: isSoftwareGl,
    updateConfig(nextPreset: ScenePresetConfig, nextEnergy: number) {
      activePreset = { ...nextPreset };
      activeEnergy = nextEnergy;
      updateScrollBounds();
    },
    setEnergy(nextEnergy: number) {
      activeEnergy = nextEnergy;
    },
    setStory(story: GlobeStoryState) {
      storyStageIndex = story.stageIndex;
      storyProgress = story.progress;
    },
    applyTouchImpulse(impulse: GlobeTouchImpulse) {
      isTouchDragging = impulse.isDragging;
      if (impulse.isDragging) {
        touchDragAngleY += impulse.dx * 0.0085;
        touchDragAngleX = THREE.MathUtils.clamp(
          touchDragAngleX + impulse.dy * 0.006,
          -0.65,
          0.65
        );
        touchVelY = THREE.MathUtils.clamp(impulse.dx * 0.14, -4.5, 4.5);
        touchVelX = THREE.MathUtils.clamp(impulse.dy * 0.09, -2.5, 2.5);
        pointerHoverStrength = 0.85;
        lastPointerMoveAt = performance.now();
      }
    },
    setViewportActive(active: boolean) {
      if (viewportActive === active) return;
      viewportActive = active;
      if (active) {
        startOrResumeLoop();
      } else {
        pauseLoop();
      }
    },
    dispose() {
      disposed = true;
      pauseLoop();
      resizeObserver?.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (hasFinePointer) {
        window.removeEventListener('pointermove', handlePointerMove);
        window.removeEventListener('pointerleave', handlePointerLeave);
      }
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('webglcontextlost', handleLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleRestored);

      nanoGeo.dispose();
      nanoMat.dispose();
      gridGeo.dispose();
      gridMat.dispose();
      networkGeo.dispose();
      networkMat.dispose();
      hubGeo.dispose();
      hubMat.dispose();
      packetGeo.dispose();
      packetMat.dispose();
      codeGeo.dispose();
      codeMat.dispose();
      codeAtlasTex.dispose();
      atmoGeo.dispose();
      atmoMat.dispose();
      ring1Geo.dispose();
      ring1Mat.dispose();
      ring2Geo.dispose();
      ring2Mat.dispose();
      auraGeo.dispose();
      auraMat.dispose();
      stageHaloTex.dispose();
      dustGeo.dispose();
      dustMat.dispose();
      renderer.dispose();

      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}
