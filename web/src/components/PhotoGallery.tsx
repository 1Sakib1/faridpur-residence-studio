import React, { useState } from 'react';
import {
  Box,
  Camera,
  CheckCircle2,
  Expand,
  Layers,
  Sparkles,
  X,
} from 'lucide-react';
import { CameraPreset } from '../types/studio';

interface PhotoGalleryProps {
  onOpenIn3D: (preset: CameraPreset) => void;
}

type Category = 'all' | 'exterior' | 'interior' | 'rooftop';

interface PhotoItem {
  id: string;
  num: string;
  category: Exclude<Category, 'all'>;
  title: string;
  subtitle: string;
  img: string;
  camPreset: CameraPreset;
  lensMeta: string;
  highlights: string[];
}

const PHOTOREALISTIC_VIEWS: PhotoItem[] = [
  {
    id: 'hero',
    num: '01',
    category: 'exterior',
    title: 'Hero 3/4 Street View · Golden-Hour Arrival',
    subtitle: '74% solid sand-cream lime plaster & handcrafted red brick, carved double-height teak veranda, inward-folded 4-leaf bi-fold gate & integrated roof OHT tower',
    img: './photos/v5_01_hero_street.jpg',
    camPreset: 'hero',
    lensMeta: '24mm Tilt-Shift · Golden Hour · Street Level',
    highlights: [
      'Warm cream lime-plaster & handcrafted red-brick walls replace glass-box excess — timeless, private & achievable in Faridpur',
      '4-leaf sequential charcoal & teak bi-fold gate folds cleanly inside boundary piers (0" encroachment into neighbor land)',
      'Integrated louvered Overhead Water Tank tower & 23.5° Solar-Wing sit harmoniously on the roof',
    ],
  },
  {
    id: 'aerial',
    num: '02',
    category: 'exterior',
    title: 'Neighborhood Aerial · Connecting Main Road & 8\'-0" Access Lane',
    subtitle: 'Full Faridpur site context showing the Main Road on the West, treed corner junction, open green West land, 8\' lane & complete rooftop sanctuary',
    img: './photos/v5_02_aerial_main_road.jpg',
    camPreset: 'mainroad',
    lensMeta: 'Elevated 3/4 Drone · West Main Road Context',
    highlights: [
      'Shows exact driving path from the West Main Road past the treed corner onto your 8\'-0" paved lane',
      'Open West neighbor lot shielded cleanly by the double-skin perforated red-brick terracotta jali veil',
      'Complete rooftop hierarchy: Solar-Wing front, louvered OHT tower mid-West, dual skylights center & glass-edge pool rear',
    ],
  },
  {
    id: 'gate',
    num: '03',
    category: 'exterior',
    title: 'Front Gatehouse & 4-Leaf Sequential Bi-Fold Gate Detail',
    subtitle: 'Close-up engineering proof: accordion bi-fold leaves stay 100% inside the plot boundary above the gentle 1:8 flood-plinth stone ramp',
    img: './photos/v5_03_bifold_gate_arrival.jpg',
    camPreset: 'street',
    lensMeta: '35mm Eye-Level · 5.5 ft Arrival Perspective',
    highlights: [
      '2 paired West leaves + 2 paired East leaves fold flat in just 4\'-4" depth — opening a full 17\'-4" wide clear vehicle throat',
      'Dedicated 3\'-6" East keypad pedestrian wicket gate under matte-charcoal rain canopy with warm sconce & short stone steps',
      'Pearl-white Corolla Cross & dark sedan sit comfortably side-by-side (40.3" gap) beneath warm teak linear-LED garage soffit',
    ],
  },
  {
    id: 'east',
    num: '04',
    category: 'exterior',
    title: 'East & South-East Morning Breeze Facade · 8 Private Balconies',
    subtitle: 'Solid brick trough planters with bougainvillea & ferns, slim horizontal dark steel rails, movable Burma teak privacy louvers & deep monsoon overhangs',
    img: './photos/v5_04_east_se_balconies.jpg',
    camPreset: 'east',
    lensMeta: '24mm Architectural Elevation · Morning Sun',
    highlights: [
      'Every single bedroom opens onto a shaded 3\'-6" cantilevered veranda protected against 50.6° driving monsoon rain',
      '2\'-0" solid brick/plaster lower planter walls give genuine family privacy while concealing balcony clutter',
      'Sliding vertical Burma teak louver shutters filter morning glare and shift dynamically across the facade',
    ],
  },
  {
    id: 'kitchen',
    num: '05',
    category: 'interior',
    title: '1F Open-Concept Kitchen, Living Lounge & Dry Zen Light-Court',
    subtitle: '10-ft matte quartz waterfall island, fluted-glass pocket door to heavy-spice scullery, bone-dry white-pebble Zen court (0 water) & operable roof skylight',
    img: './photos/v5_05_open_kitchen_zen.jpg',
    camPreset: 'hero',
    lensMeta: 'Interior Architecture · Natural Skylight Daylight',
    highlights: [
      'True open-concept show kitchen paired with an enclosed West-vented Bangladeshi spice scullery behind fluted glass',
      '100% mosquito-free bone-dry white river-pebble Zen court with 4 terracotta pots (Rhapis Palm, ZZ, Snake Plant, Peace Lily)',
      'Frameless glass pocket sliders around the Zen court slide shut in 5 seconds during April 40°C AC cooling',
    ],
  },
  {
    id: 'master',
    num: '06',
    category: 'interior',
    title: '2F Grand Master Bedroom Suite & Private Louvered Veranda',
    subtitle: 'Cozy solid cream lime-plaster & warm terracotta brick headboard wall, 28W matte-black BLDC fan, concealed cove lighting & shaded veranda',
    img: './photos/v5_06_master_bedroom.jpg',
    camPreset: 'hero',
    lensMeta: 'Interior Architecture · Soft Morning Light',
    highlights: [
      'Private, grounded masonry bedroom (zero glass-fishbowl exposure!) with acoustic warmth and thermal stability',
      'Recessed mosquito-meshed balcony slider opens to warm teak-soffit veranda with movable vertical timber shutters',
      'Right-sized recessed inverter AC grille + ultra-quiet 28W BLDC ceiling fan slash bedroom electricity bills',
    ],
  },
  {
    id: 'rooftop',
    num: '07',
    category: 'rooftop',
    title: 'Rooftop Sky-Sanctuary · Pool, Integrated 4,500L Water Tank Tower & Solar',
    subtitle: 'Glowing glass-edge infinity lap pool, cleanly disguised cream-plastered louvered Overhead Water Tank tower, dual monsoon skylights & Bed 6 pavilion',
    img: './photos/v5_07_rooftop_pool_oht.jpg',
    camPreset: 'roof',
    lensMeta: 'Twilight Resort Photography · Blue Hour',
    highlights: [
      '4,500L Overhead Water Tank enclosed cleanly inside a shaded, louvered architectural penthouse above the stairhead (no ugly plastic tank!)',
      '16\'×8\'×4\' laminated glass-edge lap pool on 6-column Bay D–E (L/807 crack-proof stiffness) bordered by composite teak deck',
      'Dual monsoon-hooded skylight monitors + brick-and-plaster Bed 6 pavilion glowing beneath the 23.5° Bifacial Solar-Wing',
    ],
  },
  {
    id: 'west',
    num: '08',
    category: 'rooftop',
    title: 'West Facade Detail · Perforated Terracotta Brick Jali Sunset Study',
    subtitle: 'Double-skin handcrafted Bangladeshi brick jali standing 18" off the 8" AAC inner wall, casting dramatic golden 4:30 PM shadows across the open West land',
    img: './photos/v5_08_west_brick_jali.jpg',
    camPreset: 'west',
    lensMeta: 'Material & Light Study · 4:30 PM WNW Sun',
    highlights: [
      'Intercepts brutal 295.4° WNW summer sunset before it touches the insulated 8" AAC inner wall (-10.7°C cooler inside!)',
      'Board-formed concrete vertical sun-fins break oblique glare and shield against 105 km/h NW Kalbaishakhi gusts',
      'Ventilated cavity invisibly houses all stacked outdoor AC condenser units above a solid stone-clad ground plinth',
    ],
  },
];

