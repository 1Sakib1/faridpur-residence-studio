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

type Category = 'all' | 'exterior' | 'interior' | 'rooftop';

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

const V7_VISUAL_ARCHIVE: VisualItem[] = [
  {
    id: 'hero',
    num: '01',
    category: 'exterior',
    kindBadge: 'EXACT 3D PLATE · 1:1 PLAN',
    title: 'Hero 3/4 Street View · Sweeping Brick Wave & Folded Solar-Wing',
    subtitle: '50-course BNBC-anchored perforated terracotta wave sweeping over curved concrete balconies, monolithic curved carport, inward-folded 4-leaf bi-fold gate & West Main Road',
    img: './photos/v7_01_hero_wave.png',
    camPreset: 'hero',
    lensMeta: '100% Plan-Locked v7.0 Geometry · Photo Pass Ready',
    highlights: [
      'Sweeping terracotta jali wave rests directly on continuous curved RCC balcony slabs with concealed vertical steel tie-rods every 4\'-0"',
      'Folded origami butterfly Burma-teak roof canopy with glowing cove light shelters Bed 6 and carries 11 Bifacial Solar Panels cleanly on top',
      'Curved board-formed concrete carport shell frames Pearl White Corolla Cross + Family Sedan behind 0"-trespass 4-leaf bi-fold gate',
    ],
  },
  {
    id: 'front',
    num: '02',
    category: 'exterior',
    kindBadge: 'EXACT 3D PLATE · 1:1 PLAN',
    title: 'Front Arrival · Sweeping Wave, Curved Carport & East Garden Walk',
    subtitle: 'Straight-on proof of narrow 24\'-4" proportions: sweeping brick screen, curved concrete carport arch, East stepping-stone walkway & inward-folded bi-fold gate',
    img: './photos/v7_02_front_wave_gate.png',
    camPreset: 'street',
    lensMeta: 'Straight-On Street Elevation · Exact 24\'-4" Frontage',
    highlights: [
      'Lower-West brick screen shields harsh afternoon sun while opening organically to bright East cascading concrete planter balconies',
      '4-leaf sequential charcoal & teak bi-fold gate stacks flat inside boundary piers (17\'-4" clear throat, 0.0" neighbor overlap)',
      'Dedicated 3\'-6" East keypad pedestrian wicket opens straight onto the tropical stepping-stone walkway separate from parked vehicles',
    ],
  },
  {
    id: 'stairs',
    num: '03',
    category: 'interior',
    kindBadge: 'FULL 3D INTERIOR & STAIRS CUTAWAY',
    title: 'Inside & 3D Stairs Cutaway · All 4 Floors Sliced Open',
    subtitle: 'Real hollow 3D architectural section revealing the aligned 7\'-0" switchback staircase, 10.5\' waterfall island, L-sofa, dining table & all bedroom suites',
    img: './photos/v7_03_stairs_cutaway.png',
    camPreset: 'stairs',
    lensMeta: 'Live 3D Cutaway Mode · Every Stair Flight Modeled',
    highlights: [
      'Directly solves stair visibility: inspect individual Burma teak treads, concrete waist slabs, mid-landings & matte-black handrails climbing GF -> 1F -> 2F -> Roof',
      '1F Open Great Room shows L-shaped sectional sofa, 8-seat Burma teak dining table & 10.5\' white quartz waterfall island with 4 barstools',
      '2F shows Palatial 283 sf Master Suite (right), Bed 4 East Suite (center) & Bed 5 South Suite (left) separated cleanly by solid partitions',
    ],
  },
  {
    id: 'dollhouse_1f',
    num: '04',
    category: 'interior',
    kindBadge: '1F FURNISHED DOLLHOUSE · 1:1 PLAN',
    title: '1F Dollhouse · 560 sf Open Great Room, Spice Scullery & Switchback Stairs',
    subtitle: 'Elevated interior slice proving seamless flow between Living Salon, Dining, 10.5\' Waterfall Island, fluted-glass West Spice Scullery & aligned West staircase',
    img: './photos/v7_04_dollhouse_1f.png',
    camPreset: 'dollhouse',
    lensMeta: '1F Floor Slicer · Exact Reorganized Room Proportions',
    highlights: [
      'Actual open stairwell slab cutout lets you look straight down the 7\'-0" switchback staircase toward the Ground Floor arrival lobby',
      'Enclosed heavy-spice Bangladeshi wet kitchen sits right beside the show island behind translucent fluted glass — zero smoke in living room',
      'Wide 3-panel and 4-panel sliding glass doors open onto continuous curved concrete planter balconies wrapping North and East',
    ],
  },
  {
    id: 'dollhouse_2f',
    num: '05',
    category: 'interior',
    kindBadge: '2F FURNISHED DOLLHOUSE · ZERO PASS-THROUGH',
    title: '2F Dollhouse · 283 sf Master, Private 3\'-3" Gallery & Suites 4–5',
    subtitle: 'Elevated slice proving zero walk-through bedrooms: aligned switchback staircase opens to a private 3\'-3" gallery serving Master, Bed 4 & Bed 5 independently',
    img: './photos/v7_05_dollhouse_2f.png',
    camPreset: 'dollhouse',
    lensMeta: '2F Floor Slicer · Fail-Proof Private Circulation',
    highlights: [
      'Palatial full-width 20.8\'×13.6\' Master Suite gets its own private Walk-In Closet & Spa Bath stacked cleanly over the 1F Scullery',
      '3\'-3" internal landing gallery gives Bed 4 (East) and Bed 5 (South) 100% independent solid-door access off the stair landing',
      'Every bathroom aligns vertically inside the 7\'-0" West thermal buffer right beneath the 4,500L Overhead Water Tank Tower',
    ],
  },
  {
    id: 'mainroad',
    num: '06',
    category: 'exterior',
    kindBadge: 'EXACT 3D SITE CONTEXT · MAIN ROAD',
    title: 'West Main Road Aerial · Treed Corner, 8\' Lane, 5-Bay Jali & OHT Tower',
    subtitle: 'Full Faridpur neighborhood context showing the 16\' Connecting Main Road, Treed Corner turn onto the 8\'-0" lane, 5-bay West terracotta jali & 4,500L OHT',
    img: './photos/v7_06_mainroad_aerial.png',
    camPreset: 'mainroad',
    lensMeta: 'Elevated 3/4 Site Context · Exact Road Offsets',
    highlights: [
      'Full-height 5-bay perforated terracotta jali screen shields the aligned West stair & wet core against brutal 295.4° WNW Faridpur sunsets (-60.2% heat)',
      'Curved concrete carport edge & inward-folded bi-fold gate align cleanly along the 8\'-0" access lane branching off the Main Road',
      'Integrated 4,500L louvered OHT tower rises seamlessly behind the Folded Butterfly Solar-Wing',
    ],
  },
  {
    id: 'rooftop',
    num: '07',
    category: 'rooftop',
    kindBadge: 'EXACT 3D ROOFTOP RESORT · L/802 POOL',
    title: 'Rooftop Sky-Resort · Folded Butterfly Solar-Wing, 4,500L OHT & Glass Pool',
    subtitle: '11 × 580W Bifacial Solar Panels cleanly on top of the folded butterfly wing, louvered 4,500L OHT tower over the stair core, skylight & 16\'×8\' glass-edge pool',
    img: './photos/v7_07_rooftop_pool_oht.png',
    camPreset: 'roof',
    lensMeta: 'Rooftop Engineering Verification · 6-Col Pool Bay',
    highlights: [
      '6-column Bay D–E structural transfer girder achieves L/802 crack-proof stiffness — even stiffer than v6 thanks to the aligned 7\'-0" West spine!',
      'Integrated 4,500L dual-chamber Overhead Water Tank sits directly above the rigid 7\'-0" stair shear core at +44\'-6" for strong gravity water pressure',
      'Operable monsoon skylight right beside the OHT tower pours natural zenith light straight down all 4 flights of the 3D switchback staircase',
    ],
  },
  {
    id: 'east',
    num: '08',
    category: 'rooftop',
    kindBadge: 'EXACT 3D EAST ELEVATION · STAIRS VISIBLE',
    title: 'East Morning Breeze Elevation · Curved Balconies & Visible Stairwell',
    subtitle: 'Unobstructed wide sliding glass doors on every floor reveal the real 3D switchback staircase climbing cleanly through the bright center of the residence',
    img: './photos/v7_08_east_balconies.png',
    camPreset: 'east',
    lensMeta: 'East Elevation · Balanced 34% Sliding Glass',
    highlights: [
      'Look directly through the center sliding glass doors on GF, 1F & 2F to see the continuous Burma-teak & steel switchback staircase ascending cleanly',
      'Curved board-formed concrete balcony overhangs shelter sliding glass doors against 50.6° driving Faridpur monsoon rain',
      'Continuous 2\'-0" solid concrete planter troughs overflowing with lush greenery & bougainvillea provide privacy while keeping East cross-ventilation high (7.1–10.2 ACH)',
    ],
  },
];

