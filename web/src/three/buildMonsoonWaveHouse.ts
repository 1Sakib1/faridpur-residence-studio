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
  cutawayShells: THREE.Object3D[];
  stairsGroup: THREE.Group;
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
  ctx.fillStyle = 'rgba(12, 18, 28, 0.82)';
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
  const fA = new THREE.MeshStandardMaterial({ color: 0x265f3e, roughness: 0.68, side: THREE.DoubleSide });
  const fB = new THREE.MeshStandardMaterial({ color: 0x3b8155, roughness: 0.65, side: THREE.DoubleSide });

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

/** Realistic broad-canopy mango / shade tree */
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

/** Floor slab builder supporting MULTIPLE actual architectural cutouts (Stairwell + 21'-0" Open-Ceiling TV Lounge Void!) */
function buildFloorSlabWithCutouts(
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  thick: number,
  elevBottom: number,
  mat: THREE.Material,
  holes: { hx0: number; hx1: number; hy0: number; hy1: number }[] = []
): THREE.Mesh {
  const lx0 = wx(x0);
  const lx1 = wx(x1);
  const lz0 = wz(y0);
  const lz1 = wz(y1);

  const s = new THREE.Shape();
  s.moveTo(lx0, lz0);
  s.lineTo(lx1, lz0);
  s.lineTo(lx1, lz1);
  s.lineTo(lx0, lz1);
  s.closePath();

  for (const hole of holes) {
    const h = new THREE.Path();
    h.moveTo(wx(hole.hx0), wz(hole.hy0));
    h.lineTo(wx(hole.hx0), wz(hole.hy1));
    h.lineTo(wx(hole.hx1), wz(hole.hy1));
    h.lineTo(wx(hole.hx1), wz(hole.hy0));
    h.closePath();
    s.holes.push(h);
  }

  const geo = new THREE.ExtrudeGeometry(s, { depth: thick, bevelEnabled: false, curveSegments: 12 });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = Math.PI / 2;
  mesh.position.y = elevBottom + thick;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * EXTENDED AESTHETIC SCULPTURAL CURVED BALCONY BOWL (v9.0 — 5'-6" deep front terrace!)
 * Features sweeping Bezier concrete amphitheater rim, glowing warm Burma-teak curved soffit + recessed LED cove,
 * frameless tinted low-iron glass balustrade with architectural warm-bronze top handrail,
 * lush fanned tropical ferns/ivy (zero cartoon blobs!), and optional teak outdoor lounge furniture!
 */
function buildOrganicCurvedBalconyBowl(
  pts2D: [number, number][],
  outerCurvePts: [number, number][],
  elevBottom: number,
  matConcrete: THREE.Material,
  matTeak: THREE.Material,
  matBronze: THREE.Material,
  matGlassRail: THREE.Material,
  matLed: THREE.Material,
  withBlooms = true
): THREE.Group {
  const g = new THREE.Group();

  // 1. Sculpted Organic Curved Slab (smooth Bezier-sampled curve)
  const shape = new THREE.Shape();
  const basePts = pts2D.map(([x, y]) => new THREE.Vector2(wx(x), wz(y)));
  shape.moveTo(basePts[0].x, basePts[0].y);
  for (let i = 1; i < basePts.length; i++) {
    shape.lineTo(basePts[i].x, basePts[i].y);
  }
  shape.closePath();

  const slabGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.92, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 2 });
  const slabMesh = new THREE.Mesh(slabGeo, matConcrete);
  slabMesh.rotation.x = Math.PI / 2;
  slabMesh.position.y = elevBottom + 0.92;
  slabMesh.castShadow = true;
  slabMesh.receiveShadow = true;
  g.add(slabMesh);

  // Rich Seasoned Burma-Teak Slatted Curved Underside Soffit (glows golden from street!)
  const soffitGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.14, bevelEnabled: false });
  const soffitMesh = new THREE.Mesh(soffitGeo, matTeak);
  soffitMesh.rotation.x = Math.PI / 2;
  soffitMesh.position.y = elevBottom + 0.06;
  soffitMesh.scale.set(0.95, 0.95, 1.0);
  g.add(soffitMesh);

  // 2. Curved Board-Formed Concrete Planter Rim + Frameless Low-Iron Glass Guardrail + Architectural Bronze Handrail + Recessed LED Cove!
  const curve3D = new THREE.CatmullRomCurve3(
    outerCurvePts.map(([x, y]) => new THREE.Vector3(wx(x), elevBottom + 0.92, wz(y)))
  );
  const railCurve = new THREE.CatmullRomCurve3(
    outerCurvePts.map(([x, y]) => new THREE.Vector3(wx(x), elevBottom + 3.85, wz(y)))
  );
  const coveCurve = new THREE.CatmullRomCurve3(
    outerCurvePts.map(([x, y]) => new THREE.Vector3(wx(x), elevBottom + 0.08, wz(y)))
  );
  g.add(
    new THREE.Mesh(new THREE.TubeGeometry(railCurve, 40, 0.075, 8, false), matBronze),
    new THREE.Mesh(new THREE.TubeGeometry(coveCurve, 40, 0.055, 6, false), matLed)
  );

  const rimSteps = 44;
  const sampled = curve3D.getPoints(rimSteps);
  const soilMat = new THREE.MeshStandardMaterial({ color: 0x382a1e, roughness: 0.98 });
  const fernDark = new THREE.MeshStandardMaterial({ color: 0x1f5934, roughness: 0.72, side: THREE.DoubleSide });
  const fernMid = new THREE.MeshStandardMaterial({ color: 0x357d49, roughness: 0.68, side: THREE.DoubleSide });
  const fernBright = new THREE.MeshStandardMaterial({ color: 0x52a15e, roughness: 0.65, side: THREE.DoubleSide });
  const bloomMat = new THREE.MeshStandardMaterial({ color: 0xd9467b, roughness: 0.6, side: THREE.DoubleSide });

  const tuftGeo = new THREE.DodecahedronGeometry(0.42, 0);
  const drapeGeo = new THREE.DodecahedronGeometry(0.24, 0);
  const bloomGeo = new THREE.DodecahedronGeometry(0.16, 0);

  for (let i = 0; i < rimSteps; i++) {
    const pA = sampled[i];
    const pB = sampled[i + 1];
    const segLen = pA.distanceTo(pB);
    const mid = new THREE.Vector3().addVectors(pA, pB).multiplyScalar(0.5);
    const ang = -Math.atan2(pB.z - pA.z, pB.x - pA.x);

    // Silky-smooth curved board-formed concrete crescent planter bowl rim (matching reference photo!)
    const rim = new THREE.Mesh(new THREE.BoxGeometry(segLen + 0.16, 1.85, 0.96), matConcrete);
    rim.position.set(mid.x, elevBottom + 0.92 + 0.92, mid.z);
    rim.rotation.y = ang;
    rim.castShadow = true;
    rim.receiveShadow = true;
    g.add(rim);

    // Curved Frameless Tinted Glass Balustrade rising cleanly above planter rim to bronze top rail!
    const glassSeg = new THREE.Mesh(new THREE.BoxGeometry(segLen + 0.05, 1.28, 0.08), matGlassRail);
    glassSeg.position.set(mid.x, elevBottom + 2.6 + 0.64, mid.z);
    glassSeg.rotation.y = ang;
    g.add(glassSeg);

    if (i % 2 === 0) {
      const soil = new THREE.Mesh(new THREE.BoxGeometry(segLen * 1.9, 0.22, 0.66), soilMat);
      soil.position.set(mid.x, elevBottom + 2.52, mid.z);
      soil.rotation.y = ang;
      g.add(soil);
    }

    // Sleek minimal bronze mullions every 6 segments
    if (i % 6 === 0 || i === rimSteps - 1) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.32, 6), matBronze);
      post.position.set(pA.x, elevBottom + 3.22, pA.z);
      g.add(post);
    }

    // Lush sculpted botanical planter canopy + delicate organic lip drapes (zero spiky vertical boxes!)
    const nx = -Math.sin(ang);
    const nz = -Math.cos(ang);
    const matL = i % 3 === 0 ? fernDark : i % 3 === 1 ? fernMid : fernBright;
    if (i % 2 === 0) {
      const tuft = new THREE.Mesh(tuftGeo, matL);
      const sx = 1.0 + ((i * 3) % 4) * 0.18;
      const sy = 0.72 + ((i * 5) % 4) * 0.16;
      tuft.scale.set(sx, sy, 0.92);
      tuft.position.set(mid.x, elevBottom + 2.86, mid.z);
      tuft.rotation.set(0.2 * (i % 3), ang + i * 0.7, 0.15);
      g.add(tuft);
    }
    if (i % 3 === 0) {
      for (let d = 0; d < 2; d++) {
        const dr = new THREE.Mesh(drapeGeo, d === 0 ? fernBright : fernMid);
        dr.scale.set(1.05, 0.85 + d * 0.35, 0.85);
        dr.position.set(
          mid.x + nx * 0.44,
          elevBottom + 2.48 - d * 0.36,
          mid.z + nz * 0.44
        );
        dr.rotation.set(0.2, ang + d * 0.9, 0.15);
        g.add(dr);
      }
    }
    if (withBlooms && i % 5 === 1) {
      const fl = new THREE.Mesh(bloomGeo, bloomMat);
      fl.position.set(mid.x + nx * 0.18, elevBottom + 3.12, mid.z + nz * 0.18);
      g.add(fl);
    }
  }
  return g;
}

/** Modern Outdoor Teak & Bouclé Lounge Set for Extended 5'-6" Front Terraces */
function addTerraceLoungeSet(
  parent: THREE.Group,
  cxFt: number,
  cyFt: number,
  elev: number,
  matTeak: THREE.Material,
  matCushion: THREE.Material,
  matStone: THREE.Material
) {
  const g = new THREE.Group();
  for (const dx of [-2.4, 2.4]) {
    const chairBase = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.85, 2.3), matTeak);
    chairBase.position.set(dx, 0.45, 0);
    const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.45, 2.1), matCushion);
    chairSeat.position.set(dx, 1.08, 0);
    const chairBack = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.15, 0.42), matCushion);
    chairBack.position.set(dx, 1.65, 0.82);
    g.add(chairBase, chairSeat, chairBack);
  }
  const tbl = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.0, 1.25, 16), matStone);
  tbl.position.set(0, 0.63, -0.15);
  g.add(tbl);
  g.position.set(wx(cxFt), elev, wz(cyFt));
  parent.add(g);
}

/**
 * P1-EXACT TWIN-LEGGED MONOLITHIC CURVED CONCRETE CARPORT ARCH (Matching approved P1 photo 1:1!)
 * - Front 4'-10" portal features symmetric sculpted curved board-formed concrete arch legs on BOTH West & East!
 * - Behind the front portal (where car doors actually open, y = 7.4 -> 22.0), the East side opens 100% WIDE OPEN
 *   onto the flush granite stepping-stone walkway so the Family Sedan's East door still gets 64" unobstructed RHD swing!
 */
function buildCurvedCarportShell(
  xWestFt: number,
  xEastFt: number,
  yNorthFt: number,
  ySouthFt: number,
  heightFt: number,
  baseElev: number,
  matConcrete: THREE.Material,
  matTeak: THREE.Material,
  matLed: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  const w = xEastFt - xWestFt;
  const totalDepth = ySouthFt - yNorthFt;
  const portalDepth = 4.6;
  const rearDepth = Math.max(4.0, totalDepth - portalDepth);
  const r = 4.1;
  const wallT = 1.2;
  const roofT = 1.22;

  // 1. FRONT SYMMETRIC TWIN-LEGGED CURVED CONCRETE U-ARCH PORTAL (Exact P1 silhouette!)
  const frontShape = new THREE.Shape();
  frontShape.moveTo(0, 0);
  frontShape.lineTo(0, heightFt - r);
  frontShape.quadraticCurveTo(0, heightFt, r, heightFt);
  frontShape.lineTo(w - r, heightFt);
  frontShape.quadraticCurveTo(w, heightFt, w, heightFt - r);
  frontShape.lineTo(w, 0);
  frontShape.lineTo(w - wallT - 0.5, 0);
  frontShape.lineTo(w - wallT, heightFt - roofT - r * 0.72);
  frontShape.quadraticCurveTo(w - wallT, heightFt - roofT, w - wallT - r * 0.72, heightFt - roofT);
  frontShape.lineTo(wallT + r * 0.72, heightFt - roofT);
  frontShape.quadraticCurveTo(wallT, heightFt - roofT, wallT, heightFt - roofT - r * 0.72);
  frontShape.lineTo(wallT + 0.5, 0);
  frontShape.closePath();

  const frontGeo = new THREE.ExtrudeGeometry(frontShape, {
    depth: portalDepth,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.08,
    bevelSegments: 2,
    curveSegments: 24,
  });
  const frontArch = new THREE.Mesh(frontGeo, matConcrete);
  frontArch.position.set(wx(xWestFt), baseElev, wz(yNorthFt));
  frontArch.castShadow = true;
  frontArch.receiveShadow = true;
  g.add(frontArch);

  // 2. REAR VAULT (Open on East side behind y = yNorth + 4.6 so Sedan doors swing 100% freely over granite walkway!)
  const rearShape = new THREE.Shape();
  rearShape.moveTo(0, 0);
  rearShape.lineTo(0, heightFt - r);
  rearShape.quadraticCurveTo(0, heightFt, r, heightFt);
  rearShape.lineTo(w, heightFt);
  rearShape.lineTo(w, heightFt - roofT);
  rearShape.lineTo(wallT + r * 0.72, heightFt - roofT);
  rearShape.quadraticCurveTo(wallT, heightFt - roofT, wallT, heightFt - roofT - r * 0.72);
  rearShape.lineTo(wallT + 0.5, 0);
  rearShape.closePath();

  const rearGeo = new THREE.ExtrudeGeometry(rearShape, {
    depth: rearDepth,
    bevelEnabled: false,
    curveSegments: 24,
  });
  const rearVault = new THREE.Mesh(rearGeo, matConcrete);
  rearVault.position.set(wx(xWestFt), baseElev, wz(yNorthFt + portalDepth));
  rearVault.castShadow = true;
  rearVault.receiveShadow = true;
  g.add(rearVault);

  // Warm slatted Burma-teak ceiling soffit + recessed warm linear LEDs inside carport arch
  const soffitW = w - wallT * 2 - 2.6;
  const soffit = new THREE.Mesh(new THREE.BoxGeometry(soffitW, 0.16, totalDepth - 1.2), matTeak);
  soffit.position.set(wx(xWestFt + w * 0.5), baseElev + heightFt - roofT - 0.05, wz((yNorthFt + ySouthFt) * 0.5));
  g.add(soffit);
  for (const frac of [-0.25, 0.25]) {
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, totalDepth - 3.0), matLed);
    led.position.set(wx(xWestFt + w * 0.5 + soffitW * frac), baseElev + heightFt - roofT - 0.14, wz((yNorthFt + ySouthFt) * 0.5));
    g.add(led);
  }
  return g;
}

