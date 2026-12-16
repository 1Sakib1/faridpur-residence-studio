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

const V8_VISUAL_ARCHIVE: VisualItem[] = [
  {
    id: 'hero',
    num: '01',
    category: 'exterior',
    kindBadge: 'GOLDEN HOUR · ORGANIC BALCONIES',
    title: 'Hero 3/4 Street View · Organic Curved Balconies, Brick Wave & 20°S Prow',
    subtitle: 'Sweeping Bezier-curved concrete planter bowls with fanned tropical ferns hugging the 60-course terracotta wave, soaring teak Solar-Wing prow, curved carport & Connecting Main Road',
    img: './photos/v8_01_hero_wave.png',
    camPreset: 'hero',
    lensMeta: 'Golden-Hour Sky Dome · 100% Plan-Locked v8.0',
    highlights: [
      'Zero boxy rectangles: alternating sweeping organic concrete planter bowls cascade naturally across 1F, 2F & 3F',
      'Soaring high Burma-teak prow faces the North street while tilting 20° True South behind for peak 9,826 kWh/yr solar output',
      'Curved board-formed concrete carport + East tropical stepping-stone walkway + 4-leaf inward bi-fold gate (0.0" neighbor trespass)',
    ],
  },
  {
    id: 'front',
    num: '02',
    category: 'exterior',
    kindBadge: 'FRONT ARRIVAL · 24\'-4" EXACT WIDTH',
    title: 'Front Elevation · Sweeping Terracotta Wave, Curved Bowls & Bi-Fold Gate',
    subtitle: 'Direct street perspective proving exact narrow 24\'-4" plot geometry: sweeping S-wave perforated brick veil, opposite-curving upper balcony, 4-leaf bi-fold gate & both cars',
    img: './photos/v8_02_front_wave_gate.png',
    camPreset: 'street',
    lensMeta: 'Straight-On Street Arrival · Exact 24\'-4" Frontage',
    highlights: [
      '60-course BNBC-anchored perforated terracotta wave sweeps cleanly across continuous curved RCC balcony beams',
      'Sculptural crimson Ribbon/Harp staircase glimpses dramatically right through the wide sliding glass living & mezzanine windows',
      'Dedicated 3\'-6" East keypad pedestrian wicket opens straight onto the tropical stepping-stone walkway',
    ],
  },
  {
    id: 'lounge',
    num: '03',
    category: 'interior',
    kindBadge: '21\'-0" DOUBLE-HEIGHT OPEN TV LOUNGE',
    title: 'Inside the 21\'-0" Open-Ceiling TV Lounge · 75" TV Wall, L-Sofa & Chandelier',
    subtitle: 'Soaring double-height 311 sf lounge opening 21 feet upward through a true 152 sf atrium void with fluted Burma-teak TV media wall, L-sectional sofa & 2F glass mezzanine',
    img: './photos/v8_03_open_tv_lounge.png',
    camPreset: 'lounge',
    lensMeta: 'Inside 1F->2F Double-Height Volume · Warm Interior Glow',
    highlights: [
      'Floor-to-ceiling 21\'-0" fluted Burma-teak TV feature wall mounting a backlit 75" OLED TV above a floating stone media console',
      'Oversized cream bouclé L-sectional sofa, accent terracotta chair, quartz coffee table & suspended multi-globe chandelier',
      'Sculptural crimson Ribbon/Harp staircase & 30\'-0" long vertical stair window frame the backdrop right beside the 11\' waterfall island',
    ],
  },
  {
    id: 'stairs',
    num: '04',
    category: 'interior',
    kindBadge: 'SCULPTURAL RIBBON / HARP STAIRS SECTION',
    title: 'Full Section Cutaway · Ribbon/Harp Stairs, 21\' TV Lounge & 230 sf Suites',
    subtitle: 'Complete longitudinal interior cutaway proving aesthetic folded-steel Ribbon/Harp stairs on every floor, 11\' waterfall island, double-height TV lounge & bigger bedrooms',
    img: './photos/v8_04_ribbon_stairs.png',
    camPreset: 'stairs',
    lensMeta: 'Full 4-Story Section Cutaway · Every Room Furnished',
    highlights: [
      'Inspired directly by Escalera en Cinta / en Arpa: folded crimson steel ribbon treads with Burma teak inlays & floor-to-ceiling vertical harp rods',
      'Every floor celebrates the staircase as a living architectural sculpture bathed in light from the 30\'-0" vertical West window',
      'Shows all expanded bedrooms (Bed 1: 230 sf, Bed 2: 230 sf, Bed 3: 187 sf, Bed 4: 230 sf) with unobstructed sliding glass doors',
    ],
  },
  {
    id: 'dollhouse_2f',
    num: '05',
    category: 'interior',
    kindBadge: '2F DOLLHOUSE · OPEN VOID & RIBBON STAIRS',
    title: '2F Dollhouse · 152 sf Open-To-Below Atrium Void, Mezzanine & Ribbon Stairs',
    subtitle: 'Elevated 2F slice showing the true open-to-below TV lounge cutout, glass mezzanine bridge, full crimson Ribbon/Harp stair flight against the 30\' long window & bigger suites',
    img: './photos/v8_05_dollhouse_2f.png',
    camPreset: 'dollhouse',
    lensMeta: '2F Floor Slicer · Zero Pass-Through Bedrooms',
    highlights: [
      'Look directly down through the 152 sf atrium void past the suspended chandelier cords into the 1F TV lounge below',
      'Glass & teak Mezzanine Overlook Bridge connects the Ribbon Stair landing to the Reading Nook without cutting through any bedroom',
      'Crimson steel vertical harp balustrade rises cleanly alongside the 30\'-0" tall West staircase window',
    ],
  },
  {
    id: 'west_window',
    num: '06',
    category: 'exterior',
    kindBadge: '30\'-0" CONTINUOUS LONG STAIR WINDOW',
    title: 'West Facade · 30\'-0" Long Vertical Staircase Window & Terracotta Jali',
    subtitle: 'Dramatic uninterrupted 30-foot-tall staircase window framed by deep architectural concrete sun-fins & double-skin red-brick terracotta jali panels',
    img: './photos/v8_06_west_stair_window.png',
    camPreset: 'west',
    lensMeta: 'West Sunset Elevation · Deep Concrete Sun-Fins',
    highlights: [
      'Continuous 30\'-0" vertical window illuminates all 4 floors of the sculptural crimson Ribbon/Harp staircase visible from outside and inside',
      'Deep 2\'-2" projecting concrete sun-fins flank the tall window to intercept oblique West afternoon sun while keeping the staircase luminous',
      'Split North & South perforated red-brick jali wings cut West wall heat transmission by -60.2% across all wet baths & bedrooms',
    ],
  },
  {
    id: 'solar_roof',
    num: '07',
    category: 'solar',
    kindBadge: 'OPTIMAL 20° TRUE-SOUTH SOLAR · 0% SHADE',
    title: 'Optimal 20° True-South Mono-Plane Solar-Wing (9,826 kWh/yr) & Glass Pool',
    subtitle: 'Mathematically optimal Faridpur rooftop orientation: 11 × 580W bifacial panels face 180° True South with 0.0% OHT shading above the 16\'×8\' glass-edge infinity pool',
    img: './photos/v8_07_optimal_solar_pool.png',
    camPreset: 'roof',
    lensMeta: 'Solar Optimization Proof · +982 kWh/yr vs V-Butterfly',
    highlights: [
      'Proven mathematically in Faridpur (23.62°N): yields 9,826 kWh/yr (+11.1% more power than V-butterfly & +29.4% more than North-facing!)',
      '4,500L Overhead Water Tank sits cleanly tucked UNDERNEATH the high North-West roof edge -> 0.0% shadow on any panel 365 days/year!',
      'Clean single-slope South edge sheds monsoon rain into the 12,000L harvesting cistern above the L/707 6-col rooftop pool',
    ],
  },
  {
    id: 'mainroad',
    num: '08',
    category: 'solar',
    kindBadge: 'FARIDPUR SITE CONTEXT · MAIN ROAD',
    title: 'West Main Road Aerial · Treed Corner, 8\' Lane, 30\' Stair Window & 20°S Wing',
    subtitle: 'Complete Faridpur site perspective showing the 16\' Connecting Main Road, Treed Corner turn onto the 8\'-0" access lane, West 30\' stair window & shadow-free OHT integration',
    img: './photos/v8_08_mainroad_aerial.png',
    camPreset: 'mainroad',
    lensMeta: 'Elevated Site Drone View · Exact Main Road Geometry',
    highlights: [
      'Shows exactly how the 4,500L louvered OHT integrates directly beneath the soaring North prow of the 20° True-South Solar-Wing',
      'Highlights the dramatic 30\'-0" tall stair window glowing between the two perforated terracotta brick jali wings',
      'Confirms smooth vehicle turn-in from the Connecting Main Road past the Treed Corner into the 4-leaf bi-fold gate',
    ],
  },
];

