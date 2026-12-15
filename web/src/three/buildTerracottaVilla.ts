import * as THREE from 'three';
import { DesignState } from '../types/studio';
import {
  makeBoardFormedConcreteTexture,
  makeBurmaTeakTexture,
  makeExposedBrickTexture,
  makePoolCausticsTexture,
  makeStonePaverTexture,
  makeTerracottaJaliTexture,
} from './textures';

const CX = 12.167;
const CZ = 27.0;
export const PLINTH_Y = 3.0; // +3'-0" Faridpur Monsoon Flood-Safe Plinth

export function wx(xFt: number): number {
  return xFt - CX;
}
export function wz(yFt: number): number {
  return yFt - CZ;
}

export interface BiFoldSideHandle {
  leaf1Pivot: THREE.Group;
  leaf2Pivot: THREE.Group;
  side: 'west' | 'east';
}

export interface BuiltVillaHandles {
  root: THREE.Group;
  floorGroups: {
    gf: THREE.Group;
    f1: THREE.Group;
    f2: THREE.Group;
    roof: THREE.Group;
  };
  structuralGroup: THREE.Group;
  windGroup: THREE.Group;
  biFoldGates: BiFoldSideHandle[];
  louverPanels: { group: THREE.Group; openRot: number; closedRot: number }[];
  enclosureMaterials: THREE.MeshStandardMaterial[];
  poolWaterMesh: THREE.Mesh | null;
}

/** Ground-plane architectural road/context label */
function makeContextLabel(title: string, sub: string, w: number, h: number): THREE.Mesh {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 148;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = 'rgba(12, 18, 28, 0.80)';
  ctx.beginPath();
  ctx.roundRect(10, 14, 492, 120, 18);
  ctx.fill();
  ctx.strokeStyle = 'rgba(245, 158, 11, 0.55)';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#f8fafc';
  ctx.font = '800 30px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 256, 68);
  ctx.fillStyle = '#fbbf24';
  ctx.font = '600 20px "JetBrains Mono", monospace';
  ctx.fillText(sub, 256, 106);

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 4;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })
  );
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
}

/** Realistic arching tropical coconut / areca palm */
function buildRealisticPalm(heightFt: number, crownRadius: number): THREE.Group {
  const g = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6b5848, roughness: 0.92 });
  const fA = new THREE.MeshStandardMaterial({ color: 0x2a6244, roughness: 0.68, side: THREE.DoubleSide });
  const fB = new THREE.MeshStandardMaterial({ color: 0x3b8158, roughness: 0.65, side: THREE.DoubleSide });

  const segs = 5;
  const segH = heightFt / segs;
  for (let i = 0; i < segs; i++) {
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.36 - i * 0.035, 0.42 - i * 0.035, segH + 0.14, 8), trunkMat);
    seg.position.set(Math.sin(i * 0.25) * 0.35, (i + 0.5) * segH, Math.cos(i * 0.2) * 0.15);
    seg.castShadow = true;
    g.add(seg);
  }
  const topX = Math.sin((segs - 1) * 0.25) * 0.35;
  const topZ = Math.cos((segs - 1) * 0.2) * 0.15;
  for (let f = 0; f < 10; f++) {
    const frond = new THREE.Group();
    frond.position.set(topX, heightFt, topZ);
    frond.rotation.y = (f / 10) * Math.PI * 2 + (f % 2) * 0.22;
    const pitch = f % 2 === 0 ? 0.34 : 0.6;
    const mat = f % 2 === 0 ? fA : fB;
    for (let s = 0; s < 3; s++) {
      const len = crownRadius * (0.44 - s * 0.05);
      const wid = crownRadius * (0.21 - s * 0.04);
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(wid, 0.07, len), mat);
      const dist = len * (s + 0.54) * 0.88;
      leaf.position.set(0, Math.sin(pitch) * dist - s * s * 0.46, dist);
      leaf.rotation.x = -pitch + s * 0.46;
      leaf.castShadow = true;
      frond.add(leaf);
    }
    g.add(frond);
  }
  return g;
}

/** Realistic broad-canopy mango / shade tree for Treed Corner along Main Road */
function buildShadeTree(heightFt: number): THREE.Group {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55, 0.85, heightFt * 0.55, 8),
    new THREE.MeshStandardMaterial({ color: 0x544032, roughness: 0.94 })
  );
  trunk.position.y = heightFt * 0.28;
  trunk.castShadow = true;
  g.add(trunk);

  const leafMats = [
    new THREE.MeshStandardMaterial({ color: 0x26593b, roughness: 0.84 }),
    new THREE.MeshStandardMaterial({ color: 0x337048, roughness: 0.82 }),
  ];
  const lobes: [number, number, number, number][] = [
    [0, heightFt * 0.72, 0, 5.2],
    [-3.1, heightFt * 0.64, 1.8, 3.8],
    [3.0, heightFt * 0.66, -1.6, 4.0],
    [0.8, heightFt * 0.82, 2.2, 3.4],
    [-1.8, heightFt * 0.78, -2.4, 3.5],
  ];
  lobes.forEach(([lx, ly, lz, r], idx) => {
    const m = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), leafMats[idx % 2]);
    m.scale.set(1.15, 0.78, 1.1);
    m.position.set(lx, ly, lz);
    m.castShadow = true;
    g.add(m);
  });
  return g;
}

/** Properly proportioned RECESSED residential window/slider set inside solid masonry with a 2'-0" rain hood! */
function addRecessedWindow(
  parent: THREE.Group,
  xFt: number,
  yFt: number,
  elevBottomFt: number,
  widthFt: number,
  heightFt: number,
  facing: 'north' | 'east' | 'south',
  frameMat: THREE.Material,
  glassMat: THREE.Material,
  warmMat: THREE.Material,
  hoodMat: THREE.Material,
  withHood = true
) {
  const g = new THREE.Group();
  const isZ = facing === 'east';
  const cx = wx(xFt);
  const cz = wz(yFt);

  // Warm interior room backing right behind the recessed window
  const back = new THREE.Mesh(
    new THREE.BoxGeometry(isZ ? 0.14 : widthFt - 0.2, heightFt - 0.2, isZ ? widthFt - 0.2 : 0.14),
    warmMat
  );
  const offsetIn = facing === 'north' ? 0.35 : facing === 'south' ? -0.35 : -0.35;
  back.position.set(isZ ? cx + offsetIn : cx, elevBottomFt + heightFt * 0.5, isZ ? cz : cz + offsetIn);
  g.add(back);

  // Dark charcoal aluminum perimeter frame + 2-to-3 sliding mullions
  const glass = new THREE.Mesh(
    new THREE.BoxGeometry(isZ ? 0.12 : widthFt - 0.24, heightFt - 0.24, isZ ? widthFt - 0.24 : 0.12),
    glassMat
  );
  glass.position.set(cx, elevBottomFt + heightFt * 0.5, cz);
  g.add(glass);

  for (const ty of [elevBottomFt + 0.1, elevBottomFt + heightFt - 0.1]) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(isZ ? 0.32 : widthFt, 0.2, isZ ? widthFt : 0.32), frameMat);
    bar.position.set(cx, ty, cz);
    g.add(bar);
  }
  const panels = widthFt >= 7.5 ? 3 : 2;
  for (let i = 0; i <= panels; i++) {
    const off = (i / panels - 0.5) * widthFt;
    const m = new THREE.Mesh(new THREE.BoxGeometry(isZ ? 0.28 : 0.18, heightFt, isZ ? 0.18 : 0.28), frameMat);
    m.position.set(isZ ? cx : cx + off, elevBottomFt + heightFt * 0.5, isZ ? cz + off : cz);
    g.add(m);
  }

  // Deep 1'-10" Monsoon Concrete Chajja Rain Hood above window
  if (withHood) {
    const hoodDepth = 1.9;
    const hShift = facing === 'north' ? -hoodDepth * 0.45 : hoodDepth * 0.45;
    const hood = new THREE.Mesh(
      new THREE.BoxGeometry(isZ ? hoodDepth : widthFt + 0.8, 0.32, isZ ? widthFt + 0.8 : hoodDepth),
      hoodMat
    );
    hood.position.set(isZ ? cx + hShift : cx, elevBottomFt + heightFt + 0.22, isZ ? cz : cz + hShift);
    hood.castShadow = true;
    g.add(hood);
  }
  parent.add(g);
}

