import * as THREE from 'three';

export interface LilyMorphology {
  petalLength: number;
  petalWidth: number;
  trumpetFlare: number;
  recurvedTip: number;
  cupDepth: number;
  ruffleAmp: number;
  stamenLength: number;
  antherColor: string;
  filamentColor: string;
}

export const LILY_MORPHOLOGIES: Record<
  'white-oriental-lily' | 'stargazer-lily' | 'pink-asiatic-lily' | 'golden-tiger-lily',
  LilyMorphology
> = {
  'white-oriental-lily': {
    petalLength: 0.255,
    petalWidth: 0.098,
    trumpetFlare: 0.72,
    recurvedTip: 0.088,
    cupDepth: 0.022,
    ruffleAmp: 0.007,
    stamenLength: 0.165,
    antherColor: '#b85c1b',
    filamentColor: '#dce6bd',
  },
  'stargazer-lily': {
    petalLength: 0.245,
    petalWidth: 0.094,
    trumpetFlare: 0.78,
    recurvedTip: 0.075,
    cupDepth: 0.02,
    ruffleAmp: 0.006,
    stamenLength: 0.16,
    antherColor: '#8d2f18',
    filamentColor: '#e7b5c4',
  },
  'pink-asiatic-lily': {
    petalLength: 0.21,
    petalWidth: 0.074,
    trumpetFlare: 0.62,
    recurvedTip: 0.048,
    cupDepth: 0.018,
    ruffleAmp: 0.0025,
    stamenLength: 0.145,
    antherColor: '#9e3e1c',
    filamentColor: '#f3cfd8',
  },
  'golden-tiger-lily': {
    petalLength: 0.225,
    petalWidth: 0.068,
    trumpetFlare: 0.88,
    recurvedTip: 0.145, // strongly reflexed turk's-cap curve
    cupDepth: 0.015,
    ruffleAmp: 0.002,
    stamenLength: 0.175,
    antherColor: '#66240c',
    filamentColor: '#f4b362',
  },
};

/**
 * Custom bent BufferGeometry for a single sculpted lily tepal with:
 * - tapered throat & pointed apex
 * - midrib longitudinal arch + recurved tip
 * - transverse cup/midrib keel
 * - delicate margin ruffles
 */
export function buildLilyPetalGeometry(
  morph: LilyMorphology,
  isInner: boolean
): THREE.BufferGeometry {
  const segU = 12;
  const segV = 20;
  const len = morph.petalLength * (isInner ? 0.96 : 1.0);
  const maxW = morph.petalWidth * (isInner ? 1.08 : 0.94);

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV; // 0 = base, 1 = tip

    // Botanical tepal silhouette: narrow nectar base -> broad belly -> pointed tip
    const widthShape = Math.sin(Math.pow(v, 0.68) * Math.PI) * (0.28 + 0.72 * Math.sin(v * Math.PI * 0.82));
    const halfW = Math.max(0.004, widthShape * maxW * 0.5);

    // Flared trumpet curve transitioning into graceful recurved tip
    const radialOut =
      Math.pow(v, 0.85) * len * morph.trumpetFlare +
      Math.pow(Math.max(0, v - 0.55) / 0.45, 2) * morph.recurvedTip * 0.38;
    const heightY =
      Math.pow(v, 0.72) * len * (1.0 - morph.trumpetFlare * 0.35) -
      Math.pow(Math.max(0, v - 0.48) / 0.52, 2.15) * morph.recurvedTip;

    for (let iu = 0; iu <= segU; iu++) {
      const u = iu / segU; // 0..1
      const s = (u - 0.5) * 2; // -1..1

      const x = s * halfW;
      // Transverse cupping + central midrib furrow
      const midribKeel = Math.exp(-Math.pow(s * 3.5, 2)) * -0.0045 * (1 - v * 0.6);
      const cupLift = Math.pow(s, 2) * morph.cupDepth * Math.sin(v * Math.PI);
      const ruffle =
        Math.pow(Math.abs(s), 1.6) *
        Math.sin(v * Math.PI * 6.5) *
        morph.ruffleAmp *
        Math.sin(v * Math.PI);

      // Slight forward/backward normal displacement along petal face
      const y = heightY + cupLift + midribKeel + ruffle;
      const z = radialOut - Math.pow(s, 2) * 0.008 * Math.sin(v * Math.PI);

      positions.push(x, y, z);
      uvs.push(u, 1 - v); // v=0 at bottom of canvas texture (throat) -> v=1 at tip
    }
  }

  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * (segU + 1) + iu;
      const b = a + 1;
      const c = a + (segU + 1);
      const d = c + 1;
      indices.push(a, b, c, b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/** Curved filament geometry for lily stamens */
export function buildStamenFilamentGeometry(length: number, flare = 0.042): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.008, 0),
    new THREE.Vector3(0, length * 0.45, flare * 0.45),
    new THREE.Vector3(0, length * 0.82, flare * 1.1),
    new THREE.Vector3(0, length, flare * 0.92),
  ]);
  return new THREE.TubeGeometry(curve, 12, 0.0024, 6, false);
}

/** Central lily pistil (style curving slightly with tri-lobed stigma tip) */
export function buildPistilGeometry(length: number): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.006, 0),
    new THREE.Vector3(0.004, length * 0.5, 0.008),
    new THREE.Vector3(0.008, length * 0.9, 0.022),
    new THREE.Vector3(0.01, length * 1.08, 0.028),
  ]);
  return new THREE.TubeGeometry(curve, 12, 0.0034, 7, false);
}

/**
 * Builds the iconic Calla Lily spiral-wrapped trumpet spathe with overlapping collar
 * and gracefully pointed flared lip.
 */
export function buildCallaSpatheGeometry(): THREE.BufferGeometry {
  const segU = 28;
  const segV = 22;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV; // 0 = base at stem top, 1 = flared rim
    const height = Math.pow(v, 0.92) * 0.24;

    // Asymmetric open spiral: spans > 2*PI so inner edge tucks gracefully inside outer overlap
    for (let iu = 0; iu <= segU; iu++) {
      const u = iu / segU;
      const theta = -Math.PI * 0.15 + u * Math.PI * 2.28;

      // Radius grows from narrow stem socket to flared funnel, with spiral overlap
      const baseR = 0.012 + Math.pow(v, 1.42) * 0.068;
      // Subtle radial spiral offset so the seam wraps cleanly over itself
      const spiralOffset = (u - 0.5) * 0.012 * v;
      // Dramatic pointed lip on one side (theta ~ PI)
      const lipFactor = Math.max(0, Math.cos(theta - Math.PI * 0.95));
      const lipFlare = Math.pow(v, 2.0) * lipFactor * 0.055;
      const lipDip = Math.pow(v, 1.8) * lipFactor * 0.035;

      const r = baseR + spiralOffset + lipFlare * 0.55;
      const x = Math.cos(theta) * r;
      const z = Math.sin(theta) * r;
      const y = height + lipFlare * 0.72 - Math.pow(Math.max(0, v - 0.72) / 0.28, 2) * lipDip * 0.6;

      positions.push(x, y, z);
      uvs.push(u, 1 - v);
    }
  }

  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * (segU + 1) + iu;
      const b = a + 1;
      const c = a + (segU + 1);
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export function buildCallaSpadixGeometry(): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.015, 0),
    new THREE.Vector3(-0.002, 0.07, 0.002),
    new THREE.Vector3(-0.004, 0.145, 0.004),
  ]);
  return new THREE.TubeGeometry(curve, 12, 0.0085, 10, false);
}
