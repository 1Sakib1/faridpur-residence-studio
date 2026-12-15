"""
Faridpur Residence Studio — Building-Science & Structural Physics Engine (v3.0)
=============================================================================
Single Source of Truth (SSOT) engineering calculator.
Reads `spec/design_spec.json` and computes auditable, equation-backed results
for every (Morphology x Setback) design state, outputting:
  - `web/src/data/studio_data.json` (consumed directly by the 3D & 2D Studio)
  - `engine/audit_report.json`      (pure calculation trace)

Coordinate Convention (feet, right-handed 2D plan):
  Origin (0, 0) = North-West plot corner (along the 8'-0" North access road)
  +X = East  (0 -> 24.333 ft = 24'-4")
  +Y = South (0 -> 52.0 ft West edge; 0 -> 55.667 ft East edge)
"""

from __future__ import annotations

import json
import math
from pathlib import Path
from typing import Any, Dict, List, Tuple

ROOT = Path(__file__).resolve().parent.parent
SPEC_PATH = ROOT / "spec" / "design_spec.json"
OUT_WEB_DATA = ROOT / "web" / "src" / "data" / "studio_data.json"
OUT_AUDIT = ROOT / "engine" / "audit_report.json"

FT_TO_M = 0.3048
SQFT_TO_M2 = 0.09290304


# ---------------------------------------------------------------------------
# 1. ASTRONOMICAL SOLAR GEOMETRY (Duffie & Beckman / Spencer Equations)
# ---------------------------------------------------------------------------
def solar_position(lat_deg: float, lon_deg: float, tz_utc: float, day_of_year: int, local_hour: float) -> Dict[str, float]:
    """
    Returns exact solar altitude (deg), azimuth clockwise from North (deg),
    unit direction vector pointing FROM origin TOWARD sun in Three.js world coords
    where (+X = East, +Y = Up, +Z = South), and clear-sky direct normal irradiance.
    """
    lat = math.radians(lat_deg)
    # Solar declination (Cooper equation)
    decl_deg = 23.45 * math.sin(math.radians(360.0 * (284 + day_of_year) / 365.0))
    decl = math.radians(decl_deg)

    # Equation of time (minutes)
    b = math.radians(360.0 * (day_of_year - 81) / 364.0)
    eot_min = 9.87 * math.sin(2 * b) - 7.53 * math.cos(b) - 1.5 * math.sin(b)

    # Local standard meridian (UTC+6 -> 90E)
    l_st = 15.0 * tz_utc
    solar_time_hr = local_hour + (4.0 * (lon_deg - l_st) + eot_min) / 60.0
    hour_angle_deg = 15.0 * (solar_time_hr - 12.0)
    w = math.radians(hour_angle_deg)

    sin_alt = math.sin(lat) * math.sin(decl) + math.cos(lat) * math.cos(decl) * math.cos(w)
    sin_alt = max(-1.0, min(1.0, sin_alt))
    alt = math.asin(sin_alt)
    alt_deg = math.degrees(alt)

    # Azimuth clockwise from North: 0=N, 90=E, 180=S, 270=W
    cos_alt = max(1e-6, math.cos(alt))
    cos_az = (math.sin(decl) - math.sin(lat) * sin_alt) / (math.cos(lat) * cos_alt)
    cos_az = max(-1.0, min(1.0, cos_az))
    az_from_north = math.degrees(math.acos(cos_az))
    if hour_angle_deg > 0:
        az_deg = 360.0 - az_from_north
    else:
        az_deg = az_from_north

    # Three.js world vector: +X = East, +Y = Up, +Z = South (North = -Z)
    az_rad = math.radians(az_deg)
    sx = math.cos(alt) * math.sin(az_rad)
    sy = math.sin(alt)
    sz = -math.cos(alt) * math.cos(az_rad)

    # Hottel / Meinel clear-sky DNI & GHI approximation (Bangladesh tropical humid atmosphere)
    if alt_deg <= 0.5:
        dni = 0.0
        ghi = 0.0
    else:
        air_mass = 1.0 / (sin_alt + 0.50572 * ((alt_deg + 6.07995) ** -1.6364))
        dni = 1361.0 * 0.68 * (0.72 ** (air_mass ** 0.678))
        dhi = 0.18 * dni * sin_alt + 38.0 * sin_alt
        ghi = dni * sin_alt + dhi

    return {
        "hour": round(local_hour, 2),
        "altitude_deg": round(alt_deg, 2),
        "azimuth_deg": round(az_deg, 2),
        "declination_deg": round(decl_deg, 2),
        "vec_xyz": [round(sx, 4), round(sy, 4), round(sz, 4)],
        "dni_w_m2": round(dni, 1),
        "ghi_w_m2": round(ghi, 1),
    }


def build_seasonal_sun_paths(spec: Dict[str, Any]) -> Dict[str, Any]:
    loc = spec["meta"]["location"]
    lat, lon, tz = loc["latitude_deg"], loc["longitude_deg"], loc["timezone_utc"]
    seasons = [
        {"id": "apr_peak", "label": "Apr 15 · Peak Heat (35.4°C)", "doy": 105, "month_idx": 3},
        {"id": "jun_solstice", "label": "Jun 21 · Summer Solstice (WNW Sunset)", "doy": 172, "month_idx": 5},
        {"id": "sep_monsoon", "label": "Sep 22 · Monsoon Equinox", "doy": 265, "month_idx": 8},
        {"id": "dec_winter", "label": "Dec 21 · Winter Solstice (Low South Sun)", "doy": 355, "month_idx": 11},
    ]
    out = {}
    for s in seasons:
        hours = []
        for h in [6.0, 7.0, 8.0, 9.0, 10.0, 11.0, 12.0, 13.0, 14.0, 15.0, 16.0, 17.0, 18.0]:
            hours.append(solar_position(lat, lon, tz, s["doy"], h))
        # Also compute exact sunset azimuth
        sunset_sample = max(
            [solar_position(lat, lon, tz, s["doy"], 16.5 + i * 0.05) for i in range(45)
             if solar_position(lat, lon, tz, s["doy"], 16.5 + i * 0.05)["altitude_deg"] > 0],
            key=lambda x: x["hour"],
        )
        out[s["id"]] = {
            **s,
            "sunset_azimuth_deg": sunset_sample["azimuth_deg"],
            "noon_altitude_deg": solar_position(lat, lon, tz, s["doy"], 12.0)["altitude_deg"],
            "hours": hours,
        }
    return out


# ---------------------------------------------------------------------------
# 2. GEOMETRY & COLUMN GRID GENERATOR (SSOT FOR BOTH 2D SVG AND 3D WEBGL)
# ---------------------------------------------------------------------------
def plot_south_y(x_ft: float, site: Dict[str, Any]) -> float:
    """Exact south boundary Y coordinate at horizontal position x_ft (0=West, W=East)."""
    w = site["north_frontage_ft"]
    t = max(0.0, min(1.0, x_ft / w))
    return site["west_depth_ft"] + t * (site["east_depth_ft"] - site["west_depth_ft"])


