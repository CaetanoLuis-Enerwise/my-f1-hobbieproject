'use client';

import React, { useState } from 'react';
import { Sidebar, NavSection } from '@/components/navigation/Sidebar';
import { Header } from '@/components/navigation/Header';
import { HeroSection } from '@/components/hero/HeroSection';
import { EngineeringExplorer } from '@/components/engineering/EngineeringExplorer';
import { HistoryTimeline } from '@/components/history/HistoryTimeline';
import { DriversDirectory } from '@/components/drivers/DriversDirectory';
import { CircuitsDirectory } from '@/components/circuits/CircuitsDirectory';
import { StrategySimulator } from '@/components/strategy/StrategySimulator';
import { TelemetryDashboard } from '@/components/dashboard/TelemetryDashboard';
import { WindTunnel3D } from '@/components/aerodynamics/WindTunnel3D';
import {
  Cpu,
  History,
  Users,
  Flag,
  GitBranch,
  Activity,
  Wind,
  ArrowRight,
  ShieldCheck,
  Radio,
} from 'lucide-react';

export default function Home() {
  const [activeSection, setActiveSection] = useState<NavSection>('overview');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const navigateTo = (section: NavSection) => {
    setActiveSection(section);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-[#070709] text-zinc-100 flex">
      {/* Sidebar Navigation */}
      <Sidebar
        activeSection={activeSection}
        onSelectSection={(section) => navigateTo(section)}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-72 flex flex-col min-w-0">
        {/* Top Control Header */}
        <Header
          activeSection={activeSection}
          onOpenSidebar={() => setIsSidebarOpen(true)}
          onSelectSection={(section) => navigateTo(section)}
        />

        {activeSection !== 'overview' && (
          <div className="bg-zinc-950/90 border-b border-zinc-800 px-4 sm:px-8 py-2.5 flex items-center justify-between font-mono text-xs">
            <button
              onClick={() => navigateTo('overview')}
              className="inline-flex items-center gap-2 text-zinc-400 hover:text-white transition-colors group"
            >
              <span className="px-1.5 py-0.5 rounded bg-zinc-900 border border-zinc-800 group-hover:border-red-500 text-red-500 font-bold">
                ←
              </span>
              <span>MISSION CONTROL OVERVIEW</span>
            </button>
            <div className="text-[11px] text-zinc-500 uppercase hidden sm:block">
              ACTIVE SUBSYSTEM // {activeSection.toUpperCase()}
            </div>
          </div>
        )}

        <main className="flex-1">
          {activeSection === 'overview' && (
            <div>
              {/* Cinematic Hero */}
              <HeroSection onNavigate={(section) => navigateTo(section)} />

              {/* Paddock Command Modules Grid */}
              <section className="py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between mb-6 pb-3 border-b border-zinc-800">
                  <div>
                    <div className="text-xs font-mono uppercase text-red-500 font-bold flex items-center gap-1.5">
                      <Radio className="w-3.5 h-3.5 animate-pulse" />
                      PADDOCK WORKSPACE HUB
                    </div>
                    <h2 className="text-xl font-black uppercase text-white tracking-tight">
                      Platform Exploration Modules
                    </h2>
                  </div>
                  <span className="text-xs font-mono text-zinc-500 hidden sm:inline">
                    SELECT A SUBSYSTEM TO DRILL DOWN
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {/* Module 0: 3D WebGL Wind Tunnel */}
                  <div
                    onClick={() => navigateTo('windtunnel')}
                    className="p-5 rounded-xl bg-zinc-950/90 border border-red-700/50 hover:border-red-500 transition-all cursor-pointer group flex flex-col justify-between md:col-span-2 lg:col-span-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 font-mono text-xs text-red-400 mb-2">
                          <div className="p-2 rounded bg-red-950/70 border border-red-700/60 text-red-400">
                            <Wind className="w-4 h-4" />
                          </div>
                          <span className="font-bold uppercase tracking-wider">NEW // INTERACTIVE 3D WEBGL CFD</span>
                        </div>
                        <h3 className="text-xl font-black text-white uppercase group-hover:text-red-400 transition-colors">
                          3D Aerodynamic Wind Tunnel & Active Aero Simulator
                        </h3>
                        <p className="text-xs text-zinc-400 mt-1.5 max-w-3xl leading-relaxed">
                          Orbit a procedural 3D ground-effect Formula 1 car, tune front/rear wing angles and floor ride height, toggle 2026 X-Mode active aero, inspect real-time Cl/Cd downforce-vs-drag ratios, and observe live Venturi floor stall porpoising.
                        </p>
                      </div>
                      <div className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-red-600 group-hover:bg-red-500 text-white font-mono text-xs font-bold whitespace-nowrap self-start sm:self-center">
                        <span>ENTER WIND TUNNEL</span>
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                      </div>
                    </div>
                  </div>

                  {/* Module 1: Car Engineering */}
                  <div
                    onClick={() => navigateTo('engineering')}
                    className="p-5 rounded-xl bg-zinc-950/80 border border-zinc-800/90 hover:border-red-600/60 transition-all cursor-pointer group flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between font-mono text-xs text-zinc-400 mb-3">
                        <div className="p-2 rounded bg-zinc-900 border border-zinc-800 text-red-500">
                          <Cpu className="w-4 h-4" />
                        </div>
                        <span className="text-[10px] text-zinc-500">9 SUBSYSTEMS</span>
                      </div>
                      <h3 className="text-lg font-bold text-white uppercase group-hover:text-red-400 transition-colors">
                        Car Engineering Explorer
                      </h3>
                      <p className="text-xs text-zinc-400 mt-2 line-clamp-3 leading-relaxed">
                        Venturi ground effect tunnels, 1.6L 50% thermal efficiency hybrid power units, titanium Halo crash structures, and 2026 active aerodynamics.
                      </p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-zinc-800/80 flex items-center justify-between text-xs font-mono text-zinc-400 group-hover:text-red-400">
                      <span>OPEN SCHEMATICS</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                    </div>
                  </div>

                  {/* Module 2: Strategy Lab */}
                  <div
                    onClick={() => navigateTo('strategy')}
                    className="p-5 rounded-xl bg-zinc-950/80 border border-zinc-800/90 hover:border-red-600/60 transition-all cursor-pointer group flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between font-mono text-xs text-zinc-400 mb-3">
                        <div className="p-2 rounded bg-zinc-900 border border-zinc-800 text-amber-500">
                          <GitBranch className="w-4 h-4" />
                        </div>
                        <span className="text-[10px] text-amber-500">INTERACTIVE CALC</span>
                      </div>
                      <h3 className="text-lg font-bold text-white uppercase group-hover:text-amber-400 transition-colors">
                        Race Strategy Simulator
                      </h3>
                      <p className="text-xs text-zinc-400 mt-2 line-clamp-3 leading-relaxed">
                        Pit stop window sliders, compound thermal degradation physics, undercut delta estimators, and Virtual Safety Car neutralizations.
                      </p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-zinc-800/80 flex items-center justify-between text-xs font-mono text-zinc-400 group-hover:text-amber-400">
                      <span>CALCULATE STRATEGY</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                    </div>
                  </div>

                  {/* Module 3: Telemetry Dashboard */}
                  <div
                    onClick={() => navigateTo('telemetry')}
                    className="p-5 rounded-xl bg-zinc-950/80 border border-zinc-800/90 hover:border-red-600/60 transition-all cursor-pointer group flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between font-mono text-xs text-zinc-400 mb-3">
                        <div className="p-2 rounded bg-zinc-900 border border-zinc-800 text-cyan-400">
                          <Activity className="w-4 h-4" />
                        </div>
                        <span className="text-[10px] text-cyan-400">100 HZ ECU DATA</span>
                      </div>
                      <h3 className="text-lg font-bold text-white uppercase group-hover:text-cyan-400 transition-colors">
                        Telemetry & Speed Traces
                      </h3>
                      <p className="text-xs text-zinc-400 mt-2 line-clamp-3 leading-relaxed">
                        Silverstone Pole shootout comparison: Verstappen vs Hamilton speed traces, pedal applications, delta scrubbers, and tyre deg curves.
                      </p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-zinc-800/80 flex items-center justify-between text-xs font-mono text-zinc-400 group-hover:text-cyan-400">
                      <span>SCRUB TELEMETRY</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                    </div>
                  </div>

                  {/* Module 4: History Eras */}
                  <div
                    onClick={() => navigateTo('history')}
                    className="p-5 rounded-xl bg-zinc-950/80 border border-zinc-800/90 hover:border-red-600/60 transition-all cursor-pointer group flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between font-mono text-xs text-zinc-400 mb-3">
                        <div className="p-2 rounded bg-zinc-900 border border-zinc-800 text-purple-400">
                          <History className="w-4 h-4" />
                        </div>
                        <span className="text-[10px] text-zinc-500">8 DISTINCT ERAS</span>
                      </div>
                      <h3 className="text-lg font-bold text-white uppercase group-hover:text-purple-400 transition-colors">
                        Iconic Eras & Revolutions
                      </h3>
                      <p className="text-xs text-zinc-400 mt-2 line-clamp-3 leading-relaxed">
                        1950 front engines, Lotus monocoques, 1,500 hp twin-turbos, 20,000 RPM V10 screams, active suspensions, and hybrid efficiency.
                      </p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-zinc-800/80 flex items-center justify-between text-xs font-mono text-zinc-400 group-hover:text-purple-400">
                      <span>EXPLORE ERAS</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                    </div>
                  </div>

                  {/* Module 5: Drivers */}
                  <div
                    onClick={() => navigateTo('drivers')}
                    className="p-5 rounded-xl bg-zinc-950/80 border border-zinc-800/90 hover:border-red-600/60 transition-all cursor-pointer group flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between font-mono text-xs text-zinc-400 mb-3">
                        <div className="p-2 rounded bg-zinc-900 border border-zinc-800 text-emerald-400">
                          <Users className="w-4 h-4" />
                        </div>
                        <span className="text-[10px] text-emerald-400">SUPER LICENSES</span>
                      </div>
                      <h3 className="text-lg font-bold text-white uppercase group-hover:text-emerald-400 transition-colors">
                        World Drivers Archive
                      </h3>
                      <p className="text-xs text-zinc-400 mt-2 line-clamp-3 leading-relaxed">
                        Searchable directory of World Champions, current contenders, and immortal legends with driving technique breakdowns.
                      </p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-zinc-800/80 flex items-center justify-between text-xs font-mono text-zinc-400 group-hover:text-emerald-400">
                      <span>SEARCH DRIVERS</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                    </div>
                  </div>

                  {/* Module 6: Circuits */}
                  <div
                    onClick={() => navigateTo('circuits')}
                    className="p-5 rounded-xl bg-zinc-950/80 border border-zinc-800/90 hover:border-red-600/60 transition-all cursor-pointer group flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between font-mono text-xs text-zinc-400 mb-3">
                        <div className="p-2 rounded bg-zinc-900 border border-zinc-800 text-red-500">
                          <Flag className="w-4 h-4" />
                        </div>
                        <span className="text-[10px] text-zinc-500">GRADE 1 TRACKS</span>
                      </div>
                      <h3 className="text-lg font-bold text-white uppercase group-hover:text-red-400 transition-colors">
                        Circuit Atlas & Track Layouts
                      </h3>
                      <p className="text-xs text-zinc-400 mt-2 line-clamp-3 leading-relaxed">
                        Filtered track maps, downforce trimming levels, all-time race lap records, DRS zones, and corner-by-corner characteristics.
                      </p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-zinc-800/80 flex items-center justify-between text-xs font-mono text-zinc-400 group-hover:text-red-400">
                      <span>INSPECT CIRCUITS</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                    </div>
                  </div>
                </div>
              </section>

              {/* Embedded 3D WebGL Wind Tunnel on Home */}
              <div className="border-t border-zinc-800/80">
                <WindTunnel3D />
              </div>

              {/* Embedded Telemetry Dashboard on Home */}
              <div className="border-t border-zinc-800/80">
                <TelemetryDashboard />
              </div>

              {/* Embedded Strategy Simulator on Home */}
              <div className="border-t border-zinc-800/80">
                <StrategySimulator />
              </div>
            </div>
          )}

          {activeSection === 'windtunnel' && <WindTunnel3D />}
          {activeSection === 'engineering' && <EngineeringExplorer />}
          {activeSection === 'history' && <HistoryTimeline />}
          {activeSection === 'drivers' && <DriversDirectory />}
          {activeSection === 'circuits' && <CircuitsDirectory />}
          {activeSection === 'strategy' && <StrategySimulator />}
          {activeSection === 'telemetry' && <TelemetryDashboard />}
        </main>

        {/* Global Motorsport Footer */}
        <footer className="mt-16 border-t border-zinc-800 bg-zinc-950/90 py-8 px-4 sm:px-6 lg:px-8 text-xs font-mono text-zinc-500">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center space-x-3">
              <span className="w-2.5 h-2.5 rounded-sm bg-red-600" />
              <span className="text-zinc-300 font-bold uppercase">
                F1 — The Greatest Project Ever
              </span>
              <span className="text-zinc-600">|</span>
              <span>FIA Homologated Digital Experience</span>
            </div>
            <div className="flex items-center space-x-6 text-zinc-400">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>Next.js App Router & TypeScript</span>
              </span>
              <span>100% Client Interactive</span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
