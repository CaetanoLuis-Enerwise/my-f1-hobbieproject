# F1 — The Greatest Project Ever

An interactive, dark motorsport engineering and telemetry web platform built with **Next.js 15 App Router**, **TypeScript**, **Tailwind CSS**, **Three.js (WebGL)**, and the **OpenF1 Live API**.

## Key Modules

1. **Interactive 3D WebGL Aerodynamic Wind Tunnel**
   - Procedural 3D ground-effect Formula 1 car with articulating multi-element front wing, Grade 5 Titanium Halo, Venturi underfloor, and movable rear DRS / **2026 X-Mode Active Aero** wing.
   - Real-time CFD streamlines, rear wingtip vortices, underfloor pressure heatmap, and CAD wireframe toggle.
   - Live aerodynamic force equations ($F = \frac{1}{2}\rho v^2 C A$) calculating downforce (kg/kN), drag, L/D efficiency, aero balance, Vmax estimate, and physical Venturi floor-stall porpoising oscillation.

2. **OpenF1 Live Telemetry Data Lab (`/api/telemetry`)**
   - Streams verified FIA qualifying telemetry across 6 iconic 2024 Grands Prix (Silverstone, Monza, Monaco, Spa, Suzuka, Singapore) for head-to-head driver comparisons.
   - 5 interactive scrubbable channels: Speed Trace + shaded DRS zones, dual Throttle/Brake traces, Engine RPM & Gear staircase, Continuous Lap Time Delta, and Pirelli Tyre Degradation model.
   - Includes 30-minute caching, HTTP 429 retry resilience, and a clearly labelled calibrated offline fallback.

3. **1,000-Iteration Monte Carlo Race Strategy Engine**
   - Configure 1-stop or 2-stop strategies with compound allocation, pit-window sliders, driver pace modes, and FIA Article 30.5.n two-compound validation.
   - Runs 1,000 stochastic race simulations modeling circuit-specific Safety Car & VSC probabilities, pit-stop execution variance, and rejoin traffic with P10/P50/P90 intervals, win probability, distribution histogram, and lap-by-lap pace evolution.

4. **Car Engineering Explorer, Iconic Eras Timeline (1950–2026+), Drivers Grid & Circuit Atlas**
   - Categorized F1 subsystem schematics, 8 historical technical eras, searchable driver archive with verified career stats, and filtered FIA Grade 1 circuits with custom SVG track maps.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Production Build

```bash
npm run build
npm run start
```
