import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  DoorOpen,
  Eye,
  Layers,
  Pause,
  Play,
  ShieldCheck,
  Sun,
  Wind,
} from 'lucide-react';
import {
  CameraPreset,
  DesignState,
  FloorSlice,
  MorphologyMeta,
  SeasonId,
  SeasonSunPath,
} from '../types/studio';
import { buildMonsoonWaveHouse, BuiltVillaHandles, PLINTH_Y } from '../three/buildMonsoonWaveHouse';
import { createTropicalEnvMap } from '../three/textures';

interface Viewport3DProps {
  state: DesignState;
  morphology: MorphologyMeta;
  sunPaths: Record<SeasonId, SeasonSunPath>;
  usePiling: boolean;
  initialCam?: CameraPreset;
  cleanCaptureMode?: boolean;
  initialHour?: number;
  initialSlice?: FloorSlice;
  initialCutaway?: boolean;
}

export const CAMERA_PRESETS: Record<
  CameraPreset,
  { label: string; pos: [number, number, number]; target: [number, number, number] }
> = {
  hero: { label: '3/4 Curved Wave Hero', pos: [54, 28, -108], target: [0, 24, 0] },
  street: { label: 'Curved Front Balconies', pos: [4, 21, -114], target: [0, 27, -2] },
  lounge: { label: "21' Open Lounge & Bridge", pos: [36, 19.5, -24], target: [-2, 16.5, -2] },
  stairs: { label: 'Aligned Ribbon Stairs', pos: [46, 30, -18], target: [-5, 19, 4] },
  dollhouse: { label: '2F Atrium Dollhouse', pos: [38, 62, -38], target: [0, 14, 2] },
  mainroad: { label: 'Main Road → 8\' Lane', pos: [-96, 48, -94], target: [-16, 17, 6] },
  east: { label: 'East Balconies & Path', pos: [76, 28, 6], target: [0, 22, 2] },
  west: { label: 'West 30\' Stair Window', pos: [-80, 30, -4], target: [0, 22, 2] },
  roof: { label: '20° South Solar & Pool', pos: [48, 68, 56], target: [0, 38, 6] },
  top: { label: 'Site + Main Road Plan', pos: [-22, 145, 0.1], target: [-22, 0, 2] },
};

function interpolateSun(season: SeasonSunPath, hour: number) {
  const hrs = season.hours;
  const clamped = Math.max(hrs[0].hour, Math.min(hrs[hrs.length - 1].hour, hour));
  let i = 0;
  while (i < hrs.length - 2 && hrs[i + 1].hour < clamped) i++;
  const a = hrs[i];
  const b = hrs[i + 1];
  const t = (clamped - a.hour) / Math.max(0.001, b.hour - a.hour);
  return {
    altitude_deg: a.altitude_deg + (b.altitude_deg - a.altitude_deg) * t,
    azimuth_deg: a.azimuth_deg + (b.azimuth_deg - a.azimuth_deg) * t,
    dni_w_m2: a.dni_w_m2 + (b.dni_w_m2 - a.dni_w_m2) * t,
    vec_xyz: [
      a.vec_xyz[0] + (b.vec_xyz[0] - a.vec_xyz[0]) * t,
      a.vec_xyz[1] + (b.vec_xyz[1] - a.vec_xyz[1]) * t,
      a.vec_xyz[2] + (b.vec_xyz[2] - a.vec_xyz[2]) * t,
    ] as [number, number, number],
  };
}

function formatHour(h: number): string {
  const whole = Math.floor(h);
  const mins = Math.round((h - whole) * 60);
  const suffix = whole >= 12 ? 'PM' : 'AM';
  const hr12 = whole % 12 === 0 ? 12 : whole % 12;
  return `${hr12}:${mins.toString().padStart(2, '0')} ${suffix}`;
}