def generate_structural_and_spatial_model(
    spec: Dict[str, Any], morph: Dict[str, Any], setback: Dict[str, Any]
) -> Dict[str, Any]:
    site = spec["site"]
    W = site["north_frontage_ft"]  # 24.333 ft

    x_w = setback["west_ft"]
    x_e = W - setback["east_ft"]
    build_w = x_e - x_w  # 20.833 ft (Pourashava) or 18.333 ft (BNBC)

    # Structural North face (Grid A): recessed min 6.8 ft on Pourashava (3.5 setback + 3.3 apron)
    # or 6.0 ft on BNBC (5.0 setback + 1.0 entry frame) to preserve parking turning buffer.
    y_a = 6.8 if setback["id"] == "pourashava" else 6.0
    y_e_west = site["west_depth_ft"] - setback["south_west_ft"]  # 49.0 (Pourashava) or 48.0 (BNBC)
    y_e_east = plot_south_y(x_e, site) - setback["south_west_ft"]  # skewed rear follow

    # Interior spine column X line (concealed in West stair/service wall)
    x_spine = round(x_w + max(6.2, build_w * 0.34), 2)

    is_split = morph["id"] == "split_pavilions"
    if not is_split:
        # 13-Column Hybrid Seismic Frame:
        # Grids A & B (Parking) = 2 cols each (100% center-column-free!)
        # Grids C, D, E (Main house & 6-column pool bay D-E) = 3 cols each (W, Spine, E)
        y_b = round(y_a + 9.4, 2)
        y_c = round(y_b + 8.4, 2)
        y_d = round(y_c + 12.6, 2)
        y_e = round(min(y_e_west, y_d + 11.4), 2)
        grid_y = [("A", y_a, False), ("B", y_b, False), ("C", y_c, True), ("D", y_d, True), ("E", y_e, True)]
    else:
        # 14-Column Split Canyon Dual-Pavilion Seismic Frame:
        y_b = round(y_a + 9.2, 2)
        y_c = round(y_b + 8.4, 2)      # North Pavilion south edge (~24.4 ft)
        y_d = round(y_c + 9.5, 2)      # 9'-6" open central thermal canyon! (~33.9 ft)
        y_e = round(min(y_e_west, y_d + 14.2), 2)  # South Pavilion + Pool bay D-E (~48.1 ft)
        grid_y = [("A", y_a, False), ("B", y_b, False), ("C", y_c, True), ("D", y_d, True), ("E", y_e, True)]

    columns: List[Dict[str, Any]] = []
    for gname, yv, has_spine in grid_y:
        columns.append({
            "id": f"C-{gname}1", "grid": gname, "line": "West",
            "x_ft": round(x_w + 0.5, 2), "y_ft": yv,
            "size_in": [12, 18] if gname in ("D", "E") else [12, 16],
            "role": "Pool Transfer Perimeter" if gname in ("D", "E") else "Perimeter Frame",
        })
        if has_spine:
            columns.append({
                "id": f"C-{gname}2", "grid": gname, "line": "Spine (Concealed)",
                "x_ft": round(x_spine, 2), "y_ft": yv,
                "size_in": [12, 18] if gname in ("D", "E") else [12, 15],
                "role": "Pool Interior Support" if gname in ("D", "E") else "Concealed Spine",
            })
        columns.append({
            "id": f"C-{gname}3", "grid": gname, "line": "East",
            "x_ft": round(x_e - 0.5, 2), "y_ft": yv,
            "size_in": [12, 18] if gname in ("D", "E") else [12, 16],
            "role": "Pool Transfer Perimeter" if gname in ("D", "E") else "Perimeter Frame",
        })

    if is_split:
        # 14th column: Sculpted SE corner canyon/sky-bridge & skewed pool edge pier
        columns.append({
            "id": "C-F3", "grid": "F", "line": "SE Skew Pier",
            "x_ft": round(x_e - 0.5, 2), "y_ft": round(y_e + 2.8, 2),
            "size_in": [12, 15],
            "role": "SE Skew Deck Pier",
        })

    # Key structural spans (ft)
    parking_clear_span_ft = round((x_e - 0.5) - (x_w + 0.5) - 1.0, 2)  # face-to-face clear width
    pool_long_span_ft = round(y_e - y_d, 2)
    pool_trans_span_max_ft = round(max((x_e - 0.5) - x_spine, x_spine - (x_w + 0.5)), 2)
    canyon_span_ft = round(y_d - y_c, 2)

    # Exact room & zone coordinates per floor (shared by 2D SVG Plans & 3D Studio)
    core_w = round(build_w, 2)
    core_l = round(y_e - y_a, 2)
    gross_plate_sqft = core_w * core_l

    # Enclosed floor areas (accounting for parking void on GF, canyon/atrium voids, stepped setbacks)
    gf_enclosed = round(core_w * (y_e - y_c) * 0.96, 0)
    gf_parking = round(core_w * (y_c - y_a), 0)
    f1_enclosed = round(gross_plate_sqft * morph["enclosed_area_factor"] - morph["atrium_area_sqft"] * 0.65, 0)
    f2_factor = 0.91 if morph["id"] == "cascading_terraces" else morph["enclosed_area_factor"]
    f2_enclosed = round(gross_plate_sqft * f2_factor - morph["atrium_area_sqft"] * 0.65, 0)
    roof_enclosed = round(core_w * 15.8, 0)  # Bed 6 Sky Pavilion + Bath + Stair Lobby

    total_enclosed_sqft = int(gf_enclosed + f1_enclosed + f2_enclosed + roof_enclosed)
    # Balcony & outdoor terrace area scales slightly with setback cantilever allowances
    cant_scale = 1.0 if setback["id"] == "pourashava" else 0.84
    total_balcony_sqft = int(round(morph["extra_balcony_sqft_base"] * cant_scale, 0))
    total_builtup_sqft = int(total_enclosed_sqft + gf_parking + total_balcony_sqft)

    # Construct exact room rectangles for 2D plans (x, y, w, h, label, type)
    c_mid_x = x_spine
    east_w = round(x_e - c_mid_x, 2)
    west_w = round(c_mid_x - x_w, 2)

    # Ground Floor rooms
    gf_rooms = [
        {"id": "gf_apron", "label": "Entry Apron & Sliding Gate", "x": x_w, "y": 0.6, "w": core_w, "h": y_a - 0.6, "kind": "exterior"},
        {"id": "gf_parking", "label": f"Drive-In Gallery (2 Cars · {parking_clear_span_ft}' Clear)", "x": x_w, "y": y_a, "w": core_w, "h": y_c - y_a, "kind": "parking"},
        {"id": "gf_stair", "label": "Linear Stair & Lift-Ready Core", "x": x_w, "y": y_c, "w": west_w, "h": y_d - y_c, "kind": "service"},
        {"id": "gf_zen", "label": "Dry Zen Pebble Court (No Water)", "x": c_mid_x, "y": y_c, "w": east_w, "h": (y_d - y_c) * 0.56, "kind": "zen"},
        {"id": "gf_foyer", "label": "Garden Lobby & Powder", "x": c_mid_x, "y": y_c + (y_d - y_c) * 0.56, "w": east_w, "h": (y_d - y_c) * 0.44, "kind": "living"},
        {"id": "gf_bath1", "label": "Bath 1 & Utility", "x": x_w, "y": y_d, "w": west_w, "h": y_e - y_d, "kind": "service"},
        {"id": "gf_bed1", "label": "Bedroom 1 (Parents / Guest Suite)", "x": c_mid_x, "y": y_d, "w": east_w, "h": y_e - y_d, "kind": "bedroom"},
        {"id": "gf_deck", "label": "SE Shaded Garden Veranda", "x": x_w + 1.5, "y": y_e, "w": core_w - 1.5, "h": 3.0, "kind": "balcony"},
    ]

    # First Floor rooms (Open-concept social heart + Bed 2)
    if is_split:
        f1_rooms = [
            {"id": "f1_nbalc", "label": "North Sculpted Sky Veranda", "x": x_w, "y": y_a - 2.6, "w": core_w, "h": 2.6, "kind": "balcony"},
            {"id": "f1_living", "label": "Open Living Lounge", "x": x_w, "y": y_a, "w": core_w, "h": y_b - y_a, "kind": "living"},
            {"id": "f1_kitchen", "label": "Open-Concept Island Kitchen + Dining", "x": x_w, "y": y_b, "w": core_w, "h": y_c - y_b, "kind": "kitchen"},
            {"id": "f1_bridge", "label": "Glazed Sky-Bridge", "x": x_w, "y": y_c, "w": west_w * 0.82, "h": y_d - y_c, "kind": "service"},
            {"id": "f1_canyon", "label": "11' Open Thermal Canyon Void", "x": x_w + west_w * 0.82, "y": y_c, "w": core_w - west_w * 0.82, "h": y_d - y_c, "kind": "zen"},
            {"id": "f1_bath2", "label": "Bath 2 + Stair", "x": x_w, "y": y_d, "w": west_w, "h": y_e - y_d, "kind": "service"},
            {"id": "f1_bed2", "label": "Bedroom 2 (South Breeze Suite)", "x": c_mid_x, "y": y_d, "w": east_w, "h": y_e - y_d, "kind": "bedroom"},
            {"id": "f1_sbalc", "label": "SE Cantilevered Balcony", "x": c_mid_x - 1.0, "y": y_e, "w": east_w + 1.0, "h": 3.0, "kind": "balcony"},
        ]
    else:
        f1_rooms = [
            {"id": "f1_nbalc", "label": "Curved/Stepped North Balcony", "x": x_w, "y": y_a - 3.0, "w": core_w, "h": 3.0, "kind": "balcony"},
            {"id": "f1_living", "label": "Double-Aspect Living Lounge", "x": x_w, "y": y_a, "w": core_w, "h": y_b - y_a, "kind": "living"},
            {"id": "f1_kitchen", "label": "Open-Concept Waterfall Island Kitchen", "x": x_w, "y": y_b, "w": core_w, "h": y_c - y_b, "kind": "kitchen"},
            {"id": "f1_ebalc", "label": "East Morning Dining Balcony", "x": x_e, "y": y_b, "w": setback["max_upper_cantilever_east_ft"], "h": (y_c - y_b) + 4.5, "kind": "balcony"},
            {"id": "f1_stair", "label": "Stair & Powder Core", "x": x_w, "y": y_c, "w": west_w, "h": y_d - y_c, "kind": "service"},
            {"id": "f1_atrium", "label": "Dry Zen Atrium Void (Skylight Above)", "x": c_mid_x, "y": y_c, "w": east_w * 0.52, "h": (y_d - y_c) * 0.55, "kind": "zen"},
            {"id": "f1_dining", "label": "Family Dining + Breeze Gallery", "x": c_mid_x + east_w * 0.52, "y": y_c, "w": east_w * 0.48, "h": y_d - y_c, "kind": "living"},
            {"id": "f1_bath2", "label": "Bath 2", "x": x_w, "y": y_d, "w": west_w, "h": y_e - y_d, "kind": "service"},
            {"id": "f1_bed2", "label": "Bedroom 2 (Study / Family Suite)", "x": c_mid_x, "y": y_d, "w": east_w, "h": y_e - y_d, "kind": "bedroom"},
            {"id": "f1_sbalc", "label": "SE Planted Breeze Balcony", "x": x_w + 2.0, "y": y_e, "w": core_w - 2.0, "h": 3.0, "kind": "balcony"},
        ]

    # Second Floor rooms (3 Private Bedrooms: Master Bed 3 + Bed 4 + Bed 5)
    f2_rooms = [
        {"id": "f2_nbalc", "label": "North Private Master Veranda", "x": x_w, "y": y_a - 3.2, "w": core_w, "h": 3.2, "kind": "balcony"},
        {"id": "f2_bed3", "label": "Bedroom 3 (Master Suite)", "x": x_w, "y": y_a, "w": core_w, "h": y_b - y_a + 3.2, "kind": "bedroom"},
        {"id": "f2_bath3", "label": "Master Bath + Walk-in", "x": x_w, "y": y_b + 3.2, "w": west_w, "h": y_c - (y_b + 3.2), "kind": "service"},
        {"id": "f2_bed4", "label": "Bedroom 4 (East Morning Suite)", "x": c_mid_x, "y": y_b + 3.2, "w": east_w, "h": (y_d - (y_b + 3.2)) * (0.48 if is_split else 0.72), "kind": "bedroom"},
        {"id": "f2_ebalc", "label": "East Hanging Sky-Garden Terrace", "x": x_e, "y": y_b + 2.0, "w": setback["max_upper_cantilever_east_ft"], "h": 14.0, "kind": "balcony"},
        {"id": "f2_stair", "label": "Stair / Sky-Bridge", "x": x_w, "y": y_c, "w": west_w, "h": y_d - y_c, "kind": "service"},
        {"id": "f2_void", "label": "Canyon / Skylight Void", "x": c_mid_x, "y": y_c + 2.5, "w": east_w, "h": max(4.0, (y_d - y_c) - 3.0), "kind": "zen"},
        {"id": "f2_bath5", "label": "Bath 5", "x": x_w, "y": y_d, "w": west_w, "h": y_e - y_d, "kind": "service"},
        {"id": "f2_bed5", "label": "Bedroom 5 (South Breeze Suite)", "x": c_mid_x, "y": y_d, "w": east_w, "h": y_e - y_d, "kind": "bedroom"},
        {"id": "f2_sbalc", "label": "SE Sun-Shaded Balcony", "x": x_w + 1.5, "y": y_e, "w": core_w - 1.5, "h": 3.0, "kind": "balcony"},
    ]

    # Roof Level (Bed 6 Sky Pavilion + Operable Roof Skylights + 6-Col Glass-Edge Pool + 6.38kW Solar Wing)
    pool_w = min(morph["pool_size_ft"][0], round(core_w - 2.2, 1))
    pool_l = min(morph["pool_size_ft"][1], round(y_e - y_d - 1.4, 1))
    roof_rooms = [
        {"id": "rf_terrace", "label": "North Star-Gazing Deck", "x": x_w, "y": y_a - 2.0, "w": core_w, "h": 5.0, "kind": "balcony"},
        {"id": "rf_bed6", "label": "Bedroom 6 (Sky Pavilion + Clerestory Roof Windows)", "x": x_w, "y": y_a + 3.0, "w": core_w, "h": 13.5, "kind": "bedroom"},
        {"id": "rf_skylight1", "label": "Operable Monsoon Skylight Window #1 (Stair)", "x": x_w + 0.5, "y": y_c, "w": west_w - 1.0, "h": 6.5, "kind": "skylight"},
        {"id": "rf_skylight2", "label": "Operable Louvered Roof Skylight #2 (Atrium/Canyon)", "x": c_mid_x + 0.5, "y": y_c, "w": east_w - 1.2, "h": (y_d - y_c) * 0.72, "kind": "skylight"},
        {"id": "rf_pool_deck", "label": "Timber Pool Lounge + BBQ Pergola", "x": x_w, "y": y_d - 2.0, "w": core_w, "h": 3.2, "kind": "balcony"},
        {"id": "rf_pool", "label": f"Glass-Edge Rooftop Pool ({pool_w}'×{pool_l}'×4' · 6-Col Bay)", "x": x_e - pool_w - 0.6, "y": y_d + 1.2, "w": pool_w, "h": pool_l, "kind": "pool"},
    ]

    return {
        "envelope": {
            "x_west_ft": round(x_w, 2),
            "x_east_ft": round(x_e, 2),
            "x_spine_ft": round(x_spine, 2),
            "width_ft": round(build_w, 2),
            "y_north_grid_a_ft": round(y_a, 2),
            "y_grid_b_ft": y_b,
            "y_grid_c_ft": y_c,
            "y_grid_d_ft": y_d,
            "y_south_grid_e_ft": y_e,
            "length_ft": round(core_l, 2),
            "parking_clear_width_ft": parking_clear_span_ft,
            "pool_long_span_ft": pool_long_span_ft,
            "pool_trans_span_max_ft": pool_trans_span_max_ft,
            "canyon_span_ft": canyon_span_ft,
        },
        "columns": columns,
        "areas": {
            "plot_sqft": round(W * (site["west_depth_ft"] + site["east_depth_ft"]) / 2.0, 1),
            "gf_parking_sqft": int(gf_parking),
            "gf_enclosed_sqft": int(gf_enclosed),
            "f1_enclosed_sqft": int(f1_enclosed),
            "f2_enclosed_sqft": int(f2_enclosed),
            "roof_enclosed_sqft": int(roof_enclosed),
            "total_enclosed_sqft": total_enclosed_sqft,
            "total_balcony_sqft": total_balcony_sqft,
            "total_builtup_sqft": total_builtup_sqft,
            "ground_coverage_pct": round((gf_enclosed + gf_parking) / (W * 53.833) * 100.0, 1),
            "far_ratio": round(total_enclosed_sqft / (W * 53.833), 2),
        },
        "floors": {
            "gf": gf_rooms,
            "f1": f1_rooms,
            "f2": f2_rooms,
            "roof": roof_rooms,
        },
        "pool_ft": {"w": pool_w, "l": pool_l, "depth": 4.0},
    }


