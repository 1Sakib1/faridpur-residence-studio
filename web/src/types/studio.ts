export type MorphologyId = 'fluid_ribbons' | 'cascading_terraces' | 'split_pavilions';
export type SetbackId = 'pourashava' | 'bnbc';
export type SeasonId = 'apr_peak' | 'jun_solstice' | 'sep_monsoon' | 'dec_winter';
export type FloorSlice = 'all' | 'roof' | 'f2' | 'f1' | 'gf';
export type StudioTab = '3d' | 'plans' | 'science' | 'review';

export interface SunSample {
  hour: number;
  altitude_deg: number;
  azimuth_deg: number;
  declination_deg: number;
  vec_xyz: [number, number, number];
  dni_w_m2: number;
  ghi_w_m2: number;
}

export interface SeasonSunPath {
  id: SeasonId;
  label: string;
  doy: number;
  month_idx: number;
  sunset_azimuth_deg: number;
  noon_altitude_deg: number;
  hours: SunSample[];
}

export interface ColumnSpec {
  id: string;
  grid: string;
  line: string;
  x_ft: number;
  y_ft: number;
  size_in: [number, number];
  role: string;
  pu_kn: number;
  pu_tons: number;
  util_ratio: number;
  status: 'PASS' | 'WARN' | 'FAIL';
}

export interface RoomRect {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'exterior' | 'parking' | 'service' | 'zen' | 'living' | 'bedroom' | 'balcony' | 'kitchen' | 'skylight' | 'pool';
}

export interface DesignState {
  key: string;
  morphology_id: MorphologyId;
  setback_id: SetbackId;
  geometry: {
    envelope: {
      x_west_ft: number;
      x_east_ft: number;
      x_spine_ft: number;
      width_ft: number;
      y_north_grid_a_ft: number;
      y_grid_b_ft: number;
      y_grid_c_ft: number;
      y_grid_d_ft: number;
      y_south_grid_e_ft: number;
      length_ft: number;
      parking_clear_width_ft: number;
      pool_long_span_ft: number;
      pool_trans_span_max_ft: number;
      canyon_span_ft: number;
    };
    columns: ColumnSpec[];
    areas: {
      plot_sqft: number;
      gf_parking_sqft: number;
      gf_enclosed_sqft: number;
      f1_enclosed_sqft: number;
      f2_enclosed_sqft: number;
      roof_enclosed_sqft: number;
      total_enclosed_sqft: number;
      total_balcony_sqft: number;
      total_builtup_sqft: number;
      ground_coverage_pct: number;
      far_ratio: number;
    };
    floors: {
      gf: RoomRect[];
      f1: RoomRect[];
      f2: RoomRect[];
      roof: RoomRect[];
    };
    pool_ft: { w: number; l: number; depth: number };
  };
  physics: {
    solar: {
      status: 'PASS' | 'WARN' | 'FAIL';
      west_irradiance_unshaded_wm2: number;
      west_irradiance_shaded_wm2: number;
      west_heat_reduction_pct: number;
      apr_16_solar_alt_deg: number;
      apr_16_solar_az_deg: number;
      pv_capacity_kwp: number;
      pv_tilt_deg: number;
      annual_pv_kwh: number;
      monthly_pv_kwh: number[];
      annual_savings_bdt: number;
      payback_years: number;
      formula: string;
      inputs: string;
      target: string;
    };
    thermal: {
      status: 'PASS' | 'WARN' | 'FAIL';
      peak_load_kw: number;
      baseline_box_kw: number;
      ac_tonnage_tr: number;
      baseline_box_tr: number;
      cooling_reduction_pct: number;
      monthly_ac_bill_baseline_bdt: number;
      monthly_ac_bill_net_bdt: number;
      breakdown_kw: {
        walls: number;
        roof: number;
        glazing_solar_and_cond: number;
        internal_and_monsoon_latent: number;
      };
      formula: string;
      inputs: string;
      target: string;
    };
    ventilation: {
      status: 'PASS' | 'WARN' | 'FAIL';
      ach_total: number;
      ach_baseline_box: number;
      wind_flow_m3s: number;
      stack_flow_m3s: number;
      total_flow_m3s: number;
      local_breeze_ms: number;
      pressure_coeff_delta: number;
      stack_height_ft: number;
      formula: string;
      inputs: string;
      target: string;
    };
    structural: {
      status: 'PASS' | 'WARN' | 'FAIL';
      column_count: number;
      parking_center_columns: number;
      pool_water_tons: number;
      seismic_zone: string;
      seismic_period_s: number;
      seismic_cs: number;
      seismic_base_shear_kn: number;
      pool_deflection_mm: number;
      pool_beam_size_in: string;
      pool_deflection_ratio: string;
      pool_deflection_ratio_num: number;
      old_10col_deflection_mm: number;
      pool_deflection_reduction_pct: number;
      cantilever_max_ft: number;
      cantilever_deflection_mm: number;
      cantilever_ratio: string;
      max_column_pu_kn: number;
      max_column_pu_tons: number;
      column_capacity_kn: number;
      column_utilization: number;
      formula: string;
      inputs: string;
      target: string;
    };
    vehicles: {
      status: 'PASS' | 'WARN' | 'FAIL';
      verdict: string;
      clear_garage_width_ft: number;
      clear_garage_depth_ft: number;
      sliding_gate_ft: number;
      wicket_gate_ft: number;
      side_wall_gap_in: number;
      center_door_gap_in: number;
      entry_throat_ft: number;
      turn_margin_ft: number;
      parking_layout: {
        corolla_cross: { x: number; y: number; w: number; l: number };
        family_sedan: { x: number; y: number; w: number; l: number };
      };
      formula: string;
      inputs: string;
      target: string;
    };
    boq: {
      status: 'PASS' | 'WARN' | 'FAIL';
      concrete_m3: number;
      rebar_tons: number;
      formwork_premium_pct: number;
      phase1_shallow_lakh: number;
      phase1_piled_lakh: number;
      phase2_lakh: number;
      phase3_lakh: number;
      total_shallow_lakh: number;
      total_piled_lakh: number;
      phase1_target_lakh: number;
      phase1_variance_lakh: number;
      piling_contingency_lakh: number;
      formula: string;
      inputs: string;
      target: string;
    };
  };
  score: {
    overall: number;
    axes: {
      solar_shading: number;
      thermal_ac: number;
      airflow_ach: number;
      structural_safety: number;
      parking_kinematics: number;
      outdoor_living: number;
      budget_discipline: number;
    };
  };
}

