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
  Maximize2,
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

  const spaciousJumpRows = [
    { room: '2F Grand Master Suite (Bed 3)', oldDim: "14'-2\" × 11'-4\" (160 sf)", newDim: "20'-10\" × 14'-0\" (292 sf!)", gain: '+82% space' },
    { room: '1F Open Great Room (Living + Island Kitchen)', oldDim: "Split 6'-8\" narrow dining", newDim: "Full 20'-10\" × 32' Great Room (660 sf!)", gain: 'Zero mid-wall' },
    { room: 'Bedrooms 1, 2, 4 & 5 (4 Family Suites)', oldDim: "13'-8\" × 11'-4\" (155 sf)", newDim: "15'-3\" × 14'-0\" (210–213 sf each!)", gain: '+36% each' },
    { room: 'Stair & Wet Service Core', oldDim: "Wasted 7'-1\" center U-stair + 78 sf hole", newDim: "Sleek 5'-6\" West Linear Stair & Wet Spine", gain: '+265 sf reclaimed' },
  ];

  const floorWalkthrough = [
    {
      level: 'Ground Floor · +3\'-0" Flood Plinth',
      title: '4-Leaf Bi-Fold Gate, 2-Car Gallery, 152 sf Foyer & 213 sf Bed 1',
      bullets: [
        '4-Leaf Sequential Bi-Fold Gate folds 4\'-4" strictly INSIDE your piers — 0.0" neighbor trespass + 17\'-4" clear throat + 3\'-6" East keypad wicket',
        `Column-free 18.8' clear Drive-In Gallery fits Corolla Cross + Family Sedan (${vehicles.center_door_gap_in}" door gap) above 12,000L cistern`,
        'Spacious 152 sf Grand Entry Foyer + compact under-stair Dry Zen pebble court + huge 15.2\'×14.0\' (213 sf) Parents Suite opening to SE garden',
      ],
      accent: 'border-amber-500/40',
    },
    {
      level: 'First Floor · +13\'-6" Grand Social Heart',
      title: '660 sf Open Great Room · Carved 21\' Arch Veranda · 11\' Waterfall Island',
      bullets: [
        'Full 20.8\'×13.5\' (281 sf) Living Salon flowing straight into 15.2\'×14.3\' (218 sf) Open Dining & 11-ft Waterfall Island Kitchen — zero dead atrium hole!',
        'Wide 9\'-6" matte-charcoal 3-panel sliding glass doors open to the Carved 21\' Travertine Arch Veranda (North) & East Breakfast Terrace',
        'Enclosed heavy-spice Bangladeshi Scullery + Linear Stair tucked cleanly inside the 5\'-6" West thermal spine + spacious 213 sf Bed 2 Suite',
      ],
      accent: 'border-cyan-500/40',
    },
    {
      level: 'Second Floor · +24\'-0" Palatial Suites',
      title: '292 sf Palatial Master Suite inside the Arch + 210 sf Bed 4 + 213 sf Bed 5',
      bullets: [
        'Hotel-scale 20.8\'×14.0\' (292 sf) Grand Master Suite spanning the FULL width of the plot, opening onto the curved teak-ribbed Arched Sky Veranda',
        'Both secondary suites expanded to full 15.2\'×14.0\' (210–213 sf) with projecting terracotta/concrete shadow-box sliding glass doors & teak louvers',
        'Double-skin perforated red-brick West jali + 8" AAC core cuts afternoon wall heat by -10.7°C while hiding all AC condensers invisibly',
      ],
      accent: 'border-emerald-500/40',
    },
    {
      level: 'Roof Sky-Resort · +34\'-6" & +44\'-6" OHT',
      title: 'Integrated 4,500L OHT Tower, 296 sf Bed 6 Pavilion, 6-Col Pool & Solar-Wing',
      bullets: [
        'Integrated 4,500L Dual-Chamber Overhead Water Tank inside a crisp travertine louvered tower (+44\'-6") directly above the 5\'-6" West stair core',
        `16'×8'×4' laminated glass-edge infinity pool on 6-col Bay D–E (${structural.pool_deflection_ratio} crack-proof stiffness) + composite teak deck & loungers`,
        `Spacious 20.8'×14.2' (296 sf) Bed 6 Sky Pavilion with high clerestory ribbon under cyclone-bolted 23.5° Solar-Wing (${solar.annual_pv_kwh.toLocaleString()} kWh/yr)`,
      ],
      accent: 'border-sky-500/40',
    },
  ];

  return (
    <div className="space-y-6">
      {/* FULL-BLEED 100% PLAN-LOCKED ARCHDAILY HERO */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-800 bg-[#0c121c] shadow-2xl">
        <div className="grid lg:grid-cols-12">
          <div className="relative min-h-[380px] lg:col-span-7 lg:min-h-[540px] overflow-hidden bg-slate-950">
            <img
              src="./photos/v6_01_hero_street.jpg"
              alt="The Monolith Arch House v6.0 Plan-Accurate Hero Photograph"
              className="h-full w-full object-cover object-center transition duration-700 hover:scale-[1.02]"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0c121c] via-transparent to-[#0c121c]/25 lg:bg-gradient-to-r lg:from-transparent lg:via-transparent lg:to-[#0c121c]" />
            <div className="absolute left-4 top-4 flex flex-wrap gap-2">
              <span className="rounded-lg bg-amber-500 px-2.5 py-1 font-mono text-[11px] font-extrabold text-slate-950 shadow">
                v6.0 · 100% PLAN-LOCKED REDESIGN
              </span>
              <span className="rounded-lg border border-white/15 bg-slate-950/80 px-2.5 py-1 font-mono text-[11px] font-semibold text-slate-100 backdrop-blur-md">
                66% Sculpted Masonry · 34% Sliding Glass
              </span>
            </div>
            <button
              onClick={() => onNavigate('gallery')}
              className="absolute bottom-4 left-4 flex items-center gap-1.5 rounded-xl border border-white/20 bg-slate-950/85 px-4 py-2.5 text-xs font-bold text-white backdrop-blur-md hover:border-amber-400 hover:text-amber-200 transition"
            >
              <ImageIcon className="h-4 w-4 text-amber-400" />
              Inspect Geometry-Locked Visual Gallery
            </button>
          </div>

          <div className="flex flex-col justify-between p-6 lg:col-span-5 lg:p-8">
            <div>
              <div className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-widest text-amber-400">
                <Compass className="h-3.5 w-3.5" />
                Chunaghata, Faridpur · 3.01 Decimals · 23.62°N
              </div>
              <h2 className="mt-2.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl leading-tight">
                The Monolith Arch House
              </h2>
              <p className="mt-1 text-sm font-medium text-amber-200/90">
                Zero-Based Spacious Side-Spine Plan · Iconic 21&apos; Carved Arch · 100% Plan-Accurate Visuals
              </p>
              <p className="mt-3 text-xs leading-relaxed text-slate-300">
                Completely re-engineered from a blank sheet in <strong className="text-white">v6.0</strong>. We threw away the cramped central stair &amp; dead atrium hole and moved stairs/baths into a sleek <strong className="text-amber-300">5&apos;-6&quot; West thermal spine</strong> — unlocking a <strong className="text-emerald-300">292 sq ft Master Suite</strong>, a <strong className="text-cyan-300">660 sq ft Open Great Room</strong>, and <strong className="text-white">210+ sq ft bedrooms</strong> wrapped in a sculptural <strong className="text-amber-200">21&apos;-0&quot; carved travertine &amp; teak arch</strong> with balanced <strong className="text-white">34% sliding glass doors</strong>.
              </p>

              <div className="mt-4 flex flex-wrap gap-1.5 font-mono text-[10.5px]">
                {[
                  '292 sf Palatial Master Suite',
                  '660 sf 1F Open Great Room',
                  '21\' Carved Travertine Arch',
                  '34% Wide Sliding Glass Doors',
                  '4-Leaf Bi-Fold Gate (0" Trespass)',
                  '4,500L Integrated Roof OHT',
                  'Connecting Main Road in 3D',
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
                  onClick={() => onNavigate('plans')}
                  className="flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-3 text-xs font-extrabold text-slate-950 shadow-lg shadow-amber-500/20 hover:bg-amber-400 transition"
                >
                  <LayoutGrid className="h-4 w-4" />
                  New Spacious 2D Plans
                </button>
                <button
                  onClick={() => onNavigate('3d', 'hero')}
                  className="flex items-center justify-center gap-2 rounded-xl border border-amber-400/50 bg-amber-500/10 px-4 py-3 text-xs font-bold text-amber-200 hover:bg-amber-500/20 transition"
                >
                  <Box className="h-4 w-4" />
                  Orbit 3D Arch Villa
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  onClick={() => onNavigate('gallery')}
                  className="flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-xs font-semibold text-slate-200 hover:border-amber-400 hover:text-amber-200 transition"
                >
                  <ImageIcon className="h-3.5 w-3.5 text-amber-400" />
                  Plan-Locked Gallery
                </button>
                <button
                  onClick={() => onNavigate('research')}
                  className="flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-xs font-semibold text-slate-200 hover:border-cyan-400 hover:text-cyan-200 transition"
                >
                  <BookOpen className="h-3.5 w-3.5 text-cyan-400" />
                  Faridpur Research Atlas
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
          { lbl: 'Enclosed Area', val: `${state.geometry.areas.total_enclosed_sqft} sf`, sub: '+265 sf reclaimed!', tone: 'text-emerald-400' },
          { lbl: 'Master / Great Rm', val: '292 / 660', sub: 'sq ft spacious rooms', tone: 'text-amber-300' },
          { lbl: 'Masonry / Glass', val: '66% / 34%', sub: 'Wide sliding doors', tone: 'text-cyan-300' },
          { lbl: 'Peak AC / Airflow', val: `${thermal.ac_tonnage_tr} TR`, sub: `${ventilation.ach_total} ACH breeze`, tone: 'text-rose-300' },
          { lbl: 'Roof Water Tank', val: '4,500 L', sub: '+44\'-6" shaded tower', tone: 'text-sky-300' },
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

      {/* ZERO-BASED SPACE MAXIMIZATION PROOF TABLE (OLD CRAMPED PLAN vs NEW v6 SIDE-SPINE) */}
      <section className="rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-emerald-950/15 to-[#0d131d] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="flex items-center gap-2 text-base font-bold text-white">
              <Maximize2 className="h-4 w-4 text-emerald-400" />
              Why v6.0 Feels 40% Bigger Inside the Exact Same 24&apos;-4&quot; Plot
            </h3>
            <p className="text-xs text-slate-400">
              We scrapped the recycled central U-stair &amp; dead atrium void completely and engineered a compact 5&apos;-6&quot; West Linear Stair + Wet Service Spine.
            </p>
          </div>
          <button
            onClick={() => onNavigate('plans')}
            className="flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-bold text-emerald-300 hover:bg-emerald-500/25"
          >
            Inspect All 4 Scaled Floor Plans <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 font-mono text-[10px] uppercase tracking-wider text-slate-400">
                <th className="py-2 pr-3">Interior Zone</th>
                <th className="py-2 px-3">Previous Recycled Plan (v1–v5)</th>
                <th className="py-2 px-3 text-emerald-300">Brand-New v6.0 Side-Spine Plan</th>
                <th className="py-2 pl-3 text-right">Space Reclaimed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {spaciousJumpRows.map((row) => (
                <tr key={row.room}>
                  <td className="py-2.5 pr-3 font-semibold text-white">{row.room}</td>
                  <td className="py-2.5 px-3 font-mono text-slate-400 line-through">{row.oldDim}</td>
                  <td className="py-2.5 px-3 font-mono font-bold text-emerald-300">{row.newDim}</td>
                  <td className="py-2.5 pl-3 text-right font-mono font-bold text-amber-300">{row.gain}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* PLAN-ACCURATE VISUAL PREVIEW STRIP */}
      <section className="rounded-2xl border border-slate-800 bg-[#0d131d] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="flex items-center gap-2 text-base font-bold text-white">
              <Sparkles className="h-4 w-4 text-amber-400" />
              100% Geometry-Locked Architectural Renders &amp; Exact 3D Camera Plates
            </h3>
            <p className="text-xs text-slate-400">
              Every exterior photograph is rendered directly from an exact 3D camera capture of the 24&apos;-4&quot; plot — zero proportion drift or mismatched plans.
            </p>
          </div>
          <button
            onClick={() => onNavigate('gallery')}
            className="flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-bold text-amber-300 hover:bg-amber-500/20"
          >
            Open Full Visual Gallery <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { img: './photos/v6_01_hero_street.jpg', badge: 'PHOTO · 1:1 LOCK', title: 'Hero 3/4 Street · 21\' Carved Arch', cap: 'Exact 24\'-4" width, bi-fold gate & Main Road' },
            { img: './photos/v6_02_aerial_main_road.jpg', badge: 'PHOTO · 1:1 LOCK', title: 'Main Road Aerial & West Jali', cap: 'Exact Faridpur lane, 5-bay jali & 4,500L OHT' },
            { img: './photos/v6_03_gate_arrival_3d.png', badge: '3D PLATE · 1:1', title: 'Bi-Fold Gate & Arch Arrival', cap: 'Folds 4\'-4" inside piers + 2 cars + 21\' Arch' },
            { img: './photos/v6_05_rooftop_pool_oht_3d.png', badge: '3D PLATE · 1:1', title: 'Rooftop Pool, OHT & Solar', cap: '16\'×8\' glass pool, 4,500L OHT & 11 PV panels' },
          ].map((card) => (
            <div
              key={card.title}
              onClick={() => onNavigate('gallery')}
              className="group cursor-pointer overflow-hidden rounded-xl border border-slate-800 bg-slate-950 transition hover:border-amber-500/60"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-slate-900">
                <img
                  src={card.img}
                  alt={card.title}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <span className={`absolute left-2 top-2 rounded px-1.5 py-0.5 font-mono text-[9px] font-extrabold ${card.badge.startsWith('PHOTO') ? 'bg-amber-500 text-slate-950' : 'bg-slate-950/85 text-cyan-300 border border-cyan-500/40'}`}>
                  {card.badge}
                </span>
              </div>
              <div className="p-3">
                <div className="text-xs font-bold text-white group-hover:text-amber-300 transition">{card.title}</div>
                <div className="mt-0.5 text-[11px] text-slate-400">{card.cap}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4-STORY SPACIOUS LIVING PROGRAM */}
      <section className="rounded-2xl border border-slate-800 bg-[#0d131d] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-white">4-Story Spacious Living Program (Achievable by Faridpur Masons)</h3>
            <p className="text-xs text-slate-400">
              Standard curved plywood arch centering (+3% formwork), straight rectangular spacious rooms, and balanced sliding glass doors.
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
            Every Space, Aesthetic &amp; Plan-Accuracy Upgrade Engineered into v6.0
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
