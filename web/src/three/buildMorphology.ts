import * as THREE from 'three';
import { DesignState, MorphologyId } from '../types/studio';

const CX = 12.167;
const CZ = 27.0;

export function wx(xFt: number): number {
  return xFt - CX;
}
export function wz(yFt: number): number {
  return yFt - CZ;
}

export interface BuiltModelHandles {
  root: THREE.Group;
  floorGroups: {
    gf: THREE.Group;
    f1: THREE.Group;
    f2: THREE.Group;
    roof: THREE.Group;
  };
  structuralGroup: THREE.Group;
  windGroup: THREE.Group;
  slidingGateMesh: THREE.Group;
  gateClosedX: number;
  gateOpenX: number;
  enclosureMaterials: THREE.MeshStandardMaterial[];
  poolWaterMesh: THREE.Mesh | null;
}

/** Extrudes a 2D shape defined in (worldX, worldZ) horizontally from elevation yBottom to yBottom + thickness */
function extrudeHorizontal(
  shape: THREE.Shape,
  yBottom: number,
  thickness: number,
  material: THREE.Material,
  bevel = false
): THREE.Mesh {
  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: bevel,
    bevelThickness: bevel ? 0.08 : 0,
    bevelSize: bevel ? 0.08 : 0,
    bevelSegments: bevel ? 2 : 0,
    curveSegments: 28,
  });
  const mesh = new THREE.Mesh(geom, material);
  mesh.rotation.x = Math.PI / 2;
  mesh.position.y = yBottom + thickness;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/** Extrudes a hollow thin perimeter glass railing + sleek dark top handrail tracing ANY curved/chamfered shape */
function addPerimeterGlassRailing(
  parent: THREE.Group,
  shape: THREE.Shape,
  yBottom: number,
  height: number,
  glassMat: THREE.Material,
  railMat: THREE.Material
) {
  const pts = shape.getPoints(72);
  if (pts.length < 3) return;
  const cx = pts.reduce((a, p) => a + p.x, 0) / pts.length;
  const cz = pts.reduce((a, p) => a + p.y, 0) / pts.length;

  const railPts3: THREE.Vector3[] = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    const dx = b.x - a.x;
    const dz = b.y - a.y;
    const segLen = Math.hypot(dx, dz);
    if (segLen < 0.08) continue;

    // Pull railing slightly inward (0.18 ft) from slab nose
    const mx = (a.x + b.x) * 0.5;
    const mz = (a.y + b.y) * 0.5;
    const inX = mx + (cx - mx) * 0.018;
    const inZ = mz + (cz - mz) * 0.018;

    const panel = new THREE.Mesh(new THREE.BoxGeometry(segLen + 0.04, height, 0.12), glassMat);
    panel.position.set(inX, yBottom + height * 0.5, inZ);
    panel.rotation.y = -Math.atan2(dz, dx);
    parent.add(panel);

    railPts3.push(new THREE.Vector3(a.x + (cx - a.x) * 0.018, yBottom + height + 0.06, a.y + (cz - a.y) * 0.018));
  }

  if (railPts3.length > 2) {
    railPts3.push(railPts3[0].clone());
    const railCurve = new THREE.CatmullRomCurve3(railPts3, true);
    const topRail = new THREE.Mesh(new THREE.TubeGeometry(railCurve, 84, 0.09, 6, true), railMat);
    parent.add(topRail);
  }
}

/** Builds a smooth closed spline contour around an organic waving floor plate (Option A: Fluid Solar Terraces) */
function makeFluidRibbonShape(
  xW: number,
  xE: number,
  yN: number,
  yS: number,
  bulgeN: number,
  bulgeE: number,
  bulgeW: number,
  bulgeS: number,
  phase: number
): THREE.Shape {
  const pts: THREE.Vector2[] = [];
  const x0 = wx(xW);
  const x1 = wx(xE);
  const z0 = wz(yN);
  const z1 = wz(yS);
  const w = x1 - x0;
  const l = z1 - z0;

  const samples = 84;
  for (let i = 0; i < samples; i++) {
    const theta = (i / samples) * Math.PI * 2;
    const c = Math.cos(theta);
    const s = Math.sin(theta);
    // Expressive rounded fluid organic hull (zero boxy right angles)
    const exp = 0.56;
    const sx = Math.sign(c) * Math.pow(Math.abs(c), exp);
    const sz = Math.sign(s) * Math.pow(Math.abs(s), exp);

    let px = (x0 + x1) * 0.5 + sx * (w * 0.5);
    let pz = (z0 + z1) * 0.5 + sz * (l * 0.5);

    // Sculptural directional ribbon waves:
    if (sz < 0) {
      const nMask = Math.pow(-sz, 1.25);
      const asym = 0.55 + 0.45 * Math.sin(sx * 2.1 + phase);
      pz -= nMask * bulgeN * asym;
    }
    if (sz > 0) {
      const sMask = Math.pow(sz, 1.25);
      const skew = 0.5 + 0.5 * (sx * 0.5 + 0.5);
      pz += sMask * bulgeS * (0.65 + 0.5 * skew);
    }
    if (sx > 0) {
      const eMask = Math.pow(sx, 1.2);
      const wave = 0.48 + 0.52 * Math.sin(sz * 3.1 + phase * 1.4);
      px += eMask * bulgeE * wave;
    }
    if (sx < 0) {
      const wMask = Math.pow(-sx, 1.2);
      const wave = 0.55 + 0.45 * Math.cos(sz * 2.4 - phase);
      px -= wMask * bulgeW * wave;
    }
    pts.push(new THREE.Vector2(px, pz));
  }

  const curve = new THREE.SplineCurve(pts);
  const smoothPts = curve.getPoints(96);
  const shape = new THREE.Shape();
  shape.moveTo(smoothPts[0].x, smoothPts[0].y);
  for (let i = 1; i < smoothPts.length; i++) {
    shape.lineTo(smoothPts[i].x, smoothPts[i].y);
  }
  shape.closePath();
  return shape;
}

/** Builds a faceted chamfered polygon (Option B / C sculpted architectural volumes) */
function makeChamferedRectShape(
  xW: number,
  xE: number,
  yN: number,
  yS: number,
  cNW: number,
  cNE: number,
  cSE: number,
  cSW: number,
  eastSkewSouth = 0
): THREE.Shape {
  const x0 = wx(xW);
  const x1 = wx(xE);
  const z0 = wz(yN);
  const z1W = wz(yS);
  const z1E = wz(yS + eastSkewSouth);

  const shape = new THREE.Shape();
  shape.moveTo(x0 + cNW, z0);
  shape.lineTo(x1 - cNE, z0);
  shape.lineTo(x1, z0 + cNE);
  shape.lineTo(x1, z1E - cSE);
  shape.lineTo(x1 - cSE, z1E);
  shape.lineTo(x0 + cSW, z1W);
  shape.lineTo(x0, z1W - cSW);
  shape.lineTo(x0, z0 + cNW);
  shape.closePath();
  return shape;
}

/** Creates a crisp canvas texture for ground labels & compass */
function createGroundLabelPlane(text: string, subtext: string, w: number, h: number): THREE.Mesh {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 160);
  ctx.fillStyle = 'rgba(15, 23, 36, 0.72)';
  ctx.beginPath();
  ctx.roundRect(12, 16, 488, 128, 20);
  ctx.fill();
  ctx.strokeStyle = 'rgba(245, 158, 11, 0.45)';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 32px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, 256, 74);

  ctx.fillStyle = '#fbbf24';
  ctx.font = '500 22px "JetBrains Mono", monospace';
  ctx.fillText(subtext, 256, 114);

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
}