/**
 * P1-EXACT SCULPTURAL FRONT FACADE ENGINE (100% Matched to Approved P1 Hero Photograph!)
 * Combines:
 *   1. Continuous S-curve perforated red terracotta brick jali ribbon:
 *        - Horizontal West carport-top parapet (1F West -> Center)
 *        - Smooth diagonal S-curve sweep upward-left (1F -> 2F -> 3F)
 *        - Horizontal East roof crown crest parapet (3F East)
 *   2. Monolithic board-formed concrete concave arched balcony portals framing the East 1F & 2F balconies
 *      with warm slatted Burma-teak curved soffits, linear warm LED coves, frameless glass railings & cascading ferns!
 *   3. Nested West 2F curved-cove balcony tucked cleanly into the upper-right cradle of the S-curve!
 */
function buildP1SculpturalFrontFacade(
  xW: number,
  xE: number,
  yGridA: number,
  e1F: number,
  e2F: number,
  eRF: number,
  matConcrete: THREE.Material,
  matBrick: THREE.Material,
  matBrickDark: THREE.Material,
  matTeak: THREE.Material,
  matGlassRail: THREE.Material,
  matBronze: THREE.Material,
  matLed: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  const yFront = yGridA - 3.6; // Exact front alignment flush with the curved carport arch!
  const balcDepth = yGridA - yFront; // 3.6 ft deep recessed arched balconies
  const xWestEdge = xW - 1.45; // Aligns cleanly with the outer West leg of the carport arch!
  const xEastEdge = xE + 0.35;
  const fullW = xEastEdge - xWestEdge;

  // --- 1. CONTINUOUS S-CURVE PERFORATED RED TERRACOTTA BRICK JALI RIBBON (82 courses, 1:1 P1 Silhouette!) ---
  const elevStart = e1F + 0.05;
  const elevEnd = eRF + 4.15;
  const totalH = elevEnd - elevStart;
  const courses = 82;
  const courseH = totalH / courses;

  // Exact 1:1 P1 Brick Ribbon S-Curve:
  // Viewing from North street: xWestEdge (frac 0.0) = FAR RIGHT, xEastEdge (frac 1.0) = FAR LEFT!
  // Bottom-Right horizontal parapet (1F carport top) -> crisp concave turn -> sweeping S-curve -> Top-Left horizontal crest (3F East)!
  const getBrickSpan = (elev: number): [number, number] => {
    // 1. RIGHT/WEST EDGE (0.0 at far right): flat across entire 1F carport parapet (e1F -> e1F + 3.5), then sweeps up-left!
    let rightFrac = 0.0;
    if (elev <= e1F + 3.5) {
      rightFrac = 0.0;
    } else if (elev < e1F + 6.8) {
      const te = (elev - (e1F + 3.5)) / 3.3;
      rightFrac = 0.34 * (1 - Math.pow(1 - te, 2.2));
    } else if (elev < eRF + 0.2) {
      const s = (elev - (e1F + 6.8)) / (eRF + 0.2 - (e1F + 6.8));
      const ss = s * s * (3 - 2 * s);
      rightFrac = 0.34 + 0.16 * ss;
    } else {
      rightFrac = 0.50;
    }

    // 2. LEFT/EAST EDGE (1.0 at far left): starts at carport left leg (~0.52), hugs 1F & 2F concrete arches, flares smoothly to 1.0 at 3F crest!
    let leftFrac = 0.52;
    if (elev < eRF - 3.2) {
      const s2 = Math.max(0, (elev - elevStart) / (eRF - 3.2 - elevStart));
      const ss2 = s2 * s2 * (3 - 2 * s2);
      leftFrac = 0.52 + 0.19 * ss2;
    } else if (elev < eRF + 0.3) {
      const tt = (elev - (eRF - 3.2)) / 3.5;
      leftFrac = 0.71 + 0.29 * Math.pow(tt, 0.72);
    } else {
      leftFrac = 1.0;
    }
    return [xWestEdge + rightFrac * fullW, xWestEdge + leftFrac * fullW];
  };

  for (let i = 0; i < courses; i++) {
    const cy = elevStart + (i + 0.5) * courseH;
    const [x0, x1] = getBrickSpan(cy);
    const spanW = x1 - x0;
    if (spanW < 1.0) continue;

    const pitch = 0.84;
    const nBricks = Math.max(3, Math.floor(spanW / pitch));
    const actualPitch = spanW / nBricks;
    const stagger = (i % 2) * (actualPitch * 0.48);
    const solidW = actualPitch * 0.72; // 28% open breathing terracotta jali perforations!

    for (let b = 0; b < nBricks; b++) {
      const bx0 = x0 + b * actualPitch + (b === 0 ? 0 : stagger * 0.45);
      const bx1 = Math.min(x1, bx0 + solidW);
      const bw = bx1 - bx0;
      if (bw < 0.15) continue;
      const brick = new THREE.Mesh(
        new THREE.BoxGeometry(bw, courseH * 0.84, 0.72),
        (i + b) % 5 === 0 ? matBrickDark : matBrick
      );
      brick.position.set(wx((bx0 + bx1) * 0.5), cy, wz(yFront - 0.12));
      brick.castShadow = true;
      brick.receiveShadow = true;
      g.add(brick);
    }
  }

  // (3F far-right return brick accent attached on roof group so 2F dollhouse slice stays spotless!)

  // --- 2. SMOOTH BOARD-FORMED CONCRETE EAST ARCHED PORTAL FRAMES (1F & 2F — 100% Exposed & Framing the S-Curve!) ---
  const fernDark = new THREE.MeshStandardMaterial({ color: 0x1f5934, roughness: 0.74 });
  const fernBright = new THREE.MeshStandardMaterial({ color: 0x459452, roughness: 0.68 });
  const tuftGeo = new THREE.DodecahedronGeometry(0.42, 0);

  // Build crisp concave quarter-arch concrete frames for BOTH 1F (e1F -> e2F) and 2F (e2F -> eRF) on Left/East side!
  for (const [fBot, fTop, xArchStart] of [[e1F, e2F, xWestEdge + fullW * 0.52], [e2F, eRF, xWestEdge + fullW * 0.61]] as [number, number, number][]) {
    const fH = fTop - fBot;
    const bayW = xEastEdge - xArchStart;

    // Floor Slab Balcony Projection (flush across East portal!)
    const balcSlab = new THREE.Mesh(new THREE.BoxGeometry(bayW + 0.4, 0.96, balcDepth + 0.3), matConcrete);
    balcSlab.position.set(wx((xArchStart + xEastEdge) * 0.5), fBot + 0.48, wz(yFront + balcDepth * 0.5));
    balcSlab.castShadow = true;
    balcSlab.receiveShadow = true;
    g.add(balcSlab);

    // Crisp Board-Formed Concrete East Corner Side Frame Wall
    const eastSideFrame = new THREE.Mesh(new THREE.BoxGeometry(0.96, fH, balcDepth + 0.3), matConcrete);
    eastSideFrame.position.set(wx(xEastEdge - 0.48), fBot + fH * 0.5, wz(yFront + balcDepth * 0.5));
    eastSideFrame.castShadow = true;
    g.add(eastSideFrame);

    // Sculpted Concave Quarter-Arch Concrete Eyebrow Portal curving smoothly down into the terracotta S-curve!
    const archR = Math.min(4.8, bayW * 0.56);
    const archShape = new THREE.Shape();
    archShape.moveTo(0, 0);
    archShape.lineTo(0, fH);
    archShape.lineTo(bayW, fH);
    archShape.lineTo(bayW, fH - 1.05);
    archShape.lineTo(archR + 0.95, fH - 1.05);
    archShape.quadraticCurveTo(0.95, fH - 1.05, 0.95, fH - 1.05 - archR);
    archShape.lineTo(0.95, 0);
    archShape.closePath();

    const archGeo = new THREE.ExtrudeGeometry(archShape, {
      depth: balcDepth + 0.1,
      bevelEnabled: true,
      bevelSize: 0.05,
      bevelThickness: 0.05,
      bevelSegments: 2,
      curveSegments: 28,
    });
    const archMesh = new THREE.Mesh(archGeo, matConcrete);
    archMesh.position.set(wx(xArchStart), fBot, wz(yFront - 0.02));
    archMesh.castShadow = true;
    archMesh.receiveShadow = true;
    g.add(archMesh);

    // Glowing Warm Slatted Burma-Teak Ceiling Soffit + Recessed Linear Warm LED Strip under each Arched Portal!
    const teakCeil = new THREE.Mesh(new THREE.BoxGeometry(bayW - 1.8, 0.14, balcDepth - 0.4), matTeak);
    teakCeil.position.set(wx((xArchStart + xEastEdge) * 0.5 + 0.3), fTop - 1.02, wz(yFront + balcDepth * 0.5));
    const ledCove = new THREE.Mesh(new THREE.BoxGeometry(bayW - 2.4, 0.08, 0.16), matLed);
    ledCove.position.set(wx((xArchStart + xEastEdge) * 0.5 + 0.3), fTop - 1.12, wz(yFront + 0.55));
    g.add(teakCeil, ledCove);

    // Frameless Crystal-Clear Glass Balustrade + Slim Dark Bronze Top Rail
    const railW = bayW - 1.9;
    const glassRail = new THREE.Mesh(new THREE.BoxGeometry(railW, 3.1, 0.09), matGlassRail);
    glassRail.position.set(wx((xArchStart + xEastEdge) * 0.5 + 0.15), fBot + 0.92 + 1.55, wz(yFront + 0.25));
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(railW, 0.1, 0.14), matBronze);
    topBar.position.set(wx((xArchStart + xEastEdge) * 0.5 + 0.15), fBot + 0.92 + 3.12, wz(yFront + 0.25));
    g.add(glassRail, topBar);

    // Lush Cascading Green Ferns tucked cleanly along the straight balcony slab edge (just like P1!)
    const nFerns = 12;
    for (let f = 0; f < nFerns; f++) {
      const fx = xArchStart + 1.1 + (f / (nFerns - 1)) * (railW - 0.4);
      const tuft = new THREE.Mesh(tuftGeo, f % 2 === 0 ? fernDark : fernBright);
      tuft.scale.set(1.15, 0.95 + (f % 3) * 0.25, 0.88);
      tuft.position.set(wx(fx), fBot + 0.92 + ((f % 2) * 0.28), wz(yFront - 0.05));
      g.add(tuft);
    }
  }

  // --- 3. RIGHT (WEST) 1F CARPORT-TOP SHADED TERRACE DECK & 2F NESTED CURVED-COVE BALCONY (Exact P1 Right Wing!) ---
  const westWingW = fullW * 0.46;
  // 1F Recessed Carport-Top Deck behind the Horizontal Red Brick Parapet
  const f1WestDeck = new THREE.Mesh(new THREE.BoxGeometry(westWingW, 0.85, balcDepth + 0.3), matConcrete);
  f1WestDeck.position.set(wx(xWestEdge + westWingW * 0.5), e1F + 0.42, wz(yFront + balcDepth * 0.5));
  g.add(f1WestDeck);

  // 2F Nested Curved-Cove Balcony (Right/West wing, tucked into the S-curve cradle!)
  const f2WestDeck = new THREE.Mesh(new THREE.BoxGeometry(westWingW, 0.88, balcDepth + 0.2), matConcrete);
  f2WestDeck.position.set(wx(xWestEdge + westWingW * 0.5), e2F + 0.44, wz(yFront + balcDepth * 0.5 + 0.1));
  const f2WestRail = new THREE.Mesh(new THREE.BoxGeometry(westWingW - 1.2, 3.1, 0.09), matGlassRail);
  f2WestRail.position.set(wx(xWestEdge + westWingW * 0.5), e2F + 0.88 + 1.55, wz(yFront + 0.35));
  const f2WestTop = new THREE.Mesh(new THREE.BoxGeometry(westWingW - 1.2, 0.1, 0.14), matBronze);
  f2WestTop.position.set(wx(xWestEdge + westWingW * 0.5), e2F + 0.88 + 3.12, wz(yFront + 0.35));
  const f2WestTeak = new THREE.Mesh(new THREE.BoxGeometry(westWingW - 0.6, 0.14, balcDepth - 0.3), matTeak);
  f2WestTeak.position.set(wx(xWestEdge + westWingW * 0.5), eRF - 0.12, wz(yFront + balcDepth * 0.5 + 0.1));
  const f2WestLed = new THREE.Mesh(new THREE.BoxGeometry(westWingW - 1.2, 0.08, 0.16), matLed);
  f2WestLed.position.set(wx(xWestEdge + westWingW * 0.5), eRF - 0.22, wz(yFront + 0.65));
  // West vertical concrete edge column tying 2F cove cleanly to 3F crescent!
  const westEdgeCol = new THREE.Mesh(new THREE.BoxGeometry(0.9, eRF - e1F, 1.4), matConcrete);
  westEdgeCol.position.set(wx(xW + 0.45), (e1F + eRF) * 0.5, wz(yFront + 0.8));
  g.add(f2WestDeck, f2WestRail, f2WestTop, f2WestTeak, f2WestLed, westEdgeCol);

  return g;
}

