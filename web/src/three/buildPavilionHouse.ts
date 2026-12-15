import * as THREE from 'three';
import { DesignState } from '../types/studio';
import {
  makeBoardFormedConcreteTexture,
  makeBurmaTeakTexture,
  makePoolCausticsTexture,
  makeStonePaverTexture,
  makeTerracottaJaliTexture,
} from './textures';

const CX = 12.167;
const CZ = 27.0;
export const PLINTH_Y = 3.0; // +3'-0" Faridpur Monsoon Flood-Safe Plinth!

export function wx(xFt: number): number {
  return xFt - CX;
}
export function wz(yFt: number): number {
  return yFt - CZ;
}

export interface BuiltPavilionHandles {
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
  louverPanels: { group: THREE.Group; openRot: number; closedRot: number }[];
  enclosureMaterials: THREE.MeshStandardMaterial[];
  poolWaterMesh: THREE.Mesh | null;
}

/** Realistic stylized tropical Areca/Coconut palm with arching curved fronds (NO cartoon green balls!) */
function buildRealisticPalm(heightFt: number, crownRadius: number): THREE.Group {
  const g = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6e5a49, roughness: 0.92 });
  const frondMatA = new THREE.MeshStandardMaterial({ color: 0x2d6a4f, roughness: 0.68, side: THREE.DoubleSide });
  const frondMatB = new THREE.MeshStandardMaterial({ color: 0x40916c, roughness: 0.65, side: THREE.DoubleSide });

  // Slightly curved segmented trunk
  const segs = 5;
  const segH = heightFt / segs;
  for (let i = 0; i < segs; i++) {
    const rBot = 0.42 - i * 0.04;
    const rTop = 0.38 - i * 0.04;
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, segH + 0.15, 8), trunkMat);
    seg.position.set(Math.sin(i * 0.25) * 0.3, (i + 0.5) * segH, Math.cos(i * 0.2) * 0.15);
    seg.rotation.z = -0.04 * i;
    seg.castShadow = true;
    g.add(seg);
  }

  // 11 Arching radial palm fronds (3 curved leaf segments per frond)
  const topX = Math.sin((segs - 1) * 0.25) * 0.3;
  const topZ = Math.cos((segs - 1) * 0.2) * 0.15;
  for (let f = 0; f < 11; f++) {
    const angle = (f / 11) * Math.PI * 2 + (f % 2) * 0.2;
    const frond = new THREE.Group();
    frond.position.set(topX, heightFt, topZ);
    frond.rotation.y = angle;
    const pitchBase = f % 2 === 0 ? 0.32 : 0.62;
    const mat = f % 2 === 0 ? frondMatA : frondMatB;

    for (let s = 0; s < 3; s++) {
      const len = crownRadius * (0.44 - s * 0.05);
      const wid = crownRadius * (0.22 - s * 0.045);
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(wid, 0.08, len), mat);
      const dist = len * (s + 0.55) * 0.88;
      const archY = Math.sin(pitchBase) * dist - s * s * 0.48;
      leaf.position.set(0, archY, dist);
      leaf.rotation.x = -pitchBase + s * 0.46;
      leaf.castShadow = true;
      frond.add(leaf);
    }
    g.add(frond);
  }
  return g;
}

/** Realistic layered architectural balcony planter trough with ornamental blades & cascading bougainvillea */
function addArchitecturalPlanter(
  parent: THREE.Group,
  xFt: number,
  yFt: number,
  elevFt: number,
  lenFt: number,
  alongZ: boolean,
  withBougainvillea = false
) {
  const troughMat = new THREE.MeshStandardMaterial({ color: 0x333940, roughness: 0.85 });
  const soilMat = new THREE.MeshStandardMaterial({ color: 0x2d241e, roughness: 0.96 });
  const bladeA = new THREE.MeshStandardMaterial({ color: 0x2b6e49, roughness: 0.72, side: THREE.DoubleSide });
  const bladeB = new THREE.MeshStandardMaterial({ color: 0x458b5b, roughness: 0.7, side: THREE.DoubleSide });
  const bloomMat = new THREE.MeshStandardMaterial({ color: 0xd9467b, roughness: 0.62, side: THREE.DoubleSide });

  const w = alongZ ? 1.15 : lenFt;
  const l = alongZ ? lenFt : 1.15;
  const box = new THREE.Mesh(new THREE.BoxGeometry(w, 1.1, l), troughMat);
  box.position.set(wx(xFt), elevFt + 0.55, wz(yFt));
  box.castShadow = true;
  box.receiveShadow = true;
  parent.add(box);

  const soil = new THREE.Mesh(new THREE.BoxGeometry(w - 0.16, 0.1, l - 0.16), soilMat);
  soil.position.set(wx(xFt), elevFt + 1.08, wz(yFt));
  parent.add(soil);

  // Slender fanning botanical blades (looks crisp & realistic!)
  const clusters = Math.max(4, Math.floor(lenFt * 1.15));
  for (let i = 0; i < clusters; i++) {
    const t = clusters === 1 ? 0 : (i / (clusters - 1) - 0.5) * (lenFt - 0.9);
    const bx = wx(xFt) + (alongZ ? 0 : t);
    const bz = wz(yFt) + (alongZ ? t : 0);

    for (let k = 0; k < 5; k++) {
      const h = 1.2 + ((i * 7 + k * 13) % 10) * 0.11;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.18, h, 0.05), k % 2 === 0 ? bladeA : bladeB);
      blade.position.set(bx + Math.sin(k * 1.4) * 0.22, elevFt + 1.1 + h * 0.42, bz + Math.cos(k * 1.4) * 0.22);
      blade.rotation.set(((k % 3) - 1) * 0.35, k * 1.1 + i * 0.4, ((k % 2) * 2 - 1) * 0.3);
      blade.castShadow = true;
      parent.add(blade);
    }

    if (withBougainvillea && i % 3 === 1) {
      for (let b = 0; b < 3; b++) {
        const petal = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.26, 0.22), bloomMat);
        petal.position.set(bx + (b - 1) * 0.28, elevFt + 1.95 + (b % 2) * 0.25, bz + (alongZ ? 0.32 : -0.32));
        petal.rotation.set(b * 0.5, b * 0.8, 0.3);
        parent.add(petal);
      }
    }
  }
}

