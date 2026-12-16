import React, { useState } from 'react';
import { Car, Columns3, Compass, Layers, Ruler } from 'lucide-react';
import { ColumnSpec, DesignState, MorphologyMeta, RoomRect } from '../types/studio';

interface Plans2DProps {
  state: DesignState;
  morphology: MorphologyMeta;
}

type PlanView = 'gf' | 'f1' | 'f2' | 'roof' | 'section';

const ROOM_STYLE: Record<RoomRect['kind'], { fill: string; stroke: string; text: string }> = {
  exterior: { fill: '#1e293b', stroke: '#475569', text: '#cbd5e1' },
  parking: { fill: '#162834', stroke: '#38bdf8', text: '#bae6fd' },
  service: { fill: '#27242c', stroke: '#64748b', text: '#cbd5e1' },
  zen: { fill: '#132a24', stroke: '#34d399', text: '#a7f3d0' },
  living: { fill: '#23201b', stroke: '#d97706', text: '#fde68a' },
  kitchen: { fill: '#2b1e16', stroke: '#f59e0b', text: '#fcd34d' },
  bedroom: { fill: '#1a2335', stroke: '#60a5fa', text: '#dbeafe' },
  balcony: { fill: '#122922', stroke: '#10b981', text: '#6ee7b7' },
  skylight: { fill: '#172554', stroke: '#38bdf8', text: '#7dd3fc' },
  pool: { fill: '#083344', stroke: '#22d3ee', text: '#67e8f9' },
};

