import React, { useState } from 'react';
import {
  BookOpen,
  Box,
  Compass,
  FlaskConical,
  Home,
  Image as ImageIcon,
  LayoutGrid,
  MessageSquarePlus,
  ShieldAlert,
} from 'lucide-react';
import studioJson from './data/studio_data.json';
import {
  CameraPreset,
  FloorSlice,
  MorphologyId,
  ResearchAtlasData,
  SetbackId,
  StudioPayload,
  StudioTab,
  UnitSystem,
} from './types/studio';
import { HomePage } from './components/HomePage';
import { PhotoGallery } from './components/PhotoGallery';
import { ResearchAtlas } from './components/ResearchAtlas';
import { Viewport3D } from './components/Viewport3D';
import { Plans2D } from './components/Plans2D';
import { ScienceAudit } from './components/ScienceAudit';
import { FeedbackWorkflow } from './components/FeedbackWorkflow';

const DATA = studioJson as unknown as StudioPayload;

function getInitialParam<T extends string>(key: string, allowed: readonly T[], fallback: T): T {
  try {
    const val = new URLSearchParams(window.location.search).get(key) as T | null;
    if (val && allowed.includes(val)) return val;
  } catch {
    // ignore
  }
  return fallback;
}

export function App() {
  const morphId: MorphologyId = 'monsoon_wave';
  const [setbackId, setSetbackId] = useState<SetbackId>(() =>
    getInitialParam('sb', ['pourashava', 'bnbc'] as const, 'pourashava')
  );
  const [unit, setUnit] = useState<UnitSystem>(() =>
    getInitialParam('unit', ['imperial', 'metric'] as const, 'imperial')
  );
  const [usePiling, setUsePiling] = useState<boolean>(false);
  const [tab, setTab] = useState<StudioTab>(() =>
    getInitialParam('tab', ['home', 'gallery', 'research', '3d', 'plans', 'science', 'review'] as const, 'home')
  );
  const [activeCam, setActiveCam] = useState<CameraPreset>(() =>
    getInitialParam('cam', ['hero', 'street', 'lounge', 'stairs', 'dollhouse', 'mainroad', 'east', 'west', 'roof', 'top'] as const, 'hero')
  );
  const [pinnedRules, setPinnedRules] = useState<ResearchAtlasData['design_rules']>([]);

  const stateKey = `${morphId}__${setbackId}`;
  const activeState = DATA.states[stateKey];
  const activeMorph = DATA.morphologies[0];

  // Clean UI-free exact 3D camera geometry capture mode (?shot=...&hour=15.5&slice=all|f1|f2|gf&cutaway=1)
  const shotParam = (() => {
    try {
      const sp = new URLSearchParams(window.location.search);
      const s = sp.get('shot') as CameraPreset | null;
      const hr = parseFloat(sp.get('hour') || '15.5');
      const sl = (sp.get('slice') || 'all') as FloorSlice;
      const cw = sp.get('cutaway') === '1';
      if (s && (['hero', 'street', 'lounge', 'stairs', 'dollhouse', 'mainroad', 'east', 'west', 'roof', 'top'] as const).includes(s)) {
        return {
          cam: s,
          hour: Number.isFinite(hr) ? hr : 15.5,
          slice: (['all', 'roof', 'f2', 'f1', 'gf'] as const).includes(sl) ? sl : 'all',
          cutaway: cw,
        };
      }
    } catch {
      // ignore
    }
    return null;
  })();

  if (shotParam) {
    return (
      <Viewport3D
        state={activeState}
        morphology={activeMorph}
        sunPaths={DATA.sun_paths}
        usePiling={usePiling}
        initialCam={shotParam.cam}
        cleanCaptureMode
        initialHour={shotParam.hour}
        initialSlice={shotParam.slice}
        initialCutaway={shotParam.cutaway}
      />
    );
  }

  const togglePinRule = (rule: ResearchAtlasData['design_rules'][number]) => {
    setPinnedRules((prev) =>
      prev.some((r) => r.id === rule.id) ? prev.filter((r) => r.id !== rule.id) : [...prev, rule]
    );
  };

  const navigate = (nextTab: StudioTab, cam?: CameraPreset) => {
    if (cam) setActiveCam(cam);
    setTab(nextTab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navItems: [StudioTab, string, string, React.FC<{ className?: string }>][] = [
    ['home', 'Home', 'Home', Home],
    ['gallery', 'Photoreal & 3D (14)', 'Gallery', ImageIcon],
    ['3d', 'Interactive 3D Studio', '3D', Box],
    ['plans', 'White CAD & MEP', 'CAD', LayoutGrid],
    ['science', 'Science & BOQ Audit', 'Audit', FlaskConical],
    ['research', 'Site Research Atlas', 'Atlas', BookOpen],
    ['review', pinnedRules.length > 0 ? `Assess & Refine (${pinnedRules.length})` : 'Assess & Refine', 'Refine', MessageSquarePlus],
  ];

  return (
    <div className="min-h-screen bg-[#080c12] text-slate-100 pb-20 md:pb-0">
      {/* Compact Smartphone-First / Executive Desktop Header */}
      <header className="sticky top-0 z-30 border-b border-slate-800/90 bg-[#0b1018]/95 backdrop-blur-md">
        <div className="mx-auto max-w-[1680px] px-3 py-2 sm:px-5 lg:px-8 sm:py-3">
          <div className="flex items-center justify-between gap-2 sm:gap-3">
            {/* Brand Title */}
            <button onClick={() => navigate('home')} className="flex min-w-0 items-center gap-2.5 text-left group">
              <div className="flex h-8 w-8 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-600 text-slate-950 shadow-lg shadow-amber-500/20">
                <Compass className="h-4 w-4 sm:h-5 sm:w-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <h1 className="truncate text-sm sm:text-base font-extrabold tracking-tight text-white group-hover:text-amber-300 transition">
                    <span className="sm:hidden">Monsoon</span>
                    <span className="hidden sm:inline">{DATA.meta.project_name}</span>
                  </h1>
                  <span className="shrink-0 rounded-md bg-amber-500/20 px-1.5 sm:px-2 py-0.5 font-mono text-[10px] sm:text-[11px] font-bold text-amber-300">
                    {DATA.meta.version}
                  </span>
                </div>
                <p className="hidden sm:block text-[11px] text-slate-400 truncate">
                  {DATA.meta.location.name} · 3.01 Decimals · 6 Beds · 2 Cars · Rooftop Pool · 6.38 kW Solar
                </p>
              </div>
            </button>

            {/* Global Engineering Baselines: Units (ft/m), Setback & Foundation Soil */}
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <div className="flex items-center rounded-xl border border-slate-700/80 bg-slate-900/90 p-0.5 sm:p-1" title="Switch Imperial (ft-in / sf) or Metric (m / m²)">
                {(['imperial', 'metric'] as UnitSystem[]).map((u) => (
                  <button
                    key={u}
                    onClick={() => setUnit(u)}
                    className={`rounded-lg px-1.5 sm:px-2 py-1 font-mono text-[10px] sm:text-[11px] font-bold transition ${
                      unit === u
                        ? 'bg-cyan-500 text-slate-950 shadow'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {u === 'imperial' ? 'ft' : 'm'}
                  </button>
                ))}
              </div>

              <div className="flex items-center rounded-xl border border-slate-700/80 bg-slate-900/90 p-0.5 sm:p-1">
                <span className="hidden px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 lg:inline">
                  Setback
                </span>
                {(['pourashava', 'bnbc'] as SetbackId[]).map((sb) => (
                  <button
                    key={sb}
                    onClick={() => setSetbackId(sb)}
                    className={`rounded-lg px-2 sm:px-2.5 py-1 text-[11px] sm:text-xs font-semibold transition ${
                      setbackId === sb
                        ? 'bg-amber-500 text-slate-950 shadow'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {sb === 'pourashava' ? 'Pourashava' : 'BNBC'}
                  </button>
                ))}
              </div>

              <button
                onClick={() => setUsePiling((v) => !v)}
                className={`hidden md:flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                  usePiling
                    ? 'border-amber-400/70 bg-amber-500/15 text-amber-200'
                    : 'border-slate-700/80 bg-slate-900/90 text-slate-300 hover:text-white'
                }`}
                title="Toggle SPT Borehole Alluvial Bored Pile Contingency (+৳11.5L)"
              >
                <ShieldAlert className="h-3.5 w-3.5 text-amber-400" />
                Soil: {usePiling ? 'Bored Piles (+৳11.5L)' : 'Shallow Mat'}
              </button>
            </div>
          </div>

          {/* Desktop Primary Navigation Bar (Mobile uses clean bottom thumb dock!) */}
          <nav className="mt-3 hidden md:flex flex-wrap gap-1 rounded-xl border border-slate-800 bg-slate-950/85 p-1">
            {navItems.map(([id, label, , Icon]) => {
              const active = tab === id;
              const highlight = id === 'gallery' || id === 'research';
              return (
                <button
                  key={id}
                  onClick={() => navigate(id)}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'bg-amber-400 text-slate-950 shadow'
                      : highlight
                      ? 'text-amber-200/90 hover:bg-amber-500/15 hover:text-amber-100'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Dynamic Fluid Workspace (Adapts smoothly across Phone, Tablet, Laptop & Ultrawide!) */}
      <main className="mx-auto max-w-[1680px] px-3 py-3 sm:px-5 lg:px-8 sm:py-5">
        {/* Mobile Soil Toggle Strip (compact, non-sticky so it never eats viewport!) */}
        <div className="mb-3 flex items-center justify-between gap-2 rounded-xl border border-slate-800/90 bg-slate-900/60 px-3 py-1.5 md:hidden">
          <span className="text-[10px] font-medium text-slate-400 truncate">Faridpur · 3.01 Dec · 6 Beds · Pool</span>
          <button
            onClick={() => setUsePiling((v) => !v)}
            className={`flex shrink-0 items-center gap-1 rounded-lg border px-2 py-0.5 text-[10px] font-semibold transition ${
              usePiling
                ? 'border-amber-400/70 bg-amber-500/15 text-amber-200'
                : 'border-slate-700 bg-slate-950 text-slate-300'
            }`}
          >
            <ShieldAlert className="h-3 w-3 text-amber-400" />
            {usePiling ? 'Piles (+৳11.5L)' : 'Shallow Mat'}
          </button>
        </div>
        {tab === 'home' && (
          <HomePage
            data={DATA}
            state={activeState}
            morphology={activeMorph}
            usePiling={usePiling}
            unit={unit}
            onNavigate={navigate}
          />
        )}

        {tab === 'gallery' && (
          <PhotoGallery onOpenIn3D={(preset) => navigate('3d', preset)} />
        )}

        {tab === 'research' && (
          <ResearchAtlas
            atlas={DATA.research_atlas}
            annualPvKwh={activeState.physics.solar.annual_pv_kwh}
            annualSavingsBdt={activeState.physics.solar.annual_savings_bdt}
            pinnedRuleIds={pinnedRules.map((r) => r.id)}
            onPinRule={togglePinRule}
            onJumpTo3D={() => navigate('3d', 'hero')}
          />
        )}

        {tab === '3d' && (
          <Viewport3D
            state={activeState}
            morphology={activeMorph}
            sunPaths={DATA.sun_paths}
            usePiling={usePiling}
            initialCam={activeCam}
          />
        )}

        {tab === 'plans' && (
          <Plans2D state={activeState} morphology={activeMorph} unit={unit} onToggleUnit={setUnit} />
        )}

        {tab === 'science' && (
          <ScienceAudit
            data={DATA}
            state={activeState}
            morphology={activeMorph}
            usePiling={usePiling}
            onSelectState={(_mId, sbId) => setSetbackId(sbId)}
          />
        )}

        {tab === 'review' && (
          <FeedbackWorkflow
            data={DATA}
            activeMorphId={morphId}
            activeSetbackId={setbackId}
            activeState={activeState}
            usePiling={usePiling}
            pinnedRules={pinnedRules}
            onUnpinRule={(id) => setPinnedRules((prev) => prev.filter((r) => r.id !== id))}
          />
        )}
      </main>

      <footer className="mt-6 border-t border-slate-800/80 bg-[#0b1018] py-4 text-[11px] text-slate-500">
        <div className="mx-auto flex max-w-[1680px] flex-wrap items-center justify-between gap-2 px-3 sm:px-5 lg:px-8">
          <span>
            {DATA.meta.project_name} ({DATA.meta.version}) · Single Source of Truth: <code className="text-slate-400">spec/design_spec.json</code> → <code className="text-slate-400">engine/physics_engine.py</code>
          </span>
          <span>
            Preliminary bioclimatic &amp; architectural engineering · Final structural execution requires licensed BNBC/BUET stamp &amp; 25m SPT soil test.
          </span>
        </div>
      </footer>

      {/* Smartphone Fixed Bottom Thumb Navigation Dock (< md) */}
      <nav
        aria-label="Mobile Navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-800/95 bg-[#0a0f17]/95 backdrop-blur-lg md:hidden"
      >
        <div className="grid grid-cols-7 px-1 py-1.5">
          {navItems.map(([id, , shortLabel, Icon]) => {
            const active = tab === id;
            return (
              <button
                key={id}
                onClick={() => navigate(id)}
                className={`flex flex-col items-center justify-center gap-0.5 rounded-lg py-1 transition ${
                  active ? 'bg-amber-400/15 text-amber-300' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? 'text-amber-400' : ''}`} />
                <span className="text-[9.5px] font-bold leading-none tracking-tight">{shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

export default App;
