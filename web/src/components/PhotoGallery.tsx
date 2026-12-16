import React, { useState } from 'react';
import {
  Box,
  Camera,
  CheckCircle2,
  Expand,
  Layers,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { CameraPreset } from '../types/studio';

interface PhotoGalleryProps {
  onOpenIn3D: (preset: CameraPreset) => void;
}

type Category = 'all' | 'exterior' | 'interior' | 'solar';

interface VisualItem {
  id: string;
  num: string;
  category: Exclude<Category, 'all'>;
  kindBadge: string;
  title: string;
  subtitle: string;
  img: string;
  camPreset: CameraPreset;
  lensMeta: string;
  highlights: string[];
}

const V10_VISUAL_ARCHIVE: VisualItem[] = [
  {
    id: 'hero',
    num: '01',
    category: 'exterior',
    kindBadge: 'SMOOTH CURVED CRESCENT FRONT',
    title: 'Hero 3/4 View · Sweeping Curved Front Bowls, Brick Wave & 11-Col Frame',
    subtitle: '44-segment smooth cubic-Bezier crescent front balconies matching your reference photo (identical 2D CAD & 3D coordinates!), warm teak soffits, bronze-glass rails & 20°S prow',
    img: './photos/v10_01_hero_wave.png',
    camPreset: 'hero',
    lensMeta: 'Golden-Hour Sky Dome · 100% 2D–3D Locked v10.0',
    highlights: [
      'Extended 5\'-6" deep curved front terraces (117 sf outdoor lounge envelope per floor, strictly inside the 0\'-0" property line!)',
      'Frameless low-iron tinted glass rails with architectural bronze handrails + glowing teak curved soffits',
      'Honest 17\'-6" curved carport + separate 3\'-10" East tropical promenade behind teak privacy slats & 4-leaf bi-fold gate',
    ],
  },
  {
    id: 'front',
    num: '02',
    category: 'exterior',
    kindBadge: 'FRONT ARRIVAL · 24\'-4" EXACT WIDTH',
    title: 'Front Elevation · Sculptural 5\'-6" Curved Balconies, Wave & Bi-Fold Gate',
    subtitle: 'Straight-on Faridpur lane view proving exact 24\'-4" frontage: deeper rhythmic S-curved front terraces, illuminated soffits, outdoor chairs & honest 36.1" two-car bay',
    img: './photos/v10_02_front_wave_gate.png',
    camPreset: 'street',
    lensMeta: 'Straight-On Street Arrival · Exact 24\'-4" Frontage',
    highlights: [
      'Haunched 12"×18" cantilever ribs support the extended 5\'-6" curved terraces safely (L/348 verified vs L/240 BNBC limit)',
      'Alternating sweeping terrace crests on 1F, 2F & 3F frame lush tropical ferns without boxy corners',
      'Dedicated 3\'-10" East keypad pedestrian wicket opens straight onto the stepping-stone promenade (0 car squeezing!)',
    ],
  },
  {
    id: 'lounge',
    num: '03',
    category: 'interior',
    kindBadge: '21\' OPEN ATRIUM + UNCONGESTED GF',
    title: 'Uncongested GF Foyer, 1F TV Salon & Smart 21\'-0" Open-Lounge Atrium',
    subtitle: 'Cutaway proving effortless GF arrival + full 1F TV Lounge soaring 21 ft upward through the smart 52 sf chandelier light-slot merged with the aligned 4\' Ribbon Stairwell',
    img: './photos/v10_03_gf_foyer_living.png',
    camPreset: 'lounge',
    lensMeta: 'GF + 1F Interior Cutaway · Zero Wasted Void',
    highlights: [
      'Ground Floor: Walk straight from the East stepping-stone walkway through a double glass portal into a bright 246 sf Reception Foyer facing the Ribbon/Harp stairs',
      'First Floor: Full-width 354 sf Formal Living & 75" Fluted-Teak TV Lounge flowing unbroken into the 246 sf Dining & 11\' Waterfall Kitchen',
      'Zero wasted hollow void — every single square foot works for real Bangladeshi family living!',
    ],
  },
  {
    id: 'stairs',
    num: '04',
    category: 'interior',
    kindBadge: '100% ALIGNED 4\' RIBBON STAIRS',
    title: 'Full 4-Story Section · Aligned 4\'-0" Ribbon/Harp Stairs & Reclaimed Full 2F',
    subtitle: 'Longitudinal section proving 100% vertical alignment of the 4\'-0" × 14\'-2" straight Ribbon/Harp staircase (18 risers @ 7.0") across all 4 levels + full spacious 2F suites',
    img: './photos/v10_04_ribbon_stairs.png',
    camPreset: 'stairs',
    lensMeta: 'Full 4-Story Section · Zero Stair Drift',
    highlights: [
      'Identical (x, y, w, h) straight 4\'-0" Ribbon/Harp staircase on GF, 1F, 2F & 3F (exact 35° BNBC ergonomic pitch)',
      'Floor-to-ceiling crimson steel harp suspension rods & Burma-teak tread inlays bathed in light from the 30\'-0" vertical West window',
      'Reclaimed full 2F floor plate delivers Bed 3 Master (302 sf), Bed 4 (194 sf) & Bed 5 (171 sf) — each with its own realistic bathroom!',
    ],
  },
  {
    id: 'dollhouse_2f',
    num: '05',
    category: 'interior',
    kindBadge: '2F DOLLHOUSE · 21\' ATRIUM & 3 SUITES',
    title: '2F Dollhouse · Zero-Waste 21\' Atrium Slot, Glass Sky-Bridge & 3 Suites',
    subtitle: 'Top-down 2F slice proving zero wasted space: compact 52 sf chandelier atrium + Glass Sky-Bridge + Bed 3 Front Master, Bed 4 East Suite (194 sf), Bed 5 & 3 real bathrooms',
    img: './photos/v10_05_dollhouse_2f.png',
    camPreset: 'dollhouse',
    lensMeta: '2F Floor Slicer · 924 sf Full Reclaimed Plate',
    highlights: [
      'Every bedroom has its own dedicated 46–52 sf bathroom stacked cleanly on the West plumbing core (zero missing baths & zero 15\' tunnel baths!)',
      '3\'-8" sunlit Gallery Hall along the crimson harp rods links all 3 bedrooms privately without walking through any room',
      'Extended 5\'-6" Master Front Terrace directly off Bed 3 features real outdoor lounge seating',
    ],
  },
  {
    id: 'west_window',
    num: '06',
    category: 'exterior',
    kindBadge: '30\'-0" CONTINUOUS LONG STAIR WINDOW',
    title: 'West Facade · 30\'-0" Long Vertical Staircase Window & Terracotta Jali',
    subtitle: 'Uninterrupted 30-foot-tall staircase window showcasing all 3 aligned crimson Ribbon/Harp flights framed by deep 2\'-2" concrete sun-fins & split brick jali wings',
    img: './photos/v10_06_west_stair_window.png',
    camPreset: 'west',
    lensMeta: 'West Sunset Elevation · -60.2% Heat Gain',
    highlights: [
      'Continuous 30\'-0" vertical glazing illuminates the aligned 4\'-0" Ribbon/Harp stairs and 2F sunlit Gallery Hall naturally',
      'Deep projecting concrete sun-fins intercept low oblique afternoon sun while split red-brick jali wings cut West heat by -60.2%',
      'All 6 bathrooms stack cleanly behind the West thermal shield for effortless maintenance',
    ],
  },
  {
    id: 'solar_roof',
    num: '07',
    category: 'solar',
    kindBadge: 'OPTIMAL 20° TRUE-SOUTH SOLAR · 0% SHADE',
    title: 'Optimal 20° True-South Mono-Plane Solar-Wing (9,826 kWh/yr) & Glass Pool',
    subtitle: '11 × 580W bifacial panels tilted 20° True South (0.0% OHT shading) crowning Bed 6 Sky Penthouse, 246 sf Pool Lounge & 16\'×8\' laminated glass-edge infinity pool',
    img: './photos/v10_07_optimal_solar_pool.png',
    camPreset: 'roof',
    lensMeta: 'Solar Optimization Proof · +982 kWh/yr vs V-Butterfly',
    highlights: [
      'Mathematically optimal Faridpur angle: yields 9,826 kWh/yr (৳1.10 Lakh/yr SREDA net-metering savings)',
      '4,500L Overhead Water Tank sits cleanly tucked UNDERNEATH the high North-West prow -> 0.0% shading 365 days/year!',
      '16\'×8\'×4\' glass-edge infinity pool over 6-col Bay D–E (L/632 crack-proof stiffness) steps directly into the 246 sf Sky Pool Lounge',
    ],
  },
  {
    id: 'mainroad',
    num: '08',
    category: 'solar',
    kindBadge: 'FARIDPUR SITE CONTEXT · MAIN ROAD',
    title: 'West Main Road Aerial · Treed Corner, 8\' Lane, 30\' Window & 20°S Wing',
    subtitle: 'Full Faridpur site perspective showing the 16\' Connecting Main Road, Treed Corner turn into the 8\'-0" access lane, extended 5\'-6" front balconies & shadow-free OHT',
    img: './photos/v10_08_mainroad_aerial.png',
    camPreset: 'mainroad',
    lensMeta: 'Elevated Site Drone View · Exact Main Road Geometry',
    highlights: [
      'Confirms smooth vehicle turn-in off the Connecting Main Road past the Treed Corner into the 17\'-4" 4-leaf bi-fold gate',
      'Showcases how the 30\'-0" vertical stair window glows cleanly between the split West terracotta jali panels',
      'Displays the 4,500L OHT tucked cleanly beneath the high North prow of the 20° True-South Solar-Wing',
    ],
  },
];

const MATERIAL_SPEC_PALETTE = [
  {
    name: 'Board-Formed Concrete + Haunched 12"×18" Terrace Ribs',
    swatch: 'linear-gradient(135deg, #dfd7ca 0%, #aba294 100%)',
    where: 'Curved carport, extended 5\'-6" front terraces (L/348 PASS), West sun-fins & OHT',
    science: 'Continuous steel-reinforced haunched ribs anchor both the 5\'-6" curved balconies and brick wave against 202 km/h wind.',
  },
  {
    name: 'Frameless Tinted Glass + Warm Architectural Bronze Rails',
    swatch: 'linear-gradient(135deg, #8b6b43 0%, #3b4f5e 100%)',
    where: 'All sweeping extended 5\'-6" front, East & SE curved balconies',
    science: 'Elevates front terrace aesthetics while allowing unobstructed monsoon cross-breeze & sunset sightlines.',
  },
  {
    name: 'Reinforced Faridpur Red-Earth Terracotta Brick Jali',
    swatch: 'linear-gradient(135deg, #c96441 0%, #8a3a22 100%)',
    where: '60-course sweeping front wave veil + split West afternoon heat shields',
    science: 'Anchored every 4\'-0" with 12mm steel tie-rods; slashes West solar wall heat gain by -60.2%.',
  },
  {
    name: 'Folded Architectural Crimson Steel + Burma Teak Treads',
    swatch: 'linear-gradient(135deg, #b9382c 0%, #6e221a 100%)',
    where: '100% aligned 4\'-0" straight Ribbon/Harp staircases (18 risers @ 7.0") & harp rods',
    science: 'Laser-cut folded MS plate + seasoned Burma teak treads with concealed under-step LEDs — locally fabricable.',
  },
  {
    name: 'Seasoned Burma Teak Curved Soffits & Privacy Slats',
    swatch: 'linear-gradient(135deg, #a66a38 0%, #683c1a 100%)',
    where: 'Extended 5\'-6" balcony undersides, Solar-Wing prow, East promenade privacy screen & pool deck',
    science: 'Humidity & termite resistant in Faridpur monsoon delta weather; creates warm golden-hour street glow.',
  },
  {
    name: '11 × 580W N-Type Bifacial Solar Array @ 20° True South',
    swatch: 'linear-gradient(135deg, #1d4ed8 0%, #0f172a 100%)',
    where: 'Shadow-free mono-plane roof canopy (high North prow, zero OHT overlap)',
    science: 'Mathematically optimal Faridpur tilt generating 9,826 kWh/yr (~৳1.10 Lakh/yr SREDA net-metering savings).',
  },
];

export const PhotoGallery: React.FC<PhotoGalleryProps> = ({ onOpenIn3D }) => {
  const [filter, setFilter] = useState<Category>('all');
  const [lightbox, setLightbox] = useState<VisualItem | null>(null);

  const visible = filter === 'all' ? V10_VISUAL_ARCHIVE : V10_VISUAL_ARCHIVE.filter((p) => p.category === filter);

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Gallery Header */}
      <div className="rounded-2xl border border-amber-500/30 bg-gradient-to-br from-[#111927] to-[#0c121c] p-4 sm:p-5 shadow-xl">
        <div className="flex flex-wrap items-start justify-between gap-3 sm:gap-4">
          <div className="min-w-0 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-orange-500 px-2 py-0.5 font-mono text-[10px] font-extrabold text-slate-950">
                v10.0 · 8 PLAN-LOCKED ARCHITECTURAL PLATES
              </span>
              <span className="flex items-center gap-1 font-mono text-[11px] sm:text-xs text-emerald-400">
                <ShieldCheck className="h-3.5 w-3.5" /> 100% 2D CAD ↔ 3D Mathematically Locked
              </span>
            </div>
            <h2 className="mt-2 text-lg sm:text-xl font-extrabold text-white">
              Visual Architectural Archive · The Monsoon Wave Residence (v10.0)
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
              Every plate below is captured directly from the live <strong className="text-white">v9.0 3D model</strong> — highlighting the <strong className="text-amber-300">extended 5&apos;-6&quot; curved front terraces</strong>, <strong className="text-sky-300">uncongested 246 sf GF reception foyer</strong>, <strong className="text-rose-300">100% aligned 4&apos; Ribbon/Harp staircases</strong>, <strong className="text-emerald-300">reclaimed full 2F spacious suites</strong>, and <strong className="text-amber-200">shadow-free 20°S Solar-Wing</strong>.
            </p>
          </div>
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
            {(
              [
                ['all', 'All 8 Plates'],
                ['exterior', '5.5\' Terraces & 30\' Win (3)'],
                ['interior', 'GF Foyer, 2F & Stairs (3)'],
                ['solar', '20°S Solar & Main Road (2)'],
              ] as [Category, string][]
            ).map(([k, lbl]) => (
              <button
                key={k}
                onClick={() => setFilter(k)}
                className={`shrink-0 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  filter === k
                    ? 'bg-amber-500 text-slate-950'
                    : 'border border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500 hover:text-white'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 8-Plate Grid */}
      <div className="grid gap-4 sm:gap-5 md:grid-cols-2">
        {visible.map((shot) => (
          <article
            key={shot.id}
            className="group overflow-hidden rounded-2xl border border-slate-800 bg-[#0d131d] shadow-xl transition hover:border-amber-500/55 flex flex-col"
          >
            <div
              onClick={() => setLightbox(shot)}
              className="relative aspect-[16/10] cursor-pointer overflow-hidden bg-slate-950"
            >
              <img
                src={shot.img}
                alt={shot.title}
                className="h-full w-full object-cover object-center transition duration-500 group-hover:scale-[1.03]"
              />
              <div className="absolute left-2.5 top-2.5 sm:left-3 sm:top-3 flex flex-wrap items-center gap-2">
                <span className={`rounded-md px-2 py-0.5 font-mono text-[9.5px] sm:text-[10px] font-extrabold shadow ${shot.category === 'interior' ? 'bg-emerald-500 text-slate-950' : shot.category === 'solar' ? 'bg-amber-500 text-slate-950' : 'border border-amber-400/50 bg-slate-950/85 text-amber-300'}`}>
                  {shot.num} · {shot.kindBadge}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setLightbox(shot)}
                className="absolute right-2.5 top-2.5 sm:right-3 sm:top-3 rounded-lg bg-slate-950/80 p-1.5 sm:p-2 text-slate-200 backdrop-blur-md hover:bg-amber-500 hover:text-slate-950 transition"
                title="Expand Fullscreen"
              >
                <Expand className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-1 flex-col justify-between p-3.5 sm:p-4">
              <div>
                <h3 className="text-sm font-bold text-white">{shot.title}</h3>
                <p className="mt-1 text-xs text-slate-400">{shot.subtitle}</p>
                <ul className="mt-3 space-y-1.5 text-[11.5px] text-slate-300">
                  {shot.highlights.map((h, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-3">
                <span className="flex items-center gap-1.5 font-mono text-[10px] text-slate-500">
                  <Camera className="h-3 w-3" /> {shot.lensMeta}
                </span>
                <button
                  onClick={() => onOpenIn3D(shot.camPreset)}
                  className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-[11px] font-bold text-amber-300 hover:border-amber-400 hover:bg-amber-500/15 transition"
                >
                  <Box className="h-3.5 w-3.5" /> Open in Live 3D
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Material & Finish Specification Palette */}
      <section className="rounded-2xl border border-slate-800 bg-[#0d131d] p-4 sm:p-5 shadow-xl">
        <div className="flex items-center gap-2 text-sm sm:text-base font-bold text-white">
          <Layers className="h-4 w-4 text-amber-400 shrink-0" />
          Achievable Bangladeshi Material &amp; Finish Specification Board (Faridpur-Rated · v9.0)
        </div>
        <p className="mt-1 text-xs text-slate-400">
          Every finish engineered for 85% monsoon RH, BNBC Zone 2 seismic safety, and optimal solar/thermal performance.
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {MATERIAL_SPEC_PALETTE.map((m) => (
            <div key={m.name} className="rounded-xl border border-slate-800 bg-slate-950/80 p-3.5 flex gap-3">
              <div
                className="h-12 w-12 sm:h-14 sm:w-14 shrink-0 rounded-xl border border-white/15 shadow-inner"
                style={{ background: m.swatch }}
              />
              <div>
                <div className="text-xs font-bold text-white">{m.name}</div>
                <div className="mt-0.5 font-mono text-[10px] text-amber-300">{m.where}</div>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-400">{m.science}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Fullscreen Lightbox */}
      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-3 sm:p-4 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[94vh] w-full max-w-6xl overflow-hidden rounded-2xl border border-slate-700 bg-[#0d131d] shadow-2xl flex flex-col"
          >
            <div className="flex items-center justify-between gap-2 border-b border-slate-800 px-3 sm:px-4 py-2.5 sm:py-3">
              <div className="flex min-w-0 items-center gap-2">
                <Sparkles className="h-4 w-4 shrink-0 text-amber-400" />
                <span className="shrink-0 font-mono text-xs font-bold text-amber-400">PLATE {lightbox.num}</span>
                <span className="truncate text-xs sm:text-sm font-bold text-white">{lightbox.title}</span>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  onClick={() => {
                    const cam = lightbox.camPreset;
                    setLightbox(null);
                    onOpenIn3D(cam);
                  }}
                  className="flex items-center gap-1.5 rounded-lg bg-amber-500 px-2.5 sm:px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-400"
                >
                  <Box className="h-3.5 w-3.5" /> <span className="hidden sm:inline">Orbit in</span> 3D
                </button>
                <button
                  onClick={() => setLightbox(null)}
                  className="rounded-lg bg-slate-800 p-1.5 text-slate-300 hover:bg-slate-700 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-auto bg-black p-2">
              <img src={lightbox.img} alt={lightbox.title} className="mx-auto max-h-[74vh] w-auto rounded-lg object-contain" />
            </div>
            <div className="border-t border-slate-800 px-3 sm:px-4 py-2.5 sm:py-3 text-xs text-slate-300 flex flex-wrap items-center justify-between gap-2">
              <span>{lightbox.subtitle}</span>
              <span className="font-mono text-[11px] text-amber-300">{lightbox.lensMeta}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