/** SOLID Masonry Planter Parapet (2'-0" solid plaster/brick trough + foliage) + Slim Horizontal Matte-Black Steel Rail! */
function addSolidPlanterBalconyParapet(
  parent: THREE.Group,
  x1Ft: number,
  y1Ft: number,
  x2Ft: number,
  y2Ft: number,
  elevFt: number,
  parapetMat: THREE.Material,
  railMat: THREE.Material,
  withBlooms = true
) {
  const dx = wx(x2Ft) - wx(x1Ft);
  const dz = wz(y2Ft) - wz(y1Ft);
  const len = Math.hypot(dx, dz);
  if (len < 0.3) return;
  const mx = (wx(x1Ft) + wx(x2Ft)) * 0.5;
  const mz = (wz(y1Ft) + wz(y2Ft)) * 0.5;
  const rotY = -Math.atan2(dz, dx);

  // 2'-0" SOLID Plastered/Brick Planter Wall (gives real family privacy from street & neighbors!)
  const wallH = 2.0;
  const wall = new THREE.Mesh(new THREE.BoxGeometry(len, wallH, 1.05), parapetMat);
  wall.position.set(mx, elevFt + wallH * 0.5, mz);
  wall.rotation.y = rotY;
  wall.castShadow = true;
  wall.receiveShadow = true;
  parent.add(wall);

  // Sleek Matte-Charcoal Horizontal Steel Top Rail + Mid Bar (total height 3'-4")
  for (const ry of [elevFt + 2.7, elevFt + 3.35]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(len, 0.1, 0.14), railMat);
    rail.position.set(mx, ry, mz);
    rail.rotation.y = rotY;
    parent.add(rail);
  }
  const posts = Math.max(2, Math.floor(len / 3.8) + 1);
  for (let i = 0; i < posts; i++) {
    const t = i / (posts - 1);
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.4, 0.12), railMat);
    p.position.set(wx(x1Ft) + dx * t, elevFt + 2.68, wz(y1Ft) + dz * t);
    p.rotation.y = rotY;
    parent.add(p);
  }

  // Lush Botanical Planter Foliage & Bougainvillea rising from inside the solid trough!
  const bladeA = new THREE.MeshStandardMaterial({ color: 0x2b6e49, roughness: 0.72, side: THREE.DoubleSide });
  const bladeB = new THREE.MeshStandardMaterial({ color: 0x458b5b, roughness: 0.7, side: THREE.DoubleSide });
  const bloomMat = new THREE.MeshStandardMaterial({ color: 0xd9467b, roughness: 0.62, side: THREE.DoubleSide });
  const clusters = Math.max(3, Math.floor(len * 0.85));
  for (let i = 0; i < clusters; i++) {
    const t = (i + 0.5) / clusters;
    const bx = wx(x1Ft) + dx * t;
    const bz = wz(y1Ft) + dz * t;
    for (let k = 0; k < 4; k++) {
      const h = 1.05 + ((i * 7 + k * 11) % 8) * 0.1;
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.2, h, 0.05), k % 2 === 0 ? bladeA : bladeB);
      b.position.set(bx + Math.sin(k * 1.6) * 0.22, elevFt + wallH + h * 0.35, bz + Math.cos(k * 1.6) * 0.22);
      b.rotation.set(((k % 3) - 1) * 0.35, k * 1.2 + rotY, ((k % 2) * 2 - 1) * 0.32);
      parent.add(b);
    }
    if (withBlooms && i % 3 === 1) {
      const fl = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.3, 0.24), bloomMat);
      fl.position.set(bx, elevFt + wallH + 0.9, bz);
      fl.rotation.set(0.4, i, 0.3);
      parent.add(fl);
    }
  }
}

/** Movable Burma Teak Vertical Louver Privacy Shutter */
function addBiFoldLouverScreen(
  parent: THREE.Group,
  xFt: number,
  yFt: number,
  elevFt: number,
  widthFt: number,
  heightFt: number,
  teakMat: THREE.Material,
  frameMat: THREE.Material,
  registry: { group: THREE.Group; openRot: number; closedRot: number }[],
  alongZ = false
) {
  const pivot = new THREE.Group();
  pivot.position.set(wx(xFt), elevFt, wz(yFt));
  const topB = new THREE.Mesh(new THREE.BoxGeometry(alongZ ? 0.16 : widthFt, 0.16, alongZ ? widthFt : 0.16), frameMat);
  topB.position.set(alongZ ? 0 : widthFt * 0.5, heightFt - 0.08, alongZ ? widthFt * 0.5 : 0);
  const botB = topB.clone();
  botB.position.y = 0.08;
  const sA = new THREE.Mesh(new THREE.BoxGeometry(0.16, heightFt, 0.16), frameMat);
  sA.position.set(0, heightFt * 0.5, 0);
  const sB = sA.clone();
  sB.position.set(alongZ ? 0 : widthFt, heightFt * 0.5, alongZ ? widthFt : 0);
  pivot.add(topB, botB, sA, sB);

  const count = Math.max(5, Math.floor(widthFt * 2.2));
  for (let i = 1; i < count; i++) {
    const d = (i / count) * widthFt;
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.14, heightFt - 0.2, 0.34), teakMat);
    slat.position.set(alongZ ? 0 : d, heightFt * 0.5, alongZ ? d : 0);
    slat.rotation.y = 0.45;
    slat.castShadow = true;
    pivot.add(slat);
  }
  parent.add(pivot);
  registry.push({ group: pivot, openRot: 0.72, closedRot: 0.0 });
}

/** Builds ONE 2-leaf sequential folding half-gate (pivots 100% INSIDE the plot boundary!) */
function buildSequentialBiFoldHalf(
  pierXFt: number,
  gateYFt: number,
  leafWidthFt: number,
  side: 'west' | 'east',
  frameMat: THREE.Material,
  teakMat: THREE.Material
): { group: THREE.Group; handle: BiFoldSideHandle } {
  const dir = side === 'west' ? 1 : -1;
  const root = new THREE.Group();
  root.position.set(wx(pierXFt), 0.35, wz(gateYFt));

  const makeLeaf = (): THREE.Group => {
    const lg = new THREE.Group();
    const h = 6.9;
    const w = leafWidthFt - 0.08;
    const top = new THREE.Mesh(new THREE.BoxGeometry(w, 0.34, 0.24), frameMat);
    top.position.set(dir * w * 0.5, h - 0.17, 0);
    const bot = new THREE.Mesh(new THREE.BoxGeometry(w, 0.34, 0.24), frameMat);
    bot.position.set(dir * w * 0.5, 0.17, 0);
    const p1 = new THREE.Mesh(new THREE.BoxGeometry(0.24, h, 0.24), frameMat);
    p1.position.set(dir * 0.12, h * 0.5, 0);
    const p2 = new THREE.Mesh(new THREE.BoxGeometry(0.24, h, 0.24), frameMat);
    p2.position.set(dir * (w - 0.12), h * 0.5, 0);
    lg.add(top, bot, p1, p2);
    for (let s = 0; s < 9; s++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(w - 0.45, 0.46, 0.16), teakMat);
      slat.position.set(dir * w * 0.5, 0.78 + s * 0.68, 0);
      slat.castShadow = true;
      lg.add(slat);
    }
    return lg;
  };

  // Leaf 1 hinges on boundary pier; Leaf 2 hinges on tip of Leaf 1 and counter-folds accordion-style INSIDE the driveway!
  const leaf1Pivot = new THREE.Group();
  leaf1Pivot.add(makeLeaf());

  const leaf2Pivot = new THREE.Group();
  leaf2Pivot.position.set(dir * leafWidthFt, 0, 0);
  leaf2Pivot.add(makeLeaf());
  leaf1Pivot.add(leaf2Pivot);

  root.add(leaf1Pivot);
  return { group: root, handle: { leaf1Pivot, leaf2Pivot, side } };
}