# ---------------------------------------------------------------------------
# 3. BUILDING SCIENCE MODULES (6 AUDITABLE CALCULATIONS)
# ---------------------------------------------------------------------------
def compute_solar_and_pv(spec: Dict[str, Any], morph: Dict[str, Any], sun_paths: Dict[str, Any]) -> Dict[str, Any]:
    clim = spec["climate_faridpur"]
    pv = spec["solar_system"]
    kwp = pv["panel_count"] * pv["panel_watts"] / 1000.0  # 6.38 kWp

    # Peak West facade irradiance at Apr 15 16:00 (azimuth ~277 deg, altitude ~24 deg)
    apr_16 = [h for h in sun_paths["apr_peak"]["hours"] if h["hour"] == 16.0][0]
    alt_rad = math.radians(apr_16["altitude_deg"])
    az_rad = math.radians(apr_16["azimuth_deg"])
    # West wall outward normal azimuth = 270 deg
    cos_inc_west = max(0.0, math.cos(alt_rad) * math.cos(az_rad - math.radians(270.0)))
    i_west_unshaded = apr_16["dni_w_m2"] * cos_inc_west + 0.5 * (apr_16["ghi_w_m2"] - apr_16["dni_w_m2"] * math.sin(alt_rad))

    # Overhang / curved visor shading effectiveness for a 7.0 ft window height
    # Profile angle tan(Omega) = tan(alt) / cos(az - 270)
    tan_profile = math.tan(alt_rad) / max(0.25, math.cos(az_rad - math.radians(270.0)))
    shadow_drop_ft = morph["west_overhang_ft"] * tan_profile
    # Plus vertical wave/louver fins block an extra 35% of oblique low-angle afternoon beam
    window_h_ft = 7.0
    overhang_shade_frac = min(0.92, (shadow_drop_ft / window_h_ft) + 0.36)
    i_west_shaded = i_west_unshaded * (1.0 - overhang_shade_frac) + 0.35 * (i_west_unshaded * 0.18)
    heat_reduction_pct = round((1.0 - i_west_shaded / max(1.0, i_west_unshaded)) * 100.0, 1)

    # Monthly bifacial PV generation at optimal Faridpur 23.5 deg South tilt
    # Tilt transposition factor Rb_monthly for lat=23.62N, tilt=23.5S (winter boost, summer slight dip)
    tilt_factors = [1.22, 1.15, 1.07, 1.00, 0.94, 0.91, 0.92, 0.97, 1.04, 1.12, 1.20, 1.25]
    days_in_month = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
    monthly_kwh = []
    for m_idx in range(12):
        poa_kwh_m2_day = clim["ghi_kwh_m2_day"][m_idx] * tilt_factors[m_idx]
        gen = kwp * poa_kwh_m2_day * days_in_month[m_idx] * pv["system_pr"] * (1.0 + pv["bifacial_albedo_gain"])
        monthly_kwh.append(round(gen, 0))

    annual_kwh = int(sum(monthly_kwh))
    annual_savings_bdt = int(round(annual_kwh * clim["tariff_bdt_per_kwh"], 0))
    payback_years = round((pv["system_cost_lakh"] * 100000.0) / max(1, annual_savings_bdt), 1)

    return {
        "status": "PASS" if heat_reduction_pct >= 42.0 else "WARN",
        "west_irradiance_unshaded_wm2": round(i_west_unshaded, 1),
        "west_irradiance_shaded_wm2": round(i_west_shaded, 1),
        "west_heat_reduction_pct": heat_reduction_pct,
        "apr_16_solar_alt_deg": apr_16["altitude_deg"],
        "apr_16_solar_az_deg": apr_16["azimuth_deg"],
        "pv_capacity_kwp": round(kwp, 2),
        "pv_tilt_deg": pv["tilt_deg"],
        "annual_pv_kwh": annual_kwh,
        "monthly_pv_kwh": monthly_kwh,
        "annual_savings_bdt": annual_savings_bdt,
        "payback_years": payback_years,
        "formula": "I_west = DNI·cos(α)·cos(γ-270°) + 0.5·DHI | E_PV = kWp · GHI · R_tilt · PR · (1 + α_bifacial)",
        "inputs": f"Lat 23.62°N · West visor {morph['west_overhang_ft']}' + fins · 11×580W Bifacial @ 23.5°S · PR=0.78 · Albedo +14%",
        "target": "≥ 42% West solar rejection & ≥ 8,000 kWh/yr clean PV generation",
    }


