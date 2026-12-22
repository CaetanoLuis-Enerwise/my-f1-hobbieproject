'use client';

import React, { useState } from 'react';
import { DRIVERS_DATA } from '@/data/drivers';
import { Driver } from '@/types/f1';
import {
  Search,
  Trophy,
  Users,
  Award,
  Zap,
  Flag,
  X,
  Gauge,
  BookOpen,
} from 'lucide-react';

type DriverFilterType = 'ALL' | 'CHAMPION' | 'CURRENT_GRID' | 'LEGEND';

export const DriversDirectory: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<DriverFilterType>('ALL');
  const [selectedDriver, setSelectedDriver] = useState<Driver | null>(null);

  const filteredDrivers = DRIVERS_DATA.filter((driver) => {
    const matchesSearch =
      driver.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      driver.team.toLowerCase().includes(searchQuery.toLowerCase()) ||
      driver.country.toLowerCase().includes(searchQuery.toLowerCase()) ||
      driver.shortCode.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus =
      statusFilter === 'ALL' ? true : driver.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="py-8 lg:py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Section Header */}
      <div className="mb-8 pb-4 border-b border-zinc-800">
        <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-red-500 font-semibold mb-2">
          <Users className="w-3.5 h-3.5 text-red-500" />
          FIA SUPER LICENSE DIRECTORY
        </div>
        <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-white">
          World Drivers Archive
        </h2>
        <p className="text-sm text-zinc-400 mt-1 max-w-2xl">
          Search and compare the fastest human operators in motorsport history—from seven-time world champions to modern qualifying specialists and immortal pioneers.
        </p>
      </div>

      {/* Search Bar & Filter Controls */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 mb-8">
        {/* Search input */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search driver name, team, country or 3-letter code..."
            className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-zinc-900 border border-zinc-800 text-white placeholder-zinc-500 text-xs font-mono focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Filter buttons */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 font-mono text-xs scrollbar-thin">
          {([
            { id: 'ALL' as DriverFilterType, label: 'All Drivers' },
            { id: 'CHAMPION' as DriverFilterType, label: 'World Champions' },
            { id: 'CURRENT_GRID' as DriverFilterType, label: 'Current Grid' },
            { id: 'LEGEND' as DriverFilterType, label: 'Legends' },
          ]).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-2 rounded-md transition-colors whitespace-nowrap border ${
                statusFilter === tab.id
                  ? 'bg-red-600 text-white border-red-500 font-bold shadow-sm'
                  : 'bg-zinc-900/60 text-zinc-400 hover:text-zinc-200 border-zinc-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Drivers Card Grid */}
      {filteredDrivers.length === 0 ? (
        <div className="p-12 text-center rounded-xl bg-zinc-950/60 border border-zinc-800 text-zinc-500 font-mono text-sm">
          No drivers found matching &quot;{searchQuery}&quot;. Clear search to view directory.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredDrivers.map((driver) => (
            <div
              key={driver.id}
              onClick={() => setSelectedDriver(driver)}
              className="p-5 rounded-xl bg-zinc-950/80 border border-zinc-800/90 hover:border-zinc-700 transition-all duration-150 cursor-pointer flex flex-col justify-between group hover:shadow-xl hover:shadow-black/50"
            >
              <div>
                {/* Top bar with number, code & nationality */}
                <div className="flex items-center justify-between mb-3 font-mono text-xs">
                  <div className="flex items-center space-x-2">
                    <span className="w-7 h-7 rounded bg-zinc-900 border border-zinc-800 flex items-center justify-center font-bold text-red-500">
                      #{driver.number}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-zinc-900 text-zinc-300 font-semibold tracking-wider">
                      {driver.shortCode}
                    </span>
                  </div>
                  <span className="text-zinc-400 text-[11px] flex items-center gap-1">
                    <Flag className="w-3 h-3 text-zinc-400" />
                    {driver.country} ({driver.countryCode})
                  </span>
                </div>

                {/* Driver Name & Team */}
                <div className="text-lg font-black text-white uppercase tracking-tight group-hover:text-red-400 transition-colors">
                  {driver.name}
                </div>
                <div className="text-xs text-zinc-400 font-mono flex items-center gap-2 mt-0.5 mb-4">
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: driver.teamColor }}
                  />
                  <span>{driver.team}</span>
                </div>

                {/* Stat Matrix */}
                <div className="grid grid-cols-4 gap-2 p-2.5 rounded-lg bg-zinc-900/60 border border-zinc-800/70 font-mono text-center">
                  <div>
                    <div className="text-[10px] text-zinc-400">TITLES</div>
                    <div className="text-sm font-bold text-amber-400">
                      {driver.championships}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-zinc-400">WINS</div>
                    <div className="text-sm font-bold text-white">
                      {driver.careerWins}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-zinc-400">PODIUMS</div>
                    <div className="text-sm font-bold text-white">
                      {driver.podiums}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-zinc-400">POLES</div>
                    <div className="text-sm font-bold text-white">
                      {driver.polePositions}
                    </div>
                  </div>
                </div>

                {/* Driving style highlight snippet */}
                <div className="mt-4 text-xs text-zinc-400 line-clamp-2 leading-relaxed">
                  <strong className="text-zinc-300">Style: </strong>
                  {driver.racingStyle}
                </div>
              </div>

              {/* Bottom footer button */}
              <div className="mt-4 pt-3 border-t border-zinc-800/70 flex items-center justify-between text-[11px] font-mono text-zinc-400 group-hover:text-red-400">
                <span className="truncate text-zinc-500 text-[10px]">
                  {driver.statsVerified || 'Official Record'}
                </span>
                <span className="flex-shrink-0 font-bold ml-2">INSPECT →</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Driver Telemetry Modal Dialog */}
      {selectedDriver && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md"
          onClick={() => setSelectedDriver(null)}
        >
          <div
            className="w-full max-w-2xl bg-zinc-950 border border-zinc-800 rounded-xl p-6 lg:p-8 space-y-6 shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelectedDriver(null)}
              className="absolute top-5 right-5 p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Modal Header */}
            <div>
              <div className="flex items-center gap-3 font-mono text-xs mb-2">
                <span className="px-2.5 py-0.5 rounded bg-red-950 border border-red-800 text-red-400 font-bold">
                  CAR #{selectedDriver.number}
                </span>
                <span className="text-zinc-500">•</span>
                <span className="text-zinc-400 font-bold">{selectedDriver.team}</span>
              </div>
              <h3 className="text-3xl font-black text-white uppercase tracking-tight">
                {selectedDriver.name}
              </h3>
              <p className="text-xs text-zinc-400 font-mono mt-1 flex flex-wrap items-center gap-2">
                <span>Nationality: {selectedDriver.country}</span>
                <span className="text-zinc-600">|</span>
                <span>Super License: {selectedDriver.status}</span>
                {selectedDriver.statsVerified && (
                  <>
                    <span className="text-zinc-600">|</span>
                    <span className="text-emerald-400 font-semibold">{selectedDriver.statsVerified}</span>
                  </>
                )}
              </p>
            </div>

            {/* Career Stats Grid */}
            <div className="grid grid-cols-4 gap-3 p-4 rounded-lg bg-zinc-900/80 border border-zinc-800 text-center font-mono">
              <div>
                <div className="text-xs text-zinc-400 flex items-center justify-center gap-1 mb-1">
                  <Trophy className="w-3.5 h-3.5 text-amber-500" />
                  WORLD TITLES
                </div>
                <div className="text-2xl font-black text-amber-400">
                  {selectedDriver.championships}
                </div>
              </div>
              <div>
                <div className="text-xs text-zinc-400 flex items-center justify-center gap-1 mb-1">
                  <Award className="w-3.5 h-3.5 text-red-500" />
                  GRAND PRIX WINS
                </div>
                <div className="text-2xl font-black text-white">
                  {selectedDriver.careerWins}
                </div>
              </div>
              <div>
                <div className="text-xs text-zinc-400 flex items-center justify-center gap-1 mb-1">
                  <Zap className="w-3.5 h-3.5 text-cyan-400" />
                  PODIUMS
                </div>
                <div className="text-2xl font-black text-white">
                  {selectedDriver.podiums}
                </div>
              </div>
              <div>
                <div className="text-xs text-zinc-400 flex items-center justify-center gap-1 mb-1">
                  <Gauge className="w-3.5 h-3.5 text-emerald-400" />
                  POLE POSITIONS
                </div>
                <div className="text-2xl font-black text-white">
                  {selectedDriver.polePositions}
                </div>
              </div>
            </div>

            {/* Driving Technique & Telemetry Strengths */}
            <div className="space-y-3">
              <div className="p-3.5 rounded-lg bg-zinc-900/50 border border-zinc-800 text-xs">
                <span className="font-mono uppercase text-red-500 font-bold block mb-1">
                  Dynamic Driving Style:
                </span>
                <p className="text-zinc-300 leading-relaxed">
                  {selectedDriver.racingStyle}
                </p>
              </div>

              <div className="p-3.5 rounded-lg bg-zinc-900/50 border border-zinc-800 text-xs">
                <span className="font-mono uppercase text-amber-400 font-bold block mb-1">
                  Telemetry Signature Strength:
                </span>
                <p className="text-zinc-300 leading-relaxed">
                  {selectedDriver.keyStrength}
                </p>
              </div>
            </div>

            {/* Biographical summary */}
            <div className="pt-3 border-t border-zinc-800/80">
              <h4 className="text-xs font-mono uppercase text-zinc-400 mb-2 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-zinc-400" />
                Grand Prix Career Summary
              </h4>
              <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                {selectedDriver.bio}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
