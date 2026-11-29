import * as THREE from 'three';

export function createPlanetSurfaceTexture(
  primaryHex: string,
  secondaryHex: string,
  pattern: 'core' | 'network' | 'os' | 'web' | 'nexus',
  maxAnisotropy = 4
): THREE.CanvasTexture {
  const width = 512;
  const height = 256;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Sleek obsidian & graphite surface base
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, '#09090b');
    grad.addColorStop(0.5, '#141418');
    grad.addColorStop(1, '#09090b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Subtle precision architectural grid
    ctx.strokeStyle = '#ffffff';
    ctx.globalAlpha = 0.07;
    ctx.lineWidth = 1;
    for (let x = 0; x <= width; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y <= height; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Pattern-specific clean vector detailing
    ctx.globalAlpha = 0.48;
    if (pattern === 'core' || pattern === 'network') {
      for (let i = 0; i < 42; i++) {
        const x1 = (i * 73) % width;
        const y1 = 24 + ((i * 47) % (height - 48));
        const x2 = x1 + (i % 2 === 0 ? 1 : -1) * 44;
        const y2 = y1 + (i % 3 === 0 ? 18 : -18);

        ctx.strokeStyle = i % 2 === 0 ? primaryHex : secondaryHex;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();

        ctx.fillStyle = primaryHex;
        ctx.beginPath();
        ctx.arc(x2, y2, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (pattern === 'os') {
      for (let row = 0; row < 6; row++) {
        for (let col = 0; col < 12; col++) {
          if ((row + col) % 3 === 0) continue;
          const x = col * 42 + (row % 2) * 21 + 6;
          const y = row * 40 + 12;
          ctx.strokeStyle = (row + col) % 2 === 0 ? primaryHex : secondaryHex;
          ctx.lineWidth = 1.2;
          ctx.strokeRect(x, y, 28, 22);
        }
      }
    } else if (pattern === 'web') {
      for (let i = 0; i < 16; i++) {
        const x = (i * 59) % (width - 60);
        const y = 20 + ((i * 37) % (height - 50));
        ctx.strokeStyle = i % 3 === 0 ? secondaryHex : primaryHex;
        ctx.lineWidth = 1.3;
        ctx.strokeRect(x, y, 48, 26);
        ctx.beginPath();
        ctx.moveTo(x, y + 8);
        ctx.lineTo(x + 48, y + 8);
        ctx.stroke();
      }
    } else {
      for (let i = 0; i < 14; i++) {
        const cx = (i * 83) % width;
        const cy = 28 + ((i * 53) % (height - 56));
        ctx.strokeStyle = i % 2 === 0 ? primaryHex : secondaryHex;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.arc(cx, cy, 14 + (i % 3) * 8, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = primaryHex;
        ctx.beginPath();
        ctx.arc(cx, cy, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Subtle equatorial hairline highlight
    ctx.globalAlpha = 0.22;
    const eqGrad = ctx.createLinearGradient(0, height * 0.44, 0, height * 0.56);
    eqGrad.addColorStop(0, 'transparent');
    eqGrad.addColorStop(0.5, primaryHex);
    eqGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = eqGrad;
    ctx.fillRect(0, height * 0.44, width, height * 0.12);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.anisotropy = Math.min(maxAnisotropy, 8);
  texture.needsUpdate = true;
  return texture;
}