/** Builds a recognizable stylized 3D vehicle (SUV Corolla Cross or Family Sedan) */
function buildVehicleMesh(
  widthFt: number,
  lengthFt: number,
  isSuv: boolean,
  bodyColor: number
): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: bodyColor, metalness: 0.45, roughness: 0.32 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x1b2634, metalness: 0.7, roughness: 0.15 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x16181d, roughness: 0.85 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xb8c2cc, metalness: 0.75, roughness: 0.25 });
  const headMat = new THREE.MeshStandardMaterial({ color: 0xfff4d6, emissive: 0xffe49c, emissiveIntensity: 0.4 });
  const tailMat = new THREE.MeshStandardMaterial({ color: 0xd93838, emissive: 0xb91c1c, emissiveIntensity: 0.45 });

  const bodyH = isSuv ? 2.55 : 2.05;
  const cabH = isSuv ? 2.15 : 1.75;
  const groundClear = isSuv ? 0.72 : 0.52;

  // Lower chassis
  const lower = new THREE.Mesh(new THREE.BoxGeometry(widthFt * 0.94, bodyH, lengthFt * 0.96), bodyMat);
  lower.position.y = groundClear + bodyH * 0.5;
  lower.castShadow = true;
  lower.receiveShadow = true;
  g.add(lower);

  // Cabin greenhouse
  const cabLen = isSuv ? lengthFt * 0.56 : lengthFt * 0.48;
  const cab = new THREE.Mesh(new THREE.BoxGeometry(widthFt * 0.82, cabH, cabLen), glassMat);
  cab.position.set(0, groundClear + bodyH + cabH * 0.44, lengthFt * 0.06);
  cab.castShadow = true;
  g.add(cab);

  // Roof cap
  const roofCap = new THREE.Mesh(new THREE.BoxGeometry(widthFt * 0.79, 0.22, cabLen * 0.86), bodyMat);
  roofCap.position.set(0, groundClear + bodyH + cabH * 0.92, lengthFt * 0.06);
  g.add(roofCap);

  // 4 wheels
  const wheelR = isSuv ? 1.15 : 1.02;
  const wheelGeo = new THREE.CylinderGeometry(wheelR, wheelR, 0.7, 18);
  wheelGeo.rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(wheelR * 0.58, wheelR * 0.58, 0.74, 14);
  rimGeo.rotateZ(Math.PI / 2);

  const zOff = lengthFt * 0.31;
  const xOff = widthFt * 0.45;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const wMesh = new THREE.Mesh(wheelGeo, wheelMat);
      wMesh.position.set(sx * xOff, wheelR, sz * zOff);
      wMesh.castShadow = true;
      g.add(wMesh);
      const rMesh = new THREE.Mesh(rimGeo, rimMat);
      rMesh.position.set(sx * xOff, wheelR, sz * zOff);
      g.add(rMesh);
    }
  }

  // Headlights (North facing -Z) & Taillights (+Z)
  for (const sx of [-1, 1]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.42, 0.2), headMat);
    hl.position.set(sx * widthFt * 0.32, groundClear + bodyH * 0.62, -lengthFt * 0.48);
    g.add(hl);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.36, 0.2), tailMat);
    tl.position.set(sx * widthFt * 0.32, groundClear + bodyH * 0.64, lengthFt * 0.48);
    g.add(tl);
  }

  return g;
}

/** Builds a lush architectural planter strip with stylized tropical greenery & bougainvillea accents */
function addPlanterFoliage(
  parent: THREE.Group,
  xFt: number,
  yFt: number,
  elevFt: number,
  lenFt: number,
  alongZ: boolean,
  accentBloom = false
) {
  const potMat = new THREE.MeshStandardMaterial({ color: 0x3a3f46, roughness: 0.85 });
  const leafDark = new THREE.MeshStandardMaterial({ color: 0x2d6a4f, roughness: 0.78 });
  const leafBright = new THREE.MeshStandardMaterial({ color: 0x40916c, roughness: 0.75 });
  const bloomMat = new THREE.MeshStandardMaterial({ color: 0xd9468f, roughness: 0.65 });

  const boxW = alongZ ? 1.15 : lenFt;
  const boxL = alongZ ? lenFt : 1.15;
  const planter = new THREE.Mesh(new THREE.BoxGeometry(boxW, 1.35, boxL), potMat);
  planter.position.set(wx(xFt), elevFt + 0.68, wz(yFt));
  planter.castShadow = true;
  planter.receiveShadow = true;
  parent.add(planter);

  const count = Math.max(2, Math.floor(lenFt / 1.8));
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0 : (i / (count - 1) - 0.5) * (lenFt - 1.2);
    const px = wx(xFt) + (alongZ ? 0 : t);
    const pz = wz(yFt) + (alongZ ? t : 0);
    const r = 0.85 + ((i * 37) % 10) * 0.045;
    const bush = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), i % 2 === 0 ? leafDark : leafBright);
    bush.scale.set(1.0, 0.88, 1.0);
    bush.position.set(px, elevFt + 1.65 + (i % 2) * 0.25, pz);
    bush.castShadow = true;
    parent.add(bush);

    if (accentBloom && i % 2 === 0) {
      const fl = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 0), bloomMat);
      fl.position.set(px + 0.35, elevFt + 2.25, pz + 0.15);
      parent.add(fl);
    }
  }
}

/** Builds a tilted 6.38 kW Bifacial Solar Panel Array (11 × 580W @ 23.5 deg South) */
function addSolarArray(parent: THREE.Group, xW: number, xE: number, yCenter: number, elevFt: number) {
  const solarGroup = new THREE.Group();
  const panelMat = new THREE.MeshStandardMaterial({
    color: 0x10284b,
    metalness: 0.68,
    roughness: 0.2,
    emissive: 0x071730,
    emissiveIntensity: 0.35,
  });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.8, roughness: 0.25 });

  // 2 rows: 6 panels north row, 5 panels south row (11 total = 6.38 kW)
  const availW = Math.max(14, xE - xW - 1.0);
  const cols = 6;
  const pw = (availW - 1.8) / cols;
  const pl = 5.4;

  for (let row = 0; row < 2; row++) {
    const nInRow = row === 0 ? 6 : 5;
    for (let c = 0; c < nInRow; c++) {
      const startX = wx(xW + 0.9) + (row === 1 ? pw * 0.5 : 0);
      const px = startX + (c + 0.5) * (pw + 0.22);
      const pz = wz(yCenter - 3.6 + row * 6.4);

      const unit = new THREE.Group();
      const frame = new THREE.Mesh(new THREE.BoxGeometry(pw, 0.18, pl), frameMat);
      const cell = new THREE.Mesh(new THREE.BoxGeometry(pw - 0.18, 0.22, pl - 0.18), panelMat);
      frame.castShadow = true;
      unit.add(frame, cell);
      // Tilt 23.5 deg facing South (+Z downward slope)
      unit.rotation.x = THREE.MathUtils.degToRad(23.5);
      unit.position.set(px, elevFt + 1.4, pz);
      solarGroup.add(unit);
    }
  }
  parent.add(solarGroup);
}

/** Builds a Rooftop Glass-Edge Swimming Pool with luminous turquoise water & structural glass wall */
function addRooftopPool(
  parent: THREE.Group,
  xLeftFt: number,
  yTopFt: number,
  wFt: number,
  lFt: number,
  roofElevFt: number,
  curvedFront: boolean
): THREE.Mesh {
  const poolGroup = new THREE.Group();
  const shellMat = new THREE.MeshStandardMaterial({ color: 0xe6e0d5, roughness: 0.72 });
  const tileMat = new THREE.MeshStandardMaterial({ color: 0x0e7490, roughness: 0.35 });
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x0891b2,
    emissiveIntensity: 0.28,
    metalness: 0.15,
    roughness: 0.1,
    transparent: true,
    opacity: 0.78,
  });
  const glassEdgeMat = new THREE.MeshStandardMaterial({
    color: 0xa5f3fc,
    metalness: 0.1,
    roughness: 0.05,
    transparent: true,
    opacity: 0.45,
  });

  const cx = wx(xLeftFt + wFt * 0.5);
  const cz = wz(yTopFt + lFt * 0.5);
  const depth = 4.0;

  // Raised infinity coping wall (3 solid sides + acrylic infinity glass on East/SE edge)
  const baseSlab = new THREE.Mesh(new THREE.BoxGeometry(wFt + 1.2, 0.8, lFt + 1.2), shellMat);
  baseSlab.position.set(cx, roofElevFt + 0.4, cz);
  baseSlab.castShadow = true;
  baseSlab.receiveShadow = true;
  poolGroup.add(baseSlab);

  const basin = new THREE.Mesh(new THREE.BoxGeometry(wFt, depth - 0.6, lFt), tileMat);
  basin.position.set(cx, roofElevFt + (depth - 0.6) * 0.5 + 0.5, cz);
  poolGroup.add(basin);

  // Outer architectural walls (West, North, South solid coping)
  const wWall = new THREE.Mesh(new THREE.BoxGeometry(0.9, depth, lFt + 1.0), shellMat);
  wWall.position.set(cx - wFt * 0.5 - 0.35, roofElevFt + depth * 0.5, cz);
  wWall.castShadow = true;
  poolGroup.add(wWall);

  const nWall = new THREE.Mesh(new THREE.BoxGeometry(wFt + 1.0, depth, 0.9), shellMat);
  nWall.position.set(cx, roofElevFt + depth * 0.5, cz - lFt * 0.5 - 0.35);
  nWall.castShadow = true;
  poolGroup.add(nWall);

  // Structural laminated acrylic infinity glass wall on South & East!
  const eGlass = new THREE.Mesh(new THREE.BoxGeometry(0.28, depth - 0.4, lFt + 0.2), glassEdgeMat);
  eGlass.position.set(cx + wFt * 0.5 + 0.12, roofElevFt + depth * 0.5 + 0.1, cz);
  poolGroup.add(eGlass);

  const sGlass = new THREE.Mesh(new THREE.BoxGeometry(wFt + 0.2, depth - 0.4, 0.28), glassEdgeMat);
  sGlass.position.set(cx, roofElevFt + depth * 0.5 + 0.1, cz + lFt * 0.5 + 0.12);
  poolGroup.add(sGlass);

  // Shimmering turquoise water surface
  const waterGeo = curvedFront
    ? new THREE.BoxGeometry(wFt - 0.1, 0.35, lFt - 0.1)
    : new THREE.BoxGeometry(wFt - 0.1, 0.35, lFt - 0.1);
  const water = new THREE.Mesh(waterGeo, waterMat);
  water.position.set(cx, roofElevFt + depth - 0.25, cz);
  poolGroup.add(water);

  // Warm timber sun-lounger deck beside pool (North side)
  const deckMat = new THREE.MeshStandardMaterial({ color: 0x9b6a42, roughness: 0.68 });
  const deck = new THREE.Mesh(new THREE.BoxGeometry(wFt + 1.4, 0.4, 4.4), deckMat);
  deck.position.set(cx, roofElevFt + 0.25, cz - lFt * 0.5 - 2.8);
  deck.receiveShadow = true;
  poolGroup.add(deck);

  parent.add(poolGroup);
  return water;
}

