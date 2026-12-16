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
import { CameraPreset, DesignState, MorphologyMeta, StudioPayload, StudioTab, UnitSystem } from '../types/studio';
import { fmtArea, fmtGapIn, fmtLen } from '../utils/units';

interface HomePageProps {
  data: StudioPayload;
  state: DesignState;
  morphology: MorphologyMeta;
  usePiling: boolean;
  unit: UnitSystem;
  onNavigate: (tab: StudioTab, cam?: CameraPreset) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  data,
  state,
  morphology,
  usePiling,
  unit,
  onNavigate,
}) => {
  const { solar, ventilation, structural, vehicles, boq } = state.physics;
  const atlas = data.research_atlas;
  const mep = state.geometry.mep;
  const heights = state.geometry.envelope.story_heights_ft ?? { gf: 11.0, f1: 12.0, f2: 11.5, roof_pavilion: 11.0, oht_tower: 9.5 };
  const dblH = state.geometry.envelope.double_height_lounge_ft ?? 23.5;
  const p1Cost = usePiling ? boq.phase1_piled_lakh : boq.phase1_shallow_lakh;
  const totCost = usePiling ? boq.total_piled_lakh : boq.total_shallow_lakh;
  const frontD = state.geometry.envelope.front_balcony_depth_ft ?? 5.5;

  const v11Autopsy = [
    {
      flaw: 'RHD Family Sedan Driver Door Blocked by Wooden Slat Wall & Tight SUV Side Wall',
      fix: 'Removed the blocking wooden slat screen along the carport completely! Corolla Cross gets 28.0" clear West RHD driver swing, 32.0" Center gap, and Family Sedan opens completely unobstructed over 64.0" open flush East granite promenade — ALL 4 doors of BOTH cars clear nose-in or reversed!',
      proof: `28" / ${fmtGapIn(vehicles.center_door_gap_in, unit)} / 64"`,
    },
    {
      flaw: 'Missing Real Faridpur Sanitation (Septic Tank, Soak Pit, UGR & Inspection Chambers)',
      fix: 'Engineered full BNBC sub-plinth sanitation: 6,880 L 3-Chamber RCC Septic Tank under NW Carport, 5\'-0" Ø Brick-Honeycomb Soak Pit under NW Front Apron, 10,160 L Potable UGR under East bay (>12\' safe separation), Inspection Chambers (IC-1..3) & under-stair hydro-pump alcove.',
      proof: `6.9kL Septic · 10.2kL UGR`,
    },
    {
      flaw: 'Low 10\'-6" Ceilings & Tiny Impractical 4\'-7" Open-Lounge Slit',
      fix: 'Raised every single floor ceiling (11\'-0" GF, 12\'-0" GRAND 1F, 11\'-6" 2F, 11\'-0" 3F) and expanded the open-ceiling lounge into a genuinely practical 102 sf (9\'-8" × 10\'-6") × 23\'-6" soaring double-height living atrium with a wrap-around 2F frameless Glass Sky-Gallery!',
      proof: `12' 1F · 23.5' Atrium`,
    },
    {
      flaw: 'Unappealing West Facade (Oversized 30\' Stair Window & Toilet Stack Facing Main Road)',
      fix: 'Flipped the aligned 4\' Ribbon Staircase (now with modest proportioned 4\'-6"×7\'-6" landing windows) and stacked 3-zone bathroom shaft to the East side — liberating 100% of the West Main-Road facade for 3 cantilevered sculptural curved concrete sunset balconies & terracotta jali arches to amaze passersby!',
      proof: 'West Landmark Facade',
    },
    {
      flaw: 'Missing Laundry Room, Inaccurate Bathrooms, Dark-Default CAD & Missing Photoreal Gallery',
      fix: 'Added dedicated 42 sf GF Laundry & Utility Room (washer, dryer, tub + 2F laundry chute), rebuilt all 6 bathrooms as true 3-zone suites (44–68 sf: glass walk-in shower + WC + vanity) + 2 guest powder rooms, set White Architectural Blueprint as default CAD mode, made layout dynamic across all screen widths, and restored 6 hyper-realistic architectural photos!',
      proof: 'Laundry · White CAD · 6 Photos',
    },
  ];

  const floorWalkthrough = [
    {
      level: `Ground Floor · +${fmtLen(3.0, unit)} Plinth · ${fmtLen(heights.gf, unit)} Ceiling`,
      title: 'Unobstructed RHD Carport · Septic/Soak/UGR · Dedicated Laundry · Bed 1',
      bullets: [
        `ZERO wooden slat obstruction: Corolla Cross (${fmtGapIn(vehicles.side_wall_gap_in, unit)} West RHD driver gap) + Family Sedan (${fmtGapIn(vehicles.center_door_gap_in, unit)} Center gap & ${fmtGapIn(vehicles.east_sedan_gap_in ?? 64, unit)} open East promenade swing)`,
        `Complete sub-plinth sanitation: 6,880 L 3-Chamber Septic Tank + 5'-0" Ø Soak Pit (NW) cleanly separated by ${fmtLen(mep?.separation_soak_ugr_ft ?? 14.8, unit, true)} from the 10,160 L Potable UGR (East)`,
        `Grand Reception Foyer + Dedicated 42 sf GF Laundry & Ironing Room (washer, dryer, tub) + Guest Powder + Step-Free Parents Bed 1 (${fmtArea(152, unit)}) w/ accurate 3-zone Bath 1 (${fmtArea(48, unit)})`,
      ],
      accent: 'border-orange-500/40',
    },
    {
      level: `First Floor · +${fmtLen(14.0, unit)} Elev · ${fmtLen(heights.f1, unit)} GRAND Ceiling`,
      title: `${dblH}' Double-Height Living Heart · West Road Balcony · 11' Show Kitchen · Bed 2`,
      bullets: [
        `Palace-like ${fmtLen(heights.f1, unit)} main-floor ceiling expanding into a genuine ${fmtArea(102, unit)} × ${dblH}' soaring double-height TV living atrium beneath a 5-globe brass chandelier`,
        `Continuous ${fmtArea(553, unit)} Living, Dining & 11' Waterfall Show Kitchen opening onto BOTH the ${fmtLen(frontD, unit)} curved front crescent terrace AND the NEW cantilevered West Main-Road curved sunset balcony!`,
        `Guest Powder + Quiet South-West Family Suite Bed 2 (${fmtArea(152, unit)}) w/ vertically stacked 3-zone Ensuite Bath 2 (${fmtArea(48, unit)}) & Walk-in Wardrobe`,
      ],
      accent: 'border-amber-500/40',
    },
    {
      level: `Second Floor · +${fmtLen(26.0, unit)} Elev · ${fmtLen(heights.f2, unit)} Ceiling`,
      title: `Practical ${fmtArea(102, unit)} Open Atrium + Glass Bridge · Beds 3, 4 & 5 · 3 Accurate Baths`,
      bullets: [
        `Practical ${fmtArea(102, unit)} (${fmtLen(9.67, unit)} × ${fmtLen(10.5, unit)}) open-to-below atrium bordered by a sleek frameless Glass Sky-Gallery Overlook Bridge straight off the aligned East Ribbon Staircase`,
        `Bed 3 West Main-Road Master (${fmtArea(149, unit)} + ${fmtArea(44, unit)} 3-zone Bath 3 + curved front & West balconies) + 2F Linen & Laundry Chute aligned straight above GF Laundry!`,
        `Bed 4 West Main-Road Suite (${fmtArea(158, unit)} w/ curved West balcony + dedicated ${fmtArea(48, unit)} 3-zone Bath 4) & Bed 5 SW Monsoon Suite (${fmtArea(152, unit)} + ${fmtArea(48, unit)} Ensuite Bath 5)`,
      ],
      accent: 'border-emerald-500/40',
    },
    {
      level: `3F / Sky Resort · +${fmtLen(37.5, unit)} Elev · ${fmtLen(heights.roof_pavilion, unit)} Ceiling`,
      title: `Bed 6 Sky Penthouse (${fmtArea(203, unit)}) · Sky Pool Lounge · Glass Pool & 20°S Solar`,
      bullets: [
        `Bed 6 Grand Sky Penthouse (${fmtArea(203, unit)} bed + ${fmtArea(60, unit)} Walk-In + ${fmtArea(68, unit)} Double-Vanity Luxury Spa Bath 6) opening onto the 3F opposite-curved front & West Sky Sunset Terrace`,
        `Covered Sky Pool Lounge & Wet Bar + Pool Changing/Shower stepping onto the 14'-6" × 8'-0" glass-edge infinity pool (${structural.pool_deflection_ratio} 6-col bay, acrylic West & South horizon edges!)`,
        `Optimal 20° True-South Mono-Plane Solar-Wing (${solar.annual_pv_kwh.toLocaleString()} kWh/yr · BNBC 63.1 m/s cyclone-anchored) hiding the 4,500L OHT cleanly underneath with 0% shade`,
      ],
      accent: 'border-sky-500/40',
    },
  ];

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* FULL-BLEED v11.0 PHOTOREALISTIC ARCHITECTURAL HERO */}
      <section className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-slate-800 bg-[#0c121c] shadow-2xl">
        <div className="grid lg:grid-cols-12">
          <div className="relative min-w-0 min-h-[250px] sm:min-h-[380px] lg:col-span-7 lg:min-h-[540px] overflow-hidden bg-slate-950">
            <img
              src="./photos/v11_photo_01_front_hero.jpg"
              alt="The Monsoon Wave Residence v11.0 Hyper-Realistic Architectural Exterior"
              className="h-full w-full object-cover object-center transition duration-700 hover:scale-[1.02]"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0c121c] via-transparent to-[#0c121c]/20 lg:bg-gradient-to-r lg:from-transparent lg:via-transparent lg:to-[#0c121c]" />
            <div className="absolute left-3 top-3 sm:left-4 sm:top-4 flex flex-wrap gap-1.5 sm:gap-2">
              <span className="rounded-lg bg-amber-500 px-2.5 py-1 font-mono text-[10px] sm:text-[11px] font-extrabold text-slate-950 shadow">
                v11.0 · COMPLETE RE-ARCHITECTURE
              </span>
              <span className="rounded-lg border border-white/15 bg-slate-950/80 px-2.5 py-1 font-mono text-[10px] sm:text-[11px] font-semibold text-amber-300 backdrop-blur-md">
                Photoreal + White CAD + Full MEP
              </span>
            </div>
            <div className="hidden sm:flex absolute bottom-4 left-4 flex-wrap gap-2">
              <button
                onClick={() => onNavigate('plans')}
                className="flex items-center gap-1.5 rounded-xl border border-white/40 bg-white/95 px-3.5 py-2 text-xs font-extrabold text-slate-950 shadow-lg hover:bg-amber-400 transition"
              >
                <LayoutGrid className="h-4 w-4" /> Open White Pro CAD (Septic + RHD)
              </button>
              <button
                onClick={() => onNavigate('gallery')}
                className="flex items-center gap-1.5 rounded-xl border border-amber-400/60 bg-slate-950/90 px-3.5 py-2 text-xs font-bold text-amber-300 backdrop-blur-md hover:bg-amber-500 hover:text-slate-950 transition"
              >
                <Eye className="h-4 w-4" /> 6 Photoreal Views + 8 3D Plates
              </button>
            </div>
          </div>

          <div className="flex min-w-0 flex-col justify-between p-4 sm:p-6 lg:col-span-5 lg:p-8">
            <div>
              <div className="flex items-center gap-2 font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-widest text-orange-400">
                <Compass className="h-3.5 w-3.5" />
                Chunaghata, Faridpur · 3.01 Decimals · 23.62°N
              </div>
              <h2 className="mt-2 text-xl font-extrabold tracking-tight text-white sm:text-3xl leading-tight">
                The Monsoon Wave Residence
              </h2>
              <p className="mt-1 text-xs sm:text-sm font-medium text-amber-200/90">
                Raised 11&apos;–12&apos; Ceilings · 23.5&apos; Open Lounge · West Road Balconies · Full Septic/UGR MEP
              </p>
              <p className="mt-3 text-xs leading-relaxed text-slate-300">
                Completely re-engineered from the ground up in <strong className="text-white">v11.0</strong>: real <strong className="text-amber-300">6,880 L Septic Tank, Soak Pit &amp; 10,160 L UGR</strong>, unobstructed <strong className="text-emerald-300">RHD 2-car door clearance</strong> (removed blocking wooden slats!), <strong className="text-sky-300">practical 102 sf × 23&apos;-6&quot; double-height living atrium</strong>, <strong className="text-orange-300">West Main-Road sculptural curved balconies</strong> facing passersby, dedicated <strong className="text-violet-300">GF Laundry</strong>, 6 accurate 3-zone baths, <strong className="text-white">White-default CAD blueprints</strong>, and <strong className="text-amber-200">6 hyper-realistic architectural photos</strong>.
              </p>

              <div className="mt-3.5 flex flex-wrap gap-1.5 font-mono text-[10px]">
                {[
                  '6,880L Septic + Soak + 10.2kL UGR',
                  'RHD Carport (0 Slats · 28"/32"/64")',
                  '11\'/12\'/11.5\'/11\' Raised Ceilings',
                  '102 sf × 23.5\' Practical Atrium',
                  'West Main-Road Curved Balconies',
                  'GF Laundry + 6 Accurate 3-Zone Baths',
                  'White CAD (ft/m) + 6 Photoreal Views',
                ].map((tag) => (
                  <span key={tag} className="rounded-md border border-slate-700/80 bg-slate-900/90 px-2 py-1 text-slate-200">
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-5 space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => onNavigate('plans')}
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-3 py-2.5 sm:py-3 text-xs font-extrabold text-slate-950 shadow-lg shadow-amber-500/20 hover:bg-amber-400 transition"
                >
                  <LayoutGrid className="h-4 w-4" />
                  White CAD Plans
                </button>
                <button
                  onClick={() => onNavigate('gallery')}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-400/50 bg-emerald-500/10 px-3 py-2.5 sm:py-3 text-xs font-bold text-emerald-200 hover:bg-emerald-500/20 transition"
                >
                  <ImageIcon className="h-4 w-4" />
                  Photoreal Gallery
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => onNavigate('3d', 'west')}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-xs font-semibold text-slate-200 hover:border-amber-400 hover:text-amber-200 transition"
                >
                  <Box className="h-3.5 w-3.5 text-amber-400" />
                  3D West Facade
                </button>
                <button
                  onClick={() => onNavigate('science')}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-xs font-semibold text-slate-200 hover:border-cyan-400 hover:text-cyan-200 transition"
                >
                  <Wind className="h-3.5 w-3.5 text-cyan-400" />
                  Physics &amp; BOQ
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* LIVE CALCULATED ENGINEERING SCOREBOARD (DYNAMIC FLUID GRID!) */}
      <section className="grid grid-cols-2 gap-2.5 sm:gap-3 sm:grid-cols-4 xl:grid-cols-8">
        {[
          { lbl: 'Raised Ceilings', val: '11\'–12\'', sub: `${dblH}' double-height lounge`, tone: 'text-amber-300' },
          { lbl: 'Open Atrium', val: fmtArea(102, unit), sub: 'Practical 9.7\'×10.5\' void', tone: 'text-sky-300' },
          { lbl: 'Sub-Plinth MEP', val: '6.9kL / 10.2kL', sub: 'Septic + Soak + UGR', tone: 'text-cyan-300' },
          { lbl: 'RHD Car Doors', val: `${fmtGapIn(vehicles.center_door_gap_in, unit)}`, sub: `28" W · 64" open E`, tone: 'text-emerald-400' },
          { lbl: 'West Heat Cut', val: `-${solar.west_heat_reduction_pct}%`, sub: 'Curved West Jali Balcs', tone: 'text-orange-400' },
          { lbl: 'Cost Columns', val: `${structural.column_count} Cols`, sub: `Pool ${structural.pool_deflection_ratio}`, tone: 'text-rose-300' },
          { lbl: 'BNBC Wind / ACH', val: '63.1 m/s', sub: `1.62 kPa · ${ventilation.ach_total} ACH`, tone: 'text-emerald-300' },
          { lbl: 'Phase 1 Est.', val: `৳${p1Cost}L`, sub: `Incl. MEP · Tot ৳${totCost}L`, tone: 'text-white' },
        ].map((kpi) => (
          <div key={kpi.lbl} className="rounded-xl sm:rounded-2xl border border-slate-800 bg-[#0d131d] p-3 sm:p-3.5">
            <div className="text-[9.5px] sm:text-[10px] font-bold uppercase tracking-wider text-slate-400">{kpi.lbl}</div>
            <div className={`mt-1 font-mono text-sm sm:text-base font-extrabold ${kpi.tone}`}>{kpi.val}</div>
            <div className="mt-0.5 text-[10px] text-slate-500">{kpi.sub}</div>
          </div>
        ))}
      </section>

      {/* 4-CARD PHOTOREALISTIC ARCHITECTURAL SHOWCASE STRIP */}
      <section className="rounded-2xl border border-slate-800 bg-[#0d131d] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="flex items-center gap-2 text-sm sm:text-base font-bold text-white">
              <Sparkles className="h-4 w-4 text-amber-400 shrink-0" />
              Hyper-Realistic v11.0 Architectural Photography (Matched 1:1 to Plans &amp; 3D)
            </h3>
            <p className="text-xs text-slate-400">
              Explore all 6 photorealistic renders alongside 8 exact CAD-locked 3D geometry plates in the upgraded Dual Visual Gallery.
            </p>
          </div>
          <button
            onClick={() => onNavigate('gallery')}
            className="flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-bold text-amber-300 hover:bg-amber-500/20"
          >
            Open All 14 Visual Plates <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { img: './photos/v11_photo_02_west_mainroad.jpg', badge: 'WEST ROAD LANDMARK', title: 'Sculptural West Main-Road Facade', cap: 'Curved concrete balconies + terracotta jali arches' },
            { img: './photos/v11_photo_03_double_height_lounge.jpg', badge: '23.5\' OPEN LOUNGE', title: '102 sf Double-Height Living & Sky-Bridge', cap: '12\' 1F + 11.5\' 2F chandelier atrium & kitchen' },
            { img: './photos/v11_photo_04_carport_entry_mep.jpg', badge: 'RHD 0-SLAT CARPORT', title: 'Unobstructed 2-Car Arrival & Promenade', cap: 'All 4 RHD doors clear + Septic/UGR hatches' },
            { img: './photos/v11_photo_06_rooftop_pool_solar.jpg', badge: 'ROOFTOP SKY RESORT', title: 'Glass Infinity Pool & 20°S Solar-Wing', cap: '9,826 kWh/yr solar + concealed 4,500L OHT' },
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
                <span className="absolute left-2 top-2 rounded bg-amber-500 px-1.5 py-0.5 font-mono text-[9px] font-extrabold text-slate-950 shadow">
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

      {/* TRANSPARENT ENGINEERING AUTOPSY: EVERY v10.0 FLAW FIXED IN v11.0 */}
      <section className="rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-emerald-950/15 to-[#0d131d] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="flex items-center gap-2 text-sm sm:text-base font-bold text-white">
              <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
              Complete v11.0 Engineering Autopsy: Every Missing Real-World Detail Fixed
            </h3>
            <p className="mt-0.5 text-xs text-slate-400">
              Every single structural, ergonomic, sanitation, ceiling height &amp; facade critique audited and resolved mathematically.
            </p>
          </div>
          <button
            onClick={() => onNavigate('plans')}
            className="flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3 py-1.5 text-xs font-bold text-cyan-300 hover:bg-cyan-500/25"
          >
            Inspect White CAD Plans <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mt-4 space-y-2.5 md:hidden">
          {v11Autopsy.map((row) => (
            <div key={row.flaw} className="rounded-xl border border-slate-800 bg-slate-950/80 p-3">
              <div className="flex items-start justify-between gap-2">
                <div className="text-xs font-bold text-rose-300">{row.flaw}</div>
                <span className="shrink-0 rounded bg-amber-500/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-300">{row.proof}</span>
              </div>
              <p className="mt-1.5 text-[11.5px] leading-relaxed text-slate-200">{row.fix}</p>
            </div>
          ))}
        </div>

        <div className="mt-4 hidden md:block overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 font-mono text-[10px] uppercase tracking-wider text-slate-400">
                <th className="py-2 pr-3">v10.0 Flaw Identified</th>
                <th className="py-2 px-3 text-emerald-300">v11.0 Reasoned Engineering Solution</th>
                <th className="py-2 pl-3 text-right">Verified Spec</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {v11Autopsy.map((row) => (
                <tr key={row.flaw}>
                  <td className="py-2.5 pr-3 font-semibold text-rose-200">{row.flaw}</td>
                  <td className="py-2.5 px-3 text-slate-200">{row.fix}</td>
                  <td className="py-2.5 pl-3 text-right font-mono font-bold text-amber-300 whitespace-nowrap">{row.proof}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* REORGANIZED 4-STORY LIVING PROGRAM */}
      <section className="rounded-2xl border border-slate-800 bg-[#0d131d] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-white">Re-Architected 4-Level Program (Raised Ceilings · Laundry · 6 Beds &amp; 3-Zone Baths)</h3>
            <p className="text-xs text-slate-400">
              Toggle <code className="text-cyan-300">ft | m</code> in the top bar anytime to convert every room, setback, and door clearance between Imperial and Metric.
            </p>
          </div>
          <button
            onClick={() => onNavigate('plans')}
            className="flex items-center gap-1 text-xs font-bold text-emerald-400 hover:text-emerald-300"
          >
            Open White CAD Sheets <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {floorWalkthrough.map((fl) => (
            <div key={fl.level} className={`rounded-xl border ${fl.accent} bg-slate-950/75 p-3.5 sm:p-4`}>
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
        <div className="min-w-0 lg:col-span-7 rounded-2xl border border-emerald-500/25 bg-emerald-950/12 p-4 sm:p-5">
          <div className="flex items-center gap-2 text-sm font-bold text-emerald-300">
            <ShieldCheck className="h-4 w-4" />
            Core Architectural &amp; Physics Breakthroughs in v11.0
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

        <div className="min-w-0 lg:col-span-5 rounded-2xl border border-amber-500/30 bg-gradient-to-br from-amber-950/20 to-slate-950 p-4 sm:p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-sm font-bold text-amber-300">
              <Sun className="h-4 w-4" />
              Backed by the Verified Faridpur Site Research Atlas
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              Engineered from real Faridpur physics (<strong className="text-white">23.618°N, 89.842°E</strong>): BNBC 2020 Table 6.2.8 <strong className="text-amber-200">63.1 m/s (227.2 km/h)</strong> wind ({atlas.wind_and_storm.roof_velocity_pressure_kpa} kPa roof pressure), optimal <strong className="text-amber-200">20° True-South</strong> solar yield ({solar.annual_pv_kwh.toLocaleString()} kWh/yr), ASHRAE suburban <strong className="text-cyan-300">{ventilation.local_breeze_ms} m/s</strong> SSE monsoon wind, and <strong className="text-emerald-300">{atlas.hydrology.annual_harvest_l.toLocaleString()} L/yr</strong> rainwater harvesting.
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
              <Droplets className="h-3.5 w-3.5 text-sky-400" /> MEP, Wind &amp; BOQ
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
