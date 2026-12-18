import * as THREE from 'three';

/**
 * Rounded, subtly cupped Silver Dollar Eucalyptus leaf (BufferGeometry).
 */
export function buildEucalyptusLeafGeometry(radius = 0.044): THREE.BufferGeometry {
  const segU = 8;
  const segV = 8;
  const positions: number[] = [];
  const indices: number[] = [];

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV; // 0 = stem attachment, 1 = outer edge
    const z = v * radius * 1.85;
    const widthProfile = Math.sin(Math.pow(v, 0.72) * Math.PI) * radius * 1.95;

    for (let iu = 0; iu <= segU; iu++) {
      const u = iu / segU;
      const s = (u - 0.5) * 2;
      const x = s * widthProfile * 0.5;
      // Gentle cupped saucer curve + subtle midrib dip
      const y = Math.pow(s, 2) * 0.007 + Math.sin(v * Math.PI) * 0.004;
      positions.push(x, y, z);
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
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Fan-shaped scalloped Maidenhair Fern leaflet (pinna) with subtle organic camber.
 */
export function buildFernPinnaGeometry(size = 0.032): THREE.BufferGeometry {
  const segR = 4;
  const segA = 8;
  const positions: number[] = [];
  const indices: number[] = [];

  for (let ir = 0; ir <= segR; ir++) {
    const rNorm = ir / segR;
    for (let ia = 0; ia <= segA; ia++) {
      const aNorm = ia / segA;
      const theta = (aNorm - 0.5) * Math.PI * 0.85;
      // Scalloped outer lobes along the fan margin
      const scallop = 1 + Math.sin(aNorm * Math.PI * 4) * 0.08 * rNorm;
      const r = rNorm * size * scallop;
      const x = Math.sin(theta) * r;
      const z = Math.cos(theta) * r;
      const y = Math.sin(rNorm * Math.PI * 0.8) * 0.004 - Math.pow(rNorm, 2) * 0.003;
      positions.push(x, y, z);
    }
  }

  for (let ir = 0; ir < segR; ir++) {
    for (let ia = 0; ia < segA; ia++) {
      const a = ir * (segA + 1) + ia;
      const b = a + 1;
      const c = a + (segA + 1);
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}
