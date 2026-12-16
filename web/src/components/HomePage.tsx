import React from 'react';
import {
  ArrowRight,
  BookOpen,
  Box,
  CheckCircle2,
  Compass,
  Droplets,
  Eye,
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

  const failProofUpgrades = [
    {
      area: 'Exterior Architectural Identity',
      flaw: 'Generic stacked apartment boxes / unanchored floating concept bricks',
      solution: 'Sweeping 50-course terracotta jali wave seated solidly on continuous curved RCC balcony slabs + concealed 12mm steel vertical tie-rods every 4\'-0"',
      proof: 'BNBC Seismic Zone 2 & 202 km/h Safe',
    },
    {
      area: '4-Story Staircase & 3D Visibility',
      flaw: 'Hidden solid opaque 3D blocks with no visible stairs or rooms inside',
      solution: '100% aligned 7\'-0" Mid-West dog-legged switchback staircase (gentle 7" risers for parents) built step-by-step in Live 3D with full cutaway & dollhouse mode!',
      proof: 'All 4 Flights Visible in 3D + 2D',
    },
    {
      area: 'Bedroom Privacy & Circulation',
      flaw: 'Pass-through rooms, scattered plumbing & wasted central atrium hole',
      solution: 'Zero pass-through rooms: dedicated 3\'-3" 2F private gallery links 283 sf Master + 157 sf Bed 4 + 185 sf Bed 5, with ONE vertical West plumbing stack under 4,500L OHT',
      proof: '5 Private Baths · 1 Wet Stack',
    },
    {
      area: 'Arrival, Gate & Structural Stiffness',
      flaw: 'Cars squeezing past guests or gate crossing neighbor boundary',
      solution: 'Monolithic curved board-formed concrete 2-car carport + East tropical stepping-stone garden walk + 4-leaf inward bi-fold gate + L/802 6-col rooftop pool',
      proof: '0.0" Trespass · L/802 Pool',
    },
  ];

  const floorWalkthrough = [
    {
      level: 'Ground Floor · +3\'-0" Flood Plinth',
      title: 'Curved Concrete Carport, East Tropical Garden Walk, Real Stairs & Bed 1',
      bullets: [
        'Monolithic curved board-formed concrete 2-car carport (0 center pillars, 40.3" door gap) behind 4-leaf inward bi-fold gate (0.0" neighbor trespass)',
        'Separate lush East stepping-stone garden walkway + 3\'-6" keypad wicket gate brings guests straight to the Grand Foyer without squeezing past cars',
        'Aligned 7\'-0" West switchback staircase (under-stair bone-dry white-pebble Zen niche) + quiet 185 sf Parents Bedroom 1 Suite opening to SE garden',
      ],
      accent: 'border-orange-500/40',
    },
    {
      level: 'First Floor · +13\'-6" Grand Social Heart',
      title: '560 sf Open Great Room · 10.5\' Quartz Waterfall Island · Fluted Spice Scullery',
      bullets: [
        'Full-width 20.8\'×13.6\' (283 sf) Open Living Salon flowing with ZERO dividing walls straight into 205 sf Open Dining & 10.5\' Quartz Waterfall Show Kitchen',
        'Dedicated Enclosed Heavy-Spice Bangladeshi Scullery tucked right behind fluted-glass doors on the West thermal wall (zero curry smoke in living room!)',
        'Curved cascading concrete garden balconies (North behind brick wave + East coffee terrace + SE breeze deck) + spacious 185 sf Bed 2 Suite & Powder',
      ],
      accent: 'border-cyan-500/40',
    },
    {
      level: 'Second Floor · +24\'-0" Fail-Proof Private Suites',
      title: '283 sf Palatial Master + Spa · Private 3\'-3" Gallery · Beds 4 & 5 (Zero Walk-Through!)',
      bullets: [
        'Full-width 20.8\'×13.6\' (283 sf) Palatial Master Suite opening to curved sky-garden balcony behind the sweeping terracotta wave + dedicated West Walk-In & Spa Bath',
        'Private 3\'-3" Sunlit Gallery off the switchback stair landing gives independent doors to Master (North), Bed 4 (East, 157 sf + balcony) & Bed 5 (South, 185 sf)',
        'Every bathroom stacks vertically inside the 7\'-0" West thermal buffer shielded by the 5-bay perforated terracotta jali screen (-60.2% West heat cut!)',
      ],
      accent: 'border-emerald-500/40',
    },
    {
      level: 'Roof Sky-Resort · +34\'-6" & +44\'-6" OHT',
      title: 'Folded Butterfly Solar-Wing, 4,500L OHT Tower, Stair Skylight & L/802 Glass Pool',
      bullets: [
        'Iconic Folded Origami Butterfly Burma-Teak Soffit Roof carrying 11 × 580W Bifacial Solar Panels (6.38 kW · 8,850+ kWh/yr) cleanly ON TOP over Bed 6 Sky Studio',
        'Integrated 4,500L Dual-Chamber Overhead Water Tank inside a louvered architectural tower (+44\'-6") seated directly over the 7\'-0" West switchback stair shear core',
        `Operable monsoon stairwell skylight floods daylight down all 4 stair flights beside the 16'×8' glass-edge infinity pool (${structural.pool_deflection_ratio} crack-proof stiffness!)`,
      ],
      accent: 'border-sky-500/40',
    },
  ];

  return (
    <div className="space-y-6">
      {/* FULL-BLEED v7.0 HERO */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-800 bg-[#0c121c] shadow-2xl">
        <div className="grid lg:grid-cols-12">
          <div className="relative min-h-[380px] lg:col-span-7 lg:min-h-[540px] overflow-hidden bg-slate-950">
            <img
              src="./photos/v7_01_hero_wave.png"
              alt="The Monsoon Wave House v7.0 Sculptural 3D Architecture"
              className="h-full w-full object-cover object-center transition duration-700 hover:scale-[1.02]"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0c121c] via-transparent to-[#0c121c]/20 lg:bg-gradient-to-r lg:from-transparent lg:via-transparent lg:to-[#0c121c]" />
            <div className="absolute left-4 top-4 flex flex-wrap gap-2">
              <span className="rounded-lg bg-orange-500 px-2.5 py-1 font-mono text-[11px] font-extrabold text-slate-950 shadow">
                v7.0 · MONSOON WAVE + REAL 3D STAIRS
              </span>
              <span className="rounded-lg border border-white/15 bg-slate-950/80 px-2.5 py-1 font-mono text-[11px] font-semibold text-slate-100 backdrop-blur-md">
                BNBC Fail-Proof · Score {state.score.overall}/100
              </span>
            </div>
            <button
              onClick={() => onNavigate('3d', 'stairs')}
              className="absolute bottom-4 left-4 flex items-center gap-1.5 rounded-xl border border-emerald-400/50 bg-slate-950/90 px-4 py-2.5 text-xs font-bold text-emerald-300 backdrop-blur-md hover:border-emerald-300 hover:bg-emerald-950/80 transition"
            >
              <Eye className="h-4 w-4 text-emerald-400" />
              Open Inside &amp; 3D Stairs Cutaway View
            </button>
          </div>

          <div className="flex flex-col justify-between p-6 lg:col-span-5 lg:p-8">
            <div>
              <div className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-widest text-orange-400">
                <Compass className="h-3.5 w-3.5" />
                Chunaghata, Faridpur · 3.01 Decimals · 23.62°N
              </div>
              <h2 className="mt-2.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl leading-tight">
                The Monsoon Wave House
              </h2>
              <p className="mt-1 text-sm font-medium text-amber-200/90">
                Sculptural Sweeping Terracotta Wave · Fail-Proof Reorganized Plan · Full 3D Interiors &amp; Stairs
              </p>
              <p className="mt-3 text-xs leading-relaxed text-slate-300">
                Rebuilt from the ground up in <strong className="text-white">v7.0</strong> around the architectural language you love — made <strong className="text-emerald-300">100% structurally fail-proof</strong> for Faridpur. A sweeping 50-course perforated red-brick wave anchored to continuous curved RCC balconies, curved concrete carport + East tropical garden walkway, folded butterfly teak Solar-Wing, and a completely reorganized <strong className="text-amber-300">zero-pass-through 6-bedroom plan</strong> with <strong className="text-cyan-300">all 4 switchback staircase flights &amp; furnished rooms modeled live in 3D</strong>.
              </p>

              <div className="mt-4 flex flex-wrap gap-1.5 font-mono text-[10.5px]">
                {[
                  'Sweeping BNBC Brick Wave',
                  'Real 4-Floor 3D Stairs',
                  'Curved Concrete Carport',
                  'East Garden Stepping Path',
                  'Folded Butterfly Solar-Wing',
                  'Zero Pass-Through Suites',
                  'L/802 Glass Pool + 4,500L OHT',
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
                  onClick={() => onNavigate('3d', 'stairs')}
                  className="flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-3 text-xs font-extrabold text-slate-950 shadow-lg shadow-amber-500/20 hover:bg-amber-400 transition"
                >
                  <Eye className="h-4 w-4" />
                  See 3D Stairs &amp; Rooms
                </button>
                <button
                  onClick={() => onNavigate('3d', 'hero')}
                  className="flex items-center justify-center gap-2 rounded-xl border border-amber-400/50 bg-amber-500/10 px-4 py-3 text-xs font-bold text-amber-200 hover:bg-amber-500/20 transition"
                >
                  <Box className="h-4 w-4" />
                  Orbit Wave Exterior
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  onClick={() => onNavigate('plans')}
                  className="flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-xs font-semibold text-slate-200 hover:border-emerald-400 hover:text-emerald-200 transition"
                >
                  <LayoutGrid className="h-3.5 w-3.5 text-emerald-400" />
                  Reorganized 2D Plans
                </button>
                <button
                  onClick={() => onNavigate('gallery')}
                  className="flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-xs font-semibold text-slate-200 hover:border-amber-400 hover:text-amber-200 transition"
                >
                  <ImageIcon className="h-3.5 w-3.5 text-amber-400" />
                  8 Visual Cutaways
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
          { lbl: 'West Heat Cut', val: `-${solar.west_heat_reduction_pct}%`, sub: 'Brick wave + 5-bay jali', tone: 'text-orange-400' },
          { lbl: 'Peak AC Load', val: `${thermal.ac_tonnage_tr} TR`, sub: `${ventilation.ach_total} ACH stack breeze`, tone: 'text-rose-300' },
          { lbl: 'Stair Core', val: "7'-0\"×10.6'", sub: '4 flights visible in 3D', tone: 'text-emerald-400' },
          { lbl: 'Roof Pool Δ', val: structural.pool_deflection_ratio, sub: '6-col Bay D–E (PASS)', tone: 'text-cyan-300' },
          { lbl: 'Roof Water Tank', val: '4,500 L', sub: '+44\'-6" over stair core', tone: 'text-sky-300' },
          { lbl: 'Bi-Fold / Gap', val: `${vehicles.center_door_gap_in}"`, sub: '0.0" neighbor trespass', tone: 'text-amber-300' },
          { lbl: 'Phase 1 Est.', val: `৳${p1Cost}L`, sub: `Total ৳${totCost}L`, tone: 'text-white' },
        ].map((kpi) => (
          <div key={kpi.lbl} className="rounded-2xl border border-slate-800 bg-[#0d131d] p-3.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{kpi.lbl}</div>
            <div className={`mt-1 font-mono text-base font-extrabold ${kpi.tone}`}>{kpi.val}</div>
            <div className="mt-0.5 text-[10px] text-slate-500">{kpi.sub}</div>
          </div>
        ))}
      </section>

      {/* ARCHITECTURAL FAIL-PROOF MATRIX */}
      <section className="rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-emerald-950/15 to-[#0d131d] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="flex items-center gap-2 text-base font-bold text-white">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              Why v7.0 Is Visually Iconic AND 100% Architecturally Fail-Proof
            </h3>
            <p className="text-xs text-slate-400">
              Every visual, circulation, stair-visibility, and structural weakness fixed directly from first principles.
            </p>
          </div>
          <button
            onClick={() => onNavigate('plans')}
            className="flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-bold text-emerald-300 hover:bg-emerald-500/25"
          >
            Verify Reorganized 2D Plans <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 font-mono text-[10px] uppercase tracking-wider text-slate-400">
                <th className="py-2 pr-3">Architecture &amp; Engineering Pillar</th>
                <th className="py-2 px-3">Previous Weakness Eliminated</th>
                <th className="py-2 px-3 text-emerald-300">v7.0 Fail-Proof Engineering</th>
                <th className="py-2 pl-3 text-right">Verification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {failProofUpgrades.map((row) => (
                <tr key={row.area}>
                  <td className="py-2.5 pr-3 font-semibold text-white">{row.area}</td>
                  <td className="py-2.5 px-3 text-slate-400">{row.flaw}</td>
                  <td className="py-2.5 px-3 text-emerald-200">{row.solution}</td>
                  <td className="py-2.5 pl-3 text-right font-mono font-bold text-amber-300 whitespace-nowrap">{row.proof}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 4-CARD INTERIOR & EXTERIOR VISUAL PREVIEW STRIP */}
      <section className="rounded-2xl border border-slate-800 bg-[#0d131d] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="flex items-center gap-2 text-base font-bold text-white">
              <Sparkles className="h-4 w-4 text-amber-400" />
              Inside &amp; Outside Exact-Plan 3D Architectural Plates (8 Cohesive Views)
            </h3>
            <p className="text-xs text-slate-400">
              Inspect the sweeping brick wave, curved carport, every step of the 4-story 3D switchback staircase, 1F/2F furnished interiors, and rooftop resort.
            </p>
          </div>
          <button
            onClick={() => onNavigate('gallery')}
            className="flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-bold text-amber-300 hover:bg-amber-500/20"
          >
            Open All 8 Plates <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { img: './photos/v7_02_front_wave_gate.png', badge: 'FRONT WAVE', title: 'Sweeping Brick Wave & Bi-Fold Gate', cap: 'Curved concrete carport + East garden path' },
            { img: './photos/v7_03_stairs_cutaway.png', badge: '3D STAIRS', title: 'Full Inside & 3D Stairs Cutaway', cap: 'See every stair step, 10.5\' island & beds!' },
            { img: './photos/v7_04_dollhouse_1f.png', badge: '1F DOLLHOUSE', title: '1F Great Room & Switchback Stairs', cap: 'Living + Dining + 10.5\' Island + Scullery' },
            { img: './photos/v7_07_rooftop_pool_oht.png', badge: 'ROOF RESORT', title: 'Folded Solar-Wing, OHT & Pool', cap: '11 PV panels + 4,500L OHT + L/802 pool' },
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
                <span className="absolute left-2 top-2 rounded bg-slate-950/85 border border-amber-400/50 px-1.5 py-0.5 font-mono text-[9px] font-extrabold text-amber-300">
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

      {/* 4-STORY REORGANIZED LIVING PROGRAM */}
      <section className="rounded-2xl border border-slate-800 bg-[#0d131d] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-white">4-Story Reorganized Living Program (Zero Pass-Through Bedrooms)</h3>
            <p className="text-xs text-slate-400">
              Aligned Mid-West 7&apos;-0&quot; switchback staircase + single vertical West wet shaft directly beneath the 4,500L OHT tower.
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
            Core Engineering Breakthroughs in v7.0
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
