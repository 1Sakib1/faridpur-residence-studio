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

  return (
    <div className="min-h-screen bg-[#080c12] text-slate-100">
      {/* Streamlined Executive Architectural Header */}
      <header className="sticky top-0 z-30 border-b border-slate-800/90 bg-[#0b1018]/95 backdrop-blur-md">
        <div className="mx-auto max-w-[1440px] px-4 py-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Brand Title */}
            <button onClick={() => navigate('home')} className="flex items-center gap-3 text-left group">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-600 text-slate-950 shadow-lg shadow-amber-500/20">
                <Compass className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-base font-extrabold tracking-tight text-white group-hover:text-amber-300 transition">
                    {DATA.meta.project_name}
                  </h1>
                  <span className="rounded-md bg-amber-500/20 px-2 py-0.5 font-mono text-[11px] font-bold text-amber-300">
                    {DATA.meta.version}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  {DATA.meta.location.name} · 3.01 Decimals · 6 Beds · 2 Cars · Rooftop Pool · 6.38 kW Solar
                </p>
              </div>
            </button>

            {/* Global Engineering Baselines: Setback & Foundation Soil */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center rounded-xl border border-slate-700/80 bg-slate-900/90 p-1">
                <span className="hidden px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 sm:inline">
                  Setback
                </span>
                {(['pourashava', 'bnbc'] as SetbackId[]).map((sb) => (
                  <button
                    key={sb}
                    onClick={() => setSetbackId(sb)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                      setbackId === sb
                        ? 'bg-amber-500 text-slate-950 shadow'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {DATA.setbacks[sb].short_label}
                  </button>
                ))}
              </div>

              <button
                onClick={() => setUsePiling((v) => !v)}
                className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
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

          {/* Primary Navigation Bar */}
          <nav className="mt-3 flex flex-wrap gap-1 rounded-xl border border-slate-800 bg-slate-950/85 p-1">
            {(
              [
                ['home', 'Home', Home],
                ['gallery', 'Visual Gallery (8)', ImageIcon],
                ['research', 'Site Research Atlas', BookOpen],
                ['3d', 'Interactive 3D Studio', Box],
                ['plans', '2D Plans & Parking', LayoutGrid],
                ['science', 'Science & BOQ Audit', FlaskConical],
                ['review', pinnedRules.length > 0 ? `Assess & Refine (${pinnedRules.length})` : 'Assess & Refine', MessageSquarePlus],
              ] as [StudioTab, string, React.FC<{ className?: string }>][]
            ).map(([id, label, Icon]) => {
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

      {/* Main Content Workspace */}
      <main className="mx-auto max-w-[1440px] px-4 py-5">
        {tab === 'home' && (
          <HomePage
            data={DATA}
            state={activeState}
            morphology={activeMorph}
            usePiling={usePiling}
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
          <Plans2D state={activeState} morphology={activeMorph} />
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

      <footer className="mt-8 border-t border-slate-800/80 bg-[#0b1018] py-4 text-[11px] text-slate-500">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 px-4">
          <span>
            {DATA.meta.project_name} ({DATA.meta.version}) · Single Source of Truth: <code className="text-slate-400">spec/design_spec.json</code> → <code className="text-slate-400">engine/physics_engine.py</code>
          </span>
          <span>
            Preliminary bioclimatic &amp; architectural engineering · Final structural execution requires licensed BNBC/BUET stamp &amp; 25m SPT soil test.
          </span>
        </div>
      </footer>
    </div>
  );
}

export default App;
