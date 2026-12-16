import { UnitSystem } from '../types/studio';

export const FT_TO_M = 0.3048;
export const SQFT_TO_M2 = 0.09290304;
export const IN_TO_MM = 25.4;

/** Formats feet as exact feet-inches (e.g. 24'-4") in Imperial or meters (e.g. 7.42 m) in Metric */
export function fmtLen(ft: number, unit: UnitSystem, compact = false): string {
  if (unit === 'metric') {
    return `${(ft * FT_TO_M).toFixed(2)} m`;
  }
  if (compact) {
    return `${ft.toFixed(1)}'`;
  }
  const totalIn = Math.round(ft * 12);
  const f = Math.floor(totalIn / 12);
  const i = totalIn % 12;
  return `${f}'-${i}"`;
}

/** Formats square feet as sf or m² */
export function fmtArea(sqft: number, unit: UnitSystem): string {
  if (unit === 'metric') {
    return `${(sqft * SQFT_TO_M2).toFixed(1)} m²`;
  }
  return `${Math.round(sqft).toLocaleString()} sf`;
}

/** Formats inches as inches (36.1") or millimeters (917 mm) */
export function fmtGapIn(inches: number, unit: UnitSystem): string {
  if (unit === 'metric') {
    return `${Math.round(inches * IN_TO_MM)} mm`;
  }
  return `${inches}"`;
}

/** Formats structural column size [b_in, h_in] as 10"×15" or 254×381 mm */
export function fmtColSize(sizeIn: [number, number], unit: UnitSystem): string {
  if (unit === 'metric') {
    return `${Math.round(sizeIn[0] * IN_TO_MM)}×${Math.round(sizeIn[1] * IN_TO_MM)} mm`;
  }
  return `${sizeIn[0]}"×${sizeIn[1]}"`;
}
