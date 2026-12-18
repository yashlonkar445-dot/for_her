import * as THREE from 'three';

/**
 * Builds a single curved botanical stem from the bouquet waist up to the flower head
 * at local [0, 0, 0], plus optional curved lanceolate leaves along the stem.
 */
export function buildCurvedStemGeometry(
  headOffset: [number, number, number],
  headRot: [number, number, number],
  radius = 0.015,
  waistY = -0.44
): {
  stemGeometry: THREE.BufferGeometry;
  curve: THREE.CatmullRomCurve3;
} {
  // Compute world-space waist target relative to stem's own local origin (head is at [0,0,0])
  const waistWorld = new THREE.Vector3(
    headOffset[0] * 0.13 - headOffset[0],
    waistY - (headOffset[1] + 0.18),
    headOffset[2] * 0.13 - headOffset[2]
  );

  // Lower stem tip descending gracefully into the wrapping cone handle
  const tailWorld = new THREE.Vector3(
    waistWorld.x * 1.06,
    waistWorld.y - 0.34,
    waistWorld.z * 1.06
  );

  // Undo the head rotation so stem geometry lives inside the rotated stem group cleanly
  const invQuat = new THREE.Quaternion()
    .setFromEuler(new THREE.Euler(headRot[0], headRot[1], headRot[2]))
    .invert();

  const p0 = tailWorld.clone().applyQuaternion(invQuat);
  const p1 = waistWorld.clone().applyQuaternion(invQuat);
  const p2 = new THREE.Vector3(
    p1.x * 0.42,
    p1.y * 0.42,
    p1.z * 0.42
  );
  const p3 = new THREE.Vector3(0, -0.04, 0);
  const p4 = new THREE.Vector3(0, 0.005, 0);

  const curve = new THREE.CatmullRomCurve3([p0, p1, p2, p3, p4]);
  const stemGeometry = new THREE.TubeGeometry(curve, 18, radius, 8, false);
  return { stemGeometry, curve };
}

/**
 * Builds an arched, slightly folded lanceolate lily leaf (never a flat plane).
 */
export function buildLanceLeafGeometry(
  length = 0.24,
  width = 0.048,
  arch = 0.07
): THREE.BufferGeometry {
  const segU = 6;
  const segV = 12;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV; // 0 = base, 1 = tip
    const profileWidth = Math.sin(Math.pow(v, 0.72) * Math.PI) * width;
    const zPos = v * length;
    const yArch = Math.sin(v * Math.PI * 0.88) * arch - Math.pow(v, 2.2) * arch * 1.25;

    for (let iu = 0; iu <= segU; iu++) {
      const u = iu / segU; // 0..1
      const s = (u - 0.5) * 2; // -1..1
      const x = s * profileWidth * 0.5;
      // Gentle V-fold along midrib
      const vFold = Math.abs(s) * 0.009 * (1 - v * 0.4);
      positions.push(x, yArch + vFold, zPos);
      uvs.push(u, v);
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
