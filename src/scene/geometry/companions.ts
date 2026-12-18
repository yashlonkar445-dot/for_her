import * as THREE from 'three';

/**
 * Cupped silk peony petal (rounded broad ruffled bowl).
 */
export function buildPeonyPetalGeometry(
  length: number,
  width: number,
  cupTilt: number,
  cupCurve: number
): THREE.BufferGeometry {
  const segU = 10;
  const segV = 12;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV;
    const wFactor = Math.sin(Math.pow(v, 0.6) * Math.PI) * (0.4 + 0.6 * Math.pow(v, 0.4));
    const halfW = Math.max(0.004, wFactor * width * 0.5);

    const y = Math.sin(v * Math.PI * 0.55) * length * Math.cos(cupTilt);
    const zBase =
      Math.pow(v, 0.85) * length * Math.sin(cupTilt) -
      Math.pow(v, 2.2) * cupCurve;

    for (let iu = 0; iu <= segU; iu++) {
      const u = iu / segU;
      const s = (u - 0.5) * 2;
      const x = s * halfW;
      const bowl = Math.pow(s, 2) * cupCurve * 0.9 * Math.sin(v * Math.PI);
      const ruffle = Math.sin(u * Math.PI * 5) * 0.0035 * Math.pow(v, 1.5);
      positions.push(x, y + ruffle, zBase - bowl);
      uvs.push(u, 1 - v);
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

/**
 * Small flared trumpet petal for Lavender Freesia florets.
 */
export function buildFreesiaPetalGeometry(): THREE.BufferGeometry {
  const segU = 6;
  const segV = 8;
  const len = 0.044;
  const maxW = 0.022;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV;
    const halfW = Math.sin(Math.pow(v, 0.7) * Math.PI) * maxW * 0.5 + 0.0018 * (1 - v);
    const y = v * len * 0.85;
    const z = Math.pow(v, 1.55) * 0.024;
    for (let iu = 0; iu <= segU; iu++) {
      const u = iu / segU;
      const s = (u - 0.5) * 2;
      positions.push(s * halfW, y, z - Math.pow(s, 2) * 0.004);
      uvs.push(u, 1 - v);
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

/**
 * Arching freesia inflorescence tip curve along which florets sit.
 */
export function buildFreesiaArchCurve(): THREE.CatmullRomCurve3 {
  return new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.02, 0),
    new THREE.Vector3(0.008, 0.05, 0.025),
    new THREE.Vector3(0.015, 0.1, 0.075),
    new THREE.Vector3(0.018, 0.118, 0.135),
  ]);
}

/**
 * Builds a single crisp 5-petaled starry Gypsophila (Baby's Breath) mini-blossom geometry
 * merged into one lightweight BufferGeometry so clusters look genuinely floral.
 */
export function buildBabysBreathBlossomGeometry(): THREE.BufferGeometry {
  const positions: number[] = [];
  const indices: number[] = [];
  let vertOffset = 0;

  const petals = 5;
  const rInner = 0.0022;
  const rOuter = 0.0125;

  for (let p = 0; p < petals; p++) {
    const a = (p / petals) * Math.PI * 2;
    const aL = a - 0.36;
    const aR = a + 0.36;

    // 4 vertices forming a cupped diamond-teardrop mini petal
    const pBase = [Math.cos(a) * rInner, 0, Math.sin(a) * rInner];
    const pLeft = [Math.cos(aL) * rOuter * 0.68, 0.0035, Math.sin(aL) * rOuter * 0.68];
    const pRight = [Math.cos(aR) * rOuter * 0.68, 0.0035, Math.sin(aR) * rOuter * 0.68];
    const pTip = [Math.cos(a) * rOuter, 0.0055, Math.sin(a) * rOuter];

    positions.push(...pBase, ...pLeft, ...pRight, ...pTip);
    indices.push(
      vertOffset,
      vertOffset + 1,
      vertOffset + 3,
      vertOffset,
      vertOffset + 3,
      vertOffset + 2
    );
    vertOffset += 4;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}