/** Realistic 4-panel floor-to-ceiling black-anodized sliding glass door assembly with interior warm glow! */
function addMullionedGlassFacade(
  parent: THREE.Group,
  xCenterFt: number,
  yCenterFt: number,
  elevFt: number,
  spanFt: number,
  heightFt: number,
  alongZ: boolean,
  panels: number,
  frameMat: THREE.Material,
  glassMat: THREE.Material
) {
  const g = new THREE.Group();
  const cx = wx(xCenterFt);
  const cz = wz(yCenterFt);
  const frameThick = 0.22;

  // Main glass sheet
  const glass = new THREE.Mesh(
    new THREE.BoxGeometry(alongZ ? 0.1 : spanFt - 0.2, heightFt - 0.25, alongZ ? spanFt - 0.2 : 0.1),
    glassMat
  );
  glass.position.set(cx, elevFt + heightFt * 0.5, cz);
  g.add(glass);

  // Top & Bottom dark aluminum tracks
  for (const ty of [elevFt + 0.12, elevFt + heightFt - 0.12]) {
    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(alongZ ? 0.32 : spanFt, 0.24, alongZ ? spanFt : 0.32),
      frameMat
    );
    rail.position.set(cx, ty, cz);
    g.add(rail);
  }

  // Vertical slim dark-bronze/black mullions dividing the sliding panels cleanly
  for (let i = 0; i <= panels; i++) {
    const off = (i / panels - 0.5) * spanFt;
    const mullion = new THREE.Mesh(
      new THREE.BoxGeometry(alongZ ? 0.28 : frameThick, heightFt, alongZ ? frameThick : 0.28),
      frameMat
    );
    mullion.position.set(alongZ ? cx : cx + off, elevFt + heightFt * 0.5, alongZ ? cz + off : cz);
    mullion.castShadow = true;
    g.add(mullion);
  }

  parent.add(g);
}

/** Crisp frameless tempered glass balustrade with slim matte-charcoal top rail & stainless spigots */
function addFramelessRailing(
  parent: THREE.Group,
  x1Ft: number,
  y1Ft: number,
  x2Ft: number,
  y2Ft: number,
  elevFt: number,
  glassMat: THREE.Material,
  railMat: THREE.Material
) {
  const dx = wx(x2Ft) - wx(x1Ft);
  const dz = wz(y2Ft) - wz(y1Ft);
  const len = Math.hypot(dx, dz);
  if (len < 0.2) return;
  const mx = (wx(x1Ft) + wx(x2Ft)) * 0.5;
  const mz = (wz(y1Ft) + wz(y2Ft)) * 0.5;
  const rotY = -Math.atan2(dz, dx);
  const h = 3.2;

  const glass = new THREE.Mesh(new THREE.BoxGeometry(len, h - 0.15, 0.08), glassMat);
  glass.position.set(mx, elevFt + h * 0.5, mz);
  glass.rotation.y = rotY;
  parent.add(glass);

  const rail = new THREE.Mesh(new THREE.BoxGeometry(len + 0.08, 0.12, 0.16), railMat);
  rail.position.set(mx, elevFt + h, mz);
  rail.rotation.y = rotY;
  parent.add(rail);

  // Subtle vertical metal spigots every ~4 ft
  const posts = Math.max(2, Math.floor(len / 4.2) + 1);
  for (let i = 0; i < posts; i++) {
    const t = i / (posts - 1);
    const px = wx(x1Ft) + dx * t;
    const pz = wz(y1Ft) + dz * t;
    const spigot = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.55, 0.18), railMat);
    spigot.position.set(px, elevFt + 0.28, pz);
    spigot.rotation.y = rotY;
    parent.add(spigot);
  }
}

/** Movable Burma teak vertical louver privacy screen inside matte-black frame */
function addBiFoldLouverScreen(
  parent: THREE.Group,
  xFt: number,
  yFt: number,
  elevFt: number,
  widthFt: number,
  heightFt: number,
  teakMat: THREE.Material,
  frameMat: THREE.Material,
  louverRegistry: { group: THREE.Group; openRot: number; closedRot: number }[],
  alongZ = false
) {
  const pivot = new THREE.Group();
  pivot.position.set(wx(xFt), elevFt, wz(yFt));

  // Outer slim steel perimeter frame
  const topB = new THREE.Mesh(new THREE.BoxGeometry(alongZ ? 0.18 : widthFt, 0.16, alongZ ? widthFt : 0.18), frameMat);
  topB.position.set(alongZ ? 0 : widthFt * 0.5, heightFt - 0.08, alongZ ? widthFt * 0.5 : 0);
  const botB = topB.clone();
  botB.position.y = 0.08;
  const sideA = new THREE.Mesh(new THREE.BoxGeometry(0.18, heightFt, 0.18), frameMat);
  sideA.position.set(0, heightFt * 0.5, 0);
  const sideB = sideA.clone();
  sideB.position.set(alongZ ? 0 : widthFt, heightFt * 0.5, alongZ ? widthFt : 0);
  pivot.add(topB, botB, sideA, sideB);

  // Fine vertical teak timber slats
  const count = Math.max(5, Math.floor(widthFt * 2.2));
  for (let i = 1; i < count; i++) {
    const d = (i / count) * widthFt;
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.14, heightFt - 0.2, 0.34), teakMat);
    slat.position.set(alongZ ? 0 : d, heightFt * 0.5, alongZ ? d : 0);
    slat.rotation.y = alongZ ? 0.55 : 0.45;
    slat.castShadow = true;
    pivot.add(slat);
  }

  parent.add(pivot);
  louverRegistry.push({ group: pivot, openRot: 0.72, closedRot: 0.0 });
}

/** Detailed 3D vehicle (Pearl White Toyota Corolla Cross SUV or Slate Family Sedan) */
function buildDetailedVehicle(widthFt: number, lengthFt: number, isSuv: boolean, colorHex: number): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: colorHex, metalness: 0.55, roughness: 0.22 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x1e242b, roughness: 0.72 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x111a26, metalness: 0.85, roughness: 0.08 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x15171b, roughness: 0.88 });
  const alloyMat = new THREE.MeshStandardMaterial({ color: 0xdbe2ea, metalness: 0.88, roughness: 0.18 });
  const headMat = new THREE.MeshStandardMaterial({ color: 0xfff8e7, emissive: 0xffe9b3, emissiveIntensity: 0.65 });
  const tailMat = new THREE.MeshStandardMaterial({ color: 0xe11d48, emissive: 0xbe123c, emissiveIntensity: 0.55 });

  const bodyH = isSuv ? 2.5 : 1.95;
  const cabH = isSuv ? 2.15 : 1.72;
  const clear = isSuv ? 0.68 : 0.48;

  // Lower rocker trim cladding (SUV crossover signature)
  const rocker = new THREE.Mesh(new THREE.BoxGeometry(widthFt * 0.96, 0.48, lengthFt * 0.97), trimMat);
  rocker.position.y = clear + 0.22;
  g.add(rocker);

  // Main painted body
  const lower = new THREE.Mesh(new THREE.BoxGeometry(widthFt * 0.94, bodyH - 0.35, lengthFt * 0.96), bodyMat);
  lower.position.y = clear + 0.35 + (bodyH - 0.35) * 0.5;
  lower.castShadow = true;
  lower.receiveShadow = true;
  g.add(lower);

  // Sloped greenhouse cabin
  const cabLen = isSuv ? lengthFt * 0.56 : lengthFt * 0.47;
  const cab = new THREE.Mesh(new THREE.BoxGeometry(widthFt * 0.82, cabH, cabLen), glassMat);
  cab.position.set(0, clear + bodyH + cabH * 0.42, lengthFt * 0.07);
  cab.castShadow = true;
  g.add(cab);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(widthFt * 0.78, 0.18, cabLen * 0.84), bodyMat);
  roof.position.set(0, clear + bodyH + cabH * 0.9, lengthFt * 0.07);
  g.add(roof);

  // Side mirrors
  for (const sx of [-1, 1]) {
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.32, 0.35), bodyMat);
    mirror.position.set(sx * (widthFt * 0.52), clear + bodyH + 0.35, -lengthFt * 0.12);
    g.add(mirror);
  }

  // 4 alloy wheels
  const wheelR = isSuv ? 1.15 : 1.0;
  const tireGeo = new THREE.CylinderGeometry(wheelR, wheelR, 0.68, 22);
  tireGeo.rotateZ(Math.PI / 2);
  const alloyGeo = new THREE.CylinderGeometry(wheelR * 0.62, wheelR * 0.62, 0.72, 16);
  alloyGeo.rotateZ(Math.PI / 2);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const tire = new THREE.Mesh(tireGeo, tireMat);
      tire.position.set(sx * widthFt * 0.44, wheelR, sz * lengthFt * 0.3);
      tire.castShadow = true;
      const alloy = new THREE.Mesh(alloyGeo, alloyMat);
      alloy.position.copy(tire.position);
      g.add(tire, alloy);
    }
  }

  // LED Headlights & Taillights
  for (const sx of [-1, 1]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.35, 0.16), headMat);
    hl.position.set(sx * widthFt * 0.31, clear + bodyH * 0.68, -lengthFt * 0.48);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.32, 0.16), tailMat);
    tl.position.set(sx * widthFt * 0.31, clear + bodyH * 0.7, lengthFt * 0.48);
    g.add(hl, tl);
  }
  return g;
}