/** Detailed 3D vehicle (Pearl White Toyota Corolla Cross SUV or Slate Family Sedan) */
function buildDetailedVehicle(widthFt: number, lengthFt: number, isSuv: boolean, colorHex: number): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: colorHex, metalness: 0.52, roughness: 0.24 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x1e242b, roughness: 0.72 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x121b27, metalness: 0.85, roughness: 0.08 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x15171b, roughness: 0.88 });
  const alloyMat = new THREE.MeshStandardMaterial({ color: 0xdbe2ea, metalness: 0.88, roughness: 0.18 });
  const headMat = new THREE.MeshStandardMaterial({ color: 0xfff8e7, emissive: 0xffe9b3, emissiveIntensity: 0.65 });
  const tailMat = new THREE.MeshStandardMaterial({ color: 0xe11d48, emissive: 0xbe123c, emissiveIntensity: 0.55 });

  const bodyH = isSuv ? 2.5 : 1.95;
  const cabH = isSuv ? 2.15 : 1.72;
  const clear = isSuv ? 0.68 : 0.48;

  const rocker = new THREE.Mesh(new THREE.BoxGeometry(widthFt * 0.96, 0.46, lengthFt * 0.97), trimMat);
  rocker.position.y = clear + 0.22;
  const lower = new THREE.Mesh(new THREE.BoxGeometry(widthFt * 0.94, bodyH - 0.35, lengthFt * 0.96), bodyMat);
  lower.position.y = clear + 0.35 + (bodyH - 0.35) * 0.5;
  lower.castShadow = true;
  const cabLen = isSuv ? lengthFt * 0.56 : lengthFt * 0.47;
  const cab = new THREE.Mesh(new THREE.BoxGeometry(widthFt * 0.82, cabH, cabLen), glassMat);
  cab.position.set(0, clear + bodyH + cabH * 0.42, lengthFt * 0.07);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(widthFt * 0.78, 0.18, cabLen * 0.84), bodyMat);
  roof.position.set(0, clear + bodyH + cabH * 0.9, lengthFt * 0.07);
  g.add(rocker, lower, cab, roof);

  const wheelR = isSuv ? 1.15 : 1.0;
  const tireGeo = new THREE.CylinderGeometry(wheelR, wheelR, 0.68, 20);
  tireGeo.rotateZ(Math.PI / 2);
  const alloyGeo = new THREE.CylinderGeometry(wheelR * 0.6, wheelR * 0.6, 0.72, 14);
  alloyGeo.rotateZ(Math.PI / 2);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const tire = new THREE.Mesh(tireGeo, tireMat);
      tire.position.set(sx * widthFt * 0.44, wheelR, sz * lengthFt * 0.3);
      const alloy = new THREE.Mesh(alloyGeo, alloyMat);
      alloy.position.copy(tire.position);
      g.add(tire, alloy);
    }
  }
  for (const sx of [-1, 1]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.34, 0.16), headMat);
    hl.position.set(sx * widthFt * 0.31, clear + bodyH * 0.68, -lengthFt * 0.48);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.32, 0.16), tailMat);
    tl.position.set(sx * widthFt * 0.31, clear + bodyH * 0.7, lengthFt * 0.48);
    g.add(hl, tl);
  }
  return g;
}

/**
 * Builds Terracotta Courtyard Villa (v5.0):
 * - 74% Solid Warm Cream Lime-Plaster & Handcrafted Red-Earth Brick Masonry + ONLY 26% Deeply Recessed Windows
 * - 4-Leaf Sequential Bi-Fold Gate folding 100% INSIDE plot boundary (0" neighbor encroachment!)
 * - Integrated 4,500L Overhead Water Tank Penthouse Tower above West Stair Core (+44'-6")
 * - Full Faridpur Site Context including the Connecting North-South Main Road, Treed Corner & 8'-0" Access Lane!
 */
