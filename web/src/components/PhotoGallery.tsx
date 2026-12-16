import React, { useState } from 'react';
import { Box, Camera, CheckCircle2, Layers, Sparkles, X, ZoomIn } from 'lucide-react';
import { CameraPreset } from '../types/studio';

interface PhotoGalleryProps {
  onOpenIn3D: (preset: CameraPreset) => void;
}

type GalleryFilter = 'all' | 'photoreal' | '3d';

interface VisualPlate {
  id: string;
  num: string;
  kind: 'photoreal' | '3d';
  title: string;
  tag: string;
  src: string;
  camPreset: CameraPreset;
  caption: string;
  facts: string[];
}

const PLATES: VisualPlate[] = [
  // --- 6 HYPER-REALISTIC ARCHITECTURAL PHOTOGRAPHS (v11.0 RE-ARCHITECTED DESIGN!) ---
  {
    id: 'ph-01',
    num: 'P1',
    kind: 'photoreal',
    title: 'Golden-Hour Street Hero · Sweeping Brick Wave & Curved Front Bowls',
    tag: 'PHOTOREAL EXTERIOR · FRONT HERO',
    src: './photos/v11_photo_01_front_hero.jpg',
    camPreset: 'hero',
    caption:
      'Street-level 35mm architectural photograph from the 8\'-0" North lane: sweeping terracotta brick wave seated flush onto the 11\'-0" curved concrete carport arch, deep smooth crescent front balconies on 1F & 2F (East) and opposite West sunset terrace on 3F, open flush granite stepping-stone walkway (zero blocking wooden slats!), and the 20° True-South Solar-Wing.',
    facts: ['Raised 11\'–12\' Ceilings', 'Open RHD 2-Car Carport', 'Smooth Curved Front Bowls', '20° True-South Solar'],
  },
  {
    id: 'ph-02',
    num: 'P2',
    kind: 'photoreal',
    title: 'NEW! West Main-Road Landmark Facade (Passerby Perspective)',
    tag: 'PHOTOREAL EXTERIOR · WEST MAIN ROAD',
    src: './photos/v11_photo_02_west_mainroad.jpg',
    camPreset: 'west',
    caption:
      'Designed specifically to amaze passersby on the 16\'-wide connecting Main Road (~54 ft West): cantilevered curved board-formed concrete sunset balconies with glowing Burma-teak soffits, rhythmic arched perforated terracotta brick jali sun-screens (-61.1% West afternoon heat!), zero exposed pipes or oversized stair glass, and the turquoise glass-edge rooftop pool peeking above.',
    facts: ['3 Stacked West Curved Balconies', 'Terracotta Jali Sun Arches', '-61.1% Afternoon Heat Cut', 'Zero Exposed Pipes'],
  },
  {
    id: 'ph-03',
    num: 'P3',
    kind: 'photoreal',
    title: 'Soaring 23\'-6" Double-Height Open-Ceiling Living Heart & Kitchen',
    tag: 'PHOTOREAL INTERIOR · 23.5\' LOUNGE',
    src: './photos/v11_photo_03_double_height_lounge.jpg',
    camPreset: 'lounge',
    caption:
      'Practical 102 sf (9\'-8" × 10\'-6") × 23\'-6" double-height living atrium spanning the 12\'-0" First Floor and 11\'-6" Second Floor: fluted Burma-teak 75" TV wall, plush bouclé L-sectional sofa, multi-globe brass chandelier under the slatted teak double-height ceiling, 2F frameless glass mezzanine sky-bridge overlook, and 11\' quartz waterfall show kitchen + 8-seat dining seamlessly flowing behind.',
    facts: ['102 sf × 23\'-6" Tall Atrium', '2F Glass Sky-Bridge Overlook', '12\'-0" 1F Grand Ceiling', '11\' Waterfall Kitchen Island'],
  },
  {
    id: 'ph-04',
    num: 'P4',
    kind: 'photoreal',
    title: 'Unobstructed RHD 2-Car Carport Arrival & Open Promenade (0 Slats!)',
    tag: 'PHOTOREAL ARRIVAL · RHD ERGONOMICS',
    src: './photos/v11_photo_04_carport_entry_mep.jpg',
    camPreset: 'street',
    caption:
      'Standing inside the 18\'-4" 4-leaf zero-trespass bi-fold gate: 11\'-0"-high curved concrete vault with warm slatted teak ceiling and recessed LEDs. Corolla Cross (28.0" West RHD driver clearance) + Family Sedan (32.0" center gap & 64.0" completely unobstructed East swing over the flush granite promenade — ZERO blocking wooden slats!), plus discreet cast-iron Septic & UGR access hatches.',
    facts: ['28" West / 32" Center / 64" East', 'Zero Wooden Slat Obstruction', '6,880L Septic + 10,160L UGR', 'Direct Foyer Portal'],
  },
  {
    id: 'ph-05',
    num: 'P5',
    kind: 'photoreal',
    title: 'Sky Penthouse Master Suite, 3-Zone Spa Bath & Curved West Terrace',
    tag: 'PHOTOREAL INTERIOR · MASTER & SPA',
    src: './photos/v11_photo_05_master_suite_west_balcony.jpg',
    camPreset: 'dollhouse',
    caption:
      'High-ceiling (11\'-6" / 11\'-0") luxury Master Suite with recessed warm teak ceiling cove, king bed, crisp view into the accurate 3-zone luxury spa bath (frameless glass walk-in rain shower + floating stone vanity + WC), and wide multi-track sliding glass doors opening onto the sculpted curved West sunset terrace screened with terracotta brick jali.',
    facts: ['149–203 sf Pure Bedrooms', 'Accurate 3-Zone Spa Baths', 'Curved West Sunset Terrace', 'Terracotta Jali Lattice Light'],
  },
  {
    id: 'ph-06',
    num: 'P6',
    kind: 'photoreal',
    title: 'Rooftop Glass-Edge Infinity Pool, Sky Lounge & 20°S Solar-Wing',
    tag: 'PHOTOREAL ROOFTOP · SKY RESORT',
    src: './photos/v11_photo_06_rooftop_pool_solar.jpg',
    camPreset: 'roof',
    caption:
      'Golden-hour view of the 3F Sky-Resort Deck: crystal-clear 14\'-6" × 8\'-0" glass-edge infinity pool carried on the stiff 6-column South bay (L/672), composite Burma-teak sun-lounger deck, curved concrete planter rim, covered Sky Pool Lounge & wet bar, and the 20° True-South bifacial Solar-Wing (9,826 kWh/yr) concealing the 4,500L OHT beneath its high prow.',
    facts: ['6-Col Pool Bay (L/672)', '9,826 kWh/yr 20°S Solar', 'Concealed 4,500L OHT', 'Sky Lounge & Pool Shower'],
  },

  // --- 8 EXACT 1:1 3D GEOMETRY VERIFICATION PLATES (LOCKED TO CAD COORDINATES!) ---
  {
    id: '3d-01',
    num: '3D-1',
    kind: '3d',
    title: '3D Geometry Proof · 3/4 P1 Curved Arch, S-Wave & Concrete Frame',
    tag: 'EXACT 3D MODEL · P1 HERO MATCH',
    src: './photos/v12_01_hero_wave.png',
    camPreset: 'hero',
    caption: '1:1 WebGL model matched directly to approved P1 Hero: warm board-formed concrete structural frame, twin-legged curved carport portal arch, continuous S-curve red terracotta brick jali ribbon, arched East concrete portals, projecting 3F West crescent & sleek floating teak roof.',
    facts: ['1:1 P1 Hero Parity', 'Twin-Leg Concrete Arch', 'Continuous S-Wave Brick', 'Floating Teak Canopy'],
  },
  {
    id: '3d-02',
    num: '3D-2',
    kind: '3d',
    title: '3D Geometry Proof · Front Elevation Matching P1 & Sheet A-05',
    tag: 'EXACT 3D MODEL · P1 FRONT ELEV',
    src: './photos/v12_02_front_wave_gate.png',
    camPreset: 'street',
    caption: 'Direct North street elevation proving 100% alignment between P1 photoreal render, White CAD Sheet A-05 Front Elevation, and Live 3D: horizontal carport-top brick parapet, sweeping S-curve ribbon, arched 1F & 2F East balconies, nested 2F West cove & projecting 3F West crescent.',
    facts: ['Matches P1 & CAD A-05', 'Zero Overhead Gate Bar', '3-Zone RHD Clearances', 'Flush East Promenade'],
  },
  {
    id: '3d-03',
    num: '3D-3',
    kind: '3d',
    title: '3D Cutaway Proof · 102 sf × 23\'-6" Open-Ceiling Lounge & Glass Bridge',
    tag: 'EXACT 3D CUTAWAY · 23.5\' ATRIUM',
    src: './photos/v12_03_gf_foyer_living.png',
    camPreset: 'lounge',
    caption: 'Sectional 3D cutaway revealing the genuine 9\'-8" × 10\'-6" (102 sf) × 23\'-6" double-height living atrium with 5-globe chandelier above the 1F TV sofa lounge, 2F frameless glass sky-bridge, GF foyer & dedicated laundry below.',
    facts: ['102 sf True Atrium', '23\'-6" Soaring Volume', '2F Sky-Bridge Rail', 'GF Laundry Below'],
  },
  {
    id: '3d-04',
    num: '3D-4',
    kind: '3d',
    title: '3D Cutaway Proof · Aligned East Ribbon Stairs & Proportioned Windows',
    tag: 'EXACT 3D CUTAWAY · EAST CORE',
    src: './photos/v12_04_ribbon_stairs.png',
    camPreset: 'stairs',
    caption: 'Interior cutaway verifying the vertically aligned 4\'-0" East Ribbon/Harp staircase (19–21 ergonomic risers @ 6.86"–6.95"), modest proportioned 4\'-6" × 7\'-6" East landing windows with concrete rain-hoods, and stacked 3-zone bathrooms.',
    facts: ['Aligned East Ribbon Stairs', 'Modest 4.5\'×7.5\' Windows', 'Stacked 3-Zone Baths', 'Zero Stair Teleportation'],
  },
  {
    id: '3d-05',
    num: '3D-5',
    kind: '3d',
    title: '3D Dollhouse Slice · 2F 23\'-6" Atrium, 3 Spacious Suites & West Balconies',
    tag: 'EXACT 3D SLICE · 2F LAYOUT',
    src: './photos/v12_05_dollhouse_2f.png',
    camPreset: 'dollhouse',
    caption: 'Top-down 2F dollhouse slice proving exact room parity with the White CAD 2D plan: wide-open 102 sf NE atrium looking straight into 1F lounge, Bed 3 Master, accurate 3-zone Bath 3, Bed 4, Bed 5, stacked Bath 4 & 5, and curved West balconies.',
    facts: ['102 sf Open Void', 'Beds 3, 4 & 5 (149–158 sf)', '3 Accurate 3-Zone Baths', 'Curved West Balconies'],
  },
  {
    id: '3d-06',
    num: '3D-6',
    kind: '3d',
    title: '3D Geometry Proof · NEW Sculptural West Main-Road Facade',
    tag: 'EXACT 3D MODEL · WEST ROAD VIEW',
    src: './photos/v12_06_west_stair_window.png',
    camPreset: 'west',
    caption: 'Direct West Main-Road elevation in warm board-formed concrete verifying the 3 stacked curved cantilevered West sunset balconies, rhythmic perforated terracotta jali sun-screens, and glowing rooftop acrylic pool rim.',
    facts: ['3 Curved West Balconies', 'Rhythmic Terracotta Jali', 'West-Facing Pool Rim', 'Main-Road Showpiece'],
  },
  {
    id: '3d-07',
    num: '3D-7',
    kind: '3d',
    title: '3D Geometry Proof · Sleek Floating Roof, 20°S Solar & 6-Col Glass Pool',
    tag: 'EXACT 3D MODEL · ROOFTOP',
    src: './photos/v12_07_optimal_solar_pool.png',
    camPreset: 'roof',
    caption: 'Elevated roof view confirming 11×580W bifacial panels tilted 20° True South atop the floating dark-fascia teak canopy (9,826 kWh/yr, 0% OHT shade), concealed rear 4,500L OHT, and glass-edge infinity pool.',
    facts: ['20° True-South Tilt', '14.5\'×8\' Acrylic Pool', 'Concealed Rear OHT', 'L/672 Stiffness'],
  },
  {
    id: '3d-08',
    num: '3D-8',
    kind: '3d',
    title: '3D Context Proof · 16\' Connecting Main Road → 8\' Lane Turn-In',
    tag: 'EXACT 3D MODEL · SITE AERIAL',
    src: './photos/v12_08_mainroad_aerial.png',
    camPreset: 'mainroad',
    caption: 'Aerial neighborhood model proving the real sightline from the 16\'-wide Faridpur Connecting Main Road across open neighboring land to your sculptural West facade and 8\'-0" East access lane.',
    facts: ['16\' Main Road Sightline', '54 ft Open West Buffer', '8\' East Access Lane', '3.01 Dec Trapezoid'],
  },
];