const MATERIAL_SPEC_PALETTE = [
  {
    name: 'Warm Sand-Cream Textured Lime Plaster + 8" AAC Core',
    swatch: 'linear-gradient(135deg, #efe6d6 0%, #d4c8b4 100%)',
    where: '74% primary exterior & interior walls across all 4 levels',
    science: '64% lighter seismic dead weight than 10" solid brick + 2.4× better thermal insulation + bright reflective LRV 78%.',
  },
  {
    name: 'Handcrafted Faridpur / Mirpur Red-Earth Brick & Jali',
    swatch: 'linear-gradient(135deg, #b85336 0%, #7d331d 100%)',
    where: 'Double-height NE portal, West perforated jali veil, balcony planters, Bed 6',
    science: '100% locally sourced, zero paint-peel maintenance in 85% monsoon RH, cuts West interior wall peak by -10.7°C.',
  },
  {
    name: 'Seasoned Burma Teak / Marine WPC Slats & Louvers',
    swatch: 'linear-gradient(135deg, #a66a38 0%, #683c1a 100%)',
    where: '4-leaf bi-fold gate, veranda & garage soffits, movable privacy louvers, pool deck',
    science: 'Moisture & termite resistant in humid delta weather; adds warm resort richness without structural glass glare.',
  },
  {
    name: 'Board-Formed Warm Gray Architectural Concrete',
    swatch: 'linear-gradient(135deg, #b8b2a7 0%, #8f897e 100%)',
    where: 'Horizontal floor bands, monsoon chajja hoods, West sun-fins, OHT tower trim',
    science: 'Clean straight shuttering (+1.5% formwork) easily executed by skilled local masons; ages gracefully in monsoon.',
  },
  {
    name: 'Recessed Matte-Charcoal Aluminum + Low-E Glass + SS Mesh',
    swatch: 'linear-gradient(135deg, #3a5d70 0%, #1d2733 100%)',
    where: '26% deeply recessed residential windows, mosquito-meshed balcony sliders & skylights',
    science: 'SHGC 0.34 & STC 34 acoustic glazing saves ~৳4.2L vs curtain glass while dropping 68 dBA lane noise to ≤31 dBA.',
  },
  {
    name: 'Honed Basalt Pavers & Bone-Dry White River Pebbles',
    swatch: 'linear-gradient(135deg, #747a82 0%, #41464e 100%)',
    where: '+3\'-0" plinth 1:8 driveway ramp, garage floor & Dry Zen Pebble Court',
    science: 'Non-slip monsoon vehicle traction (+78.4mm SUV clearance) & 100% mosquito-free indoor Zen court (zero Dengue risk).',
  },
];