export interface MorphologyMeta {
  id: MorphologyId;
  code: 'A' | 'B' | 'C';
  name: string;
  tagline: string;
  anti_box_principle: string;
  formwork_premium_pct: number;
  west_overhang_ft: number;
  east_overhang_ft: number;
  north_overhang_ft: number;
  atrium_type: string;
  balcony_count: number;
  roof_canopy_type: string;
  color_accent: string;
  strengths: string[];
  tradeoffs: string[];
}

export interface SetbackMeta {
  id: SetbackId;
  label: string;
  short_label: string;
  description: string;
  north_ft: number;
  west_ft: number;
  east_ft: number;
  south_west_ft: number;
  max_upper_cantilever_east_ft: number;
  max_upper_cantilever_north_ft: number;
  max_upper_cantilever_west_ft: number;
  wind_corridor_factor: number;
}

export interface ComparisonRow {
  key: string;
  code: string;
  name: string;
  setback: string;
  enclosed_sqft: number;
  balcony_sqft: number;
  west_heat_red_pct: number;
  ac_tonnage_tr: number;
  ach: number;
  pool_deflection: string;
  parking_gap_in: number;
  parking_status: string;
  phase1_shallow_lakh: number;
  total_shallow_lakh: number;
  overall_score: number;
}

export interface StudioPayload {
  meta: {
    project_name: string;
    version: string;
    gate: string;
    updated_iso: string;
    location: {
      name: string;
      latitude_deg: number;
      longitude_deg: number;
      timezone_utc: number;
      seismic_zone: string;
      soil_class: string;
    };
  };
  site: {
    north_frontage_ft: number;
    west_depth_ft: number;
    east_depth_ft: number;
    road_width_ft: number;
    west_exposure: string;
    east_exposure: string;
    south_exposure: string;
  };
  climate: {
    source: string;
    months: string[];
    ghi_kwh_m2_day: number[];
    t_high_c: number[];
    t_low_c: number[];
    rh_pct: number[];
    rain_mm: number[];
    wind_summer_ms: number;
    wind_summer_deg: number;
  };
  setbacks: Record<SetbackId, SetbackMeta>;
  morphologies: MorphologyMeta[];
  sun_paths: Record<SeasonId, SeasonSunPath>;
  states: Record<string, DesignState>;
  comparison_matrix: ComparisonRow[];
  changelog: { version: string; date: string; gate: string; notes: string[] }[];
}
