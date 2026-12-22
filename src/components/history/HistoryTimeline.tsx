'use client';

import React, { useState } from 'react';
import { HISTORY_ERAS } from '@/data/historyEras';
import { HistoryEra } from '@/types/f1';
import {
  History,
  Trophy,
  Cpu,
  ChevronLeft,
  ChevronRight,
  Flame,
  Scale,
  Sparkles,
  Zap,
} from 'lucide-react';

export const HistoryTimeline: React.FC = () => {
  const [selectedEraIndex, setSelectedEraIndex] = useState<number>(5); // default to Turbo-Hybrid 2014 or modern
  const currentEra: HistoryEra = HISTORY_ERAS[selectedEraIndex];

  const handlePrev = () => {
    setSelectedEraIndex((prev) => (prev > 0 ? prev - 1 : prev));
  };

  const handleNext = () => {
    setSelectedEraIndex((prev) => (prev < HISTORY_ERAS.length - 1 ? prev + 1 : prev));
  };

  return (
    <div className="py-8 lg:py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 pb-4 border-b border-zinc-800">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-red-500 font-semibold mb-2">
            <History className="w-3.5 h-3.5 text-red-500" />
            CHRONOLOGICAL ARCHIVE // 1950 – 2026+
          </div>
          <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-white">
            Evolution of the Grand Prix Machine
          </h2>
          <p className="text-sm text-zinc-400 mt-1 max-w-2xl">
            Explore seven decades of relentless technological competition—from cigar-tube roadsters to 1,500 hp turbo monsters and 2026 active aerodynamics.
          </p>
        </div>

        {/* Navigation controls */}
        <div className="flex items-center gap-2 mt-4 md:mt-0 font-mono text-xs">
          <button
            onClick={handlePrev}
            disabled={selectedEraIndex === 0}
            className="p-2 rounded bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            aria-label="Previous Era"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="px-3 py-1.5 rounded bg-zinc-950 border border-zinc-800 text-zinc-300">
            ERA {selectedEraIndex + 1} OF {HISTORY_ERAS.length}
          </span>
          <button
            onClick={handleNext}
            disabled={selectedEraIndex === HISTORY_ERAS.length - 1}
            className="p-2 rounded bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            aria-label="Next Era"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Interactive Horizontal Era Scroller / Tabs */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-4 mb-8 scrollbar-thin">
        {HISTORY_ERAS.map((era, index) => {
          const isSelected = index === selectedEraIndex;
          return (
            <button
              key={era.id}
              onClick={() => setSelectedEraIndex(index)}
              className={`flex-shrink-0 text-left px-4 py-3 rounded-lg border transition-all duration-150 font-mono ${
                isSelected
                  ? 'bg-zinc-900 border-red-600 text-white shadow-lg shadow-red-950/40'
                  : 'bg-zinc-950/60 border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/60'
              }`}
            >
              <div className="text-[10px] uppercase tracking-wider text-red-500 font-semibold">
                {era.period}
              </div>
              <div className="text-xs font-bold font-sans mt-0.5 whitespace-nowrap">
                {era.name}
              </div>
            </button>
          );
        })}
      </div>

      {/* Detailed Era Spotlight Card */}
      <div className="bg-zinc-950/90 rounded-xl border border-zinc-800 p-6 lg:p-8 relative overflow-hidden">
        {/* Subtle accent corner glow */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-red-600/5 rounded-full blur-2xl pointer-events-none" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Main Era Overview */}
          <div className="lg:col-span-7 space-y-6">
            <div>
              <div className="flex items-center gap-3 mb-2 font-mono text-xs">
                <span className="px-2.5 py-0.5 rounded bg-red-950/60 border border-red-800/60 text-red-400 font-bold">
                  {currentEra.period}
                </span>
                <span className="text-zinc-500">•</span>
                <span className="text-zinc-400 uppercase tracking-wider">{currentEra.name}</span>
              </div>
              <h3 className="text-2xl lg:text-3xl font-black text-white uppercase tracking-tight">
                {currentEra.subtitle}
              </h3>
            </div>

            <p className="text-sm lg:text-base text-zinc-300 leading-relaxed font-sans">
              {currentEra.summary}
            </p>

            {/* Technical Revolution Callout */}
            <div className="p-4 rounded-lg bg-zinc-900/80 border-l-4 border-red-600 border-y border-r border-zinc-800/80">
              <div className="text-xs font-mono uppercase text-red-500 font-bold flex items-center gap-1.5 mb-1">
                <Sparkles className="w-3.5 h-3.5" />
                Technical Revolution
              </div>
              <p className="text-xs lg:text-sm text-zinc-300">
                {currentEra.technicalRevolution}
              </p>
            </div>

            {/* Key Innovations */}
            <div>
              <h4 className="text-xs font-mono uppercase tracking-wider text-zinc-400 mb-3 flex items-center gap-2">
                <Cpu className="w-4 h-4 text-red-500" />
                Major Technological Innovations
              </h4>
              <ul className="space-y-2">
                {currentEra.keyInnovations.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-xs lg:text-sm text-zinc-300"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 mt-1.5 flex-shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right Column: Spec Matrix & Iconic Car Spotlight */}
          <div className="lg:col-span-5 space-y-5">
            {/* Technical Specifications Matrix */}
            <div className="p-5 rounded-lg bg-zinc-900/70 border border-zinc-800">
              <div className="text-xs font-mono uppercase tracking-wider text-zinc-400 mb-4 pb-2 border-b border-zinc-800 flex items-center justify-between">
                <span>ERA TECHNICAL REGULATIONS</span>
                <span className="text-red-500">FIA HOMOLOGATED</span>
              </div>

              <div className="space-y-3.5 font-mono text-xs">
                <div>
                  <div className="text-zinc-500 text-[11px] flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5 text-amber-500" /> ENGINE DISPLACEMENT & CONFIG
                  </div>
                  <div className="text-zinc-200 font-bold mt-0.5 text-sm">
                    {currentEra.engineSpec}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-zinc-800/60">
                  <div>
                    <div className="text-zinc-500 text-[11px] flex items-center gap-1">
                      <Zap className="w-3.5 h-3.5 text-red-500" /> POWER OUTPUT
                    </div>
                    <div className="text-zinc-200 font-bold mt-0.5 text-sm">
                      {currentEra.powerOutput}
                    </div>
                  </div>

                  <div>
                    <div className="text-zinc-500 text-[11px] flex items-center gap-1">
                      <Scale className="w-3.5 h-3.5 text-cyan-400" /> MINIMUM WEIGHT
                    </div>
                    <div className="text-zinc-200 font-bold mt-0.5 text-sm">
                      {currentEra.carWeight}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Iconic Car Spotlight Card */}
            <div className="p-5 rounded-lg bg-zinc-900/90 border border-zinc-800 relative group hover:border-zinc-700 transition-colors">
              <div className="flex items-center justify-between text-xs font-mono mb-2">
                <span className="text-zinc-400 flex items-center gap-1.5">
                  <Trophy className="w-3.5 h-3.5 text-amber-400" />
                  ICONIC BENCHMARK CAR
                </span>
                {currentEra.iconicCar.championshipWon && (
                  <span className="text-[10px] text-amber-400 bg-amber-950/40 border border-amber-800/40 px-2 py-0.5 rounded">
                    CHAMPIONSHIP WINNER
                  </span>
                )}
              </div>

              <div className="text-lg font-black text-white uppercase tracking-tight">
                {currentEra.iconicCar.name}
              </div>
              <div className="text-xs text-red-500 font-mono mb-3">
                CONSTRUCTOR: {currentEra.iconicCar.team.toUpperCase()}
              </div>

              <p className="text-xs text-zinc-400 font-sans leading-relaxed">
                {currentEra.iconicCar.technicalHighlights}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