/**
 * SCULPTURAL FOLDED-STEEL "RIBBON / HARP" STAIRCASE (Inspired directly by Sakib's 2 uploaded photos:
 * "Escalera en Cinta / en Arpa" & "ISMOS Arquitectura Ribbon Staircase"!)
 * Each floating steel C-ribbon tread curves seamlessly with a smooth elbow fillet into a gleaming
 * floor-to-ceiling vertical steel HARP suspension rod + warm Burma teak tread inlay + subtle under-step LED glow!
 */
function buildRibbonHarpStairFlight(
  xWestFt: number,
  xEastFt: number,
  yNorthFt: number,
  ySouthFt: number,
  elevBottom: number,
  storyH: number,
  matRibbonSteel: THREE.Material,
  matTeakInlay: THREE.Material,
  matLed: THREE.Material,
  matHarpRod: THREE.Material,
  flipDirection = true
): THREE.Group {
  const g = new THREE.Group();
  // Exact BNBC straight 4'-0" Ribbon/Harp flight: 18 risers @ 7.0" (10'-6"), 17 treads @ 10.0" (14'-2" exact run!)
  const clearW = xEastFt - xWestFt;
  const treadW = Math.min(3.55, Math.max(3.1, clearW - 0.35));
  const cx = (xWestFt + xEastFt) * 0.5;
  const steps = 18;
  const runLen = ySouthFt - yNorthFt - 0.6;
  const riserH = storyH / steps;
  const treadD = runLen / steps;

  for (let s = 0; s < steps; s++) {
    const ty = elevBottom + (s + 0.85) * riserH;
    const tz = flipDirection
      ? ySouthFt - 0.3 - (s + 0.5) * treadD
      : yNorthFt + 0.3 + (s + 0.5) * treadD;

    const ribbonTread = new THREE.Mesh(new THREE.BoxGeometry(treadW, 0.16, treadD + 0.12), matRibbonSteel);
    ribbonTread.position.set(wx(cx), ty, wz(tz));
    ribbonTread.castShadow = true;
    ribbonTread.receiveShadow = true;

    const teakPad = new THREE.Mesh(new THREE.BoxGeometry(treadW - 0.3, 0.08, treadD - 0.06), matTeakInlay);
    teakPad.position.set(wx(cx), ty + 0.1, wz(tz));

    const stepLed = new THREE.Mesh(new THREE.BoxGeometry(treadW - 0.45, 0.05, 0.1), matLed);
    stepLed.position.set(wx(cx), ty - 0.09, wz(tz + (flipDirection ? treadD * 0.34 : -treadD * 0.34)));

    const harpX = cx + treadW * 0.5 + 0.05;
    const elbow = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, treadD + 0.1, 10), matRibbonSteel);
    elbow.rotation.x = Math.PI / 2;
    elbow.position.set(wx(harpX), ty + 0.08, wz(tz));

    const topCeilingY = elevBottom + storyH + 0.35;
    const rodH = Math.max(0.8, topCeilingY - ty);
    const harpRod = new THREE.Mesh(new THREE.BoxGeometry(0.08, rodH, 0.22), matHarpRod);
    harpRod.position.set(wx(harpX + 0.05), ty + rodH * 0.5, wz(tz));
    harpRod.castShadow = true;

    const ceilingArm = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.11, 0.22), matRibbonSteel);
    ceilingArm.position.set(wx(harpX + 0.48), topCeilingY - 0.06, wz(tz));

    g.add(ribbonTread, teakPad, stepLed, elbow, harpRod, ceilingArm);
  }
  return g;
}

/** Realistic 3D Bedroom Furniture Suite (King/Queen Bed, Pillows, Nightstands & Recessed Credenza) */
function addBedroomFurniture(
  parent: THREE.Group,
  cxFt: number,
  cyFt: number,
  elev: number,
  headWall: 'west' | 'east' | 'south' | 'north',
  isMaster: boolean,
  matTeak: THREE.Material,
  matLinen: THREE.Material,
  matAccent: THREE.Material,
  matWardrobe: THREE.Material
) {
  const g = new THREE.Group();
  const bw = isMaster ? 6.6 : 5.6;
  const bl = 7.0;

  const base = new THREE.Mesh(new THREE.BoxGeometry(bw, 1.0, bl), matTeak);
  base.position.y = 0.5;
  const mattress = new THREE.Mesh(new THREE.BoxGeometry(bw - 0.25, 0.85, bl - 0.25), matLinen);
  mattress.position.y = 1.35;
  const throwBlanket = new THREE.Mesh(new THREE.BoxGeometry(bw - 0.2, 0.9, bl * 0.42), matAccent);
  throwBlanket.position.set(0, 1.36, bl * 0.22);
  const headboard = new THREE.Mesh(new THREE.BoxGeometry(bw + 2.0, 3.8, 0.35), matTeak);
  headboard.position.set(0, 1.9, -bl * 0.5 - 0.15);
  for (const px of [-bw * 0.24, bw * 0.24]) {
    const pillow = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.36, 0.42, 1.25), matLinen);
    pillow.position.set(px, 1.95, -bl * 0.34);
    g.add(pillow);
  }
  for (const sx of [-1, 1]) {
    const ns = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.55, 1.35), matTeak);
    ns.position.set(sx * (bw * 0.5 + 0.95), 0.78, -bl * 0.38);
    g.add(ns);
  }
  const credenza = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.2, 4.8), matWardrobe);
  credenza.position.set(-bw * 0.5 - 1.2, 1.1, 0.6);
  g.add(base, mattress, throwBlanket, headboard, credenza);

  g.position.set(wx(cxFt), elev, wz(cyFt));
  if (headWall === 'west') g.rotation.y = Math.PI / 2;
  else if (headWall === 'east') g.rotation.y = -Math.PI / 2;
  else if (headWall === 'south') g.rotation.y = Math.PI;
  parent.add(g);
}

/** Realistic 3D Bathroom Fixtures */
function addBathroomFixtures(
  parent: THREE.Group,
  x0: number,
  y0: number,
  w: number,
  h: number,
  elev: number,
  matStone: THREE.Material,
  matWhite: THREE.Material,
  matGlass: THREE.Material
) {
  const g = new THREE.Group();
  const vanity = new THREE.Mesh(new THREE.BoxGeometry(1.7, 2.7, Math.min(3.6, h * 0.45)), matStone);
  vanity.position.set(wx(x0 + 0.95), elev + 1.35, wz(y0 + h * 0.3));
  const basin = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.5, 0.45, 12), matWhite);
  basin.position.set(wx(x0 + 0.95), elev + 2.85, wz(y0 + h * 0.3));
  const wc = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.5, 2.0), matWhite);
  wc.position.set(wx(x0 + w - 1.0), elev + 0.75, wz(y0 + h * 0.25));
  const showerGlass = new THREE.Mesh(new THREE.BoxGeometry(w * 0.56, 6.8, 0.1), matGlass);
  showerGlass.position.set(wx(x0 + w * 0.32), elev + 3.4, wz(y0 + h * 0.62));
  g.add(vanity, basin, wc, showerGlass);
  parent.add(g);
}

/** Balanced Sliding Glass Door / Window Unit */
function addSlidingGlassUnit(
  parent: THREE.Group,
  xFt: number,
  yFt: number,
  elevBottomFt: number,
  widthFt: number,
  heightFt: number,
  facing: 'north' | 'east' | 'south' | 'west',
  frameMat: THREE.Material,
  glassMat: THREE.Material,
  panels = 3
) {
  const g = new THREE.Group();
  const isZ = facing === 'east' || facing === 'west';
  const cx = wx(xFt);
  const cz = wz(yFt);

  const glass = new THREE.Mesh(
    new THREE.BoxGeometry(isZ ? 0.12 : widthFt - 0.24, heightFt - 0.24, isZ ? widthFt - 0.24 : 0.12),
    glassMat
  );
  glass.position.set(cx, elevBottomFt + heightFt * 0.5, cz);
  g.add(glass);

  for (const ty of [elevBottomFt + 0.11, elevBottomFt + heightFt - 0.11]) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(isZ ? 0.36 : widthFt, 0.22, isZ ? widthFt : 0.36), frameMat);
    bar.position.set(cx, ty, cz);
    g.add(bar);
  }
  for (let i = 0; i <= panels; i++) {
    const off = (i / panels - 0.5) * widthFt;
    const m = new THREE.Mesh(new THREE.BoxGeometry(isZ ? 0.24 : 0.16, heightFt, isZ ? 0.16 : 0.24), frameMat);
    m.position.set(isZ ? cx : cx + off, elevBottomFt + heightFt * 0.5, isZ ? cz + off : cz);
    g.add(m);
  }
  parent.add(g);
  return g;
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

  const leaf1Pivot = new THREE.Group();
  leaf1Pivot.add(makeLeaf());
  const leaf2Pivot = new THREE.Group();
  leaf2Pivot.position.set(dir * leafWidthFt, 0, 0);
  leaf2Pivot.add(makeLeaf());
  leaf1Pivot.add(leaf2Pivot);
  root.add(leaf1Pivot);
  return { group: root, handle: { leaf1Pivot, leaf2Pivot, side } };
}

/** Detailed 3D vehicle */
function buildDetailedVehicle(widthFt: number, lengthFt: number, isSuv: boolean, colorHex: number): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: colorHex, metalness: 0.55, roughness: 0.22 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x1e242b, roughness: 0.72 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x121b27, metalness: 0.85, roughness: 0.08 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x15171b, roughness: 0.88 });
  const alloyMat = new THREE.MeshStandardMaterial({ color: 0xdbe2ea, metalness: 0.88, roughness: 0.18 });
  const headMat = new THREE.MeshStandardMaterial({ color: 0xfff8e7, emissive: 0xffe9b3, emissiveIntensity: 0.75 });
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