/** Builds The Pavilion House (v4.0) — Practical, Buildable, Singapore/SAOTA-Grade Tropical Luxury Villa */
export function buildPavilionHouse(state: DesignState): BuiltPavilionHandles {
  const root = new THREE.Group();
  const gf = new THREE.Group();
  const f1 = new THREE.Group();
  const f2 = new THREE.Group();
  const roof = new THREE.Group();
  const structuralGroup = new THREE.Group();
  const windGroup = new THREE.Group();
  const enclosureMaterials: THREE.MeshStandardMaterial[] = [];
  const louverPanels: { group: THREE.Group; openRot: number; closedRot: number }[] = [];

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

  // Floor elevations (starting atop +3'-0" Monsoon Flood-Safe Plinth!)
  const eGF = PLINTH_Y;         // 3.0'
  const e1F = PLINTH_Y + 10.5;  // 13.5'
  const e2F = PLINTH_Y + 21.0;  // 24.0'
  const eRF = PLINTH_Y + 31.5;  // 34.5'

  // Procedural High-Craft PBR Materials
  const texConcrete = makeBoardFormedConcreteTexture();
  const texTeak = makeBurmaTeakTexture();
  const texJali = makeTerracottaJaliTexture();
  const texStone = makeStonePaverTexture();
  const texPool = makePoolCausticsTexture();

  const matConcrete = new THREE.MeshStandardMaterial({
    map: texConcrete,
    roughness: 0.82,
    metalness: 0.04,
  });
  const matWhiteStucco = new THREE.MeshStandardMaterial({
    color: 0xf6f3ec,
    roughness: 0.74,
    metalness: 0.03,
  });
  const matTeak = new THREE.MeshStandardMaterial({
    map: texTeak,
    roughness: 0.55,
    metalness: 0.05,
  });
  const matJali = new THREE.MeshStandardMaterial({
    map: texJali,
    roughness: 0.8,
    metalness: 0.04,
  });
  const matStone = new THREE.MeshStandardMaterial({
    map: texStone,
    roughness: 0.78,
    metalness: 0.06,
  });
  const matCharcoal = new THREE.MeshStandardMaterial({
    color: 0x1e242c,
    roughness: 0.34,
    metalness: 0.68,
  });
  const matWarmInterior = new THREE.MeshStandardMaterial({
    color: 0xfef0d5,
    emissive: 0xf5b864,
    emissiveIntensity: 0.42,
    roughness: 0.88,
  });
  const matLedStrip = new THREE.MeshStandardMaterial({
    color: 0xfff3d1,
    emissive: 0xffc864,
    emissiveIntensity: 1.6,
  });
  const matGlass = new THREE.MeshStandardMaterial({
    color: 0x5c8fa8,
    roughness: 0.06,
    metalness: 0.35,
    transparent: true,
    opacity: 0.42,
    side: THREE.DoubleSide,
  });
  const matRailingGlass = new THREE.MeshStandardMaterial({
    color: 0xdbeafe,
    roughness: 0.04,
    metalness: 0.25,
    transparent: true,
    opacity: 0.28,
    side: THREE.DoubleSide,
  });

  enclosureMaterials.push(matConcrete, matWhiteStucco, matTeak, matJali, matStone, matWarmInterior);

  // =========================================================================
  // 1. SITE, 8'-0" NORTH LANE, NEIGHBORING TROPICAL CONTEXT & +3'-0" PLINTH
  // =========================================================================
  const siteGroup = new THREE.Group();
  const earth = new THREE.Mesh(
    new THREE.PlaneGeometry(240, 240),
    new THREE.MeshStandardMaterial({ color: 0x2d4234, roughness: 0.96 })
  );
  earth.rotation.x = -Math.PI / 2;
  earth.position.y = -0.15;
  earth.receiveShadow = true;
  siteGroup.add(earth);

  // 8'-0" Paved North Access Lane + Concrete Curbs
  const road = new THREE.Mesh(
    new THREE.BoxGeometry(130, 0.24, 8.2),
    new THREE.MeshStandardMaterial({ color: 0x323842, roughness: 0.88 })
  );
  road.position.set(0, -0.02, wz(-4.1));
  road.receiveShadow = true;
  siteGroup.add(road);

  const curb = new THREE.Mesh(new THREE.BoxGeometry(130, 0.35, 0.55), matConcrete);
  curb.position.set(0, 0.14, wz(-0.15));
  siteGroup.add(curb);

  // Exact Trapezoidal Plot Pad (24'-4" N x 52'-0" W / 55'-8" E)
  const plotShape = new THREE.Shape();
  plotShape.moveTo(wx(0), wz(0));
  plotShape.lineTo(wx(24.333), wz(0));
  plotShape.lineTo(wx(24.333), wz(55.667));
  plotShape.lineTo(wx(0), wz(52.0));
  plotShape.closePath();
  const plotGeo = new THREE.ExtrudeGeometry(plotShape, { depth: 0.35, bevelEnabled: false });
  const plotMesh = new THREE.Mesh(plotGeo, matStone);
  plotMesh.rotation.x = Math.PI / 2;
  plotMesh.position.y = 0.32;
  plotMesh.receiveShadow = true;
  siteGroup.add(plotMesh);

  // Crisp gold property boundary outline
  const boundPts = [
    new THREE.Vector3(wx(0), 0.38, wz(0)),
    new THREE.Vector3(wx(24.333), 0.38, wz(0)),
    new THREE.Vector3(wx(24.333), 0.38, wz(55.667)),
    new THREE.Vector3(wx(0), 0.38, wz(52.0)),
    new THREE.Vector3(wx(0), 0.38, wz(0)),
  ];
  siteGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(boundPts), new THREE.LineBasicMaterial({ color: 0xf59e0b })));

  // Subtle architectural neighbor context (East & South) + Realistic Tropical Palms around perimeter
  const neighborMat = new THREE.MeshStandardMaterial({ color: 0x3b4452, transparent: true, opacity: 0.25, roughness: 0.9 });
  const eastNb = new THREE.Mesh(new THREE.BoxGeometry(22, 24, 44), neighborMat);
  eastNb.position.set(wx(40), 12, wz(28));
  const southNb = new THREE.Mesh(new THREE.BoxGeometry(26, 20, 22), neighborMat);
  southNb.position.set(wx(12), 10, wz(72));
  siteGroup.add(eastNb, southNb);

  // Realistic Tropical Palms framing the open West land & SE garden (never blocking front view!)
  const palmSpots: [number, number, number, number][] = [
    [-11, 14, 16, 6.2],
    [-15, 36, 22, 7.0],
    [-8, 52, 18, 6.0],
    [32, 16, 17, 6.0],
    [30, 52, 20, 6.5],
  ];
  for (const [px, py, ph, cr] of palmSpots) {
    const palm = buildRealisticPalm(ph, cr);
    palm.position.set(wx(px), 0, wz(py));
    siteGroup.add(palm);
  }
  root.add(siteGroup);

  // =========================================================================
  // 2. GROUND FLOOR (+3'-0" FLOOD PLINTH, 1:8 RAMP, GATEHOUSE, 2 CARS, DRY ZEN)
  // =========================================================================
  // Raised +3'-0" Flood-Safe Plinth Base under main house
  const plinthSlab = new THREE.Mesh(new THREE.BoxGeometry(coreW + 0.6, PLINTH_Y, yE - yA + 3.5), matConcrete);
  plinthSlab.position.set(wx(midX), PLINTH_Y * 0.5, wz((yA + yE) * 0.5 + 1.2));
  plinthSlab.castShadow = true;
  plinthSlab.receiveShadow = true;
  gf.add(plinthSlab);

  // Gentle 1:8 Honed Stone Driveway Apron Ramp rising cleanly from road (0.2') up to +3'-0" Plinth
  const rampLen = yA - 0.5;
  const rampAngle = Math.atan2(PLINTH_Y - 0.2, rampLen);
  const ramp = new THREE.Mesh(new THREE.BoxGeometry(18.6, 0.45, Math.hypot(rampLen, PLINTH_Y)), matStone);
  ramp.position.set(wx(10.5), (PLINTH_Y + 0.2) * 0.5 - 0.2, wz(0.5 + rampLen * 0.5));
  ramp.rotation.x = rampAngle;
  ramp.receiveShadow = true;
  gf.add(ramp);

  // Architectural Pedestrian Steps on East Side beside the Wicket Gate
  for (let s = 0; s < 5; s++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.55, 1.15), matStone);
    step.position.set(wx(21.75), 0.35 + s * 0.55, wz(1.8 + s * 1.05));
    step.receiveShadow = true;
    gf.add(step);
  }

  // Board-Formed Concrete Architectural Gatehouse Piers + Floating Entry Canopy
  const gateY = 0.5;
  for (const px of [0.7, 19.75, 23.65]) {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(1.35, 8.2, 1.4), matConcrete);
    pier.position.set(wx(px), 4.1, wz(gateY));
    pier.castShadow = true;
    pier.receiveShadow = true;
    gf.add(pier);
  }
  // Floating slim charcoal rain-canopy over the East Pedestrian Wicket Gate
  const wicketCanopy = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.35, 3.2), matCharcoal);
  wicketCanopy.position.set(wx(21.7), 8.25, wz(gateY));
  wicketCanopy.castShadow = true;
  const wicketGlow = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.08, 0.2), matLedStrip);
  wicketGlow.position.set(wx(21.7), 8.05, wz(gateY));
  const sconce = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.1, 0.2), matLedStrip);
  sconce.position.set(wx(19.75), 5.3, wz(gateY - 0.78));
  gf.add(wicketCanopy, wicketGlow, sconce);

  // 3'-6" East Pedestrian Wicket Gate (Matte charcoal frame + warm teak slats)
  const wFrame = new THREE.Mesh(new THREE.BoxGeometry(3.15, 7.2, 0.22), matCharcoal);
  wFrame.position.set(wx(21.7), 3.7, wz(gateY));
  gf.add(wFrame);
  for (let s = 0; s < 9; s++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.48, 0.28), matTeak);
    slat.position.set(wx(21.7), 0.9 + s * 0.72, wz(gateY));
    gf.add(slat);
  }

  // 18'-6" Telescopic Sliding Vehicle Gate (glides cleanly behind West pier!)
  const slidingGateMesh = new THREE.Group();
  const gateClosedX = wx(10.22);
  const gateOpenX = wx(-5.6);
  const gTop = new THREE.Mesh(new THREE.BoxGeometry(17.9, 0.42, 0.32), matCharcoal);
  gTop.position.set(0, 7.2, 0);
  const gBot = new THREE.Mesh(new THREE.BoxGeometry(17.9, 0.42, 0.32), matCharcoal);
  gBot.position.set(0, 0.55, 0);
  for (const gx of [-8.75, 0, 8.75]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.36, 7.0, 0.32), matCharcoal);
    post.position.set(gx, 3.85, 0);
    slidingGateMesh.add(post);
  }
  slidingGateMesh.add(gTop, gBot);
  for (let s = 0; s < 9; s++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(17.2, 0.48, 0.22), matTeak);
    slat.position.set(0, 1.15 + s * 0.68, 0);
    slat.castShadow = true;
    slidingGateMesh.add(slat);
  }
  slidingGateMesh.position.set(gateOpenX, 0, wz(gateY + 0.38));
  gf.add(slidingGateMesh);

  // Low Perimeter Compound Walls (Board-formed concrete)
  const wBound = new THREE.Mesh(new THREE.BoxGeometry(0.55, 6.0, 51.2), matConcrete);
  wBound.position.set(wx(0.28), 3.0, wz(26.1));
  const eBound = new THREE.Mesh(new THREE.BoxGeometry(0.55, 6.0, 54.6), matConcrete);
  eBound.position.set(wx(24.05), 3.0, wz(27.8));
  gf.add(wBound, eBound);

  // Two Vehicles parked inside the +3'-0" Flood-Safe Drive-In Gallery (0 Center Pillars!)
  const pLayout = state.physics.vehicles.parking_layout;
  const suv = buildDetailedVehicle(pLayout.corolla_cross.w, pLayout.corolla_cross.l, true, 0xf1f5f9);
  suv.position.set(wx(pLayout.corolla_cross.x + pLayout.corolla_cross.w * 0.5), eGF, wz(pLayout.corolla_cross.y + pLayout.corolla_cross.l * 0.5));
  const sedan = buildDetailedVehicle(pLayout.family_sedan.w, pLayout.family_sedan.l, false, 0x2c4863);
  sedan.position.set(wx(pLayout.family_sedan.x + pLayout.family_sedan.w * 0.5), eGF, wz(pLayout.family_sedan.y + pLayout.family_sedan.l * 0.5));
  gf.add(suv, sedan);

  // Warm Teak Slatted Ceiling Soffit + Recessed Architectural Linear LED Strips in Garage!
  const garSoffit = new THREE.Mesh(new THREE.BoxGeometry(coreW + 1.2, 0.28, yC - yA + 3.2), matTeak);
  garSoffit.position.set(wx(midX), e1F - 0.16, wz((yA + yC) * 0.5 - 1.2));
  gf.add(garSoffit);
  for (const lx of [xW + 4.0, xE - 4.0]) {
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, yC - yA - 2.0), matLedStrip);
    led.position.set(wx(lx), e1F - 0.31, wz((yA + yC) * 0.5));
    gf.add(led);
  }

  // GF Perimeter Structural Portal Piers (Grid A & B — ZERO Center Pillars!)
  for (const gy of [yA, yB]) {
    for (const gx of [xW + 0.55, xE - 0.55]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(1.2, 10.5, 1.5), matConcrete);
      col.position.set(wx(gx), eGF + 5.25, wz(gy));
      col.castShadow = true;
      col.receiveShadow = true;
      gf.add(col);
    }
  }

  // Ground Rear Core (Dry Zen Pebble Court + Bedroom 1 Parents Suite + SE Garden Veranda)
  const gfRear = new THREE.Mesh(new THREE.BoxGeometry(coreW - 0.4, 10.4, yE - yC), matConcrete);
  gfRear.position.set(wx(midX), eGF + 5.2, wz((yC + yE) * 0.5));
  gfRear.castShadow = true;
  gfRear.receiveShadow = true;
  gf.add(gfRear);
  addMullionedGlassFacade(gf, (xSp + xE) * 0.5, yE + 0.05, eGF + 0.3, xE - xSp - 1.2, 9.2, false, 3, matCharcoal, matGlass);

  // Bone-Dry Zen Pebble Court (Visible through Lobby Glass — Zero Water Pond!)
  const zenBed = new THREE.Mesh(
    new THREE.BoxGeometry((xE - xSp) * 0.78, 0.25, 6.2),
    new THREE.MeshStandardMaterial({ color: 0xe2e5df, roughness: 0.95 })
  );
  zenBed.position.set(wx((xSp + xE) * 0.5), eGF + 0.14, wz((yC + yD) * 0.5 - 1.0));
  gf.add(zenBed);

  // =========================================================================
  // 3. FIRST FLOOR (+13'-6") — CARVED 21'-0" DOUBLE-HEIGHT NE LIVING LOGGIA
  //    + OPEN-CONCEPT SHOW KITCHEN + KNIFE-EDGE CANTILEVERED TERRACES
  // =========================================================================
  // Main 1F Slab with Razor-Crisp Knife-Edge Cantilevered Overhangs (3'-6" N, 2'-2" E, 3'-5" S)
  const f1SlabW = coreW + 3.0;
  const f1SlabL = yE - yA + 7.2;
  const f1Slab = new THREE.Mesh(new THREE.BoxGeometry(f1SlabW, 0.85, f1SlabL), matWhiteStucco);
  f1Slab.position.set(wx(midX + 0.8), e1F + 0.42, wz((yA + yE) * 0.5));
  f1Slab.castShadow = true;
  f1Slab.receiveShadow = true;
  f1.add(f1Slab);
  // Warm Teak Under-Soffit + Hairline Dark Architectural Drip Trim
  const f1TeakUnder = new THREE.Mesh(new THREE.BoxGeometry(f1SlabW - 0.5, 0.16, f1SlabL - 0.5), matTeak);
  f1TeakUnder.position.set(wx(midX + 0.8), e1F - 0.05, wz((yA + yE) * 0.5));
  const f1Trim = new THREE.Mesh(new THREE.BoxGeometry(f1SlabW + 0.12, 0.16, f1SlabL + 0.12), matCharcoal);
  f1Trim.position.set(wx(midX + 0.8), e1F + 0.85, wz((yA + yE) * 0.5));
  f1.add(f1TeakUnder, f1Trim);

  // 1F Recessed Interior Living + Open Kitchen Volume (set back 4.2 ft from North Loggia edge!)
  const f1RoomNorthY = yA + 3.2;
  // Warm glowing furnished interior room box visible through 4-panel floor-to-ceiling sliding doors!
  const f1Interior = new THREE.Mesh(new THREE.BoxGeometry(coreW - 1.4, 9.5, yE - f1RoomNorthY - 0.8), matWarmInterior);
  f1Interior.position.set(wx(midX), e1F + 5.6, wz((f1RoomNorthY + yE) * 0.5));
  f1.add(f1Interior);

  // Visible 10-ft Marble Waterfall Kitchen Island silhouette inside 1F glass!
  const island = new THREE.Mesh(new THREE.BoxGeometry(8.5, 3.0, 3.2), matWhiteStucco);
  island.position.set(wx((xSp + xE) * 0.5), e1F + 2.35, wz(yB + 4.2));
  f1.add(island);

  // Crisp Structural Solid Side-Wall Framing (West solid service wall + East architectural wing fin)
  const f1WestWall = new THREE.Mesh(new THREE.BoxGeometry(0.9, 9.7, yE - yA + 0.4), matWhiteStucco);
  f1WestWall.position.set(wx(xW + 0.45), e1F + 5.7, wz((yA + yE) * 0.5));
  f1WestWall.castShadow = true;
  f1.add(f1WestWall);

  // Architectural Double-Height Portal Frame wrapping the Carved 21-ft NE Living Loggia!
  const loggiaPortalPostE = new THREE.Mesh(new THREE.BoxGeometry(1.1, 21.0, 1.6), matConcrete);
  loggiaPortalPostE.position.set(wx(xE + 1.6), e1F + 10.9, wz(yA - 3.0));
  loggiaPortalPostE.castShadow = true;
  const loggiaPortalPostW = new THREE.Mesh(new THREE.BoxGeometry(1.0, 10.5, 1.4), matConcrete);
  loggiaPortalPostW.position.set(wx(xW - 0.3), e1F + 5.7, wz(yA - 3.0));
  loggiaPortalPostW.castShadow = true;
  f1.add(loggiaPortalPostE, loggiaPortalPostW);

  // Floor-to-Ceiling 4-Panel Sliding Black-Aluminum Glass Doors opening onto the 21-ft NE Loggia & East Balcony!
  addMullionedGlassFacade(f1, midX + 0.2, f1RoomNorthY - 0.1, e1F + 0.85, coreW - 1.2, 9.6, false, 4, matCharcoal, matGlass);
  addMullionedGlassFacade(f1, xE - 0.15, (f1RoomNorthY + yE) * 0.5, e1F + 0.85, yE - f1RoomNorthY - 1.5, 9.6, true, 6, matCharcoal, matGlass);
  addMullionedGlassFacade(f1, midX + 1.5, yE - 0.1, e1F + 0.85, coreW - 4.0, 9.6, false, 3, matCharcoal, matGlass);

  // Warm Minimalist Linear Chandelier hanging into the 21-ft Double-Height NE Loggia!
  const chandRod = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 6.2, 8), matCharcoal);
  chandRod.position.set(wx(xE - 3.4), e2F + 7.2, wz(yA + 0.2));
  const chandRing = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.12, 10, 28), matLedStrip);
  chandRing.rotation.x = Math.PI / 2;
  chandRing.position.set(wx(xE - 3.4), e2F + 4.1, wz(yA + 0.2));
  f1.add(chandRod, chandRing);

  // Frameless Glass Balustrades & Architectural Planter Troughs on 1F North, East & South Balconies
  addFramelessRailing(f1, xW - 0.4, yA - 3.4, xE + 2.1, yA - 3.4, e1F + 0.85, matRailingGlass, matCharcoal);
  addFramelessRailing(f1, xE + 2.1, yA - 3.4, xE + 2.1, yE + 3.4, e1F + 0.85, matRailingGlass, matCharcoal);
  addFramelessRailing(f1, xW - 0.4, yE + 3.4, xE + 2.1, yE + 3.4, e1F + 0.85, matRailingGlass, matCharcoal);

  // Movable Burma Teak Bi-Folding Louver Screens on 1F NW Veranda
  addBiFoldLouverScreen(f1, xW - 0.2, yA - 3.2, e1F + 0.9, 6.2, 9.5, matTeak, matCharcoal, louverPanels);

  addArchitecturalPlanter(f1, xE - 3.8, yA - 2.6, e1F + 0.85, 8.8, false, true);
  addArchitecturalPlanter(f1, xE + 1.35, (yB + yD) * 0.5, e1F + 0.85, 16.0, true, false);
  addArchitecturalPlanter(f1, midX + 0.8, yE + 2.5, e1F + 0.85, coreW * 0.72, false, true);

  // =========================================================================
  // 4. SECOND FLOOR (+24'-0") — CARVED L-SHAPED MASS OVERLOOKING 21' LOGGIA
  //    + GRAND MASTER SUITE + SLIDING BURMA TEAK LOUVERS + WEST JALI VEIL
  // =========================================================================
  // L-Shaped 2F Slab (Carves out the North-East Corner so the 1F Loggia soars 21 feet tall!!)
  const f2MainL = yE - yA + 4.0;
  const f2RearSlab = new THREE.Mesh(new THREE.BoxGeometry(coreW + 3.0, 0.85, f2MainL - 8.5), matWhiteStucco);
  f2RearSlab.position.set(wx(midX + 0.8), e2F + 0.42, wz(yA + 6.8 + (f2MainL - 8.5) * 0.5));
  f2RearSlab.castShadow = true;
  f2RearSlab.receiveShadow = true;
  // Projecting North-West Master Suite Cantilever Wing (leaving NE corner carved open 21' tall!)
  const f2NwWing = new THREE.Mesh(new THREE.BoxGeometry(coreW * 0.56 + 1.2, 0.85, 11.4), matWhiteStucco);
  f2NwWing.position.set(wx(xW + (coreW * 0.56) * 0.5 - 0.1), e2F + 0.42, wz(yA + 1.9));
  f2NwWing.castShadow = true;
  f2NwWing.receiveShadow = true;
  // Warm Teak Soffit under the 2F NW Wing
  const f2NwTeak = new THREE.Mesh(new THREE.BoxGeometry(coreW * 0.56 + 0.8, 0.16, 11.0), matTeak);
  f2NwTeak.position.set(wx(xW + (coreW * 0.56) * 0.5 - 0.1), e2F - 0.05, wz(yA + 1.9));
  f2.add(f2RearSlab, f2NwWing, f2NwTeak);

  // 2F Bedrooms 3, 4, 5 Interior Volume + Recessed Floor-to-Ceiling Mullioned Glazing
  const f2MainCore = new THREE.Mesh(new THREE.BoxGeometry(coreW - 1.2, 9.6, yE - (yA + 6.4) - 0.6), matWarmInterior);
  f2MainCore.position.set(wx(midX), e2F + 5.65, wz((yA + 6.4 + yE) * 0.5));
  const f2MasterFront = new THREE.Mesh(new THREE.BoxGeometry(coreW * 0.52, 9.6, 8.2), matWarmInterior);
  f2MasterFront.position.set(wx(xW + coreW * 0.27), e2F + 5.65, wz(yA + 2.4));
  // Crisp White Architectural Exterior Pier Wall framing Master Suite
  const f2WestWall = new THREE.Mesh(new THREE.BoxGeometry(0.9, 9.7, yE - yA + 0.8), matWhiteStucco);
  f2WestWall.position.set(wx(xW + 0.45), e2F + 5.7, wz((yA + yE) * 0.5));
  f2WestWall.castShadow = true;
  f2.add(f2MainCore, f2MasterFront, f2WestWall);

  // Mullioned Glazing on 2F Master Front, Overlooking Loggia Void, East Morning Balcony & SE Balcony!
  addMullionedGlassFacade(f2, xW + coreW * 0.27, yA - 1.65, e2F + 0.85, coreW * 0.48, 9.6, false, 3, matCharcoal, matGlass);
  addMullionedGlassFacade(f2, xE - 3.6, yA + 6.3, e2F + 0.85, coreW * 0.44, 9.6, false, 2, matCharcoal, matGlass);
  addMullionedGlassFacade(f2, xE - 0.15, (yA + 7.5 + yE) * 0.5, e2F + 0.85, yE - (yA + 7.5) - 1.4, 9.6, true, 5, matCharcoal, matGlass);
  addMullionedGlassFacade(f2, midX + 1.5, yE - 0.1, e2F + 0.85, coreW - 4.0, 9.6, false, 3, matCharcoal, matGlass);

  // Frameless Glass Railings + Interactive Bi-Fold Teak Louvers on 2F Master & East Balconies
  addFramelessRailing(f2, xW - 0.4, yA - 3.6, xW + coreW * 0.56 + 0.4, yA - 3.6, e2F + 0.85, matRailingGlass, matCharcoal);
  addFramelessRailing(f2, xE + 2.1, yA + 6.8, xE + 2.1, yE + 3.4, e2F + 0.85, matRailingGlass, matCharcoal);
  addFramelessRailing(f2, xW - 0.4, yE + 3.4, xE + 2.1, yE + 3.4, e2F + 0.85, matRailingGlass, matCharcoal);

  addBiFoldLouverScreen(f2, xW + 0.4, yA - 3.4, e2F + 0.9, 5.4, 9.5, matTeak, matCharcoal, louverPanels);
  addBiFoldLouverScreen(f2, xE + 1.9, yB + 5.0, e2F + 0.9, 6.0, 9.5, matTeak, matCharcoal, louverPanels, true);

  addArchitecturalPlanter(f2, xW + coreW * 0.3, yA - 2.9, e2F + 0.85, 7.6, false, true);
  addArchitecturalPlanter(f2, xE + 1.35, (yC + yE) * 0.5, e2F + 0.85, 13.5, true, true);
  addArchitecturalPlanter(f2, midX + 0.8, yE + 2.5, e2F + 0.85, coreW * 0.72, false, false);

  // DOUBLE-SKIN VENTILATED PERFORATED TERRACOTTA JALI & CONCRETE SUN-FIN VEIL (WEST WALL)
  // Blocks 295.4° WNW sunset & 105 km/h Kalbaishakhi squalls + hides AC condensers invisibly!
  const jaliScreen = new THREE.Mesh(new THREE.BoxGeometry(0.45, 21.4, yE - yA - 3.0), matJali);
  jaliScreen.position.set(wx(xW - 1.15), e1F + 10.9, wz((yA + yE) * 0.5 + 0.5));
  jaliScreen.castShadow = true;
  jaliScreen.receiveShadow = true;
  f2.add(jaliScreen);
  // Crisp Architectural Concrete Vertical Sun-Fins framing the Terracotta Jali Veil
  for (let i = 0; i <= 5; i++) {
    const fy = yA - 0.8 + (i / 5) * (yE - yA - 1.6);
    const fin = new THREE.Mesh(new THREE.BoxGeometry(1.75, 22.0, 0.35), matConcrete);
    fin.position.set(wx(xW - 0.65), e1F + 11.0, wz(fy));
    fin.castShadow = true;
    f2.add(fin);
  }

  // =========================================================================
  // 5. ROOF SKY-RESORT (+34'-6") — KNIFE-EDGE ROOF PORTAL OVER 21' LOGGIA,
  //    BED 6 SKY PAVILION, 6-COL INFINITY POOL, DUAL SKYLIGHTS & SOLAR-WING
  // =========================================================================
  // Continuous Dramatic Roof Canopy Slab crowning the 21'-0" NE Loggia with Rich Burma Teak Soffit!
  const rfSlab = new THREE.Mesh(new THREE.BoxGeometry(coreW + 3.2, 0.95, yE - yA + 7.2), matWhiteStucco);
  rfSlab.position.set(wx(midX + 0.8), eRF + 0.48, wz((yA + yE) * 0.5));
  rfSlab.castShadow = true;
  rfSlab.receiveShadow = true;
  const rfTeakSoffit = new THREE.Mesh(new THREE.BoxGeometry(coreW + 2.6, 0.2, yE - yA + 6.6), matTeak);
  rfTeakSoffit.position.set(wx(midX + 0.8), eRF - 0.08, wz((yA + yE) * 0.5));
  const rfDarkTrim = new THREE.Mesh(new THREE.BoxGeometry(coreW + 3.35, 0.18, yE - yA + 7.35), matCharcoal);
  rfDarkTrim.position.set(wx(midX + 0.8), eRF + 0.96, wz((yA + yE) * 0.5));
  roof.add(rfSlab, rfTeakSoffit, rfDarkTrim);

  // Recessed Warm Downlights embedded inside the 21-ft NE Loggia Teak Ceiling!
  for (const [lx, ly] of [[xE - 1.2, yA - 1.2], [xE - 5.2, yA - 1.2], [xE - 1.2, yA + 2.6], [xE - 5.2, yA + 2.6]]) {
    const spot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.08, 12), matLedStrip);
    spot.position.set(wx(lx), eRF - 0.18, wz(ly));
    roof.add(spot);
  }

  addFramelessRailing(roof, xW - 0.5, yA - 3.4, xE + 2.2, yA - 3.4, eRF + 0.95, matRailingGlass, matCharcoal);
  addFramelessRailing(roof, xE + 2.2, yA - 3.4, xE + 2.2, yE + 3.4, eRF + 0.95, matRailingGlass, matCharcoal);
  addFramelessRailing(roof, xW - 0.5, yE + 3.4, xE + 2.2, yE + 3.4, eRF + 0.95, matRailingGlass, matCharcoal);

  // Bedroom 6 Sky-Pavilion (North Roof Setback) + High Glowing Clerestory Roof Ribbon Windows!
  const b6Y0 = yA + 3.2;
  const b6Y1 = yC + 0.5;
  const b6Body = new THREE.Mesh(new THREE.BoxGeometry(coreW - 1.8, 7.6, b6Y1 - b6Y0), matWhiteStucco);
  b6Body.position.set(wx(midX), eRF + 4.75, wz((b6Y0 + b6Y1) * 0.5));
  b6Body.castShadow = true;
  const b6ClerestoryGlow = new THREE.Mesh(new THREE.BoxGeometry(coreW - 2.2, 2.0, b6Y1 - b6Y0 - 0.4), matWarmInterior);
  b6ClerestoryGlow.position.set(wx(midX), eRF + 9.4, wz((b6Y0 + b6Y1) * 0.5));
  roof.add(b6Body, b6ClerestoryGlow);

  addMullionedGlassFacade(roof, midX, b6Y0 - 0.05, eRF + 0.95, coreW - 2.4, 9.5, false, 4, matCharcoal, matGlass);
  addMullionedGlassFacade(roof, midX, b6Y0 - 0.08, eRF + 8.5, coreW - 1.8, 2.0, false, 5, matCharcoal, matGlass);
  addMullionedGlassFacade(roof, xE - 0.9, (b6Y0 + b6Y1) * 0.5, eRF + 8.5, b6Y1 - b6Y0, 2.0, true, 4, matCharcoal, matGlass);

  // SOARING FLOATING KNIFE-EDGE BIFACIAL SOLAR-WING PARASOL ROOF (Cyclone-Bolted into RCC!)
  const wingTilt = THREE.MathUtils.degToRad(15.0);
  const wingGroup = new THREE.Group();
  wingGroup.position.set(wx(midX + 0.6), eRF + 12.8, wz((yA + yC) * 0.5 + 3.5));
  wingGroup.rotation.x = wingTilt;

  const wingCanopy = new THREE.Mesh(new THREE.BoxGeometry(coreW + 4.4, 0.45, 24.5), matWhiteStucco);
  wingCanopy.castShadow = true;
  const wingTeakUnder = new THREE.Mesh(new THREE.BoxGeometry(coreW + 3.8, 0.14, 23.9), matTeak);
  wingTeakUnder.position.y = -0.28;
  const wingRim = new THREE.Mesh(new THREE.BoxGeometry(coreW + 4.55, 0.16, 24.65), matCharcoal);
  wingRim.position.y = 0.24;
  wingGroup.add(wingCanopy, wingTeakUnder, wingRim);

  // 11 × 580W Bifacial Solar Array (6.38 kW) mounted cleanly ON TOP of the floating Solar-Wing!
  const pvCellMat = new THREE.MeshStandardMaterial({ color: 0x0f2c59, metalness: 0.72, roughness: 0.18 });
  const pvAluMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.2 });
  const pvW = (coreW + 1.2) / 6 - 0.35;
  for (let row = 0; row < 2; row++) {
    const nCols = row === 0 ? 6 : 5;
    const rowW = nCols * (pvW + 0.32) - 0.32;
    for (let c = 0; c < nCols; c++) {
      const lx = -rowW * 0.5 + (c + 0.5) * pvW + c * 0.32;
      const lz = -5.6 + row * 8.2;
      const pv = new THREE.Group();
      pv.add(
        new THREE.Mesh(new THREE.BoxGeometry(pvW, 0.14, 6.8), pvAluMat),
        new THREE.Mesh(new THREE.BoxGeometry(pvW - 0.24, 0.19, 6.55), pvCellMat)
      );
      pv.position.set(lx, 0.56, lz);
      pv.rotation.x = THREE.MathUtils.degToRad(8.5); // 15° canopy + 8.5° tilt rack = exact 23.5° Faridpur optimum!
      wingGroup.add(pv);
    }
  }
  roof.add(wingGroup);

  // Tapered Matte-Charcoal Architectural Steel Columns terminating flush beneath the teak soffit
  for (const [sx, sy, sh] of [
    [xW + 0.8, yA + 0.6, 13.6],
    [xE - 0.2, yA + 0.6, 13.6],
    [xW + 0.8, yC + 1.0, 9.6],
    [xE - 0.2, yC + 1.0, 9.6],
  ]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, sh, 10), matCharcoal);
    col.position.set(wx(sx), eRF + 0.95 + sh * 0.5, wz(sy));
    col.castShadow = true;
    roof.add(col);
  }

  // Dual Operable Monsoon Roof Skylight Windows (18" Overhanging Storm Hoods + Stainless Mesh)
  for (const [skX, skY, skW, skL] of [
    [(xW + xSp) * 0.5, (yC + yD) * 0.5 - 0.5, xSp - xW - 1.4, 6.0],
    [(xSp + xE) * 0.5, (yC + yD) * 0.5 - 0.5, xE - xSp - 1.8, 6.8],
  ]) {
    const curb = new THREE.Mesh(new THREE.BoxGeometry(skW, 1.35, skL), matConcrete);
    curb.position.set(wx(skX), eRF + 1.6, wz(skY));
    const skGlass = new THREE.Mesh(new THREE.BoxGeometry(skW + 0.3, 0.18, skL + 0.3), matGlass);
    skGlass.position.set(wx(skX), eRF + 2.75, wz(skY));
    skGlass.rotation.x = -0.14;
    const skHood = new THREE.Mesh(new THREE.BoxGeometry(skW + 2.2, 0.18, skL + 2.2), matCharcoal);
    skHood.position.set(wx(skX), eRF + 3.15, wz(skY));
    skHood.rotation.x = -0.14;
    skHood.castShadow = true;
    roof.add(curb, skGlass, skHood);
  }

  // 6-COLUMN GLASS-EDGE INFINITY ROOFTOP LAP POOL (Bay D-E) + TEAK SUN LOUNGE!
  const pSpec = state.geometry.pool_ft;
  const pCx = wx(xE - pSpec.w * 0.5 - 0.3);
  const pCz = wz(yD + 1.2 + pSpec.l * 0.5);
  const pDepth = 4.0;
  const poolFloorMat = new THREE.MeshStandardMaterial({ map: texPool, roughness: 0.25 });
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x0694a2,
    emissiveIntensity: 0.25,
    roughness: 0.06,
    metalness: 0.25,
    transparent: true,
    opacity: 0.72,
  });

  // Composite teak sun-deck & coping
  const sunDeck = new THREE.Mesh(new THREE.BoxGeometry(coreW + 1.8, 0.45, yE - yD + 4.4), matTeak);
  sunDeck.position.set(wx(midX + 0.6), eRF + 1.15, wz((yD + yE) * 0.5 + 0.4));
  sunDeck.receiveShadow = true;
  roof.add(sunDeck);

  // Pool basin floor + solid West/North coping + Crystal-Clear Laminated Acrylic Glass South & East Infinity Walls!
  const poolBasin = new THREE.Mesh(new THREE.BoxGeometry(pSpec.w, pDepth - 0.5, pSpec.l), poolFloorMat);
  poolBasin.position.set(pCx, eRF + 1.1 + (pDepth - 0.5) * 0.5, pCz);
  const pWallW = new THREE.Mesh(new THREE.BoxGeometry(0.8, pDepth, pSpec.l + 0.8), matConcrete);
  pWallW.position.set(pCx - pSpec.w * 0.5 - 0.3, eRF + 1.1 + pDepth * 0.5, pCz);
  const pWallN = new THREE.Mesh(new THREE.BoxGeometry(pSpec.w + 0.8, pDepth, 0.8), matConcrete);
  pWallN.position.set(pCx, eRF + 1.1 + pDepth * 0.5, pCz - pSpec.l * 0.5 - 0.3);
  const acrylicE = new THREE.Mesh(new THREE.BoxGeometry(0.24, pDepth - 0.3, pSpec.l + 0.1), matRailingGlass);
  acrylicE.position.set(pCx + pSpec.w * 0.5 + 0.1, eRF + 1.1 + pDepth * 0.5, pCz);
  const acrylicS = new THREE.Mesh(new THREE.BoxGeometry(pSpec.w + 0.1, pDepth - 0.3, 0.24), matRailingGlass);
  acrylicS.position.set(pCx, eRF + 1.1 + pDepth * 0.5, pCz + pSpec.l * 0.5 + 0.1);
  const poolWaterMesh = new THREE.Mesh(new THREE.BoxGeometry(pSpec.w - 0.1, 0.28, pSpec.l - 0.1), waterMat);
  poolWaterMesh.position.set(pCx, eRF + 1.1 + pDepth - 0.25, pCz);
  roof.add(poolBasin, pWallW, pWallN, acrylicE, acrylicS, poolWaterMesh);

  // Two Minimalist Sun-Loungers beside the Rooftop Pool!
  for (const lx of [xW + 2.8, xW + 6.4]) {
    const base = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.55, 5.4), matTeak);
    base.position.set(wx(lx), eRF + 1.65, wz(yD - 0.6));
    const cushion = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.32, 5.1), matWhiteStucco);
    cushion.position.set(wx(lx), eRF + 2.08, wz(yD - 0.6));
    roof.add(base, cushion);
  }

  addArchitecturalPlanter(roof, midX + 0.4, yA - 2.4, eRF + 0.95, coreW * 0.78, false, true);
  addArchitecturalPlanter(roof, xW + 0.8, (yD + yE) * 0.5, eRF + 1.2, 8.5, true, true);

  root.add(gf, f1, f2, roof);

  // =========================================================================
  // 6. STRUCTURAL X-RAY SKELETON (EXACT 13-COLUMN HYBRID SEISMIC FRAME)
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
    const hFt = col.grid === 'A' || col.grid === 'B' || col.grid === 'C' ? eRF + 11.5 : eRF + 1.0;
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
    slidingGateMesh,
    gateClosedX,
    gateOpenX,
    louverPanels,
    enclosureMaterials,
    poolWaterMesh,
  };
}