def compute_thermal_and_ac(
    spec: Dict[str, Any], morph: Dict[str, Any], geom: Dict[str, Any], solar: Dict[str, Any]
) -> Dict[str, Any]:
    clim = spec["climate_faridpur"]
    env = geom["envelope"]
    h_tot_ft = 10.5 * 3 + 10.0  # 41.5 ft total height
    dt_k = clim["design_peak_db_c"] - clim["design_indoor_c"]  # 10.4 K

    # Exterior facade areas (m2)
    a_west = (env["length_ft"] * h_tot_ft) * SQFT_TO_M2
    a_east = a_west
    a_north = (env["width_ft"] * h_tot_ft) * SQFT_TO_M2
    a_south = a_north
    a_roof = (geom["areas"]["f2_enclosed_sqft"] * 0.92) * SQFT_TO_M2

    # --- Baseline Unshaded Conventional Bangladeshi Box ---
    # 10" solid brick (U=1.85), uninsulated roof (U=2.10), single clear glass (SHGC=0.82, U=5.4), 25% WWR all sides
    q_wall_base = (a_west + a_east + a_north + a_south) * 0.75 * 1.85 * (dt_k + 6.5)  # +6.5K sol-air
    q_roof_base = a_roof * 2.10 * (dt_k + 18.0)  # unshaded hot concrete roof sol-air
    q_glaz_base = (a_west * 0.25 * solar["west_irradiance_unshaded_wm2"] + (a_east + a_north + a_south) * 0.25 * 240.0) * 0.82
    q_int_latent_base = geom["areas"]["total_enclosed_sqft"] * SQFT_TO_M2 * 24.0  # people + lights + humid infiltration
    q_total_base_w = q_wall_base + q_roof_base + q_glaz_base + q_int_latent_base
    tr_baseline = q_total_base_w / 3517.0  # 1 Ton of Refrigeration = 3,517 W

    # --- Engineered Non-Boxy Design ---
    # Ventilated double-skin West wall (U=morph.west_wall_u), insulated roof under Solar-Wing/pool (U=0.42),
    # Low-E double glazing (SHGC=morph.glazing_shgc, U=2.6) shaded by deep curved/stepped overhangs
    q_west_wall = a_west * (1 - morph["wwr_west"]) * morph["west_wall_u"] * (dt_k + 2.2)
    q_other_walls = (a_east * (1 - morph["wwr_east"]) + a_north * (1 - morph["wwr_north"]) + a_south * (1 - morph["wwr_south"])) * 1.45 * (dt_k + 1.8)
    q_roof = a_roof * 0.42 * (dt_k + 3.5)  # Solar canopy + pool shade slashes roof sol-air from +18K to +3.5K!
    q_glaz_west = a_west * morph["wwr_west"] * solar["west_irradiance_shaded_wm2"] * morph["glazing_shgc"]
    q_glaz_other = (a_east * morph["wwr_east"] + a_north * morph["wwr_north"] + a_south * morph["wwr_south"]) * 115.0 * morph["glazing_shgc"]
    q_glaz_cond = (a_west * morph["wwr_west"] + a_east * morph["wwr_east"] + a_north * morph["wwr_north"] + a_south * morph["wwr_south"]) * 2.6 * dt_k
    # Natural ventilation pre-cooling credit (reduces daytime AC runtime & infiltration penalty)
    vent_credit = 0.86 if morph["id"] == "split_pavilions" else (0.91 if morph["id"] == "cascading_terraces" else 0.92)
    q_int_latent = geom["areas"]["total_enclosed_sqft"] * SQFT_TO_M2 * 21.0 * vent_credit

    q_total_design_w = q_west_wall + q_other_walls + q_roof + q_glaz_west + q_glaz_other + q_glaz_cond + q_int_latent
    tr_design = q_total_design_w / 3517.0
    cooling_reduction_pct = round((1.0 - tr_design / tr_baseline) * 100.0, 1)

    # Monthly peak-summer electricity estimate (65% diversity factor, 10 hrs/day active bedrooms, Inverter COP=3.8)
    kwh_month_base = (q_total_base_w / 1000.0) * 0.65 * 10.0 * 30.0 / 3.2  # non-inverter baseline COP 3.2
    kwh_month_design = (q_total_design_w / 1000.0) * 0.55 * 9.0 * 30.0 / 3.9  # inverter AC COP 3.9 + passive hours
    net_grid_kwh_month = max(0.0, kwh_month_design - (solar["annual_pv_kwh"] / 12.0) * 0.65)
    ac_bill_base_bdt = int(round(kwh_month_base * clim["tariff_bdt_per_kwh"], 0))
    ac_bill_design_bdt = int(round(net_grid_kwh_month * clim["tariff_bdt_per_kwh"], 0))

    return {
        "status": "PASS" if cooling_reduction_pct >= 38.0 else "WARN",
        "peak_load_kw": round(q_total_design_w / 1000.0, 2),
        "baseline_box_kw": round(q_total_base_w / 1000.0, 2),
        "ac_tonnage_tr": round(tr_design, 2),
        "baseline_box_tr": round(tr_baseline, 2),
        "cooling_reduction_pct": cooling_reduction_pct,
        "monthly_ac_bill_baseline_bdt": ac_bill_base_bdt,
        "monthly_ac_bill_net_bdt": ac_bill_design_bdt,
        "breakdown_kw": {
            "walls": round((q_west_wall + q_other_walls) / 1000.0, 2),
            "roof": round(q_roof / 1000.0, 2),
            "glazing_solar_and_cond": round((q_glaz_west + q_glaz_other + q_glaz_cond) / 1000.0, 2),
            "internal_and_monsoon_latent": round(q_int_latent / 1000.0, 2),
        },
        "formula": "Q_cool = Σ(U·A·CLTD) + Σ(A_g·I_shaded·SHGC) + Q_latent(80% RH) | TR = Q_cool / 3,517 W",
        "inputs": f"Faridpur Peak 35.4°C -> 25.0°C · West U={morph['west_wall_u']} · Roof U=0.42 (Solar-Wing shaded) · Low-E SHGC={morph['glazing_shgc']}",
        "target": "≥ 38% cooling load reduction vs. unshaded brick box",
    }