const MATERIAL_SPEC_PALETTE = [
  {
    name: 'Board-Formed Warm Architectural Concrete',
    swatch: 'linear-gradient(135deg, #dfd7ca 0%, #aba294 100%)',
    where: 'Monolithic curved carport, sweeping Bezier planter bowls, West stair sun-fins & OHT',
    science: 'Continuous steel-reinforced curved RCC slab beams anchor the brick wave safely against 202 km/h wind & Zone 2 quakes.',
  },
  {
    name: 'Reinforced Faridpur Red-Earth Terracotta Brick Jali',
    swatch: 'linear-gradient(135deg, #c96441 0%, #8a3a22 100%)',
    where: '60-course sweeping front wave veil + split West afternoon heat shields',
    science: 'Anchored every 4\'-0" with 12mm steel vertical tie-rods; cuts West solar wall heat gain by -60.2%.',
  },
  {
    name: 'Folded Architectural Crimson/Bronze Steel + Burma Teak',
    swatch: 'linear-gradient(135deg, #b9382c 0%, #6e221a 100%)',
    where: 'Sculptural 4-floor Ribbon/Harp staircases, vertical harp rods & 21\' fluted TV wall',
    science: 'Fabricable locally from laser-cut folded MS plate + seasoned Burma teak treads with concealed LED cove lighting.',
  },
  {
    name: 'Seasoned Burma Teak Soffits & Composite Pool Deck',
    swatch: 'linear-gradient(135deg, #a66a38 0%, #683c1a 100%)',
    where: 'Soaring 20°S Solar-Wing prow underside, carport ceiling, bi-fold gate & pool lounge',
    science: 'Humidity & termite resistant in Faridpur monsoon delta weather; creates warm golden glow from the street.',
  },
  {
    name: 'Low-E Acoustic Matte-Charcoal Sliders & 30\' Stair Glazing',
    swatch: 'linear-gradient(135deg, #3a6073 0%, #1d2733 100%)',
    where: '30\'-0" continuous West stair window, 21\' TV lounge sliders & glass mezzanine bridge',
    science: 'SHGC 0.34 + STC 34 laminated acoustic double glazing keeps the soaring lounge cool (5.46 TR) and quiet.',
  },
  {
    name: '11 × 580W N-Type Bifacial Solar Array @ 20° True South',
    swatch: 'linear-gradient(135deg, #1d4ed8 0%, #0f172a 100%)',
    where: 'Shadow-free mono-plane roof canopy (high North prow, zero OHT overlap)',
    science: 'Mathematically optimal Faridpur angle generating 9,826 kWh/yr (~৳1.10 Lakh/yr SREDA net-metering savings).',
  },
];

