import React from 'react';
import {
  AlertTriangle,
  Banknote,
  Car,
  CheckCircle2,
  Droplets,
  Flame,
  ShieldCheck,
  Sun,
  Wind,
} from 'lucide-react';
import {
  ComparisonRow,
  DesignState,
  MorphologyId,
  MorphologyMeta,
  SetbackId,
  StudioPayload,
} from '../types/studio';

interface ScienceAuditProps {
  data: StudioPayload;
  state: DesignState;
  morphology: MorphologyMeta;
  usePiling: boolean;
  onSelectState: (morphId: MorphologyId, setbackId: SetbackId) => void;
}

const StatusPill: React.FC<{ status: 'PASS' | 'WARN' | 'FAIL' }> = ({ status }) => {
  const cls =
    status === 'PASS'
      ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
      : status === 'WARN'
      ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
      : 'border-red-500/40 bg-red-500/15 text-red-300';
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] font-bold ${cls}`}>
      {status === 'PASS' ? <CheckCircle2 className="h-3 w-3" /> : <AlertTriangle className="h-3 w-3" />}
      {status}
    </span>
  );
};

export const ScienceAudit: React.FC<ScienceAuditProps> = ({
  data,
  state,
  morphology,
  usePiling,
  onSelectState,
}) => {
  const { solar, thermal, ventilation, structural, vehicles, boq } = state.physics;
  const maxPvMonth = Math.max(...solar.monthly_pv_kwh, 1);

  const axisLabels: [keyof DesignState['score']['axes'], string][] = [
    ['solar_shading', 'Solar Shading & PV'],
    ['thermal_ac', 'Thermal & AC Efficiency'],
    ['airflow_ach', 'Natural Ventilation (ACH)'],
    ['structural_safety', 'BNBC Structural Safety'],
    ['parking_kinematics', '2-Car Parking Kinematics'],
    ['outdoor_living', 'Balconies & Outdoor Space'],
    ['budget_discipline', 'Phase 1 Budget Fit'],
  ];

  const handleRowClick = (row: ComparisonRow) => {
    const [mId, sbId] = row.key.split('__') as [MorphologyId, SetbackId];
    onSelectState(mId, sbId);
  };

  return (
    <div className="space-y-5">
      {/* 1. Full Setback Baseline Comparison Matrix */}
      <div className="rounded-2xl border border-slate-800 bg-[#0d131d] p-3.5 sm:p-5 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm sm:text-base font-bold text-white">
              Setback Baseline Comparison · The Monsoon Wave Residence (v11.0: Raised 11&apos;–12&apos;, Full MEP &amp; 11-Col Frame)
            </h2>
            <p className="text-xs text-slate-400">
              Click any row to load that exact calculated model into the 3D &amp; 2D Studio. All values computed live by{' '}
              <code className="text-amber-300">engine/physics_engine.py</code> with automated mathematical assertions.
            </p>
          </div>
          <span className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1 font-mono text-xs text-slate-300">
            Active: Option {morphology.code} · {state.setback_id === 'pourashava' ? 'Pourashava' : 'Strict BNBC'}
          </span>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[780px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 font-mono text-[10px] uppercase tracking-wider text-slate-400">
                <th className="py-2.5 pr-3">Option</th>
                <th className="py-2.5 px-2">Setback</th>
                <th className="py-2.5 px-2 text-right">Enclosed</th>
                <th className="py-2.5 px-2 text-right">Balconies</th>
                <th className="py-2.5 px-2 text-right">West Sun Cut</th>
                <th className="py-2.5 px-2 text-right">Peak AC</th>
                <th className="py-2.5 px-2 text-right">Airflow</th>
                <th className="py-2.5 px-2 text-right">Pool Δ</th>
                <th className="py-2.5 px-2 text-right">Car Gap</th>
                <th className="py-2.5 px-2 text-right">Phase 1{usePiling ? ' (Piled)' : ''}</th>
                <th className="py-2.5 pl-2 text-right">Sci Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 font-mono">
              {data.comparison_matrix.map((r) => {
                const isActive = r.key === state.key;
                const p1Shown = usePiling ? +(r.phase1_shallow_lakh + 11.5).toFixed(1) : r.phase1_shallow_lakh;
                return (
                  <tr
                    key={r.key}
                    onClick={() => handleRowClick(r)}
                    className={`cursor-pointer transition ${
                      isActive
                        ? 'bg-amber-500/12 text-white'
                        : 'text-slate-300 hover:bg-slate-800/50'
                    }`}
                  >
                    <td className="py-2.5 pr-3 font-sans font-semibold">
                      <span className={`mr-2 inline-flex h-5 w-5 items-center justify-center rounded text-[11px] font-bold ${isActive ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-200'}`}>
                        {r.code}
                      </span>
                      {r.name}
                    </td>
                    <td className="py-2.5 px-2 font-sans text-[11px] text-slate-400">{r.setback}</td>
                    <td className="py-2.5 px-2 text-right">{r.enclosed_sqft} sf</td>
                    <td className="py-2.5 px-2 text-right text-emerald-400">+{r.balcony_sqft} sf</td>
                    <td className="py-2.5 px-2 text-right text-amber-300">-{r.west_heat_red_pct}%</td>
                    <td className="py-2.5 px-2 text-right">{r.ac_tonnage_tr} TR</td>
                    <td className="py-2.5 px-2 text-right text-cyan-300">{r.ach} ACH</td>
                    <td className="py-2.5 px-2 text-right text-emerald-400">{r.pool_deflection}</td>
                    <td className={`py-2.5 px-2 text-right ${r.parking_status === 'PASS' ? 'text-emerald-400' : 'text-amber-300'}`}>
                      {r.parking_gap_in}&quot;
                    </td>
                    <td className="py-2.5 px-2 text-right">৳{p1Shown}L</td>
                    <td className="py-2.5 pl-2 text-right font-bold text-white">{r.overall_score}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 7-Axis Weighted Score Breakdown + 12-Month Solar PV Yield */}
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-6 rounded-2xl border border-slate-800 bg-[#0d131d] p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">
              7-Axis Engineering Profile · Option {morphology.code} ({morphology.name})
            </h3>
            <span className="rounded-lg bg-amber-500/15 px-2.5 py-1 font-mono text-xs font-bold text-amber-300">
              {state.score.overall} / 100
            </span>
          </div>
          <div className="mt-4 space-y-2.5">
            {axisLabels.map(([k, lbl]) => {
              const val = state.score.axes[k];
              return (
                <div key={k}>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-slate-300">{lbl}</span>
                    <span className="font-mono font-bold text-slate-100">{val}/100</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${val}%`,
                        backgroundColor: val >= 85 ? '#10b981' : val >= 72 ? '#f59e0b' : '#f97316',
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Monthly Solar PV Generation Chart (Faridpur 23.62N) */}
        <div className="min-w-0 lg:col-span-6 rounded-2xl border border-slate-800 bg-[#0d131d] p-4 sm:p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-sm font-bold text-white">
                <Sun className="h-4 w-4 text-amber-400" />
                6.38 kW Bifacial Solar-Wing · Monthly Faridpur Yield
              </h3>
              <span className="font-mono text-xs font-bold text-amber-300">
                {solar.annual_pv_kwh.toLocaleString()} kWh/yr
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              11 × 580W Bifacial modules at <strong className="text-amber-300">Optimal 20.0° True South (180°) Mono-Plane</strong> (0% OHT shading, +14% albedo, Faridpur thermal derating included) · SREDA Net-Metering savings:{' '}
              <strong className="text-emerald-400">৳{solar.annual_savings_bdt.toLocaleString()}/yr</strong> (Payback {solar.payback_years} yrs).
            </p>
          </div>

          <div className="mt-5 flex h-44 items-end gap-1.5 pt-2">
            {solar.monthly_pv_kwh.map((kwh, idx) => {
              const barPx = Math.max(14, Math.round((kwh / maxPvMonth) * 124));
              return (
                <div key={idx} className="flex flex-1 flex-col items-center justify-end gap-1">
                  <span className="font-mono text-[9px] text-slate-300">{kwh}</span>
                  <div
                    className="w-full rounded-t-md bg-gradient-to-t from-amber-600 to-amber-300 shadow-sm shadow-amber-500/20 transition-all"
                    style={{ height: `${barPx}px` }}
                  />
                  <span className="font-mono text-[10px] text-slate-400">{data.climate.months[idx]}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 2B. MATHEMATICAL SOLAR POSITIONING PROOF TABLE (Directly Answering Optimal Faridpur Orientation!) */}
      {solar.positioning_audit && solar.positioning_audit.length > 0 && (
        <div className="rounded-2xl border border-amber-500/35 bg-gradient-to-br from-amber-950/15 to-[#0d131d] p-5 shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="flex items-center gap-2 text-sm font-bold text-amber-300">
                <Sun className="h-4 w-4" />
                Faridpur (23.62°N) Solar Positioning Optimization Proof — Why 20° True South Mono-Plane Wins
              </h3>
              <p className="mt-0.5 text-xs text-slate-400">
                Computed via hourly astronomical plane-of-array incidence integration + Faridpur cell-temperature derating across all 12 months.
              </p>
            </div>
            <span className="rounded-lg bg-emerald-500/15 border border-emerald-500/40 px-2.5 py-1 font-mono text-[11px] font-bold text-emerald-300">
              +982 kWh/yr vs Folded V-Wing · +2,235 kWh/yr vs North
            </span>
          </div>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 font-mono text-[10px] uppercase text-slate-400">
                  <th className="py-2 pr-3">Roof Array Configuration</th>
                  <th className="py-2 px-2">Orientation / Azimuth</th>
                  <th className="py-2 px-2 text-right">Annual Yield</th>
                  <th className="py-2 px-2 text-right">vs Optimal</th>
                  <th className="py-2 px-2">OHT / Mutual Shade</th>
                  <th className="py-2 pl-2">Engineering Verdict</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {solar.positioning_audit.map((row) => (
                  <tr key={row.id} className={row.status === 'PASS' ? 'bg-emerald-500/10' : ''}>
                    <td className="py-2.5 pr-3 font-semibold text-white">{row.label}</td>
                    <td className="py-2.5 px-2 font-mono text-[11px] text-slate-300">{row.azimuth}</td>
                    <td className="py-2.5 px-2 text-right font-mono font-bold text-amber-300">{row.annual_kwh.toLocaleString()} kWh</td>
                    <td className={`py-2.5 px-2 text-right font-mono font-bold ${row.delta_pct === 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {row.delta_pct === 0 ? 'OPTIMAL' : `${row.delta_pct}%`}
                    </td>
                    <td className="py-2.5 px-2 text-[11px] text-slate-300">{row.oht_shadow}</td>
                    <td className="py-2.5 pl-2 text-[11px] text-slate-300">
                      <StatusPill status={row.status} /> <span className="ml-1.5">{row.verdict}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. Six Deep Formula & Calculation Audit Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Card 1: Solar Physics */}
        <div className="rounded-2xl border border-slate-800 bg-[#0d131d] p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-amber-300">
              <Sun className="h-4 w-4 shrink-0" />
              1. Solar Geometry &amp; West Shading Physics
            </div>
            <StatusPill status={solar.status} />
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 font-mono text-[11px] sm:text-xs">
            <div className="rounded-lg bg-slate-900 p-2.5">
              <div className="text-[10px] text-slate-400">Unshaded West</div>
              <div className="mt-0.5 font-bold text-rose-400">{solar.west_irradiance_unshaded_wm2} W/m²</div>
            </div>
            <div className="rounded-lg bg-slate-900 p-2.5">
              <div className="text-[10px] text-slate-400">Shaded West</div>
              <div className="mt-0.5 font-bold text-emerald-400">{solar.west_irradiance_shaded_wm2} W/m²</div>
            </div>
            <div className="rounded-lg bg-slate-900 p-2.5">
              <div className="text-[10px] text-slate-400">Heat Blocked</div>
              <div className="mt-0.5 font-bold text-amber-300">-{solar.west_heat_reduction_pct}%</div>
            </div>
          </div>
          <div className="mt-3 rounded-lg border border-slate-800 bg-slate-950/70 p-2.5 font-mono text-[10.5px] sm:text-[11px] text-slate-300 break-words">
            <div className="text-[10px] uppercase text-slate-500">Governing Equation</div>
            <div className="mt-0.5 text-amber-200">{solar.formula}</div>
            <div className="mt-1.5 text-[10px] text-slate-400">Inputs: {solar.inputs}</div>
          </div>
        </div>

        {/* Card 2: ASHRAE Thermal & AC Cooling Load */}
        <div className="rounded-2xl border border-slate-800 bg-[#0d131d] p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-bold text-rose-300">
              <Flame className="h-4 w-4" />
              2. ASHRAE Envelope Thermal &amp; AC Load
            </div>
            <StatusPill status={thermal.status} />
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 font-mono text-xs">
            <div className="rounded-lg bg-slate-900 p-2.5">
              <div className="text-[10px] text-slate-400">Brick Box Baseline</div>
              <div className="mt-0.5 font-bold text-rose-400">{thermal.baseline_box_tr} TR</div>
            </div>
            <div className="rounded-lg bg-slate-900 p-2.5">
              <div className="text-[10px] text-slate-400">Engineered Design</div>
              <div className="mt-0.5 font-bold text-emerald-400">{thermal.ac_tonnage_tr} TR (-{thermal.cooling_reduction_pct}%)</div>
            </div>
            <div className="rounded-lg bg-slate-900 p-2.5">
              <div className="text-[10px] text-slate-400">Peak Month AC Bill</div>
              <div className="mt-0.5 font-bold text-cyan-300">
                ৳{thermal.monthly_ac_bill_net_bdt.toLocaleString()} <span className="text-[9px] text-slate-500 line-through">৳{thermal.monthly_ac_bill_baseline_bdt.toLocaleString()}</span>
              </div>
            </div>
          </div>
          <div className="mt-3 rounded-lg border border-slate-800 bg-slate-950/70 p-2.5 font-mono text-[10.5px] sm:text-[11px] text-slate-300 break-words">
            <div className="text-[10px] uppercase text-slate-500">Governing Equation</div>
            <div className="mt-0.5 text-rose-200">{thermal.formula}</div>
            <div className="mt-1.5 text-[10px] text-slate-400">Inputs: {thermal.inputs}</div>
          </div>
        </div>

        {/* Card 3: Aerodynamics & Stack-Effect Ventilation */}
        <div className="rounded-2xl border border-slate-800 bg-[#0d131d] p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-bold text-cyan-300">
              <Wind className="h-4 w-4" />
              3. Monsoon Cross-Flow &amp; Stack Buoyancy
            </div>
            <StatusPill status={ventilation.status} />
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 font-mono text-xs">
            <div className="rounded-lg bg-slate-900 p-2.5">
              <div className="text-[10px] text-slate-400">Combined Airflow</div>
              <div className="mt-0.5 font-bold text-cyan-300">{ventilation.ach_total} ACH</div>
            </div>
            <div className="rounded-lg bg-slate-900 p-2.5">
              <div className="text-[10px] text-slate-400">Boxed Baseline</div>
              <div className="mt-0.5 font-bold text-slate-400">{ventilation.ach_baseline_box} ACH</div>
            </div>
            <div className="rounded-lg bg-slate-900 p-2.5">
              <div className="text-[10px] text-slate-400">Wind + Stack Flow</div>
              <div className="mt-0.5 font-bold text-emerald-400">{ventilation.total_flow_m3s} m³/s</div>
            </div>
          </div>
          <div className="mt-3 rounded-lg border border-slate-800 bg-slate-950/70 p-2.5 font-mono text-[10.5px] sm:text-[11px] text-slate-300 break-words">
            <div className="text-[10px] uppercase text-slate-500">Governing Equation (Includes 48% Mosquito Mesh)</div>
            <div className="mt-0.5 text-cyan-200">{ventilation.formula}</div>
            <div className="mt-1.5 text-[10px] text-slate-400">Inputs: {ventilation.inputs}</div>
          </div>
        </div>

        {/* Card 4: BNBC 2020 Structural Safety & Rooftop Pool Deflection */}
        <div className="rounded-2xl border border-slate-800 bg-[#0d131d] p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-bold text-emerald-300">
              <ShieldCheck className="h-4 w-4" />
              4. BNBC 2020 Seismic &amp; 6-Col Pool Safety
            </div>
            <StatusPill status={structural.status} />
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 font-mono text-xs">
            <div className="rounded-lg bg-slate-900 p-2.5">
              <div className="text-[10px] text-slate-400">Pool Deflection</div>
              <div className="mt-0.5 font-bold text-emerald-400">
                {structural.pool_deflection_ratio} ({structural.pool_deflection_mm} mm)
              </div>
              <div className="text-[9px] text-slate-400">vs {structural.old_10col_deflection_mm}mm (10-col FAIL)</div>
            </div>
            <div className="rounded-lg bg-slate-900 p-2.5">
              <div className="text-[10px] text-slate-400">Max Column Pu</div>
              <div className="mt-0.5 font-bold text-amber-300">
                {structural.max_column_pu_tons}T ({Math.round(structural.column_utilization * 100)}%)
              </div>
              <div className="text-[9px] text-slate-400">Limit ≤ 80% φPn</div>
            </div>
            <div className="rounded-lg bg-slate-900 p-2.5">
              <div className="text-[10px] text-slate-400">Cantilever Δ / V_eq</div>
              <div className="mt-0.5 font-bold text-white">
                {structural.cantilever_ratio} · {structural.seismic_base_shear_kn} kN
              </div>
              <div className="text-[9px] text-slate-400">Girder {structural.pool_beam_size_in}</div>
            </div>
          </div>
          <div className="mt-3 rounded-lg border border-slate-800 bg-slate-950/70 p-2.5 font-mono text-[10.5px] sm:text-[11px] text-slate-300 break-words">
            <div className="text-[10px] uppercase text-slate-500">Governing Code Check (ACI 318 / BNBC 2020)</div>
            <div className="mt-0.5 text-emerald-200">{structural.formula}</div>
            <div className="mt-1.5 text-[10px] text-slate-400">Inputs: {structural.inputs}</div>
          </div>
        </div>

        {/* Card 5: Ackermann Vehicle Turning Kinematics */}
        <div className="rounded-2xl border border-slate-800 bg-[#0d131d] p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-bold text-sky-300">
              <Car className="h-4 w-4" />
              5. Ackermann Vehicle Kinematics (8&apos;-0&quot; Lane)
            </div>
            <StatusPill status={vehicles.status} />
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 font-mono text-xs">
            <div className="rounded-lg bg-slate-900 p-2.5">
              <div className="text-[10px] text-slate-400">Center Door Gap</div>
              <div className={`mt-0.5 font-bold ${vehicles.status === 'PASS' ? 'text-emerald-400' : 'text-amber-300'}`}>
                {vehicles.center_door_gap_in}&quot;
              </div>
            </div>
            <div className="rounded-lg bg-slate-900 p-2.5">
              <div className="text-[10px] text-slate-400">Wall Side Gap</div>
              <div className="mt-0.5 font-bold text-white">{vehicles.side_wall_gap_in}&quot; each</div>
            </div>
            <div className="rounded-lg bg-slate-900 p-2.5">
              <div className="text-[10px] text-slate-400">Turn Throat Margin</div>
              <div className="mt-0.5 font-bold text-cyan-300">+{vehicles.turn_margin_ft}&apos;</div>
            </div>
          </div>
          <div className="mt-3 rounded-lg border border-slate-800 bg-slate-950/70 p-2.5 font-mono text-[10.5px] sm:text-[11px] text-slate-300 break-words">
            <div className="text-[10px] uppercase text-slate-500">Kinematic Equation</div>
            <div className="mt-0.5 text-sky-200">{vehicles.formula}</div>
            <div className="mt-1.5 text-[10px] text-slate-400">{vehicles.verdict}</div>
          </div>
        </div>

        {/* Card 6: Parametric Cost & 3-Phase BOQ */}
        <div className="rounded-2xl border border-slate-800 bg-[#0d131d] p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-bold text-amber-300">
              <Banknote className="h-4 w-4" />
              6. Parametric Quantities &amp; 3-Phase Taka BOQ
            </div>
            <StatusPill status={boq.status} />
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 font-mono text-xs">
            <div className="rounded-lg bg-slate-900 p-2.5">
              <div className="text-[10px] text-slate-400">Phase 1 ({usePiling ? 'Piled' : 'Shallow'})</div>
              <div className="mt-0.5 font-bold text-amber-300">
                ৳{usePiling ? boq.phase1_piled_lakh : boq.phase1_shallow_lakh}L
              </div>
              <div className="text-[9px] text-slate-400">Target ~৳50L</div>
            </div>
            <div className="rounded-lg bg-slate-900 p-2.5">
              <div className="text-[10px] text-slate-400">Phase 2 · Phase 3</div>
              <div className="mt-0.5 font-bold text-white">৳{boq.phase2_lakh}L · ৳{boq.phase3_lakh}L</div>
              <div className="text-[9px] text-slate-400">Total ৳{usePiling ? boq.total_piled_lakh : boq.total_shallow_lakh}L</div>
            </div>
            <div className="rounded-lg bg-slate-900 p-2.5">
              <div className="text-[10px] text-slate-400">RCC + Rebar</div>
              <div className="mt-0.5 font-bold text-emerald-400">{boq.concrete_m3} m³ · {boq.rebar_tons} MT</div>
              <div className="text-[9px] text-slate-400">Formwork +{boq.formwork_premium_pct}%</div>
            </div>
          </div>
          <div className="mt-3 rounded-lg border border-slate-800 bg-slate-950/70 p-2.5 font-mono text-[10.5px] sm:text-[11px] text-slate-300 break-words">
            <div className="text-[10px] uppercase text-slate-500">Quantity-Driven Cost Model</div>
            <div className="mt-0.5 text-amber-200">{boq.formula}</div>
            <div className="mt-1.5 text-[10px] text-slate-400">
              Mandatory SPT borehole soil test determines if +৳{boq.piling_contingency_lakh}L bored piling is needed on Faridpur alluvial clay.
            </div>
          </div>
        </div>
      </div>

      {/* 4. Bangladesh Humidity & Indoor Botanical Protocol */}
      <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/15 p-5">
        <div className="flex items-center gap-2 text-sm font-bold text-emerald-300">
          <Droplets className="h-4 w-4" />
          Bangladesh Humidity (76–84% Monsoon RH) &amp; Indoor Botanical Science
        </div>
        <p className="mt-2 text-xs leading-relaxed text-slate-300">
          High humidity in Faridpur does not kill tropical plants — <strong className="text-white">low indoor floor-level sunlight, fungal root rot in permanent soil pits, and Aedes (Dengue) mosquitoes in standing indoor water</strong> are the real engineering failures. Our <strong className="text-white">v10.0 Monsoon Wave</strong> design eliminates standing indoor water ponds completely, concentrating lush tropical ferns, palms, and cascading bougainvillea outdoors along the dedicated <strong className="text-emerald-300">3&apos;-10&quot; East stepping-stone garden promenade</strong> and {morphology.balcony_count} sculpted curved concrete planter balconies (including the sweeping <strong className="text-amber-300">5&apos;-6&quot; crescent front terraces</strong>)!
        </p>
      </div>
    </div>
  );
};