def compute_ventilation_physics(
    spec: Dict[str, Any], morph: Dict[str, Any], setback: Dict[str, Any], geom: Dict[str, Any]
) -> Dict[str, Any]:
    clim = spec["climate_faridpur"]
    # Local urban wind attenuation (Faridpur semi-urban canopy roughness alpha=0.22 -> factor ~0.52)
    v_local = clim["wind_summer_ms"] * 0.52 * setback["wind_corridor_factor"]
    cd = 0.60  # window opening discharge coefficient

    # Realistic net free windward opening area across S/SE & E operable facades:
    # Simultaneous open-window factor (0.42) * sliding sash (0.50) * stainless mosquito mesh (0.48) * interior path resistance (0.52)
    windward_glaz_m2 = ((geom["envelope"]["width_ft"] + geom["envelope"]["length_ft"] * 0.45) * 31.5) * SQFT_TO_M2 * 0.34
    a_net_inlet_m2 = windward_glaz_m2 * 0.42 * 0.50 * 0.48 * 0.52
    a_eff_wind = a_net_inlet_m2 / math.sqrt(2.0)  # balanced inlet/outlet series aperture
    cp_delta = morph["cross_vent_cp_delta"] * setback["wind_corridor_factor"]
    q_wind_m3s = cd * a_eff_wind * v_local * math.sqrt(cp_delta)

    # Stack-effect thermal buoyancy through Dry Zen Atrium / Central Canyon -> Operable Roof Skylights
    # Includes mosquito mesh porosity (0.48) on roof storm-louvered vents
    h_stack_m = morph["stack_height_ft"] * FT_TO_M
    a_throat_m2 = min(morph["atrium_area_sqft"] * 0.12, 14.0) * SQFT_TO_M2 * 0.48
    dt_stack_k = 3.0  # solar-warmed upper skylight throat vs shaded ground Dry Zen pebble court
    t_abs_k = 304.0
    q_stack_m3s = cd * a_throat_m2 * math.sqrt(2.0 * 9.81 * h_stack_m * (dt_stack_k / t_abs_k))

    # Quadrature combination (ASHRAE Fundamentals Ch. 16)
    q_total_m3s = math.sqrt(q_wind_m3s ** 2 + q_stack_m3s ** 2)
    indoor_vol_m3 = geom["areas"]["total_enclosed_sqft"] * 10.2 * (FT_TO_M ** 3)
    ach = (q_total_m3s * 3600.0) / max(1.0, indoor_vol_m3)

    # Baseline conventional dead-end boxed Bangladeshi plan (single-sided rooms, no roof skylight)
    ach_baseline = 2.3

    return {
        "status": "PASS" if ach >= 6.0 else "WARN",
        "ach_total": round(ach, 1),
        "ach_baseline_box": ach_baseline,
        "wind_flow_m3s": round(q_wind_m3s, 2),
        "stack_flow_m3s": round(q_stack_m3s, 2),
        "total_flow_m3s": round(q_total_m3s, 2),
        "local_breeze_ms": round(v_local, 2),
        "pressure_coeff_delta": round(cp_delta, 2),
        "stack_height_ft": morph["stack_height_ft"],
        "formula": "Q_w = C_d·A_eff(mesh 0.48)·v·√(ΔC_p) | Q_s = C_d·A_roof·√(2gH·ΔT/T) | ACH = 3600·√(Q_w²+Q_s²)/V",
        "inputs": f"SSE Breeze {clim['wind_summer_ms']} m/s (162°) · Mesh Porosity 48% · Corridor ×{setback['wind_corridor_factor']} · Stack H={morph['stack_height_ft']}'",
        "target": "≥ 6.0 ACH passive tropical cross-ventilation comfort threshold (vs. 2.3 ACH box)",
    }


