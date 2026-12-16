export type MorphologyId = 'monsoon_wave';
export type SetbackId = 'pourashava' | 'bnbc';
export type UnitSystem = 'imperial' | 'metric';
export type SeasonId = 'apr_peak' | 'jun_solstice' | 'sep_monsoon' | 'dec_winter';
export type FloorSlice = 'all' | 'roof' | 'f2' | 'f1' | 'gf';
export type StudioTab = 'home' | 'gallery' | 'research' | '3d' | 'plans' | 'science' | 'review';
export type CameraPreset = 'hero' | 'street' | 'lounge' | 'stairs' | 'dollhouse' | 'mainroad' | 'east' | 'west' | 'roof' | 'top';

export interface CadDoor {
  id: string;
  x: number;
  y: number;
  w: number;
  orient: 'H' | 'V';
  swing: 'N' | 'S' | 'E' | 'W';
  kind: 'hinged' | 'double';
  label: string;
}

export interface CadWindow {
  id: string;
  x: number;
  y: number;
  len: number;
  orient: 'H' | 'V';
  kind: 'slider' | 'curtain' | 'louver' | 'casement';
  operable: boolean;
}

export interface MepLayout {
  septic_tank: { x: number; y: number; w: number; h: number; capacity_l: number; chambers: number; label: string };
  soak_pit: { cx: number; cy: number; r: number; depth_ft: number; label: string };
  ugr: { x: number; y: number; w: number; h: number; capacity_l: number; label: string };
  pump_alcove: { x: number; y: number; w: number; h: number; label: string };
  inspection_chambers: { id: string; x: number; y: number }[];
  separation_septic_ugr_ft: number;
  separation_soak_ugr_ft: number;
  status: 'PASS' | 'WARN';
}

export interface CurvedBalconyGeom {
  poly: [number, number][];
  outer_arc: [number, number][];
}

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
  area_sqft?: number;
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
      x_stair_west_ft?: number;
      x_stair_east_ft?: number;
      x_void_start_ft?: number;
      y_void_end_ft?: number;
      y_bed3_end_ft?: number;
      y_bath3_end_ft?: number;
      y_master_end_ft?: number;
      walkway_x_ft?: number;
      walkway_w_ft?: number;
      carport_west_inner_ft?: number;
      front_balcony_depth_ft?: number;
      west_balcony_depth_ft?: number;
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
      story_heights_ft?: { gf: number; f1: number; f2: number; roof_pavilion: number; oht_tower: number };
      double_height_lounge_ft?: number;
    };
    columns: ColumnSpec[];
    mep?: MepLayout;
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
    cad?: {
      curved_balconies: {
        f1_front: CurvedBalconyGeom;
        f2_front: CurvedBalconyGeom;
        f3_front: CurvedBalconyGeom;
        west_1f?: CurvedBalconyGeom;
        west_2f?: CurvedBalconyGeom;
        west_3f?: CurvedBalconyGeom;
        se_rear: CurvedBalconyGeom;
      };
      openings: Record<'gf' | 'f1' | 'f2' | 'roof', { doors: CadDoor[]; windows: CadWindow[] }>;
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
      positioning_audit?: {
        id: string;
        label: string;
        azimuth: string;
        annual_kwh: number;
        delta_pct: number;
        oht_shadow: string;
        verdict: string;
        status: 'PASS' | 'WARN' | 'FAIL';
      }[];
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
      east_sedan_gap_in?: number;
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
  code: string;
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

export interface MonthlyBioclimate {
  month: string;
  t_high_c: number;
  t_low_c: number;
  rh_pct: number;
  wet_bulb_c: number;
  dew_point_c: number;
  heat_index_c: number;
  rain_mm: number;
  rainy_days: number;
  ghi_kwh_m2_day: number;
  rainwater_harvest_l: number;
  comfort_mode: string;
  mode_code: 'passive' | 'fan' | 'ac';
}

export interface ResearchAtlasData {
  astronomy: {
    latitude_deg: number;
    longitude_deg: number;
    km_north_of_tropic: number;
    jun21: { sunrise_az: number; sunset_az: number; noon_alt: number };
    equinox: { sunrise_az: number; sunset_az: number; noon_alt: number };
    dec21: { sunrise_az: number; sunset_az: number; noon_alt: number };
  };
  monthly_bioclimate: MonthlyBioclimate[];
  summary_climate: {
    annual_rain_mm: number;
    peak_rain_month: string;
    peak_temp_c: number;
    extreme_heatwave_c: number;
    min_temp_c: number;
    peak_wet_bulb_c: number;
    peak_dew_point_c: number;
    peak_heat_index_c: number;
    passive_months: number;
    fan_months: number;
    ac_months: number;
  };
  wind_and_storm: {
    bnbc_basic_wind_kmh: number;
    bnbc_basic_wind_ms: number;
    roof_velocity_pressure_kpa: number;
    canopy_uplift_kpa: number;
    kalbaishakhi_gust_kmh: number;
    kalbaishakhi_dir: string;
    summer_breeze_dir: string;
    winter_wind_dir: string;
    squall_rain_angle_deg: number;
    sustained_rain_angle_deg: number;
    recommended_min_overhang_ft: number;
  };
  geotechnical: {
    seismic_zone: string;
    plinth_height_ft: number;
    ramp_slope: string;
    corolla_gc_mm: number;
    crest_sag_mm: number;
    ramp_clearance_margin_mm: number;
    strata: { depth_m: string; soil: string; spt_n: string; risk: string; color: string }[];
  };
  hydrology: {
    catchment_m2: number;
    annual_harvest_l: number;
    peak_month_harvest_l: number;
    cistern_size_l: number;
    monthly_nonpotable_demand_l: number;
    months_self_sufficient: number;
    aquifer_guidance: string;
  };
  wall_assemblies: {
    name: string;
    u_wm2k: number;
    time_lag_hr: number;
    decrement: number;
    peak_inner_c: number;
    weight_kg_m2: number;
    verdict: string;
    status: 'PASS' | 'WARN' | 'FAIL';
  }[];
  utility_energy: {
    utility: string;
    policy: string;
    portal: string;
    pv_kwp: number;
    battery_kwh: number;
    ac_strategy: string[];
  };
  acoustics_daylight: {
    lane_peak_dba: number;
    target_bedroom_dba: number;
    glazing_stc: number;
    overcast_monsoon_lux: number;
    clear_april_lux: number;
    target_daylight_factor_pct: number;
  };
  design_rules: {
    id: string;
    domain: string;
    finding: string;
    rule: string;
    impact: string;
  }[];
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
      basic_wind_kmh?: number;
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
  research_atlas: ResearchAtlasData;
  states: Record<string, DesignState>;
  comparison_matrix: ComparisonRow[];
  changelog: { version: string; date: string; gate: string; notes: string[] }[];
}