export function buildTerracottaVilla(state: DesignState): BuiltVillaHandles {
  const root = new THREE.Group();
  const gf = new THREE.Group();
  const f1 = new THREE.Group();
  const f2 = new THREE.Group();
  const roof = new THREE.Group();
  const structuralGroup = new THREE.Group();
  const windGroup = new THREE.Group();
  const enclosureMaterials: THREE.MeshStandardMaterial[] = [];
  const louverPanels: { group: THREE.Group; openRot: number; closedRot: number }[] = [];
  const biFoldGates: BiFoldSideHandle[] = [];

  const env = state.geometry.envelope;
  const xW = env.x_west_ft;
  const xE = env.x_east_ft;
  const xSp = env.x_spine_ft;
  const yA = env.y_north_grid_a_ft;
  const yB = env.y_grid_b_ft;
  const yC = env.y_grid_c_ft;
  const yD = env.y_grid_d_ft;
  const yE = env.y_south_grid_e_ft;
  const midX = (xW + xE) * 0.5;
  const coreW = env.width_ft;

  const eGF = PLINTH_Y;
  const e1F = PLINTH_Y + 10.5;
  const e2F = PLINTH_Y + 21.0;
  const eRF = PLINTH_Y + 31.5;

  // Authentic Bangladeshi Tropical Masonry PBR Materials
  const texConcrete = makeBoardFormedConcreteTexture();
  const texTeak = makeBurmaTeakTexture();
  const texBrick = makeExposedBrickTexture();
  const texJali = makeTerracottaJaliTexture();
  const texStone = makeStonePaverTexture();
  const texPool = makePoolCausticsTexture();

  const matCreamPlaster = new THREE.MeshStandardMaterial({ color: 0xece3d3, roughness: 0.82, metalness: 0.02 });
  const matConcrete = new THREE.MeshStandardMaterial({ map: texConcrete, roughness: 0.84, metalness: 0.03 });
  const matBrick = new THREE.MeshStandardMaterial({ map: texBrick, roughness: 0.86, metalness: 0.02 });
  const matJali = new THREE.MeshStandardMaterial({ map: texJali, roughness: 0.82, metalness: 0.03 });
  const matTeak = new THREE.MeshStandardMaterial({ map: texTeak, roughness: 0.58, metalness: 0.04 });
  const matStone = new THREE.MeshStandardMaterial({ map: texStone, roughness: 0.8, metalness: 0.05 });
  const matCharcoal = new THREE.MeshStandardMaterial({ color: 0x222831, roughness: 0.38, metalness: 0.62 });
  const matWarmInterior = new THREE.MeshStandardMaterial({ color: 0xfff0d4, emissive: 0xf4b65e, emissiveIntensity: 0.45 });
  const matLed = new THREE.MeshStandardMaterial({ color: 0xfff3d1, emissive: 0xffc864, emissiveIntensity: 1.5 });
  const matGlass = new THREE.MeshStandardMaterial({
    color: 0x3b687e,
    roughness: 0.08,
    metalness: 0.35,
    transparent: true,
    opacity: 0.46,
    side: THREE.DoubleSide,
  });

  enclosureMaterials.push(matCreamPlaster, matConcrete, matBrick, matJali, matTeak, matStone, matWarmInterior);

  // =========================================================================
  // 1. REAL FARIDPUR NEIGHBORHOOD CONTEXT: CONNECTING MAIN ROAD + TREED CORNER
  //    + 8'-0" ACCESS LANE + OPEN WEST LAND + EXISTING HOUSE NEAR MAIN ROAD
  // =========================================================================
  const siteGroup = new THREE.Group();
  const earth = new THREE.Mesh(
    new THREE.PlaneGeometry(340, 340),
    new THREE.MeshStandardMaterial({ color: 0x344c38, roughness: 0.96 })
  );
  earth.rotation.x = -Math.PI / 2;
  earth.position.y = -0.18;
  earth.receiveShadow = true;
  siteGroup.add(earth);

  // CONNECTING NORTH-SOUTH MAIN ROAD ON THE WEST (54 ft West of your plot, 16 ft paved + brick shoulders!)
  const mainRoadX = -56.0;
  const mainRoadAsphalt = new THREE.Mesh(
    new THREE.BoxGeometry(16.0, 0.28, 220),
    new THREE.MeshStandardMaterial({ color: 0x2f353f, roughness: 0.88 })
  );
  mainRoadAsphalt.position.set(wx(mainRoadX), -0.02, wz(22));
  mainRoadAsphalt.receiveShadow = true;
  siteGroup.add(mainRoadAsphalt);

  // Red-brick Faridpur rural road verges along Main Road
  const brickVergeMat = new THREE.MeshStandardMaterial({ color: 0x8f4e39, roughness: 0.92 });
  for (const vx of [mainRoadX - 9.8, mainRoadX + 9.8]) {
    const verge = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.22, 220), brickVergeMat);
    verge.position.set(wx(vx), -0.05, wz(22));
    siteGroup.add(verge);
  }
  // Dashed center line on Connecting Main Road
  for (let rz = -80; rz <= 120; rz += 12) {
    const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 5.5), new THREE.MeshBasicMaterial({ color: 0xe2e8f0 }));
    dash.rotation.x = -Math.PI / 2;
    dash.position.set(wx(mainRoadX), 0.14, wz(rz));
    siteGroup.add(dash);
  }

  // 8'-0" EAST-WEST ACCESS LANE branching off the Main Road directly past your plot!
  const laneLen = 135;
  const lane = new THREE.Mesh(
    new THREE.BoxGeometry(laneLen, 0.25, 8.0),
    new THREE.MeshStandardMaterial({ color: 0x3a414c, roughness: 0.9 })
  );
  lane.position.set(wx(mainRoadX + 8.0 + laneLen * 0.5), -0.02, wz(-4.0));
  lane.receiveShadow = true;
  siteGroup.add(lane);

  // Crisp glowing turning path ribbon showing drive-in route from Main Road -> 8' Lane -> Your Gate!
  const routePts = [
    new THREE.Vector3(wx(mainRoadX + 3), 0.16, wz(34)),
    new THREE.Vector3(wx(mainRoadX + 3), 0.16, wz(-1)),
    new THREE.Vector3(wx(mainRoadX + 12), 0.16, wz(-4.2)),
    new THREE.Vector3(wx(-20), 0.16, wz(-4.2)),
    new THREE.Vector3(wx(6), 0.16, wz(-4.2)),
    new THREE.Vector3(wx(10), 0.16, wz(2.0)),
  ];
  const routeCurve = new THREE.CatmullRomCurve3(routePts);
  siteGroup.add(
    new THREE.Mesh(
      new THREE.TubeGeometry(routeCurve, 48, 0.25, 6, false),
      new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.72 })
    )
  );

  // TREED CORNER at junction of Main Road & 8' Access Lane (matching Sakib's site map!)
  for (const [tx, ty, th] of [[-42, 4, 24], [-38, 13, 19], [-45, -14, 22]]) {
    const tree = buildShadeTree(th);
    tree.position.set(wx(tx), 0, wz(ty));
    siteGroup.add(tree);
  }

  // Existing Neighboring House near the Main Road (SW of open West land, per site diagram!)
  const ghostMat = new THREE.MeshStandardMaterial({ color: 0x4b5563, transparent: true, opacity: 0.34, roughness: 0.9 });
  const existingWestHouse = new THREE.Mesh(new THREE.BoxGeometry(20, 14, 22), ghostMat);
  existingWestHouse.position.set(wx(-34), 7, wz(42));
  const eastNeighbor = new THREE.Mesh(new THREE.BoxGeometry(22, 22, 42), ghostMat);
  eastNeighbor.position.set(wx(40), 11, wz(28));
  const southNeighbor = new THREE.Mesh(new THREE.BoxGeometry(26, 18, 22), ghostMat);
  southNeighbor.position.set(wx(12), 9, wz(72));
  siteGroup.add(existingWestHouse, eastNeighbor, southNeighbor);

  // Ground Reference Callouts
  const lMain = makeContextLabel('CONNECTING MAIN ROAD', '16\'-0" FARIDPUR ROAD (WEST)', 26, 6.2);
  lMain.position.set(wx(mainRoadX), 0.18, wz(52));
  lMain.rotation.z = Math.PI / 2;
  const lLane = makeContextLabel("8'-0\" ACCESS LANE", 'TURNS EAST OFF MAIN ROAD TO PLOT', 24, 5.5);
  lLane.position.set(wx(-18), 0.18, wz(-11.5));
  const lOpen = makeContextLabel('OPEN NEIGHBORING LAND', 'NO SHARED WALL · DIRECT WEST SUN', 23, 5.5);
  lOpen.position.set(wx(-24), 0.18, wz(22));
  siteGroup.add(lMain, lLane, lOpen);

  // Exact Trapezoidal Plot Pad (24'-4" N x 52'-0" W / 55'-8" E)
  const plotShape = new THREE.Shape();
  plotShape.moveTo(wx(0), wz(0));
  plotShape.lineTo(wx(24.333), wz(0));
  plotShape.lineTo(wx(24.333), wz(55.667));
  plotShape.lineTo(wx(0), wz(52.0));
  plotShape.closePath();
  const plotMesh = new THREE.Mesh(new THREE.ExtrudeGeometry(plotShape, { depth: 0.35, bevelEnabled: false }), matStone);
  plotMesh.rotation.x = Math.PI / 2;
  plotMesh.position.y = 0.32;
  plotMesh.receiveShadow = true;
  siteGroup.add(plotMesh);

  // Crisp gold property boundary outline (proves visually that bi-fold gate NEVER crosses West/East line!)
  const boundPts = [
    new THREE.Vector3(wx(0), 0.42, wz(0)),
    new THREE.Vector3(wx(24.333), 0.42, wz(0)),
    new THREE.Vector3(wx(24.333), 0.42, wz(55.667)),
    new THREE.Vector3(wx(0), 0.42, wz(52.0)),
    new THREE.Vector3(wx(0), 0.42, wz(0)),
  ];
  siteGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(boundPts), new THREE.LineBasicMaterial({ color: 0xf59e0b })));

  // Tropical coconut & areca palms framing surrounding context
  for (const [px, py, ph, cr] of [[-12, 16, 17, 6.0], [-14, 42, 22, 6.8], [32, 16, 18, 6.0], [30, 52, 20, 6.4]]) {
    const palm = buildRealisticPalm(ph, cr);
    palm.position.set(wx(px), 0, wz(py));
    siteGroup.add(palm);
  }
  root.add(siteGroup);

  // =========================================================================
  // 2. GROUND FLOOR (+3'-0" FLOOD PLINTH, 1:8 RAMP, 4-LEAF SEQUENTIAL BI-FOLD GATE)
  // =========================================================================
  const plinthSlab = new THREE.Mesh(new THREE.BoxGeometry(coreW + 0.6, PLINTH_Y, yE - yA + 3.5), matConcrete);
  plinthSlab.position.set(wx(midX), PLINTH_Y * 0.5, wz((yA + yE) * 0.5 + 1.2));
  plinthSlab.castShadow = true;
  plinthSlab.receiveShadow = true;
  gf.add(plinthSlab);

  const rampLen = yA - 0.5;
  const ramp = new THREE.Mesh(new THREE.BoxGeometry(18.0, 0.45, Math.hypot(rampLen, PLINTH_Y)), matStone);
  ramp.position.set(wx(10.2), (PLINTH_Y + 0.2) * 0.5 - 0.2, wz(0.5 + rampLen * 0.5));
  ramp.rotation.x = Math.atan2(PLINTH_Y - 0.2, rampLen);
  ramp.receiveShadow = true;
  gf.add(ramp);

  for (let s = 0; s < 5; s++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.55, 1.15), matStone);
    step.position.set(wx(21.75), 0.35 + s * 0.55, wz(1.8 + s * 1.05));
    gf.add(step);
  }

  // Handcrafted Brick & Plaster Gatehouse Piers (100% INSIDE 24'-4" frontage!)
  const gateY = 0.55;
  for (const px of [0.85, 19.35, 23.55]) {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(1.35, 8.2, 1.45), matBrick);
    pier.position.set(wx(px), 4.1, wz(gateY));
    pier.castShadow = true;
    gf.add(pier);
  }
  // Overhead Sequential Bi-Fold Guide Beam linking West & Mid Piers (stays strictly within plot!)
  const gateBeam = new THREE.Mesh(new THREE.BoxGeometry(18.5, 0.5, 0.65), matCharcoal);
  gateBeam.position.set(wx(10.1), 7.5, wz(gateY));
  gf.add(gateBeam);

  // 4-LEAF SEQUENTIAL BI-FOLD GATE (2 West + 2 East paired leaves, each 4'-3.5" wide = 17'-2" clear, folds 100% INSIDE!)
  const westFold = buildSequentialBiFoldHalf(1.52, gateY + 0.1, 4.28, 'west', matCharcoal, matTeak);
  const eastFold = buildSequentialBiFoldHalf(18.68, gateY + 0.1, 4.28, 'east', matCharcoal, matTeak);
  gf.add(westFold.group, eastFold.group);
  biFoldGates.push(westFold.handle, eastFold.handle);

  // Separate 3'-6" East Pedestrian Wicket Gate + Rain Canopy + Warm Sconce
  const wicketCanopy = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.35, 3.2), matCharcoal);
  wicketCanopy.position.set(wx(21.45), 8.25, wz(gateY));
  const sconce = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.0, 0.2), matLed);
  sconce.position.set(wx(19.35), 5.3, wz(gateY - 0.8));
  const wFrame = new THREE.Mesh(new THREE.BoxGeometry(3.0, 7.0, 0.22), matCharcoal);
  wFrame.position.set(wx(21.45), 3.7, wz(gateY));
  gf.add(wicketCanopy, sconce, wFrame);
  for (let s = 0; s < 9; s++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.46, 0.28), matTeak);
    slat.position.set(wx(21.45), 0.95 + s * 0.7, wz(gateY));
    gf.add(slat);
  }

  // Compound Boundary Walls
  const wBound = new THREE.Mesh(new THREE.BoxGeometry(0.55, 6.2, 51.0), matCreamPlaster);
  wBound.position.set(wx(0.28), 3.1, wz(26.1));
  const eBound = new THREE.Mesh(new THREE.BoxGeometry(0.55, 6.2, 54.4), matCreamPlaster);
  eBound.position.set(wx(24.05), 3.1, wz(27.8));
  gf.add(wBound, eBound);

  // Two Vehicles parked inside the 0-Pillar Warm Teak-Soffit Drive-In Gallery
  const pLayout = state.physics.vehicles.parking_layout;
  const suv = buildDetailedVehicle(pLayout.corolla_cross.w, pLayout.corolla_cross.l, true, 0xf1f5f9);
  suv.position.set(wx(pLayout.corolla_cross.x + pLayout.corolla_cross.w * 0.5), eGF, wz(pLayout.corolla_cross.y + pLayout.corolla_cross.l * 0.5));
  const sedan = buildDetailedVehicle(pLayout.family_sedan.w, pLayout.family_sedan.l, false, 0x2c4863);
  sedan.position.set(wx(pLayout.family_sedan.x + pLayout.family_sedan.w * 0.5), eGF, wz(pLayout.family_sedan.y + pLayout.family_sedan.l * 0.5));
  gf.add(suv, sedan);

  const garSoffit = new THREE.Mesh(new THREE.BoxGeometry(coreW + 0.8, 0.28, yC - yA + 2.0), matTeak);
  garSoffit.position.set(wx(midX), e1F - 0.16, wz((yA + yC) * 0.5 - 0.6));
  gf.add(garSoffit);
  for (const lx of [xW + 4.0, xE - 4.0]) {
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, yC - yA - 2.0), matLed);
    led.position.set(wx(lx), e1F - 0.31, wz((yA + yC) * 0.5));
    gf.add(led);
  }
  for (const gy of [yA, yB]) {
    for (const gx of [xW + 0.55, xE - 0.55]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(1.25, 10.5, 1.5), matConcrete);
      col.position.set(wx(gx), eGF + 5.25, wz(gy));
      col.castShadow = true;
      gf.add(col);
    }
  }
  const gfRear = new THREE.Mesh(new THREE.BoxGeometry(coreW - 0.2, 10.4, yE - yC), matConcrete);
  gfRear.position.set(wx(midX), eGF + 5.2, wz((yC + yE) * 0.5));
  gfRear.castShadow = true;
  gf.add(gfRear);
  addRecessedWindow(gf, (xSp + xE) * 0.5, yE + 0.05, eGF + 1.0, 8.2, 7.6, 'south', matCharcoal, matGlass, matWarmInterior, matConcrete, false);

  // =========================================================================
  // 3. FIRST FLOOR (+13'-6") — 74% SOLID CREAM PLASTER & RED-BRICK MASONRY
  //    + CARVED DOUBLE-HEIGHT NE BRICK & TEAK VERANDA NICHE + 26% RECESSED WINDOWS
  // =========================================================================
  // Board-formed concrete horizontal floor slab band + cantilevered East & SE balconies
  const f1Slab = new THREE.Mesh(new THREE.BoxGeometry(coreW + 2.4, 0.95, yE - yA + 6.4), matConcrete);
  f1Slab.position.set(wx(midX + 0.8), e1F + 0.48, wz((yA + yE) * 0.5 + 0.2));
  f1Slab.castShadow = true;
  f1Slab.receiveShadow = true;
  f1.add(f1Slab);

  // SOLID Insulated Cream Plaster Main Masonry Volume (1F) — NOT a glass cube!
  const f1MainBody = new THREE.Mesh(new THREE.BoxGeometry(coreW - 0.2, 9.6, yE - yA - 0.6), matCreamPlaster);
  f1MainBody.position.set(wx(midX), e1F + 5.7, wz((yA + yE) * 0.5 + 0.4));
  f1MainBody.castShadow = true;
  f1MainBody.receiveShadow = true;
  f1.add(f1MainBody);

  // Sculpted Handcrafted RED-BRICK Double-Height Corner Portal Framing the Carved NE Veranda Niche!
  const neBrickPier = new THREE.Mesh(new THREE.BoxGeometry(1.5, 20.6, 1.8), matBrick);
  neBrickPier.position.set(wx(xE - 0.4), e1F + 11.2, wz(yA - 0.2));
  neBrickPier.castShadow = true;
  const neBrickWall = new THREE.Mesh(new THREE.BoxGeometry(1.1, 20.4, 5.2), matBrick);
  neBrickWall.position.set(wx(xSp + 2.6), e1F + 11.1, wz(yA + 1.6));
  neBrickWall.castShadow = true;
  const neBrickHeader = new THREE.Mesh(new THREE.BoxGeometry(xE - xSp - 1.5, 1.4, 1.8), matBrick);
  neBrickHeader.position.set(wx((xSp + 2.4 + xE) * 0.5), eRF - 0.3, wz(yA - 0.2));
  f1.add(neBrickPier, neBrickWall, neBrickHeader);

  // Properly Proportioned RECESSED Residential Windows (Only ~26% of facade area!)
  // 1F Front-West Living Window (8.2' x 7.2' recessed inside cream masonry + cantilevered balcony!)
  addRecessedWindow(f1, xW + coreW * 0.34, yA + 0.05, e1F + 1.6, 8.2, 7.2, 'north', matCharcoal, matGlass, matWarmInterior, matConcrete, false);
  // 1F Front-East Double-Height Brick Veranda Slider (5.6' x 7.8')
  addRecessedWindow(f1, xE - 3.8, yA + 2.4, e1F + 1.2, 5.6, 7.8, 'north', matCharcoal, matGlass, matWarmInterior, matConcrete, false);
  // 1F East Dining & Bed 2 Recessed Windows (2 distinct openings — NOT a continuous glass curtain!)
  addRecessedWindow(f1, xE - 0.05, yB + 4.5, e1F + 1.4, 7.8, 7.4, 'east', matCharcoal, matGlass, matWarmInterior, matConcrete, false);
  addRecessedWindow(f1, xE - 0.05, yD + 4.8, e1F + 1.6, 6.4, 7.0, 'east', matCharcoal, matGlass, matWarmInterior, matConcrete, false);
  // 1F South Bed 2 Slider
  addRecessedWindow(f1, (xSp + xE) * 0.5, yE + 0.05, e1F + 1.2, 7.6, 7.6, 'south', matCharcoal, matGlass, matWarmInterior, matConcrete, false);

  // Solid Masonry Planter Balconies + Slim Charcoal Steel Handrails on 1F Front, East & South!
  const f1FrontBalcSlab = new THREE.Mesh(new THREE.BoxGeometry(coreW * 0.62, 0.85, 3.6), matCreamPlaster);
  f1FrontBalcSlab.position.set(wx(xW + coreW * 0.32), e1F + 0.45, wz(yA - 1.8));
  f1FrontBalcSlab.castShadow = true;
  f1.add(f1FrontBalcSlab);
  addSolidPlanterBalconyParapet(f1, xW + 0.3, yA - 3.1, xSp + 2.8, yA - 3.1, e1F + 0.85, matCreamPlaster, matCharcoal, true);
  addSolidPlanterBalconyParapet(f1, xSp + 2.8, yA - 0.2, xE - 0.4, yA - 0.2, e1F + 0.85, matBrick, matCharcoal, true);
  addSolidPlanterBalconyParapet(f1, xE + 1.6, yB - 1.0, xE + 1.6, yD + 2.0, e1F + 0.9, matBrick, matCharcoal, true);
  addSolidPlanterBalconyParapet(f1, xW + 1.2, yE + 2.9, xE + 1.6, yE + 2.9, e1F + 0.9, matCreamPlaster, matCharcoal, true);

  // =========================================================================
  // 4. SECOND FLOOR (+24'-0") — STEPPED SOLID MASONRY SUITES + MOVABLE TEAK LOUVERS
  //    + WEST PERFORATED RED-BRICK JALI & VERTICAL CONCRETE SUN-FINS
  // =========================================================================
  const f2Slab = new THREE.Mesh(new THREE.BoxGeometry(coreW + 2.4, 0.95, yE - yA + 6.4), matConcrete);
  f2Slab.position.set(wx(midX + 0.8), e2F + 0.48, wz((yA + yE) * 0.5 + 0.2));
  f2Slab.castShadow = true;
  f2Slab.receiveShadow = true;
  f2.add(f2Slab);

  const f2MainBody = new THREE.Mesh(new THREE.BoxGeometry(coreW - 0.2, 9.6, yE - yA - 0.6), matCreamPlaster);
  f2MainBody.position.set(wx(midX), e2F + 5.7, wz((yA + yE) * 0.5 + 0.4));
  f2MainBody.castShadow = true;
  f2.add(f2MainBody);

  // Subtle board-formed concrete mid-band & red-brick accent corner piers on East!
  const eastBrickBand = new THREE.Mesh(new THREE.BoxGeometry(0.45, 20.5, 5.5), matBrick);
  eastBrickBand.position.set(wx(xE + 0.02), e1F + 11.2, wz(yC + 1.5));
  f2.add(eastBrickBand);

  // 2F Properly Proportioned Recessed Windows (Master Bed 3 + Bed 4 + Bed 5)
  addRecessedWindow(f2, xW + coreW * 0.34, yA + 0.05, e2F + 1.6, 8.2, 7.2, 'north', matCharcoal, matGlass, matWarmInterior, matConcrete, false);
  addRecessedWindow(f2, xE - 3.8, yA + 2.4, e2F + 1.6, 5.6, 7.4, 'north', matCharcoal, matGlass, matWarmInterior, matConcrete, false);
  addRecessedWindow(f2, xE - 0.05, yB + 4.5, e2F + 1.6, 7.4, 7.0, 'east', matCharcoal, matGlass, matWarmInterior, matConcrete, false);
  addRecessedWindow(f2, xE - 0.05, yD + 4.8, e2F + 1.6, 6.4, 7.0, 'east', matCharcoal, matGlass, matWarmInterior, matConcrete, false);
  addRecessedWindow(f2, (xSp + xE) * 0.5, yE + 0.05, e2F + 1.2, 7.6, 7.6, 'south', matCharcoal, matGlass, matWarmInterior, matConcrete, false);

  // Deep Concrete Storm Overhang Eyebrow above 2F Master Balcony + Solid Planter Parapets
  const f2FrontBalc = new THREE.Mesh(new THREE.BoxGeometry(coreW * 0.62, 0.85, 3.6), matCreamPlaster);
  f2FrontBalc.position.set(wx(xW + coreW * 0.32), e2F + 0.45, wz(yA - 1.8));
  f2FrontBalc.castShadow = true;
  const f2FrontHood = new THREE.Mesh(new THREE.BoxGeometry(coreW * 0.64, 0.72, 3.8), matConcrete);
  f2FrontHood.position.set(wx(xW + coreW * 0.32), eRF + 0.2, wz(yA - 1.8));
  f2FrontHood.castShadow = true;
  f2.add(f2FrontBalc, f2FrontHood);

  addSolidPlanterBalconyParapet(f2, xW + 0.3, yA - 3.1, xSp + 2.8, yA - 3.1, e2F + 0.85, matCreamPlaster, matCharcoal, true);
  addSolidPlanterBalconyParapet(f2, xE + 1.6, yB - 1.0, xE + 1.6, yD + 2.0, e2F + 0.9, matBrick, matCharcoal, true);
  addSolidPlanterBalconyParapet(f2, xW + 1.2, yE + 2.9, xE + 1.6, yE + 2.9, e2F + 0.9, matCreamPlaster, matCharcoal, true);

  // Movable Burma Teak Louver Privacy Screens along East Balconies
  addBiFoldLouverScreen(f2, xE + 1.4, yB + 1.2, e1F + 0.95, 4.6, 9.4, matTeak, matCharcoal, louverPanels, true);
  addBiFoldLouverScreen(f2, xE + 1.4, yB + 1.2, e2F + 0.95, 4.6, 9.4, matTeak, matCharcoal, louverPanels, true);

  // DOUBLE-SKIN PERFORATED RED-BRICK TERRACOTTA JALI VEIL + VERTICAL CONCRETE SUN-FINS (WEST WALL!)
  const jaliScreen = new THREE.Mesh(new THREE.BoxGeometry(0.55, 21.0, yE - yA - 3.2), matJali);
  jaliScreen.position.set(wx(xW - 1.05), e1F + 10.9, wz((yA + yE) * 0.5 + 0.6));
  jaliScreen.castShadow = true;
  jaliScreen.receiveShadow = true;
  f2.add(jaliScreen);
  for (let i = 0; i <= 5; i++) {
    const fy = yA - 0.6 + (i / 5) * (yE - yA - 1.8);
    const fin = new THREE.Mesh(new THREE.BoxGeometry(1.8, 21.8, 0.42), matConcrete);
    fin.position.set(wx(xW - 0.6), e1F + 11.0, wz(fy));
    fin.castShadow = true;
    f2.add(fin);
  }

  // =========================================================================
  // 5. ROOF SKY-RESORT (+34'-6") — INTEGRATED 4,500L OVERHEAD WATER TANK TOWER,
  //    BED 6 MASONRY PAVILION, 6-COL GLASS-EDGE POOL, SKYLIGHTS & SOLAR-WING!
  // =========================================================================
  const rfSlab = new THREE.Mesh(new THREE.BoxGeometry(coreW + 2.4, 0.95, yE - yA + 6.4), matConcrete);
  rfSlab.position.set(wx(midX + 0.8), eRF + 0.48, wz((yA + yE) * 0.5 + 0.2));
  rfSlab.castShadow = true;
  rfSlab.receiveShadow = true;
  // Warm Teak Ceiling Soffit inside the Double-Height NE Brick Veranda Niche!
  const nicheTeak = new THREE.Mesh(new THREE.BoxGeometry(xE - xSp - 2.0, 0.25, 5.2), matTeak);
  nicheTeak.position.set(wx((xSp + 2.4 + xE) * 0.5), eRF - 0.1, wz(yA + 2.2));
  roof.add(rfSlab, nicheTeak);

  // Solid Plastered Roof Perimeter Planter Parapets + Slim Dark Steel Rails
  addSolidPlanterBalconyParapet(roof, xW - 0.2, yA - 2.6, xE + 1.6, yA - 2.6, eRF + 0.95, matCreamPlaster, matCharcoal, true);
  addSolidPlanterBalconyParapet(roof, xE + 1.6, yA - 2.6, xE + 1.6, yE + 2.9, eRF + 0.95, matCreamPlaster, matCharcoal, false);
  addSolidPlanterBalconyParapet(roof, xW - 0.2, yE + 2.9, xE + 1.6, yE + 2.9, eRF + 0.95, matCreamPlaster, matCharcoal, true);

  // INTEGRATED 4,500L ARCHITECTURAL OVERHEAD WATER TANK & STAIRHEAD PENTHOUSE TOWER (Grid C-D West, +44'-6"!)
  const ohtW = xSp - xW + 0.4;
  const ohtL = yD - yC - 1.2;
  const ohtH = 12.2; // Rises cleanly 12.2 ft above roof slab -> strong gravity head even to Roof Bed 6!
  const ohtX = xW + ohtW * 0.5;
  const ohtY = (yC + yD) * 0.5;
  const ohtTower = new THREE.Mesh(new THREE.BoxGeometry(ohtW, ohtH, ohtL), matCreamPlaster);
  ohtTower.position.set(wx(ohtX), eRF + 0.95 + ohtH * 0.5, wz(ohtY));
  ohtTower.castShadow = true;
  ohtTower.receiveShadow = true;
  const ohtCap = new THREE.Mesh(new THREE.BoxGeometry(ohtW + 0.9, 0.55, ohtL + 0.9), matConcrete);
  ohtCap.position.set(wx(ohtX), eRF + 0.95 + ohtH + 0.28, wz(ohtY));
  ohtCap.castShadow = true;
  // Crisp Dark Horizontal Architectural Ventilation Louvers screening the Upper Tank Chamber!
  for (let l = 0; l < 6; l++) {
    const lvN = new THREE.Mesh(new THREE.BoxGeometry(ohtW - 1.2, 0.26, 0.2), matCharcoal);
    lvN.position.set(wx(ohtX), eRF + 8.6 + l * 0.62, wz(ohtY - ohtL * 0.5 - 0.08));
    const lvW = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.26, ohtL - 1.4), matCharcoal);
    lvW.position.set(wx(ohtX - ohtW * 0.5 - 0.08), eRF + 8.6 + l * 0.62, wz(ohtY));
    const lvE = lvW.clone();
    lvE.position.x = wx(ohtX + ohtW * 0.5 + 0.08);
    roof.add(lvN, lvW, lvE);
  }
  roof.add(ohtTower, ohtCap);

  // Bedroom 6 Solid Masonry Sky Pavilion (North Roof Setback) + High Clerestory Roof Ribbon Windows!
  const b6Y0 = yA + 3.2;
  const b6Y1 = yC + 0.2;
  const b6Body = new THREE.Mesh(new THREE.BoxGeometry(coreW - 2.0, 7.4, b6Y1 - b6Y0), matBrick);
  b6Body.position.set(wx(midX), eRF + 4.65, wz((b6Y0 + b6Y1) * 0.5));
  b6Body.castShadow = true;
  const b6ClerestoryGlow = new THREE.Mesh(new THREE.BoxGeometry(coreW - 2.4, 1.9, b6Y1 - b6Y0 - 0.4), matWarmInterior);
  b6ClerestoryGlow.position.set(wx(midX), eRF + 9.2, wz((b6Y0 + b6Y1) * 0.5));
  roof.add(b6Body, b6ClerestoryGlow);
  addRecessedWindow(roof, midX, b6Y0 - 0.04, eRF + 1.2, 8.8, 6.8, 'north', matCharcoal, matGlass, matWarmInterior, matConcrete, false);
  // Clerestory ribbon glass right beneath floating Solar-Wing
  addRecessedWindow(roof, midX, b6Y0 - 0.06, eRF + 8.3, coreW - 2.2, 1.85, 'north', matCharcoal, matGlass, matWarmInterior, matConcrete, false);

  // SOARING FLOATING 23.5° BIFACIAL SOLAR-WING PARASOL (11 silver-framed panels cleanly ON TOP!)
  const wingGroup = new THREE.Group();
  wingGroup.position.set(wx(midX + 0.6), eRF + 12.7, wz((yA + yC) * 0.5 + 3.0));
  wingGroup.rotation.x = THREE.MathUtils.degToRad(15.0);
  const wingCanopy = new THREE.Mesh(new THREE.BoxGeometry(coreW + 3.8, 0.45, 22.8), matCreamPlaster);
  wingCanopy.castShadow = true;
  const wingTeakUnder = new THREE.Mesh(new THREE.BoxGeometry(coreW + 3.2, 0.14, 22.2), matTeak);
  wingTeakUnder.position.y = -0.28;
  const wingRim = new THREE.Mesh(new THREE.BoxGeometry(coreW + 3.95, 0.16, 22.95), matCharcoal);
  wingRim.position.y = 0.24;
  wingGroup.add(wingCanopy, wingTeakUnder, wingRim);

  const pvCellMat = new THREE.MeshStandardMaterial({ color: 0x0f2c59, metalness: 0.72, roughness: 0.18 });
  const pvAluMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.2 });
  const pvW = (coreW + 0.6) / 6 - 0.35;
  for (let row = 0; row < 2; row++) {
    const nCols = row === 0 ? 6 : 5;
    const rowW = nCols * (pvW + 0.3) - 0.3;
    for (let c = 0; c < nCols; c++) {
      const pv = new THREE.Group();
      pv.add(
        new THREE.Mesh(new THREE.BoxGeometry(pvW, 0.14, 6.4), pvAluMat),
        new THREE.Mesh(new THREE.BoxGeometry(pvW - 0.22, 0.19, 6.15), pvCellMat)
      );
      pv.position.set(-rowW * 0.5 + (c + 0.5) * pvW + c * 0.3, 0.56, -5.2 + row * 7.8);
      pv.rotation.x = THREE.MathUtils.degToRad(8.5);
      wingGroup.add(pv);
    }
  }
  roof.add(wingGroup);

  for (const [sx, sy, sh] of [[xW + 1.0, yA + 0.8, 13.5], [xE - 0.3, yA + 0.8, 13.5], [xE - 0.3, yC + 0.8, 9.6]]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, sh, 10), matCharcoal);
    col.position.set(wx(sx), eRF + 0.95 + sh * 0.5, wz(sy));
    roof.add(col);
  }

  // Operable Monsoon Roof Skylight Monitor beside the OHT Tower (18" storm hood!)
  const skX = (xSp + xE) * 0.5 + 0.3;
  const skY = (yC + yD) * 0.5;
  const skW = xE - xSp - 2.0;
  const skCurb = new THREE.Mesh(new THREE.BoxGeometry(skW, 1.35, 6.8), matConcrete);
  skCurb.position.set(wx(skX), eRF + 1.6, wz(skY));
  const skGlass = new THREE.Mesh(new THREE.BoxGeometry(skW + 0.25, 0.18, 7.0), matGlass);
  skGlass.position.set(wx(skX), eRF + 2.72, wz(skY));
  skGlass.rotation.x = -0.14;
  const skHood = new THREE.Mesh(new THREE.BoxGeometry(skW + 2.0, 0.18, 8.8), matCharcoal);
  skHood.position.set(wx(skX), eRF + 3.1, wz(skY));
  skHood.rotation.x = -0.14;
  skHood.castShadow = true;
  roof.add(skCurb, skGlass, skHood);

  // 6-Column Glass-Edge Infinity Rooftop Lap Pool (Bay D-E) + Composite Teak Sun-Deck + Sun Loungers
  const pSpec = state.geometry.pool_ft;
  const pCx = wx(xE - pSpec.w * 0.5 - 0.4);
  const pCz = wz(yD + 1.1 + pSpec.l * 0.5);
  const pDepth = 4.0;
  const poolFloorMat = new THREE.MeshStandardMaterial({ map: texPool, roughness: 0.25 });
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x0694a2,
    emissiveIntensity: 0.26,
    roughness: 0.06,
    metalness: 0.25,
    transparent: true,
    opacity: 0.74,
  });
  const acrylicMat = new THREE.MeshStandardMaterial({
    color: 0xcffafe,
    roughness: 0.04,
    metalness: 0.25,
    transparent: true,
    opacity: 0.32,
    side: THREE.DoubleSide,
  });

  const sunDeck = new THREE.Mesh(new THREE.BoxGeometry(coreW + 1.2, 0.42, yE - yD + 4.2), matTeak);
  sunDeck.position.set(wx(midX + 0.5), eRF + 1.15, wz((yD + yE) * 0.5 + 0.4));
  roof.add(sunDeck);

  const poolBasin = new THREE.Mesh(new THREE.BoxGeometry(pSpec.w, pDepth - 0.5, pSpec.l), poolFloorMat);
  poolBasin.position.set(pCx, eRF + 1.1 + (pDepth - 0.5) * 0.5, pCz);
  const pWallW = new THREE.Mesh(new THREE.BoxGeometry(0.8, pDepth, pSpec.l + 0.8), matConcrete);
  pWallW.position.set(pCx - pSpec.w * 0.5 - 0.3, eRF + 1.1 + pDepth * 0.5, pCz);
  const pWallN = new THREE.Mesh(new THREE.BoxGeometry(pSpec.w + 0.8, pDepth, 0.8), matConcrete);
  pWallN.position.set(pCx, eRF + 1.1 + pDepth * 0.5, pCz - pSpec.l * 0.5 - 0.3);
  const acrylicE = new THREE.Mesh(new THREE.BoxGeometry(0.24, pDepth - 0.3, pSpec.l + 0.1), acrylicMat);
  acrylicE.position.set(pCx + pSpec.w * 0.5 + 0.1, eRF + 1.1 + pDepth * 0.5, pCz);
  const acrylicS = new THREE.Mesh(new THREE.BoxGeometry(pSpec.w + 0.1, pDepth - 0.3, 0.24), acrylicMat);
  acrylicS.position.set(pCx, eRF + 1.1 + pDepth * 0.5, pCz + pSpec.l * 0.5 + 0.1);
  const poolWaterMesh = new THREE.Mesh(new THREE.BoxGeometry(pSpec.w - 0.1, 0.28, pSpec.l - 0.1), waterMat);
  poolWaterMesh.position.set(pCx, eRF + 1.1 + pDepth - 0.25, pCz);
  roof.add(poolBasin, pWallW, pWallN, acrylicE, acrylicS, poolWaterMesh);

  for (const lx of [xW + 2.8, xW + 6.4]) {
    const base = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.55, 5.2), matTeak);
    base.position.set(wx(lx), eRF + 1.65, wz(yD - 0.8));
    const cushion = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.32, 4.9), matCreamPlaster);
    cushion.position.set(wx(lx), eRF + 2.08, wz(yD - 0.8));
    roof.add(base, cushion);
  }

  root.add(gf, f1, f2, roof);

  // =========================================================================
  // 6. STRUCTURAL X-RAY SKELETON (13 COLS + POOL GIRDERS + 4,500L OHT TANK & RISER!)
  // =========================================================================
  const cPerim = new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xc2410c, emissiveIntensity: 0.4 });
  const cSpine = new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x047857, emissiveIntensity: 0.45 });
  const cPool = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xb45309, emissiveIntensity: 0.5 });
  const bStd = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.3 });
  const bPool = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xb91c1c, emissiveIntensity: 0.5 });

  for (const col of state.geometry.columns) {
    const isPool = col.grid === 'D' || col.grid === 'E';
    const isSpine = col.line.includes('Spine');
    const cMat = isPool ? cPool : isSpine ? cSpine : cPerim;
    const hFt = col.grid === 'C' || col.grid === 'D' ? eRF + 13.0 : col.grid === 'A' || col.grid === 'B' ? eRF + 11.5 : eRF + 1.0;
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(col.size_in[0] / 12, hFt, col.size_in[1] / 12), cMat);
    mesh.position.set(wx(col.x_ft), hFt * 0.5, wz(col.y_ft));
    structuralGroup.add(mesh);
  }
  for (const elev of [e1F, e2F, eRF]) {
    for (const gy of [yA, yB, yC, yD, yE]) {
      const isPoolRoof = elev >= eRF - 0.5 && (gy === yD || gy === yE);
      const bh = isPoolRoof ? 1.85 : 1.3;
      const beam = new THREE.Mesh(new THREE.BoxGeometry(coreW - 0.6, bh, 1.0), isPoolRoof ? bPool : bStd);
      beam.position.set(wx(midX), elev - bh * 0.5, wz(gy));
      structuralGroup.add(beam);
    }
    for (const gx of [xW + 0.5, xE - 0.5]) {
      const lBeam = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.35, yE - yA), bStd);
      lBeam.position.set(wx(gx), elev - 0.68, wz((yA + yE) * 0.5));
      structuralGroup.add(lBeam);
    }
    const spBeam = new THREE.Mesh(new THREE.BoxGeometry(1.0, elev >= eRF - 0.5 ? 1.85 : 1.3, yE - yC), elev >= eRF - 0.5 ? bPool : bStd);
    spBeam.position.set(wx(xSp), elev - 0.85, wz((yC + yE) * 0.5));
    structuralGroup.add(spBeam);
  }
  // Glowing Cyan 4,500L Overhead Water Tank Chamber + Vertical Gravity Riser visible in X-Ray!
  const ohtTankMesh = new THREE.Mesh(
    new THREE.BoxGeometry(ohtW - 1.4, 5.2, ohtL - 1.4),
    new THREE.MeshStandardMaterial({ color: 0x06b6d4, emissive: 0x0891b2, emissiveIntensity: 0.65 })
  );
  ohtTankMesh.position.set(wx(ohtX), eRF + 9.6, wz(ohtY));
  const waterRiser = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.28, eRF + 9.0, 10),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.55 })
  );
  waterRiser.position.set(wx(ohtX + 1.2), (eRF + 9.0) * 0.5, wz(ohtY));
  structuralGroup.add(ohtTankMesh, waterRiser);

  const clearFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(env.parking_clear_width_ft, yC - yA - 1.0),
    new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.28, side: THREE.DoubleSide })
  );
  clearFloor.rotation.x = -Math.PI / 2;
  clearFloor.position.set(wx(midX), eGF + 0.12, wz((yA + yC) * 0.5));
  structuralGroup.add(clearFloor);
  structuralGroup.visible = false;
  root.add(structuralGroup);

  // =========================================================================
  // 7. S/SE MONSOON WIND & STACK-EFFECT STREAMLINES
  // =========================================================================
  const windMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.82 });
  const stackMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.85 });
  const windCurves: [THREE.Vector3[], THREE.Material][] = [
    [[new THREE.Vector3(wx(28), 8, wz(62)), new THREE.Vector3(wx(18), 11, wz(42)), new THREE.Vector3(wx(15), 16, wz(22)), new THREE.Vector3(wx(14), 19, wz(-12))], windMat],
    [[new THREE.Vector3(wx(30), 19, wz(58)), new THREE.Vector3(wx(20), 21, wz(38)), new THREE.Vector3(wx(17), 24, wz(16)), new THREE.Vector3(wx(14), 26, wz(-14))], windMat],
    [[new THREE.Vector3(wx(16), 5, wz(54)), new THREE.Vector3(wx(14), 9, wz(33)), new THREE.Vector3(wx(14), 22, wz((yC + yD) * 0.5)), new THREE.Vector3(wx(14), 39, wz((yC + yD) * 0.5)), new THREE.Vector3(wx(13), 50, wz((yC + yD) * 0.5 - 3))], stackMat],
  ];
  for (const [pts, mat] of windCurves) {
    const curve = new THREE.CatmullRomCurve3(pts);
    windGroup.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 36, 0.24, 8, false), mat));
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.7, 2.0, 8), mat);
    cone.position.copy(curve.getPoint(1));
    cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), curve.getTangent(1).normalize());
    windGroup.add(cone);
  }
  windGroup.visible = false;
  root.add(windGroup);

  return {
    root,
    floorGroups: { gf, f1, f2, roof },
    structuralGroup,
    windGroup,
    biFoldGates,
    louverPanels,
    enclosureMaterials,
    poolWaterMesh,
  };
}
