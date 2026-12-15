import * as THREE from 'three';

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!];
}

/** Board-formed warm architectural concrete texture with subtle plank seams & tie holes */
export function makeBoardFormedConcreteTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#ddd7cc';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle horizontal board bands
  const bands = 8;
  const bh = 512 / bands;
  for (let i = 0; i < bands; i++) {
    const shade = 216 + ((i * 17) % 14) - 7;
    ctx.fillStyle = `rgb(${shade + 5}, ${shade}, ${shade - 9})`;
    ctx.fillRect(0, i * bh, 512, bh);
    // Fine grain noise lines
    ctx.fillStyle = 'rgba(80, 74, 66, 0.06)';
    for (let g = 0; g < 18; g++) {
      ctx.fillRect(0, i * bh + ((g * 29) % bh), 512, 1.5);
    }
    // Crisp seam line
    ctx.fillStyle = 'rgba(72, 68, 62, 0.24)';
    ctx.fillRect(0, i * bh, 512, 2);
    // Subtle tie-rod dimples
    if (i % 2 === 1) {
      for (const tx of [128, 384]) {
        ctx.fillStyle = 'rgba(70, 65, 58, 0.32)';
        ctx.beginPath();
        ctx.arc(tx, i * bh + bh * 0.5, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** Rich warm Burma teak slatted timber texture with deep shadow reveals */
export function makeBurmaTeakTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#5c381c';
  ctx.fillRect(0, 0, 512, 512);

  const slats = 16;
  const sh = 512 / slats;
  for (let i = 0; i < slats; i++) {
    const r = 158 + ((i * 23) % 24) - 12;
    const g = 100 + ((i * 13) % 16) - 8;
    const b = 54 + ((i * 11) % 12) - 6;
    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.fillRect(0, i * sh + 3, 512, sh - 5);

    // Organic horizontal wood grain streaks
    ctx.fillStyle = 'rgba(65, 36, 14, 0.16)';
    for (let k = 0; k < 6; k++) {
      ctx.fillRect((k * 97 + i * 31) % 420, i * sh + 5 + k * 4, 140, 1.4);
    }
    // Deep recessed dark shadow gap between teak slats
    ctx.fillStyle = 'rgba(26, 15, 8, 0.72)';
    ctx.fillRect(0, i * sh, 512, 3.5);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** Perforated handcrafted Bangladeshi terracotta brick jali screen texture */
export function makeTerracottaJaliTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#b45334';
  ctx.fillRect(0, 0, 512, 512);

  const rows = 16;
  const cols = 8;
  const rh = 512 / rows;
  const cw = 512 / cols;

  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (cw * 0.5);
    for (let col = -1; col <= cols; col++) {
      const x = col * cw + offset;
      const y = r * rh;
      // Alternating fired clay brick tones
      const dr = ((r * 19 + col * 31) % 24) - 12;
      ctx.fillStyle = `rgb(${182 + dr}, ${84 + Math.round(dr * 0.45)}, ${54 + Math.round(dr * 0.35)})`;
      ctx.fillRect(x + 2, y + 2, cw - 4, rh - 4);

      // Deep dark geometric jali shadow aperture on alternating bricks
      if ((r + col) % 2 === 0) {
        ctx.fillStyle = '#251410';
        ctx.fillRect(x + cw * 0.24, y + 6, cw * 0.52, rh - 12);
        // Inner warm bevel catchlight
        ctx.fillStyle = 'rgba(244, 162, 114, 0.35)';
        ctx.fillRect(x + cw * 0.24, y + rh - 7, cw * 0.52, 2);
      }
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.5, 2.2);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** Handcrafted Bangladeshi warm red-earth exposed architectural brickwork */
export function makeExposedBrickTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#c8bfb2'; // subtle recessed warm mortar joints
  ctx.fillRect(0, 0, 512, 512);

  const rows = 20;
  const cols = 7;
  const rh = 512 / rows;
  const cw = 512 / cols;

  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw * 0.5);
    for (let col = -1; col <= cols; col++) {
      const x = col * cw + off;
      const y = r * rh;
      const d = ((r * 29 + col * 17) % 26) - 13;
      ctx.fillStyle = `rgb(${172 + d}, ${82 + Math.round(d * 0.45)}, ${58 + Math.round(d * 0.35)})`;
      ctx.fillRect(x + 2.5, y + 2.5, cw - 5, rh - 4.5);
      // Subtle kiln clay texture variation
      ctx.fillStyle = 'rgba(48, 20, 12, 0.14)';
      ctx.fillRect(x + 4, y + rh - 5, cw - 8, 2);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.2, 2.2);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** Honed charcoal-travertine large-format architectural stone pavers */
export function makeStonePaverTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#5c6066';
  ctx.fillRect(0, 0, 512, 512);

  const tiles = 4;
  const ts = 512 / tiles;
  for (let r = 0; r < tiles; r++) {
    for (let col = 0; col < tiles; col++) {
      const v = 96 + ((r * 17 + col * 29) % 18) - 9;
      ctx.fillStyle = `rgb(${v + 4}, ${v + 2}, ${v - 2})`;
      ctx.fillRect(col * ts + 3, r * ts + 3, ts - 6, ts - 6);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 6);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** Luminous turquoise mosaic pool tile texture with subtle sun caustics */
export function makePoolCausticsTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 512);
  const grad = ctx.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, '#0891b2');
  grad.addColorStop(0.5, '#06b6d4');
  grad.addColorStop(1, '#0e7490');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle tile grid
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 512; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }
  // Soft luminous caustic rings
  ctx.strokeStyle = 'rgba(207, 250, 254, 0.34)';
  ctx.lineWidth = 4;
  for (let i = 0; i < 18; i++) {
    ctx.beginPath();
    ctx.ellipse(
      (i * 73) % 512,
      (i * 131) % 512,
      26 + (i % 4) * 12,
      14 + (i % 3) * 8,
      (i * 0.7) % Math.PI,
      0,
      Math.PI * 2
    );
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Generates a procedural tropical golden-hour studio environment map for glass & metal reflections */
export function createTropicalEnvMap(renderer: THREE.WebGLRenderer): THREE.Texture {
  const [c, ctx] = makeCanvas(512, 256);
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0.0, '#3b78b8');   // Tropical clear azure zenith
  grad.addColorStop(0.38, '#93c5fd');  // Bright daylight sky
  grad.addColorStop(0.50, '#fde6c4');  // Warm golden tropical horizon glow
  grad.addColorStop(0.56, '#70685c');  // Distant warm terrain
  grad.addColorStop(1.0, '#2a3430');   // Lush ground bounce
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  // Subtle bright sun reflection hotspot
  const sunRad = ctx.createRadialGradient(360, 96, 4, 360, 96, 56);
  sunRad.addColorStop(0, 'rgba(255, 250, 225, 0.95)');
  sunRad.addColorStop(0.4, 'rgba(255, 225, 165, 0.45)');
  sunRad.addColorStop(1, 'rgba(255, 225, 165, 0)');
  ctx.fillStyle = sunRad;
  ctx.fillRect(280, 20, 160, 160);

  const equirect = new THREE.CanvasTexture(c);
  equirect.mapping = THREE.EquirectangularReflectionMapping;
  equirect.colorSpace = THREE.SRGBColorSpace;

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromEquirectangular(equirect).texture;
  equirect.dispose();
  pmrem.dispose();
  return envTex;
}