export const PhotoGallery: React.FC<PhotoGalleryProps> = ({ onOpenIn3D }) => {
  const [filter, setFilter] = useState<GalleryFilter>('all');
  const [lightbox, setLightbox] = useState<VisualPlate | null>(null);

  const visible = filter === 'all' ? PLATES : PLATES.filter((p) => p.kind === filter);
  const photoCount = PLATES.filter((p) => p.kind === 'photoreal').length;
  const modelCount = PLATES.filter((p) => p.kind === '3d').length;

  return (
    <div className="space-y-5">
      {/* Executive Header + Dual-Mode Filter Pills */}
      <div className="rounded-2xl border border-amber-500/30 bg-gradient-to-br from-amber-950/20 via-[#0d131d] to-[#0d131d] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400">
              <Sparkles className="h-4 w-4" />
              Dual Visual Gallery · Hyper-Realistic Photography + Exact 3D Geometry Plates (v11.0)
            </div>
            <h2 className="mt-1 text-lg sm:text-xl font-extrabold text-white">
              {photoCount} Photorealistic Architectural Views + {modelCount} CAD-Locked 3D Verification Plates
            </h2>
            <p className="mt-1 max-w-3xl text-xs leading-relaxed text-slate-300">
              Compare lifelike editorial photography (warm golden-hour light, concrete texture, terracotta jali shadows &amp; lush Faridpur greenery) side-by-side with exact 1:1 WebGL geometry proofs — click any plate to inspect full screen or jump directly to that live 3D camera angle.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-950/90 p-1">
            {(
              [
                ['all', `All Plates (${PLATES.length})`, Layers],
                ['photoreal', `Photoreal (${photoCount})`, Camera],
                ['3d', `3D Geometry (${modelCount})`, Box],
              ] as [GalleryFilter, string, React.FC<{ className?: string }>][]
            ).map(([k, lbl, Icon]) => (
              <button
                key={k}
                onClick={() => setFilter(k)}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  filter === k
                    ? k === 'photoreal'
                      ? 'bg-amber-500 text-slate-950 shadow'
                      : k === '3d'
                        ? 'bg-cyan-500 text-slate-950 shadow'
                        : 'bg-white text-slate-950 shadow'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {lbl}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Dynamic Fluid Grid: 1 col mobile -> 2 col tablet/laptop -> 3 col ultrawide! */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3">
        {visible.map((plate) => {
          const isPhoto = plate.kind === 'photoreal';
          return (
            <article
              key={plate.id}
              className={`group flex flex-col overflow-hidden rounded-2xl border bg-[#0d131d] shadow-xl transition ${
                isPhoto ? 'border-amber-500/35 hover:border-amber-400/75' : 'border-slate-800 hover:border-cyan-500/60'
              }`}
            >
              <div
                onClick={() => setLightbox(plate)}
                className="relative aspect-[16/10] cursor-pointer overflow-hidden bg-slate-950"
              >
                <img
                  src={plate.src}
                  alt={plate.title}
                  loading="lazy"
                  className="h-full w-full object-cover object-center transition duration-500 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-x-0 top-0 flex items-center justify-between p-3">
                  <span
                    className={`rounded-lg px-2.5 py-1 font-mono text-[10px] font-extrabold backdrop-blur-md ${
                      isPhoto
                        ? 'bg-amber-500 text-slate-950 shadow-md'
                        : 'border border-cyan-400/50 bg-slate-950/85 text-cyan-300'
                    }`}
                  >
                    {plate.num} · {plate.tag}
                  </span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-950/80 text-white opacity-90 transition group-hover:bg-amber-500 group-hover:text-slate-950">
                    <ZoomIn className="h-4 w-4" />
                  </span>
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <h3 className="text-sm font-bold text-white">{plate.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{plate.caption}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {plate.facts.map((f) => (
                      <span
                        key={f}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-800 bg-slate-900/90 px-2 py-0.5 font-mono text-[10px] text-slate-200"
                      >
                        <CheckCircle2 className={`h-3 w-3 ${isPhoto ? 'text-amber-400' : 'text-emerald-400'}`} />
                        {f}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-800/80 pt-3">
                  <button
                    onClick={() => setLightbox(plate)}
                    className="text-xs font-semibold text-slate-300 hover:text-amber-300 transition"
                  >
                    Inspect Full Resolution
                  </button>
                  <button
                    onClick={() => onOpenIn3D(plate.camPreset)}
                    className="flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-2.5 py-1.5 text-xs font-bold text-amber-300 hover:bg-amber-500 hover:text-slate-950 transition"
                  >
                    <Box className="h-3.5 w-3.5" />
                    Inspect in Live 3D
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Fullscreen Lightbox Modal */}
      {lightbox && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/92 p-3 sm:p-6 backdrop-blur-md"
          onClick={() => setLightbox(null)}
        >
          <div
            className="relative flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-slate-700 bg-[#0d131d] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
              <div>
                <div className="font-mono text-[10px] font-bold uppercase text-amber-400">
                  {lightbox.num} · {lightbox.tag}
                </div>
                <div className="text-sm font-bold text-white">{lightbox.title}</div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    const preset = lightbox.camPreset;
                    setLightbox(null);
                    onOpenIn3D(preset);
                  }}
                  className="flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-400"
                >
                  <Box className="h-3.5 w-3.5" /> Open in 3D
                </button>
                <button
                  onClick={() => setLightbox(null)}
                  className="rounded-lg bg-slate-800 p-1.5 text-slate-300 hover:bg-slate-700 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="overflow-auto bg-slate-950 p-2">
              <img src={lightbox.src} alt={lightbox.title} className="mx-auto max-h-[68vh] w-auto rounded-lg object-contain" />
            </div>
            <div className="border-t border-slate-800 bg-[#0d131d] px-4 py-3 text-xs text-slate-300">
              {lightbox.caption}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
