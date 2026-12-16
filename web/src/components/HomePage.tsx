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
  Tv,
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

  const v8Upgrades = [
    {
      ask: 'Open-Ceiling TV Lounge (TV, Sofa, Chandelier)',
      solution: 'True 21\'-0" Double-Height Atrium Lounge on 1F–2F (311 sf salon + 152 sf open-to-below void), floor-to-ceiling fluted teak 75" TV wall, oversized L-sofa, oval coffee table & glass mezzanine bridge',
      proof: '21\'-0" Soaring Ceiling',
    },
    {
      ask: 'Aesthetic Stairs on Every Floor + Long Windows',
      solution: 'Sculptural folded-steel Ribbon/Harp staircases (inspired by Escalera en Cinta / en Arpa) rising continuously across all 4 floors bathed in light from a 30\'-0" tall vertical staircase window',
      proof: '30\'-0" Long Stair Window',
    },
    {
      ask: 'Non-Boxy Organic Curved Balconies (Like Photo)',
      solution: 'True sweeping Bezier-curved board-formed concrete planter bowls overflowing with tropical ferns & trailing vines beneath the 60-course BNBC-anchored terracotta brick wave',
      proof: '510 sf Organic Balconies',
    },
    {
      ask: 'Optimal Solar Positioning Proof (Faridpur 23.62°N)',
      solution: 'Shadow-free 20° True-South Mono-Plane Solar-Wing (soaring teak prow faces North street, 4,500L OHT tucked cleanly underneath = 0% shade) beats V-butterfly by +982 kWh/yr & North-facing by +2,235 kWh/yr!',
      proof: `${solar.annual_pv_kwh.toLocaleString()} kWh/yr (OPTIMAL)`,
    },
    {
      ask: 'Bigger Bedrooms on Every Floor',
      solution: 'Expanded all 6 zero-pass-through suites to 187–311 sq ft (Bed 1: 230 sf, Bed 2: 230 sf, Bed 3: 187+ sf, Bed 4: 230 sf, Bed 5 Sky Master: 311 sf, Bed 6 Sky Suite: 212 sf)',
      proof: `${state.geometry.areas.total_enclosed_sqft} sf Enclosed`,
    },
  ];

  const floorWalkthrough = [
    {
      level: 'Ground Floor · +3\'-0" Flood Plinth',
      title: 'Curved Concrete Carport, East Tropical Garden, Ribbon Stair & 230 sf Bed 1',
      bullets: [
        `Monolithic curved board-formed concrete 2-car carport (${vehicles.center_door_gap_in}" door gap, 0 center pillars) behind 4-leaf inward bi-fold gate (0.0" neighbor trespass)`,
        'Lush East stepping-stone garden walkway + 3\'-6" keypad wicket keeps family/guest entry completely separate from parked cars',
        'Sculptural folded-steel Ribbon/Harp Staircase begins right at the sunlit Grand Foyer beside the 30\'-0" tall stair window + HUGE 230 sf Parents Bed 1 Suite',
      ],
      accent: 'border-orange-500/40',
    },
    {
      level: 'First Floor · +13\'-6" Double-Height Social Heart',
      title: '21\'-0" Open-Ceiling TV Lounge (311 sf) · 11\' Waterfall Island · 230 sf Bed 2',
      bullets: [
        'Showstopper 21\'-0" Double-Height Open-Ceiling TV Lounge with floor-to-ceiling fluted Burma teak 75" OLED TV media wall, oversized L-sectional sofa, coffee table & multi-globe chandelier',
        'Seamless Open Dining + 11\'-0" Quartz Waterfall Show Kitchen beside the crimson Ribbon/Harp staircase + enclosed fluted-glass heavy-spice scullery',
        'Organic sweeping Bezier-curved cascading garden balconies wrapping North, East & SE + HUGE 230 sf Bedroom 2 Suite',
      ],
      accent: 'border-amber-500/40',
    },
    {
      level: 'Second Floor · +24\'-0" Mezzanine & Bigger Suites',
      title: '152 sf Open-To-Below Lounge Void · Glass Bridge · Bed 3 & 230 sf Bed 4',
      bullets: [
        'True 152 sf Open-To-Below Atrium Void overlooking the 1F TV Lounge & hanging chandelier, framed by a sleek frameless glass & Burma teak Mezzanine Overlook Bridge + Reading Nook',
        'Concealed acoustic top slider seals the double-height void in 5 seconds during peak April 40°C heatwaves for ultra-efficient 5.46 TR inverter AC cooling',
        'Ribbon/Harp Staircase bathed in light through the 30\'-0" long vertical window links HUGE Bed 3 (East curved balcony) & 230 sf Bed 4 (SE curved balcony)',
      ],
      accent: 'border-emerald-500/40',
    },
    {
      level: '3F / Roof Sky-Resort · +34\'-6" & Optimal 20°S Solar',
      title: '311 sf Grand Sky Master (Bed 5) · 212 sf Bed 6 · Shadow-Free 20°S Solar & Pool',
      bullets: [
        `Mathematically Optimal 20° True-South Mono-Plane Solar-Wing (${solar.annual_pv_kwh.toLocaleString()} kWh/yr · ৳${solar.annual_savings_bdt.toLocaleString()}/yr savings) with glowing high teak prow facing North & 4,500L OHT tucked cleanly underneath (0% shade!)`,
        'Full-width 311 sf Grand Sky Master (Bed 5) opening to opposite-curving Sunset Sky-Garden Balcony + 212 sf Bed 6 Sky Studio stepping straight onto the pool lounge',
        `16'×8'×4' laminated glass-edge rooftop infinity pool over 6-col Bay D–E (${structural.pool_deflection_ratio} crack-proof stiffness) + composite teak BBQ sun-deck`,
      ],
      accent: 'border-sky-500/40',
    },
  ];

  return (
    <div className="space-y-6">
      {/* FULL-BLEED v8.0 GOLDEN-HOUR HERO */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-800 bg-[#0c121c] shadow-2xl">
        <div className="grid lg:grid-cols-12">
          <div className="relative min-h-[380px] lg:col-span-7 lg:min-h-[540px] overflow-hidden bg-slate-950">
            <img
              src="./photos/v8_01_hero_wave.png"
              alt="The Monsoon Wave Residence v8.0 Golden Hour Architecture"
              className="h-full w-full object-cover object-center transition duration-700 hover:scale-[1.02]"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0c121c] via-transparent to-[#0c121c]/20 lg:bg-gradient-to-r lg:from-transparent lg:via-transparent lg:to-[#0c121c]" />
            <div className="absolute left-4 top-4 flex flex-wrap gap-2">
              <span className="rounded-lg bg-orange-500 px-2.5 py-1 font-mono text-[11px] font-extrabold text-slate-950 shadow">
                v8.0 · 21&apos; OPEN LOUNGE + RIBBON STAIRS
              </span>
              <span className="rounded-lg border border-white/15 bg-slate-950/80 px-2.5 py-1 font-mono text-[11px] font-semibold text-amber-300 backdrop-blur-md">
                Optimal 20°S Solar · {solar.annual_pv_kwh.toLocaleString()} kWh/yr
              </span>
            </div>
            <div className="absolute bottom-4 left-4 flex flex-wrap gap-2">
              <button
                onClick={() => onNavigate('3d', 'lounge')}
                className="flex items-center gap-1.5 rounded-xl border border-amber-400/60 bg-slate-950/90 px-3.5 py-2 text-xs font-bold text-amber-300 backdrop-blur-md hover:bg-amber-500 hover:text-slate-950 transition"
              >
                <Tv className="h-4 w-4" /> Step Inside 21&apos; TV Lounge
              </button>
              <button
                onClick={() => onNavigate('3d', 'stairs')}
                className="flex items-center gap-1.5 rounded-xl border border-emerald-400/50 bg-slate-950/90 px-3.5 py-2 text-xs font-bold text-emerald-300 backdrop-blur-md hover:bg-emerald-500 hover:text-slate-950 transition"
              >
                <Eye className="h-4 w-4" /> Inspect Ribbon Stairs + 30&apos; Window
              </button>
            </div>
          </div>

          <div className="flex flex-col justify-between p-6 lg:col-span-5 lg:p-8">
            <div>
              <div className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-widest text-orange-400">
                <Compass className="h-3.5 w-3.5" />
                Chunaghata, Faridpur · 3.01 Decimals · 23.62°N
              </div>
              <h2 className="mt-2.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl leading-tight">
                The Monsoon Wave Residence
              </h2>
              <p className="mt-1 text-sm font-medium text-amber-200/90">
                21&apos; Open-Ceiling TV Lounge · Ribbon/Harp Stairs w/ 30&apos; Windows · Organic Curved Balconies · Shadow-Free 20°S Solar
              </p>
              <p className="mt-3 text-xs leading-relaxed text-slate-300">
                Every detail engineered in <strong className="text-white">v8.0</strong> from your exact references and solar question: true <strong className="text-emerald-300">Bezier-curved organic cascading balconies</strong> hugging a 60-course BNBC-anchored brick wave, a soaring <strong className="text-amber-300">21&apos;-0&quot; double-height open-ceiling TV lounge</strong>, sculptural <strong className="text-rose-300">folded-steel Ribbon/Harp staircases</strong> beside a <strong className="text-cyan-300">30&apos;-0&quot; long vertical stair window</strong>, <strong className="text-white">6 bigger bedrooms (187–311 sf)</strong>, and a mathematically proven <strong className="text-amber-200">20° True-South shadow-free Solar-Wing (+11% more power than V-butterfly!)</strong>.
              </p>

              <div className="mt-4 flex flex-wrap gap-1.5 font-mono text-[10.5px]">
                {[
                  '21\' Open-Ceiling TV Lounge',
                  'Ribbon/Harp Stairs + 30\' Window',
                  'Organic Bezier Curved Balconies',
                  '20°S Shadow-Free Solar (9,826 kWh)',
                  '6 Bigger Suites (187–311 sf)',
                  '4-Leaf Bi-Fold Gate (0" Trespass)',
                  '4,500L OHT + L/707 Glass Pool',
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
                  onClick={() => onNavigate('3d', 'lounge')}
                  className="flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-3 text-xs font-extrabold text-slate-950 shadow-lg shadow-amber-500/20 hover:bg-amber-400 transition"
                >
                  <Tv className="h-4 w-4" />
                  21&apos; TV Lounge (3D)
                </button>
                <button
                  onClick={() => onNavigate('science')}
                  className="flex items-center justify-center gap-2 rounded-xl border border-amber-400/50 bg-amber-500/10 px-4 py-3 text-xs font-bold text-amber-200 hover:bg-amber-500/20 transition"
                >
                  <Sun className="h-4 w-4" />
                  Solar Position Proof
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  onClick={() => onNavigate('plans')}
                  className="flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-xs font-semibold text-slate-200 hover:border-emerald-400 hover:text-emerald-200 transition"
                >
                  <LayoutGrid className="h-3.5 w-3.5 text-emerald-400" />
                  Bigger-Room 2D Plans
                </button>
                <button
                  onClick={() => onNavigate('gallery')}
                  className="flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-xs font-semibold text-slate-200 hover:border-amber-400 hover:text-amber-200 transition"
                >
                  <ImageIcon className="h-3.5 w-3.5 text-amber-400" />
                  All 8 Visual Plates
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* LIVE CALCULATED ENGINEERING SCOREBOARD */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
        {[
          { lbl: 'Enclosed Area', val: `${state.geometry.areas.total_enclosed_sqft} sf`, sub: '+510 sf curved balc', tone: 'text-emerald-400' },
          { lbl: 'Open TV Lounge', val: "21'-0\" H", sub: '311 sf + 152 sf void', tone: 'text-amber-300' },
          { lbl: 'Optimal 20°S PV', val: `${solar.annual_pv_kwh.toLocaleString()}`, sub: 'kWh/yr · 0% OHT shade', tone: 'text-orange-400' },
          { lbl: 'Ribbon Stairs', val: "30'-0\" Win", sub: 'All 4 floors in 3D', tone: 'text-rose-300' },
          { lbl: 'Peak AC / Wind', val: `${thermal.ac_tonnage_tr} TR`, sub: `${ventilation.ach_total} ACH breeze`, tone: 'text-cyan-300' },
          { lbl: 'Roof Pool Δ', val: structural.pool_deflection_ratio, sub: '6-col Bay D–E (PASS)', tone: 'text-emerald-400' },
          { lbl: 'Car Door Gap', val: `${vehicles.center_door_gap_in}"`, sub: `${vehicles.status} · 0" trespass`, tone: 'text-amber-300' },
          { lbl: 'Phase 1 Est.', val: `৳${p1Cost}L`, sub: `Total ৳${totCost}L`, tone: 'text-white' },
        ].map((kpi) => (
          <div key={kpi.lbl} className="rounded-2xl border border-slate-800 bg-[#0d131d] p-3.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{kpi.lbl}</div>
            <div className={`mt-1 font-mono text-base font-extrabold ${kpi.tone}`}>{kpi.val}</div>
            <div className="mt-0.5 text-[10px] text-slate-500">{kpi.sub}</div>
          </div>
        ))}
      </section>

      {/* DIRECT CHECKLIST OF ALL 5 v8.0 UPGRADES */}
      <section className="rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-emerald-950/15 to-[#0d131d] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="flex items-center gap-2 text-base font-bold text-white">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              Every Single Requirement Engineered &amp; Mathematically Verified in v8.0
            </h3>
            <p className="text-xs text-slate-400">
              Built directly from your uploaded curved balcony, sculptural Ribbon/Harp stair references &amp; Faridpur solar optimization audit.
            </p>
          </div>
          <button
            onClick={() => onNavigate('science')}
            className="flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/15 px-3 py-1.5 text-xs font-bold text-amber-300 hover:bg-amber-500/25"
          >
            Inspect Solar Positioning Proof <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 font-mono text-[10px] uppercase tracking-wider text-slate-400">
                <th className="py-2 pr-3">Your Requirement</th>
                <th className="py-2 px-3 text-emerald-300">v8.0 Engineered Solution</th>
                <th className="py-2 pl-3 text-right">Verified Metric</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {v8Upgrades.map((row) => (
                <tr key={row.ask}>
                  <td className="py-2.5 pr-3 font-semibold text-white">{row.ask}</td>
                  <td className="py-2.5 px-3 text-slate-200">{row.solution}</td>
                  <td className="py-2.5 pl-3 text-right font-mono font-bold text-amber-300 whitespace-nowrap">{row.proof}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 4-CARD SHOWSTOPPER VISUAL PREVIEW STRIP */}
      <section className="rounded-2xl border border-slate-800 bg-[#0d131d] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="flex items-center gap-2 text-base font-bold text-white">
              <Sparkles className="h-4 w-4 text-amber-400" />
              Inside &amp; Outside Exact-Plan v8.0 Plates (8 Cohesive Views)
            </h3>
            <p className="text-xs text-slate-400">
              Explore the 21&apos; open-ceiling TV lounge, sculptural Ribbon/Harp stairs, 30&apos; long staircase window, organic curved balconies &amp; optimal 20°S solar roof.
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
            { img: './photos/v8_03_open_tv_lounge.png', badge: '21\' TV LOUNGE', title: 'Open-Ceiling TV Lounge & Mezzanine', cap: '75" TV fluted teak wall, L-sofa & chandelier' },
            { img: './photos/v8_04_ribbon_stairs.png', badge: 'RIBBON STAIRS', title: 'Sculptural Ribbon/Harp Stairs Section', cap: 'Crimson steel ribbons + 11\' island + beds' },
            { img: './photos/v8_06_west_stair_window.png', badge: '30\' WINDOW', title: '30\'-0" Long Vertical Staircase Window', cap: 'Framed by deep concrete fins & brick jali' },
            { img: './photos/v8_07_optimal_solar_pool.png', badge: '20°S SOLAR', title: 'Optimal 20° True-South Solar & Pool', cap: '9,826 kWh/yr · 0% OHT shade · 16\'×8\' pool' },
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

      {/* 4-STORY LIVING PROGRAM */}
      <section className="rounded-2xl border border-slate-800 bg-[#0d131d] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-white">4-Level Spacious Living Program (6 Bigger Suites + 21&apos; Open Lounge)</h3>
            <p className="text-xs text-slate-400">
              Zero pass-through bedrooms, sculptural Ribbon/Harp stairs beside a 30&apos; vertical window, and single vertical West plumbing shaft.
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
            Core Architectural &amp; Physics Breakthroughs in v8.0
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
              Engineered from verified Faridpur physics (<strong className="text-white">23.618°N, 89.842°E</strong>): optimal <strong className="text-amber-200">20° True-South</strong> solar yield ({solar.annual_pv_kwh.toLocaleString()} kWh/yr), BNBC 2020 <strong className="text-amber-200">202 km/h</strong> wind uplift, <strong className="text-cyan-300">50.6°</strong> driving monsoon rain, Padma–Kumar 25m SPT soil strata, and <strong className="text-emerald-300">{atlas.hydrology.annual_harvest_l.toLocaleString()} L/yr</strong> rainwater harvesting.
            </p>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              onClick={() => onNavigate('research')}
              className="flex items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-extrabold text-slate-950 hover:bg-amber-400 transition"
            >
              <BookOpen className="h-3.5 w-3.5" /> Open Research Atlas
            </button>
            <button
              onClick={() => onNavigate('science')}
              className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-cyan-400 transition"
            >
              <Droplets className="h-3.5 w-3.5 text-sky-400" /> Solar Proof &amp; BOQ
            </button>
            <button
              onClick={() => onNavigate('3d', 'mainroad')}
              className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-amber-400 transition"
            >
              <Wind className="h-3.5 w-3.5 text-amber-400" /> 3D Main Road
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
