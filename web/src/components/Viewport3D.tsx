import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  Camera,
  DoorOpen,
  Layers,
  ShieldCheck,
  Sun,
  Wind,
  AlertTriangle,
  CheckCircle2,
  Play,
  Pause,
} from 'lucide-react';
import {
  DesignState,
  FloorSlice,
  MorphologyId,
  MorphologyMeta,
  SeasonId,
  SeasonSunPath,
} from '../types/studio';
import { buildArchitectureModel, BuiltModelHandles } from '../three/buildMorphology';

interface Viewport3DProps {
  state: DesignState;
  morphology: MorphologyMeta;
  sunPaths: Record<SeasonId, SeasonSunPath>;
  usePiling: boolean;
}

type CameraPreset = 'hero' | 'street' | 'east' | 'west' | 'roof' | 'top';

const CAMERA_PRESETS: Record<CameraPreset, { label: string; pos: [number, number, number]; target: [number, number, number] }> = {
  hero: { label: '3/4 Hero Street', pos: [48, 34, -78], target: [0, 18, 2] },
  street: { label: "8' Lane Eye-Level", pos: [16, 7.5, -56], target: [-1, 17, 0] },
  east: { label: 'East Breeze Side', pos: [68, 28, 12], target: [0, 18, 2] },
  west: { label: 'West Sunset Veil', pos: [-66, 26, -14], target: [0, 18, 2] },
  roof: { label: 'Rooftop Pool & Solar', pos: [38, 60, 48], target: [0, 34, 8] },
  top: { label: 'Aerial Top Plan', pos: [0.1, 102, 0.1], target: [0, 0, 0] },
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
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const handlesRef = useRef<BuiltModelHandles | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const sunLightRef = useRef<THREE.DirectionalLight | null>(null);
  const sunSphereRef = useRef<THREE.Mesh | null>(null);
  const sunArcRef = useRef<THREE.Line | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);

  const [seasonId, setSeasonId] = useState<SeasonId>('apr_peak');
  const [hour, setHour] = useState<number>(10.0); // 10:00 AM crisp sunlit East/North hero architectural light!
  const [isPlayingSun, setIsPlayingSun] = useState<boolean>(false);
  const [floorSlice, setFloorSlice] = useState<FloorSlice>('all');
  const [xray, setXray] = useState<boolean>(false);
  const [showWind, setShowWind] = useState<boolean>(false);
  const [gateOpen, setGateOpen] = useState<boolean>(true);
  const [activeCam, setActiveCam] = useState<CameraPreset>('hero');

  const gateOpenRef = useRef<boolean>(gateOpen);
  gateOpenRef.current = gateOpen;

  const currentSun = useMemo(
    () => interpolateSun(sunPaths[seasonId], hour),
    [sunPaths, seasonId, hour]
  );

  // Auto-animate sun path when Play is pressed
  useEffect(() => {
    if (!isPlayingSun) return;
    const id = window.setInterval(() => {
      setHour((prev) => (prev >= 17.8 ? 6.5 : +(prev + 0.12).toFixed(2)));
    }, 80);
    return () => window.clearInterval(id);
  }, [isPlayingSun]);

  // Initialize Three.js WebGL Scene ONCE
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x111824);
    scene.fog = new THREE.Fog(0x111824, 115, 240);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(
      40,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.5,
      420
    );
    camera.position.set(...CAMERA_PRESETS.hero.pos);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.maxPolarAngle = Math.PI / 2 - 0.03;
    controls.minDistance = 16;
    controls.maxDistance = 155;
    controls.target.set(...CAMERA_PRESETS.hero.target);
    controlsRef.current = controls;

    // Hemisphere + Crisp Architectural Fill + Real Faridpur Sun Directional Light
    const hemi = new THREE.HemisphereLight(0xf0f7ff, 0x7c7061, 1.15);
    scene.add(hemi);

    const fill = new THREE.DirectionalLight(0xcce4ff, 0.75);
    fill.position.set(45, 42, -55);
    scene.add(fill);

    const sunLight = new THREE.DirectionalLight(0xfff5df, 2.55);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 5;
    sunLight.shadow.camera.far = 210;
    const d = 58;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.0005;
    scene.add(sunLight);
    sunLightRef.current = sunLight;

    // Glowing 3D Sun Sphere indicating exact Faridpur sun bearing/altitude
    const sunSphere = new THREE.Mesh(
      new THREE.SphereGeometry(2.6, 20, 20),
      new THREE.MeshBasicMaterial({ color: 0xfde047 })
    );
    scene.add(sunSphere);
    sunSphereRef.current = sunSphere;

    // Subtle Solar Arc Path Line
    const arcLine = new THREE.Line(
      new THREE.BufferGeometry(),
      new THREE.LineDashedMaterial({ color: 0xf59e0b, dashSize: 2.2, gapSize: 1.4, opacity: 0.75, transparent: true })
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
        // Smooth sliding gate animation
        const targetX = gateOpenRef.current ? h.gateOpenX : h.gateClosedX;
        h.slidingGateMesh.position.x += (targetX - h.slidingGateMesh.position.x) * Math.min(1, dt * 6.5);
        // Subtle water shimmer
        if (h.poolWaterMesh) {
          h.poolWaterMesh.position.y = 32.6 + 3.75 + Math.sin(clock.elapsedTime * 2.2) * 0.04;
        }
      }
      renderer.render(scene, camera);
    };
    animate();

    const ro = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    return () => {
      cancelAnimationFrame(animId);
      ro.disconnect();
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Rebuild 3D Geometry cleanly whenever Morphology or Setback State changes
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    if (handlesRef.current) {
      scene.remove(handlesRef.current.root);
    }
    const built = buildArchitectureModel(state, morphology.id as MorphologyId);
    scene.add(built.root);
    handlesRef.current = built;
  }, [state, morphology.id]);

  // Apply Floor Slicer, Structural X-Ray, and Wind Streamlines toggles cleanly
  useEffect(() => {
    const h = handlesRef.current;
    if (!h) return;

    h.floorGroups.gf.visible = true;
    h.floorGroups.f1.visible = floorSlice === 'all' || floorSlice === 'roof' || floorSlice === 'f2' || floorSlice === 'f1';
    h.floorGroups.f2.visible = floorSlice === 'all' || floorSlice === 'roof' || floorSlice === 'f2';
    h.floorGroups.roof.visible = floorSlice === 'all' || floorSlice === 'roof';

    h.structuralGroup.visible = xray;
    for (const mat of h.enclosureMaterials) {
      mat.transparent = xray;
      mat.opacity = xray ? 0.14 : 1.0;
      mat.depthWrite = !xray;
      mat.needsUpdate = true;
    }

    h.windGroup.visible = showWind;
  }, [floorSlice, xray, showWind, state]);

  // Update Real-Time Faridpur Sun Position, Arc & Sky Ambience
  useEffect(() => {
    const sunLight = sunLightRef.current;
    const sunSphere = sunSphereRef.current;
    const arcLine = sunArcRef.current;
    const scene = sceneRef.current;
    if (!sunLight || !sunSphere || !arcLine || !scene) return;

    const R = 76;
    const [vx, vy, vz] = currentSun.vec_xyz;
    const safeY = Math.max(0.06, vy);
    sunLight.position.set(vx * R, safeY * R, vz * R);
    sunSphere.position.set(vx * R, safeY * R, vz * R);

    // Realistic bright architectural daylight sky shifting warmly toward dusk
    const altNorm = Math.max(0, Math.min(1, currentSun.altitude_deg / 70));
    sunLight.intensity = currentSun.altitude_deg > 1 ? 1.25 + altNorm * 1.55 : 0.25;
    const warmColor = new THREE.Color().setHSL(0.09 + altNorm * 0.03, 0.65 - altNorm * 0.42, 0.74 + altNorm * 0.22);
    sunLight.color.copy(warmColor);

    const skyCol = new THREE.Color().setHSL(0.57, 0.36, 0.18 + altNorm * 0.28);
    scene.background = skyCol;
    if (scene.fog instanceof THREE.Fog) {
      scene.fog.color.copy(skyCol);
    }

    // Update solar arc curve for selected season
    const pts = sunPaths[seasonId].hours
      .filter((pt) => pt.altitude_deg > 0)
      .map((pt) => new THREE.Vector3(pt.vec_xyz[0] * R, pt.vec_xyz[1] * R, pt.vec_xyz[2] * R));
    arcLine.geometry.dispose();
    arcLine.geometry = new THREE.BufferGeometry().setFromPoints(pts);
    arcLine.computeLineDistances();
  }, [currentSun, seasonId, sunPaths]);

  const jumpCamera = (preset: CameraPreset) => {
    setActiveCam(preset);
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    cam.position.set(...CAMERA_PRESETS[preset].pos);
    ctrl.target.set(...CAMERA_PRESETS[preset].target);
    ctrl.update();
  };

  const p1Cost = usePiling ? state.physics.boq.phase1_piled_lakh : state.physics.boq.phase1_shallow_lakh;
  const parkStatus = state.physics.vehicles.status;

  return (
    <div className="flex flex-col gap-3">
      {/* Main 3D Canvas + Floating Controls */}
      <div className="relative h-[580px] lg:h-[640px] w-full overflow-hidden rounded-2xl border border-slate-800 bg-[#0d131d] shadow-2xl">
        <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />

        {/* Top-Left: Active Morphology Badge + Non-Boxy Principle */}
        <div className="pointer-events-none absolute left-4 top-4 max-w-md rounded-xl border border-slate-700/70 bg-slate-950/80 px-4 py-3 backdrop-blur-md">
          <div className="flex items-center gap-2">
            <span
              className="inline-flex h-6 w-6 items-center justify-center rounded-md text-xs font-extrabold text-slate-950"
              style={{ backgroundColor: morphology.color_accent }}
            >
              {morphology.code}
            </span>
            <h2 className="text-sm font-bold tracking-tight text-white">{morphology.name}</h2>
            <span className="ml-auto rounded-full bg-amber-500/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-amber-300">
              Score {state.score.overall}/100
            </span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
            {morphology.anti_box_principle}
          </p>
        </div>

        {/* Top-Right: Camera Presets */}
        <div className="absolute right-4 top-4 flex flex-wrap justify-end gap-1.5 max-w-xs sm:max-w-md">
          {(Object.keys(CAMERA_PRESETS) as CameraPreset[]).map((key) => (
            <button
              key={key}
              onClick={() => jumpCamera(key)}
              className={`flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold backdrop-blur-md transition ${
                activeCam === key
                  ? 'border-amber-400/70 bg-amber-500/20 text-amber-200'
                  : 'border-slate-700/80 bg-slate-950/75 text-slate-300 hover:border-slate-500 hover:text-white'
              }`}
            >
              <Camera className="h-3 w-3" />
              {CAMERA_PRESETS[key].label}
            </button>
          ))}
        </div>

        {/* Mid-Left: Engineering Overlay Toggles (Floor Slicer, Structural X-Ray, Wind, Sliding Gate) */}
        <div className="absolute left-4 bottom-24 flex flex-col gap-2 rounded-xl border border-slate-700/75 bg-slate-950/85 p-3 backdrop-blur-md">
          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            <Layers className="h-3.5 w-3.5 text-amber-400" />
            Floor Slicer
          </div>
          <div className="flex gap-1">
            {(
              [
                ['all', 'All'],
                ['roof', 'Roof'],
                ['f2', '2F'],
                ['f1', '1F'],
                ['gf', 'GF'],
              ] as [FloorSlice, string][]
            ).map(([val, lbl]) => (
              <button
                key={val}
                onClick={() => setFloorSlice(val)}
                className={`rounded-md px-2 py-1 text-[11px] font-semibold transition ${
                  floorSlice === val
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-slate-800/90 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>

          <div className="mt-1 flex flex-wrap gap-1.5">
            <button
              onClick={() => setXray((v) => !v)}
              className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition ${
                xray
                  ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                  : 'border-slate-700 bg-slate-900/90 text-slate-300 hover:text-white'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Structural X-Ray ({state.physics.structural.column_count} Cols)
            </button>

            <button
              onClick={() => setShowWind((v) => !v)}
              className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition ${
                showWind
                  ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                  : 'border-slate-700 bg-slate-900/90 text-slate-300 hover:text-white'
              }`}
            >
              <Wind className="h-3.5 w-3.5" />
              S/SE Wind ({state.physics.ventilation.ach_total} ACH)
            </button>

            <button
              onClick={() => setGateOpen((v) => !v)}
              className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition ${
                gateOpen
                  ? 'border-amber-400/60 bg-amber-500/15 text-amber-200'
                  : 'border-slate-700 bg-slate-900/90 text-slate-300 hover:text-white'
              }`}
            >
              <DoorOpen className="h-3.5 w-3.5" />
              Gate: {gateOpen ? 'Open' : 'Closed'}
            </button>
          </div>

          {xray && (
            <div className="mt-1 flex flex-wrap items-center gap-3 border-t border-slate-800 pt-2 text-[10px] text-slate-300">
              <span className="flex items-center gap-1"><i className="h-2.5 w-2.5 rounded-sm bg-orange-500" /> Perimeter</span>
              <span className="flex items-center gap-1"><i className="h-2.5 w-2.5 rounded-sm bg-emerald-500" /> Hidden Spine</span>
              <span className="flex items-center gap-1"><i className="h-2.5 w-2.5 rounded-sm bg-amber-500" /> 6-Col Pool Bay</span>
              <span className="flex items-center gap-1"><i className="h-2.5 w-2.5 rounded-sm bg-red-500" /> {state.physics.structural.pool_beam_size_in} Pool Girders</span>
            </div>
          )}
        </div>

        {/* Bottom-Right: Real-Time Faridpur Solar & Shadow Scrubber */}
        <div className="absolute right-4 bottom-24 w-72 sm:w-80 rounded-xl border border-slate-700/75 bg-slate-950/88 p-3 backdrop-blur-md">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-300">
              <Sun className="h-3.5 w-3.5" />
              Faridpur Sun · 23.62°N
            </div>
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
            className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-100 focus:border-amber-400 focus:outline-none"
          >
            {(Object.keys(sunPaths) as SeasonId[]).map((sid) => (
              <option key={sid} value={sid}>
                {sunPaths[sid].label}
              </option>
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
              className="h-1.5 w-full cursor-pointer"
            />
            <span className="w-16 text-right font-mono text-xs font-semibold text-amber-300">
              {formatHour(hour)}
            </span>
          </div>

          <div className="mt-1.5 flex justify-between font-mono text-[10px] text-slate-400">
            <span>Alt: <strong className="text-slate-200">{currentSun.altitude_deg.toFixed(1)}°</strong></span>
            <span>Az: <strong className="text-slate-200">{currentSun.azimuth_deg.toFixed(1)}°</strong></span>
            <span>DNI: <strong className="text-amber-300">{Math.round(currentSun.dni_w_m2)} W/m²</strong></span>
          </div>
        </div>

        {/* Bottom Full-Width Live Engineering Telemetry Strip */}
        <div className="absolute inset-x-0 bottom-0 grid grid-cols-3 sm:grid-cols-6 divide-x divide-slate-800 border-t border-slate-800 bg-slate-950/92 backdrop-blur-md">
          <div className="px-3 py-2">
            <div className="text-[10px] uppercase tracking-wider text-slate-400">Enclosed / Balconies</div>
            <div className="font-mono text-xs font-bold text-white">
              {state.geometry.areas.total_enclosed_sqft} / <span className="text-emerald-400">+{state.geometry.areas.total_balcony_sqft} sf</span>
            </div>
          </div>
          <div className="px-3 py-2">
            <div className="text-[10px] uppercase tracking-wider text-slate-400">West Solar Cut</div>
            <div className="font-mono text-xs font-bold text-amber-300">
              -{state.physics.solar.west_heat_reduction_pct}% <span className="text-slate-400 font-normal">({state.physics.solar.annual_pv_kwh} kWh)</span>
            </div>
          </div>
          <div className="px-3 py-2">
            <div className="text-[10px] uppercase tracking-wider text-slate-400">Peak AC / Airflow</div>
            <div className="font-mono text-xs font-bold text-cyan-300">
              {state.physics.thermal.ac_tonnage_tr} TR · {state.physics.ventilation.ach_total} ACH
            </div>
          </div>
          <div className="px-3 py-2">
            <div className="text-[10px] uppercase tracking-wider text-slate-400">Pool Deflection</div>
            <div className="flex items-center gap-1 font-mono text-xs font-bold text-emerald-400">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {state.physics.structural.pool_deflection_ratio} <span className="text-slate-400 font-normal">(≤L/480)</span>
            </div>
          </div>
          <div className="px-3 py-2">
            <div className="text-[10px] uppercase tracking-wider text-slate-400">2-Car Door Gap</div>
            <div className={`flex items-center gap-1 font-mono text-xs font-bold ${parkStatus === 'PASS' ? 'text-emerald-400' : 'text-amber-300'}`}>
              {parkStatus === 'PASS' ? <CheckCircle2 className="h-3.5 w-3.5" /> : <AlertTriangle className="h-3.5 w-3.5" />}
              {state.physics.vehicles.center_door_gap_in}&quot; <span className="text-[10px] font-normal">({parkStatus})</span>
            </div>
          </div>
          <div className="px-3 py-2">
            <div className="text-[10px] uppercase tracking-wider text-slate-400">Phase 1 Est.</div>
            <div className="font-mono text-xs font-bold text-white">
              ৳{p1Cost.toFixed(1)}L <span className="text-slate-400 font-normal">/ Total ৳{(usePiling ? state.physics.boq.total_piled_lakh : state.physics.boq.total_shallow_lakh).toFixed(0)}L</span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Strengths & Tradeoffs Cards directly below 3D Canvas */}
      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-xl border border-emerald-500/25 bg-emerald-950/15 p-4">
          <div className="text-xs font-bold uppercase tracking-wider text-emerald-400">
            Why Option {morphology.code} Works Scientifically
          </div>
          <ul className="mt-2 space-y-1.5 text-xs text-slate-200">
            {morphology.strengths.map((s, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-amber-500/25 bg-amber-950/15 p-4">
          <div className="text-xs font-bold uppercase tracking-wider text-amber-300">
            Honest Engineering Trade-offs to Weigh
          </div>
          <ul className="mt-2 space-y-1.5 text-xs text-slate-200">
            {morphology.tradeoffs.map((t, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                <span>{t}</span>
              </li>
            ))}
            <li className="flex items-start gap-2">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-400" />
              <span>
                <strong>Current Parking Verdict ({state.setback_id === 'pourashava' ? 'Pourashava' : 'Strict BNBC'}):</strong>{' '}
                {state.physics.vehicles.verdict}
              </span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};
