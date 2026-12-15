import React from 'react';
import {
  ArrowRight,
  BookOpen,
  Box,
  CheckCircle2,
  Compass,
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
      title: 'Gatehouse, 2-Car Teak Gallery, Dry Zen Court & Parents Suite',
      bullets: [
        '18\'-6" matte-charcoal & Burma teak sliding vehicle gate + 3\'-6" keypad wicket gate',
        `1:8 honed stone flood ramp (+${atlas.geotechnical.ramp_clearance_margin_mm}mm Corolla Cross clearance) over 12,000L rainwater cistern`,
        `0 center pillars across parking bay (${vehicles.center_door_gap_in}" gap) + Bedroom 1 Parents Suite opening onto SE garden`,
      ],
      accent: 'border-amber-500/40',
    },
    {
      level: 'First Floor · +13\'-6" Social Heart',
      title: 'Carved 21\' Double-Height Teak Loggia & 10-ft Open Kitchen',
      bullets: [
        'Dramatic 21-ft open-air NE corner loggia with soaring Burma teak ceiling & linear chandelier',
        'True open-concept 10-ft waterfall kitchen island + concealed heavy-spice scullery vented West',
        'Dry Zen light-court with 5-second sealable AC sliders + East breakfast balcony + Bedroom 2',
      ],
      accent: 'border-cyan-500/40',
    },
    {
      level: 'Second Floor · +24\'-0" Private Suites',
      title: 'Grand Master Suite + 2 Breeze Bedrooms & Sliding Teak Louvers',
      bullets: [
        'Grand Master Suite (Bed 3) with private louver-screened sky terrace overlooking the 21\' loggia',
        'Bedrooms 4 & 5 each paired with private attached baths and 3\'-6" cantilevered monsoon-dry balconies',
        'Double-skin perforated terracotta jali + 8" AAC West wall cuts interior heat by -10.7°C',
      ],
      accent: 'border-emerald-500/40',
    },
    {
      level: 'Roof Sky-Resort · +34\'-6"',
      title: '6-Col Glass-Edge Infinity Pool, Bed 6 & 6.38 kW Solar-Wing',
      bullets: [
        `16'×8'×4' laminated acrylic infinity pool on 6-col Bay D–E (${structural.pool_deflection_ratio} crack-proof stiffness)`,
        'Bedroom 6 Sky-Pavilion with glowing clerestory ribbon windows + dual operable monsoon roof skylights',
        `Cyclone-bolted 23.5° Bifacial Solar-Wing (${solar.annual_pv_kwh.toLocaleString()} kWh/yr · ~75–85% WZPDCL bill cut)`,
      ],
      accent: 'border-sky-500/40',
    },
  ];

  return (
    <div className="space-y-6">
      {/* FULL-BLEED EXECUTIVE ARCHITECTURAL HERO */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-800 bg-[#0c121c] shadow-2xl">
        <div className="grid lg:grid-cols-12">
          {/* Left: High-Res Golden-Hour Architectural Studio Render of The Pavilion House v4.0 */}
          <div className="relative min-h-[340px] lg:col-span-7 lg:min-h-[500px] overflow-hidden bg-slate-950">
            <img
              src="./renders/v4_01_hero_street.png"
              alt="The Pavilion House Faridpur v4.0 Hero Architectural View"
              className="h-full w-full object-cover object-center transition duration-700 hover:scale-[1.02]"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0c121c] via-transparent to-[#0c121c]/30 lg:bg-gradient-to-r lg:from-transparent lg:via-transparent lg:to-[#0c121c]" />
            <div className="absolute left-4 top-4 flex flex-wrap gap-2">
              <span className="rounded-lg bg-amber-500 px-2.5 py-1 font-mono text-[11px] font-extrabold text-slate-950 shadow">
                v4.0 · COMPLETE REDESIGN
              </span>
              <span className="rounded-lg border border-white/15 bg-slate-950/75 px-2.5 py-1 font-mono text-[11px] font-semibold text-slate-100 backdrop-blur-md">
                Geometry-Locked ArchViz Render
              </span>
            </div>
            <button
              onClick={() => onNavigate('gallery')}
              className="absolute bottom-4 left-4 flex items-center gap-1.5 rounded-xl border border-white/20 bg-slate-950/80 px-3.5 py-2 text-xs font-bold text-white backdrop-blur-md hover:border-amber-400 hover:text-amber-200 transition"
            >
              <ImageIcon className="h-3.5 w-3.5 text-amber-400" />
              Open Full 6-View Render &amp; Material Gallery
            </button>
          </div>

          {/* Right: Editorial Manifesto & Instant Actions */}
          <div className="flex flex-col justify-between p-6 lg:col-span-5 lg:p-8">
            <div>
              <div className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-widest text-amber-400">
                <Compass className="h-3.5 w-3.5" />
                Chunaghata, Faridpur · 3.01 Decimals · 23.62°N
              </div>
              <h2 className="mt-2.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl leading-tight">
                The Pavilion House
              </h2>
              <p className="mt-1 text-sm font-medium text-amber-200/90">
                Practical Tropical Luxury — Zero Boxy Walls, Zero Impractical Gimmicks
              </p>
              <p className="mt-3 text-xs leading-relaxed text-slate-300">
                Redesigned completely from scratch in <strong className="text-white">v4.0</strong>. Every interior bedroom, bathroom, open kitchen, and two-car bay is <strong className="text-emerald-300">100% orthogonal and furniture-ready</strong>, while the exterior shatters the typical Bangladeshi concrete box through a <strong className="text-white">21-ft carved double-height Burma teak living loggia</strong>, slim knife-edge cantilevered overhangs, movable timber louver shutters, and a perforated terracotta West solar shield.
              </p>

              {/* Quick Key Program Badges */}
              <div className="mt-4 flex flex-wrap gap-1.5 font-mono text-[10.5px]">
                {[
                  '6 Bedrooms + 5 Baths',
                  '2 Cars (Corolla Cross + Sedan)',
                  '10-ft Open Kitchen + Scullery',
                  '8 Monsoon-Dry Balconies',
                  '16\'×8\' Glass-Edge Roof Pool',
                  '6.38 kW Solar-Wing',
                  '13-Col BNBC Zone 2 Frame',
                ].map((tag) => (
                  <span key={tag} className="rounded-md border border-slate-700/80 bg-slate-900/90 px-2.5 py-1 text-slate-200">
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Primary Navigation CTAs */}
            <div className="mt-6 space-y-2.5">
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  onClick={() => onNavigate('3d', 'hero')}
                  className="flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-3 text-xs font-extrabold text-slate-950 shadow-lg shadow-amber-500/20 hover:bg-amber-400 transition"
                >
                  <Box className="h-4 w-4" />
                  Launch 3D Studio
                </button>
                <button
                  onClick={() => onNavigate('gallery')}
                  className="flex items-center justify-center gap-2 rounded-xl border border-amber-400/50 bg-amber-500/10 px-4 py-3 text-xs font-bold text-amber-200 hover:bg-amber-500/20 transition"
                >
                  <ImageIcon className="h-4 w-4" />
                  Photo Gallery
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

      {/* LIVE CALCULATED ENGINEERING SCOREBOARD (RESPONDS TO POURASHAVA / BNBC & PILING TOGGLES) */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
        {[
          { lbl: 'Science Score', val: `${state.score.overall}/100`, sub: state.setback_id === 'pourashava' ? 'Pourashava' : 'Strict BNBC', tone: 'text-amber-300' },
          { lbl: 'Enclosed / Deck', val: `${state.geometry.areas.total_enclosed_sqft}`, sub: `+${state.geometry.areas.total_balcony_sqft} sf balconies`, tone: 'text-white' },
          { lbl: 'West Sun Cut', val: `-${solar.west_heat_reduction_pct}%`, sub: '-10.7°C inner wall', tone: 'text-orange-300' },
          { lbl: 'AC Load Cut', val: `-${thermal.cooling_reduction_pct}%`, sub: `${thermal.ac_tonnage_tr} TR peak`, tone: 'text-rose-300' },
          { lbl: 'Airflow (Mesh)', val: `${ventilation.ach_total} ACH`, sub: 'vs 2.3 ACH box', tone: 'text-cyan-300' },
          { lbl: 'Pool Safety', val: structural.pool_deflection_ratio, sub: '6-Col Bay (≤L/480)', tone: 'text-emerald-400' },
          { lbl: '2-Car Gap', val: `${vehicles.center_door_gap_in}"`, sub: `${vehicles.status} · 0 mid cols`, tone: vehicles.status === 'PASS' ? 'text-emerald-400' : 'text-amber-300' },
          { lbl: 'Phase 1 Est.', val: `৳${p1Cost}L`, sub: `Total ৳${totCost}L`, tone: 'text-white' },
        ].map((kpi) => (
          <div key={kpi.lbl} className="rounded-2xl border border-slate-800 bg-[#0d131d] p-3.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{kpi.lbl}</div>
            <div className={`mt-1 font-mono text-base font-extrabold ${kpi.tone}`}>{kpi.val}</div>
            <div className="mt-0.5 text-[10px] text-slate-500">{kpi.sub}</div>
          </div>
        ))}
      </section>

      {/* VISUAL GALLERY PREVIEW STRIP (4 INSTANT VIEWS) */}
      <section className="rounded-2xl border border-slate-800 bg-[#0d131d] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="flex items-center gap-2 text-base font-bold text-white">
              <Sparkles className="h-4 w-4 text-amber-400" />
              Visual Reference Previews · The Pavilion House (v4.0)
            </h3>
            <p className="text-xs text-slate-400">
              Every perspective is rendered directly from the synchronized PBR 3D architecture — zero mismatched old designs.
            </p>
          </div>
          <button
            onClick={() => onNavigate('gallery')}
            className="flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-bold text-amber-300 hover:bg-amber-500/20"
          >
            View All 6 Shots &amp; Material Palette <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { img: './renders/v4_02_street_gate.png', title: '8\'-0" Lane & Gatehouse', cap: 'Sliding teak gate + +3\' flood plinth ramp', cam: 'street' as CameraPreset },
            { img: './renders/v4_03_loggia_closeup.png', title: '21\' Double-Height Loggia', cap: 'Soaring Burma teak ceiling + 4-panel glass', cam: 'loggia' as CameraPreset },
            { img: './renders/v4_05_west_jali.png', title: 'West Terracotta Jali Veil', cap: '295.4° sunset shield + AAC thermal wall', cam: 'west' as CameraPreset },
            { img: './renders/v4_06_rooftop_pool.png', title: 'Rooftop Pool & Solar-Wing', cap: '6-col glass-edge pool + 6.38 kW solar', cam: 'roof' as CameraPreset },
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

      {/* FLOOR-BY-FLOOR PRACTICAL ARCHITECTURE WALKTHROUGH */}
      <section className="rounded-2xl border border-slate-800 bg-[#0d131d] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-white">4-Story Practical Living Program (100% Buildable Orthogonal Core)</h3>
            <p className="text-xs text-slate-400">
              Clean rectangular interior rooms paired with dramatic cantilevered outdoor living decks on every level.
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

      {/* WHY v4.0 WINS SCIENTIFICALLY + DIRECT BRIDGE TO RESEARCH ATLAS */}
      <section className="grid gap-4 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-2xl border border-emerald-500/25 bg-emerald-950/12 p-5">
          <div className="flex items-center gap-2 text-sm font-bold text-emerald-300">
            <ShieldCheck className="h-4 w-4" />
            Why The Pavilion House (v4.0) Is Radically Better Than Both Local Boxes &amp; v3.0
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
              Every dimension of this house responds to verified data for <strong className="text-white">23.618°N, 89.842°E</strong>: BNBC 2020 <strong className="text-amber-200">202 km/h</strong> wind uplift, <strong className="text-cyan-300">50.6°</strong> driving monsoon rain, <strong className="text-rose-300">30.1°C</strong> wet-bulb heat stress, Padma–Kumar 25m SPT soil liquefaction risk, and <strong className="text-emerald-300">162,269 L/yr</strong> rainwater harvesting.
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
              <Wind className="h-3.5 w-3.5 text-cyan-400" /> Audit Formulas &amp; BOQ
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
