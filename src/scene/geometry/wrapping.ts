import * as THREE from 'three';

/**
 * Builds a layered editorial paper wrap sheet curved around the bouquet waist,
 * with crisp pleat folds, flared asymmetric upper collar, and tapered lower handle.
 * Waist sits at y = -0.44; bottom handle ends around y = -1.16.
 */
export function buildWrapSheetGeometry(options: {
  startAngle: number;
  arcSpan: number;
  yBottom: number;
  yTop: number;
  rBottom: number;
  rWaist: number;
  rTop: number;
  pleatCount: number;
  pleatDepth: number;
  collarDipFront?: number;
}): THREE.BufferGeometry {
  const {
    startAngle,
    arcSpan,
    yBottom,
    yTop,
    rBottom,
    rWaist,
    rTop,
    pleatCount,
    pleatDepth,
    collarDipFront = 0,
  } = options;

  const segU = 42;
  const segV = 26;
  const waistY = -0.44;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV; // 0 = bottom cuff, 1 = top collar edge
    const rawY = THREE.MathUtils.lerp(yBottom, yTop, v);

    for (let iu = 0; iu <= segU; iu++) {
      const u = iu / segU;
      const theta = startAngle + u * arcSpan;

      // Pinched hourglass profile centered at the ribbon waist
      let radius: number;
      if (rawY <= waistY) {
        const t = (rawY - yBottom) / Math.max(0.001, waistY - yBottom);
        radius = THREE.MathUtils.lerp(rBottom, rWaist, Math.pow(t, 0.8));
      } else {
        const t = (rawY - waistY) / Math.max(0.001, yTop - waistY);
        radius = THREE.MathUtils.lerp(rWaist, rTop, Math.pow(t, 1.18));
      }

      // Soft origami pleat folds widening toward top collar
      const pleatEnv = rawY > waistY ? Math.pow((rawY - waistY) / (yTop - waistY), 1.1) : 0.25;
      const pleat = Math.sin(u * Math.PI * pleatCount) * pleatDepth * pleatEnv;

      // Slight folded curl outward at upper collar edge
      const collarLipCurl =
        rawY > waistY ? Math.pow((rawY - waistY) / (yTop - waistY), 2.5) * 0.032 : 0;

      // Optional asymmetric collar dip at the front (+Z side, theta near PI/2)
      const frontAlign = Math.max(0, Math.sin(theta));
      const edgeTaper = Math.sin(u * Math.PI);
      const y =
        rawY -
        collarDipFront * frontAlign * Math.pow(v, 2.2) +
        Math.sin(u * Math.PI * 2.5) * 0.015 * Math.pow(v, 2) * edgeTaper;

      const finalR = radius + pleat + collarLipCurl;
      const x = Math.cos(theta) * finalR;
      const z = Math.sin(theta) * finalR;

      positions.push(x, y, z);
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

/**
 * Builds a flat 3D pinched satin ribbon loop extruded along a figure-loop curve.
 */
export function buildRibbonLoopGeometry(
  loopWidth = 0.13,
  loopHeight = 0.058,
  bandWidth = 0.034
): THREE.BufferGeometry {
  const segU = 26;
  const segV = 4;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iu = 0; iu <= segU; iu++) {
    const t = iu / segU; // 0..1 around the teardrop loop
    const angle = t * Math.PI * 2;
    // Teardrop bow loop curve extending along +X, pinched at origin (knot)
    const pinch = Math.sin(t * Math.PI); // 0 at knot, 1 at outer belly
    const cx = Math.pow(pinch, 0.85) * loopWidth;
    const cy = Math.sin(angle) * loopHeight * 0.55;
    const cz = Math.sin(t * Math.PI) * 0.024 + (1 - Math.cos(angle)) * 0.008;

    // Tangent approx for perpendicular ribbon width
    const halfBand = bandWidth * (0.28 + 0.72 * pinch) * 0.5;

    for (let iv = 0; iv <= segV; iv++) {
      const v = iv / segV;
      const s = (v - 0.5) * 2;
      positions.push(
        cx,
        cy + s * halfBand * 0.78,
        cz + s * halfBand * 0.62
      );
      uvs.push(t, v);
    }
  }

  for (let iu = 0; iu < segU; iu++) {
    for (let iv = 0; iv < segV; iv++) {
      const a = iu * (segV + 1) + iv;
      const b = a + 1;
      const c = a + (segV + 1);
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
 * Builds a flowing ribbon tail/streamer strip along a 3D spline with V-notched tip.
 */
export function buildRibbonTailGeometry(
  curvePoints: THREE.Vector3[],
  width = 0.032
): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(curvePoints);
  const segU = 22;
  const segV = 4;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iu = 0; iu <= segU; iu++) {
    const t = iu / segU;
    const pt = curve.getPoint(t);
    const tan = curve.getTangent(t);
    const side = new THREE.Vector3(-tan.z, 0, tan.x).normalize();
    if (side.lengthSq() < 0.01) side.set(1, 0, 0);

    const w = width * (0.45 + 0.55 * Math.sin(Math.min(1, t * 2) * Math.PI * 0.5));
    for (let iv = 0; iv <= segV; iv++) {
      const v = iv / segV;
      const s = (v - 0.5) * 2;
      // Dovetailed V-notch at the very tip
      const notch = t > 0.88 ? (1 - Math.abs(s)) * (t - 0.88) * 0.14 : 0;
      const p = pt
        .clone()
        .addScaledVector(side, s * w * 0.5)
        .addScaledVector(tan, -notch);
      positions.push(p.x, p.y, p.z);
      uvs.push(t, v);
    }
  }

  for (let iu = 0; iu < segU; iu++) {
    for (let iv = 0; iv < segV; iv++) {
      const a = iu * (segV + 1) + iv;
      const b = a + 1;
      const c = a + (segV + 1);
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