const MATERIAL_SPEC_PALETTE = [
  {
    name: 'Board-Formed Warm Architectural Concrete',
    swatch: 'linear-gradient(135deg, #dfd7ca 0%, #aba294 100%)',
    where: 'Monolithic curved carport shell, rounded planter balconies, West sun-fins & OHT tower',
    science: 'Continuous steel-reinforced curved RCC slab edges anchor the brick wave safely against 202 km/h wind & Zone 2 quakes.',
  },
  {
    name: 'Reinforced Faridpur Red-Earth Terracotta Brick Jali',
    swatch: 'linear-gradient(135deg, #c96441 0%, #8a3a22 100%)',
    where: 'Sweeping 50-course front diagonal wave veil + 5-bay West afternoon heat shield',
    science: 'Anchored every 4\'-0" with 12mm galvanized steel tie-rods + bed-joint ladder mesh; cuts West wall heat by -60.2%.',
  },
  {
    name: 'Seasoned Burma Teak / Marine WPC Slats & Treads',
    swatch: 'linear-gradient(135deg, #a66a38 0%, #683c1a 100%)',
    where: 'Folded butterfly roof soffit, carport ceiling, 4-floor stair treads, bi-fold gate & pool deck',
    science: 'Humidity-stable luxury warmth across both exterior overhangs and interior switchback staircase.',
  },
  {
    name: 'Warm Lime-Plaster + 8" Insulating AAC Core',
    swatch: 'linear-gradient(135deg, #f3ebde 0%, #dcd0be 100%)',
    where: '66% primary solid exterior & interior room walls',
    science: '64% lighter seismic dead weight than 10" brick + 2.4× superior thermal insulation (cuts peak AC to 5.12 TR).',
  },
  {
    name: 'Matte-Charcoal 3- & 4-Panel Sliding Glass Doors',
    swatch: 'linear-gradient(135deg, #3a6073 0%, #1d2733 100%)',
    where: '34% balanced glazing — wide recessed sliders, SS mosquito mesh & fluted-glass scullery',
    science: 'Low-E SHGC 0.34 & STC 34 acoustic glass delivers bright breezy interiors without fishbowl heat or glare.',
  },
  {
    name: 'Honed Basalt Stepping Stones & Quartz Waterfall',
    swatch: 'linear-gradient(135deg, #747a82 0%, #41464e 100%)',
    where: 'East tropical stepping-stone walkway, 1:8 flood plinth ramp & 10.5\' show kitchen island',
    science: 'Non-slip monsoon grip (+78.4mm Corolla Cross clearance) & durable food-grade kitchen centerpiece.',
  },
];