function addWall(
  parent: THREE.Group,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  elev: number,
  h: number,
  thick: number,
  mat: THREE.Material
): THREE.Mesh {
  const dx = wx(x1) - wx(x0);
  const dz = wz(y1) - wz(y0);
  const len = Math.hypot(dx, dz);
  const m = new THREE.Mesh(new THREE.BoxGeometry(len, h, thick), mat);
  m.position.set((wx(x0) + wx(x1)) * 0.5, elev + h * 0.5, (wz(y0) + wz(y1)) * 0.5);
  m.rotation.y = -Math.atan2(dz, dx);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

/**
 * Builds "The Monsoon Wave Residence" (v8.0):
 * - TRUE Organic Sweeping Bezier-Curved Concrete Planter Balconies (zero boxy rectangles!)
 * - 60-Course BNBC-Anchored Sweeping Terracotta Brick Wave Veil
 * - SOARING 21'-0" DOUBLE-HEIGHT OPEN-CEILING TV LOUNGE (1F->2F open atrium void, 75" TV fluted-teak media wall,
 *   oversized L-sofa, coffee table, hanging multi-globe chandelier & 2F glass mezzanine overlook bridge!)
 * - SCULPTURAL FOLDED-STEEL "RIBBON / HARP" STAIRCASES on EVERY floor bathed in light by a
 *   CONTINUOUS 30'-0" TALL VERTICAL LONG STAIRCASE WINDOW + Operable Roof Skylight!
 * - MATHEMATICALLY OPTIMAL SHADOW-FREE 20° TRUE-SOUTH MONO-PLANE SOLAR-WING (High glowing teak prow faces North street,
 *   4,500L OHT tower tucked cleanly underneath with 0.0% panel shadow 365 days/year -> 9,826 kWh/yr!)
 * - ALL 6 BIGGER PRIVATE BEDROOMS (212–311 sq ft each!) + 16'×8' 6-Col Glass-Edge Rooftop Pool!
 */
export function buildMonsoonWaveHouse(state: DesignState, cleanCaptureMode = false): BuiltVillaHandles {
  const root = new THREE.Group();
  const gf = new THREE.Group();
  const f1 = new THREE.Group();
  const f2 = new THREE.Group();
  const roof = new THREE.Group();
  const stairsGroup = new THREE.Group();
  const structuralGroup = new THREE.Group();
  const windGroup = new THREE.Group();
  const cutawayShells: THREE.Object3D[] = [];
  const enclosureMaterials: THREE.MeshStandardMaterial[] = [];
  const louverPanels: { group: THREE.Group; openRot: number; closedRot: number }[] = [];
  const biFoldGates: BiFoldSideHandle[] = [];

  const env = state.geometry.envelope;
  const cad = state.geometry.cad;
  const mep = state.geometry.mep;
  const sh = env.story_heights_ft ?? { gf: 11.0, f1: 12.0, f2: 11.5, roof_pavilion: 11.0, oht_tower: 9.5 };
  const xW = env.x_west_ft;
  const xE = env.x_east_ft;
  const xSp = env.x_spine_ft;                       // 14.66' (Pourashava) / 14.00' (BNBC) — East wet core & stair spine!
  const xStW = env.x_stair_west_ft ?? xE - 4.0;     // 4'-0" aligned East Ribbon/Harp Staircase!
  const xVoidStart = env.x_void_start_ft ?? xW + 11.0;
  const yVoidEnd = env.y_void_end_ft ?? env.y_north_grid_a_ft + 10.5;
  const yBed3End = env.y_bed3_end_ft ?? env.y_north_grid_a_ft + 13.5;
  const yBath3End = env.y_bath3_end_ft ?? yBed3End + 5.5;
  const walkX = env.walkway_x_ft ?? 19.67;          // Open flush East granite stepping-stone promenade (ZERO wooden slats!)
  const frontD = env.front_balcony_depth_ft ?? 5.5;
  const yA = env.y_north_grid_a_ft;
  const yC = env.y_grid_c_ft;
  const yD = env.y_grid_d_ft;
  const yE = env.y_south_grid_e_ft;
  const midX = (xW + xE) * 0.5;
  const coreW = env.width_ft;
  const ySt0 = yC;
  const ySt1 = yD;
  const bathYSplit = Number((yD + (yE - yD) * 0.5).toFixed(2));
  const laundryW = Number(Math.min(7.6, (xSp - xW) * 0.62).toFixed(2));
  const laundryH = 5.5;
  const bath3W = Number(Math.min(8.0, xVoidStart - xW - 2.6).toFixed(2));
  const rfDressH = 7.5;

  // RAISED GRAND FLOOR-TO-FLOOR HEIGHTS: 11'-0" GF, 12'-0" 1F, 11'-6" 2F (= 23'-6" DOUBLE-HEIGHT LOUNGE!), 11'-0" 3F!
  const eGF = PLINTH_Y;                             // +3'-0"
  const e1F = eGF + sh.gf;                          // +14'-0"
  const e2F = e1F + sh.f1;                          // +26'-0"
  const eRF = e2F + sh.f2;                          // +37'-6"
  const wallHGF = sh.gf;                            // Full 11.0 ft flush to 1F soffit (zero air-slit!)
  const wallHF1 = sh.f1 - 0.9;                      // 11.1 ft GRAND 1F living height!
  const wallHF2 = sh.f2 - 0.9;                      // 10.6 ft airy 2F bedrooms!
  const wallHRF = sh.roof_pavilion - 0.9;           // 10.1 ft sky penthouse!

  // Materials
  const texConcrete = makeBoardFormedConcreteTexture();
  const texTeak = makeBurmaTeakTexture();
  const texBrick = makeExposedBrickTexture();
  const texJali = makeTerracottaJaliTexture();
  const texStone = makeStonePaverTexture();
  const texPool = makePoolCausticsTexture();

  const matConcrete = new THREE.MeshStandardMaterial({ map: texConcrete, color: 0xc8c3b8, roughness: 0.84, metalness: 0.03 });
  // P1 Exterior Architectural Board-Formed Concrete (warm grey formwork grain matching P1 Hero photo!)
  const matPlaster = new THREE.MeshStandardMaterial({ map: texConcrete, color: 0xd0cbc0, roughness: 0.84, metalness: 0.02 });
  const matInteriorWall = new THREE.MeshStandardMaterial({ color: 0xf6f0e8, roughness: 0.85, metalness: 0.01 });
  const matFloorTile = new THREE.MeshStandardMaterial({ color: 0xe6ddd0, roughness: 0.45, metalness: 0.06 });
  const matBrick = new THREE.MeshStandardMaterial({ map: texBrick, color: 0xe27d58, roughness: 0.82, metalness: 0.02 });
  const matBrickDark = new THREE.MeshStandardMaterial({ map: texBrick, color: 0xb95434, roughness: 0.86, metalness: 0.02 });
  const matJali = new THREE.MeshStandardMaterial({ map: texJali, roughness: 0.82, metalness: 0.03 });
  const matTeak = new THREE.MeshStandardMaterial({ map: texTeak, roughness: 0.5, metalness: 0.06 });
  const matStone = new THREE.MeshStandardMaterial({ map: texStone, roughness: 0.78, metalness: 0.05 });
  const matCharcoal = new THREE.MeshStandardMaterial({ color: 0x1c222a, roughness: 0.34, metalness: 0.68 });
  const matBronze = new THREE.MeshStandardMaterial({ color: 0x8b6b43, roughness: 0.32, metalness: 0.78 }); // Warm Architectural Bronze Handrail!
  const matRibbonSteel = new THREE.MeshStandardMaterial({ color: 0xb9382c, roughness: 0.28, metalness: 0.62 }); // Iconic Architectural Crimson/Terracotta Ribbon Steel!
  const matHarpRod = new THREE.MeshStandardMaterial({ color: 0x8f2920, roughness: 0.32, metalness: 0.68 });
  const matQuartz = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.2, metalness: 0.06 });
  const matLinen = new THREE.MeshStandardMaterial({ color: 0xfaf7f2, roughness: 0.9 });
  const matTerracottaFabric = new THREE.MeshStandardMaterial({ color: 0xb85c3c, roughness: 0.85 });
  const matSageFabric = new THREE.MeshStandardMaterial({ color: 0x4c7361, roughness: 0.85 });
  const matWardrobe = new THREE.MeshStandardMaterial({ color: 0x6b5340, roughness: 0.62 });
  const matSofa = new THREE.MeshStandardMaterial({ color: 0xefe7da, roughness: 0.86 });
  const matTvScreen = new THREE.MeshStandardMaterial({ color: 0x0b1220, roughness: 0.08, metalness: 0.85, emissive: 0x162b4a, emissiveIntensity: 0.55 });
  const matLed = new THREE.MeshStandardMaterial({ color: 0xfff4d6, emissive: 0xffc864, emissiveIntensity: 1.85 });
  const matGlass = new THREE.MeshStandardMaterial({
    color: 0x467a94,
    roughness: 0.06,
    metalness: 0.3,
    transparent: true,
    opacity: 0.36,
    side: THREE.DoubleSide,
  });
  const matClearRailGlass = new THREE.MeshStandardMaterial({
    color: 0xdbeafe,
    roughness: 0.05,
    metalness: 0.18,
    transparent: true,
    opacity: 0.26,
    side: THREE.DoubleSide,
  });
  const matFlutedGlass = new THREE.MeshStandardMaterial({
    color: 0xdbeafe,
    roughness: 0.3,
    metalness: 0.12,
    transparent: true,
    opacity: 0.54,
    side: THREE.DoubleSide,
  });

  enclosureMaterials.push(matConcrete, matPlaster, matBrick, matBrickDark, matJali, matTeak, matStone);

  // =========================================================================
  // 1. REAL FARIDPUR SITE CONTEXT: CONNECTING MAIN ROAD + TREED CORNER + 8' LANE
  // =========================================================================
  const siteGroup = new THREE.Group();
  const earth = new THREE.Mesh(
    new THREE.PlaneGeometry(360, 360),
    new THREE.MeshStandardMaterial({ color: 0x314a35, roughness: 0.96 })
  );
  earth.rotation.x = -Math.PI / 2;
  earth.position.y = -0.18;
  earth.receiveShadow = true;
  siteGroup.add(earth);

  const mainRoadX = -56.0;
  const mainRoadAsphalt = new THREE.Mesh(
    new THREE.BoxGeometry(16.0, 0.28, 220),
    new THREE.MeshStandardMaterial({ color: 0x2f353f, roughness: 0.88 })
  );
  mainRoadAsphalt.position.set(wx(mainRoadX), -0.02, wz(22));
  mainRoadAsphalt.receiveShadow = true;
  siteGroup.add(mainRoadAsphalt);

  const brickVergeMat = new THREE.MeshStandardMaterial({ color: 0x8f4e39, roughness: 0.92 });
  for (const vx of [mainRoadX - 9.8, mainRoadX + 9.8]) {
    const verge = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.22, 220), brickVergeMat);
    verge.position.set(wx(vx), -0.05, wz(22));
    siteGroup.add(verge);
  }
  for (let rz = -80; rz <= 120; rz += 12) {
    const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 5.5), new THREE.MeshBasicMaterial({ color: 0xe2e8f0 }));
    dash.rotation.x = -Math.PI / 2;
    dash.position.set(wx(mainRoadX), 0.14, wz(rz));
    siteGroup.add(dash);
  }

  const laneLen = 135;
  const lane = new THREE.Mesh(
    new THREE.BoxGeometry(laneLen, 0.25, 8.0),
    new THREE.MeshStandardMaterial({ color: 0x3a414c, roughness: 0.9 })
  );
  lane.position.set(wx(mainRoadX + 8.0 + laneLen * 0.5), -0.02, wz(-4.0));
  lane.receiveShadow = true;
  siteGroup.add(lane);

  if (!cleanCaptureMode) {
    const routePts = [
      new THREE.Vector3(wx(mainRoadX + 3), 0.16, wz(34)),
      new THREE.Vector3(wx(mainRoadX + 3), 0.16, wz(-1)),
      new THREE.Vector3(wx(mainRoadX + 12), 0.16, wz(-4.2)),
      new THREE.Vector3(wx(-20), 0.16, wz(-4.2)),
      new THREE.Vector3(wx(6), 0.16, wz(-4.2)),
      new THREE.Vector3(wx(10), 0.16, wz(2.0)),
    ];
    siteGroup.add(
      new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(routePts), 48, 0.25, 6, false),
        new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.72 })
      )
    );
    const lMain = makeContextLabel('CONNECTING MAIN ROAD', '16\'-0" FARIDPUR ROAD (WEST)', 26, 6.2);
    lMain.position.set(wx(mainRoadX), 0.18, wz(52));
    lMain.rotation.z = Math.PI / 2;
    const lLane = makeContextLabel("8'-0\" ACCESS LANE", 'TURNS EAST OFF MAIN ROAD TO PLOT', 24, 5.5);
    lLane.position.set(wx(-18), 0.18, wz(-11.5));
    const lOpen = makeContextLabel('OPEN NEIGHBORING LAND', 'NO SHARED WALL · DIRECT WEST SUN', 23, 5.5);
    lOpen.position.set(wx(-24), 0.18, wz(22));
    siteGroup.add(lMain, lLane, lOpen);
  }

  for (const [tx, ty, th] of [[-42, 4, 24], [-38, 13, 19], [-45, -14, 22]]) {
    const tree = buildShadeTree(th);
    tree.position.set(wx(tx), 0, wz(ty));
    siteGroup.add(tree);
  }

  // Exact Trapezoidal Plot Pad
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

  if (!cleanCaptureMode) {
    const boundPts = [
      new THREE.Vector3(wx(0), 0.42, wz(0)),
      new THREE.Vector3(wx(24.333), 0.42, wz(0)),
      new THREE.Vector3(wx(24.333), 0.42, wz(55.667)),
      new THREE.Vector3(wx(0), 0.42, wz(52.0)),
      new THREE.Vector3(wx(0), 0.42, wz(0)),
    ];
    siteGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(boundPts), new THREE.LineBasicMaterial({ color: 0xf59e0b })));
  }

  for (const [px, py, ph, cr] of [[-12, 16, 19, 6.4], [-14, 42, 23, 6.8], [44, 24, 20, 6.2], [32, 52, 21, 6.4]]) {
    const palm = buildRealisticPalm(ph, cr);
    palm.position.set(wx(px), 0, wz(py));
    siteGroup.add(palm);
  }
  root.add(siteGroup);

  // =========================================================================
  // 2. GROUND FLOOR (+3'-0" FLOOD PLINTH) — HONEST 17'-6" CARPORT, DEDICATED 3'-10"
  //    EAST GARDEN PROMENADE, UNCONGESTED 246 SF RECEPTION FOYER & BED 1 PARENTS SUITE!
  // =========================================================================
  const plinthSlab = buildFloorSlabWithCutouts(xW - 0.3, xE + 0.3, yA - 0.5, yE + 3.6, PLINTH_Y, 0, matConcrete);
  gf.add(plinthSlab);
  const gfTile = new THREE.Mesh(new THREE.BoxGeometry(coreW - 0.5, 0.14, yE - yC), matFloorTile);
  gfTile.position.set(wx(midX), eGF + 0.08, wz((yC + yE) * 0.5));
  gf.add(gfTile);

  const rampLen = yA - 0.5;
  const rampW = walkX - xW;
  const ramp = new THREE.Mesh(new THREE.BoxGeometry(rampW, 0.36, Math.hypot(rampLen, PLINTH_Y)), matStone);
  ramp.position.set(wx(xW + rampW * 0.5), (PLINTH_Y + 0.15) * 0.5 - 0.16, wz(0.5 + rampLen * 0.5));
  ramp.rotation.x = -Math.atan2(PLINTH_Y - 0.15, rampLen); // Slopes UP from street (-Z) to plinth (+Z)!
  ramp.receiveShadow = true;
  gf.add(ramp);

  // Open Flush East Tropical Stepping-Stone Promenade (ZERO WOODEN SLAT SCREEN BLOCKING FAMILY SEDAN DOORS!)
  const walkCenter = walkX + (env.walkway_w_ft ?? 4.16) * 0.5;
  const gardenBed = new THREE.Mesh(
    new THREE.BoxGeometry(env.walkway_w_ft ?? 4.16, 0.35, yC - 0.8),
    new THREE.MeshStandardMaterial({ color: 0x225232, roughness: 0.95 })
  );
  gardenBed.position.set(wx(walkCenter), 0.32, wz((0.8 + yC) * 0.5));
  gf.add(gardenBed);

  const foliageMat = new THREE.MeshStandardMaterial({ color: 0x2f7546, roughness: 0.72, side: THREE.DoubleSide });
  for (let s = 0; s < 10; s++) {
    const sy = 1.6 + s * 2.0;
    const stepElev = Math.min(eGF, 0.55 + s * 0.34);
    const slab = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.28, 1.35), matStone);
    slab.position.set(wx(walkCenter - 0.1), stepElev, wz(sy));
    gf.add(slab);
    if (s % 2 === 0) {
      const frondA = new THREE.Mesh(new THREE.BoxGeometry(0.35, 1.4, 0.1), foliageMat);
      frondA.position.set(wx(walkCenter + 1.45), stepElev + 0.7, wz(sy + 0.3));
      frondA.rotation.set(0.35, 0.4, -0.35);
      gf.add(frondA);
    }
    if (s % 3 === 1) {
      const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 1.25, 8), matCharcoal);
      bollard.position.set(wx(walkCenter + 1.3), stepElev + 0.62, wz(sy));
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 8), matLed);
      bulb.position.set(wx(walkCenter + 1.3), stepElev + 1.25, wz(sy));
      gf.add(bollard, bulb);
    }
  }

  // Board-Formed Concrete Gatehouse Piers + Clean Open 4-LEAF BI-FOLD GATE (NO clunky overhead steel bar blocking P1's curved concrete arch!)
  const gateY = 0.55;
  for (const px of [0.65, 19.65, 23.75]) {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(1.15, 7.2, 1.3), matConcrete);
    pier.position.set(wx(px), 3.6, wz(gateY));
    pier.castShadow = true;
    gf.add(pier);
  }

  const westFold = buildSequentialBiFoldHalf(1.22, gateY + 0.1, 4.45, 'west', matCharcoal, matTeak);
  const eastFold = buildSequentialBiFoldHalf(19.08, gateY + 0.1, 4.45, 'east', matCharcoal, matTeak);
  gf.add(westFold.group, eastFold.group);
  biFoldGates.push(westFold.handle, eastFold.handle);

  const sconce = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.0, 0.16), matLed);
  sconce.position.set(wx(19.65), 4.9, wz(gateY - 0.72));
  const wFrame = new THREE.Mesh(new THREE.BoxGeometry(3.0, 6.6, 0.22), matCharcoal);
  wFrame.position.set(wx(21.7), 3.4, wz(gateY));
  gf.add(sconce, wFrame);
  for (let s = 0; s < 8; s++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.44, 0.26), matTeak);
    slat.position.set(wx(21.7), 0.95 + s * 0.72, wz(gateY));
    gf.add(slat);
  }

  const wBound = new THREE.Mesh(new THREE.BoxGeometry(0.55, 6.2, 51.0), matConcrete);
  wBound.position.set(wx(0.28), 3.1, wz(26.1));
  const eBound = new THREE.Mesh(new THREE.BoxGeometry(0.55, 5.4, 54.4), matConcrete);
  eBound.position.set(wx(24.05), 2.7, wz(27.8));
  gf.add(wBound, eBound);

  // P1-EXACT MONOLITHIC 11'-0" TWIN-LEGGED CURVED CONCRETE CARPORT ARCH (Front U-arch + Open East door swing behind y=7.0!)
  const carportShell = buildCurvedCarportShell((env.carport_west_inner_ft ?? 1.67) - 1.15, Math.min(xE - 2.6, walkX + 0.2), yA - 3.6, yC, sh.gf + 0.1, eGF, matConcrete, matTeak, matLed);
  gf.add(carportShell);

  // Exact RHD 2-Car Placement (28" West SUV RHD Driver Gap · 32" Center Gap · 64" Unobstructed East Sedan Swing!)
  const pLayout = state.physics.vehicles.parking_layout;
  const suv = buildDetailedVehicle(pLayout.corolla_cross.w, pLayout.corolla_cross.l, true, 0xf1f5f9);
  suv.position.set(wx(pLayout.corolla_cross.x + pLayout.corolla_cross.w * 0.5), eGF, wz(pLayout.corolla_cross.y + pLayout.corolla_cross.l * 0.5));
  const sedan = buildDetailedVehicle(pLayout.family_sedan.w, pLayout.family_sedan.l, false, 0x2c4863);
  sedan.position.set(wx(pLayout.family_sedan.x + pLayout.family_sedan.w * 0.5), eGF, wz(pLayout.family_sedan.y + pLayout.family_sedan.l * 0.5));
  gf.add(suv, sedan);

  // Subtle recessed cast-iron Septic & UGR floor inspection hatches on brushed carport slab!
  if (mep) {
    for (const [hx, hy] of [[mep.septic_tank.x + 2.0, mep.septic_tank.y + 2.2], [mep.septic_tank.x + 6.5, mep.septic_tank.y + 2.2], [mep.ugr.x + 3.2, mep.ugr.y + 4.2]]) {
      const hatch = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.06, 2.0), matCharcoal);
      hatch.position.set(wx(hx), eGF + 0.03, wz(hy));
      gf.add(hatch);
    }
  }

  // Hollow GF Walls (11'-0" floor-to-floor!): Grand Reception Foyer + Dedicated GF Laundry + Guest Powder + Bed 1 (SW) + 3-Zone Bath 1 (SE)
  addWall(gf, xW + 0.3, yC, xW + 0.3, yC + 2.0, eGF, wallHGF, 0.7, matPlaster);
  addSlidingGlassUnit(gf, xW + 0.25, yC + 5.25, eGF + 0.6, 6.5, 8.6, 'west', matCharcoal, matGlass, 2);
  addWall(gf, xW + 0.3, yC + 8.5, xW + 0.3, yD + 2.6, eGF, wallHGF, 0.7, matPlaster);
  addSlidingGlassUnit(gf, xW + 0.25, yD + 5.8, eGF + 0.6, 6.2, 8.4, 'west', matCharcoal, matGlass, 2);
  addWall(gf, xW + 0.3, yD + 9.0, xW + 0.3, yE, eGF, wallHGF, 0.7, matPlaster);
  addWall(gf, xW + 0.3, yE, xW + 2.0, yE, eGF, wallHGF, 0.7, matPlaster);
  addWall(gf, xSp - 2.0, yE, xE - 0.3, yE, eGF, wallHGF, 0.7, matPlaster);
  const gfEastWall = new THREE.Group();
  addWall(gfEastWall, xE - 0.3, yC, xE - 0.3, ySt0 + 5.5, eGF, wallHGF, 0.7, matPlaster);
  addWall(gfEastWall, xE - 0.3, ySt0 + 10.0, xE - 0.3, yE, eGF, wallHGF, 0.7, matPlaster);
  addWall(gfEastWall, xE - 0.3, ySt0 + 5.5, xE - 0.3, ySt0 + 10.0, eGF, 2.0, 0.7, matPlaster);
  addWall(gfEastWall, xE - 0.3, ySt0 + 5.5, xE - 0.3, ySt0 + 10.0, eGF + 9.5, wallHGF - 9.5, 0.7, matPlaster);
  gf.add(gfEastWall);
  cutawayShells.push(gfEastWall);

  // Reception North Entry Wall at yC: Wide 5'-6" Double Glass Entry Portal directly off open East granite promenade!
  addWall(gf, xW + 0.4, yC, xStW - 6.3, yC, eGF, wallHGF, 0.5, matInteriorWall);
  addSlidingGlassUnit(gf, xStW - 3.4, yC, eGF + 0.1, 5.6, 9.0, 'north', matTeak, matGlass, 2);
  const foyerGlow = new THREE.PointLight(0xffe0b2, 26, 28, 1.5);
  foyerGlow.position.set(wx((xW + xStW) * 0.5), eGF + 9.0, wz((yC + yD) * 0.48));
  gf.add(foyerGlow);

  // GF Interior Partitions: Dedicated Laundry (SW-Mid), Guest Powder (SE-Mid), Bed 1 (SW) & Accurate 3-Zone Bath 1 (SE)
  addWall(gf, xW + 0.4, yD - laundryH, xW + laundryW, yD - laundryH, eGF, wallHGF, 0.45, matInteriorWall);
  addWall(gf, xW + laundryW, yD - laundryH, xW + laundryW, yD, eGF, wallHGF, 0.45, matInteriorWall);
  addWall(gf, xStW - 4.8, yD - laundryH, xStW, yD - laundryH, eGF, wallHGF, 0.45, matInteriorWall);
  addWall(gf, xStW - 4.8, yD - laundryH, xStW - 4.8, yD, eGF, wallHGF, 0.45, matInteriorWall);
  addWall(gf, xW + 0.4, yD, xSp - 3.8, yD, eGF, wallHGF, 0.45, matInteriorWall);
  addWall(gf, xSp, yD, xE - 0.4, yD, eGF, wallHGF, 0.45, matInteriorWall);
  addWall(gf, xSp, yD, xSp, yE - 0.4, eGF, wallHGF, 0.45, matInteriorWall);
  addWall(gf, xSp, bathYSplit, xE - 0.4, bathYSplit, eGF, wallHGF, 0.45, matInteriorWall);

  addSlidingGlassUnit(gf, (xW + xSp) * 0.5, yE, eGF + 0.1, Math.max(6.4, xSp - xW - 4.0), 8.8, 'south', matCharcoal, matGlass, 3);

  // Furnished GF Foyer + Dedicated Laundry (Washer, Dryer & Utility Counter) + Bed 1 + Accurate 3-Zone Bath 1
  const foyerBench = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.55, 5.6), matSofa);
  foyerBench.position.set(wx(xW + 2.4), eGF + 0.78, wz(yC + 5.0));
  const foyerConsole = new THREE.Mesh(new THREE.BoxGeometry(4.8, 2.6, 1.5), matTeak);
  foyerConsole.position.set(wx(xW + 7.5), eGF + 1.3, wz(yC + 1.8));
  // Dedicated Laundry Appliances (Front-load Washer + Dryer + Folding Counter!)
  const washer = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.9, 2.2), matQuartz);
  washer.position.set(wx(xW + 1.8), eGF + 1.45, wz(yD - laundryH + 1.8));
  const dryer = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.9, 2.2), matQuartz);
  dryer.position.set(wx(xW + 1.8), eGF + 1.45, wz(yD - 1.5));
  const launCounter = new THREE.Mesh(new THREE.BoxGeometry(3.5, 2.9, 1.6), matTeak);
  launCounter.position.set(wx(xW + 5.2), eGF + 1.45, wz(yD - 1.2));
  gf.add(foyerBench, foyerConsole, washer, dryer, launCounter);
  addBedroomFurniture(gf, (xW + xSp) * 0.5, (yD + yE) * 0.5, eGF + 0.12, 'north', true, matTeak, matLinen, matSageFabric, matWardrobe);
  addBathroomFixtures(gf, xSp + 0.4, yD + 0.4, xE - xSp - 0.8, bathYSplit - yD - 0.6, eGF + 0.12, matStone, matQuartz, matGlass);

  // =========================================================================
  // 3. 100% VERTICALLY ALIGNED 4'-0" EAST "RIBBON / HARP" STAIRCASE (GF->1F->2F->3F!)
  //    + MODEST PROPORTIONED 4'-6"x7'-6" EAST LANDING WINDOWS (NO OVERSIZED 30' GLASS WALL!)
  // =========================================================================
  const stairHole = { hx0: xStW - 0.08, hx1: xE - 0.55, hy0: ySt0 + 0.2, hy1: ySt1 - 0.2 };
  const ribbonFlight1 = buildRibbonHarpStairFlight(xStW + 0.05, xE - 0.68, ySt0, ySt1, eGF + 0.1, sh.gf, matRibbonSteel, matTeak, matLed, matHarpRod, true);
  const ribbonFlight2 = buildRibbonHarpStairFlight(xStW + 0.05, xE - 0.68, ySt0, ySt1, e1F + 0.9, sh.f1, matRibbonSteel, matTeak, matLed, matHarpRod, true);
  const ribbonFlight3 = buildRibbonHarpStairFlight(xStW + 0.05, xE - 0.68, ySt0, ySt1, e2F + 0.9, sh.f2, matRibbonSteel, matTeak, matLed, matHarpRod, true);
  gf.add(ribbonFlight1);
  f1.add(ribbonFlight2);
  f2.add(ribbonFlight3);

  // THREE PROPORTIONED 4'-6" x 7'-6" EAST STAIRCASE LANDING WINDOWS (Clean framed cutouts — NOT oversized 30' glass!)
  for (const [grp, elev] of [[gf, eGF + 2.0], [f1, e1F + 2.6], [f2, e2F + 2.4]] as [THREE.Group, number][]) {
    const landingWin = addSlidingGlassUnit(grp, xE - 0.28, ySt0 + 7.75, elev, 4.5, 7.5, 'east', matCharcoal, matGlass, 2);
    cutawayShells.push(landingWin);
  }
  const stairGlow = new THREE.PointLight(0xffdfb0, 26, 26, 1.5);
  stairGlow.position.set(wx(xStW + 1.8), e1F + 7.5, wz((ySt0 + ySt1) * 0.5));
  f1.add(stairGlow);

  // =========================================================================
  // 4. FIRST FLOOR (+14'-0" · GRAND 12'-0" CEILING!) — 553 SF CONTINUOUS LIVING/DINING/11' KITCHEN
  //    + SCULPTURAL CURVED FRONT CRESCENT + NEW WEST MAIN-ROAD CURVED SUNSET BALCONY + BED 2!
  // =========================================================================
  const f1Slab = buildFloorSlabWithCutouts(xW - 0.3, xE + 0.3, yA, yE, 0.9, e1F, matConcrete, [stairHole]);
  f1.add(f1Slab);
  const f1Tile = buildFloorSlabWithCutouts(xW + 0.3, xE - 0.3, yA + 0.3, yE - 0.3, 0.12, e1F + 0.9, matFloorTile, [stairHole]);
  f1.add(f1Tile);

  // P1-EXACT FRONT FACADE HANDLED BY buildP1SculpturalFrontFacade (1F East Arched Concrete Portal + West Carport-Top Brick Parapet Terrace!)
  // Add subtle East side horizontal concrete rain-hood visors & terracotta brick reveal matching P1's left flank (pushed to cutawayShells!)
  const eastFlankAccents = new THREE.Group();
  for (const vy of [eGF + 9.6, e1F + 10.2, e2F + 10.0]) {
    const visor = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.36, 5.6), matConcrete);
    visor.position.set(wx(xE + 0.35), vy, wz(ySt0 + 7.75));
    visor.castShadow = true;
    eastFlankAccents.add(visor);
  }
  const eastBrickBand = new THREE.Mesh(new THREE.BoxGeometry(0.32, eRF - e1F, 2.2), matBrick);
  eastBrickBand.position.set(wx(xE + 0.08), (e1F + eRF) * 0.5, wz(ySt0 + 2.4));
  eastFlankAccents.add(eastBrickBand);
  f1.add(eastFlankAccents);
  cutawayShells.push(eastFlankAccents);

  // NEW! 1F SCULPTURAL WEST MAIN-ROAD CURVED SUNSET BALCONY (Facing the 16' Main Road to Amaze Passersby!)
  if (cad?.curved_balconies.west_1f) {
    const w1Balc = buildOrganicCurvedBalconyBowl(
      cad.curved_balconies.west_1f.poly,
      cad.curved_balconies.west_1f.outer_arc,
      e1F,
      matConcrete,
      matTeak,
      matBronze,
      matClearRailGlass,
      matLed,
      true
    );
    f1.add(w1Balc);
  }

  // Curved Organic South Rear Monsoon Balcony (SSOT Bezier Curve!)
  const seBalcPts: [number, number][] = cad
    ? cad.curved_balconies.se_rear.poly
    : [[xW + 0.8, yE], [xE - 0.4, yE], [xE + 0.4, yE + 3.2], [midX, yE + 4.2], [xW + 0.8, yE + 2.4]];
  const seOuterLip: [number, number][] = cad
    ? cad.curved_balconies.se_rear.outer_arc
    : [[xE - 0.4, yE], [midX, yE + 4.2], [xW + 0.8, yE]];
  f1.add(buildOrganicCurvedBalconyBowl(seBalcPts, seOuterLip, e1F, matConcrete, matTeak, matBronze, matClearRailGlass, matLed, true));

  // Hollow 1F Exterior Walls (12'-0" Grand Ceiling!) + Shaded West Main-Road Sliders opening onto Curved West Balcony!
  addWall(f1, xW + 0.3, yA, xW + 0.3, yA + 5.2, e1F + 0.9, wallHF1, 0.7, matPlaster);
  addSlidingGlassUnit(f1, xW + 0.25, yA + 9.6, e1F + 1.0, 8.6, 9.6, 'west', matCharcoal, matGlass, 3);
  addWall(f1, xW + 0.3, yA + 14.0, xW + 0.3, yC + 2.2, e1F + 0.9, wallHF1, 0.7, matPlaster);
  addSlidingGlassUnit(f1, xW + 0.25, yC + 7.0, e1F + 1.0, 9.4, 9.6, 'west', matCharcoal, matGlass, 3);
  addWall(f1, xW + 0.3, yC + 11.8, xW + 0.3, yE, e1F + 0.9, wallHF1, 0.7, matPlaster);
  addWall(f1, xW + 0.3, yE, xW + 2.0, yE, e1F + 0.9, wallHF1, 0.7, matPlaster);
  addWall(f1, xSp - 2.0, yE, xE - 0.3, yE, e1F + 0.9, wallHF1, 0.7, matPlaster);

  const f1NorthShell = new THREE.Group();
  addWall(f1NorthShell, xW + 0.3, yA, xW + 2.8, yA, e1F + 0.9, wallHF1, 0.7, matPlaster);
  addWall(f1NorthShell, xE - 2.4, yA, xE - 0.3, yA, e1F + 0.9, wallHF1, 0.7, matPlaster);
  addSlidingGlassUnit(f1NorthShell, midX + 0.1, yA, e1F + 0.95, coreW - 5.2, 10.2, 'north', matCharcoal, matGlass, 4);
  f1.add(f1NorthShell);
  cutawayShells.push(f1NorthShell);

  const f1EastShell = new THREE.Group();
  addWall(f1EastShell, xE - 0.3, yA, xE - 0.3, yA + 2.8, e1F + 0.9, wallHF1, 0.7, matPlaster);
  addSlidingGlassUnit(f1EastShell, xE - 0.25, yA + 7.2, e1F + 1.0, 8.6, 10.0, 'east', matCharcoal, matGlass, 3);
  addWall(f1EastShell, xE - 0.3, yA + 11.6, xE - 0.3, ySt0 + 5.5, e1F + 0.9, wallHF1, 0.7, matPlaster);
  addWall(f1EastShell, xE - 0.3, ySt0 + 5.5, xE - 0.3, ySt0 + 10.0, e1F + 0.9, 1.7, 0.7, matPlaster);
  addWall(f1EastShell, xE - 0.3, ySt0 + 5.5, xE - 0.3, ySt0 + 10.0, e1F + 10.1, wallHF1 - 9.2, 0.7, matPlaster);
  addWall(f1EastShell, xE - 0.3, ySt0 + 10.0, xE - 0.3, yE, e1F + 0.9, wallHF1, 0.7, matPlaster);
  f1.add(f1EastShell);
  cutawayShells.push(f1EastShell);

  // 1F Interior Partitions (Guest Powder + Quiet Bed 2 SW + Stacked 3-Zone Bath 2 SE!)
  addWall(f1, xStW - 5.4, yD - 4.6, xStW, yD - 4.6, e1F + 0.9, wallHF1, 0.45, matInteriorWall);
  addWall(f1, xStW - 5.4, yD - 4.6, xStW - 5.4, yD, e1F + 0.9, wallHF1, 0.45, matInteriorWall);
  addWall(f1, xW + 0.4, yD, xSp - 3.8, yD, e1F + 0.9, wallHF1, 0.45, matInteriorWall);
  addWall(f1, xSp, yD, xE - 0.4, yD, e1F + 0.9, wallHF1, 0.45, matInteriorWall);
  addWall(f1, xSp, yD, xSp, yE - 0.4, e1F + 0.9, wallHF1, 0.45, matInteriorWall);
  addWall(f1, xSp, bathYSplit, xE - 0.4, bathYSplit, e1F + 0.9, wallHF1, 0.45, matInteriorWall);

  // 1F GRAND 12'-0" FORMAL LIVING & 75" TV LOUNGE (Beneath the 102 sf 23'-6" Open-Ceiling Atrium!)
  const f1E = e1F + 1.02;
  const tvWall = new THREE.Mesh(new THREE.BoxGeometry(0.6, 10.6, 10.4), matTeak);
  tvWall.position.set(wx(xW + 1.0), f1E + 5.3, wz(yA + 8.0));
  const tvScreen = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.8, 6.8), matTvScreen);
  tvScreen.position.set(wx(xW + 1.42), f1E + 5.2, wz(yA + 8.0));
  const tvBackLed = new THREE.Mesh(new THREE.BoxGeometry(0.1, 4.1, 7.1), matLed);
  tvBackLed.position.set(wx(xW + 1.32), f1E + 5.2, wz(yA + 8.0));
  const tvConsole = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.65, 9.8), matStone);
  tvConsole.position.set(wx(xW + 2.2), f1E + 0.85, wz(yA + 8.0));

  const rug = new THREE.Mesh(new THREE.BoxGeometry(13.0, 0.08, 11.4), new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.95 }));
  rug.position.set(wx(midX + 1.4), f1E + 0.04, wz(yA + 8.2));
  const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.5, 11.0), matSofa);
  sofaBack.position.set(wx(xE - 3.0), f1E + 1.25, wz(yA + 8.2));
  const sofaReturn = new THREE.Mesh(new THREE.BoxGeometry(9.0, 2.5, 3.2), matSofa);
  sofaReturn.position.set(wx(xE - 6.0), f1E + 1.25, wz(yA + 12.6));
  const sofaCushion1 = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.2, 1.4), matTerracottaFabric);
  sofaCushion1.position.set(wx(xE - 4.1), f1E + 2.0, wz(yA + 5.4));
  const sofaCushion2 = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.2, 1.4), matSageFabric);
  sofaCushion2.position.set(wx(xE - 4.1), f1E + 2.0, wz(yA + 10.2));
  const coffeeTbl = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.3, 1.15, 24), matQuartz);
  coffeeTbl.scale.set(0.85, 1.0, 1.45);
  coffeeTbl.position.set(wx(midX + 1.0), f1E + 0.58, wz(yA + 7.8));
  f1.add(tvWall, tvScreen, tvBackLed, tvConsole, rug, sofaBack, sofaReturn, sofaCushion1, sofaCushion2, coffeeTbl);

  // SOARING 23'-6" DOUBLE-HEIGHT SCULPTURAL BRASS MULTI-GLOBE CHANDELIER (Centered in the 102 sf Open Atrium!)
  const chandGroup = new THREE.Group();
  const atrCx = (xVoidStart + xE - 0.5) * 0.5;
  const atrCz = (yA + yVoidEnd) * 0.5;
  for (const [cxOff, czOff, dropH, rG] of [[0, 0, 11.2, 0.72], [2.2, -1.6, 9.5, 0.52], [-2.0, 1.8, 12.4, 0.56], [1.6, 1.5, 10.4, 0.45], [-1.8, -1.4, 11.8, 0.48]]) {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, dropH, 6), matBronze);
    cord.position.set(wx(atrCx + cxOff), eRF - dropH * 0.5, wz(atrCz + czOff));
    const globe = new THREE.Mesh(new THREE.SphereGeometry(rG, 14, 14), matLed);
    globe.position.set(wx(atrCx + cxOff), eRF - dropH, wz(atrCz + czOff));
    chandGroup.add(cord, globe);
  }
  // Warm slatted teak coffered ceiling soffit capping the 23'-6" atrium at 3F underside (attached to roof so 2F dollhouse looks straight down into 1F lounge!)
  const atrTeakCeil = new THREE.Mesh(new THREE.BoxGeometry(xE - xVoidStart - 0.6, 0.18, yVoidEnd - yA - 0.6), matTeak);
  atrTeakCeil.position.set(wx(atrCx), eRF - 0.12, wz(atrCz));
  roof.add(atrTeakCeil);
  const loungeGlow = new THREE.PointLight(0xffe0b2, 38, 38, 1.4);
  loungeGlow.position.set(wx(atrCx), e2F + 1.5, wz(atrCz));
  f1.add(chandGroup, loungeGlow);

  // 1F Open Dining Hall + 11'-0" Quartz Waterfall Show Kitchen (Opening onto Sculptural West Main-Road Balcony!)
  const kitWall = new THREE.Mesh(new THREE.BoxGeometry(2.1, 3.0, 9.2), matTeak);
  kitWall.position.set(wx(xW + 1.8), f1E + 1.5, wz(yC + 5.8));
  const island = new THREE.Mesh(new THREE.BoxGeometry(3.0, 3.0, 9.6), matQuartz);
  island.position.set(wx(xW + 6.4), f1E + 1.5, wz(yC + 6.0));
  island.castShadow = true;
  const islandTop = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.24, 10.0), matQuartz);
  islandTop.position.set(wx(xW + 6.4), f1E + 3.08, wz(yC + 6.0));
  const dineTbl = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.5, 8.2), matTeak);
  dineTbl.position.set(wx(xW + 12.6), f1E + 1.25, wz(yC + 5.8));
  f1.add(kitWall, island, islandTop, dineTbl);
  for (let bs = 0; bs < 4; bs++) {
    const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.44, 2.15, 10), matCharcoal);
    stool.position.set(wx(xW + 8.6), f1E + 1.08, wz(yC + 2.8 + bs * 2.1));
    f1.add(stool);
  }

  // 1F Bed 2 (SW) + Accurate Stacked 3-Zone Bath 2 (SE)
  addSlidingGlassUnit(f1, (xW + xSp) * 0.5, yE, e1F + 0.95, Math.max(6.4, xSp - xW - 4.0), 9.0, 'south', matCharcoal, matGlass, 3);
  addBedroomFurniture(f1, (xW + xSp) * 0.5, (yD + yE) * 0.5, f1E, 'north', true, matTeak, matLinen, matTerracottaFabric, matWardrobe);
  addBathroomFixtures(f1, xSp + 0.4, yD + 0.4, xE - xSp - 0.8, bathYSplit - yD - 0.6, f1E, matStone, matQuartz, matGlass);

  // =========================================================================
  // 5. SECOND FLOOR (+26'-0" · 11'-6" CEILING!) — PRACTICAL 102 SF 23'-6" OPEN-CEILING LOUNGE ATRIUM
  //    + GLASS SKY-BRIDGE + BED 3 (NW) + BED 4 (MID-WEST) + BED 5 (SW) + 3 ACCURATE 3-ZONE BATHS!
  // =========================================================================
  const loungeAtriumHole = { hx0: xVoidStart, hx1: xE - 0.4, hy0: yA + 0.35, hy1: yVoidEnd };
  const f2Slab = buildFloorSlabWithCutouts(xW - 0.3, xE + 0.3, yA, yE, 0.9, e2F, matConcrete, [stairHole, loungeAtriumHole]);
  f2.add(f2Slab);
  const f2Tile = buildFloorSlabWithCutouts(xW + 0.3, xE - 0.3, yA + 0.3, yE - 0.3, 0.12, e2F + 0.9, matFloorTile, [stairHole, loungeAtriumHole]);
  f2.add(f2Tile);

  // Frameless Glass & Bronze Mezzanine Sky-Bridge Overlook Balustrade along South Edge of the 102 sf 23'-6" Atrium!
  const skyGlassS = new THREE.Mesh(new THREE.BoxGeometry(xE - xVoidStart - 0.5, 3.5, 0.12), matClearRailGlass);
  skyGlassS.position.set(wx((xVoidStart + xE - 0.4) * 0.5), e2F + 0.9 + 1.75, wz(yVoidEnd));
  const skyCapS = new THREE.Mesh(new THREE.BoxGeometry(xE - xVoidStart - 0.4, 0.12, 0.22), matBronze);
  skyCapS.position.set(wx((xVoidStart + xE - 0.4) * 0.5), e2F + 0.9 + 3.54, wz(yVoidEnd));
  f2.add(skyGlassS, skyCapS);

  // 2F Front Arched East Portal & West Nested Cove handled by buildP1SculpturalFrontFacade (100% P1 Exact!)

  if (cad?.curved_balconies.west_2f) {
    const w2Balc = buildOrganicCurvedBalconyBowl(
      cad.curved_balconies.west_2f.poly,
      cad.curved_balconies.west_2f.outer_arc,
      e2F,
      matConcrete,
      matTeak,
      matBronze,
      matClearRailGlass,
      matLed,
      true
    );
    f2.add(w2Balc);
  }
  f2.add(buildOrganicCurvedBalconyBowl(seBalcPts, seOuterLip, e2F, matConcrete, matTeak, matBronze, matClearRailGlass, matLed, true));

  // Hollow 2F Exterior Walls (11'-6" Ceiling!) + Shaded West Sliders opening onto Sculptural West Road Balcony!
  addWall(f2, xW + 0.3, yA, xW + 0.3, yA + 3.2, e2F + 0.9, wallHF2, 0.7, matPlaster);
  addSlidingGlassUnit(f2, xW + 0.25, yA + 7.2, e2F + 1.0, 7.6, 9.0, 'west', matCharcoal, matGlass, 3);
  addWall(f2, xW + 0.3, yA + 11.2, xW + 0.3, yBath3End + 2.0, e2F + 0.9, wallHF2, 0.7, matPlaster);
  addSlidingGlassUnit(f2, xW + 0.25, yBath3End + 6.2, e2F + 1.0, 8.2, 9.0, 'west', matCharcoal, matGlass, 3);
  addWall(f2, xW + 0.3, yBath3End + 10.4, xW + 0.3, yE, e2F + 0.9, wallHF2, 0.7, matPlaster);
  addWall(f2, xW + 0.3, yE, xW + 2.0, yE, e2F + 0.9, wallHF2, 0.7, matPlaster);
  addWall(f2, xSp - 2.0, yE, xE - 0.3, yE, e2F + 0.9, wallHF2, 0.7, matPlaster);

  const f2NorthShell = new THREE.Group();
  addWall(f2NorthShell, xW + 0.3, yA, xW + 2.0, yA, e2F + 0.9, wallHF2, 0.7, matPlaster);
  addWall(f2NorthShell, xE - 1.2, yA, xE - 0.3, yA, e2F + 0.9, wallHF2, 0.7, matPlaster);
  // Panoramic Double-Height Upper Curtain Glazing across the 23'-6" Open Atrium + Bed 3 Front Slider!
  addSlidingGlassUnit(f2NorthShell, midX + 0.3, yA, e2F + 0.95, coreW - 3.6, 9.6, 'north', matCharcoal, matGlass, 4);
  f2.add(f2NorthShell);
  cutawayShells.push(f2NorthShell);

  const f2EastShell = new THREE.Group();
  addWall(f2EastShell, xE - 0.3, yA, xE - 0.3, yA + 2.2, e2F + 0.9, wallHF2, 0.7, matPlaster);
  addSlidingGlassUnit(f2EastShell, xE - 0.25, yA + 6.2, e2F + 1.0, 7.6, 9.4, 'east', matCharcoal, matGlass, 3);
  addWall(f2EastShell, xE - 0.3, yA + 10.2, xE - 0.3, ySt0 + 5.5, e2F + 0.9, wallHF2, 0.7, matPlaster);
  addWall(f2EastShell, xE - 0.3, ySt0 + 5.5, xE - 0.3, ySt0 + 10.0, e2F + 0.9, 1.5, 0.7, matPlaster);
  addWall(f2EastShell, xE - 0.3, ySt0 + 5.5, xE - 0.3, ySt0 + 10.0, e2F + 9.9, wallHF2 - 9.0, 0.7, matPlaster);
  addWall(f2EastShell, xE - 0.3, ySt0 + 10.0, xE - 0.3, yE, e2F + 0.9, wallHF2, 0.7, matPlaster);
  f2.add(f2EastShell);
  cutawayShells.push(f2EastShell);

  // 2F Reorganized Interior Partitions: Bed 3 (NW) + Bath 3 + Bed 4 (Mid-West) + Bed 5 (SW) + Stacked Bath 4 & Bath 5 (SE)
  addWall(f2, xVoidStart, yA, xVoidStart, yBed3End - 3.8, e2F + 0.9, wallHF2, 0.45, matInteriorWall);
  addWall(f2, xW + 0.4, yBed3End, xVoidStart, yBed3End, e2F + 0.9, wallHF2, 0.45, matInteriorWall);
  addWall(f2, xW + bath3W, yBed3End, xW + bath3W, yBath3End, e2F + 0.9, wallHF2, 0.45, matInteriorWall);
  addWall(f2, xW + 0.4, yBath3End, xSp, yBath3End, e2F + 0.9, wallHF2, 0.45, matInteriorWall);
  addWall(f2, xSp, yBath3End + 4.4, xSp, yE - 0.4, e2F + 0.9, wallHF2, 0.45, matInteriorWall);
  addWall(f2, xW + 0.4, yD, xSp - 3.8, yD, e2F + 0.9, wallHF2, 0.45, matInteriorWall);
  addWall(f2, xSp + 3.4, yD, xE - 0.4, yD, e2F + 0.9, wallHF2, 0.45, matInteriorWall);
  addWall(f2, xSp, bathYSplit, xE - 0.4, bathYSplit, e2F + 0.9, wallHF2, 0.45, matInteriorWall);

  const f2E = e2F + 1.02;
  addBedroomFurniture(f2, (xW + xVoidStart) * 0.5, (yA + yBed3End) * 0.5, f2E, 'east', true, matTeak, matLinen, matTerracottaFabric, matWardrobe);
  addBathroomFixtures(f2, xW + 0.4, yBed3End + 0.4, bath3W - 0.8, yBath3End - yBed3End - 0.8, f2E, matStone, matQuartz, matGlass);
  addBedroomFurniture(f2, (xW + xSp) * 0.5, (yBath3End + yD) * 0.5, f2E, 'east', true, matTeak, matLinen, matSageFabric, matWardrobe);
  addBedroomFurniture(f2, (xW + xSp) * 0.5, (yD + yE) * 0.5, f2E, 'north', true, matTeak, matLinen, matTerracottaFabric, matWardrobe);
  addBathroomFixtures(f2, xSp + 0.4, yD + 0.4, xE - xSp - 0.8, bathYSplit - yD - 0.6, f2E, matStone, matQuartz, matGlass);
  addBathroomFixtures(f2, xSp + 0.4, bathYSplit + 0.4, xE - xSp - 0.8, yE - bathYSplit - 0.8, f2E, matStone, matQuartz, matGlass);
  addSlidingGlassUnit(f2, (xW + xSp) * 0.5, yE, e2F + 0.95, Math.max(6.4, xSp - xW - 4.0), 9.0, 'south', matCharcoal, matGlass, 3);

  // =========================================================================
  // 6. P1-EXACT SCULPTURAL FRONT FACADE (Continuous S-Curve Brick Jali Ribbon +
  //    Arched Concrete East Portals + Nested 2F West Cove!) + WEST MAIN-ROAD JALI ARCHES!
  // =========================================================================
  const p1FrontFacade = buildP1SculpturalFrontFacade(
    xW,
    xE,
    yA,
    e1F,
    e2F,
    eRF,
    matConcrete,
    matBrick,
    matBrickDark,
    matTeak,
    matClearRailGlass,
    matBronze,
    matLed
  );
  f2.add(p1FrontFacade);
  cutawayShells.push(p1FrontFacade);

  // Rhythmic Perforated Terracotta Jali Sun-Screen Panels flanking the Curved West Main-Road Balconies!
  for (const [jy0, jy1] of [[yA + 1.0, yA + 4.8], [yC - 1.5, yC + 2.2], [yD - 2.0, yD + 2.2], [yE - 3.6, yE - 0.4]]) {
    const jaliBand = new THREE.Mesh(new THREE.BoxGeometry(0.52, eRF + wallHRF - e1F, jy1 - jy0), matJali);
    jaliBand.position.set(wx(xW - 1.35), (e1F + eRF + wallHRF) * 0.5, wz((jy0 + jy1) * 0.5));
    jaliBand.castShadow = true;
    f2.add(jaliBand);
  }
  for (const fy of [yA + 0.8, yC - 1.6, yD - 2.2, yE - 0.2]) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(1.9, eRF + wallHRF - e1F, 0.42), matConcrete);
    fin.position.set(wx(xW - 0.75), (e1F + eRF + wallHRF) * 0.5, wz(fy));
    fin.castShadow = true;
    f2.add(fin);
  }

  // =========================================================================
  // 7. THIRD / SKY-RESORT LEVEL (+37'-6" · 11'-0" CEILING!) — BED 6 SKY PENTHOUSE MASTER (203 sf),
  //    WEST SKY VERANDA, SKY POOL LOUNGE, 14'-6"x8' GLASS INFINITY POOL & 20°S SOLAR-WING!
  // =========================================================================
  const rfSlab = buildFloorSlabWithCutouts(xW - 0.3, xE + 0.3, yA, yE + 0.6, 0.95, eRF, matConcrete, [stairHole]);
  roof.add(rfSlab);

  // 3F RIGHT (WEST) BOLDLY PROJECTING SMOOTH CURVED CONCRETE CRESCENT SUNSET TERRACE (Matching P1 Top-Right 1:1!)
  const f3WestCrescentPoly: [number, number][] = [
    [xW, yA + 0.4],
    [xW - 0.25, yA - 2.4],
    [xW + 1.4, yA - 4.3],
    [xW + 5.6, yA - 4.5],
    [xW + 9.4, yA - 4.1],
    [xW + 11.4, yA - 2.6],
    [xW + 11.8, yA],
    [xW, yA],
  ];
  const f3WestCrescentLip: [number, number][] = f3WestCrescentPoly.slice(0, 7);
  const f3OrganicBalc = buildOrganicCurvedBalconyBowl(f3WestCrescentPoly, f3WestCrescentLip, eRF, matConcrete, matTeak, matBronze, matClearRailGlass, matLed, true);
  addTerraceLoungeSet(f3OrganicBalc, xW + 5.6, yA - 2.2, eRF + 0.96, matTeak, matSofa, matStone);
  const f3RightBrickCap = new THREE.Mesh(new THREE.BoxGeometry(1.05, 3.2, 0.72), matBrick);
  f3RightBrickCap.position.set(wx(xW - 0.9), eRF + 2.45, wz(yA - 3.65));
  f3RightBrickCap.castShadow = true;
  f3OrganicBalc.add(f3RightBrickCap);
  roof.add(f3OrganicBalc);
  cutawayShells.push(f3OrganicBalc);

  if (cad?.curved_balconies.west_3f) {
    roof.add(buildOrganicCurvedBalconyBowl(cad.curved_balconies.west_3f.poly, cad.curved_balconies.west_3f.outer_arc, eRF, matConcrete, matTeak, matBronze, matClearRailGlass, matLed, true));
  }
  roof.add(buildOrganicCurvedBalconyBowl(seBalcPts, seOuterLip, eRF, matConcrete, matTeak, matBronze, matClearRailGlass, matLed, true));

  // Hollow 3F Sky Penthouse Master (Bed 6 NW) + Closet/Spa Bath 6 (NE) + Sky Pool Lounge & Wet Bar!
  const rfH = wallHRF;
  addWall(roof, xE - 0.3, yA, xE - 0.3, yD, eRF + 0.95, rfH, 0.7, matPlaster);
  addWall(roof, xStW - 0.4, yD, xE - 0.3, yD, eRF + 0.95, rfH, 0.7, matPlaster);
  addWall(roof, xW + 0.4, yC, xSp - 3.8, yC, eRF + 0.95, rfH, 0.45, matInteriorWall);
  addWall(roof, xSp, yC, xE - 0.3, yC, eRF + 0.95, rfH, 0.45, matInteriorWall);
  addWall(roof, xSp, yA, xSp, yC, eRF + 0.95, rfH, 0.45, matInteriorWall);
  addWall(roof, xSp, yA + rfDressH, xE - 0.3, yA + rfDressH, eRF + 0.95, rfH, 0.45, matInteriorWall);
  const rfNorthGlass = addSlidingGlassUnit(roof, midX, yA, eRF + 1.0, coreW - 2.2, 9.4, 'north', matCharcoal, matGlass, 5);
  const rfWestGlass = addSlidingGlassUnit(roof, xW + 0.25, (yA + yD) * 0.5, eRF + 1.0, yD - yA - 3.0, 9.2, 'west', matCharcoal, matGlass, 5);
  const rfPoolGlass = addSlidingGlassUnit(roof, (xW + xStW) * 0.5 - 1.0, yD, eRF + 1.0, xStW - xW - 6.0, 9.2, 'south', matCharcoal, matGlass, 3);
  const rfWarmGlow = new THREE.PointLight(0xffdfa8, 30, 32, 1.4);
  rfWarmGlow.position.set(wx(midX), eRF + 7.5, wz(yA + 6.0));
  roof.add(rfWarmGlow);
  cutawayShells.push(rfNorthGlass, rfWestGlass, rfPoolGlass);

  addBedroomFurniture(roof, (xW + xSp) * 0.5, yA + 8.0, eRF + 1.05, 'east', true, matTeak, matLinen, matTerracottaFabric, matWardrobe);
  addBathroomFixtures(roof, xSp + 0.4, yA + rfDressH + 0.4, xE - xSp - 0.8, yC - (yA + rfDressH) - 0.8, eRF + 1.05, matStone, matQuartz, matGlass);
  const skyBar = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.1, 7.2), matTeak);
  skyBar.position.set(wx(xW + 2.4), eRF + 2.6, wz(yC + 5.6));
  const skySofa = new THREE.Mesh(new THREE.BoxGeometry(7.2, 2.3, 3.2), matSofa);
  skySofa.position.set(wx(xW + 9.2), eRF + 2.2, wz(yC + 4.4));
  roof.add(skyBar, skySofa);

  // CONCEALED LOW-PROFILE 4,500L OVERHEAD WATER TANK CHAMBER TUCKED CLEANLY AT REAR/EAST ROOF CORE (0% STREET BULK & 0% PV SHADE!)
  const ohtW = xE - xSp - 0.6;
  const ohtL = 8.4;
  const ohtH = 3.8;
  const ohtX = xSp + ohtW * 0.5 + 0.2;
  const ohtY = yC + 3.2;
  const ohtBox = new THREE.Mesh(new THREE.BoxGeometry(ohtW, ohtH, ohtL), matConcrete);
  ohtBox.position.set(wx(ohtX), eRF + rfH + 0.8 + ohtH * 0.5, wz(ohtY));
  ohtBox.castShadow = true;
  roof.add(ohtBox);

  // Operable Monsoon Stairwell Roof Vent right atop Aligned 4'-0" East Ribbon Staircase!
  const skX = xStW + (xE - xStW) * 0.5;
  const skY = (ySt0 + ySt1) * 0.5;
  const skCurb = new THREE.Mesh(new THREE.BoxGeometry(xE - xStW - 0.2, 0.9, 9.6), matConcrete);
  skCurb.position.set(wx(skX), eRF + rfH + 0.6, wz(skY));
  const skGlass = new THREE.Mesh(new THREE.BoxGeometry(xE - xStW + 0.1, 0.16, 9.8), matGlass);
  skGlass.position.set(wx(skX), eRF + rfH + 1.12, wz(skY));
  roof.add(skCurb, skGlass);

  // P1-EXACT SLEEK CANTILEVERED FLOATING DARK-FASCIA & GLOWING SLATTED BURMA-TEAK ROOFTOP CANOPY
  const canopyY = eRF + rfH + 1.05;
  const canopyW = coreW + 2.6;
  const canopyD = yD - yA + 5.2;
  const canopyZ = (yA - 3.6 + yD + 1.6) * 0.5;
  const canopySlab = new THREE.Mesh(new THREE.BoxGeometry(canopyW, 0.72, canopyD), matCharcoal);
  canopySlab.position.set(wx(midX - 0.2), canopyY + 0.36, wz(canopyZ));
  canopySlab.castShadow = true;
  const canopyTeak = new THREE.Mesh(new THREE.BoxGeometry(canopyW - 0.8, 0.18, canopyD - 0.8), matTeak);
  canopyTeak.position.set(wx(midX - 0.2), canopyY - 0.05, wz(canopyZ));
  const canopyCoveN = new THREE.Mesh(new THREE.BoxGeometry(canopyW - 1.8, 0.12, 0.24), matLed);
  canopyCoveN.position.set(wx(midX - 0.2), canopyY - 0.14, wz(yA - 2.6));
  const canopyCoveW = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, canopyD - 3.0), matLed);
  canopyCoveW.position.set(wx(xW - 0.8), canopyY - 0.14, wz(canopyZ));
  roof.add(canopySlab, canopyTeak, canopyCoveN, canopyCoveW);

  // OPTIMAL 20° TRUE-SOUTH 11x580W BIFACIAL SOLAR ARRAY IN TWO CYCLONE-RATED LOW-PROFILE ROWS!
  // (Identical 9,826 kWh/yr optimal 20°S yield + 55% lower BNBC wind uplift + sleek low silhouette matching P1!)
  const wingW = canopyW - 2.2;
  const pvCellMat = new THREE.MeshStandardMaterial({ color: 0x0f2c59, metalness: 0.74, roughness: 0.15 });
  const pvAluMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.2 });
  const pvW = (wingW - 1.6) / 6 - 0.24;
  for (let row = 0; row < 2; row++) {
    const nCols = row === 0 ? 6 : 5;
    const rowGroup = new THREE.Group();
    rowGroup.position.set(wx(midX - 0.2), canopyY + 1.55, wz(yA + 5.2 + row * 8.6));
    rowGroup.rotation.x = THREE.MathUtils.degToRad(20.0); // True-South 20° optimal Faridpur tilt!
    const rowW = nCols * (pvW + 0.24) - 0.24;
    rowGroup.add(new THREE.Mesh(new THREE.BoxGeometry(rowW + 0.6, 0.18, 6.2), matCharcoal));
    for (let c = 0; c < nCols; c++) {
      const pv = new THREE.Group();
      pv.add(
        new THREE.Mesh(new THREE.BoxGeometry(pvW, 0.14, 6.0), pvAluMat),
        new THREE.Mesh(new THREE.BoxGeometry(pvW - 0.2, 0.2, 5.75), pvCellMat)
      );
      pv.position.set(-rowW * 0.5 + (c + 0.5) * pvW + c * 0.24, 0.18, 0);
      rowGroup.add(pv);
    }
    roof.add(rowGroup);
  }

  // 6-Column Glass-Edge Rooftop Infinity Lap Pool (South-West Bay D-E — Acrylic West & South Edges Visible from Main Road!)
  const pSpec = state.geometry.pool_ft;
  const pCx = wx(xW + 1.2 + pSpec.w * 0.5);
  const pCz = wz(yE - pSpec.l * 0.5 - 0.3);
  const pDepth = 4.0;
  const poolFloorMat = new THREE.MeshStandardMaterial({ map: texPool, roughness: 0.25 });
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x0694a2,
    emissiveIntensity: 0.28,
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
    opacity: 0.34,
    side: THREE.DoubleSide,
  });

  const sunDeck = new THREE.Mesh(new THREE.BoxGeometry(coreW + 1.0, 0.42, yE - yD + 1.6), matTeak);
  sunDeck.position.set(wx(midX), eRF + 1.15, wz((yD + yE) * 0.5));
  roof.add(sunDeck);

  const poolBasin = new THREE.Mesh(new THREE.BoxGeometry(pSpec.w, pDepth - 0.5, pSpec.l), poolFloorMat);
  poolBasin.position.set(pCx, eRF + 1.1 + (pDepth - 0.5) * 0.5, pCz);
  const pWallE = new THREE.Mesh(new THREE.BoxGeometry(0.8, pDepth, pSpec.l + 0.8), matConcrete);
  pWallE.position.set(pCx + pSpec.w * 0.5 + 0.3, eRF + 1.1 + pDepth * 0.5, pCz);
  const pWallN = new THREE.Mesh(new THREE.BoxGeometry(pSpec.w + 0.8, pDepth, 0.8), matConcrete);
  pWallN.position.set(pCx, eRF + 1.1 + pDepth * 0.5, pCz - pSpec.l * 0.5 - 0.3);
  const acrylicW = new THREE.Mesh(new THREE.BoxGeometry(0.24, pDepth - 0.3, pSpec.l + 0.1), acrylicMat);
  acrylicW.position.set(pCx - pSpec.w * 0.5 - 0.1, eRF + 1.1 + pDepth * 0.5, pCz);
  const acrylicS = new THREE.Mesh(new THREE.BoxGeometry(pSpec.w + 0.1, pDepth - 0.3, 0.24), acrylicMat);
  acrylicS.position.set(pCx, eRF + 1.1 + pDepth * 0.5, pCz + pSpec.l * 0.5 + 0.1);
  const poolWaterMesh = new THREE.Mesh(new THREE.BoxGeometry(pSpec.w - 0.1, 0.28, pSpec.l - 0.1), waterMat);
  poolWaterMesh.position.set(pCx, eRF + 1.1 + pDepth - 0.25, pCz);
  roof.add(poolBasin, pWallE, pWallN, acrylicW, acrylicS, poolWaterMesh);

  for (const lx of [xW + 3.4, xW + 7.2, xW + 11.0]) {
    const base = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.55, 3.0), matTeak);
    base.position.set(wx(lx), eRF + 1.65, wz(yD + 1.8));
    const cushion = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.32, 2.7), matLinen);
    cushion.position.set(wx(lx), eRF + 2.08, wz(yD + 1.8));
    roof.add(base, cushion);
  }

  root.add(gf, f1, f2, roof, stairsGroup);

  // =========================================================================
  // 8. STRUCTURAL & SUB-PLINTH MEP X-RAY SKELETON (11 COLS + 6-COL POOL + SEPTIC/SOAK/UGR + OHT!)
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
    const hFt = col.grid === 'A' ? eRF + rfH + 6.5 : col.grid === 'C' ? eRF + rfH + 3.0 : eRF + 1.0;
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(col.size_in[0] / 12, hFt, col.size_in[1] / 12), cMat);
    mesh.position.set(wx(col.x_ft), hFt * 0.5, wz(col.y_ft));
    structuralGroup.add(mesh);
  }
  for (const elev of [e1F, e2F, eRF]) {
    for (const gy of [yA, yC, yD, yE]) {
      const isPoolRoof = elev >= eRF - 0.5 && (gy === yD || gy === yE);
      const bh = isPoolRoof ? 1.85 : 1.3;
      const beam = new THREE.Mesh(new THREE.BoxGeometry(coreW - 0.6, bh, 1.0), isPoolRoof ? bPool : bStd);
      beam.position.set(wx(midX), elev - bh * 0.5, wz(gy));
      structuralGroup.add(beam);
    }
    for (const lx of [xW + 0.5, xE - 0.5]) {
      const lBeam = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.65, yC - yA), bStd);
      lBeam.position.set(wx(lx), elev - 0.82, wz((yA + yC) * 0.5));
      structuralGroup.add(lBeam);
    }
  }
  const ohtTankMesh = new THREE.Mesh(
    new THREE.BoxGeometry(ohtW - 1.0, 4.8, ohtL - 1.0),
    new THREE.MeshStandardMaterial({ color: 0x06b6d4, emissive: 0x0891b2, emissiveIntensity: 0.65 })
  );
  ohtTankMesh.position.set(wx(ohtX), eRF + rfH + 3.8, wz(ohtY));
  structuralGroup.add(ohtTankMesh);

  // Sub-Plinth MEP Chambers visible in X-Ray mode (6,880L 3-Chamber Septic Tank + 5' Soak Pit + 10,160L UGR!)
  if (mep) {
    const septicMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xb45309, emissiveIntensity: 0.55 });
    const ugrMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0369a1, emissiveIntensity: 0.55 });
    const sepBox = new THREE.Mesh(new THREE.BoxGeometry(mep.septic_tank.w, 5.5, mep.septic_tank.h), septicMat);
    sepBox.position.set(wx(mep.septic_tank.x + mep.septic_tank.w * 0.5), -1.2, wz(mep.septic_tank.y + mep.septic_tank.h * 0.5));
    const soakCyl = new THREE.Mesh(new THREE.CylinderGeometry(mep.soak_pit.r, mep.soak_pit.r, 7.5, 16), septicMat);
    soakCyl.position.set(wx(mep.soak_pit.cx), -2.2, wz(mep.soak_pit.cy));
    const ugrBox = new THREE.Mesh(new THREE.BoxGeometry(mep.ugr.w, 5.8, mep.ugr.h), ugrMat);
    ugrBox.position.set(wx(mep.ugr.x + mep.ugr.w * 0.5), -1.3, wz(mep.ugr.y + mep.ugr.h * 0.5));
    structuralGroup.add(sepBox, soakCyl, ugrBox);
  }
  structuralGroup.visible = false;
  root.add(structuralGroup);

  // =========================================================================
  // 9. VERIFIED BMD FARIDPUR SSE 170° MONSOON BREEZE & 23'-6" OPEN-LOUNGE STACK STREAMLINES!
  // =========================================================================
  const windMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.82 });
  const stackMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.85 });
  const windCurves: [THREE.Vector3[], THREE.Material][] = [
    [[new THREE.Vector3(wx(14), 12, wz(64)), new THREE.Vector3(wx(13), 16, wz(42)), new THREE.Vector3(wx(12), 19, wz(20)), new THREE.Vector3(wx(11), 20, wz(-10))], windMat],
    [[new THREE.Vector3(wx(16), 25, wz(64)), new THREE.Vector3(wx(15), 27, wz(40)), new THREE.Vector3(wx(14), 29, wz(16)), new THREE.Vector3(wx(13), 30, wz(-12))], windMat],
    [[new THREE.Vector3(wx(16), 18, wz(18)), new THREE.Vector3(wx(atrCx), 29, wz(atrCz)), new THREE.Vector3(wx(xStW + 2.0), 39, wz((yC + yD) * 0.5)), new THREE.Vector3(wx(xStW + 2.0), 54, wz((yC + yD) * 0.5))], stackMat],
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
    cutawayShells,
    stairsGroup,
    structuralGroup,
    windGroup,
    biFoldGates,
    louverPanels,
    enclosureMaterials,
    poolWaterMesh,
  };
}