export const Plans2D: React.FC<Plans2DProps> = ({ state, morphology }) => {
  const [view, setView] = useState<PlanView>(() => {
    try {
      const p = new URLSearchParams(window.location.search).get('floor') as PlanView | null;
      if (p && (['gf', 'f1', 'f2', 'roof', 'section'] as const).includes(p)) return p;
    } catch {
      // ignore
    }
    return 'gf';
  });
  const [showSweptPath, setShowSweptPath] = useState<boolean>(true);
  const [hoveredCol, setHoveredCol] = useState<ColumnSpec | null>(null);

  const env = state.geometry.envelope;
  const veh = state.physics.vehicles;

  // SVG scale: 1 ft = 11 px, with margin for road, compass & dimension strings
  const S = 11.5;
  const ox = 82;
  const oy = 115; // Leaves clean room for the 8'-0" North Access Road at top!
  const px = (xFt: number) => ox + xFt * S;
  const py = (yFt: number) => oy + yFt * S;

  const activeRooms: RoomRect[] =
    view === 'section' ? [] : state.geometry.floors[view];

  return (
    <div className="grid gap-4 lg:grid-cols-12">
      {/* Left Interactive Exact-Scale SVG Canvas */}
      <div className="min-w-0 lg:col-span-8 rounded-2xl border border-slate-800 bg-[#0d131d] p-3 sm:p-4 shadow-xl">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
            {(
              [
                ['gf', 'GF · Foyer & Bed 1'],
                ['f1', '1F · 600 sf Living & Bed 2'],
                ['f2', '2F · Full Beds 3–5'],
                ['roof', '3F · Master 6 & Pool'],
                ['section', 'Section'],
              ] as [PlanView, string][]
            ).map(([k, lbl]) => (
              <button
                key={k}
                onClick={() => setView(k)}
                className={`shrink-0 whitespace-nowrap rounded-lg px-2.5 sm:px-3 py-1.5 text-xs font-semibold transition ${
                  view === k
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-slate-800/90 text-slate-300 hover:bg-slate-700 hover:text-white'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>

          {view === 'gf' && (
            <button
              onClick={() => setShowSweptPath((v) => !v)}
              className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                showSweptPath
                  ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                  : 'border-slate-700 bg-slate-900 text-slate-400'
              }`}
            >
              <Car className="h-3.5 w-3.5" />
              Swept-Path Arcs: {showSweptPath ? 'ON' : 'OFF'}
            </button>
          )}
        </div>

        {view !== 'section' ? (
          <div className="overflow-auto rounded-xl border border-slate-800/80 bg-[#090d14] p-2">
            <svg viewBox="0 0 475 795" className="mx-auto w-full max-w-[560px]">
              <defs>
                <pattern id="grid2d" width={S * 2} height={S * 2} patternUnits="userSpaceOnUse">
                  <path d={`M ${S * 2} 0 L 0 0 0 ${S * 2}`} fill="none" stroke="#1e293b" strokeWidth="0.6" />
                </pattern>
                <marker id="arrCyan" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#22d3ee" />
                </marker>
              </defs>
              <rect width="475" height="795" fill="url(#grid2d)" />

              {/* 8'-0" North Access Lane */}
              <rect x={16} y={py(-8.0)} width={443} height={8.0 * S} fill="#1f2937" stroke="#475569" strokeDasharray="4 4" />
              <text x={px(12.16)} y={py(-4.4)} textAnchor="middle" fill="#e2e8f0" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono">
                8&apos;-0&quot; NORTH ACCESS LANE (ENTRY FROM WEST MAIN ROAD)
              </text>
              <text x={px(12.16)} y={py(-2.1)} textAnchor="middle" fill="#94a3b8" fontSize="8.3" fontFamily="JetBrains Mono">
                24&apos;-4&quot; Frontage · 4-Leaf Bi-Fold Gate (17&apos;-4&quot;, 0&quot; Trespass) + 3&apos;-6&quot; Wicket
              </text>

              {/* Exact Trapezoidal Property Line (24'-4" N x 52'-0" W / 55'-8" E) */}
              <polygon
                points={`${px(0)},${py(0)} ${px(24.333)},${py(0)} ${px(24.333)},${py(55.667)} ${px(0)},${py(52.0)}`}
                fill="#111827"
                stroke="#f59e0b"
                strokeWidth="2.2"
                strokeDasharray="6 3"
              />

              {/* West / East Exposure Callouts */}
              <text
                x={26}
                y={py(26)}
                textAnchor="middle"
                fill="#fb923c"
                fontSize="10"
                fontWeight="700"
                transform={`rotate(-90 26 ${py(26)})`}
                fontFamily="JetBrains Mono"
              >
                WEST 52&apos;-0&quot; · OPEN LAND (295° SUNSET HEAT)
              </text>
              <text
                x={448}
                y={py(28)}
                textAnchor="middle"
                fill="#34d399"
                fontSize="10"
                fontWeight="700"
                transform={`rotate(90 448 ${py(28)})`}
                fontFamily="JetBrains Mono"
              >
                EAST 55&apos;-8&quot; · MORNING SUN &amp; BREEZE CORRIDOR
              </text>

              {/* Room & Balcony Polygons (Directly from Physics Engine SSOT) */}
              {activeRooms.map((r) => {
                const st = ROOM_STYLE[r.kind];
                const isParking = r.kind === 'parking';
                const isNarrowStrip = r.w <= 3.9;
                const isStair = r.id.includes('stair') || r.id === 'rf_oht';
                const isVoid = r.id === 'f2_void';
                const isSpineBox = !isNarrowStrip && r.w < 8.2;
                const labelY = isParking ? py(r.y + 1.0) : py(r.y + r.h / 2) - 4;
                const dimY = isParking ? py(r.y + 1.9) : py(r.y + r.h / 2) + 8;
                const maxChars = isSpineBox ? 16 : 30;
                const cleanTitle = r.label.replace(/\s*\(\d+\s*sf\)$/i, '');
                const shortLabel = cleanTitle.length > maxChars ? cleanTitle.slice(0, maxChars - 1) + '…' : cleanTitle;
                const areaSqft = r.area_sqft ?? Math.round(r.w * r.h);
                return (
                  <g key={r.id}>
                    <rect
                      x={px(r.x)}
                      y={py(r.y)}
                      width={Math.max(4, r.w * S)}
                      height={Math.max(4, r.h * S)}
                      rx={r.kind === 'balcony' ? 22 : 3}
                      fill={st.fill}
                      stroke={st.stroke}
                      strokeWidth="1.5"
                      strokeDasharray={isVoid ? '6 3' : undefined}
                    />
                    {/* 2F Open-To-Below Double-Height Atrium X-Cross Architectural Symbol! */}
                    {isVoid && (
                      <g opacity="0.65">
                        <line x1={px(r.x)} y1={py(r.y)} x2={px(r.x + r.w)} y2={py(r.y + r.h)} stroke="#38bdf8" strokeWidth="1.2" strokeDasharray="5 4" />
                        <line x1={px(r.x + r.w)} y1={py(r.y)} x2={px(r.x)} y2={py(r.y + r.h)} stroke="#38bdf8" strokeWidth="1.2" strokeDasharray="5 4" />
                      </g>
                    )}
                    {/* 1F Open-Ceiling TV Lounge Architectural Furniture Graphic (75" TV + L-Sofa!) */}
                    {r.id === 'f1_living' && (
                      <g opacity="0.82">
                        <rect x={px(r.x + 0.5)} y={py(r.y + 3.0)} width={1.4 * S} height={8.5 * S} rx="2" fill="#d97706" fillOpacity="0.45" stroke="#fbbf24" />
                        <text x={px(r.x + 1.2)} y={py(r.y + 7.2)} textAnchor="middle" fill="#fde68a" fontSize="6.4" fontWeight="700" transform={`rotate(-90 ${px(r.x + 1.2)} ${py(r.y + 7.2)})`}>75&quot; TV WALL</text>
                        <path
                          d={`M ${px(r.x + r.w - 3.6)},${py(r.y + 2.4)} H ${px(r.x + r.w - 0.8)} V ${py(r.y + 12.6)} H ${px(r.x + r.w - 10.2)} V ${py(r.y + 10.0)} H ${px(r.x + r.w - 3.6)} Z`}
                          fill="#f8fafc"
                          fillOpacity="0.14"
                          stroke="#fbbf24"
                          strokeWidth="1.1"
                        />
                      </g>
                    )}
                    {/* Aligned 4'-0" Sculptural Straight Ribbon/Harp Staircase + Glowing 30'-0" LONG WEST WINDOW! */}
                    {isStair && (
                      <g opacity="0.95">
                        <line x1={px(r.x + 0.15)} y1={py(r.y + 0.5)} x2={px(r.x + 0.15)} y2={py(r.y + r.h - 0.5)} stroke="#38bdf8" strokeWidth="4.2" />
                        {Array.from({ length: 16 }).map((_, idx) => {
                          const ty = py(r.y + 0.6 + idx * ((r.h - 1.2) / 16));
                          return (
                            <line key={idx} x1={px(r.x + 0.5)} y1={ty} x2={px(r.x + r.w - 0.25)} y2={ty} stroke="#f87171" strokeWidth="1.35" />
                          );
                        })}
                        <text
                          x={px(r.x + r.w * 0.54)}
                          y={py(r.y + r.h * 0.5)}
                          textAnchor="middle"
                          fill="#fecaca"
                          fontSize="6.8"
                          fontWeight="800"
                          fontFamily="JetBrains Mono"
                          transform={`rotate(-90 ${px(r.x + r.w * 0.54)} ${py(r.y + r.h * 0.5)})`}
                        >
                          4&apos; RIBBON STAIR ↑ (30&apos; WIN)
                        </text>
                      </g>
                    )}
                    {/* 1F 10.5' Quartz Waterfall Kitchen Island Symbol */}
                    {r.id === 'f1_kitchen' && (
                      <g opacity="0.85">
                        <rect
                          x={px(r.x + 1.4)}
                          y={py(r.y + 2.0)}
                          width={2.8 * S}
                          height={9.8 * S}
                          rx="3"
                          fill="#f8fafc"
                          fillOpacity="0.16"
                          stroke="#fbbf24"
                          strokeWidth="1.2"
                        />
                        <text
                          x={px(r.x + 2.8)}
                          y={py(r.y + 7.0)}
                          textAnchor="middle"
                          fill="#fde68a"
                          fontSize="6.6"
                          fontWeight="700"
                          transform={`rotate(-90 ${px(r.x + 2.8)} ${py(r.y + 7.0)})`}
                        >
                          10.5&apos; ISLAND
                        </text>
                      </g>
                    )}
                    {isNarrowStrip ? (
                      <text
                        x={px(r.x + r.w / 2)}
                        y={py(r.y + r.h / 2)}
                        textAnchor="middle"
                        fill={st.text}
                        fontSize="7.0"
                        fontWeight="700"
                        transform={`rotate(90 ${px(r.x + r.w / 2)} ${py(r.y + r.h / 2)})`}
                      >
                        {r.label.slice(0, 24)} ({r.w.toFixed(1)}&apos;)
                      </text>
                    ) : !isStair ? (
                      <>
                        <text
                          x={px(r.x + r.w / 2 + (r.id === 'f1_kitchen' ? 2.1 : 0))}
                          y={labelY}
                          textAnchor="middle"
                          fill={st.text}
                          fontSize={isSpineBox ? 6.8 : r.id === 'f1_kitchen' ? 7.6 : 8.5}
                          fontWeight="700"
                        >
                          {r.id === 'f1_kitchen' ? 'Open Dining + Show Kitchen' : shortLabel}
                        </text>
                        <text
                          x={px(r.x + r.w / 2 + (r.id === 'f1_kitchen' ? 2.1 : 0))}
                          y={dimY}
                          textAnchor="middle"
                          fill="#94a3b8"
                          fontSize={isSpineBox ? 6.5 : 7.5}
                          fontFamily="JetBrains Mono"
                        >
                          {isSpineBox
                            ? `${r.w.toFixed(1)}'×${r.h.toFixed(1)}'`
                            : `${r.w.toFixed(1)}' × ${r.h.toFixed(1)}' (${areaSqft} sf)`}
                        </text>
                      </>
                    ) : null}
                  </g>
                );
              })}

              {/* Front 4-Leaf Sequential Bi-Fold Gate on Ground Floor (100% INSIDE plot boundary!) */}
              {view === 'gf' && (
                <g>
                  <line x1={px(1.5)} y1={py(0.4)} x2={px(18.8)} y2={py(0.4)} stroke="#f59e0b" strokeWidth="4.5" />
                  {/* Inward-folded sequential accordion pockets strictly inside West & East piers */}
                  <polyline points={`${px(1.5)},${py(0.4)} ${px(2.4)},${py(4.6)} ${px(3.2)},${py(0.8)}`} fill="none" stroke="#fbbf24" strokeWidth="2" strokeDasharray="3 2" />
                  <polyline points={`${px(18.8)},${py(0.4)} ${px(17.9)},${py(4.6)} ${px(17.1)},${py(0.8)}`} fill="none" stroke="#fbbf24" strokeWidth="2" strokeDasharray="3 2" />
                  <line x1={px(19.8)} y1={py(0.4)} x2={px(23.5)} y2={py(0.4)} stroke="#10b981" strokeWidth="4.5" />
                  <text x={px(10.1)} y={py(1.65)} textAnchor="middle" fill="#fbbf24" fontSize="8.3" fontWeight="700" fontFamily="JetBrains Mono">
                    4-LEAF BI-FOLD GATE (FOLDS 4&apos;-4&quot; INSIDE PLOT)
                  </text>
                  <text x={px(21.7)} y={py(1.65)} textAnchor="middle" fill="#34d399" fontSize="8" fontWeight="700" fontFamily="JetBrains Mono">
                    WICKET
                  </text>
                </g>
              )}

              {/* Exact Vehicle Footprints & Mathematical Ackermann Entry Swept Paths on GF */}
              {view === 'gf' && (
                <g>
                  {/* Corolla Cross */}
                  <rect
                    x={px(veh.parking_layout.corolla_cross.x)}
                    y={py(veh.parking_layout.corolla_cross.y)}
                    width={veh.parking_layout.corolla_cross.w * S}
                    height={veh.parking_layout.corolla_cross.l * S}
                    rx="8"
                    fill="#cbd5e1"
                    fillOpacity="0.22"
                    stroke="#e2e8f0"
                    strokeWidth="2"
                  />
                  <text
                    x={px(veh.parking_layout.corolla_cross.x + veh.parking_layout.corolla_cross.w / 2)}
                    y={py(veh.parking_layout.corolla_cross.y + veh.parking_layout.corolla_cross.l / 2)}
                    textAnchor="middle"
                    fill="#f8fafc"
                    fontSize="9"
                    fontWeight="800"
                  >
                    COROLLA CROSS
                  </text>
                  <text
                    x={px(veh.parking_layout.corolla_cross.x + veh.parking_layout.corolla_cross.w / 2)}
                    y={py(veh.parking_layout.corolla_cross.y + veh.parking_layout.corolla_cross.l / 2) + 11}
                    textAnchor="middle"
                    fill="#cbd5e1"
                    fontSize="8"
                    fontFamily="JetBrains Mono"
                  >
                    14.6&apos; × 6.0&apos;
                  </text>

                  {/* Family Sedan */}
                  <rect
                    x={px(veh.parking_layout.family_sedan.x)}
                    y={py(veh.parking_layout.family_sedan.y)}
                    width={veh.parking_layout.family_sedan.w * S}
                    height={veh.parking_layout.family_sedan.l * S}
                    rx="8"
                    fill="#38bdf8"
                    fillOpacity="0.22"
                    stroke="#7dd3fc"
                    strokeWidth="2"
                  />
                  <text
                    x={px(veh.parking_layout.family_sedan.x + veh.parking_layout.family_sedan.w / 2)}
                    y={py(veh.parking_layout.family_sedan.y + veh.parking_layout.family_sedan.l / 2)}
                    textAnchor="middle"
                    fill="#e0f2fe"
                    fontSize="9"
                    fontWeight="800"
                  >
                    FAMILY SEDAN
                  </text>
                  <text
                    x={px(veh.parking_layout.family_sedan.x + veh.parking_layout.family_sedan.w / 2)}
                    y={py(veh.parking_layout.family_sedan.y + veh.parking_layout.family_sedan.l / 2) + 11}
                    textAnchor="middle"
                    fill="#bae6fd"
                    fontSize="8"
                    fontFamily="JetBrains Mono"
                  >
                    15.2&apos; × 5.8&apos;
                  </text>

                  {/* Door Gap Dimension Badge */}
                  <line
                    x1={px(veh.parking_layout.corolla_cross.x + veh.parking_layout.corolla_cross.w)}
                    y1={py(veh.parking_layout.corolla_cross.y + 7.2)}
                    x2={px(veh.parking_layout.family_sedan.x)}
                    y2={py(veh.parking_layout.corolla_cross.y + 7.2)}
                    stroke={veh.status === 'PASS' ? '#10b981' : '#f59e0b'}
                    strokeWidth="2.5"
                  />
                  <rect
                    x={px((veh.parking_layout.corolla_cross.x + veh.parking_layout.corolla_cross.w + veh.parking_layout.family_sedan.x) / 2) - 22}
                    y={py(veh.parking_layout.corolla_cross.y + 5.5)}
                    width="44"
                    height="16"
                    rx="4"
                    fill={veh.status === 'PASS' ? '#065f46' : '#78350f'}
                  />
                  <text
                    x={px((veh.parking_layout.corolla_cross.x + veh.parking_layout.corolla_cross.w + veh.parking_layout.family_sedan.x) / 2)}
                    y={py(veh.parking_layout.corolla_cross.y + 6.5)}
                    textAnchor="middle"
                    fill="#ffffff"
                    fontSize="8.5"
                    fontWeight="800"
                    fontFamily="JetBrains Mono"
                  >
                    {veh.center_door_gap_in}&quot;
                  </text>

                  {/* Ackermann Entry Swept-Path Curves from 8' North Lane */}
                  {showSweptPath && (
                    <g opacity="0.88">
                      <path
                        d={`M ${px(-3.5)},${py(-4.2)} Q ${px(6.5)},${py(-4.0)} ${px(veh.parking_layout.corolla_cross.x + 3.0)},${py(veh.parking_layout.corolla_cross.y + 2.0)}`}
                        fill="none"
                        stroke="#22d3ee"
                        strokeWidth="2"
                        strokeDasharray="5 3"
                        markerEnd="url(#arrCyan)"
                      />
                      <path
                        d={`M ${px(-3.5)},${py(-3.6)} Q ${px(13.5)},${py(-3.6)} ${px(veh.parking_layout.family_sedan.x + 2.9)},${py(veh.parking_layout.family_sedan.y + 2.0)}`}
                        fill="none"
                        stroke="#fbbf24"
                        strokeWidth="2"
                        strokeDasharray="5 3"
                        markerEnd="url(#arrCyan)"
                      />
                    </g>
                  )}
                </g>
              )}

              {/* Exact Structural Column Grid (Hover to inspect Pu & Utilization!) */}
              {state.geometry.columns.map((c) => {
                const isPool = c.grid === 'D' || c.grid === 'E';
                const isSpine = c.line.includes('Spine');
                const colFill = isPool ? '#f59e0b' : isSpine ? '#10b981' : '#f97316';
                return (
                  <g
                    key={c.id}
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredCol(c)}
                    onMouseLeave={() => setHoveredCol(null)}
                  >
                    <rect
                      x={px(c.x_ft) - 6}
                      y={py(c.y_ft) - 7}
                      width="12"
                      height="14"
                      rx="2"
                      fill={colFill}
                      stroke="#0f172a"
                      strokeWidth="1.5"
                    />
                    <text
                      x={px(c.x_ft)}
                      y={py(c.y_ft) - 10}
                      textAnchor="middle"
                      fill="#f8fafc"
                      fontSize="7.5"
                      fontWeight="700"
                      fontFamily="JetBrains Mono"
                    >
                      {c.id}
                    </text>
                  </g>
                );
              })}

              {/* South Breeze Direction Indicator */}
              <text x={px(12.2)} y={778} textAnchor="middle" fill="#22d3ee" fontSize="10" fontWeight="700" fontFamily="JetBrains Mono">
                ▲ PREVAILING FARIDPUR S / SE MONSOON BREEZE (162° · 3.4 m/s) ▲
              </text>
            </svg>
          </div>
        ) : (
          /* Longitudinal Architectural & Structural Section SVG */
          <div className="overflow-auto rounded-xl border border-slate-800/80 bg-[#090d14] p-4">
            <svg viewBox="0 0 720 430" className="mx-auto w-full">
              {/* Ground datum */}
              <line x1="20" y1="365" x2="700" y2="365" stroke="#64748b" strokeWidth="2" />
              <text x="45" y="382" fill="#94a3b8" fontSize="10" fontFamily="JetBrains Mono">NORTH (8&apos; LANE)</text>
              <text x="610" y="382" fill="#22d3ee" fontSize="10" fontFamily="JetBrains Mono">SOUTH (SE BREEZE ▲)</text>

              {/* Foundation Footings & Tie Beams */}
              {[135, 240, 345, 480, 610].map((fx, i) => (
                <g key={i}>
                  <rect x={fx - 18} y="370" width="36" height="16" fill="#475569" stroke="#94a3b8" />
                  <rect x={fx - 5} y={i >= 3 ? 128 : 66} width="10" height={i >= 3 ? 242 : 304} fill={i >= 3 ? '#f59e0b' : '#f97316'} opacity="0.85" />
                </g>
              ))}

              {/* 4 Floor Slabs (GF, 1F, 2F, Roof) */}
              {[
                { y: 360, lbl: "GF (+3'-0\") · Curved Carport + East Garden Walk + Ribbon Stair + 230 sf Bed 1" },
                { y: 282, lbl: "1F (+13'-6\") · 21'-0\" OPEN-CEILING TV LOUNGE + 11' Island + 230 sf Bed 2" },
                { y: 204, lbl: "2F (+24'-0\") · Open Lounge Atrium Void + Glass Bridge + 212 sf Bed 3 + 230 sf Bed 4" },
                { y: 126, lbl: "3F/ROOF (+34'-6\") · 311 sf Sky Master (Bed 5) + 212 sf Bed 6 + 20°S Solar & Pool" },
              ].map((sl, idx) => (
                <g key={idx}>
                  <rect x="108" y={sl.y} width="528" height="8" rx="3" fill="#e2e8f0" />
                  <text x="115" y={sl.y - 6} fill="#cbd5e1" fontSize="10" fontWeight="600" fontFamily="JetBrains Mono">{sl.lbl}</text>
                </g>
              ))}

              {/* Aligned 7'-0" Mid-West Switchback Stair Core + Skylight Stack */}
              <rect
                x="355"
                y="134"
                width={78}
                height="226"
                fill="#064e3b"
                fillOpacity="0.28"
                stroke="#34d399"
                strokeDasharray="5 3"
              />
              <text x="394" y="255" textAnchor="middle" fill="#6ee7b7" fontSize="8.8" fontWeight="700" fontFamily="JetBrains Mono">
                7&apos;-0&quot; SWITCHBACK STAIR
              </text>

              {/* Integrated 4,500L Overhead Water Tank Penthouse Tower above West Stair Core */}
              <rect x="336" y="48" width="66" height="78" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" />
              <rect x="344" y="58" width="50" height="32" fill="#0284c7" fillOpacity="0.55" stroke="#7dd3fc" strokeWidth="1.5" />
              <text x="369" y="77" textAnchor="middle" fill="#ffffff" fontSize="8.5" fontWeight="800" fontFamily="JetBrains Mono">
                4,500L OHT
              </text>
              <text x="369" y="42" textAnchor="middle" fill="#38bdf8" fontSize="8.5" fontWeight="700" fontFamily="JetBrains Mono">
                OVERHEAD TANK (+44&apos;-6&quot;)
              </text>

              {/* Operable Roof Skylight Monitor */}
              <polygon points="406,126 442,98 476,126" fill="#0284c7" fillOpacity="0.35" stroke="#38bdf8" strokeWidth="2" />
              <text x="444" y="92" textAnchor="middle" fill="#7dd3fc" fontSize="8.5" fontWeight="700" fontFamily="JetBrains Mono">
                MONSOON SKYLIGHT ↑
              </text>

              {/* 6-Col Rooftop Pool Basin at Bay D-E */}
              <rect x="488" y="96" width="122" height="30" fill="#0891b2" fillOpacity="0.65" stroke="#22d3ee" strokeWidth="2" />
              <text x="549" y="114" textAnchor="middle" fill="#ffffff" fontSize="9.5" fontWeight="800" fontFamily="JetBrains Mono">
                POOL ({state.physics.structural.pool_water_tons}T)
              </text>
              <rect x="480" y="126" width="136" height="14" fill="#ef4444" />
              <text x="549" y="152" textAnchor="middle" fill="#fca5a5" fontSize="9" fontWeight="700" fontFamily="JetBrains Mono">
                {state.physics.structural.pool_beam_size_in} TRANSFER GIRDER ({state.physics.structural.pool_deflection_ratio})
              </text>

              {/* Optimal 20° True-South Shadow-Free Solar-Wing (High North Prow, 0% OHT Shade!) */}
              <line x1="110" y1="34" x2="380" y2="92" stroke="#60a5fa" strokeWidth="6" />
              <text x="245" y="26" textAnchor="middle" fill="#93c5fd" fontSize="9.8" fontWeight="700" fontFamily="JetBrains Mono">
                OPTIMAL 20° TRUE-SOUTH MONO-PLANE SOLAR WING ({state.physics.solar.annual_pv_kwh.toLocaleString()} kWh/yr · 0% OHT SHADE)
              </text>

              {/* Front Sliding Gate */}
              <rect x="78" y="314" width="6" height="51" fill="#f59e0b" />
              <text x="72" y="308" textAnchor="middle" fill="#fbbf24" fontSize="9" fontFamily="JetBrains Mono">GATE</text>
            </svg>
          </div>
        )}
      </div>

      {/* Right Column: Live Structural Inspector, Kinematics & Space Schedule */}
      <div className="min-w-0 lg:col-span-4 flex flex-col gap-3">
        {/* Column Hover Inspector */}
        <div className="rounded-2xl border border-slate-800 bg-[#0d131d] p-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300">
            <Columns3 className="h-4 w-4" />
            Structural Column Grid ({state.physics.structural.column_count} Columns)
          </div>
          {hoveredCol ? (
            <div className="mt-3 rounded-xl border border-amber-500/40 bg-amber-950/20 p-3 font-mono text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-white">{hoveredCol.id} · {hoveredCol.line}</span>
                <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
                  {hoveredCol.status}
                </span>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-1.5 text-[11px] text-slate-300">
                <span>Role: <strong className="text-white">{hoveredCol.role}</strong></span>
                <span>Size: <strong className="text-white">{hoveredCol.size_in[0]}&quot;×{hoveredCol.size_in[1]}&quot;</strong></span>
                <span>Factored Pu: <strong className="text-amber-300">{hoveredCol.pu_tons} T ({hoveredCol.pu_kn} kN)</strong></span>
                <span>Utilization: <strong className="text-emerald-300">{Math.round(hoveredCol.util_ratio * 100)}%</strong></span>
              </div>
            </div>
          ) : (
            <p className="mt-2 text-xs text-slate-400">
              Hover over any orange/green/amber column square on the 2D plan to inspect its exact BNBC 2020 factored axial load (<code className="text-slate-200">Pu</code>) and capacity utilization.
            </p>
          )}
          <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-slate-300">
            <span className="inline-flex items-center gap-1"><i className="h-2.5 w-2.5 rounded-sm bg-orange-500" /> Perimeter</span>
            <span className="inline-flex items-center gap-1"><i className="h-2.5 w-2.5 rounded-sm bg-emerald-500" /> Hidden Spine</span>
            <span className="inline-flex items-center gap-1"><i className="h-2.5 w-2.5 rounded-sm bg-amber-500" /> 6-Col Pool Bay</span>
          </div>
        </div>

        {/* Vehicle Kinematics Card */}
        <div className="rounded-2xl border border-slate-800 bg-[#0d131d] p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-300">
              <Car className="h-4 w-4" />
              2-Car Swept-Path Kinematics
            </div>
            <span className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
              veh.status === 'PASS' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'
            }`}>
              {veh.status}
            </span>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 font-mono text-xs">
            <div className="rounded-lg bg-slate-900/90 p-2.5">
              <div className="text-[10px] text-slate-400">Clear Bay Width</div>
              <div className="mt-0.5 font-bold text-white">{veh.clear_garage_width_ft}&apos; (0 mid cols)</div>
            </div>
            <div className="rounded-lg bg-slate-900/90 p-2.5">
              <div className="text-[10px] text-slate-400">Center Door Gap</div>
              <div className={`mt-0.5 font-bold ${veh.status === 'PASS' ? 'text-emerald-400' : 'text-amber-300'}`}>
                {veh.center_door_gap_in}&quot;
              </div>
            </div>
            <div className="rounded-lg bg-slate-900/90 p-2.5">
              <div className="text-[10px] text-slate-400">4-Leaf Bi-Fold Gate</div>
              <div className="mt-0.5 font-bold text-amber-300">17.3&apos; (0&quot; Trespass)</div>
            </div>
            <div className="rounded-lg bg-slate-900/90 p-2.5">
              <div className="text-[10px] text-slate-400">Entry Throat</div>
              <div className="mt-0.5 font-bold text-cyan-300">{veh.entry_throat_ft}&apos; (+{veh.turn_margin_ft}&apos; margin)</div>
            </div>
          </div>
          <p className="mt-2.5 text-xs leading-relaxed text-slate-300">{veh.verdict}</p>
        </div>

        {/* Synchronized Floor Area Schedule */}
        <div className="rounded-2xl border border-slate-800 bg-[#0d131d] p-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-300">
            <Ruler className="h-4 w-4" />
            Synchronized Area Schedule
          </div>
          <div className="mt-3 space-y-1.5 font-mono text-xs">
            {[
              ['Plot Area (3.01 Decimals)', `${state.geometry.areas.plot_sqft} sq ft`],
              ['GF Covered Carport (2 Cars)', `${state.geometry.areas.gf_parking_sqft} sq ft`],
              ['GF Enclosed (246 sf Foyer + Bed 1)', `${state.geometry.areas.gf_enclosed_sqft} sq ft`],
              ['1F Enclosed (600 sf Living/Kitchen + Bed 2)', `${state.geometry.areas.f1_enclosed_sqft} sq ft`],
              ['2F Enclosed (Reclaimed Full Floor: Beds 3–5)', `${state.geometry.areas.f2_enclosed_sqft} sq ft`],
              ['3F / Roof (Bed 6 Master + Sky Lounge)', `${state.geometry.areas.roof_enclosed_sqft} sq ft`],
              ['Extended 5\'-6" Front + Rear Terraces', `+${state.geometry.areas.total_balcony_sqft} sq ft (${morphology.balcony_count} zones)`],
            ].map(([k, v]) => (
              <div key={k} className="flex items-center justify-between border-b border-slate-800/70 py-1">
                <span className="font-sans text-slate-400">{k}</span>
                <span className="font-semibold text-slate-100">{v}</span>
              </div>
            ))}
            <div className="flex items-center justify-between pt-1.5 text-sm font-bold text-amber-300">
              <span className="font-sans">Total Built-Up Area</span>
              <span>{state.geometry.areas.total_builtup_sqft} sq ft (FAR {state.geometry.areas.far_ratio})</span>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800/90 bg-slate-900/50 p-3 text-[11px] text-slate-400 flex items-start gap-2">
          <Compass className="h-4 w-4 shrink-0 text-amber-400 mt-0.5" />
          <span>
            <strong className="text-slate-200">Single Source of Truth:</strong> Both this 2D plan and the 3D WebGL model read the exact same room coordinates generated by <code className="text-amber-300">engine/physics_engine.py</code>.
          </span>
        </div>
      </div>
    </div>
  );
};