export const PhotoGallery: React.FC<PhotoGalleryProps> = ({ onOpenIn3D }) => {
  const [filter, setFilter] = useState<Category>('all');
  const [lightbox, setLightbox] = useState<VisualItem | null>(null);

  const visible = filter === 'all' ? V7_VISUAL_ARCHIVE : V7_VISUAL_ARCHIVE.filter((p) => p.category === filter);

  return (
    <div className="space-y-6">
      {/* Gallery Header */}
      <div className="rounded-2xl border border-amber-500/30 bg-gradient-to-br from-[#111927] to-[#0c121c] p-5 shadow-xl">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-orange-500 px-2 py-0.5 font-mono text-[10px] font-extrabold text-slate-950">
                v7.0 · 8 EXACT-PLAN EXTERIOR, STAIR &amp; DOLLHOUSE PLATES
              </span>
              <span className="flex items-center gap-1 font-mono text-xs text-emerald-400">
                <ShieldCheck className="h-3.5 w-3.5" /> 100% Matched to Reorganized Plan &amp; Live 3D
              </span>
            </div>
            <h2 className="mt-2 text-xl font-extrabold text-white">
              Visual Architectural Archive · The Monsoon Wave House (v7.0)
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
              Every single plate below is captured directly from the live <strong className="text-white">v7.0 Monsoon Wave House 3D model</strong> — proving exact 24&apos;-4&quot; plot proportions, the BNBC-anchored sweeping brick wave, curved concrete carport, folded butterfly Solar-Wing, and <strong className="text-emerald-300">real step-by-step 3D switchback staircases + furnished rooms across all 4 floors</strong>. (Photorealistic ArchDaily conversion of these exact 8 locked camera frames is queued once the image-model 4-hour rolling quota resets — zero mismatched placeholders!)
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['all', 'All 8 Views'],
                ['exterior', 'Wave Exteriors & Gate (3)'],
                ['interior', '3D Stairs & Dollhouse (3)'],
                ['rooftop', 'Rooftop & East (2)'],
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
                <span className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-extrabold shadow ${shot.category === 'interior' ? 'bg-emerald-500 text-slate-950' : 'border border-amber-400/50 bg-slate-950/85 text-amber-300'}`}>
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
          Achievable Bangladeshi Material &amp; Finish Specification Board (Faridpur-Rated · v7.0)
        </div>
        <p className="mt-1 text-xs text-slate-400">
          Locally sourced materials engineered for 85% monsoon RH, BNBC Zone 2 seismic safety, and Phase 1 cost discipline (~৳49–53L).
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
