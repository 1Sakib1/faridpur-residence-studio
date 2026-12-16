import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookmarkPlus,
  Check,
  CheckCircle2,
  CloudRain,
  Compass,
  Droplets,
  Layers,
  ShieldAlert,
  Sun,
  Thermometer,
  Volume2,
  Wind,
  Zap,
} from 'lucide-react';
import { ResearchAtlasData } from '../types/studio';

interface ResearchAtlasProps {
  atlas: ResearchAtlasData;
  annualPvKwh: number;
  annualSavingsBdt: number;
  pinnedRuleIds: string[];
  onPinRule: (rule: ResearchAtlasData['design_rules'][number]) => void;
  onJumpTo3D: () => void;
}

type RoseFilter = 'all' | 'sunset' | 'monsoon' | 'kalbaishakhi' | 'winter';

function polarToXY(cx: number, cy: number, r: number, azDeg: number): [number, number] {
  const rad = ((azDeg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
}

function sectorPath(cx: number, cy: number, r: number, startAz: number, endAz: number): string {
  const [x1, y1] = polarToXY(cx, cy, r, startAz);
  const [x2, y2] = polarToXY(cx, cy, r, endAz);
  const sweep = ((endAz - startAz + 360) % 360) > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 ${sweep} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} Z`;
}

export const ResearchAtlas: React.FC<ResearchAtlasProps> = ({
  atlas,
  annualPvKwh,
  annualSavingsBdt,
  pinnedRuleIds,
  onPinRule,
  onJumpTo3D,
}) => {
  const [roseFilter, setRoseFilter] = useState<RoseFilter>('all');
  const [activeMonthIdx, setActiveMonthIdx] = useState<number>(3); // April Peak Heat default
  const [domainFilter, setDomainFilter] = useState<string>('All');

  const activeMonth = atlas.monthly_bioclimate[activeMonthIdx];
  const { astronomy, summary_climate, wind_and_storm, geotechnical, hydrology, wall_assemblies, utility_energy, acoustics_daylight, design_rules } = atlas;

  // Polar Sun/Wind Rose geometry (generous side padding so all solstice labels sit cleanly inside)
  const rCx = 270;
  const rCy = 230;
  const rOuter = 148;
  const [junSrX, junSrY] = polarToXY(rCx, rCy, rOuter, astronomy.jun21.sunrise_az);
  const [junSsX, junSsY] = polarToXY(rCx, rCy, rOuter, astronomy.jun21.sunset_az);
  const [eqSrX, eqSrY] = polarToXY(rCx, rCy, rOuter, astronomy.equinox.sunrise_az);
  const [eqSsX, eqSsY] = polarToXY(rCx, rCy, rOuter, astronomy.equinox.sunset_az);
  const [decSrX, decSrY] = polarToXY(rCx, rCy, rOuter, astronomy.dec21.sunrise_az);
  const [decSsX, decSsY] = polarToXY(rCx, rCy, rOuter, astronomy.dec21.sunset_az);

  // Climate Dual-Axis SVG coordinates
  const cW = 640;
  const cH = 278;
  const padL = 44;
  const padR = 46;
  const padT = 22;
  const padB = 46;
  const plotW = cW - padL - padR;
  const plotH = cH - padT - padB;
  const mX = (i: number) => padL + (i + 0.5) * (plotW / 12);
  const tempY = (t: number) => padT + plotH - ((t - 8) / 34) * plotH; // 8C to 42C
  const rainY = (mm: number) => padT + plotH - (mm / 400) * plotH; // 0 to 400mm

  const highPath = atlas.monthly_bioclimate.map((m, i) => `${i === 0 ? 'M' : 'L'} ${mX(i).toFixed(1)} ${tempY(m.t_high_c).toFixed(1)}`).join(' ');
  const lowPath = atlas.monthly_bioclimate.map((m, i) => `${i === 0 ? 'M' : 'L'} ${mX(i).toFixed(1)} ${tempY(m.t_low_c).toFixed(1)}`).join(' ');
  const wbPath = atlas.monthly_bioclimate.map((m, i) => `${i === 0 ? 'M' : 'L'} ${mX(i).toFixed(1)} ${tempY(m.wet_bulb_c).toFixed(1)}`).join(' ');

  const uniqueDomains = ['All', ...Array.from(new Set(design_rules.map((r) => r.domain)))];
  const filteredRules = domainFilter === 'All' ? design_rules : design_rules.filter((r) => r.domain === domainFilter);

  const maxHarvest = Math.max(...atlas.monthly_bioclimate.map((m) => m.rainwater_harvest_l), hydrology.monthly_nonpotable_demand_l);

  return (
    <div className="space-y-6">
      {/* HERO REFERENCE HEADER */}
      <div className="rounded-2xl border border-amber-500/30 bg-gradient-to-br from-[#101826] via-[#0d1420] to-[#141a24] p-5 shadow-2xl">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-amber-500 px-2 py-0.5 font-mono text-[10px] font-extrabold uppercase tracking-wider text-slate-950">
                PERMANENT SITE RESEARCH BIBLE
              </span>
              <span className="font-mono text-xs text-amber-300">
                {astronomy.latitude_deg}°N, {astronomy.longitude_deg}°E · {astronomy.km_north_of_tropic} km N of Tropic of Cancer
              </span>
            </div>
            <h2 className="mt-2 text-xl font-extrabold tracking-tight text-white sm:text-2xl">
              Faridpur Bioclimatic, Geotechnical &amp; Environmental Research Atlas
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300 sm:text-sm">
              Every architectural curve, overhang depth, wall assembly, plinth height, skylight hood, and structural grid in this studio is engineered directly from these verified Faridpur site parameters — never arbitrary aesthetics. Use the interactive charts below as our shared reference to improve every revision.
            </p>
          </div>
          <button
            onClick={onJumpTo3D}
            className="flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-xs font-bold text-slate-950 shadow-lg shadow-amber-500/20 hover:bg-amber-400 transition"
          >
            Inspect in 3D Studio <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {/* 6 Master Site Parameter Pills */}
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6 font-mono">
          {[
            { lbl: 'BNBC Wind / Zone', val: `${wind_and_storm.bnbc_basic_wind_kmh} km/h · Z=0.20`, sub: 'Zone 2 Seismic + Uplift', tone: 'text-rose-300' },
            { lbl: 'Jun 21 Sunset / Zenith', val: `${astronomy.jun21.sunset_az}° · ${astronomy.jun21.noon_alt}°`, sub: 'Slashes open West land', tone: 'text-amber-300' },
            { lbl: 'Peak Heat / Wet-Bulb', val: `${summary_climate.peak_temp_c}°C · ${summary_climate.peak_wet_bulb_c}°C Tw`, sub: `Heat Index ${summary_climate.peak_heat_index_c}°C`, tone: 'text-orange-300' },
            { lbl: 'Annual Monsoon Rain', val: `${summary_climate.annual_rain_mm.toLocaleString()} mm/yr`, sub: `Peak ${summary_climate.peak_rain_month}`, tone: 'text-cyan-300' },
            { lbl: 'Rainwater Potential', val: `${(hydrology.annual_harvest_l / 1000).toFixed(1)}k L/yr`, sub: `${hydrology.months_self_sufficient} mos 100% free water`, tone: 'text-emerald-300' },
            { lbl: 'Flood Plinth / Ramp', val: `+${geotechnical.plinth_height_ft}'-0" · ${geotechnical.ramp_slope}`, sub: `+${geotechnical.ramp_clearance_margin_mm}mm SUV margin`, tone: 'text-sky-300' },
          ].map((k) => (
            <div key={k.lbl} className="rounded-xl border border-slate-800 bg-slate-950/75 p-3">
              <div className="font-sans text-[10px] font-semibold uppercase tracking-wider text-slate-400">{k.lbl}</div>
              <div className={`mt-1 text-xs font-bold ${k.tone}`}>{k.val}</div>
              <div className="mt-0.5 font-sans text-[10px] text-slate-500">{k.sub}</div>
            </div>
          ))}
        </div>

        {/* Quick Section Anchor Bar */}
        <div className="mt-4 flex flex-wrap gap-1.5 border-t border-slate-800/80 pt-3 text-[11px]">
          {[
            ['#sec-rose', '01 Solar & Wind Rose'],
            ['#sec-climate', '02 Climate & Wet-Bulb'],
            ['#sec-storm', '03 Cyclone Wind & Rain Angle'],
            ['#sec-geotech', '04 Soil SPT & Flood Plinth'],
            ['#sec-water', '05 Rainwater & Iron Aquifer'],
            ['#sec-walls', '06 Wall Thermal Lag & Acoustics'],
            ['#sec-energy', '07 SREDA Solar & AC Strategy'],
            ['#sec-rules', '08 12 Science → Design Rules'],
          ].map(([href, label]) => (
            <a
              key={href}
              href={href}
              className="rounded-lg border border-slate-700/80 bg-slate-900/80 px-2.5 py-1 font-semibold text-slate-300 hover:border-amber-400 hover:text-amber-200 transition"
            >
              {label}
            </a>
          ))}
        </div>
      </div>

      {/* =====================================================================
          ROW 1: MODULE 01 (SOLAR & WIND ROSE) + MODULE 02 (12-MONTH CLIMATE)
         ===================================================================== */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* MODULE 01: INTERACTIVE POLAR SOLAR AZIMUTH & DUAL-SEASON WIND / KALBAISHAKHI ROSE */}
        <section id="sec-rose" className="min-w-0 lg:col-span-5 rounded-2xl border border-slate-800 bg-[#0d131d] p-4 sm:p-5 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Compass className="h-4 w-4 text-amber-400" />
                <h3 className="text-sm font-bold text-white">01 · Solar Azimuth &amp; Seasonal Wind / Squall Rose</h3>
              </div>
              <span className="font-mono text-[10px] text-slate-400">23.62°N, 89.84°E</span>
            </div>

            {/* Interactive Rose Layer Filter */}
            <div className="mt-2.5 flex flex-wrap gap-1">
              {(
                [
                  ['all', 'All Vectors'],
                  ['sunset', 'WNW Sunset'],
                  ['monsoon', 'S/SE Breeze'],
                  ['kalbaishakhi', 'NW Squalls'],
                  ['winter', 'Winter Chill'],
                ] as [RoseFilter, string][]
              ).map(([id, lbl]) => (
                <button
                  key={id}
                  onClick={() => setRoseFilter(id)}
                  className={`rounded-md px-2 py-1 text-[10px] font-bold transition ${
                    roseFilter === id
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-slate-800/90 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>

            {/* Precision SVG Stereographic Polar Rose */}
            <div className="mt-3 rounded-xl border border-slate-800/80 bg-[#090d14] p-2">
              <svg viewBox="0 0 540 462" className="mx-auto w-full max-w-[500px]">
                {/* Concentric Altitude Rings (30 deg, 60 deg, Horizon 0 deg) */}
                {[rOuter, rOuter * 0.67, rOuter * 0.34].map((r, i) => (
                  <circle key={i} cx={rCx} cy={rCy} r={r} fill="none" stroke="#1e293b" strokeWidth={i === 0 ? 1.5 : 1} strokeDasharray={i === 0 ? undefined : '4 4'} />
                ))}
                {/* Cardinal Axes */}
                <line x1={rCx} y1={rCy - rOuter - 14} x2={rCx} y2={rCy + rOuter + 14} stroke="#334155" strokeDasharray="3 3" />
                <line x1={rCx - rOuter - 14} y1={rCy} x2={rCx + rOuter + 14} y2={rCy} stroke="#334155" strokeDasharray="3 3" />

                {/* 1. Brutal Afternoon Sunset Glare Sector (244 deg WSW -> 295.4 deg WNW) */}
                {(roseFilter === 'all' || roseFilter === 'sunset') && (
                  <g>
                    <path d={sectorPath(rCx, rCy, rOuter, 244, 295.4)} fill="#ef4444" fillOpacity="0.16" stroke="#f97316" strokeWidth="1.2" strokeDasharray="4 3" />
                    <text x={rCx - 102} y={rCy + 2} textAnchor="middle" fill="#fb923c" fontSize="9" fontWeight="800" fontFamily="JetBrains Mono">
                      BRUTAL SUNSET
                    </text>
                    <text x={rCx - 102} y={rCy + 14} textAnchor="middle" fill="#fdba74" fontSize="8" fontFamily="JetBrains Mono">
                      244°–295° (OPEN WEST)
                    </text>
                  </g>
                )}

                {/* 2. Monsoon & Summer Cool Breeze Sector (150 deg SE -> 215 deg SW) */}
                {(roseFilter === 'all' || roseFilter === 'monsoon') && (
                  <g>
                    <path d={sectorPath(rCx, rCy, rOuter * 0.94, 150, 215)} fill="#06b6d4" fillOpacity="0.18" stroke="#22d3ee" strokeWidth="1.4" />
                    <text x={rCx} y={rCy + 114} textAnchor="middle" fill="#67e8f9" fontSize="9" fontWeight="800" fontFamily="JetBrains Mono">
                      MONSOON BREEZE (Apr–Sep)
                    </text>
                    <text x={rCx} y={rCy + 126} textAnchor="middle" fill="#a5f3fc" fontSize="8" fontFamily="JetBrains Mono">
                      S/SE/SW · 3.4 m/s · 76–85% RH
                    </text>
                  </g>
                )}

                {/* 3. Violent Pre-Monsoon Kalbaishakhi Nor'wester Squall Sector (295 deg -> 335 deg NW) */}
                {(roseFilter === 'all' || roseFilter === 'kalbaishakhi') && (
                  <g>
                    <path d={sectorPath(rCx, rCy, rOuter * 0.88, 296, 336)} fill="#a855f7" fillOpacity="0.22" stroke="#c084fc" strokeWidth="1.5" strokeDasharray="5 2" />
                    <text x={rCx - 66} y={rCy - 98} textAnchor="middle" fill="#e9d5ff" fontSize="8.5" fontWeight="800" fontFamily="JetBrains Mono">
                      KALBAISHAKHI
                    </text>
                    <text x={rCx - 66} y={rCy - 87} textAnchor="middle" fill="#d8b4fe" fontSize="7.8" fontFamily="JetBrains Mono">
                      NW 105 km/h SQUALLS
                    </text>
                  </g>
                )}

                {/* 4. Winter Cold Continental Breeze Sector (336 deg -> 22 deg N) */}
                {(roseFilter === 'all' || roseFilter === 'winter') && (
                  <g>
                    <path d={sectorPath(rCx, rCy, rOuter * 0.82, 336, 22)} fill="#10b981" fillOpacity="0.14" stroke="#34d399" strokeWidth="1.2" strokeDasharray="3 3" />
                    <text x={rCx + 16} y={rCy - 94} textAnchor="middle" fill="#6ee7b7" fontSize="8.5" fontWeight="800" fontFamily="JetBrains Mono">
                      WINTER CHILL
                    </text>
                    <text x={rCx + 16} y={rCy - 83} textAnchor="middle" fill="#a7f3d0" fontSize="7.8" fontFamily="JetBrains Mono">
                      Nov–Feb · 12.5°C Fog
                    </text>
                  </g>
                )}

                {/* Solar Path Arcs: Jun 21 Solstice (Overhead 89.7 deg!), Equinox (66 deg), Dec 21 Winter (42.9 deg) */}
                <path
                  d={`M ${junSrX.toFixed(1)} ${junSrY.toFixed(1)} Q ${rCx} ${rCy - 2} ${junSsX.toFixed(1)} ${junSsY.toFixed(1)}`}
                  fill="none"
                  stroke="#ef4444"
                  strokeWidth="2.8"
                />
                <circle cx={junSrX} cy={junSrY} r="5" fill="#f97316" />
                <circle cx={junSsX} cy={junSsY} r="5.5" fill="#ef4444" stroke="#fff" strokeWidth="1.5" />

                <path
                  d={`M ${eqSrX.toFixed(1)} ${eqSrY.toFixed(1)} Q ${rCx} ${rCy + 46} ${eqSsX.toFixed(1)} ${eqSsY.toFixed(1)}`}
                  fill="none"
                  stroke="#fbbf24"
                  strokeWidth="1.6"
                  strokeDasharray="6 4"
                />

                <path
                  d={`M ${decSrX.toFixed(1)} ${decSrY.toFixed(1)} Q ${rCx} ${rCy + 98} ${decSsX.toFixed(1)} ${decSsY.toFixed(1)}`}
                  fill="none"
                  stroke="#eab308"
                  strokeWidth="2.4"
                />
                <circle cx={decSrX} cy={decSrY} r="4.5" fill="#eab308" />
                <circle cx={decSsX} cy={decSsY} r="4.5" fill="#eab308" />

                {/* Exact Skewed Trapezoidal Plot at Center */}
                <g transform={`translate(${rCx - 16}, ${rCy - 34})`}>
                  <polygon points="0,0 32,0 32,74 0,68" fill="#1e293b" stroke="#f8fafc" strokeWidth="2" />
                  {/* Highlighted West Solar Shield Edge */}
                  <line x1="-2" y1="-1" x2="-2" y2="69" stroke="#f97316" strokeWidth="4" />
                  <text x="16" y="33" textAnchor="middle" fill="#f8fafc" fontSize="8" fontWeight="800" fontFamily="JetBrains Mono">PLOT</text>
                  <text x="16" y="44" textAnchor="middle" fill="#fbbf24" fontSize="7" fontFamily="JetBrains Mono">24&apos;×54&apos;</text>
                </g>

                {/* Crisp Cardinal & Solstice Labels */}
                <text x={rCx} y="24" textAnchor="middle" fill="#f8fafc" fontSize="10.5" fontWeight="800" fontFamily="JetBrains Mono">
                  N (0° · 8&apos;-0&quot; ACCESS ROAD)
                </text>
                <text x={rCx} y="446" textAnchor="middle" fill="#67e8f9" fontSize="10.5" fontWeight="800" fontFamily="JetBrains Mono">
                  S (180° · GARDEN &amp; POOL)
                </text>
                <text x="16" y={rCy + 4} textAnchor="start" fill="#fb923c" fontSize="9.5" fontWeight="800" fontFamily="JetBrains Mono">
                  W (270°)
                </text>
                <text x="524" y={rCy + 4} textAnchor="end" fill="#fde047" fontSize="9.5" fontWeight="800" fontFamily="JetBrains Mono">
                  E (90°)
                </text>

                <text x={junSsX - 6} y={junSsY - 10} textAnchor="end" fill="#fca5a5" fontSize="8.5" fontWeight="800" fontFamily="JetBrains Mono">
                  Jun 21 Set {astronomy.jun21.sunset_az}°
                </text>
                <text x={junSrX + 6} y={junSrY - 10} textAnchor="start" fill="#fdba74" fontSize="8.5" fontWeight="700" fontFamily="JetBrains Mono">
                  Jun 21 Rise {astronomy.jun21.sunrise_az}°
                </text>
                <text x={decSsX - 6} y={decSsY + 14} textAnchor="end" fill="#fde047" fontSize="8.2" fontWeight="700" fontFamily="JetBrains Mono">
                  Dec 21 Set {astronomy.dec21.sunset_az}°
                </text>
                <text x={decSrX + 6} y={decSrY + 14} textAnchor="start" fill="#fde047" fontSize="8.2" fontWeight="700" fontFamily="JetBrains Mono">
                  Dec 21 Rise {astronomy.dec21.sunrise_az}°
                </text>
              </svg>
            </div>
          </div>

          <div className="mt-3 rounded-xl border border-orange-500/30 bg-orange-950/20 p-3 text-[11px] leading-relaxed text-slate-300">
            <strong className="text-orange-300">Critical Site Insight:</strong> Because your West neighbor land is <strong>open</strong>, the {astronomy.jun21.sunset_az}° WNW summer sun AND 105 km/h NW <em>Kalbaishakhi</em> squalls slam directly into your West &amp; NW corner. Wrapping that edge with a ventilated terracotta fin veil + service/stair buffer shields every bedroom year-round.
          </div>
        </section>

        {/* MODULE 02: INTERACTIVE 12-MONTH FARIDPUR CLIMATE, WET-BULB HEAT STRESS & RAINFALL */}
        <section id="sec-climate" className="min-w-0 lg:col-span-7 rounded-2xl border border-slate-800 bg-[#0d131d] p-4 sm:p-5 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Thermometer className="h-4 w-4 text-rose-400" />
                <h3 className="text-sm font-bold text-white">02 · Faridpur 12-Month Climate, Wet-Bulb Stress &amp; Monsoon Rainfall</h3>
              </div>
              <span className="font-mono text-[10px] text-cyan-300">Click or hover any month to inspect</span>
            </div>

            {/* Dual-Axis Upgraded Plate B-01 SVG Chart */}
            <div className="mt-3 overflow-x-auto rounded-xl border border-slate-800/80 bg-[#090d14] p-2">
              <svg viewBox={`0 0 ${cW} ${cH}`} className="w-full min-w-[540px]">
                {/* Horizontal Temperature Gridlines (10, 20, 30, 40 C) */}
                {[10, 20, 30, 40].map((t) => (
                  <g key={t}>
                    <line x1={padL} y1={tempY(t)} x2={cW - padR} y2={tempY(t)} stroke="#1e293b" strokeWidth="1" />
                    <text x={padL - 8} y={tempY(t) + 3.5} textAnchor="end" fill="#94a3b8" fontSize="9.5" fontFamily="JetBrains Mono">
                      {t}°C
                    </text>
                  </g>
                ))}
                {/* Right-axis Rainfall ticks (0..400mm) */}
                {[100, 200, 300, 400].map((mm) => (
                  <text key={mm} x={cW - padR + 7} y={rainY(mm) + 3.5} textAnchor="start" fill="#38bdf8" fontSize="9" fontFamily="JetBrains Mono">
                    {mm}mm
                  </text>
                ))}

                {/* Dangerous Wet-Bulb >= 28C Heat Stress Band */}
                <rect x={padL} y={tempY(32)} width={plotW} height={tempY(28) - tempY(32)} fill="#f59e0b" fillOpacity="0.08" />
                <line x1={padL} y1={tempY(28)} x2={cW - padR} y2={tempY(28)} stroke="#f59e0b" strokeDasharray="3 3" strokeOpacity="0.55" />
                <text x={cW - padR - 4} y={tempY(28) - 4} textAnchor="end" fill="#fbbf24" fontSize="8" fontFamily="JetBrains Mono">
                  28°C Wet-Bulb Stress Line
                </text>

                {/* Monthly Rainfall Bars + Clickable Hit Columns */}
                {atlas.monthly_bioclimate.map((m, i) => {
                  const x = mX(i);
                  const bw = 26;
                  const barTop = rainY(m.rain_mm);
                  const barH = padT + plotH - barTop;
                  const isSel = i === activeMonthIdx;
                  return (
                    <g
                      key={m.month}
                      className="cursor-pointer"
                      onMouseEnter={() => setActiveMonthIdx(i)}
                      onClick={() => setActiveMonthIdx(i)}
                    >
                      {isSel && (
                        <rect x={x - 21} y={padT} width={42} height={plotH} fill="#f59e0b" fillOpacity="0.1" rx="4" />
                      )}
                      <rect
                        x={x - bw / 2}
                        y={barTop}
                        width={bw}
                        height={Math.max(2, barH)}
                        rx="3"
                        fill={isSel ? '#38bdf8' : '#0284c7'}
                        fillOpacity={isSel ? 0.65 : 0.36}
                        stroke="#38bdf8"
                        strokeWidth={isSel ? 1.5 : 0.7}
                      />
                      <text x={x} y={cH - 22} textAnchor="middle" fill={isSel ? '#fbbf24' : '#e2e8f0'} fontSize="10" fontWeight="700" fontFamily="JetBrains Mono">
                        {m.month}
                      </text>
                      <text x={x} y={cH - 9} textAnchor="middle" fill="#64748b" fontSize="8" fontFamily="JetBrains Mono">
                        {m.rh_pct}%
                      </text>
                    </g>
                  );
                })}

                {/* Temp Curves: Daytime High (Coral), Stull Wet-Bulb (Amber), Night Low (Sky) */}
                <path d={highPath} fill="none" stroke="#f97316" strokeWidth="2.6" />
                <path d={wbPath} fill="none" stroke="#facc15" strokeWidth="2" strokeDasharray="5 3" />
                <path d={lowPath} fill="none" stroke="#60a5fa" strokeWidth="2" strokeDasharray="3 3" />

                {atlas.monthly_bioclimate.map((m, i) => (
                  <g key={`pts-${m.month}`} className="pointer-events-none">
                    <circle cx={mX(i)} cy={tempY(m.t_high_c)} r={i === activeMonthIdx ? 5 : 3.2} fill="#f97316" stroke="#090d14" strokeWidth="1.2" />
                    <circle cx={mX(i)} cy={tempY(m.wet_bulb_c)} r={i === activeMonthIdx ? 4.5 : 2.6} fill="#facc15" />
                    <circle cx={mX(i)} cy={tempY(m.t_low_c)} r={i === activeMonthIdx ? 4.2 : 2.5} fill="#60a5fa" />
                    <text x={mX(i)} y={tempY(m.t_high_c) - 7} textAnchor="middle" fill="#fdba74" fontSize="8.5" fontWeight="700" fontFamily="JetBrains Mono">
                      {Math.round(m.t_high_c)}°
                    </text>
                  </g>
                ))}
              </svg>
            </div>

            {/* Legend */}
            <div className="mt-2.5 flex flex-wrap items-center gap-4 text-[11px] text-slate-300">
              <span className="flex items-center gap-1.5"><i className="h-0.5 w-4 bg-orange-500" /> Avg Daytime High (°C)</span>
              <span className="flex items-center gap-1.5"><i className="h-0.5 w-4 border-t-2 border-dashed border-yellow-400" /> Stull Wet-Bulb Temp (Tw)</span>
              <span className="flex items-center gap-1.5"><i className="h-0.5 w-4 border-t-2 border-dashed border-blue-400" /> Overnight Low (°C)</span>
              <span className="flex items-center gap-1.5"><i className="h-3 w-3 rounded-sm bg-sky-500/50 border border-sky-400" /> Rainfall (mm) &amp; Bottom RH%</span>
            </div>

            {/* Interactive Monthly Dossier Card */}
            <div className="mt-3 rounded-xl border border-amber-500/35 bg-slate-950/90 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-amber-500 px-2 py-0.5 font-mono text-xs font-extrabold text-slate-950">
                    {activeMonth.month.toUpperCase()}
                  </span>
                  <span className="text-xs font-bold text-white">{activeMonth.comfort_mode}</span>
                </div>
                <span className="font-mono text-[11px] text-cyan-300">
                  {activeMonth.rain_mm} mm ({activeMonth.rainy_days} rainy days) · {activeMonth.rainwater_harvest_l.toLocaleString()} L roof harvest
                </span>
              </div>
              <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-5 font-mono text-xs">
                <div className="rounded-lg bg-slate-900 p-2">
                  <div className="text-[9px] text-slate-400">High / Low</div>
                  <div className="font-bold text-orange-300">{activeMonth.t_high_c}° / {activeMonth.t_low_c}°C</div>
                </div>
                <div className="rounded-lg bg-slate-900 p-2">
                  <div className="text-[9px] text-slate-400">Wet-Bulb (Tw)</div>
                  <div className={`font-bold ${activeMonth.wet_bulb_c >= 28 ? 'text-rose-400' : 'text-amber-300'}`}>{activeMonth.wet_bulb_c}°C</div>
                </div>
                <div className="rounded-lg bg-slate-900 p-2">
                  <div className="text-[9px] text-slate-400">Dew Point (Mold)</div>
                  <div className="font-bold text-cyan-300">{activeMonth.dew_point_c}°C</div>
                </div>
                <div className="rounded-lg bg-slate-900 p-2">
                  <div className="text-[9px] text-slate-400">Heat Index (Felt)</div>
                  <div className="font-bold text-rose-300">{activeMonth.heat_index_c}°C</div>
                </div>
                <div className="rounded-lg bg-slate-900 p-2">
                  <div className="text-[9px] text-slate-400">Solar GHI</div>
                  <div className="font-bold text-yellow-300">{activeMonth.ghi_kwh_m2_day} kWh/m²</div>
                </div>
              </div>
            </div>
          </div>

          {/* 12-Month Givoni Comfort Strategy Strip */}
          <div className="mt-3 pt-3 border-t border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <span className="font-bold text-slate-200">Annual Givoni Thermal Strategy Breakdown</span>
              <span className="font-mono text-slate-400">
                <strong className="text-emerald-400">{summary_climate.passive_months} mo</strong> Zero-AC Passive ·{' '}
                <strong className="text-cyan-400">{summary_climate.fan_months} mo</strong> BLDC Fan Breeze ·{' '}
                <strong className="text-amber-400">{summary_climate.ac_months} mo</strong> Selective Dehumidifying AC
              </span>
            </div>
            <div className="mt-2 grid grid-cols-12 gap-1">
              {atlas.monthly_bioclimate.map((m, idx) => {
                const bg =
                  m.mode_code === 'passive'
                    ? 'bg-emerald-500/30 border-emerald-400/50 text-emerald-200'
                    : m.mode_code === 'fan'
                    ? 'bg-cyan-500/30 border-cyan-400/50 text-cyan-200'
                    : 'bg-amber-500/25 border-amber-400/50 text-amber-200';
                return (
                  <button
                    key={m.month}
                    onClick={() => setActiveMonthIdx(idx)}
                    className={`rounded border py-1 text-center font-mono text-[10px] font-bold transition ${bg} ${
                      idx === activeMonthIdx ? 'ring-2 ring-white' : ''
                    }`}
                    title={`${m.month}: ${m.comfort_mode}`}
                  >
                    {m.month}
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      {/* =====================================================================
          ROW 2: MODULE 03 (CYCLONE WIND & DRIVING RAIN) + MODULE 04 (SOIL SPT & FLOOD PLINTH)
         ===================================================================== */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* MODULE 03: BNBC 2020 EXTREME WIND & MONSOON DRIVING-RAIN ANGLE */}
        <section id="sec-storm" className="min-w-0 lg:col-span-6 rounded-2xl border border-slate-800 bg-[#0d131d] p-4 sm:p-5 shadow-xl">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Wind className="h-4 w-4 text-cyan-400" />
              <h3 className="text-sm font-bold text-white">03 · BNBC 2020 Cyclone Wind (202 km/h) &amp; Driving-Rain Physics</h3>
            </div>
            <span className="rounded-full bg-rose-500/15 px-2.5 py-0.5 font-mono text-[10px] font-bold text-rose-300">
              Uplift {wind_and_storm.canopy_uplift_kpa} kPa
            </span>
          </div>

          <div className="mt-3 rounded-xl border border-slate-800/80 bg-[#090d14] p-3">
            <svg viewBox="0 0 560 225" className="w-full">
              {/* Left side: Local 1'-6" Chajja FAIL */}
              <text x="132" y="18" textAnchor="middle" fill="#fb7185" fontSize="10" fontWeight="800" fontFamily="JetBrains Mono">
                LOCAL 1&apos;-6&quot; CHAJJA (FAILS IN MONSOON)
              </text>
              <rect x="40" y="34" width="16" height="165" fill="#475569" />
              <rect x="56" y="42" width="32" height="10" fill="#94a3b8" />
              <rect x="44" y="62" width="8" height="98" fill="#38bdf8" />
              {/* Driving rain 50.6 deg diagonal rays hitting glass! */}
              {[0, 1, 2, 3, 4].map((i) => (
                <line key={i} x1={165 + i * 16} y1={35} x2={52} y2={68 + i * 24} stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="5 3" opacity="0.85" />
              ))}
              <rect x="58" y="110" width="152" height="44" rx="6" fill="#4c0519" fillOpacity="0.85" stroke="#f43f5e" />
              <text x="134" y="128" textAnchor="middle" fill="#fda4af" fontSize="9.5" fontWeight="800" fontFamily="JetBrains Mono">
                50.6°–60.7° DRIVING RAIN
              </text>
              <text x="134" y="143" textAnchor="middle" fill="#fecdd3" fontSize="8.5">
                Soaks sliding window tracks &amp; floor!
              </text>

              {/* Divider */}
              <line x1="278" y1="16" x2="278" y2="210" stroke="#1e293b" strokeDasharray="4 4" />

              {/* Right side: Engineered 3'-6"+ Sculpted Cantilever Balcony PASS */}
              <text x="422" y="18" textAnchor="middle" fill="#34d399" fontSize="10" fontWeight="800" fontFamily="JetBrains Mono">
                OUR 3&apos;-6&quot;–4&apos;-2&quot; CANTILEVER OVERHANG (PASS)
              </text>
              <rect x="310" y="34" width="16" height="165" fill="#e2e8f0" />
              {/* Deep cantilevered sculpted slab */}
              <polygon points="326,38 432,38 424,52 326,54" fill="#f59e0b" />
              <rect x="314" y="62" width="8" height="98" fill="#38bdf8" />
              {/* Driving rain blocked completely outside glass! */}
              {[0, 1, 2, 3].map((i) => (
                <line key={i} x1={470 + i * 18} y1={32} x2={425 - i * 8} y2={155 + i * 12} stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="5 3" opacity="0.75" />
              ))}
              <rect x="336" y="88" width="90" height="72" rx="6" fill="#064e3b" fillOpacity="0.55" stroke="#10b981" />
              <text x="381" y="114" textAnchor="middle" fill="#6ee7b7" fontSize="9.5" fontWeight="800" fontFamily="JetBrains Mono">
                DRY BREATHING
              </text>
              <text x="381" y="128" textAnchor="middle" fill="#6ee7b7" fontSize="9.5" fontWeight="800" fontFamily="JetBrains Mono">
                ZONE
              </text>
              <text x="381" y="144" textAnchor="middle" fill="#a7f3d0" fontSize="8">
                Windows stay cracked
              </text>
              <text x="381" y="154" textAnchor="middle" fill="#a7f3d0" fontSize="8">
                open in heavy rain!
              </text>

              {/* Bottom Solar Uplift Note */}
              <rect x="14" y="182" width="532" height="32" rx="6" fill="#1e293b" />
              <text x="280" y="201" textAnchor="middle" fill="#e2e8f0" fontSize="8.3" fontFamily="JetBrains Mono">
                BNBC Faridpur V_b = {wind_and_storm.bnbc_basic_wind_kmh} km/h ({wind_and_storm.bnbc_basic_wind_ms} m/s) · q_z = {wind_and_storm.roof_velocity_pressure_kpa} kPa · Uplift = {wind_and_storm.canopy_uplift_kpa} kPa (Bolted to RCC)
              </text>
            </svg>
          </div>

          <div className="mt-3 grid grid-cols-3 gap-2 font-mono text-xs">
            <div className="rounded-lg bg-slate-900 p-2.5">
              <div className="text-[10px] text-slate-400">Kalbaishakhi Gust</div>
              <div className="font-bold text-purple-300">{wind_and_storm.kalbaishakhi_gust_kmh} km/h NW</div>
            </div>
            <div className="rounded-lg bg-slate-900 p-2.5">
              <div className="text-[10px] text-slate-400">Sustained Rain Angle</div>
              <div className="font-bold text-cyan-300">{wind_and_storm.sustained_rain_angle_deg}° (Squall {wind_and_storm.squall_rain_angle_deg}°)</div>
            </div>
            <div className="rounded-lg bg-slate-900 p-2.5">
              <div className="text-[10px] text-slate-400">Min Dry Overhang</div>
              <div className="font-bold text-emerald-400">≥ {wind_and_storm.recommended_min_overhang_ft}&apos; + 18&quot; Hood</div>
            </div>
          </div>
        </section>

        {/* MODULE 04: PADMA-KUMAR FLOODPLAIN 25m SOIL SPT PROFILE & FLOOD-PLINTH CAR RAMP */}
        <section id="sec-geotech" className="min-w-0 lg:col-span-6 rounded-2xl border border-slate-800 bg-[#0d131d] p-4 sm:p-5 shadow-xl">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-amber-400" />
              <h3 className="text-sm font-bold text-white">04 · Padma–Kumar Alluvial SPT Profile &amp; Flood-Plinth Ramp</h3>
            </div>
            <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 font-mono text-[10px] font-bold text-amber-300">
              {geotechnical.seismic_zone}
            </span>
          </div>

          {/* 4-Layer Subsurface Borehole Stratigraphy */}
          <div className="mt-3 space-y-1.5">
            {geotechnical.strata.map((st) => (
              <div key={st.depth_m} className="flex items-center gap-3 rounded-lg border border-slate-800 bg-slate-950/80 px-3 py-2 text-xs">
                <span className="w-20 shrink-0 font-mono text-[11px] font-bold" style={{ color: st.color }}>
                  {st.depth_m}
                </span>
                <div className="flex-1">
                  <div className="font-semibold text-slate-100">{st.soil}</div>
                  <div className="text-[10px] text-slate-400">{st.risk}</div>
                </div>
                <span className="rounded bg-slate-900 px-2 py-0.5 font-mono text-[11px] font-bold text-white border border-slate-700">
                  {st.spt_n}
                </span>
              </div>
            ))}
          </div>

          {/* Corolla Cross Flood Plinth +3'-0" Ramp Breakover Geometry Check */}
          <div className="mt-3 rounded-xl border border-emerald-500/30 bg-emerald-950/15 p-3">
            <div className="flex items-center justify-between text-xs font-bold text-emerald-300">
              <span>Monsoon Flood Plinth (+3&apos;-0&quot;) · Corolla Cross 1:8 Ramp Clearance</span>
              <span className="font-mono text-[11px] text-emerald-400">PASS (+{geotechnical.ramp_clearance_margin_mm} mm)</span>
            </div>
            <svg viewBox="0 0 520 82" className="mt-2 w-full">
              {/* Road -> 1:8 Ramp -> +3'-0" Flood-Safe Garage Floor */}
              <path d="M 10 68 L 125 68 L 310 26 L 510 26" fill="none" stroke="#94a3b8" strokeWidth="3" />
              {/* Flood water mark line on lane */}
              <line x1="10" y1="54" x2="170" y2="54" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="4 3" />
              <text x="68" y="49" textAnchor="middle" fill="#7dd3fc" fontSize="8.5" fontFamily="JetBrains Mono">Monsoon Waterlogging</text>
              {/* Corolla Cross silhouetted safely over the 1:8 crest */}
              <g transform="translate(272, 2)">
                <rect x="0" y="6" width="84" height="16" rx="5" fill="#e2e8f0" fillOpacity="0.88" />
                <circle cx="16" cy="24" r="6" fill="#0f172a" stroke="#94a3b8" strokeWidth="1.5" />
                <circle cx="68" cy="24" r="6" fill="#0f172a" stroke="#94a3b8" strokeWidth="1.5" />
              </g>
              <text x="224" y="75" textAnchor="middle" fill="#fbbf24" fontSize="8.6" fontWeight="700" fontFamily="JetBrains Mono">
                1:8 Apron Ramp ({geotechnical.ramp_slope})
              </text>
              <text x="410" y="45" textAnchor="middle" fill="#6ee7b7" fontSize="8.6" fontWeight="800" fontFamily="JetBrains Mono">
                +3&apos;-0&quot; Flood-Safe Plinth
              </text>
              <text x="410" y="59" textAnchor="middle" fill="#a7f3d0" fontSize="8.2" fontFamily="JetBrains Mono">
                GC 161mm − Sag {geotechnical.crest_sag_mm}mm = +{geotechnical.ramp_clearance_margin_mm}mm Clear
              </text>
            </svg>
          </div>
        </section>
      </div>

      {/* =====================================================================
          ROW 3: MODULE 05 (RAINWATER & AQUIFER) + MODULE 06 (WALL THERMAL MASS & ACOUSTICS)
         ===================================================================== */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* MODULE 05: RAINWATER HARVESTING VS. DEMAND + FARIDPUR IRON/ARSENIC AQUIFER */}
        <section id="sec-water" className="min-w-0 lg:col-span-6 rounded-2xl border border-slate-800 bg-[#0d131d] p-4 sm:p-5 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <CloudRain className="h-4 w-4 text-sky-400" />
                <h3 className="text-sm font-bold text-white">05 · Rainwater Harvesting ({hydrology.annual_harvest_l.toLocaleString()} L/yr) &amp; Aquifer Spec</h3>
              </div>
              <span className="font-mono text-[10px] font-bold text-emerald-400">
                {hydrology.months_self_sufficient} Mos 100% Self-Sufficient
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              {hydrology.catchment_m2} m² roof catchment (C=0.85) feeding a <strong className="text-white">{hydrology.cistern_size_l.toLocaleString()}L underground cistern</strong> vs. {hydrology.monthly_nonpotable_demand_l.toLocaleString()} L/mo non-potable demand (flushing, car wash, gardens, pool top-up).
            </p>

            {/* 12-Month Rainwater Harvest vs Demand Bar Chart */}
            <div className="mt-4 rounded-xl border border-slate-800/80 bg-[#090d14] p-3">
              <div className="relative flex h-40 items-end gap-1.5 pt-4">
                {/* Demand Reference Dashed Line */}
                <div
                  className="pointer-events-none absolute inset-x-0 border-t-2 border-dashed border-emerald-400/75"
                  style={{ bottom: `${22 + Math.round((hydrology.monthly_nonpotable_demand_l / maxHarvest) * 112)}px` }}
                >
                  <span className="absolute -top-5 left-1 rounded bg-emerald-950/95 border border-emerald-500/40 px-1.5 py-0.5 font-mono text-[9px] font-bold text-emerald-300">
                    Monthly Non-Potable Need: 16.5k L
                  </span>
                </div>

                {atlas.monthly_bioclimate.map((m) => {
                  const pxH = Math.max(4, Math.round((m.rainwater_harvest_l / maxHarvest) * 112));
                  const surplus = m.rainwater_harvest_l >= hydrology.monthly_nonpotable_demand_l;
                  return (
                    <div key={m.month} className="flex flex-1 flex-col items-center justify-end gap-1">
                      <span className="font-mono text-[8.5px] text-slate-400">
                        {(m.rainwater_harvest_l / 1000).toFixed(1)}k
                      </span>
                      <div
                        className={`w-full rounded-t-sm transition-all ${
                          surplus
                            ? 'bg-gradient-to-t from-cyan-600 to-emerald-400'
                            : 'bg-gradient-to-t from-slate-700 to-sky-500/70'
                        }`}
                        style={{ height: `${pxH}px` }}
                      />
                      <span className="font-mono text-[9.5px] text-slate-400">{m.month}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-3 rounded-xl border border-cyan-500/30 bg-cyan-950/15 p-3 text-xs leading-relaxed text-slate-300 flex items-start gap-2.5">
            <Droplets className="h-4 w-4 shrink-0 text-cyan-400 mt-0.5" />
            <div>
              <strong className="text-cyan-300">Faridpur Iron &amp; Arsenic Protection:</strong> {hydrology.aquifer_guidance}
            </div>
          </div>
        </section>

        {/* MODULE 06: WALL ASSEMBLY THERMAL MASS, TIME LAG & ACOUSTICS/DAYLIGHT */}
        <section id="sec-walls" className="min-w-0 lg:col-span-6 rounded-2xl border border-slate-800 bg-[#0d131d] p-4 sm:p-5 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-orange-400" />
                <h3 className="text-sm font-bold text-white">06 · Wall Thermal Mass, Time-Lag &amp; Seismic Weight Study</h3>
              </div>
              <span className="font-mono text-[10px] text-emerald-400">-10.7°C Cooler West Wall</span>
            </div>

            <div className="mt-3 overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 font-mono text-[10px] uppercase text-slate-400">
                    <th className="py-2 pr-2">Wall Assembly</th>
                    <th className="py-2 px-1.5 text-right">U-Val</th>
                    <th className="py-2 px-1.5 text-right">Lag</th>
                    <th className="py-2 px-1.5 text-right">Inner °C</th>
                    <th className="py-2 pl-1.5 text-right">Weight</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {wall_assemblies.map((w) => (
                    <tr key={w.name} className={w.status === 'PASS' ? 'bg-emerald-950/10' : ''}>
                      <td className="py-2 pr-2">
                        <div className="font-semibold text-slate-100">{w.name}</div>
                        <div className={`text-[10px] ${w.status === 'FAIL' ? 'text-rose-400' : w.status === 'WARN' ? 'text-amber-300' : 'text-emerald-400'}`}>
                          {w.verdict}
                        </div>
                      </td>
                      <td className="py-2 px-1.5 text-right font-mono text-slate-200">{w.u_wm2k}</td>
                      <td className="py-2 px-1.5 text-right font-mono text-amber-300">{w.time_lag_hr}h</td>
                      <td className={`py-2 px-1.5 text-right font-mono font-bold ${w.peak_inner_c > 33 ? 'text-rose-400' : 'text-emerald-400'}`}>
                        {w.peak_inner_c}°C
                      </td>
                      <td className="py-2 pl-1.5 text-right font-mono text-slate-300">{w.weight_kg_m2} kg</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Lane Acoustics + Overcast Monsoon Daylight */}
          <div className="mt-3 grid grid-cols-2 gap-2.5 pt-3 border-t border-slate-800">
            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-sky-300">
                <Volume2 className="h-3.5 w-3.5" /> 8&apos;-0&quot; Lane Acoustic Shield
              </div>
              <div className="mt-1 font-mono text-sm font-extrabold text-white">
                {acoustics_daylight.lane_peak_dba} dBA → ≤{acoustics_daylight.target_bedroom_dba} dBA
              </div>
              <p className="mt-1 text-[10px] text-slate-400">
                6&apos;-10&quot; front apron + planted balcony foliage (-5 dB) + laminated Low-E double glazing (STC {acoustics_daylight.glazing_stc}).
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-300">
                <Sun className="h-3.5 w-3.5" /> Monsoon Overcast Daylight
              </div>
              <div className="mt-1 font-mono text-sm font-extrabold text-white">
                DF ≥ {acoustics_daylight.target_daylight_factor_pct}% (at 8,500 lux)
              </div>
              <p className="mt-1 text-[10px] text-slate-400">
                29 rainy days/mo in Jul–Aug darken boxed houses; high clerestories + central skylight shaft keep rooms bright at 2 PM.
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* =====================================================================
          ROW 4: MODULE 07 (SREDA 100% NET METERING & SMART AC STRATEGY — PLATE B-01 STYLE!)
         ===================================================================== */}
      <section id="sec-energy" className="rounded-2xl border border-slate-800 bg-[#0d131d] p-5 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Zap className="h-4 w-4 text-amber-400" />
            <h3 className="text-sm font-bold text-white">07 · 6.38 kW Bifacial Solar-Wing, SREDA 100% Net Metering &amp; Smart AC Strategy</h3>
          </div>
          <span className="font-mono text-[11px] text-emerald-400">
            {utility_energy.utility} · Portal: {utility_energy.portal}
          </span>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <div className="rounded-xl border border-amber-500/35 bg-amber-950/15 p-4">
            <div className="font-mono text-2xl font-extrabold text-amber-300">{utility_energy.pv_kwp} kW</div>
            <div className="text-xs font-bold text-white">Bifacial Solar-Wing Canopy</div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-slate-300">
              11 × 580W N-Type Glass-Glass Panels tilted 23.5° South (+14% white-roof albedo boost), doubling as a full-roof thermal parasol cutting slab heat by &gt;45%.
            </p>
          </div>
          <div className="rounded-xl border border-cyan-500/35 bg-cyan-950/15 p-4">
            <div className="font-mono text-2xl font-extrabold text-cyan-300">{annualPvKwh.toLocaleString()} kWh/yr</div>
            <div className="text-xs font-bold text-white">Annual Faridpur Solar Harvest</div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-slate-300">
              {utility_energy.policy}. Generates ~{Math.round(annualPvKwh / 12)} units/month average across Faridpur&apos;s NASA POWER irradiance curve.
            </p>
          </div>
          <div className="rounded-xl border border-emerald-500/35 bg-emerald-950/15 p-4">
            <div className="font-mono text-2xl font-extrabold text-emerald-300">~75–85% Cut</div>
            <div className="text-xs font-bold text-white">Net Electricity Bill Savings (৳{annualSavingsBdt.toLocaleString()}/yr)</div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-slate-300">
              Paired with {utility_energy.battery_kwh} kWh LiFePO4 battery for silent load-shedding backup, AAC insulated walls, and 28W BLDC ceiling fans.
            </p>
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/80 p-4">
          <div className="text-xs font-bold uppercase tracking-wider text-cyan-300">
            How We Air-Condition an Open-Concept Kitchen &amp; Atrium Without Wasting Power
          </div>
          <div className="mt-2.5 grid gap-3 md:grid-cols-3 text-xs text-slate-300">
            {utility_energy.ac_strategy.map((line, i) => (
              <div key={i} className="flex items-start gap-2 rounded-lg border border-slate-800/80 bg-slate-900/60 p-3">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-cyan-500/20 font-mono text-[10px] font-bold text-cyan-300">
                  {i + 1}
                </span>
                <span className="leading-relaxed">{line}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          ROW 5: MODULE 08 — 12-POINT MASTER "SCIENCE FINDING -> DESIGN RULE" MATRIX
         ===================================================================== */}
      <section id="sec-rules" className="rounded-2xl border border-slate-800 bg-[#0d131d] p-5 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-white">
              08 · Master Science-to-Architecture Improvement Matrix (12 Rules Driving Your Design)
            </h3>
            <p className="text-xs text-slate-400">
              Click <strong className="text-amber-300">Pin to Brief</strong> on any scientific rule you want us to prioritize or strengthen in our next calculated revision (<code className="text-amber-300">v3.2</code>).
            </p>
          </div>
          <div className="flex flex-wrap gap-1">
            {uniqueDomains.slice(0, 7).map((dom) => (
              <button
                key={dom}
                onClick={() => setDomainFilter(dom)}
                className={`rounded-lg px-2.5 py-1 text-[10px] font-bold transition ${
                  domainFilter === dom
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {dom}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {filteredRules.map((r) => {
            const isPinned = pinnedRuleIds.includes(r.id);
            return (
              <div key={r.id} className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-950/75 p-4 hover:border-slate-700 transition">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-300">
                      {r.id} · {r.domain}
                    </span>
                    <button
                      onClick={() => onPinRule(r)}
                      className={`flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-bold transition ${
                        isPinned
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                          : 'bg-slate-800 text-slate-300 hover:bg-amber-500 hover:text-slate-950'
                      }`}
                    >
                      {isPinned ? <Check className="h-3 w-3" /> : <BookmarkPlus className="h-3 w-3" />}
                      {isPinned ? 'Pinned to Brief' : 'Pin to Brief'}
                    </button>
                  </div>

                  <div className="mt-2.5 text-[11px] leading-relaxed text-slate-400">
                    <strong className="text-slate-200">Faridpur Evidence:</strong> {r.finding}
                  </div>
                  <div className="mt-2 text-[11px] leading-relaxed text-slate-200">
                    <strong className="text-cyan-300">Architectural Rule:</strong> {r.rule}
                  </div>
                </div>

                <div className="mt-3 flex items-center gap-1.5 border-t border-slate-800/80 pt-2.5 font-mono text-[10.5px] font-bold text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                  <span>{r.impact}</span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-4 flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/60 p-3 text-[11px] text-slate-400">
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
          <span>
            <strong className="text-slate-200">Data Provenance:</strong> Astronomical geometry computed via Duffie &amp; Beckman equations for 23.618°N, 89.842°E; Climate normals from BMD Faridpur &amp; NASA POWER; Wet-Bulb via Stull (2011); Structural Wind (202 km/h) &amp; Seismic (Zone 2, Z=0.20) per BNBC 2020; Net Metering per updated SREDA/WZPDCL 100% Sanctioned Load Guidelines.
          </span>
        </div>
      </section>
    </div>
  );
};
