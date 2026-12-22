'use client';

import React from 'react';
import {
  Gauge,
  Cpu,
  History,
  Users,
  Flag,
  GitBranch,
  Activity,
  Wind,
  Zap,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';

export type NavSection =
  | 'overview'
  | 'windtunnel'
  | 'engineering'
  | 'history'
  | 'drivers'
  | 'circuits'
  | 'strategy'
  | 'telemetry';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  isOpen: boolean;
  onClose: () => void;
}

const NAV_ITEMS: { id: NavSection; label: string; icon: React.ElementType; sub: string }[] = [
  { id: 'overview', label: 'Mission Control', icon: Gauge, sub: 'Paddock Overview' },
  { id: 'windtunnel', label: '3D Aero Wind Tunnel', icon: Wind, sub: 'WebGL CFD & X-Mode' },
  { id: 'telemetry', label: 'OpenF1 Telemetry Lab', icon: Activity, sub: 'Live FIA ECU Data' },
  { id: 'strategy', label: 'Monte Carlo Strategy', icon: GitBranch, sub: '1,000-Sim Pit Wall' },
  { id: 'engineering', label: 'Car Engineering', icon: Cpu, sub: 'Aero & Power Units' },
  { id: 'history', label: 'Iconic Eras', icon: History, sub: '1950 to 2026+' },
  { id: 'drivers', label: 'Drivers Grid', icon: Users, sub: 'Champions & Legends' },
  { id: 'circuits', label: 'Circuit Atlas', icon: Flag, sub: 'Tracks & Corners' },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onSelectSection,
  isOpen,
  onClose,
}) => {
  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/80 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-72 bg-[#090a0d] border-r border-zinc-800/80 flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="p-5 border-b border-zinc-800/80 flex items-center justify-between bg-zinc-950/60">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded bg-[#E10600] flex items-center justify-center font-black tracking-tighter text-white text-lg shadow-lg shadow-red-950/40">
              F1
            </div>
            <div>
              <div className="text-xs uppercase font-mono tracking-widest text-red-500 font-semibold flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                Grand Prix Lab
              </div>
              <h1 className="text-sm font-bold tracking-tight text-white uppercase font-sans">
                The Greatest Project
              </h1>
            </div>
          </div>
        </div>

        {/* Live Telemetry Ping Box */}
        <div className="px-5 py-3 border-b border-zinc-800/60 bg-[#0c0d12]">
          <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400">
            <span className="flex items-center gap-1.5 text-emerald-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
              TELEMETRY LIVE
            </span>
            <span className="text-zinc-500">2026 REG PROTOCOL</span>
          </div>
          <div className="mt-1 text-[11px] text-zinc-300 font-mono flex items-center justify-between">
            <span>FEED LATENCY:</span>
            <span className="text-zinc-200">12 ms</span>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          <div className="px-3 py-2 text-[10px] font-mono uppercase tracking-wider text-zinc-400">
            System Modules
          </div>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onSelectSection(item.id);
                  onClose();
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded text-left transition-all duration-150 group border ${
                  isActive
                    ? 'bg-zinc-900/90 text-white border-red-600/60 shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/40 border-transparent'
                }`}
              >
                <div className="flex items-center space-x-3 min-w-0">
                  <div
                    className={`p-1.5 rounded ${
                      isActive
                        ? 'bg-red-600 text-white shadow-sm shadow-red-600/30'
                        : 'bg-zinc-900 text-zinc-400 group-hover:text-zinc-200'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="truncate">
                    <div
                      className={`text-xs font-semibold tracking-wide ${
                        isActive ? 'text-white' : 'text-zinc-300 group-hover:text-white'
                      }`}
                    >
                      {item.label}
                    </div>
                    <div className="text-[10px] text-zinc-400 font-mono truncate">
                      {item.sub}
                    </div>
                  </div>
                </div>
                {isActive ? (
                  <span className="w-1.5 h-4 bg-red-600 rounded-full" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5 text-zinc-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Technical Footer Box */}
        <div className="p-4 border-t border-zinc-800/80 bg-zinc-950/80">
          <div className="p-2.5 rounded bg-zinc-900/60 border border-zinc-800 text-[11px] font-mono text-zinc-400 space-y-1">
            <div className="flex items-center justify-between text-zinc-300">
              <span className="flex items-center gap-1 text-red-500 font-semibold">
                <Zap className="w-3 h-3 text-red-500" /> FIA SPEC
              </span>
              <span className="text-[10px] text-zinc-400">STAGE 01</span>
            </div>
            <p className="text-[10px] text-zinc-400 leading-tight">
              Calibrated for Next.js App Router & precision telemetry simulation.
            </p>
          </div>
          <div className="mt-3 flex items-center justify-between text-[10px] text-zinc-400 font-mono">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-emerald-400" /> SECURE GRID
            </span>
            <span>VER. 2026.1</span>
          </div>
        </div>
      </aside>
    </>
  );
};
