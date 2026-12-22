'use client';

import React, { useState } from 'react';
import { CIRCUITS_DATA } from '@/data/circuits';
import { Circuit } from '@/types/f1';
import {
  Flag,
  MapPin,
  Timer,
  X,
} from 'lucide-react';

type CircuitFilterType = 'ALL' | 'HIGH_SPEED' | 'STREET' | 'TECHNICAL' | 'HYBRID';

export const CircuitsDirectory: React.FC = () => {
  const [circuitTypeFilter, setCircuitTypeFilter] = useState<CircuitFilterType>('ALL');
  const [selectedCircuit, setSelectedCircuit] = useState<Circuit | null>(null);

  const filteredCircuits =
    circuitTypeFilter === 'ALL'
      ? CIRCUITS_DATA
      : CIRCUITS_DATA.filter((c) => c.circuitType === circuitTypeFilter);

  const FILTER_TABS: { id: CircuitFilterType; label: string }[] = [
    { id: 'ALL', label: 'All Circuits' },
    { id: 'HIGH_SPEED', label: 'High-Speed Temples' },
    { id: 'STREET', label: 'Street Circuits' },
    { id: 'TECHNICAL', label: 'Technical' },
    { id: 'HYBRID', label: 'Undulating Hybrid' },
  ];

  return (
    <div className="py-8 lg:py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8 pb-4 border-b border-zinc-800">
        <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-red-500 font-semibold mb-2">
          <Flag className="w-3.5 h-3.5 text-red-500" />
          FIA GRADE 1 HOMOLOGATED TRACKS
        </div>
        <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-white">
          World Championship Circuit Atlas
        </h2>
        <p className="text-sm text-zinc-400 mt-1 max-w-2xl">
          Examine the demanding layouts, downforce trimming requirements, elevation deltas, and DRS activation zones across legendary Grand Prix battlegrounds.
        </p>
      </div>

      {/* Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 font-mono text-xs scrollbar-thin">
        {FILTER_TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setCircuitTypeFilter(tab.id)}
            className={`px-3.5 py-2 rounded-lg border whitespace-nowrap transition-all ${
              circuitTypeFilter === tab.id
                ? 'bg-red-600 text-white border-red-500 font-bold shadow-md shadow-red-950/40'
                : 'bg-zinc-900/80 text-zinc-400 hover:text-zinc-200 border-zinc-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Circuits Card Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCircuits.map((circuit) => (
          <div
            key={circuit.id}
            onClick={() => setSelectedCircuit(circuit)}
            className="p-5 rounded-xl bg-zinc-950/80 border border-zinc-800/90 hover:border-zinc-700 transition-all duration-150 cursor-pointer flex flex-col justify-between group hover:shadow-xl hover:shadow-black/50"
          >
            <div>
              {/* Header with location and downforce requirement */}
              <div className="flex items-center justify-between mb-3 font-mono text-xs">
                <span className="text-zinc-400 flex items-center gap-1.5 truncate">
                  <MapPin className="w-3.5 h-3.5 text-red-500 flex-shrink-0" />
                  {circuit.location}, {circuit.country}
                </span>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold border ${
                    circuit.downforceRequirement === 'LOW'
                      ? 'bg-emerald-950/40 text-emerald-400 border-emerald-800/40'
                      : circuit.downforceRequirement === 'MAXIMUM'
                      ? 'bg-red-950/40 text-red-400 border-red-800/40'
                      : 'bg-amber-950/40 text-amber-400 border-amber-800/40'
                  }`}
                >
                  {circuit.downforceRequirement} DOWNFORCE
                </span>
              </div>

              {/* Circuit Name */}
              <div className="text-lg font-black text-white uppercase tracking-tight group-hover:text-red-400 transition-colors">
                {circuit.name}
              </div>

              {/* Track Layout SVG Wireframe Canvas */}
              <div className="my-4 p-4 rounded-lg bg-zinc-900/60 border border-zinc-800/70 flex items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 f1-grid-pattern opacity-30" />
                <svg
                  viewBox="0 0 420 320"
                  className="w-full h-36 relative z-10 transition-transform duration-300 group-hover:scale-105"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d={circuit.trackSvgPath}
                    stroke="#27272a"
                    strokeWidth="14"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d={circuit.trackSvgPath}
                    stroke="#e10600"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="drop-shadow-[0_0_8px_rgba(225,6,0,0.6)]"
                  />
                  {/* Start/Finish marker */}
                  <circle
                    cx={circuit.startFinishCoord?.x || 50}
                    cy={circuit.startFinishCoord?.y || 200}
                    r="4.5"
                    fill="#ffffff"
                    stroke="#e10600"
                    strokeWidth="2"
                  />
                </svg>
              </div>

              {/* Fast Stats Row */}
              <div className="grid grid-cols-3 gap-2 p-2.5 rounded-lg bg-zinc-900/60 border border-zinc-800/80 font-mono text-center text-xs">
                <div>
                  <div className="text-[10px] text-zinc-500">LENGTH</div>
                  <div className="text-zinc-200 font-bold mt-0.5">
                    {circuit.lengthKm} km
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-zinc-500">CORNERS</div>
                  <div className="text-zinc-200 font-bold mt-0.5">
                    {circuit.corners} turns
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-zinc-500">DRS ZONES</div>
                  <div className="text-zinc-200 font-bold mt-0.5">
                    {circuit.drsZones} zones
                  </div>
                </div>
              </div>

              {/* Lap record banner */}
              <div className="mt-3 flex items-center justify-between text-[11px] font-mono text-zinc-400 bg-zinc-900/30 px-2.5 py-1.5 rounded border border-zinc-800/50">
                <span className="flex items-center gap-1 text-zinc-300">
                  <Timer className="w-3 h-3 text-red-500" /> RECORD:
                </span>
                <span className="font-bold text-white">{circuit.lapRecord.time}</span>
              </div>
            </div>

            {/* Card Footer */}
            <div className="mt-4 pt-3 border-t border-zinc-800/80 flex items-center justify-between text-xs font-mono text-zinc-400 group-hover:text-red-400">
              <span>EXPLORE SECTORS & DATA</span>
              <span>→</span>
            </div>
          </div>
        ))}
      </div>

      {/* Circuit Modal Detailed Technical Inspection */}
      {selectedCircuit && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md"
          onClick={() => setSelectedCircuit(null)}
        >
          <div
            className="w-full max-w-2xl bg-zinc-950 border border-zinc-800 rounded-xl p-6 lg:p-8 space-y-6 shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelectedCircuit(null)}
              className="absolute top-5 right-5 p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Header */}
            <div>
              <div className="flex items-center gap-2 font-mono text-xs mb-2">
                <span className="px-2 py-0.5 rounded bg-red-950 border border-red-800 text-red-400 font-bold">
                  {selectedCircuit.circuitType.replace('_', ' ')}
                </span>
                <span className="text-zinc-500">•</span>
                <span className="text-zinc-400">{selectedCircuit.location}, {selectedCircuit.country}</span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-black text-white uppercase tracking-tight">
                {selectedCircuit.name}
              </h3>
            </div>

            {/* Large Track Layout SVG Diagram */}
            <div className="p-6 rounded-lg bg-zinc-900/60 border border-zinc-800 relative overflow-hidden flex items-center justify-center">
              <div className="absolute inset-0 f1-grid-pattern opacity-30" />
              <svg
                viewBox="0 0 420 320"
                className="w-full h-48 relative z-10"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d={selectedCircuit.trackSvgPath}
                  stroke="#1c1917"
                  strokeWidth="16"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d={selectedCircuit.trackSvgPath}
                  stroke="#e10600"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="drop-shadow-[0_0_10px_rgba(225,6,0,0.8)]"
                />
                {/* Start/Finish marker on modal */}
                <circle
                  cx={selectedCircuit.startFinishCoord?.x || 50}
                  cy={selectedCircuit.startFinishCoord?.y || 200}
                  r="6"
                  fill="#ffffff"
                  stroke="#e10600"
                  strokeWidth="2.5"
                />
              </svg>
            </div>

            {/* Telemetry & Track Specs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center font-mono text-xs">
              <div className="p-3 rounded-lg bg-zinc-900/70 border border-zinc-800">
                <div className="text-[10px] text-zinc-500">CIRCUIT LENGTH</div>
                <div className="text-base font-bold text-white mt-1">
                  {selectedCircuit.lengthKm} km
                </div>
              </div>
              <div className="p-3 rounded-lg bg-zinc-900/70 border border-zinc-800">
                <div className="text-[10px] text-zinc-500">CORNERS</div>
                <div className="text-base font-bold text-white mt-1">
                  {selectedCircuit.corners}
                </div>
              </div>
              <div className="p-3 rounded-lg bg-zinc-900/70 border border-zinc-800">
                <div className="text-[10px] text-zinc-500">ELEVATION DELTA</div>
                <div className="text-base font-bold text-white mt-1">
                  {selectedCircuit.elevationChangeM} m
                </div>
              </div>
              <div className="p-3 rounded-lg bg-zinc-900/70 border border-zinc-800">
                <div className="text-[10px] text-zinc-500">DOWNFORCE</div>
                <div className="text-base font-bold text-red-500 mt-1">
                  {selectedCircuit.downforceRequirement}
                </div>
              </div>
            </div>

            {/* Lap Record Callout */}
            <div className="p-3.5 rounded-lg bg-zinc-900/80 border border-zinc-800 font-mono text-xs flex items-center justify-between">
              <div>
                <span className="text-zinc-500 text-[10px] block">ALL-TIME OFFICIAL RACE LAP RECORD</span>
                <span className="text-white font-bold text-sm">{selectedCircuit.lapRecord.time}</span>
              </div>
              <div className="text-right text-zinc-400">
                <span>{selectedCircuit.lapRecord.driver}</span>
                <span className="text-zinc-600 ml-1">({selectedCircuit.lapRecord.year})</span>
              </div>
            </div>

            {/* Track Characteristics */}
            <div>
              <h4 className="text-xs font-mono uppercase tracking-wider text-zinc-400 mb-2">
                Engineering & Aerodynamic Characteristics
              </h4>
              <ul className="space-y-2 text-xs text-zinc-300">
                {selectedCircuit.characteristics.map((char, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 mt-1 flex-shrink-0" />
                    <span>{char}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
