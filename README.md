# The Monsoon Wave Residence · Faridpur (`v9.0`)

Interactive 3D architectural studio, flaw-audited 2D floor plans, building-science physics audit, and Faridpur Site Research Atlas for a **3.01-decimal (`24'-4" × 52'-0"/55'-8"`)** North-facing duplex residence in **Chunaghata / Guhalakshmipur, Faridpur, Bangladesh (`23.618°N, 89.842°E`)**.

- **Live Studio:** https://1sakib1.github.io/faridpur-residence-studio/

## Key `v9.0` Engineering & Architectural Breakthroughs
1. **Zero Wasted Space — Reclaimed Full `2F` Floor Plate (`3,075 sf` Enclosed + `794 sf` Terraces):** Eliminated the wasted `152 sf` hollow void to deliver **6 genuinely spacious bedrooms (`171–302 sf`)**, **6 realistic `46–52 sf` bathrooms** stacked on one West plumbing core, and a continuous **`600 sf` 1F Living / `75"` TV / Dining / `11'` Show Kitchen great room**.
2. **Extended `5'-6"` Aesthetic Curved Front Terraces:** Sweeping Bezier-curved front terraces (`117 sf` envelope per floor, strictly inside the `0'-0"` North property line) with haunched `12"×18"` cantilever ribs (`L/348` BNBC PASS), illuminated Burma-teak curved soffits, frameless bronze-glass rails, outdoor teak lounge seating & lush tropical ferns hugging the 60-course brick wave.
3. **Uncongested Ground Floor Arrival (`246 sf` Grand Reception Foyer):** Dedicated `3'-10"` East tropical stepping-stone garden promenade separated from the honest `17'-6"` 2-car carport (`36.1"` verified center door gap, `0` walkway overlap) by a vertical teak slat screen leading straight into the Reception Foyer and aligned staircase.
4. **100% Vertically Aligned `4'-0"` Straight Ribbon/Harp Staircase + `30'-0"` West Window:** Exact `18` risers @ `7.0"`, `17` treads @ `10.0"` (`14'-2"` BNBC run, `35°` pitch) aligned identically across `GF`, `1F`, `2F`, and `3F` with automated Python integrity assertions.
5. **Mathematically Optimal `20°` True-South Shadow-Free Solar-Wing:** `11 × 580W` bifacial panels yielding **`9,826 kWh/yr` (`৳1.10L/yr`)** with `0.0%` OHT shading (beating V-butterfly by `+11.1%` and North-facing by `+29.4%`).
6. **Smartphone-First Responsive Web Studio:** Audited at `390×844` mobile viewport with zero horizontal overflow, compact header, fixed 1-thumb bottom navigation dock, and unobstructed touch-orbit 3D viewport.

## Single Source of Truth Pipeline
```bash
python engine/physics_engine.py   # Computes studio_data.json + enforces mathematical integrity assertions
cd web && npm run build           # Compiles production static site into docs/ for GitHub Pages
```