def compute_structural_bnbc2020(
    spec: Dict[str, Any], morph: Dict[str, Any], geom: Dict[str, Any]
) -> Dict[str, Any]:
    sc = spec["structural_constants"]
    env = geom["envelope"]

    # 1. Total Seismic Weight W (kN) across 4 levels + Rooftop Pool
    area_m2_typical = (geom["areas"]["f1_enclosed_sqft"] + geom["areas"]["f2_enclosed_sqft"]) / 2.0 * SQFT_TO_M2
    w_dl_per_m2 = sc["slab_dl_kn_m2"] + sc["floor_finish_kn_m2"] + sc["partition_dl_kn_m2"]  # 7.7 kN/m2
    w_ll_seismic = 0.25 * sc["residential_ll_kn_m2"]  # BNBC 25% LL in seismic mass

    pool_area_m2 = geom["pool_ft"]["w"] * geom["pool_ft"]["l"] * SQFT_TO_M2
    pool_water_tons = round((pool_area_m2 * sc["pool_water_kn_m2"]) / 9.81, 1)
    pool_total_kn = pool_area_m2 * (sc["pool_water_kn_m2"] + sc["pool_shell_dl_kn_m2"])

    w_building_kn = (geom["areas"]["total_builtup_sqft"] * SQFT_TO_M2) * (w_dl_per_m2 + w_ll_seismic) + pool_total_kn

    # 2. BNBC 2020 Seismic Zone 2 Equivalent Static Base Shear V = Cs * W
    h_m = (10.5 * 3 + 10.0) * FT_TO_M  # 12.65 m
    t_period = 0.0466 * (h_m ** 0.9)   # BNBC concrete MRF fundamental period (~0.46 s)
    # Spectral acceleration Cs = (2/3) * Z * I * S * 2.5 / R (plateau for T in [TB, TC] on Soil SD)
    cs = (2.0 / 3.0) * sc["seismic_Z"] * sc["seismic_I"] * sc["seismic_S"] * 2.5 / sc["seismic_R"]
    base_shear_kn = cs * w_building_kn

    # 3. 6-Column Rooftop Pool Bay Deflection (Bay D-E) — Superimposed Transfer Beam + 8" Two-Way Pool Slab
    # Automatically sizes pool transfer girder (12"x22" default, upgraded to 12"x24" if span > 13 ft) to meet Δ ≤ L/480
    l_pool_short_m = min(env["pool_trans_span_max_ft"], env["pool_long_span_ft"]) * FT_TO_M
    l_beam_m = max(env["pool_trans_span_max_ft"], env["pool_long_span_ft"]) * FT_TO_M
    pool_beam_depth_in = 24 if max(env["pool_trans_span_max_ft"], env["pool_long_span_ft"]) > 13.0 else 22
    b_beam, d_beam = 305.0, pool_beam_depth_in * 25.4  # mm
    ie_beam_mm4 = 0.45 * (b_beam * (d_beam ** 3) / 12.0)
    trib_w_m = l_pool_short_m * 0.65
    w_service_n_mm = (sc["pool_water_kn_m2"] + sc["pool_shell_dl_kn_m2"] + 2.0) * trib_w_m
    l_mm = l_beam_m * 1000.0
    delta_beam_lt_mm = (2.5 / 384.0) * w_service_n_mm * (l_mm ** 4) / (sc["ec_mpa"] * ie_beam_mm4) * 2.1

    # Superimposed 8" (200mm) waterproofed two-way pool floor slab center deflection (per 1000mm strip: kN/m2 = N/mm)
    h_pool_slab_mm = 200.0
    ie_slab_mm4 = 0.35 * (1000.0 * (h_pool_slab_mm ** 3) / 12.0)
    q_slab_n_mm = (sc["pool_water_kn_m2"] + sc["pool_shell_dl_kn_m2"] + 1.5)  # kN/m2 * 1m strip = N/mm
    l_short_mm = l_pool_short_m * 1000.0
    delta_slab_lt_mm = 0.0026 * q_slab_n_mm * (l_short_mm ** 4) / (sc["ec_mpa"] * ie_slab_mm4) * 2.1

    delta_pool_lt_mm = delta_beam_lt_mm + delta_slab_lt_mm
    pool_deflection_ratio = int(round(l_mm / max(0.1, delta_pool_lt_mm), 0))
    pool_pass = pool_deflection_ratio >= sc["deflection_limit_pool_ratio"]

    # Compare against old 10-column unsplit 19'-4" span (fails L/480 crack waterproofing limit!)
    l_old_mm = 19.33 * FT_TO_M * 1000.0
    delta_old_10col_mm = (2.5 / 384.0) * (w_service_n_mm * 1.15) * (l_old_mm ** 4) / (sc["ec_mpa"] * ie_beam_mm4 * 1.25) * 2.1 + delta_slab_lt_mm * 1.75

    # 4. Sculpted Cantilever Balcony Deflection Check (Limit <= L/240)
    l_cant_mm = morph["max_cantilever_ft"] * FT_TO_M * 1000.0
    h_cant_mm = 175.0  # 7" tapered root RCC slab with top reinforcement
    ig_cant = 1000.0 * (h_cant_mm ** 3) / 12.0  # per 1m strip
    ie_cant = 0.40 * ig_cant
    w_cant_n_mm = (sc["slab_dl_kn_m2"] + 1.8 + 2.5) * 1.0  # kN/m2 per 1m width = N/mm
    delta_cant_mm = (w_cant_n_mm * (l_cant_mm ** 4)) / (8.0 * sc["ec_mpa"] * ie_cant) * 2.0
    cant_ratio = int(round(l_cant_mm / max(0.1, delta_cant_mm), 0))
    cant_pass = cant_ratio >= sc["deflection_limit_cantilever_ratio"]

    # 5. Worst-Case Factored Column Axial Load Takedown (Pool Spine Column C-D2 / C-E2)
    # Tributary area of interior pool spine column (~13.5 m2 across 4 levels + 1/4 pool load)
    a_trib_m2 = (env["width_ft"] * 0.52) * (env["pool_long_span_ft"] * 0.95) * SQFT_TO_M2
    p_dl_kn = a_trib_m2 * w_dl_per_m2 * 3.5 + pool_total_kn * 0.28
    p_ll_kn = a_trib_m2 * sc["residential_ll_kn_m2"] * 3.0
    p_u_kn = 1.2 * p_dl_kn + 1.6 * p_ll_kn

    # Column capacity phi*Pn for 12"x18" (305x457mm) tied column with 2.2% Grade 500 steel
    ag_mm2 = 305.0 * 457.0
    ast_mm2 = 0.022 * ag_mm2
    phi_pn_kn = 0.65 * 0.80 * (0.85 * sc["fc_mpa"] * (ag_mm2 - ast_mm2) + sc["fy_mpa"] * ast_mm2) / 1000.0
    col_util = round(p_u_kn / phi_pn_kn, 2)
    col_pass = col_util <= sc["max_column_utilization"]

    # Assign per-column estimated factored axial load for Structural X-Ray visualization
    for col in geom["columns"]:
        is_pool = col["grid"] in ("D", "E")
        is_spine = "Spine" in col["line"]
        factor = 1.0 if (is_pool and is_spine) else (0.78 if is_pool else (0.72 if is_spine else 0.56))
        col["pu_kn"] = round(p_u_kn * factor, 0)
        col["pu_tons"] = round((p_u_kn * factor) / 9.81, 1)
        col["util_ratio"] = round(col_util * factor, 2)
        col["status"] = "PASS" if col["util_ratio"] <= 0.80 else "WARN"

    overall_status = "PASS" if (pool_pass and cant_pass and col_pass) else "WARN"

    return {
        "status": overall_status,
        "column_count": len(geom["columns"]),
        "parking_center_columns": 0,
        "pool_water_tons": pool_water_tons,
        "seismic_zone": "Zone 2 (Z = 0.20, SMRF R = 8)",
        "seismic_period_s": round(t_period, 2),
        "seismic_cs": round(cs, 3),
        "seismic_base_shear_kn": round(base_shear_kn, 0),
        "pool_deflection_mm": round(delta_pool_lt_mm, 2),
        "pool_beam_size_in": f"12\"×{pool_beam_depth_in}\"",
        "pool_deflection_ratio": f"L/{pool_deflection_ratio}",
        "pool_deflection_ratio_num": pool_deflection_ratio,
        "old_10col_deflection_mm": round(delta_old_10col_mm, 1),
        "pool_deflection_reduction_pct": round((1.0 - delta_pool_lt_mm / max(1.0, delta_old_10col_mm)) * 100.0, 1),
        "cantilever_max_ft": morph["max_cantilever_ft"],
        "cantilever_deflection_mm": round(delta_cant_mm, 2),
        "cantilever_ratio": f"L/{cant_ratio}",
        "max_column_pu_kn": round(p_u_kn, 0),
        "max_column_pu_tons": round(p_u_kn / 9.81, 1),
        "column_capacity_kn": round(phi_pn_kn, 0),
        "column_utilization": col_util,
        "formula": "V = C_s·W (BNBC Zone 2) | Δ_pool = λ·(2.5/384)·wL⁴/(E_c·I_e) ≤ L/480 | P_u/(φP_n) ≤ 0.80",
        "inputs": f"f'c=28 MPa (4000 psi) · fy=500 MPa · {len(geom['columns'])} cols (0 in parking) · Pool {pool_water_tons}T on 6-col Bay D-E",
        "target": "Pool Δ ≤ L/480 (crack-proof) · Cantilever Δ ≤ L/240 · Column P_u/φP_n ≤ 0.80",
    }