/** Builds operable double-glazed monsoon roof skylight windows with 18" storm hoods */
function addOperableSkylight(
  parent: THREE.Group,
  xFt: number,
  yFt: number,
  wFt: number,
  lFt: number,
  elevFt: number,
  elliptical: boolean
) {
  const g = new THREE.Group();
  const curbMat = new THREE.MeshStandardMaterial({ color: 0xeae4d9, roughness: 0.8 });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x222933, metalness: 0.6, roughness: 0.35 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x93c5fd,
    metalness: 0.25,
    roughness: 0.1,
    transparent: true,
    opacity: 0.55,
  });

  const cx = wx(xFt);
  const cz = wz(yFt);

  if (elliptical) {
    const curb = new THREE.Mesh(new THREE.CylinderGeometry(wFt * 0.48, wFt * 0.52, 1.3, 28), curbMat);
    curb.scale.set(1.0, 1.0, lFt / Math.max(1, wFt));
    curb.position.set(cx, elevFt + 0.65, cz);
    curb.castShadow = true;
    g.add(curb);

    const glass = new THREE.Mesh(new THREE.CylinderGeometry(wFt * 0.55, wFt * 0.55, 0.25, 28), glassMat);
    glass.scale.set(1.0, 1.0, lFt / Math.max(1, wFt));
    glass.position.set(cx, elevFt + 1.75, cz);
    g.add(glass);

    // Floating rain hood rim (leaves 0.45 ft mosquito-screened air exhaust slot!)
    const hood = new THREE.Mesh(new THREE.CylinderGeometry(wFt * 0.64, wFt * 0.68, 0.22, 28), frameMat);
    hood.scale.set(1.0, 1.0, lFt / Math.max(1, wFt));
    hood.position.set(cx, elevFt + 2.15, cz);
    hood.castShadow = true;
    g.add(hood);
  } else {
    const curb = new THREE.Mesh(new THREE.BoxGeometry(wFt, 1.4, lFt), curbMat);
    curb.position.set(cx, elevFt + 0.7, cz);
    curb.castShadow = true;
    g.add(curb);

    // Angled operable louvered skylight cap with 18" overhanging storm hood
    const glass = new THREE.Mesh(new THREE.BoxGeometry(wFt + 0.4, 0.2, lFt + 0.4), glassMat);
    glass.position.set(cx, elevFt + 1.9, cz);
    glass.rotation.x = -0.14;
    g.add(glass);

    const hood = new THREE.Mesh(new THREE.BoxGeometry(wFt + 2.2, 0.18, lFt + 2.2), frameMat);
    hood.position.set(cx, elevFt + 2.3, cz);
    hood.rotation.x = -0.14;
    hood.castShadow = true;
    g.add(hood);
  }

  parent.add(g);
}

