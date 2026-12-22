'use client';

import React from 'react';
import {
  Gauge,
  Flame,
  Zap,
  Timer,
  Wind,
  ChevronRight,
  Shield,
  Activity,
} from 'lucide-react';
import { NavSection } from '../navigation/Sidebar';

interface HeroSectionProps {
  onNavigate: (section: NavSection) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onNavigate }) => {
  return (
    <div className="relative overflow-hidden pt-6 pb-12 lg:pt-10 lg:pb-16 border-b border-zinc-800/80">
      {/* Background motorsport grid and carbon sheen */}
      <div className="absolute inset-0 f1-grid-pattern opacity-40 pointer-events-none" />
      <div className="absolute top-0 right-0 w-96 h-96 bg-red-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Tagline Badge */}
        <div className="inline-flex items-center gap-2.5 px-3 py-1 rounded bg-zinc-900/90 border border-red-600/40 text-xs font-mono mb-6">
          <span className="w-2 h-2 rounded-full bg-red-600 animate-ping" />
          <span className="text-red-500 font-bold tracking-wider">FIA TECHNICAL DIRECTIVE TD018</span>
          <span className="text-zinc-600">|</span>
          <span className="text-zinc-400">GROUND EFFECT & HYBRID ERA</span>
        </div>

        {/* Main Title */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-6">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black uppercase tracking-tight text-white leading-[1.05]">
              The Apex of{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-red-600 to-amber-500">
                Speed, Data
              </span>{' '}
              & Human Limits
            </h1>
            <p className="text-base sm:text-lg text-zinc-400 max-w-2xl font-normal leading-relaxed">
              Formula 1 is not merely motorsport—it is an unforgiving proving ground where milliseconds
              are extracted through Computational Fluid Dynamics, 50%+ thermal efficiency hybrid powertrains,
              and strategic pit-wall game theory.
            </p>

            {/* Quick interactive action buttons */}
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                onClick={() => onNavigate('windtunnel')}
                className="px-5 py-3 rounded bg-red-600 hover:bg-red-500 text-white font-semibold text-xs tracking-wider uppercase transition-all duration-150 flex items-center gap-2 shadow-lg shadow-red-950/50 hover:shadow-red-900/60"
              >
                <Wind className="w-4 h-4" />
                <span>Launch 3D Wind Tunnel</span>
                <ChevronRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => onNavigate('telemetry')}
                className="px-5 py-3 rounded bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-700/80 hover:border-zinc-500 font-semibold text-xs tracking-wider uppercase transition-all duration-150 flex items-center gap-2"
              >
                <Activity className="w-4 h-4 text-cyan-400" />
                <span>OpenF1 Live Telemetry</span>
              </button>

              <button
                onClick={() => onNavigate('strategy')}
                className="px-5 py-3 rounded bg-zinc-950 hover:bg-zinc-900 text-zinc-300 border border-zinc-800 hover:border-zinc-700 font-semibold text-xs tracking-wider uppercase transition-all duration-150 flex items-center gap-2"
              >
                <Gauge className="w-4 h-4 text-amber-400" />
                <span>Monte Carlo Strategy</span>
              </button>
            </div>
          </div>

          {/* Interactive Car Visual Blueprint Card */}
          <div className="lg:col-span-5">
            <div className="p-6 rounded-lg bg-zinc-950/80 border border-zinc-800 relative overflow-hidden group shadow-2xl">
              <div className="flex items-center justify-between text-xs font-mono text-zinc-400 mb-4 pb-3 border-b border-zinc-800/80">
                <span className="flex items-center gap-2 text-zinc-300 font-bold">
                  <Gauge className="w-4 h-4 text-red-500" />
                  CHASSIS SPEC // 2024–2026
                </span>
                <span className="text-red-500 bg-red-950/40 px-2 py-0.5 rounded border border-red-800/40 text-[10px]">
                  HOMOLOGATED
                </span>
              </div>

              {/* Schematic Car SVG Wireframe with animated vortex lines */}
              <div className="relative py-4 flex items-center justify-center">
                <svg
                  viewBox="0 0 420 180"
                  className="w-full h-auto max-h-52 drop-shadow-md"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  {/* Subtle Grid behind car */}
                  <line x1="20" y1="90" x2="400" y2="90" stroke="#27272a" strokeDasharray="4 4" strokeWidth="0.8" />
                  <line x1="90" y1="20" x2="90" y2="160" stroke="#27272a" strokeDasharray="4 4" strokeWidth="0.8" />
                  <line x1="330" y1="20" x2="330" y2="160" stroke="#27272a" strokeDasharray="4 4" strokeWidth="0.8" />

                  {/* Aerodynamic streamline rays */}
                  <path d="M 10,60 Q 90,50 140,75 T 260,80 T 410,50" stroke="#e10600" strokeWidth="1.2" strokeOpacity="0.7" strokeDasharray="6 3" />
                  <path d="M 10,120 Q 90,130 140,105 T 260,100 T 410,130" stroke="#06b6d4" strokeWidth="1.2" strokeOpacity="0.7" strokeDasharray="6 3" />

                  {/* Top-down outline of modern F1 ground effect car */}
                  {/* Front Wing Assembly */}
                  <path d="M 40,55 L 75,55 L 75,125 L 40,125 Q 32,90 40,55 Z" fill="#18181b" stroke="#52525b" strokeWidth="1.5" />
                  <path d="M 28,50 L 52,50 L 48,130 L 28,130" stroke="#e10600" strokeWidth="2" />
                  {/* Nose cone & Cockpit */}
                  <path d="M 75,82 L 140,78 L 190,70 L 230,70 L 260,78 L 330,82 L 350,86 L 350,94 L 330,98 L 260,102 L 230,110 L 190,110 L 140,102 L 75,98 Z" fill="#18181b" stroke="#a1a1aa" strokeWidth="1.5" />
                  {/* Halo structure */}
                  <path d="M 185,90 L 205,82 L 225,82 L 225,98 L 205,98 Z" stroke="#38bdf8" strokeWidth="1.5" fill="#0369a1" fillOpacity="0.4" />
                  {/* Sidepods & Venturi Inlets */}
                  <path d="M 170,58 L 200,55 L 260,60 L 300,75 L 300,105 L 260,120 L 200,125 L 170,122 Z" fill="#09090b" stroke="#71717a" strokeWidth="1.5" />
                  {/* Front Wheels (Left & Right) */}
                  <rect x="75" y="30" width="46" height="22" rx="3" fill="#27272a" stroke="#ef4444" strokeWidth="1.5" />
                  <rect x="75" y="128" width="46" height="22" rx="3" fill="#27272a" stroke="#ef4444" strokeWidth="1.5" />
                  {/* Rear Wheels (Left & Right) */}
                  <rect x="305" y="24" width="54" height="26" rx="3" fill="#27272a" stroke="#ef4444" strokeWidth="1.5" />
                  <rect x="305" y="130" width="54" height="26" rx="3" fill="#27272a" stroke="#ef4444" strokeWidth="1.5" />
                  {/* Rear Wing & DRS */}
                  <path d="M 360,40 L 385,40 L 385,140 L 360,140 Z" fill="#18181b" stroke="#e10600" strokeWidth="2" />
                  <line x1="360" y1="90" x2="385" y2="90" stroke="#f59e0b" strokeWidth="2" strokeDasharray="2 2" />

                  {/* Interactive Hotspots */}
                  <g className="cursor-pointer" onClick={() => onNavigate('engineering')}>
                    <circle cx="50" cy="50" r="5" fill="#e10600" className="animate-pulse" />
                    <circle cx="50" cy="50" r="9" stroke="#e10600" strokeWidth="1" strokeDasharray="2 2" />
                  </g>
                  <g className="cursor-pointer" onClick={() => onNavigate('engineering')}>
                    <circle cx="205" cy="90" r="5" fill="#38bdf8" className="animate-pulse" />
                    <circle cx="205" cy="90" r="9" stroke="#38bdf8" strokeWidth="1" strokeDasharray="2 2" />
                  </g>
                  <g className="cursor-pointer" onClick={() => onNavigate('engineering')}>
                    <circle cx="240" cy="62" r="5" fill="#10b981" className="animate-pulse" />
                    <circle cx="240" cy="62" r="9" stroke="#10b981" strokeWidth="1" strokeDasharray="2 2" />
                  </g>
                  <g className="cursor-pointer" onClick={() => onNavigate('engineering')}>
                    <circle cx="375" cy="90" r="5" fill="#f59e0b" className="animate-pulse" />
                    <circle cx="375" cy="90" r="9" stroke="#f59e0b" strokeWidth="1" strokeDasharray="2 2" />
                  </g>
                </svg>
              </div>

              {/* Hotspot legend */}
              <div className="grid grid-cols-2 gap-2 text-[11px] font-mono pt-3 border-t border-zinc-800/80">
                <button
                  onClick={() => onNavigate('engineering')}
                  className="flex items-center gap-1.5 text-zinc-400 hover:text-white text-left transition-colors"
                >
                  <span className="w-2 h-2 rounded-full bg-red-500" />
                  <span>Front Outwash Flaps</span>
                </button>
                <button
                  onClick={() => onNavigate('engineering')}
                  className="flex items-center gap-1.5 text-zinc-400 hover:text-white text-left transition-colors"
                >
                  <span className="w-2 h-2 rounded-full bg-sky-400" />
                  <span>Titanium Halo (125kN)</span>
                </button>
                <button
                  onClick={() => onNavigate('engineering')}
                  className="flex items-center gap-1.5 text-zinc-400 hover:text-white text-left transition-colors"
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  <span>Venturi Floor Entry</span>
                </button>
                <button
                  onClick={() => onNavigate('engineering')}
                  className="flex items-center gap-1.5 text-zinc-400 hover:text-white text-left transition-colors"
                >
                  <span className="w-2 h-2 rounded-full bg-amber-400" />
                  <span>Hydraulic DRS Flap</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Telemetry Metric Cards Grid */}
        <div className="mt-12 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 lg:gap-4">
          <div className="p-4 rounded-lg bg-zinc-950/70 border border-zinc-800 hover:border-zinc-700 transition-colors">
            <div className="flex items-center justify-between text-zinc-400 text-xs font-mono mb-1">
              <span>POWER OUTPUT</span>
              <Zap className="w-3.5 h-3.5 text-amber-500" />
            </div>
            <div className="text-2xl font-black text-white font-mono tracking-tight">
              1,050<span className="text-xs text-red-500 ml-1">BHP</span>
            </div>
            <div className="text-[11px] text-zinc-400 mt-1">ICE (600V) + 120kW MGU-K</div>
          </div>

          <div className="p-4 rounded-lg bg-zinc-950/70 border border-zinc-800 hover:border-zinc-700 transition-colors">
            <div className="flex items-center justify-between text-zinc-400 text-xs font-mono mb-1">
              <span>LATERAL GRIP</span>
              <Gauge className="w-3.5 h-3.5 text-red-500" />
            </div>
            <div className="text-2xl font-black text-white font-mono tracking-tight">
              5.8<span className="text-xs text-red-500 ml-1">G</span>
            </div>
            <div className="text-[11px] text-zinc-400 mt-1">Peak in Copse & Pouhon</div>
          </div>

          <div className="p-4 rounded-lg bg-zinc-950/70 border border-zinc-800 hover:border-zinc-700 transition-colors">
            <div className="flex items-center justify-between text-zinc-400 text-xs font-mono mb-1">
              <span>RECORD PIT STOP</span>
              <Timer className="w-3.5 h-3.5 text-cyan-400" />
            </div>
            <div className="text-2xl font-black text-white font-mono tracking-tight">
              1.80<span className="text-xs text-red-500 ml-1">SEC</span>
            </div>
            <div className="text-[11px] text-zinc-400 mt-1">McLaren Qatar 2023</div>
          </div>

          <div className="p-4 rounded-lg bg-zinc-950/70 border border-zinc-800 hover:border-zinc-700 transition-colors">
            <div className="flex items-center justify-between text-zinc-400 text-xs font-mono mb-1">
              <span>RECORD TRAP SPEED</span>
              <Flame className="w-3.5 h-3.5 text-orange-500" />
            </div>
            <div className="text-2xl font-black text-white font-mono tracking-tight">
              378.0<span className="text-xs text-red-500 ml-1">KM/H</span>
            </div>
            <div className="text-[11px] text-zinc-400 mt-1">Bottas Baku 2016 (Williams)</div>
          </div>

          <div className="p-4 rounded-lg bg-zinc-950/70 border border-zinc-800 hover:border-zinc-700 transition-colors col-span-2 md:col-span-1">
            <div className="flex items-center justify-between text-zinc-400 text-xs font-mono mb-1">
              <span>THERMAL EFFICIENCY</span>
              <Shield className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <div className="text-2xl font-black text-white font-mono tracking-tight">
              &gt;52<span className="text-xs text-red-500 ml-1">%</span>
            </div>
            <div className="text-[11px] text-zinc-400 mt-1">World record thermodynamic ICE</div>
          </div>
        </div>
      </div>
    </div>
  );
};