def compute_vehicle_kinematics(spec: Dict[str, Any], geom: Dict[str, Any], setback: Dict[str, Any]) -> Dict[str, Any]:
    c1 = spec["vehicles"]["corolla_cross"]
    c2 = spec["vehicles"]["family_sedan"]
    env = geom["envelope"]

    clear_w_ft = env["parking_clear_width_ft"]
    clear_l_ft = round(env["y_grid_c_ft"] - env["y_north_grid_a_ft"], 2)
    # Front sliding gate clear opening (Plot 24'-4" minus 3'-6" wicket gate minus 2'-4" piers)
    sliding_gate_clear_ft = 18.5
    wicket_gate_ft = 3.5

    # Two cars parked side-by-side: total car body width = 5.99 + 5.84 = 11.83 ft
    total_cars_w_ft = c1["width_ft"] + c2["width_ft"]
    remaining_ft = clear_w_ft - total_cars_w_ft
    # Allocate 26% to West wall, 26% to East wall, 48% to center door-opening corridor
    side_wall_gap_in = round(remaining_ft * 0.26 * 12.0, 1)
    center_door_gap_in = round(remaining_ft * 0.48 * 12.0, 1)

    # Turning check off 8'-0" lane + front entry apron (y_a = 6.8' Pourashava or 6.0' BNBC)
    # Effective entry throat = 8.0 ft road + y_a apron
    entry_throat_ft = spec["site"]["road_width_ft"] + env["y_north_grid_a_ft"]
    # Minimum turning clearance off 8' road with 18.5' wide gate:
    # Using Ackermann outer radius R=18.3 ft entering through 18.5 ft aperture -> requires ~13.8 ft throat
    min_required_throat_ft = 13.6
    turn_margin_ft = round(entry_throat_ft - min_required_throat_ft, 2)

    # Honest status verdict
    if center_door_gap_in >= 28.0 and turn_margin_ft >= 0.8:
        status = "PASS"
        verdict = "Comfortable side-by-side parking & single-sweep entry off 8'-0\" lane"
    elif center_door_gap_in >= 20.0:
        status = "WARN"
        verdict = "Tight side-by-side door gap under Strict BNBC width — fold mirrors or stagger nose-in by 3'-0\""
    else:
        status = "FAIL"
        verdict = "Too narrow for simultaneous side-by-side doors — requires tandem layout"

    # Generate exact vehicle bay placements & entry sweep spline points for 2D SVG rendering
    car1_x = round(env["x_west_ft"] + 1.0 + side_wall_gap_in / 12.0, 2)
    car2_x = round(car1_x + c1["width_ft"] + center_door_gap_in / 12.0, 2)
    car_y = round(env["y_north_grid_a_ft"] + 1.4, 2)

    return {
        "status": status,
        "verdict": verdict,
        "clear_garage_width_ft": clear_w_ft,
        "clear_garage_depth_ft": clear_l_ft,
        "sliding_gate_ft": sliding_gate_clear_ft,
        "wicket_gate_ft": wicket_gate_ft,
        "side_wall_gap_in": side_wall_gap_in,
        "center_door_gap_in": center_door_gap_in,
        "entry_throat_ft": round(entry_throat_ft, 2),
        "turn_margin_ft": turn_margin_ft,
        "parking_layout": {
            "corolla_cross": {"x": car1_x, "y": car_y, "w": c1["width_ft"], "l": c1["length_ft"]},
            "family_sedan": {"x": car2_x, "y": car_y + (0.0 if status == "PASS" else 1.8), "w": c2["width_ft"], "l": c2["length_ft"]},
        },
        "formula": "Gap_center = 0.48·(W_clear - W_SUV - W_sedan) | Throat = W_road(8') + Apron ≥ 13.6' (R_out=18.3')",
        "inputs": f"Corolla Cross (14.6'×6.0', R=18.3') + Sedan (15.2'×5.8', R=18.8') · 18.5' Sliding Gate · {clear_w_ft}' Clear Bay",
        "target": "Center door gap ≥ 28\" & 0 center columns in Grids A–B",
    }


def compute_parametric_boq(
    spec: Dict[str, Any], morph: Dict[str, Any], geom: Dict[str, Any]
) -> Dict[str, Any]:
    rates = spec["cost_rates_bdt"]
    areas = geom["areas"]
    prem = 1.0 + morph["formwork_premium_pct"]

    # Real physical quantity takeoffs derived directly from built-up geometry
    # Concrete intensity: ~0.041 m3 per sq ft of built-up RCC frame (incl. footings, columns, beams, slabs)
    concrete_m3 = round(areas["total_builtup_sqft"] * 0.041 * (1.03 if morph["column_count"] == 14 else 1.0), 1)
    # Rebar intensity: ~4.6 kg per sq ft average (higher for wider cantilevers & pool transfer bay)
    rebar_kg_per_sqft = 4.55 + (morph["max_cantilever_ft"] - 3.0) * 0.22
    rebar_tons = round((areas["total_builtup_sqft"] * rebar_kg_per_sqft) / 1000.0, 1)

    # Phase 1: Full 4-story Pool-Ready Foundation + Plinth + UGR/Septic + GF & 1F RCC + Move-in Finishes + Front Gates
    p1_struct_sqft = areas["gf_parking_sqft"] + areas["gf_enclosed_sqft"] + areas["f1_enclosed_sqft"] + areas["total_balcony_sqft"] * 0.35
    p1_finish_sqft = areas["gf_enclosed_sqft"] + areas["f1_enclosed_sqft"]
    p1_found_lakh = rates["foundation_plinth_ugr_lakh"] * (1.04 if morph["column_count"] == 14 else 1.0)
    p1_struct_lakh = (p1_struct_sqft * rates["concrete_per_sqft_structure"] * prem) / 100000.0
    p1_finish_lakh = (p1_finish_sqft * rates["finish_standard_per_sqft"] * 0.85) / 100000.0
    p1_extras_lakh = rates["front_gates_lump_lakh"] + 1.4  # Gates + Dry Zen pebble base
    phase1_shallow_lakh = round(p1_found_lakh + p1_struct_lakh + p1_finish_lakh + p1_extras_lakh, 1)
    phase1_piled_lakh = round(phase1_shallow_lakh + rates["bored_piling_contingency_lakh"], 1)

    # Phase 2: 2F (Beds 3, 4, 5) Structure + Full Envelope/Sculpted Facade/Balconies + Pool-Ready Roof Slab
    p2_struct_sqft = areas["f2_enclosed_sqft"] + areas["total_balcony_sqft"] * 0.45 + areas["roof_enclosed_sqft"] * 0.45
    p2_lakh = round(
        (p2_struct_sqft * rates["concrete_per_sqft_structure"] * prem +
         areas["f2_enclosed_sqft"] * rates["finish_standard_per_sqft"] +
         areas["total_balcony_sqft"] * 0.5 * rates["finish_balcony_per_sqft"]) / 100000.0,
        1,
    )

    # Phase 3: Rooftop 6-Col Glass-Edge Pool + Bed 6 Sky Pavilion + Operable Roof Skylights + 6.38kW Solar Wing
    p3_lakh = round(
        (areas["roof_enclosed_sqft"] * (rates["concrete_per_sqft_structure"] * prem + rates["finish_standard_per_sqft"])) / 100000.0
        + rates["rooftop_pool_lump_lakh"]
        + spec["solar_system"]["system_cost_lakh"]
        + rates["dry_zen_skylight_lump_lakh"],
        1,
    )

    total_shallow_lakh = round(phase1_shallow_lakh + p2_lakh + p3_lakh, 1)
    total_piled_lakh = round(phase1_piled_lakh + p2_lakh + p3_lakh, 1)
    p1_variance = round(phase1_shallow_lakh - rates["phase1_target_lakh"], 1)

    return {
        "status": "PASS" if phase1_shallow_lakh <= 54.0 else "WARN",
        "concrete_m3": concrete_m3,
        "rebar_tons": rebar_tons,
        "formwork_premium_pct": round(morph["formwork_premium_pct"] * 100.0, 1),
        "phase1_shallow_lakh": phase1_shallow_lakh,
        "phase1_piled_lakh": phase1_piled_lakh,
        "phase2_lakh": p2_lakh,
        "phase3_lakh": p3_lakh,
        "total_shallow_lakh": total_shallow_lakh,
        "total_piled_lakh": total_piled_lakh,
        "phase1_target_lakh": rates["phase1_target_lakh"],
        "phase1_variance_lakh": p1_variance,
        "piling_contingency_lakh": rates["bored_piling_contingency_lakh"],
        "formula": "Cost = Σ(A_struct · R_rcc · (1+p_form)) + Σ(A_fin · R_fin) + Pool(৳11.5L) + Solar(৳6.4L) + Gates(৳3.2L)",
        "inputs": f"Faridpur 2026 rates · Concrete {concrete_m3} m³ · Grade-500 Rebar {rebar_tons} MT · Formwork +{round(morph['formwork_premium_pct']*100,1)}%",
        "target": "Phase 1 ≤ ৳54 Lakh (Shallow Mat) + transparent +৳11.5L SPT Bored Pile contingency",
    }