export const PhotoGallery: React.FC<PhotoGalleryProps> = ({ onOpenIn3D }) => {
  const [filter, setFilter] = useState<Category>('all');
  const [lightbox, setLightbox] = useState<PhotoItem | null>(null);

  const visible = filter === 'all' ? PHOTOREALISTIC_VIEWS : PHOTOREALISTIC_VIEWS.filter((p) => p.category === filter);

  return (
    <div className="space-y-6">
      {/* Gallery Header */}
      <div className="rounded-2xl border border-amber-500/30 bg-gradient-to-br from-[#111927] to-[#0c121c] p-5 shadow-xl">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-amber-500 px-2 py-0.5 font-mono text-[10px] font-extrabold text-slate-950">
                8 COHESIVE HYPER-REALISTIC PHOTOGRAPHS · v5.0
              </span>
              <span className="font-mono text-xs text-emerald-400">
                100% Realistic, Buildable &amp; Matched to 3D Studio
              </span>
            </div>
            <h2 className="mt-2 text-xl font-extrabold text-white">
              Photorealistic Architectural Reference Gallery · Terracotta Courtyard Villa
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
              Every exterior, interior, gatehouse, rooftop, and Main Road context view below depicts the exact redesigned <strong className="text-white">v5.0 low-glass masonry villa</strong> (74% insulated cream plaster &amp; handcrafted red brick, 26% deeply recessed windows, 4-leaf inward-folding sequential bi-fold gate, and integrated 4,500L Overhead Water Tank tower). Click any photo for full-screen zoom or jump straight to that exact angle in live 3D.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['all', 'All 8 Views'],
                ['exterior', 'Exteriors & Gate (4)'],
                ['interior', 'Interiors (2)'],
                ['rooftop', 'Rooftop & West Veil (2)'],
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

      {/* 8-Photo Hyper-Realistic Grid */}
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
                className="h-full w-full object-cover object-[center_40%] transition duration-500 group-hover:scale-[1.03]"
              />
              <div className="absolute left-3 top-3 flex items-center gap-2">
                <span className="rounded-md bg-slate-950/85 px-2 py-0.5 font-mono text-xs font-extrabold text-amber-400 backdrop-blur-md">
                  PHOTO {shot.num}
                </span>
                <span className="rounded-md bg-slate-950/75 px-2 py-0.5 font-mono text-[10px] text-slate-200 backdrop-blur-md">
                  {shot.lensMeta}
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
                  <Camera className="h-3 w-3" /> Hyper-Realistic Reference · v5.0
                </span>
                <button
                  onClick={() => onOpenIn3D(shot.camPreset)}
                  className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-[11px] font-bold text-amber-300 hover:border-amber-400 hover:bg-amber-500/15 transition"
                >
                  <Box className="h-3.5 w-3.5" /> Match Angle in Live 3D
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
          Achievable Bangladeshi Material &amp; Finish Specification Board (Faridpur-Rated)
        </div>
        <p className="mt-1 text-xs text-slate-400">
          Every material specified is locally available in Faridpur/Dhaka, durable in 85% monsoon humidity, and cost-disciplined for Phase 1 (~৳50L).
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
                <span className="font-mono text-xs font-bold text-amber-400">PHOTO {lightbox.num}</span>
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
