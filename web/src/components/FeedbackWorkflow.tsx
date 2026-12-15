import React, { useMemo, useState } from 'react';
import {
  Check,
  ClipboardCopy,
  Download,
  GitBranch,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  DesignState,
  MorphologyId,
  MorphologyMeta,
  SetbackId,
  StudioPayload,
} from '../types/studio';

interface FeedbackWorkflowProps {
  data: StudioPayload;
  activeMorphId: MorphologyId;
  activeSetbackId: SetbackId;
  activeState: DesignState;
  usePiling: boolean;
  pinnedRules: StudioPayload['research_atlas']['design_rules'];
  onUnpinRule: (ruleId: string) => void;
}

interface PinItem {
  id: number;
  zone: string;
  priority: 'Must-Have' | 'Nice-to-Have' | 'Question';
  note: string;
}

const ZONES = [
  'Exterior Silhouette & Non-Boxy Form',
  'Front Sliding Gate & 2-Car Parking',
  '1F Open-Concept Kitchen & Living',
  '2F Bedrooms & Balconies',
  'Rooftop Glass-Edge Pool & Bed 6',
  'Solar-Wing, AC & Ventilation',
  'Structural Pillars & Phase 1 Budget',
];

export const FeedbackWorkflow: React.FC<FeedbackWorkflowProps> = ({
  data,
  activeMorphId,
  activeSetbackId,
  activeState,
  usePiling,
  pinnedRules,
  onUnpinRule,
}) => {
  const [preferredMorph, setPreferredMorph] = useState<string>(activeMorphId);
  const [hybridFrom, setHybridFrom] = useState<string>('none');
  const [preferredSetback, setPreferredSetback] = useState<SetbackId>(activeSetbackId);
  const [ratings, setRatings] = useState({
    sculptural_appeal: 4,
    balconies_outdoor: 4,
    parking_gates: 4,
    solar_ventilation: 5,
    phase1_budget: 4,
  });

  const [pins, setPins] = useState<PinItem[]>([
    {
      id: 1,
      zone: 'Exterior Silhouette & Non-Boxy Form',
      priority: 'Must-Have',
      note: 'Keep the sculptural overhangs bold and make sure no straight boxy elevation shows from the 8-ft lane.',
    },
  ]);
  const [newZone, setNewZone] = useState<string>(ZONES[0]);
  const [newPriority, setNewPriority] = useState<PinItem['priority']>('Must-Have');
  const [newNote, setNewNote] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);

  const addPin = () => {
    if (!newNote.trim()) return;
    setPins((prev) => [...prev, { id: Date.now(), zone: newZone, priority: newPriority, note: newNote.trim() }]);
    setNewNote('');
  };

  const removePin = (id: number) => {
    setPins((prev) => prev.filter((p) => p.id !== id));
  };

  const reviewBriefText = useMemo(() => {
    const mName =
      data.morphologies.find((m) => m.id === preferredMorph)?.name || preferredMorph;
    const hName =
      hybridFrom === 'none'
        ? 'None (Pure Single Morphology)'
        : data.morphologies.find((m) => m.id === hybridFrom)?.name || hybridFrom;
    const sbName = data.setbacks[preferredSetback].label;

    const lines = [
      `=== FARIDPUR RESIDENCE STUDIO · CLIENT REFINEMENT BRIEF (v6.0 -> v6.1) ===`,
      `Selected Base Morphology: ${mName} (${preferredMorph})`,
      `Hybrid Feature Borrowed From: ${hName}`,
      `Preferred Setback Baseline: ${sbName}`,
      `Foundation Budget Assumption: ${usePiling ? 'Alluvial Bored Piles (+11.5L)' : 'Shallow Mat Footing (Pending SPT)'}`,
      `Current Reference State: ${activeState.key} (Score ${activeState.score.overall}/100, P1 ৳${usePiling ? activeState.physics.boq.phase1_piled_lakh : activeState.physics.boq.phase1_shallow_lakh}L)`,
      ``,
      `CLIENT RATINGS (1-5):`,
      `- Sculptural Non-Boxy Appeal: ${ratings.sculptural_appeal}/5`,
      `- Balconies & Outdoor Living: ${ratings.balconies_outdoor}/5`,
      `- Front Gates & 2-Car Parking: ${ratings.parking_gates}/5`,
      `- Solar, Wind & AC Science: ${ratings.solar_ventilation}/5`,
      `- Phase 1 Budget Comfort: ${ratings.phase1_budget}/5`,
      ``,
      `PINNED RESEARCH ATLAS RULES TO ENFORCE:`,
      ...(pinnedRules.length > 0
        ? pinnedRules.map((r) => `- [${r.id} · ${r.domain}] ${r.rule} (Target: ${r.impact})`)
        : ['- None specifically pinned (apply standard all-12 Faridpur Atlas baseline)']),
      ``,
      `SPECIFIC REFINEMENT INSTRUCTIONS FOR NEXT VERSION:`,
      ...pins.map((p, idx) => `${idx + 1}. [${p.priority}] (${p.zone}): ${p.note}`),
      ``,
      `Next Action Requested: Update spec/design_spec.json, re-run engine/physics_engine.py, publish next version delta comparison to GitHub Pages.`,
    ];
    return lines.join('\n');
  }, [data, preferredMorph, hybridFrom, preferredSetback, usePiling, activeState, ratings, pins, pinnedRules]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(reviewBriefText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  const handleDownloadJson = () => {
    const blob = new Blob(
      [
        JSON.stringify(
          {
            from_version: data.meta.version,
            target_version: 'v6.1',
            preferred_morphology: preferredMorph,
            hybrid_from: hybridFrom,
            preferred_setback: preferredSetback,
            use_piling: usePiling,
            ratings,
            pins,
          },
          null,
          2
        ),
      ],
      { type: 'application/json' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'faridpur_v6_review_brief.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const gates = [
    {
      num: 'Gate 1',
      ver: 'v3.0–v5.0 ✓',
      title: 'Site Research Atlas, Bi-Fold Gate & OHT Baseline',
      desc: 'Completed Faridpur bioclimatic Research Atlas, 4-leaf inward bi-fold gate, 4,500L roof water tank tower, and Main Road 3D context.',
      active: false,
    },
    {
      num: 'Gate 2',
      ver: 'v6.0 (Current)',
      title: 'Spacious Side-Spine Plan + Monolith Arch + Plan-Locked Photos',
      desc: 'Zero-based Side-Spine floor plan (292 sf Master, 660 sf Great Room, 210+ sf suites), 21\' carved arch portal, ~34% sliding glass & 8 geometry-locked photos.',
      active: true,
    },
    {
      num: 'Gate 3',
      ver: 'v6.1 (Next)',
      title: 'Interior Furnishings, MEP & Phase 1 BOQ Freeze',
      desc: 'Fine-tune bathroom layouts, wardrobe joinery, AC tonnage per suite, rainwater piping, 6.38 kW solar wiring, and itemized Phase 1 (~৳50L) quantities.',
      active: false,
    },
    {
      num: 'Gate 4',
      ver: 'v6.2',
      title: 'BNBC Working Drawings & Licensed Stamp Package',
      desc: 'After your 25m SPT soil report, lock final footing/piling schedule and export permit-ready structural & architectural working drawings.',
      active: false,
    },
  ];

  return (
    <div className="space-y-5">
      {/* 4-Gate Iterative Engineering Workflow Banner */}
      <div className="rounded-2xl border border-slate-800 bg-[#0d131d] p-5">
        <div className="flex items-center gap-2 text-sm font-bold text-white">
          <GitBranch className="h-4 w-4 text-amber-400" />
          4-Gate Versioned Design Workflow (Zero Mixed Old Designs)
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {gates.map((g) => (
            <div
              key={g.num}
              className={`rounded-xl border p-3.5 ${
                g.active
                  ? 'border-amber-500/60 bg-amber-500/10'
                  : 'border-slate-800 bg-slate-900/60'
              }`}
            >
              <div className="flex items-center justify-between font-mono text-[10px]">
                <span className={g.active ? 'font-bold text-amber-300' : 'text-slate-400'}>{g.num}</span>
                <span className={`rounded px-1.5 py-0.5 ${g.active ? 'bg-amber-500 text-slate-950 font-bold' : 'bg-slate-800 text-slate-400'}`}>
                  {g.ver}
                </span>
              </div>
              <div className="mt-2 text-xs font-bold text-white">{g.title}</div>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-400">{g.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Main Two-Column Review & Brief Generator */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left: Client Decisions & Pin Notes */}
        <div className="lg:col-span-7 space-y-4">
          <div className="rounded-2xl border border-slate-800 bg-[#0d131d] p-5 space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <Sparkles className="h-4 w-4 text-amber-400" />
              Step 1 · Pick Your Direction (Or Combine Two Concepts!)
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Primary Favorite Morphology
                </label>
                <select
                  value={preferredMorph}
                  onChange={(e) => setPreferredMorph(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-white focus:border-amber-400 focus:outline-none"
                >
                  {data.morphologies.map((m: MorphologyMeta) => (
                    <option key={m.id} value={m.id}>
                      Option {m.code} · {m.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Optional Hybrid Feature From
                </label>
                <select
                  value={hybridFrom}
                  onChange={(e) => setHybridFrom(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-white focus:border-amber-400 focus:outline-none"
                >
                  <option value="none">None — Keep Pure Option</option>
                  {data.morphologies.map((m: MorphologyMeta) => (
                    <option key={m.id} value={m.id}>
                      Borrow features from Option {m.code} ({m.name})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Preferred Setback Baseline
              </label>
              <div className="mt-1.5 grid grid-cols-2 gap-2">
                {(['pourashava', 'bnbc'] as SetbackId[]).map((sb) => (
                  <button
                    key={sb}
                    onClick={() => setPreferredSetback(sb)}
                    className={`rounded-lg border p-2.5 text-left text-xs transition ${
                      preferredSetback === sb
                        ? 'border-amber-400 bg-amber-500/15 text-white'
                        : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <div className="font-bold">{data.setbacks[sb].short_label}</div>
                    <div className="mt-0.5 text-[10px] opacity-80">
                      {sb === 'pourashava' ? 'Wider 40.3" car door gap + max interior' : 'Higher airflow (+42% ACH) + lower P1 cost'}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* 5 Quick Sliders */}
            <div className="pt-2 border-t border-slate-800 space-y-2.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Rate Current Model (1 = Needs Rethink · 5 = Love It)
              </div>
              {(
                [
                  ['sculptural_appeal', 'Non-Boxy Exterior Silhouette'],
                  ['balconies_outdoor', 'Balconies & Outdoor Terraces'],
                  ['parking_gates', 'Front Gates & 2-Car Parking'],
                  ['solar_ventilation', 'Solar, Wind & AC Engineering'],
                  ['phase1_budget', 'Phase 1 (~৳50L) Budget Fit'],
                ] as [keyof typeof ratings, string][]
              ).map(([k, lbl]) => (
                <div key={k} className="flex items-center gap-3">
                  <span className="w-48 text-xs text-slate-300">{lbl}</span>
                  <input
                    type="range"
                    min={1}
                    max={5}
                    value={ratings[k]}
                    onChange={(e) => setRatings((r) => ({ ...r, [k]: Number(e.target.value) }))}
                    className="flex-1"
                  />
                  <span className="w-8 text-right font-mono text-xs font-bold text-amber-300">{ratings[k]}/5</span>
                </div>
              ))}
            </div>
          </div>

          {/* Pin Specific Refinement Instructions */}
          <div className="rounded-2xl border border-slate-800 bg-[#0d131d] p-5 space-y-3">
            <div className="text-sm font-bold text-white">Step 2 · Pin Specific Refinement Requests for v6.1</div>
            <div className="grid gap-2 sm:grid-cols-3">
              <select
                value={newZone}
                onChange={(e) => setNewZone(e.target.value)}
                className="sm:col-span-2 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs text-white"
              >
                {ZONES.map((z) => (
                  <option key={z} value={z}>{z}</option>
                ))}
              </select>
              <select
                value={newPriority}
                onChange={(e) => setNewPriority(e.target.value as PinItem['priority'])}
                className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs text-white"
              >
                <option value="Must-Have">Must-Have</option>
                <option value="Nice-to-Have">Nice-to-Have</option>
                <option value="Question">Question</option>
              </select>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addPin()}
                placeholder="e.g. Make 2F Master balcony curved like Option A, widen open kitchen island..."
                className="flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
              />
              <button
                onClick={addPin}
                className="flex items-center gap-1 rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400"
              >
                <Plus className="h-3.5 w-3.5" /> Add
              </button>
            </div>

            <div className="space-y-2 pt-1">
              {pinnedRules.length > 0 && (
                <div className="rounded-lg border border-emerald-500/35 bg-emerald-950/15 p-2.5 space-y-1.5">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                    Pinned from Faridpur Research Atlas ({pinnedRules.length})
                  </div>
                  {pinnedRules.map((r) => (
                    <div key={r.id} className="flex items-start justify-between gap-2 text-xs">
                      <span className="text-slate-200">
                        <strong className="font-mono text-emerald-300">{r.id}</strong> ({r.domain}): {r.rule}
                      </span>
                      <button
                        onClick={() => onUnpinRule(r.id)}
                        className="text-slate-400 hover:text-rose-400"
                        title="Unpin rule"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              {pins.map((p) => (
                <div key={p.id} className="flex items-start justify-between gap-2 rounded-lg border border-slate-800 bg-slate-900/70 p-2.5 text-xs">
                  <div>
                    <span className="mr-2 rounded bg-amber-500/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-300">
                      {p.priority}
                    </span>
                    <span className="font-semibold text-slate-200">{p.zone}</span>
                    <p className="mt-1 text-slate-400">{p.note}</p>
                  </div>
                  <button
                    onClick={() => removePin(p.id)}
                    className="text-slate-500 hover:text-rose-400"
                    title="Remove note"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Structured Brief Preview + One-Click Copy */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="rounded-2xl border border-amber-500/40 bg-[#0d131d] p-5 flex-1 flex flex-col">
            <div className="flex items-center justify-between gap-2">
              <div className="text-sm font-bold text-amber-300">Step 3 · Copy Brief Back to Agent</div>
              <div className="flex gap-1.5">
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-400"
                >
                  {copied ? <Check className="h-3.5 w-3.5" /> : <ClipboardCopy className="h-3.5 w-3.5" />}
                  {copied ? 'Copied!' : 'Copy Brief'}
                </button>
                <button
                  onClick={handleDownloadJson}
                  className="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:border-slate-500"
                  title="Download JSON"
                >
                  <Download className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
            <p className="mt-1.5 text-xs text-slate-400">
              Paste this brief directly in chat. I will update <code className="text-amber-300">spec/design_spec.json</code>, re-run the Python physics engine, commit <strong className="text-white">v6.1</strong> to GitHub, and show you the exact Before vs. After science deltas.
            </p>
            <pre className="mt-3 flex-1 overflow-auto rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-[11px] leading-relaxed text-slate-300 whitespace-pre-wrap">
              {reviewBriefText}
            </pre>
          </div>

          {/* Clean Version History Log */}
          <div className="rounded-2xl border border-slate-800 bg-[#0d131d] p-4">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Version History</div>
            {data.changelog.map((c) => (
              <div key={c.version} className="mt-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-amber-300">{c.version} · {c.gate}</span>
                  <span className="font-mono text-[10px] text-slate-500">{c.date}</span>
                </div>
                <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[11px] text-slate-400">
                  {c.notes.map((n, i) => (
                    <li key={i}>{n}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
