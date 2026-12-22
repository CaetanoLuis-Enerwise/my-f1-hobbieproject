'use client';

import React from 'react';
import { Menu, Thermometer, Wind, Radio, Activity, GitBranch } from 'lucide-react';
import { NavSection } from './Sidebar';

interface HeaderProps {
  activeSection: NavSection;
  onOpenSidebar: () => void;
  onSelectSection: (section: NavSection) => void;
}

const SECTION_TITLES: Record<NavSection, { title: string; subtitle: string }> = {
  overview: { title: 'GRAND PRIX PADDOCK', subtitle: 'Pinnacle of Motorsport Engineering' },
  windtunnel: { title: '3D WEBGL AERODYNAMIC WIND TUNNEL', subtitle: 'Real-Time CFD Streamlines, Venturi Suction & Active Aero' },
  engineering: { title: 'CAR ENGINEERING & AERODYNAMICS', subtitle: 'Ground Effect, Hybrid PU & Materials' },
  history: { title: 'ICONIC ERAS & TECHNICAL REVOLUTIONS', subtitle: '1950 Front Engines to 2026 Active Aero' },
  drivers: { title: 'WORLD DRIVERS ARCHIVE', subtitle: 'Champions, Contenders & All-Time Legends' },
  circuits: { title: 'WORLD CHAMPIONSHIP CIRCUITS', subtitle: 'Track Layouts, Sectors & Aero Demands' },
  strategy: { title: 'MONTE CARLO RACE STRATEGY LAB', subtitle: '1,000-Iteration Stochastic Pit Wall & Safety Car Engine' },
  telemetry: { title: 'OPENF1 LIVE TELEMETRY DATA LAB', subtitle: 'Multi-Session FIA Qualifying ECU Comparison' },
};

export const Header: React.FC<HeaderProps> = ({
  activeSection,
  onOpenSidebar,
  onSelectSection,
}) => {
  const current = SECTION_TITLES[activeSection] || SECTION_TITLES.overview;

  return (
    <header className="sticky top-0 z-30 bg-[#090a0d]/90 backdrop-blur-md border-b border-zinc-800/80 px-4 lg:px-8 py-3.5 flex items-center justify-between">
      <div className="flex items-center space-x-4">
        {/* Mobile menu button */}
        <button
          onClick={onOpenSidebar}
          className="p-2 rounded bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white lg:hidden"
          aria-label="Open Navigation"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Section title & breadcrumb */}
        <div>
          <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-wider text-red-500 font-semibold">
            <Radio className="w-3 h-3 text-red-500 animate-pulse" />
            <span>PIT WALL COMMAND</span>
            <span className="text-zinc-600">/</span>
            <span className="text-zinc-400">{activeSection.toUpperCase()}</span>
          </div>
          <h2 className="text-base lg:text-lg font-bold text-white tracking-tight flex items-center gap-2">
            {current.title}
          </h2>
        </div>
      </div>

      {/* Quick Access Action Bar & Telemetry Tickers */}
      <div className="hidden md:flex items-center space-x-4 text-xs font-mono">
        <div className="flex items-center space-x-2">
          {activeSection !== 'windtunnel' && (
            <button
              onClick={() => onSelectSection('windtunnel')}
              className="px-2.5 py-1.5 rounded bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 hover:text-white flex items-center gap-1.5 text-[11px]"
            >
              <Wind className="w-3 h-3 text-red-500" />
              <span>3D Aero</span>
            </button>
          )}

          {activeSection !== 'strategy' && (
            <button
              onClick={() => onSelectSection('strategy')}
              className="px-2.5 py-1.5 rounded bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 hover:text-white flex items-center gap-1.5 text-[11px]"
            >
              <GitBranch className="w-3 h-3 text-amber-500" />
              <span>Strategy</span>
            </button>
          )}

          {activeSection !== 'telemetry' && (
            <button
              onClick={() => onSelectSection('telemetry')}
              className="px-2.5 py-1.5 rounded bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 hover:text-white flex items-center gap-1.5 text-[11px]"
            >
              <Activity className="w-3 h-3 text-cyan-400" />
              <span>Telemetry</span>
            </button>
          )}
        </div>

        <div className="flex items-center space-x-2 text-zinc-400 bg-zinc-900/60 px-3 py-1.5 rounded border border-zinc-800/80">
          <Thermometer className="w-3.5 h-3.5 text-amber-500" />
          <span>TRACK: <strong className="text-zinc-200">41.8°C</strong></span>
          <span className="text-zinc-600">|</span>
          <span>AIR: <strong className="text-zinc-200">27.4°C</strong></span>
        </div>

        <div className="hidden xl:flex items-center space-x-2 text-zinc-400 bg-zinc-900/60 px-3 py-1.5 rounded border border-zinc-800/80">
          <Wind className="w-3.5 h-3.5 text-cyan-400" />
          <span>WIND: <strong className="text-zinc-200">12 km/h SW</strong></span>
        </div>

        <div className="flex items-center space-x-2 px-3 py-1.5 rounded bg-emerald-950/40 border border-emerald-800/50 text-emerald-400">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
          <span className="text-[11px] font-bold tracking-wider">GREEN</span>
        </div>
      </div>
    </header>
  );
};
