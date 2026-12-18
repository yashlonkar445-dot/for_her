import * as THREE from 'three';
import { FlowerTypeId, WrapPreset } from '../data/catalog';

const petalTextureCache = new Map<string, THREE.CanvasTexture>();
const wrapTextureCache = new Map<string, { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture }>();
let satinBumpCache: THREE.CanvasTexture | null = null;

function createCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function seededRand(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Generates botanical canvas textures for petals/leaves.
 * UV convention for custom petal geometry:
 * u: 0..1 across width (0.5 is midrib)
 * v: 0..1 from base throat (0) to petal tip (1)
 */
export function getPetalTexture(type: FlowerTypeId): THREE.CanvasTexture {
  const cached = petalTextureCache.get(type);
  if (cached) return cached;

  const [canvas, ctx] = createCanvas(256, 512);
  const w = canvas.width;
  const h = canvas.height;
  const rand = seededRand(type.length * 997 + type.charCodeAt(0) * 31);

  if (type === 'white-oriental-lily') {
    const grad = ctx.createLinearGradient(0, h, 0, 0);
    grad.addColorStop(0, '#c8d99b'); // fresh lime throat
    grad.addColorStop(0.18, '#f5f6ea');
    grad.addColorStop(0.55, '#fdfcf9');
    grad.addColorStop(1, '#ffffff');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle midrib ridge & delicate translucent veins
    ctx.strokeStyle = 'rgba(202, 215, 162, 0.42)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(w * 0.5, h);
    ctx.lineTo(w * 0.5, h * 0.14);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(225, 222, 210, 0.35)';
    ctx.lineWidth = 1.2;
    for (let i = -5; i <= 5; i++) {
      if (i === 0) continue;
      ctx.beginPath();
      ctx.moveTo(w * 0.5 + i * 4, h);
      ctx.quadraticCurveTo(
        w * 0.5 + i * 19,
        h * 0.52,
        w * 0.5 + i * 15,
        h * 0.08
      );
      ctx.stroke();
    }
  } else if (type === 'stargazer-lily') {
    // Crisp white outer border with vibrant crimson-magenta core
    ctx.fillStyle = '#fff9fb';
    ctx.fillRect(0, 0, w, h);

    // Central magenta-crimson blush flame
    const radial = ctx.createRadialGradient(w * 0.5, h * 0.68, 8, w * 0.5, h * 0.56, w * 0.46);
    radial.addColorStop(0, '#a4164f');
    radial.addColorStop(0.45, '#d6346d');
    radial.addColorStop(0.76, '#ec7da5');
    radial.addColorStop(0.92, 'rgba(255, 246, 249, 0.4)');
    radial.addColorStop(1, 'rgba(255, 250, 252, 0)');
    ctx.fillStyle = radial;
    ctx.fillRect(0, 0, w, h);

    // Lime-cream throat star
    const throat = ctx.createLinearGradient(0, h, 0, h * 0.72);
    throat.addColorStop(0, '#c8d68b');
    throat.addColorStop(1, 'rgba(200, 214, 139, 0)');
    ctx.fillStyle = throat;
    ctx.fillRect(w * 0.35, h * 0.72, w * 0.3, h * 0.28);

    // Midrib highlight
    ctx.strokeStyle = 'rgba(255, 232, 240, 0.45)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(w * 0.5, h * 0.95);
    ctx.lineTo(w * 0.5, h * 0.15);
    ctx.stroke();

    // Raised dark plum/burgundy speckles
    for (let i = 0; i < 65; i++) {
      const y = h * (0.34 + rand() * 0.52);
      const spread = (1 - Math.abs(y / h - 0.62) * 1.4) * w * 0.26;
      const x = w * 0.5 + (rand() - 0.5) * 2 * Math.max(12, spread);
      const r = 1.6 + rand() * 2.8;
      ctx.fillStyle = `rgba(92, 8, 42, ${0.55 + rand() * 0.38})`;
      ctx.beginPath();
      ctx.ellipse(x, y, r * 0.85, r * 1.25, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (type === 'pink-asiatic-lily') {
    const grad = ctx.createLinearGradient(0, h, 0, 0);
    grad.addColorStop(0, '#f4ebd4');
    grad.addColorStop(0.22, '#f28fa8');
    grad.addColorStop(0.65, '#f8b7c7');
    grad.addColorStop(1, '#fde4ea');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Soft rose veins
    ctx.strokeStyle = 'rgba(218, 102, 134, 0.28)';
    ctx.lineWidth = 1.5;
    for (let i = -4; i <= 4; i++) {
      ctx.beginPath();
      ctx.moveTo(w * 0.5 + i * 5, h);
      ctx.quadraticCurveTo(w * 0.5 + i * 16, h * 0.5, w * 0.5 + i * 11, h * 0.1);
      ctx.stroke();
    }

    // Subtle delicate freckles near throat
    for (let i = 0; i < 34; i++) {
      const y = h * (0.52 + rand() * 0.34);
      const x = w * 0.5 + (rand() - 0.5) * w * 0.34;
      const r = 1.2 + rand() * 1.8;
      ctx.fillStyle = `rgba(148, 42, 74, ${0.42 + rand() * 0.35})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (type === 'golden-tiger-lily') {
    const grad = ctx.createLinearGradient(0, h, 0, 0);
    grad.addColorStop(0, '#e36319');
    grad.addColorStop(0.35, '#f18928');
    grad.addColorStop(0.78, '#f8ad3c');
    grad.addColorStop(1, '#fcc96a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle lighter midrib groove
    ctx.strokeStyle = 'rgba(255, 224, 150, 0.38)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(w * 0.5, h);
    ctx.lineTo(w * 0.5, h * 0.12);
    ctx.stroke();

    // Rich mahogany-espresso tiger speckles
    for (let i = 0; i < 82; i++) {
      const y = h * (0.28 + rand() * 0.62);
      const x = w * 0.5 + (rand() - 0.5) * w * 0.44;
      const r = 1.8 + rand() * 3.1;
      ctx.fillStyle = `rgba(66, 20, 6, ${0.68 + rand() * 0.28})`;
      ctx.beginPath();
      ctx.ellipse(x, y, r * 0.9, r * 1.35, (rand() - 0.5) * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (type === 'calla-lily') {
    const grad = ctx.createLinearGradient(0, h, 0, 0);
    grad.addColorStop(0, '#b7c785');
    grad.addColorStop(0.16, '#efe8d5');
    grad.addColorStop(0.55, '#faf6ec');
    grad.addColorStop(1, '#fffdf9');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(224, 214, 195, 0.35)';
    ctx.lineWidth = 1;
    for (let i = 1; i < 18; i++) {
      const x = (w / 18) * i;
      ctx.beginPath();
      ctx.moveTo(x, h);
      ctx.lineTo(x, 0);
      ctx.stroke();
    }
  } else if (type === 'blush-peony') {
    const grad = ctx.createLinearGradient(0, h, 0, 0);
    grad.addColorStop(0, '#db7c94');
    grad.addColorStop(0.35, '#f1b3c2');
    grad.addColorStop(0.75, '#fad8e0');
    grad.addColorStop(1, '#fff3f6');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(224, 134, 158, 0.24)';
    ctx.lineWidth = 1.2;
    for (let i = -5; i <= 5; i++) {
      ctx.beginPath();
      ctx.moveTo(w * 0.5 + i * 4, h);
      ctx.quadraticCurveTo(w * 0.5 + i * 22, h * 0.45, w * 0.5 + i * 20, 0);
      ctx.stroke();
    }
  } else if (type === 'lavender-freesia') {
    const grad = ctx.createLinearGradient(0, h, 0, 0);
    grad.addColorStop(0, '#f3ebd8');
    grad.addColorStop(0.28, '#cab4ea');
    grad.addColorStop(0.7, '#ae8fdc');
    grad.addColorStop(1, '#9875ce');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(116, 82, 174, 0.32)';
    ctx.lineWidth = 1.5;
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(w * 0.5 + i * 6, h);
      ctx.lineTo(w * 0.5 + i * 16, h * 0.1);
      ctx.stroke();
    }
  } else {
    // Generic leaf / subtle tone
    const grad = ctx.createLinearGradient(0, h, 0, 0);
    grad.addColorStop(0, '#5a805f');
    grad.addColorStop(1, '#84aa8c');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  petalTextureCache.set(type, texture);
  return texture;
}

/**
 * Generates procedural wrapping paper albedo + weave/fiber bump textures.
 */
export function getWrapTextures(preset: WrapPreset): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const cached = wrapTextureCache.get(preset.id);
  if (cached) return cached;

  const size = 256;
  const [cCanvas, cCtx] = createCanvas(size, size);
  const [bCanvas, bCtx] = createCanvas(size, size);
  const rand = seededRand(preset.id.length * 419 + 17);

  cCtx.fillStyle = preset.outerColor;
  cCtx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  if (preset.weaveType === 'linen') {
    for (let y = 0; y < size; y += 3) {
      const alpha = 0.04 + rand() * 0.05;
      cCtx.fillStyle = rand() > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(110,92,70,${alpha})`;
      cCtx.fillRect(0, y, size, 1.5);
      bCtx.fillStyle = y % 6 === 0 ? '#969696' : '#6c6c6c';
      bCtx.fillRect(0, y, size, 1.5);
    }
    for (let x = 0; x < size; x += 3) {
      const alpha = 0.04 + rand() * 0.05;
      cCtx.fillStyle = rand() > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(110,92,70,${alpha})`;
      cCtx.fillRect(x, 0, 1.5, size);
      bCtx.fillStyle = x % 6 === 0 ? '#929292' : '#707070';
      bCtx.fillRect(x, 0, 1.5, size);
    }
  } else if (preset.weaveType === 'kraft') {
    // Organic unbleached fibers
    for (let i = 0; i < 650; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const len = 3 + rand() * 9;
      const ang = rand() * Math.PI;
      cCtx.strokeStyle = rand() > 0.4 ? 'rgba(92, 64, 38, 0.14)' : 'rgba(242, 224, 198, 0.12)';
      cCtx.lineWidth = 0.9;
      cCtx.beginPath();
      cCtx.moveTo(x, y);
      cCtx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
      cCtx.stroke();

      bCtx.strokeStyle = rand() > 0.5 ? '#9c9c9c' : '#666666';
      bCtx.lineWidth = 1;
      bCtx.beginPath();
      bCtx.moveTo(x, y);
      bCtx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
      bCtx.stroke();
    }
  } else if (preset.weaveType === 'tissue') {
    // Fine crêpe ripples
    for (let i = 0; i < 110; i++) {
      const y = rand() * size;
      cCtx.strokeStyle = rand() > 0.5 ? 'rgba(255,255,255,0.16)' : 'rgba(195,140,152,0.12)';
      cCtx.lineWidth = 1.5;
      cCtx.beginPath();
      cCtx.moveTo(0, y);
      cCtx.bezierCurveTo(size * 0.33, y + (rand() - 0.5) * 14, size * 0.66, y + (rand() - 0.5) * 14, size, y);
      cCtx.stroke();

      bCtx.strokeStyle = rand() > 0.5 ? '#989898' : '#686868';
      bCtx.lineWidth = 1.8;
      bCtx.beginPath();
      bCtx.moveTo(0, y);
      bCtx.bezierCurveTo(size * 0.33, y + (rand() - 0.5) * 12, size * 0.66, y + (rand() - 0.5) * 12, size, y);
      bCtx.stroke();
    }
  } else if (preset.weaveType === 'vellum') {
    // Frosted translucent parchment speckle
    for (let i = 0; i < 420; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 1 + rand() * 3;
      cCtx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(155,175,160,0.07)';
      cCtx.beginPath();
      cCtx.arc(x, y, r, 0, Math.PI * 2);
      cCtx.fill();
    }
  } else {
    // Charcoal matte grain
    for (let i = 0; i < 800; i++) {
      const x = rand() * size;
      const y = rand() * size;
      cCtx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.08)';
      cCtx.fillRect(x, y, 2, 2);
      bCtx.fillStyle = rand() > 0.5 ? '#8e8e8e' : '#727272';
      bCtx.fillRect(x, y, 2, 2);
    }
  }

  const map = new THREE.CanvasTexture(cCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 2);

  const bumpMap = new THREE.CanvasTexture(bCanvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2, 2);

  const result = { map, bumpMap };
  wrapTextureCache.set(preset.id, result);
  return result;
}

/** Fine silk ribbon sheen bump texture */
export function getRibbonSatinBump(): THREE.CanvasTexture {
  if (satinBumpCache) return satinBumpCache;
  const [canvas, ctx] = createCanvas(128, 128);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 2) {
    ctx.fillStyle = y % 4 === 0 ? '#8c8c8c' : '#767676';
    ctx.fillRect(0, y, 128, 1);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 1);
  satinBumpCache = tex;
  return tex;
}