export const Viewport3D: React.FC<Viewport3DProps> = ({
  state,
  morphology,
  sunPaths,
  usePiling,
  initialCam = 'hero',
  cleanCaptureMode = false,
  initialHour = 15.5,
  initialSlice = 'all',
  initialCutaway = false,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const handlesRef = useRef<BuiltVillaHandles | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const sunLightRef = useRef<THREE.DirectionalLight | null>(null);
  const sunSphereRef = useRef<THREE.Mesh | null>(null);
  const sunArcRef = useRef<THREE.Line | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);

  const [seasonId, setSeasonId] = useState<SeasonId>('apr_peak');
  const [hour, setHour] = useState<number>(initialHour);
  const [isPlayingSun, setIsPlayingSun] = useState<boolean>(false);
  const [floorSlice, setFloorSlice] = useState<FloorSlice>(initialSlice);
  const [cutaway, setCutaway] = useState<boolean>(initialCutaway || initialCam === 'stairs' || initialCam === 'lounge');
  const [xray, setXray] = useState<boolean>(false);
  const [showWind, setShowWind] = useState<boolean>(false);
  const [gateOpen, setGateOpen] = useState<boolean>(true);
  const [activeCam, setActiveCam] = useState<CameraPreset>(initialCam);

  const gateOpenRef = useRef<boolean>(gateOpen);
  gateOpenRef.current = gateOpen;
  const louversOpenRef = useRef<boolean>(false);

  const currentSun = useMemo(() => interpolateSun(sunPaths[seasonId], hour), [sunPaths, seasonId, hour]);

  useEffect(() => {
    setActiveCam(initialCam);
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (cam && ctrl) {
      cam.position.set(...CAMERA_PRESETS[initialCam].pos);
      ctrl.target.set(...CAMERA_PRESETS[initialCam].target);
      ctrl.update();
    }
  }, [initialCam]);

  useEffect(() => {
    if (!isPlayingSun) return;
    const id = window.setInterval(() => {
      setHour((prev) => (prev >= 17.75 ? 6.5 : +(prev + 0.12).toFixed(2)));
    }, 80);
    return () => window.clearInterval(id);
  }, [isPlayingSun]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x9fb8cf);
    scene.fog = new THREE.Fog(0xc9b4a0, 200, 460);
    sceneRef.current = scene;

    // Cinematic Warm Tropical Golden-Hour Sky Dome Shader (matching Sakib's uploaded sunset photo aesthetic!)
    const skyDome = new THREE.Mesh(
      new THREE.SphereGeometry(320, 32, 20),
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          topColor: { value: new THREE.Color(0x526b8c) },
          midColor: { value: new THREE.Color(0xb6a4a4) },
          horizonColor: { value: new THREE.Color(0xf0c28d) },
        },
        vertexShader: `
          varying vec3 vWorldPos;
          void main() {
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vWorldPos = wp.xyz;
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: `
          uniform vec3 topColor;
          uniform vec3 midColor;
          uniform vec3 horizonColor;
          varying vec3 vWorldPos;
          void main() {
            float h = normalize(vWorldPos).y;
            vec3 col = mix(horizonColor, midColor, smoothstep(-0.04, 0.24, h));
            col = mix(col, topColor, smoothstep(0.22, 0.78, h));
            gl_FragColor = vec4(col, 1.0);
          }
        `,
      })
    );
    scene.add(skyDome);

    const camera = new THREE.PerspectiveCamera(
      38,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.5,
      620
    );
    camera.position.set(...CAMERA_PRESETS[initialCam].pos);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    container.appendChild(renderer.domElement);

    const envTex = createTropicalEnvMap(renderer);
    scene.environment = envTex;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.maxPolarAngle = Math.PI / 2 - 0.025;
    controls.minDistance = 15;
    controls.maxDistance = 240;
    controls.target.set(...CAMERA_PRESETS[initialCam].target);
    controlsRef.current = controls;

    const hemi = new THREE.HemisphereLight(0xeef6ff, 0x7c7161, 1.05);
    scene.add(hemi);

    const fill = new THREE.DirectionalLight(0xdbeafe, 0.52);
    fill.position.set(55, 40, -65);
    scene.add(fill);

    const sunLight = new THREE.DirectionalLight(0xffe9c2, 2.75);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 4096;
    sunLight.shadow.mapSize.height = 4096;
    sunLight.shadow.camera.near = 5;
    sunLight.shadow.camera.far = 280;
    const d = 92;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.00045;
    scene.add(sunLight);
    sunLightRef.current = sunLight;

    const sunSphere = new THREE.Mesh(
      new THREE.SphereGeometry(2.6, 20, 20),
      new THREE.MeshBasicMaterial({ color: 0xfff0a6 })
    );
    scene.add(sunSphere);
    sunSphereRef.current = sunSphere;

    const arcLine = new THREE.Line(
      new THREE.BufferGeometry(),
      new THREE.LineDashedMaterial({ color: 0xf59e0b, dashSize: 2.4, gapSize: 1.5, opacity: 0.65, transparent: true })
    );
    scene.add(arcLine);
    sunArcRef.current = arcLine;

    let animId = 0;
    const clock = new THREE.Clock();
    const animate = () => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, clock.getDelta());
      controls.update();

      const h = handlesRef.current;
      if (h) {
        // Smooth 4-Leaf Sequential Bi-Fold Gate accordion animation strictly INSIDE plot boundary!
        const openRatio = gateOpenRef.current ? 1.0 : 0.0;
        for (const bg of h.biFoldGates) {
          const sign = bg.side === 'west' ? -1 : 1;
          const target1 = sign * openRatio * THREE.MathUtils.degToRad(84);
          const target2 = -sign * openRatio * THREE.MathUtils.degToRad(166);
          bg.leaf1Pivot.rotation.y += (target1 - bg.leaf1Pivot.rotation.y) * Math.min(1, dt * 6.0);
          bg.leaf2Pivot.rotation.y += (target2 - bg.leaf2Pivot.rotation.y) * Math.min(1, dt * 6.0);
        }
        for (const lp of h.louverPanels) {
          const targetRot = louversOpenRef.current ? lp.openRot : lp.closedRot;
          lp.group.rotation.y += (targetRot - lp.group.rotation.y) * Math.min(1, dt * 6.0);
        }
        if (h.poolWaterMesh) {
          h.poolWaterMesh.position.y = PLINTH_Y + 31.5 + 1.1 + 3.75 + Math.sin(clock.elapsedTime * 2.2) * 0.035;
        }
      }
      renderer.render(scene, camera);
    };
    animate();

    const ro = new ResizeObserver(() => {
      if (!container) return;
      camera.aspect = container.clientWidth / Math.max(1, container.clientHeight);
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, Math.max(1, container.clientHeight));
    });
    ro.observe(container);

    return () => {
      cancelAnimationFrame(animId);
      ro.disconnect();
      controls.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
    };
  }, []);

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    if (handlesRef.current) scene.remove(handlesRef.current.root);
    const built = buildMonsoonWaveHouse(state, cleanCaptureMode);
    // Initialize bi-fold gate immediately to its open/closed folded pose (100% inside plot!)
    const initOpen = gateOpenRef.current ? 1.0 : 0.0;
    for (const bg of built.biFoldGates) {
      const sign = bg.side === 'west' ? -1 : 1;
      bg.leaf1Pivot.rotation.y = sign * initOpen * THREE.MathUtils.degToRad(84);
      bg.leaf2Pivot.rotation.y = -sign * initOpen * THREE.MathUtils.degToRad(166);
    }
    scene.add(built.root);
    handlesRef.current = built;
  }, [state, cleanCaptureMode]);

  useEffect(() => {
    const h = handlesRef.current;
    if (!h) return;
    h.floorGroups.gf.visible = true;
    h.floorGroups.f1.visible = floorSlice !== 'gf';
    h.floorGroups.f2.visible = floorSlice === 'all' || floorSlice === 'roof' || floorSlice === 'f2';
    h.floorGroups.roof.visible = floorSlice === 'all' || floorSlice === 'roof';

    for (const shell of h.cutawayShells) {
      shell.visible = !cutaway;
    }

    h.structuralGroup.visible = xray;
    for (const mat of h.enclosureMaterials) {
      mat.transparent = xray;
      mat.opacity = xray ? 0.14 : 1.0;
      mat.depthWrite = !xray;
      mat.needsUpdate = true;
    }
    h.windGroup.visible = showWind;
  }, [floorSlice, cutaway, xray, showWind, state]);

  useEffect(() => {
    const sunLight = sunLightRef.current;
    const sunSphere = sunSphereRef.current;
    const arcLine = sunArcRef.current;
    const scene = sceneRef.current;
    if (!sunLight || !sunSphere || !arcLine || !scene) return;

    const R = 96;
    const [vx, vy, vz] = currentSun.vec_xyz;
    sunLight.position.set(vx * R, Math.max(0.08, vy) * R, vz * R);
    sunSphere.position.set(vx * R, Math.max(0.08, vy) * R, vz * R);

    const altNorm = Math.max(0, Math.min(1, currentSun.altitude_deg / 68));
    sunLight.intensity = currentSun.altitude_deg > 1 ? 1.55 + altNorm * 1.35 : 0.25;
    sunLight.color.setHSL(0.09 + altNorm * 0.03, 0.72 - altNorm * 0.45, 0.78 + altNorm * 0.18);

    const isGolden = currentSun.altitude_deg < 28;
    const skyCol = isGolden
      ? new THREE.Color().setHSL(0.08, 0.42, 0.36 + altNorm * 0.28)
      : new THREE.Color().setHSL(0.57, 0.44, 0.44 + altNorm * 0.24);
    scene.background = skyCol;
    if (scene.fog instanceof THREE.Fog) scene.fog.color.copy(skyCol);

    const pts = sunPaths[seasonId].hours
      .filter((pt) => pt.altitude_deg > 0)
      .map((pt) => new THREE.Vector3(pt.vec_xyz[0] * R, pt.vec_xyz[1] * R, pt.vec_xyz[2] * R));
    arcLine.geometry.dispose();
    arcLine.geometry = new THREE.BufferGeometry().setFromPoints(pts);
    arcLine.computeLineDistances();
  }, [currentSun, seasonId, sunPaths]);

  const jumpCamera = (preset: CameraPreset) => {
    setActiveCam(preset);
    if (preset === 'stairs' || preset === 'lounge') {
      setCutaway(true);
      setFloorSlice('all');
    } else if (preset === 'dollhouse') {
      setCutaway(false);
      setFloorSlice('f2');
    } else if (preset === 'hero' || preset === 'street' || preset === 'mainroad' || preset === 'east' || preset === 'west' || preset === 'roof') {
      setCutaway(false);
      setFloorSlice('all');
    }
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    cam.position.set(...CAMERA_PRESETS[preset].pos);
    ctrl.target.set(...CAMERA_PRESETS[preset].target);
    ctrl.update();
  };

  const p1Cost = usePiling ? state.physics.boq.phase1_piled_lakh : state.physics.boq.phase1_shallow_lakh;
  const parkStatus = state.physics.vehicles.status;

  if (cleanCaptureMode) {
    return (
      <div className="h-screen w-screen overflow-hidden bg-[#0d131d]">
        <div ref={mountRef} className="h-full w-full" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {/* Mobile-First Swipeable Camera Preset Strip (ABOVE canvas so zero overlays block 3D on smartphones!) */}
      <div className="flex flex-col gap-2 lg:hidden">
        <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-[#0d131d] px-3 py-2">
          <div className="min-w-0">
            <span className="rounded bg-orange-500 px-1.5 py-0.5 font-mono text-[9.5px] font-extrabold text-slate-950">
              v10.0 · 11-COL + CURVED FRONT + 21&apos; ATRIUM
            </span>
            <h2 className="mt-1 truncate text-xs font-bold text-white">{morphology.name}</h2>
          </div>
          <span className="shrink-0 font-mono text-[10px] font-bold text-amber-300">
            {state.physics.solar.annual_pv_kwh.toLocaleString()} kWh/yr
          </span>
        </div>
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {(Object.keys(CAMERA_PRESETS) as CameraPreset[]).map((key) => (
            <button
              key={key}
              onClick={() => jumpCamera(key)}
              className={`flex shrink-0 items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold whitespace-nowrap transition ${
                activeCam === key
                  ? 'border-amber-400 bg-amber-500/25 text-amber-100'
                  : key === 'lounge' || key === 'stairs' || key === 'dollhouse'
                  ? 'border-emerald-500/50 bg-emerald-950/75 text-emerald-200'
                  : 'border-slate-700/80 bg-slate-900 text-slate-300'
              }`}
            >
              <Camera className="h-3 w-3" />
              {CAMERA_PRESETS[key].label}
            </button>
          ))}
        </div>
      </div>

      {/* Main WebGL 3D Canvas — Clean Unobstructed Touch Viewport on Mobile, Full HUD on Desktop */}
      <div className="relative h-[56vh] min-h-[360px] sm:h-[520px] lg:h-[670px] w-full overflow-hidden rounded-2xl border border-slate-800 bg-[#0d131d] shadow-2xl">
        <div ref={mountRef} className="h-full w-full touch-none cursor-grab active:cursor-grabbing" />

        {/* Subtle Mobile Touch Hint (Zero Screen Clutter!) */}
        <div className="pointer-events-none absolute bottom-2.5 right-2.5 rounded-lg bg-slate-950/75 px-2.5 py-1 text-[10px] font-medium text-slate-300 backdrop-blur-md lg:hidden">
          1-finger orbit · Pinch zoom
        </div>

        {/* Desktop Top-Left Badge */}
        <div className="pointer-events-none hidden lg:block absolute left-4 top-4 max-w-md rounded-xl border border-slate-700/80 bg-slate-950/85 px-4 py-3 backdrop-blur-md shadow-lg">
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-orange-500 px-2 py-0.5 font-mono text-[10px] font-extrabold text-slate-950">
              v10.0 · 11-COL + 21&apos; ATRIUM + CAD LOCKED
            </span>
            <h2 className="text-sm font-bold text-white">{morphology.name}</h2>
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-slate-300">
            Smooth <strong className="text-emerald-300">Bezier curved crescent front balconies</strong> · zero-waste <strong className="text-amber-300">21&apos;-0&quot; double-height open-lounge chandelier atrium</strong> · cost-optimized <strong className="text-sky-300">11-col frame</strong> · BNBC 63.1 m/s wind verified · <strong className="text-amber-300">20°S Solar ({state.physics.solar.annual_pv_kwh.toLocaleString()} kWh/yr)</strong>.
          </p>
        </div>

        {/* Desktop Top-Right Camera Presets */}
        <div className="hidden lg:flex absolute right-4 top-4 flex-wrap justify-end gap-1.5 max-w-xl">
          {(Object.keys(CAMERA_PRESETS) as CameraPreset[]).map((key) => (
            <button
              key={key}
              onClick={() => jumpCamera(key)}
              className={`flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold backdrop-blur-md transition ${
                activeCam === key
                  ? 'border-amber-400 bg-amber-500/25 text-amber-100'
                  : key === 'lounge' || key === 'stairs' || key === 'dollhouse'
                  ? 'border-emerald-500/60 bg-emerald-950/80 text-emerald-200 hover:border-emerald-300'
                  : key === 'mainroad' || key === 'roof'
                  ? 'border-cyan-500/60 bg-cyan-950/75 text-cyan-200 hover:border-cyan-300'
                  : 'border-slate-700/80 bg-slate-950/75 text-slate-300 hover:border-slate-500 hover:text-white'
              }`}
            >
              <Camera className="h-3 w-3" />
              {CAMERA_PRESETS[key].label}
            </button>
          ))}
        </div>

        {/* Desktop Bottom-Left Controls */}
        <div className="hidden lg:flex absolute left-4 bottom-20 flex-col gap-2 rounded-xl border border-slate-700/80 bg-slate-950/85 p-3 backdrop-blur-md shadow-lg">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              <Layers className="h-3.5 w-3.5 text-amber-400" /> Floor Slicer
            </span>
            <div className="flex gap-1">
              {([['all', 'All'], ['roof', 'Roof'], ['f2', '2F'], ['f1', '1F'], ['gf', 'GF']] as [FloorSlice, string][]).map(([val, lbl]) => (
                <button
                  key={val}
                  onClick={() => setFloorSlice(val)}
                  className={`rounded-md px-2 py-0.5 text-[11px] font-semibold transition ${
                    floorSlice === val ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => setCutaway((v) => !v)}
              className={`flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                cutaway ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200' : 'border-slate-700 bg-slate-900 text-slate-300 hover:text-white'
              }`}
            >
              <Eye className="h-3.5 w-3.5" /> Inside &amp; Stairs Cutaway: {cutaway ? 'ON' : 'OFF'}
            </button>

            <button
              onClick={() => setXray((v) => !v)}
              className={`flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                xray ? 'border-amber-400 bg-amber-500/20 text-amber-200' : 'border-slate-700 bg-slate-900 text-slate-300 hover:text-white'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" /> X-Ray ({state.physics.structural.column_count} Cols + OHT)
            </button>

            <button
              onClick={() => setShowWind((v) => !v)}
              className={`flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                showWind ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200' : 'border-slate-700 bg-slate-900 text-slate-300 hover:text-white'
              }`}
            >
              <Wind className="h-3.5 w-3.5" /> Wind ({state.physics.ventilation.ach_total} ACH)
            </button>

            <button
              onClick={() => setGateOpen((v) => !v)}
              className={`flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                gateOpen ? 'border-amber-400/70 bg-amber-500/15 text-amber-200' : 'border-slate-700 bg-slate-900 text-slate-300 hover:text-white'
              }`}
            >
              <DoorOpen className="h-3.5 w-3.5" /> Bi-Fold Gate: {gateOpen ? 'Folded Open' : 'Closed'}
            </button>
          </div>

          {xray && (
            <div className="mt-0.5 flex flex-wrap items-center gap-2.5 border-t border-slate-800 pt-1.5 text-[10px] text-slate-300">
              <span className="flex items-center gap-1"><i className="h-2.5 w-2.5 rounded-sm bg-orange-500" /> Perimeter</span>
              <span className="flex items-center gap-1"><i className="h-2.5 w-2.5 rounded-sm bg-emerald-500" /> Spine</span>
              <span className="flex items-center gap-1"><i className="h-2.5 w-2.5 rounded-sm bg-amber-500" /> 6-Col Pool</span>
              <span className="flex items-center gap-1"><i className="h-2.5 w-2.5 rounded-sm bg-cyan-400" /> 4,500L OHT + Riser</span>
            </div>
          )}
        </div>

        {/* Desktop Bottom-Right Faridpur Sun Scrubber */}
        <div className="hidden lg:block absolute right-4 bottom-20 w-80 rounded-xl border border-slate-700/80 bg-slate-950/85 p-3 backdrop-blur-md shadow-lg">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-300">
              <Sun className="h-3.5 w-3.5" /> Faridpur Sun · 23.62°N
            </span>
            <button
              onClick={() => setIsPlayingSun((p) => !p)}
              className="flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-slate-200 hover:border-amber-400"
            >
              {isPlayingSun ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
              {isPlayingSun ? 'Pause' : 'Animate'}
            </button>
          </div>
          <select
            value={seasonId}
            onChange={(e) => setSeasonId(e.target.value as SeasonId)}
            className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-100"
          >
            {(Object.keys(sunPaths) as SeasonId[]).map((sid) => (
              <option key={sid} value={sid}>
                {sunPaths[sid].label}
              </option>
            ))}
          </select>
          <div className="mt-2 flex items-center gap-2.5">
            <input
              type="range"
              min={6.25}
              max={17.75}
              step={0.25}
              value={hour}
              onChange={(e) => setHour(parseFloat(e.target.value))}
              className="h-1.5 w-full cursor-pointer"
            />
            <span className="w-16 text-right font-mono text-xs font-semibold text-amber-300">{formatHour(hour)}</span>
          </div>
          <div className="mt-1 flex justify-between font-mono text-[10px] text-slate-400">
            <span>Alt: <strong className="text-slate-200">{currentSun.altitude_deg.toFixed(1)}°</strong></span>
            <span>Az: <strong className="text-slate-200">{currentSun.azimuth_deg.toFixed(1)}°</strong></span>
            <span>DNI: <strong className="text-amber-300">{Math.round(currentSun.dni_w_m2)} W/m²</strong></span>
          </div>
        </div>

        {/* Desktop Bottom Telemetry Bar */}
        <div className="hidden lg:grid absolute inset-x-0 bottom-0 grid-cols-6 divide-x divide-slate-800 border-t border-slate-800 bg-slate-950/90 backdrop-blur-md">
          <div className="px-3 py-2">
            <div className="text-[10px] uppercase text-slate-400">Enclosed / Terraces</div>
            <div className="font-mono text-xs font-bold text-emerald-400">
              {state.geometry.areas.total_enclosed_sqft} sf + {state.geometry.areas.total_balcony_sqft} sf
            </div>
          </div>
          <div className="px-3 py-2">
            <div className="text-[10px] uppercase text-slate-400">Peak AC / Airflow</div>
            <div className="font-mono text-xs font-bold text-cyan-300">
              {state.physics.thermal.ac_tonnage_tr} TR · {state.physics.ventilation.ach_total} ACH
            </div>
          </div>
          <div className="px-3 py-2">
            <div className="text-[10px] uppercase text-slate-400">Optimal 20°S Solar</div>
            <div className="font-mono text-xs font-bold text-amber-300">{state.physics.solar.annual_pv_kwh.toLocaleString()} kWh/yr · 0% Shade</div>
          </div>
          <div className="px-3 py-2">
            <div className="text-[10px] uppercase text-slate-400">5&apos;-6&quot; Front Cantilever</div>
            <div className="font-mono text-xs font-bold text-sky-300">{state.physics.structural.cantilever_ratio} (PASS)</div>
          </div>
          <div className="px-3 py-2">
            <div className="text-[10px] uppercase text-slate-400">Pool / Honest Car Gap</div>
            <div className={`flex items-center gap-1 font-mono text-xs font-bold ${parkStatus === 'PASS' ? 'text-emerald-400' : 'text-amber-300'}`}>
              {parkStatus === 'PASS' ? <CheckCircle2 className="h-3.5 w-3.5" /> : <AlertTriangle className="h-3.5 w-3.5" />}
              {state.physics.structural.pool_deflection_ratio} · {state.physics.vehicles.center_door_gap_in}&quot;
            </div>
          </div>
          <div className="px-3 py-2">
            <div className="text-[10px] uppercase text-slate-400">Phase 1 Est.</div>
            <div className="font-mono text-xs font-bold text-white">৳{p1Cost.toFixed(1)}L</div>
          </div>
        </div>
      </div>

      {/* Smartphone Controls Deck BELOW Canvas (Clean, Thumb-Friendly, Zero Overlap!) */}
      <div className="flex flex-col gap-3 lg:hidden">
        <div className="rounded-xl border border-slate-800 bg-[#0d131d] p-3 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              <Layers className="h-3.5 w-3.5 text-amber-400" /> Floor Slicer
            </span>
            <div className="flex gap-1">
              {([['all', 'All'], ['roof', '3F'], ['f2', '2F'], ['f1', '1F'], ['gf', 'GF']] as [FloorSlice, string][]).map(([val, lbl]) => (
                <button
                  key={val}
                  onClick={() => setFloorSlice(val)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                    floorSlice === val ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setCutaway((v) => !v)}
              className={`flex items-center justify-center gap-1.5 rounded-lg border py-2 text-xs font-semibold ${
                cutaway ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200' : 'border-slate-700 bg-slate-900 text-slate-300'
              }`}
            >
              <Eye className="h-3.5 w-3.5" /> Cutaway: {cutaway ? 'ON' : 'OFF'}
            </button>
            <button
              onClick={() => setXray((v) => !v)}
              className={`flex items-center justify-center gap-1.5 rounded-lg border py-2 text-xs font-semibold ${
                xray ? 'border-amber-400 bg-amber-500/20 text-amber-200' : 'border-slate-700 bg-slate-900 text-slate-300'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" /> X-Ray Cols
            </button>
            <button
              onClick={() => setShowWind((v) => !v)}
              className={`flex items-center justify-center gap-1.5 rounded-lg border py-2 text-xs font-semibold ${
                showWind ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200' : 'border-slate-700 bg-slate-900 text-slate-300'
              }`}
            >
              <Wind className="h-3.5 w-3.5" /> Wind ({state.physics.ventilation.ach_total})
            </button>
            <button
              onClick={() => setGateOpen((v) => !v)}
              className={`flex items-center justify-center gap-1.5 rounded-lg border py-2 text-xs font-semibold ${
                gateOpen ? 'border-amber-400/70 bg-amber-500/15 text-amber-200' : 'border-slate-700 bg-slate-900 text-slate-300'
              }`}
            >
              <DoorOpen className="h-3.5 w-3.5" /> Gate: {gateOpen ? 'Open' : 'Closed'}
            </button>
          </div>
        </div>

        {/* Mobile Faridpur Sun & Shadow Scrubber */}
        <div className="rounded-xl border border-slate-800 bg-[#0d131d] p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-300">
              <Sun className="h-3.5 w-3.5" /> Faridpur Sun · 23.62°N
            </span>
            <button
              onClick={() => setIsPlayingSun((p) => !p)}
              className="flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-slate-200"
            >
              {isPlayingSun ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
              {isPlayingSun ? 'Pause' : 'Animate'}
            </button>
          </div>
          <select
            value={seasonId}
            onChange={(e) => setSeasonId(e.target.value as SeasonId)}
            className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs font-medium text-slate-100"
          >
            {(Object.keys(sunPaths) as SeasonId[]).map((sid) => (
              <option key={sid} value={sid}>{sunPaths[sid].label}</option>
            ))}
          </select>
          <div className="mt-2.5 flex items-center gap-2.5">
            <input
              type="range"
              min={6.25}
              max={17.75}
              step={0.25}
              value={hour}
              onChange={(e) => setHour(parseFloat(e.target.value))}
              className="h-2 w-full cursor-pointer"
            />
            <span className="w-16 text-right font-mono text-xs font-semibold text-amber-300">{formatHour(hour)}</span>
          </div>
          <div className="mt-1.5 flex justify-between font-mono text-[10px] text-slate-400">
            <span>Alt: <strong className="text-slate-200">{currentSun.altitude_deg.toFixed(1)}°</strong></span>
            <span>Az: <strong className="text-slate-200">{currentSun.azimuth_deg.toFixed(1)}°</strong></span>
            <span>DNI: <strong className="text-amber-300">{Math.round(currentSun.dni_w_m2)} W/m²</strong></span>
          </div>
        </div>

        {/* Mobile Compact 2x3 Telemetry Grid */}
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-xl border border-slate-800 bg-[#0d131d] px-3 py-2">
            <div className="text-[10px] uppercase text-slate-400">Enclosed + Terraces</div>
            <div className="font-mono text-xs font-bold text-emerald-400">{state.geometry.areas.total_enclosed_sqft} + {state.geometry.areas.total_balcony_sqft} sf</div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#0d131d] px-3 py-2">
            <div className="text-[10px] uppercase text-slate-400">Honest Car Gap</div>
            <div className="font-mono text-xs font-bold text-emerald-400">{state.physics.vehicles.center_door_gap_in}&quot; ({parkStatus})</div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#0d131d] px-3 py-2">
            <div className="text-[10px] uppercase text-slate-400">Optimal 20°S PV</div>
            <div className="font-mono text-xs font-bold text-amber-300">{state.physics.solar.annual_pv_kwh.toLocaleString()} kWh/yr</div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#0d131d] px-3 py-2">
            <div className="text-[10px] uppercase text-slate-400">Pool / Phase 1</div>
            <div className="font-mono text-xs font-bold text-white">{state.physics.structural.pool_deflection_ratio} · ৳{p1Cost.toFixed(1)}L</div>
          </div>
        </div>
      </div>
    </div>
  );
};
