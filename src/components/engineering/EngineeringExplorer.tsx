'use client';

import React, { useState } from 'react';
import { ENGINEERING_COMPONENTS } from '@/data/engineeringComponents';
import { EngineeringComponent } from '@/types/f1';
import {
  Cpu,
  Wind,
  Zap,
  ShieldCheck,
  Disc,
  Sparkles,
  Info,
  CheckCircle2,
  Sliders,
} from 'lucide-react';

type ComponentCategory = 'ALL' | 'AERO' | 'POWER_UNIT' | 'CHASSIS_SAFETY' | 'TYRES_BRAKES' | 'FUTURE_2026';

const CATEGORIES: { id: ComponentCategory; label: string; icon: React.ElementType }[] = [
  { id: 'ALL', label: 'All Systems', icon: Sliders },
  { id: 'AERO', label: 'Aerodynamics', icon: Wind },
  { id: 'POWER_UNIT', label: 'Power Unit Hybrid', icon: Zap },
  { id: 'CHASSIS_SAFETY', label: 'Chassis & Safety', icon: ShieldCheck },
  { id: 'TYRES_BRAKES', label: 'Tyres & Brakes', icon: Disc },
  { id: 'FUTURE_2026', label: '2026 Future Tech', icon: Sparkles },
];

export const EngineeringExplorer: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<ComponentCategory>('ALL');
  const [selectedComponentId, setSelectedComponentId] = useState<string>(
    ENGINEERING_COMPONENTS[0].id
  );

  const filteredComponents =
    activeCategory === 'ALL'
      ? ENGINEERING_COMPONENTS
      : ENGINEERING_COMPONENTS.filter((c) => c.category === activeCategory);

  const currentComponent: EngineeringComponent =
    ENGINEERING_COMPONENTS.find((c) => c.id === selectedComponentId) ||
    filteredComponents[0] ||
    ENGINEERING_COMPONENTS[0];

  return (
    <div className="py-8 lg:py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8 pb-4 border-b border-zinc-800">
        <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-red-500 font-semibold mb-2">
          <Cpu className="w-3.5 h-3.5 text-red-500" />
          SYSTEMS SCHEMATIC & BLUEPRINTS
        </div>
        <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-white">
          Car Engineering Explorer
        </h2>
        <p className="text-sm text-zinc-400 mt-1 max-w-2xl">
          Deconstruct the anatomy of a contemporary Grand Prix single-seater across aerodynamics, hybrid energy deployment, titanium structural integrity, and 2026 active regulations.
        </p>
      </div>

      {/* Category Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 scrollbar-thin">
        {CATEGORIES.map((cat) => {
          const Icon = cat.icon;
          const isActive = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => {
                setActiveCategory(cat.id);
                const firstInCat =
                  cat.id === 'ALL'
                    ? ENGINEERING_COMPONENTS[0]
                    : ENGINEERING_COMPONENTS.find((c) => c.category === cat.id);
                if (firstInCat) {
                  setSelectedComponentId(firstInCat.id);
                }
              }}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-mono uppercase tracking-wider transition-all duration-150 border whitespace-nowrap ${
                isActive
                  ? 'bg-red-600 text-white border-red-500 shadow-md shadow-red-950/40'
                  : 'bg-zinc-900/80 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/80 border-zinc-800'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* Two Column Layout: Component Selector & Interactive Telemetry Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Component Selector List */}
        <div className="lg:col-span-4 space-y-2.5">
          <div className="text-xs font-mono uppercase tracking-wider text-zinc-400 mb-2 px-1 flex items-center justify-between">
            <span>SUBSYSTEM CATALOG</span>
            <span>{filteredComponents.length} COMPONENTS</span>
          </div>

          <div className="space-y-2 max-h-[580px] overflow-y-auto pr-1">
            {filteredComponents.map((comp) => {
              const isSelected = comp.id === currentComponent.id;
              return (
                <button
                  key={comp.id}
                  onClick={() => setSelectedComponentId(comp.id)}
                  className={`w-full text-left p-3.5 rounded-lg border transition-all duration-150 ${
                    isSelected
                      ? 'bg-zinc-900 border-red-600 shadow-md'
                      : 'bg-zinc-950/70 border-zinc-800/80 hover:border-zinc-700 hover:bg-zinc-900/40'
                  }`}
                >
                  <div className="flex items-center justify-between font-mono text-[10px] text-zinc-400 mb-1">
                    <span className="text-red-500 font-bold">{comp.code}</span>
                    <span className="px-1.5 py-0.5 rounded bg-zinc-900 border border-zinc-800 uppercase">
                      {comp.category.replace('_', ' ')}
                    </span>
                  </div>
                  <div
                    className={`text-sm font-bold tracking-tight ${
                      isSelected ? 'text-white' : 'text-zinc-300'
                    }`}
                  >
                    {comp.name}
                  </div>
                  <p className="text-xs text-zinc-400 mt-1 line-clamp-2">
                    {comp.summary}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Detailed Component Blueprint Card */}
        <div className="lg:col-span-8 bg-zinc-950/90 rounded-xl border border-zinc-800 p-6 lg:p-8 space-y-6">
          {/* Header of selected component */}
          <div className="border-b border-zinc-800 pb-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2 font-mono text-xs">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded bg-red-950/60 border border-red-800/60 text-red-400 font-bold">
                  {currentComponent.code}
                </span>
                <span className="text-zinc-500">•</span>
                <span className="text-zinc-400 uppercase tracking-wider font-semibold">
                  {currentComponent.category.replace('_', ' ')}
                </span>
              </div>
              <span className="text-emerald-400 text-[11px] flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                ACTIVE HOMOLOGATION
              </span>
            </div>

            <h3 className="text-2xl font-black text-white uppercase tracking-tight">
              {currentComponent.name}
            </h3>
            <p className="text-sm text-zinc-300 mt-2 leading-relaxed">
              {currentComponent.summary}
            </p>
          </div>

          {/* Operating Metrics Gauges */}
          <div>
            <h4 className="text-xs font-mono uppercase tracking-wider text-zinc-400 mb-3 flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-500" />
              Operating Telemetry & Engineering Benchmarks
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {currentComponent.operatingMetrics.map((metric, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-lg bg-zinc-900/80 border border-zinc-800 text-left"
                >
                  <div className="text-[10px] font-mono text-zinc-400 uppercase truncate">
                    {metric.label}
                  </div>
                  <div className="text-xl font-black text-white font-mono mt-1">
                    {metric.value}
                    {metric.unit && (
                      <span className="text-xs text-red-500 font-normal ml-1">
                        {metric.unit}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Deep Technical Engineering Breakdown */}
          <div>
            <h4 className="text-xs font-mono uppercase tracking-wider text-zinc-400 mb-3 flex items-center gap-2">
              <Info className="w-4 h-4 text-cyan-400" />
              Aeromechanical Working Principles
            </h4>
            <div className="space-y-2.5">
              {currentComponent.technicalDetails.map((detail, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-3 p-3 rounded-lg bg-zinc-900/40 border border-zinc-800/60 text-xs sm:text-sm text-zinc-300"
                >
                  <CheckCircle2 className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{detail}</span>
                </div>
              ))}
            </div>
          </div>

          {/* FIA Technical Regulation Context */}
          <div className="p-4 rounded-lg bg-zinc-900/90 border border-zinc-800/90 text-xs text-zinc-400 space-y-1">
            <div className="text-[11px] font-mono text-zinc-300 font-bold uppercase flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-red-500" />
              FIA Regulatory Framework
            </div>
            <p className="leading-relaxed text-zinc-400">
              {currentComponent.regulationsContext}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
