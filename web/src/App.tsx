import React, { useState } from 'react';
import {
  BookOpen,
  Box,
  Compass,
  FlaskConical,
  LayoutGrid,
  MessageSquarePlus,
  ShieldAlert,
  SlidersHorizontal,
} from 'lucide-react';
import studioJson from './data/studio_data.json';
import {
  MorphologyId,
  ResearchAtlasData,
  SetbackId,
  StudioPayload,
  StudioTab,
} from './types/studio';
import { Viewport3D } from './components/Viewport3D';
import { Plans2D } from './components/Plans2D';
import { ScienceAudit } from './components/ScienceAudit';
import { FeedbackWorkflow } from './components/FeedbackWorkflow';
import { ResearchAtlas } from './components/ResearchAtlas';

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
  const [morphId, setMorphId] = useState<MorphologyId>(() =>
    getInitialParam('opt', ['fluid_ribbons', 'cascading_terraces', 'split_pavilions'] as const, 'fluid_ribbons')
  );
  const [setbackId, setSetbackId] = useState<SetbackId>(() =>
    getInitialParam('sb', ['pourashava', 'bnbc'] as const, 'pourashava')
  );
  const [usePiling, setUsePiling] = useState<boolean>(false);
  const [tab, setTab] = useState<StudioTab>(() =>
    getInitialParam('tab', ['research', '3d', 'plans', 'science', 'review'] as const, '3d')
  );
  const [pinnedRules, setPinnedRules] = useState<ResearchAtlasData['design_rules']>([]);

  const togglePinRule = (rule: ResearchAtlasData['design_rules'][number]) => {
    setPinnedRules((prev) =>
      prev.some((r) => r.id === rule.id)
        ? prev.filter((r) => r.id !== rule.id)
        : [...prev, rule]
    );
  };

  const stateKey = `${morphId}__${setbackId}`;
  const activeState = DATA.states[stateKey];
  const activeMorph = DATA.morphologies.find((m) => m.id === morphId)!;

  return (
    <div className="min-h-screen bg-[#090d13] text-slate-100">
      {/* Top Executive Engineering Header */}
      <header className="sticky top-0 z-30 border-b border-slate-800/90 bg-[#0b1018]/95 backdrop-blur-md">
        <div className="mx-auto max-w-[1440px] px-4 py-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Brand & Version */}
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-600 text-slate-950 shadow-lg shadow-amber-500/20">
                <Compass className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-base font-extrabold tracking-tight text-white">
                    {DATA.meta.project_name}
                  </h1>
                  <span className="rounded-md bg-amber-500/20 px-2 py-0.5 font-mono text-[11px] font-bold text-amber-300">
                    {DATA.meta.version}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  {DATA.meta.location.name} · 3.01 Decimals (24&apos;-4&quot; × 52&apos;/55&apos;-8&quot;) · {DATA.meta.gate}
                </p>
              </div>
            </div>

            {/* Global Controls: Setback Baseline & Soil Foundation Mode */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center rounded-xl border border-slate-700/80 bg-slate-900/90 p-1">
                <span className="px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 hidden sm:inline">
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

          {/* Second Row: 3 Non-Boxy Morphology Cards + Main Studio Tabs */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            {/* Morphology Switcher (Solves "I am confused" visually in 1 click!) */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 hidden items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 md:inline-flex">
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Compare 3 Forms:
              </span>
              {DATA.morphologies.map((m) => {
                const st = DATA.states[`${m.id}__${setbackId}`];
                const active = m.id === morphId;
                return (
                  <button
                    key={m.id}
                    onClick={() => setMorphId(m.id)}
                    className={`flex items-center gap-2 rounded-xl border px-3 py-1.5 text-left transition ${
                      active
                        ? 'border-amber-400/80 bg-slate-800/95 text-white shadow-md'
                        : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:border-slate-600 hover:text-slate-200'
                    }`}
                  >
                    <span
                      className="flex h-5 w-5 items-center justify-center rounded-md text-[11px] font-extrabold text-slate-950"
                      style={{ backgroundColor: m.color_accent }}
                    >
                      {m.code}
                    </span>
                    <div>
                      <div className="text-xs font-bold leading-tight">{m.name}</div>
                      <div className="font-mono text-[10px] text-slate-400">
                        Score {st.score.overall} · {st.physics.ventilation.ach_total} ACH
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* 5 Studio Workspace Tabs (Dedicated Faridpur Research Atlas Page!) */}
            <nav className="flex flex-wrap gap-1 rounded-xl border border-slate-800 bg-slate-950/80 p-1">
              {(
                [
                  ['research', 'Site Research Atlas', BookOpen],
                  ['3d', '3D Model Studio', Box],
                  ['plans', '2D Plans & Parking', LayoutGrid],
                  ['science', 'Science & Math Audit', FlaskConical],
                  ['review', pinnedRules.length > 0 ? `Assess & Refine (${pinnedRules.length})` : 'Assess & Refine', MessageSquarePlus],
                ] as [StudioTab, string, React.FC<{ className?: string }>][]
              ).map(([id, label, Icon]) => (
                <button
                  key={id}
                  onClick={() => setTab(id)}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    tab === id
                      ? id === 'research'
                        ? 'bg-amber-400 text-slate-950 shadow'
                        : 'bg-slate-100 text-slate-950 shadow'
                      : id === 'research'
                      ? 'text-amber-300 hover:bg-amber-500/15 hover:text-amber-200'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                </button>
              ))}
            </nav>
          </div>
        </div>
      </header>

      {/* Active Stage Workspace */}
      <main className="mx-auto max-w-[1440px] px-4 py-5">
        {tab === 'research' && (
          <ResearchAtlas
            atlas={DATA.research_atlas}
            annualPvKwh={activeState.physics.solar.annual_pv_kwh}
            annualSavingsBdt={activeState.physics.solar.annual_savings_bdt}
            pinnedRuleIds={pinnedRules.map((r) => r.id)}
            onPinRule={togglePinRule}
            onJumpTo3D={() => setTab('3d')}
          />
        )}

        {tab === '3d' && (
          <Viewport3D
            state={activeState}
            morphology={activeMorph}
            sunPaths={DATA.sun_paths}
            usePiling={usePiling}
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
            onSelectState={(mId, sbId) => {
              setMorphId(mId);
              setSetbackId(sbId);
            }}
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

      {/* Clean Engineering Footer */}
      <footer className="mt-8 border-t border-slate-800/80 bg-[#0b1018] py-4 text-center text-[11px] text-slate-500">
        <div className="mx-auto max-w-[1440px] px-4 flex flex-wrap items-center justify-between gap-2">
          <span>
            Faridpur Residence Studio ({DATA.meta.version}) · Single Source of Truth: <code className="text-slate-400">spec/design_spec.json</code> → <code className="text-slate-400">engine/physics_engine.py</code>
          </span>
          <span>
            Preliminary architectural &amp; building-science engineering · Final structural execution requires licensed BNBC/BUET structural stamp &amp; SPT soil test.
          </span>
        </div>
      </footer>
    </div>
  );
}

export default App;