export const PhotoGallery: React.FC<PhotoGalleryProps> = ({ onOpenIn3D }) => {
  const [filter, setFilter] = useState<Category>('all');
  const [lightbox, setLightbox] = useState<VisualItem | null>(null);

  const visible = filter === 'all' ? V8_VISUAL_ARCHIVE : V8_VISUAL_ARCHIVE.filter((p) => p.category === filter);

  return (
    <div className="space-y-6">
      {/* Gallery Header */}
      <div className="rounded-2xl border border-amber-500/30 bg-gradient-to-br from-[#111927] to-[#0c121c] p-5 shadow-xl">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-orange-500 px-2 py-0.5 font-mono text-[10px] font-extrabold text-slate-950">
                v8.0 · 8 PLAN-LOCKED ARCHITECTURAL &amp; INTERIOR PLATES
              </span>
              <span className="flex items-center gap-1 font-mono text-xs text-emerald-400">
                <ShieldCheck className="h-3.5 w-3.5" /> 100% Matched to Live 3D &amp; Bigger-Room Plans
              </span>
            </div>
            <h2 className="mt-2 text-xl font-extrabold text-white">
              Visual Architectural Archive · The Monsoon Wave Residence (v8.0)
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
              Every plate below is captured directly from the live <strong className="text-white">v8.0 3D model</strong> with warm golden-hour lighting — showcasing the <strong className="text-amber-300">21&apos;-0&quot; double-height open-ceiling TV lounge</strong>, <strong className="text-rose-300">sculptural folded-steel Ribbon/Harp staircases</strong>, <strong className="text-cyan-300">30&apos;-0&quot; long vertical stair window</strong>, <strong className="text-emerald-300">organic sweeping curved concrete balconies</strong>, and the <strong className="text-amber-200">shadow-free 20° True-South Solar-Wing</strong>. Click any frame for fullscreen zoom or jump straight into Live 3D.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['all', 'All 8 Plates'],
                ['exterior', 'Curved Wave & 30\' Win (3)'],
                ['interior', '21\' Lounge & Ribbon Stairs (3)'],
                ['solar', '20°S Solar & Main Road (2)'],
              ] as [Category, string][]
            ).map(([k, lbl]) => (
              <button
                key={k}
                onClick={() => setFilter(k)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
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
      <div className="grid gap-5 md:grid-cols-2">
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
              <div className="absolute left-3 top-3 flex flex-wrap items-center gap-2">
                <span className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-extrabold shadow ${shot.category === 'interior' ? 'bg-emerald-500 text-slate-950' : shot.category === 'solar' ? 'bg-amber-500 text-slate-950' : 'border border-amber-400/50 bg-slate-950/85 text-amber-300'}`}>
                  {shot.num} · {shot.kindBadge}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setLightbox(shot)}
                className="absolute right-3 top-3 rounded-lg bg-slate-950/80 p-2 text-slate-200 backdrop-blur-md hover:bg-amber-500 hover:text-slate-950 transition"
                title="Expand Fullscreen"
              >
                <Expand className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-1 flex-col justify-between p-4">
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

              <div className="mt-4 flex items-center justify-between border-t border-slate-800/80 pt-3">
                <span className="flex items-center gap-1.5 font-mono text-[10px] text-slate-500">
                  <Camera className="h-3 w-3" /> {shot.lensMeta}
                </span>
                <button
                  onClick={() => onOpenIn3D(shot.camPreset)}
                  className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-[11px] font-bold text-amber-300 hover:border-amber-400 hover:bg-amber-500/15 transition"
                >
                  <Box className="h-3.5 w-3.5" /> Open Angle in Live 3D
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Material & Finish Specification Palette */}
      <section className="rounded-2xl border border-slate-800 bg-[#0d131d] p-5 shadow-xl">
        <div className="flex items-center gap-2 text-base font-bold text-white">
          <Layers className="h-4 w-4 text-amber-400" />
          Achievable Bangladeshi Material &amp; Finish Specification Board (Faridpur-Rated · v8.0)
        </div>
        <p className="mt-1 text-xs text-slate-400">
          Every finish engineered for 85% monsoon RH, BNBC Zone 2 seismic safety, and optimal solar/thermal performance.
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {MATERIAL_SPEC_PALETTE.map((m) => (
            <div key={m.name} className="rounded-xl border border-slate-800 bg-slate-950/80 p-3.5 flex gap-3">
              <div
                className="h-14 w-14 shrink-0 rounded-xl border border-white/15 shadow-inner"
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-4 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[94vh] w-full max-w-6xl overflow-hidden rounded-2xl border border-slate-700 bg-[#0d131d] shadow-2xl flex flex-col"
          >
            <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-amber-400" />
                <span className="font-mono text-xs font-bold text-amber-400">PLATE {lightbox.num}</span>
                <span className="text-sm font-bold text-white">{lightbox.title}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    const cam = lightbox.camPreset;
                    setLightbox(null);
                    onOpenIn3D(cam);
                  }}
                  className="flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-400"
                >
                  <Box className="h-3.5 w-3.5" /> Orbit in Live 3D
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
              <img src={lightbox.img} alt={lightbox.title} className="mx-auto max-h-[76vh] w-auto rounded-lg object-contain" />
            </div>
            <div className="border-t border-slate-800 px-4 py-3 text-xs text-slate-300 flex flex-wrap items-center justify-between gap-2">
              <span>{lightbox.subtitle}</span>
              <span className="font-mono text-[11px] text-amber-300">{lightbox.lensMeta}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