/** Builds the complete synchronized 3D architectural + structural + site + wind model */
export function buildArchitectureModel(state: DesignState, morphologyId: MorphologyId): BuiltModelHandles {
  const root = new THREE.Group();
  const gf = new THREE.Group();
  const f1 = new THREE.Group();
  const f2 = new THREE.Group();
  const roof = new THREE.Group();
  const structuralGroup = new THREE.Group();
  const windGroup = new THREE.Group();
  const enclosureMaterials: THREE.MeshStandardMaterial[] = [];

  const env = state.geometry.envelope;
  const xW = env.x_west_ft;
  const xE = env.x_east_ft;
  const yA = env.y_north_grid_a_ft;
  const yB = env.y_grid_b_ft;
  const yC = env.y_grid_c_ft;
  const yD = env.y_grid_d_ft;
  const yE = env.y_south_grid_e_ft;

  // Shared high-craft architectural materials
  const matPlaster = new THREE.MeshStandardMaterial({
    color: 0xf7f4ee,
    roughness: 0.72,
    metalness: 0.03,
    side: THREE.DoubleSide,
  });
  const matInteriorWarm = new THREE.MeshStandardMaterial({
    color: 0xffe8c2,
    emissive: 0xf5b963,
    emissiveIntensity: 0.34,
    roughness: 0.85,
    side: THREE.DoubleSide,
  });
  const matConcreteWarm = new THREE.MeshStandardMaterial({
    color: 0xdfd8cb,
    roughness: 0.8,
    metalness: 0.04,
    side: THREE.DoubleSide,
  });
  const matStone = new THREE.MeshStandardMaterial({
    color: 0x8a8378,
    roughness: 0.88,
    metalness: 0.04,
  });
  const matTeak = new THREE.MeshStandardMaterial({
    color: 0xb07442,
    roughness: 0.58,
    metalness: 0.05,
    side: THREE.DoubleSide,
  });
  const matTerracotta = new THREE.MeshStandardMaterial({
    color: 0xc96543,
    roughness: 0.76,
    metalness: 0.04,
  });
  const matCharcoal = new THREE.MeshStandardMaterial({
    color: 0x242b35,
    roughness: 0.38,
    metalness: 0.62,
  });
  const matGlass = new THREE.MeshStandardMaterial({
    color: 0x4f9cc2,
    roughness: 0.08,
    metalness: 0.32,
    transparent: true,
    opacity: 0.44,
    side: THREE.DoubleSide,
  });
  const matBalustrade = new THREE.MeshStandardMaterial({
    color: 0xdbeafe,
    roughness: 0.06,
    metalness: 0.25,
    transparent: true,
    opacity: 0.32,
    side: THREE.DoubleSide,
  });

  enclosureMaterials.push(matPlaster, matInteriorWarm, matConcreteWarm, matStone, matTeak, matTerracotta);

  // =========================================================================
  // 1. SITE CONTEXT, 8'-0" NORTH LANE, PLOT TRAPEZOID, COMPASS & NEIGHBORS
  // =========================================================================
  const siteGroup = new THREE.Group();

  // Architectural landscaped surround
  const earth = new THREE.Mesh(
    new THREE.PlaneGeometry(210, 210),
    new THREE.MeshStandardMaterial({ color: 0x2c3c36, roughness: 0.96 })
  );
  earth.rotation.x = -Math.PI / 2;
  earth.position.y = -0.35;
  earth.receiveShadow = true;
  siteGroup.add(earth);

  // Exact Trapezoidal Plot Surface (24'-4" N x 52'-0" W / 55'-8" E)
  const plotShape = new THREE.Shape();
  plotShape.moveTo(wx(0), wz(0));
  plotShape.lineTo(wx(24.333), wz(0));
  plotShape.lineTo(wx(24.333), wz(55.667));
  plotShape.lineTo(wx(0), wz(52.0));
  plotShape.closePath();
  const plotPad = extrudeHorizontal(
    plotShape,
    -0.25,
    0.35,
    new THREE.MeshStandardMaterial({ color: 0x4a5552, roughness: 0.9 })
  );
  siteGroup.add(plotPad);

  // Crisp glowing gold property boundary outline
  const plotPts = [
    new THREE.Vector3(wx(0), 0.16, wz(0)),
    new THREE.Vector3(wx(24.333), 0.16, wz(0)),
    new THREE.Vector3(wx(24.333), 0.16, wz(55.667)),
    new THREE.Vector3(wx(0), 0.16, wz(52.0)),
    new THREE.Vector3(wx(0), 0.16, wz(0)),
  ];
  const plotOutline = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(plotPts),
    new THREE.LineBasicMaterial({ color: 0xf59e0b })
  );
  siteGroup.add(plotOutline);

  // 8'-0" North Access Lane
  const road = new THREE.Mesh(
    new THREE.BoxGeometry(105, 0.25, 8.0),
    new THREE.MeshStandardMaterial({ color: 0x2a3038, roughness: 0.9 })
  );
  road.position.set(0, -0.15, wz(-4.0));
  road.receiveShadow = true;
  siteGroup.add(road);

  // Road dashed center stripe
  for (let rx = -46; rx <= 46; rx += 6) {
    const dash = new THREE.Mesh(
      new THREE.PlaneGeometry(3.0, 0.22),
      new THREE.MeshBasicMaterial({ color: 0x94a3b8 })
    );
    dash.rotation.x = -Math.PI / 2;
    dash.position.set(rx, 0.02, wz(-4.0));
    siteGroup.add(dash);
  }

  // Subtle Ghost Neighbor Massing (East & South low-rise context; West is OPEN LAND per survey!)
  const ghostMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    transparent: true,
    opacity: 0.24,
    roughness: 0.9,
  });
  const eastNeighbor = new THREE.Mesh(new THREE.BoxGeometry(20, 22, 42), ghostMat);
  eastNeighbor.position.set(wx(38), 11, wz(28));
  siteGroup.add(eastNeighbor);

  const southNeighbor = new THREE.Mesh(new THREE.BoxGeometry(26, 18, 22), ghostMat);
  southNeighbor.position.set(wx(12), 9, wz(71));
  siteGroup.add(southNeighbor);

  // Clear orientation & site labels on ground
  const lblRoad = createGroundLabelPlane("8'-0\" NORTH ACCESS LANE", 'FRONT ENTRY · 24\'-4" FRONTAGE', 19, 5.2);
  lblRoad.position.set(0, 0.05, wz(-11.2));
  siteGroup.add(lblRoad);

  const lblWest = createGroundLabelPlane('OPEN WEST LAND', 'DIRECT AFTERNOON WNW SUN (295°)', 18, 4.8);
  lblWest.position.set(wx(-13), 0.05, wz(25));
  lblWest.rotation.z = Math.PI / 2;
  siteGroup.add(lblWest);

  const lblWind = createGroundLabelPlane('S / SE SUMMER BREEZE', '3.4 m/s PREVAILING MONSOON WIND (162°)', 21, 5.2);
  lblWind.position.set(wx(26), 0.05, wz(60));
  siteGroup.add(lblWind);

  // Perimeter tropical context trees placed cleanly away from the hero front sightlines
  const treeCoords = [
    [-12, 16], [-14, 38], [-9, 52], [35, 22], [33, 52],
  ];
  for (const [tx, ty] of treeCoords) {
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.65, 9.5, 8),
      new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.92 })
    );
    trunk.position.set(wx(tx), 4.75, wz(ty));
    trunk.castShadow = true;
    const crown = new THREE.Mesh(
      new THREE.IcosahedronGeometry(4.2, 1),
      new THREE.MeshStandardMaterial({ color: 0x265c42, roughness: 0.88 })
    );
    crown.position.set(wx(tx), 11.0, wz(ty));
    crown.castShadow = true;
    siteGroup.add(trunk, crown);
  }

  root.add(siteGroup);

  // =========================================================================
  // 2. FRONT SECURITY GATES (18'-6" TELESCOPIC SLIDING + 3'-6" WICKET GATE)
  // =========================================================================
  const gateY = 0.45;
  // Boundary piers (West Pier, Mid Wicket Pier, East Pier)
  for (const px of [0.7, 19.8, 23.7]) {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(1.3, 7.6, 1.3), matConcreteWarm);
    pier.position.set(wx(px), 3.8, wz(gateY));
    pier.castShadow = true;
    pier.receiveShadow = true;
    gf.add(pier);
  }
  // Low side boundary compound walls (5'-6" high)
  const wBoundary = new THREE.Mesh(new THREE.BoxGeometry(0.55, 5.5, 51.4), matConcreteWarm);
  wBoundary.position.set(wx(0.28), 2.75, wz(26.2));
  gf.add(wBoundary);
  const eBoundary = new THREE.Mesh(new THREE.BoxGeometry(0.55, 5.5, 54.8), matConcreteWarm);
  eBoundary.position.set(wx(24.05), 2.75, wz(27.9));
  gf.add(eBoundary);

  // 3'-6" East Pedestrian Wicket Gate (Keypad/Biometric Entry)
  const wicket = new THREE.Group();
  const wFrame = new THREE.Mesh(new THREE.BoxGeometry(3.1, 6.8, 0.25), matCharcoal);
  wFrame.position.set(wx(21.75), 3.5, wz(gateY));
  wicket.add(wFrame);
  for (let s = 0; s < 8; s++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.45, 0.3), matTeak);
    slat.position.set(wx(21.75), 0.9 + s * 0.78, wz(gateY));
    wicket.add(slat);
  }
  // Warm entry intercom sconce
  const sconce = new THREE.Mesh(
    new THREE.BoxGeometry(0.35, 0.9, 0.25),
    new THREE.MeshStandardMaterial({ color: 0xffd166, emissive: 0xf59e0b, emissiveIntensity: 0.9 })
  );
  sconce.position.set(wx(19.8), 4.9, wz(gateY - 0.72));
  gf.add(wicket, sconce);

  // 18'-6" Telescopic Sliding Vehicle Gate (animated slide behind West pier!)
  const slidingGateMesh = new THREE.Group();
  const gateClosedX = wx(10.25);
  const gateOpenX = wx(-5.8);
  const gFrameTop = new THREE.Mesh(new THREE.BoxGeometry(17.8, 0.45, 0.32), matCharcoal);
  gFrameTop.position.set(0, 6.75, 0);
  const gFrameBot = new THREE.Mesh(new THREE.BoxGeometry(17.8, 0.45, 0.32), matCharcoal);
  gFrameBot.position.set(0, 0.45, 0);
  const gPostL = new THREE.Mesh(new THREE.BoxGeometry(0.4, 6.7, 0.32), matCharcoal);
  gPostL.position.set(-8.7, 3.6, 0);
  const gPostR = new THREE.Mesh(new THREE.BoxGeometry(0.4, 6.7, 0.32), matCharcoal);
  gPostR.position.set(8.7, 3.6, 0);
  const gPostMid = new THREE.Mesh(new THREE.BoxGeometry(0.3, 6.7, 0.32), matCharcoal);
  gPostMid.position.set(0, 3.6, 0);
  slidingGateMesh.add(gFrameTop, gFrameBot, gPostL, gPostR, gPostMid);
  for (let s = 0; s < 8; s++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(17.1, 0.46, 0.2), matTeak);
    slat.position.set(0, 1.05 + s * 0.74, 0);
    slat.castShadow = true;
    slidingGateMesh.add(slat);
  }
  slidingGateMesh.position.set(gateOpenX, 0, wz(gateY + 0.35));
  gf.add(slidingGateMesh);

  // =========================================================================
  // 3. GROUND FLOOR SHARED BASE: DRIVE-IN GALLERY, 2 CARS & DRY ZEN COURT
  // =========================================================================
  const apronMat = new THREE.MeshStandardMaterial({ color: 0x4b525c, roughness: 0.85 });
  const gfFloor = new THREE.Mesh(new THREE.BoxGeometry(xE - xW + 0.8, 0.4, yE - 0.5), apronMat);
  gfFloor.position.set(wx((xW + xE) * 0.5), 0.2, wz((yE + 0.5) * 0.5));
  gfFloor.receiveShadow = true;
  gf.add(gfFloor);

  // Two Exact Vehicles parked in Drive-In Gallery (Corolla Cross + Family Sedan)
  const pLayout = state.physics.vehicles.parking_layout;
  const suv = buildVehicleMesh(pLayout.corolla_cross.w, pLayout.corolla_cross.l, true, 0xe2e8f0);
  suv.position.set(
    wx(pLayout.corolla_cross.x + pLayout.corolla_cross.w * 0.5),
    0.4,
    wz(pLayout.corolla_cross.y + pLayout.corolla_cross.l * 0.5)
  );
  gf.add(suv);

  const sedan = buildVehicleMesh(pLayout.family_sedan.w, pLayout.family_sedan.l, false, 0x3b6384);
  sedan.position.set(
    wx(pLayout.family_sedan.x + pLayout.family_sedan.w * 0.5),
    0.4,
    wz(pLayout.family_sedan.y + pLayout.family_sedan.l * 0.5)
  );
  gf.add(sedan);

  // Dry Zen Pebble Sculpture Court (100% Mosquito-Free, Bone-Dry Pebbles + 4 Ceramic Pots)
  const zenX = (env.x_spine_ft + xE) * 0.5;
  const zenY = (yC + yD) * 0.5;
  const pebbleBed = new THREE.Mesh(
    new THREE.BoxGeometry((xE - env.x_spine_ft) * 0.82, 0.3, (yD - yC) * 0.65),
    new THREE.MeshStandardMaterial({ color: 0xcbd5c0, roughness: 0.95 })
  );
  pebbleBed.position.set(wx(zenX), 0.45, wz(zenY));
  gf.add(pebbleBed);
  for (let p = 0; p < 4; p++) {
    const px = zenX + (p % 2 === 0 ? -1.8 : 1.8);
    const py = zenY + (p < 2 ? -1.5 : 1.5);
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.65, 0.45, 1.3, 14),
      new THREE.MeshStandardMaterial({ color: 0xc26243, roughness: 0.72 })
    );
    pot.position.set(wx(px), 1.2, wz(py));
    const plant = new THREE.Mesh(
      new THREE.ConeGeometry(0.9, 2.8, 7),
      new THREE.MeshStandardMaterial({ color: 0x2d6a4f, roughness: 0.75 })
    );
    plant.position.set(wx(px), 2.9, wz(py));
    gf.add(pot, plant);
  }

  // Ground Rear Enclosed Living / Bedroom 1 Core (behind Grid C)
  const gfRearCore = new THREE.Mesh(
    new THREE.BoxGeometry(env.width_ft - 0.6, 10.0, yE - yC),
    matStone
  );
  gfRearCore.position.set(wx((xW + xE) * 0.5), 5.3, wz((yC + yE) * 0.5));
  gfRearCore.castShadow = true;
  gfRearCore.receiveShadow = true;
  gf.add(gfRearCore);

  // Warm Teak Gallery Ceiling Soffit above the 2 cars
  const soffit = new THREE.Mesh(
    new THREE.BoxGeometry(env.width_ft, 0.35, yC - yA + 1.5),
    matTeak
  );
  soffit.position.set(wx((xW + xE) * 0.5), 10.15, wz((yA + yC) * 0.5 - 0.5));
  gf.add(soffit);

  // =========================================================================
  // 4. THREE RADICALLY DIFFERENT, NON-BOXY 3D ARCHITECTURAL MORPHOLOGIES
  // =========================================================================
  let poolWaterMesh: THREE.Mesh | null = null;
  const poolSpec = state.geometry.pool_ft;

  if (morphologyId === 'fluid_ribbons') {
    // -----------------------------------------------------------------------
    // OPTION A: FLUID SOLAR TERRACES (Organic Sweeping Sinusoidal Ribbons!)
    // -----------------------------------------------------------------------
    const f1SlabShape = makeFluidRibbonShape(xW, xE, yA, yE, 4.6, 3.8, 1.8, 3.6, 0.25);
    const f2SlabShape = makeFluidRibbonShape(xW, xE, yA, yE, 3.8, 4.2, 2.2, 3.2, 2.35);
    const rfSlabShape = makeFluidRibbonShape(xW, xE, yA, yE, 4.4, 3.4, 2.0, 3.6, 4.1);

    // 1F Fluid Ribbon Slab + Curved Teak Under-Soffit + Warm Recessed Pavilion + True Hollow Curved Glass Railing
    f1.add(extrudeHorizontal(f1SlabShape, 10.35, 1.15, matPlaster, true));
    f1.add(extrudeHorizontal(makeFluidRibbonShape(xW + 0.3, xE - 0.3, yA + 0.3, yE - 0.3, 4.2, 3.3, 1.4, 3.1, 0.25), 10.12, 0.24, matTeak));
    const f1Core = makeFluidRibbonShape(xW + 1.1, xE - 1.5, yA + 1.8, yE - 1.5, 0.6, 0.5, 0.2, 0.3, 0.25);
    f1.add(extrudeHorizontal(f1Core, 11.5, 9.2, matGlass));
    const f1InnerWall = makeFluidRibbonShape(xW + 1.8, xE - 2.6, yA + 3.2, yE - 2.6, 0.3, 0.2, 0.1, 0.2, 0.25);
    f1.add(extrudeHorizontal(f1InnerWall, 11.5, 9.0, matInteriorWarm));
    addPerimeterGlassRailing(f1, f1SlabShape, 11.5, 3.1, matBalustrade, matCharcoal);
    addPlanterFoliage(f1, (xW + xE) * 0.55, yA - 2.4, 11.5, env.width_ft * 0.52, false, true);
    addPlanterFoliage(f1, xE + 1.6, (yB + yD) * 0.48, 11.5, 12.0, true, false);
    addPlanterFoliage(f1, (xW + xE) * 0.55, yE + 1.8, 11.5, env.width_ft * 0.55, false, true);

    // 2F Phase-Shifted Fluid Ribbon Slab (sweeps opposite direction for dramatic S-curve facade!)
    f2.add(extrudeHorizontal(f2SlabShape, 20.85, 1.2, matPlaster, true));
    f2.add(extrudeHorizontal(makeFluidRibbonShape(xW + 0.3, xE - 0.3, yA + 0.3, yE - 0.3, 3.3, 3.7, 1.8, 2.7, 2.35), 20.62, 0.24, matTeak));
    const f2Core = makeFluidRibbonShape(xW + 1.1, xE - 1.6, yA + 1.9, yE - 1.5, 0.5, 0.5, 0.2, 0.3, 2.35);
    f2.add(extrudeHorizontal(f2Core, 22.05, 9.2, matGlass));
    const f2Inner = makeFluidRibbonShape(xW + 1.8, xE - 2.6, yA + 3.1, yE - 2.5, 0.3, 0.2, 0.1, 0.2, 2.35);
    f2.add(extrudeHorizontal(f2Inner, 22.05, 9.0, matInteriorWarm));
    addPerimeterGlassRailing(f2, f2SlabShape, 22.05, 3.1, matBalustrade, matCharcoal);
    addPlanterFoliage(f2, (xW + xE) * 0.44, yA - 2.0, 22.05, env.width_ft * 0.5, false, true);
    addPlanterFoliage(f2, xE + 2.0, (yB + yD) * 0.54, 22.05, 13.0, true, true);
    addPlanterFoliage(f2, (xW + xE) * 0.55, yE + 1.6, 22.05, env.width_ft * 0.5, false, false);

    // Undulating Sculptural Terracotta Wave-Fin Veil along the West Solar Wall (blocks 295 deg sunset!)
    const finCount = 26;
    for (let i = 0; i < finCount; i++) {
      const t = i / (finCount - 1);
      const fy = yA + 1.0 + t * (yE - yA - 2.0);
      const waveDepth = 1.25 + 1.2 * Math.sin(t * Math.PI * 3.0);
      const fin = new THREE.Mesh(new THREE.BoxGeometry(waveDepth, 21.6, 0.34), matTerracotta);
      fin.position.set(wx(xW - waveDepth * 0.45), 21.4, wz(fy));
      fin.rotation.y = 0.28 * Math.cos(t * Math.PI * 2.5);
      fin.castShadow = true;
      fin.receiveShadow = true;
      f2.add(fin);
    }

    // Roof Level: Sweeping Curved Deck + Bed 6 Curved Sky Pavilion + Elliptical Skylight + Infinity Pool + Curved Solar-Wing!
    roof.add(extrudeHorizontal(rfSlabShape, 31.35, 1.25, matPlaster, true));
    roof.add(extrudeHorizontal(makeFluidRibbonShape(xW + 0.3, xE - 0.3, yA + 0.3, yE - 0.3, 3.9, 3.0, 1.6, 3.1, 4.1), 31.12, 0.24, matTeak));
    addPerimeterGlassRailing(roof, rfSlabShape, 32.6, 3.0, matBalustrade, matCharcoal);

    const bed6Shape = makeFluidRibbonShape(xW + 0.8, xE - 1.3, yA + 2.5, yC - 0.5, 1.0, 0.8, 0.3, 0.5, 0.8);
    roof.add(extrudeHorizontal(bed6Shape, 32.6, 7.6, matPlaster));
    // Glowing Clerestory Roof Ribbon Window band right beneath the floating canopy!
    roof.add(extrudeHorizontal(bed6Shape, 40.2, 1.7, matGlass));

    // Curved Aerodynamic Floating Bifacial Solar-Wing Canopy hovering above Bed 6 & Atrium
    const canopyShape = makeFluidRibbonShape(xW - 1.2, xE + 1.6, yA - 1.2, yD + 1.2, 2.6, 2.2, 1.4, 1.8, 2.4);
    const canopyMesh = extrudeHorizontal(canopyShape, 42.1, 0.65, matPlaster, true);
    canopyMesh.rotation.x = Math.PI / 2 + THREE.MathUtils.degToRad(8.0);
    canopyMesh.position.y = 43.2;
    roof.add(canopyMesh);

    for (const [sx, sy] of [[xW + 1.5, yA + 3], [xE - 1.5, yA + 3], [xW + 1.5, yD - 1], [xE - 1.5, yD - 1]]) {
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 11.2, 10), matCharcoal);
      strut.position.set(wx(sx), 37.8, wz(sy));
      strut.castShadow = true;
      roof.add(strut);
    }

    addSolarArray(roof, xW, xE, (yA + yC) * 0.5 + 1.0, 42.7);
    addOperableSkylight(roof, (env.x_spine_ft + xE) * 0.5, (yC + yD) * 0.5, 6.2, 7.2, 32.6, true);
    poolWaterMesh = addRooftopPool(roof, xE - poolSpec.w - 0.5, yD + 0.8, poolSpec.w, poolSpec.l, 32.6, true);
    addPlanterFoliage(roof, (xW + xE) * 0.5, yA - 2.0, 32.6, env.width_ft * 0.62, false, true);
  } else if (morphologyId === 'cascading_terraces') {
    // -----------------------------------------------------------------------
    // OPTION B: CASCADING WIND-SCOOP (Shifted Stepped Terraces & Sky-Gardens!)
    // -----------------------------------------------------------------------
    const pcShape = makeChamferedRectShape(xW - 1.0, xE + 1.2, yA - 3.6, yB + 1.0, 4.2, 1.0, 0.8, 0.8);
    gf.add(extrudeHorizontal(pcShape, 9.7, 0.85, matConcreteWarm, true));

    // 1F: Projects boldly NORTH & EAST with crisp 30-degree diagonal sculptural terraces!
    const f1Plate = makeChamferedRectShape(xW - 0.8, xE + 2.6, yA - 3.4, yE + 2.8, 1.2, 4.4, 3.8, 1.5, 2.2);
    f1.add(extrudeHorizontal(f1Plate, 10.35, 1.1, matPlaster, true));
    const f1Mass = makeChamferedRectShape(xW + 0.6, xE + 0.2, yA - 0.2, yE - 0.4, 1.2, 3.0, 2.4, 1.0, 1.4);
    f1.add(extrudeHorizontal(f1Mass, 11.45, 9.3, matPlaster));
    const f1Glass = makeChamferedRectShape(xW + 0.3, xE + 0.6, yA - 0.6, yE + 0.1, 1.2, 3.2, 2.6, 1.2, 1.4);
    f1.add(extrudeHorizontal(f1Glass, 12.2, 7.8, matGlass));
    addPerimeterGlassRailing(f1, f1Plate, 11.45, 3.1, matBalustrade, matCharcoal);
    f1.add(extrudeHorizontal(makeChamferedRectShape(xW - 1.2, xE + 2.8, yA - 3.6, yE + 3.2, 1.4, 4.5, 3.8, 1.6, 2.2), 20.1, 0.55, matTeak));
    addPlanterFoliage(f1, (xW + xE) * 0.5, yA - 2.3, 11.45, env.width_ft * 0.65, false, true);
    addPlanterFoliage(f1, xE + 1.5, (yB + yE) * 0.5, 11.45, 18.0, true, true);

    // 2F: STEPS DRAMATICALLY BACK on East/SE & West to carve a Double-Height Hanging Sky-Garden!
    const f2Terrace = makeChamferedRectShape(xW + 0.6, xE + 1.2, yA - 2.4, yE + 2.2, 3.8, 1.4, 4.4, 2.4, 1.8);
    f2.add(extrudeHorizontal(f2Terrace, 20.85, 1.15, matPlaster, true));
    const f2MassNorth = makeChamferedRectShape(xW + 1.2, xE + 0.5, yA - 0.5, yC + 2.0, 3.2, 1.2, 1.2, 1.2);
    f2.add(extrudeHorizontal(f2MassNorth, 22.0, 9.2, matPlaster));
    const f2MassSouth = makeChamferedRectShape(xW + 0.8, xE - 3.6, yC + 2.0, yE - 0.4, 0.6, 2.8, 2.2, 1.0, 1.0);
    f2.add(extrudeHorizontal(f2MassSouth, 22.0, 9.2, matPlaster));
    for (let b = 0; b < 7; b++) {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.45, 0.42), matTeak);
      beam.position.set(wx(xE - 1.0), 30.8, wz(yC + 3.0 + b * 2.6));
      beam.castShadow = true;
      f2.add(beam);
    }
    addPerimeterGlassRailing(f2, f2Terrace, 22.0, 3.1, matBalustrade, matCharcoal);
    addPlanterFoliage(f2, xE - 0.6, (yC + yE) * 0.52, 22.0, 14.5, true, true);
    addPlanterFoliage(f2, (xW + xE) * 0.5, yA - 1.6, 22.0, env.width_ft * 0.6, false, true);

    for (let i = 0; i < 16; i++) {
      const fy = yA + 2.0 + (i / 15) * (yE - yA - 4.0);
      const blade = new THREE.Mesh(new THREE.BoxGeometry(1.9, 20.4, 0.35), matTerracotta);
      blade.position.set(wx(xW - 0.6), 21.0, wz(fy));
      blade.rotation.y = THREE.MathUtils.degToRad(34);
      blade.castShadow = true;
      f2.add(blade);
    }

    // Roof Level: Stepped Deck + Bed 6 + Iconic Upward-Tilted Butterfly Wind-Scoop Canopy + Pool!
    const rfPlate = makeChamferedRectShape(xW - 0.2, xE + 0.8, yA - 1.0, yE + 1.8, 2.6, 2.6, 3.2, 1.4, 1.6);
    roof.add(extrudeHorizontal(rfPlate, 31.35, 1.2, matPlaster, true));
    addPerimeterGlassRailing(roof, rfPlate, 32.55, 3.0, matBalustrade, matCharcoal);

    const bed6 = makeChamferedRectShape(xW + 0.6, xE - 0.8, yA + 2.0, yC - 0.2, 2.0, 2.0, 0.8, 0.8);
    roof.add(extrudeHorizontal(bed6, 32.55, 7.5, matPlaster));
    roof.add(extrudeHorizontal(bed6, 40.05, 1.9, matGlass));

    const scoopSouthWing = new THREE.Mesh(new THREE.BoxGeometry(env.width_ft + 4.0, 0.55, 19.5), matPlaster);
    scoopSouthWing.position.set(wx((xW + xE) * 0.5 + 0.4), 43.2, wz(yA + 10.5));
    scoopSouthWing.rotation.x = THREE.MathUtils.degToRad(15);
    scoopSouthWing.castShadow = true;
    roof.add(scoopSouthWing);

    const scoopWindWing = new THREE.Mesh(new THREE.BoxGeometry(env.width_ft + 3.4, 0.5, 13.5), matTeak);
    scoopWindWing.position.set(wx((xW + xE) * 0.5 + 0.4), 42.6, wz(yC + 8.5));
    scoopWindWing.rotation.x = THREE.MathUtils.degToRad(-18);
    scoopWindWing.castShadow = true;
    roof.add(scoopWindWing);

    for (const [sx, sy, sh] of [
      [xW + 1.0, yA + 2.5, 12.2],
      [xE - 1.0, yA + 2.5, 12.2],
      [xW + 1.0, yC + 1.5, 9.8],
      [xE - 1.0, yC + 1.5, 9.8],
      [xW + 1.0, yD + 1.0, 12.6],
      [xE - 1.0, yD + 1.0, 12.6],
    ]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.55, sh, 0.55), matCharcoal);
      col.position.set(wx(sx), 32.55 + sh * 0.5, wz(sy));
      col.castShadow = true;
      roof.add(col);
    }

    addSolarArray(roof, xW - 0.5, xE + 0.5, yA + 9.5, 43.3);
    addOperableSkylight(roof, (env.x_spine_ft + xE) * 0.5, (yC + yD) * 0.5, 5.8, 6.8, 32.55, false);
    poolWaterMesh = addRooftopPool(roof, xE - poolSpec.w - 0.4, yD + 0.8, poolSpec.w, poolSpec.l, 32.55, false);
    addPlanterFoliage(roof, (xW + xE) * 0.5, yA - 0.2, 32.55, env.width_ft * 0.65, false, true);
  } else {
    // -----------------------------------------------------------------------
    // OPTION C: SPLIT CANYON PAVILIONS (Twin Blocks + Floating Sky-Bridges!)
    // -----------------------------------------------------------------------
    const northSlab = makeChamferedRectShape(xW - 0.6, xE + 1.8, yA - 3.0, yC + 0.4, 2.8, 2.8, 1.4, 1.4);
    const southSlab = makeChamferedRectShape(xW - 0.4, xE + 1.8, yD - 0.4, yE + 2.8, 1.4, 1.4, 3.6, 1.8, 2.2);

    const northCore = makeChamferedRectShape(xW + 0.4, xE - 0.3, yA - 0.2, yC - 0.3, 2.2, 2.2, 0.8, 0.8);
    const southCore = makeChamferedRectShape(xW + 0.4, xE - 0.3, yD + 0.3, yE - 0.2, 0.8, 0.8, 2.4, 1.0, 1.2);

    // 1F: Twin Pavilions + Diagonal Floating Glazed & Teak Sky-Bridge across the Open Canyon!
    f1.add(extrudeHorizontal(northSlab, 10.35, 1.05, matPlaster, true));
    f1.add(extrudeHorizontal(southSlab, 10.35, 1.05, matPlaster, true));
    f1.add(extrudeHorizontal(northCore, 11.4, 9.2, matPlaster));
    f1.add(extrudeHorizontal(southCore, 11.4, 9.2, matPlaster));
    const nCanyonGlass = new THREE.Mesh(new THREE.BoxGeometry(env.width_ft - 1.4, 8.4, 0.35), matGlass);
    nCanyonGlass.position.set(wx((xW + xE) * 0.5), 15.8, wz(yC - 0.2));
    const sCanyonGlass = new THREE.Mesh(new THREE.BoxGeometry(env.width_ft - 1.4, 8.4, 0.35), matGlass);
    sCanyonGlass.position.set(wx((xW + xE) * 0.5), 15.8, wz(yD + 0.2));
    f1.add(nCanyonGlass, sCanyonGlass);

    const bridgeLen = yD - yC + 1.2;
    const bridge1Deck = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.75, bridgeLen), matTeak);
    bridge1Deck.position.set(wx(xW + 3.8), 10.85, wz((yC + yD) * 0.5));
    bridge1Deck.rotation.y = 0.14;
    bridge1Deck.castShadow = true;
    const bridge1RailL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.2, bridgeLen), matBalustrade);
    bridge1RailL.position.set(wx(xW + 1.3), 12.8, wz((yC + yD) * 0.5));
    bridge1RailL.rotation.y = 0.14;
    const bridge1RailR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.2, bridgeLen), matBalustrade);
    bridge1RailR.position.set(wx(xW + 6.3), 12.8, wz((yC + yD) * 0.5));
    bridge1RailR.rotation.y = 0.14;
    f1.add(bridge1Deck, bridge1RailL, bridge1RailR);

    addPerimeterGlassRailing(f1, northSlab, 11.4, 3.0, matBalustrade, matCharcoal);
    addPerimeterGlassRailing(f1, southSlab, 11.4, 3.0, matBalustrade, matCharcoal);
    addPlanterFoliage(f1, (xW + xE) * 0.5, yA - 2.0, 11.4, env.width_ft * 0.62, false, true);
    addPlanterFoliage(f1, (xW + xE) * 0.55, yE + 1.6, 11.4, env.width_ft * 0.62, false, true);

    // 2F: Twin Pavilions + Opposite-Diagonally Shifted Floating Sky-Bridge #2!
    f2.add(extrudeHorizontal(northSlab, 20.85, 1.05, matPlaster, true));
    f2.add(extrudeHorizontal(southSlab, 20.85, 1.05, matPlaster, true));
    f2.add(extrudeHorizontal(northCore, 21.9, 9.2, matPlaster));
    f2.add(extrudeHorizontal(southCore, 21.9, 9.2, matPlaster));
    const nCanyonGlass2 = nCanyonGlass.clone();
    nCanyonGlass2.position.y = 26.3;
    const sCanyonGlass2 = sCanyonGlass.clone();
    sCanyonGlass2.position.y = 26.3;
    f2.add(nCanyonGlass2, sCanyonGlass2);

    const bridge2Deck = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.75, bridgeLen), matTeak);
    bridge2Deck.position.set(wx(xW + 5.2), 21.35, wz((yC + yD) * 0.5));
    bridge2Deck.rotation.y = -0.14;
    bridge2Deck.castShadow = true;
    const bridge2RailL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.2, bridgeLen), matBalustrade);
    bridge2RailL.position.set(wx(xW + 2.7), 23.3, wz((yC + yD) * 0.5));
    bridge2RailL.rotation.y = -0.14;
    const bridge2RailR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.2, bridgeLen), matBalustrade);
    bridge2RailR.position.set(wx(xW + 7.7), 23.3, wz((yC + yD) * 0.5));
    bridge2RailR.rotation.y = -0.14;
    f2.add(bridge2Deck, bridge2RailL, bridge2RailR);

    addPerimeterGlassRailing(f2, northSlab, 21.9, 3.0, matBalustrade, matCharcoal);
    addPerimeterGlassRailing(f2, southSlab, 21.9, 3.0, matBalustrade, matCharcoal);
    addPlanterFoliage(f2, xE + 0.9, (yA + yC) * 0.5, 21.9, 10.0, true, true);
    addPlanterFoliage(f2, xE + 0.9, (yD + yE) * 0.5, 21.9, 10.0, true, false);
    addPlanterFoliage(f2, (xW + xE) * 0.5, yA - 2.0, 21.9, env.width_ft * 0.6, false, true);

    for (const [ya, yb] of [[yA + 1.0, yC - 1.0], [yD + 1.0, yE - 1.0]]) {
      for (let i = 0; i < 8; i++) {
        const fy = ya + (i / 7) * (yb - ya);
        const fin = new THREE.Mesh(new THREE.BoxGeometry(1.4, 20.5, 0.35), matTerracotta);
        fin.position.set(wx(xW - 0.5), 21.0, wz(fy));
        fin.rotation.y = 0.32;
        fin.castShadow = true;
        f2.add(fin);
      }
    }

    // Roof Level: Bed 6 on North Pavilion + Rooftop Pool on South Pavilion + Elevated Twin-Wing Canyon Sail!
    roof.add(extrudeHorizontal(northSlab, 31.35, 1.15, matPlaster, true));
    roof.add(extrudeHorizontal(southSlab, 31.35, 1.15, matPlaster, true));
    addPerimeterGlassRailing(roof, northSlab, 32.5, 3.0, matBalustrade, matCharcoal);
    addPerimeterGlassRailing(roof, southSlab, 32.5, 3.0, matBalustrade, matCharcoal);

    const bed6 = makeChamferedRectShape(xW + 0.6, xE - 0.6, yA + 1.5, yC - 0.8, 1.8, 1.8, 0.8, 0.8);
    roof.add(extrudeHorizontal(bed6, 32.5, 7.6, matPlaster));
    roof.add(extrudeHorizontal(bed6, 40.1, 1.7, matGlass));

    const wingNorth = new THREE.Mesh(new THREE.BoxGeometry(env.width_ft + 4.2, 0.45, 22.0), matPlaster);
    wingNorth.position.set(wx((xW + xE) * 0.5 + 0.4), 43.3, wz((yA + yC) * 0.5 + 3.0));
    wingNorth.rotation.x = THREE.MathUtils.degToRad(14);
    wingNorth.castShadow = true;
    roof.add(wingNorth);

    const canyonWing = new THREE.Mesh(new THREE.BoxGeometry(env.width_ft + 3.8, 0.25, yD - yC + 4.5), matGlass);
    canyonWing.position.set(wx((xW + xE) * 0.5 + 0.4), 39.2, wz((yC + yD) * 0.5));
    canyonWing.rotation.x = THREE.MathUtils.degToRad(-12);
    roof.add(canyonWing);

    for (const sx of [xW + 0.8, xE - 0.8]) {
      for (const sy of [yA + 2.5, yC - 0.5, yD + 0.5]) {
        const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 11.2, 8), matCharcoal);
        strut.position.set(wx(sx), 38.0, wz(sy));
        strut.rotation.z = sx < 12 ? 0.12 : -0.12;
        strut.castShadow = true;
        roof.add(strut);
      }
    }

    addSolarArray(roof, xW - 0.4, xE + 0.4, (yA + yC) * 0.5 + 2.0, 43.2);
    poolWaterMesh = addRooftopPool(roof, xE - poolSpec.w - 0.4, yD + 0.8, poolSpec.w, poolSpec.l, 32.5, false);
    addPlanterFoliage(roof, (xW + xE) * 0.5, yA - 1.8, 32.5, env.width_ft * 0.65, false, true);
  }

  root.add(gf, f1, f2, roof);

  // =========================================================================
  // 5. STRUCTURAL X-RAY SKELETON (EXACT 13/14 COLUMNS + POOL TRANSFER GIRDERS)
  // =========================================================================
  const colMatPerim = new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xc2410c, emissiveIntensity: 0.35 });
  const colMatSpine = new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x047857, emissiveIntensity: 0.4 });
  const colMatPool = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xb45309, emissiveIntensity: 0.45 });
  const beamMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.28 });
  const poolGirderMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xb91c1c, emissiveIntensity: 0.45 });

  for (const col of state.geometry.columns) {
    const isPool = col.grid === 'D' || col.grid === 'E';
    const isSpine = col.line.includes('Spine');
    const cMat = isPool ? colMatPool : isSpine ? colMatSpine : colMatPerim;
    const wFt = col.size_in[0] / 12.0;
    const dFt = col.size_in[1] / 12.0;
    const hFt = col.grid === 'A' || col.grid === 'B' || col.grid === 'C' ? 42.0 : 32.5;
    const cMesh = new THREE.Mesh(new THREE.BoxGeometry(wFt, hFt, dFt), cMat);
    cMesh.position.set(wx(col.x_ft), hFt * 0.5, wz(col.y_ft));
    structuralGroup.add(cMesh);
  }

  // Floor frame beams at 1F, 2F, Roof + Heavy Red Rooftop Pool Transfer Girders at Bay D-E!
  const gridYVals = [yA, yB, yC, yD, yE];
  for (const elev of [10.4, 20.9, 31.4]) {
    for (const gy of gridYVals) {
      const isPoolRoof = elev > 30 && (gy === yD || gy === yE);
      const bH = isPoolRoof ? 1.9 : 1.35;
      const beam = new THREE.Mesh(
        new THREE.BoxGeometry(env.width_ft - 0.8, bH, 1.0),
        isPoolRoof ? poolGirderMat : beamMat
      );
      beam.position.set(wx((xW + xE) * 0.5), elev - bH * 0.5, wz(gy));
      structuralGroup.add(beam);
    }
    // Longitudinal perimeter girders (West & East) + Spine beam (C -> E)
    for (const gx of [xW + 0.5, xE - 0.5]) {
      const lBeam = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.4, yE - yA), beamMat);
      lBeam.position.set(wx(gx), elev - 0.7, wz((yA + yE) * 0.5));
      structuralGroup.add(lBeam);
    }
    const spineBeam = new THREE.Mesh(
      new THREE.BoxGeometry(1.0, elev > 30 ? 1.9 : 1.35, yE - yC),
      elev > 30 ? poolGirderMat : beamMat
    );
    spineBeam.position.set(wx(env.x_spine_ft), elev - 0.85, wz((yC + yE) * 0.5));
    structuralGroup.add(spineBeam);
  }

  // Highlight Parking Grids A-B clear zone floor outline in green ("0 CENTER PILLARS")
  const clearZone = new THREE.Mesh(
    new THREE.PlaneGeometry(env.parking_clear_width_ft, yC - yA - 1.0),
    new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.25, side: THREE.DoubleSide })
  );
  clearZone.rotation.x = -Math.PI / 2;
  clearZone.position.set(wx((xW + xE) * 0.5), 0.55, wz((yA + yC) * 0.5));
  structuralGroup.add(clearZone);

  structuralGroup.visible = false;
  root.add(structuralGroup);

  // =========================================================================
  // 6. S/SE MONSOON WIND & STACK-EFFECT STREAMLINES (162° PREVAILING BREEZE)
  // =========================================================================
  const windMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.78 });
  const stackMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.82 });

  const breezePaths: [THREE.Vector3[], THREE.Material][] = [
    // Low & Mid S/SE breeze entering balconies & sweeping North
    [
      [new THREE.Vector3(wx(28), 6, wz(62)), new THREE.Vector3(wx(18), 8, wz(44)), new THREE.Vector3(wx(14), 14, wz(28)), new THREE.Vector3(wx(12), 16, wz(4)), new THREE.Vector3(wx(10), 17, wz(-14))],
      windMat,
    ],
    [
      [new THREE.Vector3(wx(30), 15, wz(58)), new THREE.Vector3(wx(22), 16, wz(40)), new THREE.Vector3(wx(18), 18, wz(24)), new THREE.Vector3(wx(14), 20, wz(2)), new THREE.Vector3(wx(11), 22, wz(-15))],
      windMat,
    ],
    [
      [new THREE.Vector3(wx(26), 24, wz(60)), new THREE.Vector3(wx(18), 26, wz(42)), new THREE.Vector3(wx(15), 27, wz(20)), new THREE.Vector3(wx(12), 29, wz(-12))],
      windMat,
    ],
    // Buoyancy thermal stack rising vertically through Dry Zen Atrium / Central Canyon out through Roof Skylights!
    [
      [new THREE.Vector3(wx(16), 3, wz(56)), new THREE.Vector3(wx(14), 5, wz(36)), new THREE.Vector3(wx(14), 16, wz((yC + yD) * 0.5)), new THREE.Vector3(wx(14), 31, wz((yC + yD) * 0.5)), new THREE.Vector3(wx(13), 46, wz((yC + yD) * 0.5 - 4))],
      stackMat,
    ],
    [
      [new THREE.Vector3(wx(24), 4, wz(50)), new THREE.Vector3(wx(16), 9, wz((yC + yD) * 0.5)), new THREE.Vector3(wx(15), 24, wz((yC + yD) * 0.5)), new THREE.Vector3(wx(14), 44, wz((yC + yD) * 0.5 - 3))],
      stackMat,
    ],
  ];

  for (const [pts, mat] of breezePaths) {
    const curve = new THREE.CatmullRomCurve3(pts);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 36, 0.24, 8, false), mat);
    windGroup.add(tube);
    // Arrowhead cone at tip
    const end = curve.getPoint(1);
    const tangent = curve.getTangent(1);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.7, 2.0, 8), mat);
    cone.position.copy(end);
    cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tangent.normalize());
    windGroup.add(cone);
  }
  windGroup.visible = false;
  root.add(windGroup);

  return {
    root,
    floorGroups: { gf, f1, f2, roof },
    structuralGroup,
    windGroup,
    slidingGateMesh,
    gateClosedX,
    gateOpenX,
    enclosureMaterials,
    poolWaterMesh,
  };
}