def compute_composite_score(
    solar: Dict[str, Any],
    thermal: Dict[str, Any],
    vent: Dict[str, Any],
    struct: Dict[str, Any],
    veh: Dict[str, Any],
    boq: Dict[str, Any],
    geom: Dict[str, Any],
) -> Dict[str, Any]:
    """Objective 0-100 multi-criteria scientific engineering score with realistic discrimination."""
    s_solar = max(50, min(98, int(round(35 + solar["west_heat_reduction_pct"] * 0.95))))
    s_thermal = max(50, min(98, int(round(32 + thermal["cooling_reduction_pct"] * 1.15))))
    s_vent = max(45, min(98, int(round(32 + vent["ach_total"] * 5.8))))
    s_struct = max(55, min(98, int(round(62 + min(26, (struct["pool_deflection_ratio_num"] - 480) * 0.085) + (0.80 - struct["column_utilization"]) * 35))))
    s_parking = 94 if veh["status"] == "PASS" else (68 if veh["status"] == "WARN" else 42)
    s_outdoor = max(50, min(98, int(round(48 + geom["areas"]["total_balcony_sqft"] * 0.088))))
    s_budget = max(45, min(98, int(round(92 - max(0.0, boq["phase1_shallow_lakh"] - 49.0) * 3.8))))

    overall = round(
        0.18 * s_solar + 0.17 * s_thermal + 0.17 * s_vent + 0.16 * s_struct + 0.12 * s_parking + 0.10 * s_outdoor + 0.10 * s_budget,
        1,
    )
    return {
        "overall": overall,
        "axes": {
            "solar_shading": s_solar,
            "thermal_ac": s_thermal,
            "airflow_ach": s_vent,
            "structural_safety": s_struct,
            "parking_kinematics": s_parking,
            "outdoor_living": s_outdoor,
            "budget_discipline": s_budget,
        },
    }


# ---------------------------------------------------------------------------
# 4. MAIN BUILD PIPELINE
# ---------------------------------------------------------------------------
def run_engine() -> None:
    spec = json.loads(SPEC_PATH.read_text(encoding="utf-8"))
    sun_paths = build_seasonal_sun_paths(spec)

    # Sanity assertions on Faridpur astronomical geometry
    jun_noon = sun_paths["jun_solstice"]["noon_altitude_deg"]
    jun_sunset = sun_paths["jun_solstice"]["sunset_azimuth_deg"]
    assert 85.0 <= jun_noon <= 90.0, f"Unexpected Jun noon alt: {jun_noon}"
    assert 290.0 <= jun_sunset <= 300.0, f"Unexpected Jun sunset az: {jun_sunset}"

    states: Dict[str, Any] = {}
    summary_matrix: List[Dict[str, Any]] = []

    for morph in spec["morphologies"]:
        for sb_id, setback in spec["setbacks"].items():
            key = f"{morph['id']}__{sb_id}"
            geom = generate_structural_and_spatial_model(spec, morph, setback)
            solar = compute_solar_and_pv(spec, morph, sun_paths)
            thermal = compute_thermal_and_ac(spec, morph, geom, solar)
            vent = compute_ventilation_physics(spec, morph, setback, geom)
            struct = compute_structural_bnbc2020(spec, morph, geom)
            veh = compute_vehicle_kinematics(spec, geom, setback)
            boq = compute_parametric_boq(spec, morph, geom)
            score = compute_composite_score(solar, thermal, vent, struct, veh, boq, geom)

            state = {
                "key": key,
                "morphology_id": morph["id"],
                "setback_id": sb_id,
                "geometry": geom,
                "physics": {
                    "solar": solar,
                    "thermal": thermal,
                    "ventilation": vent,
                    "structural": struct,
                    "vehicles": veh,
                    "boq": boq,
                },
                "score": score,
            }
            states[key] = state
            summary_matrix.append({
                "key": key,
                "code": morph["code"],
                "name": morph["name"],
                "setback": setback["short_label"],
                "enclosed_sqft": geom["areas"]["total_enclosed_sqft"],
                "balcony_sqft": geom["areas"]["total_balcony_sqft"],
                "west_heat_red_pct": solar["west_heat_reduction_pct"],
                "ac_tonnage_tr": thermal["ac_tonnage_tr"],
                "ach": vent["ach_total"],
                "pool_deflection": struct["pool_deflection_ratio"],
                "parking_gap_in": veh["center_door_gap_in"],
                "parking_status": veh["status"],
                "phase1_shallow_lakh": boq["phase1_shallow_lakh"],
                "total_shallow_lakh": boq["total_shallow_lakh"],
                "overall_score": score["overall"],
            })

    payload = {
        "meta": spec["meta"],
        "site": spec["site"],
        "climate": spec["climate_faridpur"],
        "vehicles": spec["vehicles"],
        "setbacks": spec["setbacks"],
        "morphologies": spec["morphologies"],
        "sun_paths": sun_paths,
        "states": states,
        "comparison_matrix": summary_matrix,
        "changelog": [
            {
                "version": "v3.0",
                "date": spec["meta"]["updated_iso"],
                "gate": "Gate 1 — Sculptural Massing & Building-Science Studio",
                "notes": [
                    "Archived all inconsistent v1/v2 boxy files; established Single-Source-of-Truth Python Physics Engine.",
                    "Engineered 3 radically non-boxy 3D morphologies (Fluid Solar Terraces, Cascading Wind-Scoop, Split Canyon Pavilions).",
                    "Added live Faridpur Pourashava vs. Strict BNBC 2020 setback comparison across all 6 disciplines.",
                    "Integrated interactive WebGL 3D orbit viewport with real Faridpur solar shadow scrubber, Structural X-Ray, S/SE wind streamlines, and synchronized 2D plans."
                ]
            }
        ],
    }

    OUT_WEB_DATA.parent.mkdir(parents=True, exist_ok=True)
    OUT_WEB_DATA.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    OUT_AUDIT.write_text(json.dumps({"comparison_matrix": summary_matrix}, indent=2), encoding="utf-8")

    # Print clean verification table to stdout
    print("=" * 112)
    print(f"FARIDPUR RESIDENCE STUDIO — PHYSICS ENGINE {spec['meta']['version']} VERIFIED")
    print(f"Astronomy Check (23.62N, 89.84E): Jun 21 Noon Alt = {jun_noon} deg | Jun 21 Sunset Az = {jun_sunset} deg (WNW)")
    print("=" * 112)
    header = f"{'Opt':<4} {'Morphology':<24} {'Setback':<11} {'Enc sf':>6} {'Balc':>5} {'W-Heat':>7} {'AC TR':>6} {'ACH':>5} {'Pool d':>7} {'Gap\"':>6} {'P1(L)':>6} {'Score':>6}"
    print(header)
    print("-" * 112)
    for r in summary_matrix:
        print(
            f"{r['code']:<4} {r['name']:<24} {r['setback']:<11} {r['enclosed_sqft']:>6} {r['balcony_sqft']:>5} "
            f"-{r['west_heat_red_pct']:>5.1f}% {r['ac_tonnage_tr']:>6.2f} {r['ach']:>5.1f} {r['pool_deflection']:>7} "
            f"{r['parking_gap_in']:>5.1f}\" {r['phase1_shallow_lakh']:>6.1f} {r['overall_score']:>6.1f}"
        )
    print("=" * 112)


if __name__ == "__main__":
    run_engine()
