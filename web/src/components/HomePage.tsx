import React from 'react';
import {
  ArrowRight,
  BookOpen,
  Box,
  CheckCircle2,
  Compass,
  Droplets,
  Image as ImageIcon,
  LayoutGrid,
  ShieldCheck,
  Sparkles,
  Sun,
  Wind,
} from 'lucide-react';
import { CameraPreset, DesignState, MorphologyMeta, StudioPayload, StudioTab } from '../types/studio';

interface HomePageProps {
  data: StudioPayload;
  state: DesignState;
  morphology: MorphologyMeta;
  usePiling: boolean;
  onNavigate: (tab: StudioTab, cam?: CameraPreset) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  data,
  state,
  morphology,
  usePiling,
  onNavigate,
}) => {
  const { solar, thermal, ventilation, structural, vehicles, boq } = state.physics;
  const atlas = data.research_atlas;
  const p1Cost = usePiling ? boq.phase1_piled_lakh : boq.phase1_shallow_lakh;
  const totCost = usePiling ? boq.total_piled_lakh : boq.total_shallow_lakh;

  const floorWalkthrough = [
    {
      level: 'Ground Floor · +3\'-0" Flood Plinth',
      title: '4-Leaf Sequential Bi-Fold Gate, 2-Car Gallery, Dry Zen Court & Bed 1',
      bullets: [
        '4-Leaf Sequential Bi-Fold Gate (2 West + 2 East) folds 4\'-4" INSIDE your own boundary — 0.0" neighbor trespass + 17\'-4" clear entry',
        `1:8 honed stone ramp (+${atlas.geotechnical.ramp_clearance_margin_mm}mm Corolla Cross clearance) over 12,000L rainwater cistern`,
        `0 center pillars across parking bay (${vehicles.center_door_gap_in}" gap) + Parents Bedroom 1 opening onto SE shaded garden`,
      ],
      accent: 'border-amber-500/40',
    },
    {
      level: 'First Floor · +13\'-6" Social Heart',
      title: 'Double-Height Red-Brick & Teak Veranda + 10-ft Open Kitchen',
      bullets: [
        '74% solid insulated cream lime-plaster & handcrafted red-brick walls with deeply hooded recessed residential windows',
        'True open-concept 10-ft quartz waterfall island + fluted-glass enclosed heavy-spice Bangladeshi scullery vented West',
        'Bone-dry white-pebble Zen light-court (4 ceramic pots, zero standing water) with 5-second sealable AC sliders + Bed 2',
      ],
      accent: 'border-cyan-500/40',
    },
    {
      level: 'Second Floor · +24\'-0" Private Suites',
      title: 'Grand Master Suite + 2 Private Breeze Suites & Solid Planter Balconies',
      bullets: [
        'Warm brick & teak Master Suite with single recessed balcony slider & movable teak louver shutters (zero fishbowl glare!)',
        'Solid 2\'-0" masonry planter troughs overflowing with bougainvillea & ferns topped by slim dark steel rails for full family privacy',
        'Double-skin perforated red-brick West jali + 8" AAC inner core cuts afternoon wall heat by -10.7°C & hides AC condensers',
      ],
      accent: 'border-emerald-500/40',
    },
    {
      level: 'Roof Sky-Resort · +34\'-6" & +44\'-6" OHT',
      title: 'Integrated 4,500L Water Tank Tower, 6-Col Pool, Bed 6 & Solar-Wing',
      bullets: [
        'Integrated 4,500L Dual-Chamber Overhead Water Tank (3,000L filtered + 1,500L rainwater) inside a cool louvered penthouse above West stairs',
        `16'×8'×4' laminated acrylic infinity pool on 6-col Bay D–E (${structural.pool_deflection_ratio} crack-proof stiffness) + composite teak loungers`,
        `Dual monsoon-hooded skylights + Bed 6 pavilion under cyclone-bolted 23.5° Solar-Wing (${solar.annual_pv_kwh.toLocaleString()} kWh/yr)`,
      ],
      accent: 'border-sky-500/40',
    },
  ];

  return (
    <div className="space-y-6">
      {/* FULL-BLEED HYPER-REALISTIC ARCHITECTURAL HERO */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-800 bg-[#0c121c] shadow-2xl">
        <div className="grid lg:grid-cols-12">
          <div className="relative min-h-[380px] lg:col-span-7 lg:min-h-[540px] overflow-hidden bg-slate-950">
            <img
              src="./photos/v5_01_hero_street.jpg"
              alt="Terracotta Courtyard Villa Faridpur v5.0 Hero Architectural Photograph"
              className="h-full w-full object-cover object-center transition duration-700 hover:scale-[1.02]"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0c121c] via-transparent to-[#0c121c]/25 lg:bg-gradient-to-r lg:from-transparent lg:via-transparent lg:to-[#0c121c]" />
            <div className="absolute left-4 top-4 flex flex-wrap gap-2">
              <span className="rounded-lg bg-amber-500 px-2.5 py-1 font-mono text-[11px] font-extrabold text-slate-950 shadow">
                v5.0 · REALISTIC FROM-SCRATCH REDESIGN
              </span>
              <span className="rounded-lg border border-white/15 bg-slate-950/75 px-2.5 py-1 font-mono text-[11px] font-semibold text-slate-100 backdrop-blur-md">
                74% Solid Masonry · 26% Recessed Glazing
              </span>
            </div>
            <button
              onClick={() => onNavigate('gallery')}
              className="absolute bottom-4 left-4 flex items-center gap-1.5 rounded-xl border border-white/20 bg-slate-950/85 px-4 py-2.5 text-xs font-bold text-white backdrop-blur-md hover:border-amber-400 hover:text-amber-200 transition"
            >
              <ImageIcon className="h-4 w-4 text-amber-400" />
              Browse All 8 Photorealistic Reference Views
            </button>
          </div>

          <div className="flex flex-col justify-between p-6 lg:col-span-5 lg:p-8">
            <div>
              <div className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-widest text-amber-400">
                <Compass className="h-3.5 w-3.5" />
                Chunaghata, Faridpur · 3.01 Decimals · 23.62°N
              </div>
              <h2 className="mt-2.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl leading-tight">
                Terracotta Courtyard Villa
              </h2>
              <p className="mt-1 text-sm font-medium text-amber-200/90">
                Realistic, Private, Achievable Bangladeshi Tropical Modernism
              </p>
              <p className="mt-3 text-xs leading-relaxed text-slate-300">
                Rebuilt completely from scratch in <strong className="text-white">v5.0</strong> directly from your practical feedback. No all-glass fishbowl: <strong className="text-emerald-300">74% warm cream lime-plaster &amp; handcrafted red-earth brick</strong> paired with <strong className="text-white">26% deeply recessed windows</strong>, a <strong className="text-amber-300">4-leaf sequential bi-fold gate</strong> that stays 100% inside your plot, a <strong className="text-sky-300">4,500L integrated overhead water tank tower</strong>, and the full <strong className="text-white">connecting West Main Road</strong> modeled in 3D.
              </p>

              <div className="mt-4 flex flex-wrap gap-1.5 font-mono text-[10.5px]">
                {[
                  '74% Solid Insulated Masonry',
                  '4-Leaf Sequential Bi-Fold Gate',
                  '4,500L Integrated Roof OHT',
                  'Connecting Main Road in 3D',
                  '6 Beds + 10-ft Open Kitchen',
                  'Corolla Cross + Sedan',
                  '16\'×8\' Glass-Edge Roof Pool',
                ].map((tag) => (
                  <span key={tag} className="rounded-md border border-slate-700/80 bg-slate-900/90 px-2.5 py-1 text-slate-200">
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-6 space-y-2.5">
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  onClick={() => onNavigate('gallery')}
                  className="flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-3 text-xs font-extrabold text-slate-950 shadow-lg shadow-amber-500/20 hover:bg-amber-400 transition"
                >
                  <ImageIcon className="h-4 w-4" />
                  8 Photo References
                </button>
                <button
                  onClick={() => onNavigate('3d', 'mainroad')}
                  className="flex items-center justify-center gap-2 rounded-xl border border-amber-400/50 bg-amber-500/10 px-4 py-3 text-xs font-bold text-amber-200 hover:bg-amber-500/20 transition"
                >
                  <Box className="h-4 w-4" />
                  3D + Main Road
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  onClick={() => onNavigate('research')}
                  className="flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-xs font-semibold text-slate-200 hover:border-cyan-400 hover:text-cyan-200 transition"
                >
                  <BookOpen className="h-3.5 w-3.5 text-cyan-400" />
                  Faridpur Research Atlas
                </button>
                <button
                  onClick={() => onNavigate('plans')}
                  className="flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-xs font-semibold text-slate-200 hover:border-emerald-400 hover:text-emerald-200 transition"
                >
                  <LayoutGrid className="h-3.5 w-3.5 text-emerald-400" />
                  2D Plans &amp; Swept Path
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* LIVE CALCULATED ENGINEERING SCOREBOARD */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
        {[
          { lbl: 'Science Score', val: `${state.score.overall}/100`, sub: state.setback_id === 'pourashava' ? 'Pourashava' : 'Strict BNBC', tone: 'text-amber-300' },
          { lbl: 'Solid / Glass', val: '74% / 26%', sub: 'Private & storm-safe', tone: 'text-emerald-400' },
          { lbl: 'Peak AC Load', val: `${thermal.ac_tonnage_tr} TR`, sub: `-${thermal.cooling_reduction_pct}% vs brick box`, tone: 'text-rose-300' },
          { lbl: 'Airflow (Mesh)', val: `${ventilation.ach_total} ACH`, sub: 'vs 2.3 ACH box', tone: 'text-cyan-300' },
          { lbl: 'Roof Water Tank', val: '4,500 L', sub: '+44\'-6" shaded tower', tone: 'text-sky-300' },
          { lbl: 'Bi-Fold Gate', val: '17\'-4"', sub: '0.0" neighbor overlap', tone: 'text-amber-300' },
          { lbl: 'Pool / Car Gap', val: structural.pool_deflection_ratio, sub: `${vehicles.center_door_gap_in}" (${vehicles.status})`, tone: 'text-emerald-400' },
          { lbl: 'Phase 1 Est.', val: `৳${p1Cost}L`, sub: `Total ৳${totCost}L`, tone: 'text-white' },
        ].map((kpi) => (
          <div key={kpi.lbl} className="rounded-2xl border border-slate-800 bg-[#0d131d] p-3.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{kpi.lbl}</div>
            <div className={`mt-1 font-mono text-base font-extrabold ${kpi.tone}`}>{kpi.val}</div>
            <div className="mt-0.5 text-[10px] text-slate-500">{kpi.sub}</div>
          </div>
        ))}
      </section>

      {/* HYPER-REALISTIC PHOTO REFERENCE PREVIEW STRIP */}
      <section className="rounded-2xl border border-slate-800 bg-[#0d131d] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="flex items-center gap-2 text-base font-bold text-white">
              <Sparkles className="h-4 w-4 text-amber-400" />
              Hyper-Realistic Architectural Reference Photography (8 Cohesive Views)
            </h3>
            <p className="text-xs text-slate-400">
              Magazine-grade photography showing realistic brick, cream lime-plaster, Burma teak, bi-fold gate, interiors &amp; Main Road neighborhood context.
            </p>
          </div>
          <button
            onClick={() => onNavigate('gallery')}
            className="flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-bold text-amber-300 hover:bg-amber-500/20"
          >
            Open Full 8-Photo Gallery <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { img: './photos/v5_02_aerial_main_road.jpg', title: 'Connecting Main Road & Aerial', cap: 'Treed corner -> 8\' lane -> plot + rooftop' },
            { img: './photos/v5_03_bifold_gate_arrival.jpg', title: '4-Leaf Sequential Bi-Fold Gate', cap: 'Folds 100% inside piers + Corolla Cross & Sedan' },
            { img: './photos/v5_05_open_kitchen_zen.jpg', title: '10-ft Open Kitchen & Dry Zen Court', cap: 'Fluted-glass scullery + bone-dry pebbles + skylight' },
            { img: './photos/v5_07_rooftop_pool_oht.jpg', title: 'Rooftop Pool & 4,500L Water Tank', cap: 'Integrated louvered OHT tower + glass-edge pool' },
          ].map((card) => (
            <div
              key={card.title}
              onClick={() => onNavigate('gallery')}
              className="group cursor-pointer overflow-hidden rounded-xl border border-slate-800 bg-slate-950 transition hover:border-amber-500/60"
            >
              <div className="aspect-[16/10] overflow-hidden bg-slate-900">
                <img
                  src={card.img}
                  alt={card.title}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-3">
                <div className="text-xs font-bold text-white group-hover:text-amber-300 transition">{card.title}</div>
                <div className="mt-0.5 text-[11px] text-slate-400">{card.cap}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4-STORY PRACTICAL LIVING PROGRAM */}
      <section className="rounded-2xl border border-slate-800 bg-[#0d131d] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-white">4-Story Realistic Living Program (Achievable by Faridpur Masons)</h3>
            <p className="text-xs text-slate-400">
              Clean rectangular interior rooms, real solid brick &amp; plaster privacy walls, and integrated rooftop water supply.
            </p>
          </div>
          <button
            onClick={() => onNavigate('plans')}
            className="flex items-center gap-1 text-xs font-bold text-emerald-400 hover:text-emerald-300"
          >
            Inspect Scaled 2D Floor Plans <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {floorWalkthrough.map((fl) => (
            <div key={fl.level} className={`rounded-xl border ${fl.accent} bg-slate-950/75 p-4`}>
              <div className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-amber-300">{fl.level}</div>
              <div className="mt-1 text-sm font-bold text-white">{fl.title}</div>
              <ul className="mt-2.5 space-y-1.5 text-xs text-slate-300">
                {fl.bullets.map((b, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* SCIENTIFIC PROOF & RESEARCH ATLAS BRIDGE */}
      <section className="grid gap-4 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-2xl border border-emerald-500/25 bg-emerald-950/12 p-5">
          <div className="flex items-center gap-2 text-sm font-bold text-emerald-300">
            <ShieldCheck className="h-4 w-4" />
            Every Practical Fix Engineered into v5.0 (Measured Impact)
          </div>
          <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-200">
            {morphology.strengths.map((s, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-amber-500/30 bg-gradient-to-br from-amber-950/20 to-slate-950 p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-sm font-bold text-amber-300">
              <Sun className="h-4 w-4" />
              Backed by the Faridpur Site Research Atlas
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              Engineered from verified Faridpur physics (<strong className="text-white">23.618°N, 89.842°E</strong>): BNBC 2020 <strong className="text-amber-200">202 km/h</strong> wind uplift, <strong className="text-cyan-300">50.6°</strong> driving monsoon rain, <strong className="text-rose-300">30.1°C</strong> wet-bulb heat stress, Padma–Kumar 25m SPT soil strata, and <strong className="text-emerald-300">{atlas.hydrology.annual_harvest_l.toLocaleString()} L/yr</strong> rainwater harvesting feeding your 4,500L roof water tank.
            </p>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              onClick={() => onNavigate('research')}
              className="flex items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-extrabold text-slate-950 hover:bg-amber-400 transition"
            >
              <BookOpen className="h-3.5 w-3.5" /> Open Full Research Atlas
            </button>
            <button
              onClick={() => onNavigate('science')}
              className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-cyan-400 transition"
            >
              <Droplets className="h-3.5 w-3.5 text-sky-400" /> Audit Formulas &amp; BOQ
            </button>
            <button
              onClick={() => onNavigate('3d', 'mainroad')}
              className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-amber-400 transition"
            >
              <Wind className="h-3.5 w-3.5 text-amber-400" /> 3D Main Road View
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
