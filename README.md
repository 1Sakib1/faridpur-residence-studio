# Terracotta Courtyard Villa · Faridpur Architecture Studio (`v5.0`)

**Realistic, Achievable Bangladeshi Tropical Modernism + 8 Cohesive Hyper-Realistic Photographs + Faridpur Site Research Atlas + Interactive PBR 3D Studio** for a 3.01-decimal (`24'-4" × 52'-0"/55'-8"`) North-facing plot in Chunaghata / Guhalakshmipur, Faridpur, Bangladesh (`23.618° N, 89.842° E`).

🌐 **Live Studio Home Page:** [https://1Sakib1.github.io/faridpur-residence-studio/](https://1Sakib1.github.io/faridpur-residence-studio/)  
📸 **8-Photo Hyper-Realistic Gallery:** [https://1Sakib1.github.io/faridpur-residence-studio/?tab=gallery](https://1Sakib1.github.io/faridpur-residence-studio/?tab=gallery)  
🧭 **Faridpur Site Research Atlas:** [https://1Sakib1.github.io/faridpur-residence-studio/?tab=research](https://1Sakib1.github.io/faridpur-residence-studio/?tab=research)  
🛣️ **3D Studio · Connecting Main Road View:** [https://1Sakib1.github.io/faridpur-residence-studio/?tab=3d&cam=mainroad](https://1Sakib1.github.io/faridpur-residence-studio/?tab=3d&cam=mainroad)

---

## Single-Source-of-Truth (SSOT) Engineering Workflow

Zero stale renders or disconnected drawings. Every 3D massing, 2D floor plan, structural load check, thermal cooling estimate, and Taka cost figure is generated mathematically from one specification:

```text
spec/design_spec.json   ──▶   engine/physics_engine.py   ──▶   web/src/data/studio_data.json   ──▶   docs/ (GitHub Pages)
   (Parameters)                (6 Building-Science Models)          (Synchronized SSOT)                (Interactive 3D/2D Web App)
```

### What Is Engineered in Gate 1 (`v3.0`)
1. **3 Radically Non-Boxy Sculptural 3D Morphologies** (instantly comparable in 3D):
   - **Option A · Fluid Solar Terraces:** Continuous sinusoidal curved RCC slab ribbons, undulating West terracotta wave-fins, curved-front glass-edge infinity pool, elliptical roof skylight.
   - **Option B · Cascading Wind-Scoop:** Asymmetrically shifted & chamfered stepped volumes carving a double-height East hanging sky-garden beneath an upward-tilted butterfly wind-scoop solar roof.
   - **Option C · Split Canyon Pavilions:** Twin front & rear pavilions separated by a `9'-6"` full-height open thermal canyon linked by diagonal floating glass-and-teak sky-bridges.
2. **Live Setback Baseline Toggle:** Compares **Faridpur Pourashava** vs. **Strict BNBC 2020** setbacks scientifically across enclosed area, 2-car door gap, airflow `ACH`, and Phase 1 cost.
3. **6 Auditable Building-Science & Engineering Engines (`engine/physics_engine.py`):**
   - **Astronomical Solar Geometry (`23.62° N, 89.84° E`):** Live Three.js sun/shadow simulator + 6.38 kW Bifacial Solar-Wing monthly yield.
   - **ASHRAE Envelope Thermal & AC Cooling Load:** Unshaded brick box vs. engineered Low-E/shaded envelope (TR & monthly BDT bill).
   - **Monsoon Cross-Flow & Stack Ventilation:** S/SE `162°` prevailing breeze + stack buoyancy accounting for Bangladesh 48%-porosity mosquito mesh.
   - **BNBC 2020 Seismic Zone 2 & ACI 318 Structural Check:** 13/14-column hybrid frame (0 center columns in Parking Grids A–B), 6-column rooftop pool deflection (`Δ ≤ L/480` crack limit), cantilever deflection, and column axial utilization.
   - **Ackermann Vehicle Swept-Path Kinematics:** Toyota Corolla Cross + Family Sedan entry off the `8'-0"` North lane through the `18'-6"` telescopic sliding gate + `3'-6"` East wicket gate.
   - **Parametric 3-Phase Taka BOQ:** Quantity-derived Phase 1 (~৳50L target) / Phase 2 / Phase 3 costs with explicit **Shallow Mat vs. Alluvial Bored Pile (+৳11.5L SPT contingency)** toggle.

---

## Local Rebuild Commands

```bash
# 1. Recompute all 6 physics models from spec/design_spec.json
python engine/physics_engine.py

# 2. Build production web studio into docs/
cd web && npm install && npm run build
```
