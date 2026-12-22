'use client';

import React, { useState, useMemo } from 'react';
import { Compound, PushPace } from '@/types/f1';
import {
  GitBranch,
  Timer,
  AlertTriangle,
  Flame,
  CheckCircle,
  Sliders,
  RotateCcw,
  Dice5,
  BarChart3,
  TrendingDown,
} from 'lucide-react';

type SafetyCarMode = 'NONE' | 'VSC' | 'SC';
type StopPlan = 1 | 2;

interface CircuitConfig {
  id: string;
  name: string;
  totalLaps: number;
  baseLapTimeSec: number;
  normalPitLossSec: number;
  vscPitLossSec: number;
  scPitLossSec: number;
  historicalScProb: number; // 0..1 probability of at least one full SC
  historicalVscProb: number; // 0..1 probability of VSC
  abrasionFactor: number; // tyre wear multiplier
}

const CIRCUITS: CircuitConfig[] = [
  {
    id: 'silverstone',
    name: 'Silverstone (52 Laps)',
    totalLaps: 52,
    baseLapTimeSec: 89.5,
    normalPitLossSec: 21.5,
    vscPitLossSec: 13.0,
    scPitLossSec: 9.8,
    historicalScProb: 0.48,
    historicalVscProb: 0.28,
    abrasionFactor: 1.12,
  },
  {
    id: 'monza',
    name: 'Monza (53 Laps)',
    totalLaps: 53,
    baseLapTimeSec: 82.2,
    normalPitLossSec: 24.8,
    vscPitLossSec: 14.5,
    scPitLossSec: 10.5,
    historicalScProb: 0.35,
    historicalVscProb: 0.22,
    abrasionFactor: 0.85,
  },
  {
    id: 'spa',
    name: 'Spa-Francorchamps (44 Laps)',
    totalLaps: 44,
    baseLapTimeSec: 107.0,
    normalPitLossSec: 20.8,
    vscPitLossSec: 12.5,
    scPitLossSec: 9.2,
    historicalScProb: 0.46,
    historicalVscProb: 0.25,
    abrasionFactor: 1.08,
  },
  {
    id: 'monaco',
    name: 'Monaco (78 Laps)',
    totalLaps: 78,
    baseLapTimeSec: 74.5,
    normalPitLossSec: 19.5,
    vscPitLossSec: 11.2,
    scPitLossSec: 8.5,
    historicalScProb: 0.65,
    historicalVscProb: 0.25,
    abrasionFactor: 0.72,
  },
  {
    id: 'singapore',
    name: 'Marina Bay Singapore (62 Laps)',
    totalLaps: 62,
    baseLapTimeSec: 96.4,
    normalPitLossSec: 28.5,
    vscPitLossSec: 17.0,
    scPitLossSec: 12.4,
    historicalScProb: 0.86,
    historicalVscProb: 0.36,
    abrasionFactor: 1.05,
  },
];

const COMPOUND_PROPERTIES: Record<
  Compound,
  { name: string; color: string; initialOffsetSec: number; baseDegRate: number; cliffLap: number }
> = {
  SOFT: { name: 'Soft (Red)', color: '#EF4444', initialOffsetSec: -0.68, baseDegRate: 0.088, cliffLap: 18 },
  MEDIUM: { name: 'Medium (Yellow)', color: '#F59E0B', initialOffsetSec: 0.0, baseDegRate: 0.046, cliffLap: 31 },
  HARD: { name: 'Hard (White)', color: '#E4E4E7', initialOffsetSec: 0.54, baseDegRate: 0.024, cliffLap: 48 },
  INTERMEDIATE: { name: 'Intermediate (Green)', color: '#10B981', initialOffsetSec: 12.0, baseDegRate: 0.15, cliffLap: 25 },
  WET: { name: 'Full Wet (Blue)', color: '#3B82F6', initialOffsetSec: 18.0, baseDegRate: 0.12, cliffLap: 30 },
};

// Fast deterministic PRNG (Mulberry32) for reproducible Monte Carlo runs
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gaussianRand(rng: () => number): number {
  const u1 = Math.max(1e-7, rng());
  const u2 = rng();
  return Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
}

interface StintSpec {
  compound: Compound;
  startLap: number;
  endLap: number;
}

function simulateDeterministicRace(
  circuit: CircuitConfig,
  stints: StintSpec[],
  pushPace: PushPace,
  safetyCarMode: SafetyCarMode
) {
  const paceDegMultiplier = pushPace === 'CONSERVE' ? 0.76 : pushPace === 'ATTACK' ? 1.52 : 1.0;
  const paceDeltaOffset = pushPace === 'CONSERVE' ? 0.38 : pushPace === 'ATTACK' ? -0.34 : 0.0;

  let singlePitLoss = circuit.normalPitLossSec;
  if (safetyCarMode === 'VSC') singlePitLoss = circuit.vscPitLossSec;
  if (safetyCarMode === 'SC') singlePitLoss = circuit.scPitLossSec;

  const lapTimes: { lap: number; time: number; compound: Compound; tyreAge: number }[] = [];
  let totalRaceTimeSec = 0;

  stints.forEach((stint, sIdx) => {
    const c = COMPOUND_PROPERTIES[stint.compound];
    for (let lap = stint.startLap; lap <= stint.endLap; lap++) {
      const tyreAge = lap - stint.startLap + 1;
      let deg = tyreAge * c.baseDegRate * paceDegMultiplier * circuit.abrasionFactor;
      const effectiveCliff = Math.round(c.cliffLap / circuit.abrasionFactor);
      if (tyreAge > effectiveCliff) {
        deg += Math.pow(tyreAge - effectiveCliff, 1.78) * 0.13;
      }
      const fuelEffect = (circuit.totalLaps - lap) * 0.035;
      const lapTime =
        circuit.baseLapTimeSec + c.initialOffsetSec + deg + paceDeltaOffset + fuelEffect;
      lapTimes.push({ lap, time: lapTime, compound: stint.compound, tyreAge });
      totalRaceTimeSec += lapTime;
    }
    if (sIdx < stints.length - 1) {
      totalRaceTimeSec += singlePitLoss;
    }
  });

  return { totalRaceTimeSec, lapTimes, totalPitLoss: singlePitLoss * (stints.length - 1) };
}

function formatDuration(sec: number): string {
  const mins = Math.floor(sec / 60);
  const rem = sec - mins * 60;
  return `${mins}m ${rem < 10 ? '0' : ''}${rem.toFixed(2)}s`;
}

export const StrategySimulator: React.FC = () => {
  const [selectedCircuitId, setSelectedCircuitId] = useState<string>('silverstone');
  const [stopPlan, setStopPlan] = useState<StopPlan>(1);
  const [stint1Compound, setStint1Compound] = useState<Compound>('MEDIUM');
  const [stint2Compound, setStint2Compound] = useState<Compound>('HARD');
  const [stint3Compound, setStint3Compound] = useState<Compound>('SOFT');
  const [pitLap1, setPitLap1] = useState<number>(24);
  const [pitLap2, setPitLap2] = useState<number>(39);
  const [pushPace, setPushPace] = useState<PushPace>('BALANCED');
  const [safetyCarMode, setSafetyCarMode] = useState<SafetyCarMode>('NONE');
  const [mcSeed, setMcSeed] = useState<number>(2026);

  const circuit = CIRCUITS.find((c) => c.id === selectedCircuitId) || CIRCUITS[0];

  // Clamp pit windows safely for current circuit
  const maxPit1 = stopPlan === 1 ? circuit.totalLaps - 5 : circuit.totalLaps - 14;
  const safePit1 = Math.min(Math.max(pitLap1, 6), maxPit1);
  const safePit2 = Math.min(Math.max(pitLap2, safePit1 + 6), circuit.totalLaps - 5);

  const userStints: StintSpec[] = useMemo(() => {
    if (stopPlan === 1) {
      return [
        { compound: stint1Compound, startLap: 1, endLap: safePit1 },
        { compound: stint2Compound, startLap: safePit1 + 1, endLap: circuit.totalLaps },
      ];
    }
    return [
      { compound: stint1Compound, startLap: 1, endLap: safePit1 },
      { compound: stint2Compound, startLap: safePit1 + 1, endLap: safePit2 },
      { compound: stint3Compound, startLap: safePit2 + 1, endLap: circuit.totalLaps },
    ];
  }, [stopPlan, stint1Compound, stint2Compound, stint3Compound, safePit1, safePit2, circuit.totalLaps]);

  // Automatic Rival Strategy for Head-to-Head Monte Carlo Comparison
  const rivalConfig = useMemo(() => {
    const mid = Math.round(circuit.totalLaps * 0.45);
    const s1 = Math.round(circuit.totalLaps * 0.30);
    const s2 = Math.round(circuit.totalLaps * 0.68);
    if (stopPlan === 1) {
      return {
        label: `Rival 2-Stop (S→M→H, L${s1}/L${s2})`,
        stints: [
          { compound: 'SOFT' as Compound, startLap: 1, endLap: s1 },
          { compound: 'MEDIUM' as Compound, startLap: s1 + 1, endLap: s2 },
          { compound: 'HARD' as Compound, startLap: s2 + 1, endLap: circuit.totalLaps },
        ],
      };
    }
    return {
      label: `Rival 1-Stop (M→H, L${mid})`,
      stints: [
        { compound: 'MEDIUM' as Compound, startLap: 1, endLap: mid },
        { compound: 'HARD' as Compound, startLap: mid + 1, endLap: circuit.totalLaps },
      ],
    };
  }, [stopPlan, circuit.totalLaps]);

  // Deterministic Base Simulation
  const deterministic = useMemo(() => {
    const det = simulateDeterministicRace(circuit, userStints, pushPace, safetyCarMode);
    const c1 = COMPOUND_PROPERTIES[stint1Compound];
    const c2 = COMPOUND_PROPERTIES[stint2Compound];
    const paceDegMultiplier = pushPace === 'CONSERVE' ? 0.76 : pushPace === 'ATTACK' ? 1.52 : 1.0;

    const opponentOutLapWear = safePit1 * c1.baseDegRate * paceDegMultiplier * circuit.abrasionFactor;
    const undercutDelta = opponentOutLapWear - (c2.initialOffsetSec - c1.initialOffsetSec);

    const uniqueDryCompounds = new Set(userStints.map((s) => s.compound));
    const isIllegalSameCompound = uniqueDryCompounds.size < 2;

    const cliffWarnings = userStints
      .map((s, idx) => {
        const laps = s.endLap - s.startLap + 1;
        const limit = Math.round(COMPOUND_PROPERTIES[s.compound].cliffLap / circuit.abrasionFactor);
        return laps > limit
          ? `Stint ${idx + 1} (${laps}L on ${COMPOUND_PROPERTIES[s.compound].name}) exceeds ~${limit}L cliff limit.`
          : null;
      })
      .filter((w): w is string => w !== null);

    return {
      ...det,
      formattedTime: formatDuration(det.totalRaceTimeSec),
      undercutDelta,
      isIllegalSameCompound,
      cliffWarnings,
    };
  }, [circuit, userStints, pushPace, safetyCarMode, stint1Compound, stint2Compound, safePit1]);

  // 1,000-Iteration Stochastic Monte Carlo Simulation Engine
  const monteCarlo = useMemo(() => {
    const ITERATIONS = 1000;
    const rng = mulberry32(
      mcSeed + circuit.totalLaps * 17 + safePit1 * 31 + (stopPlan === 2 ? safePit2 * 53 : 0)
    );

    const userBaseDet = simulateDeterministicRace(circuit, userStints, pushPace, 'NONE');
    const rivalBaseDet = simulateDeterministicRace(circuit, rivalConfig.stints, 'BALANCED', 'NONE');

    const userPitLaps = userStints.slice(0, -1).map((s) => s.endLap);
    const rivalPitLaps = rivalConfig.stints.slice(0, -1).map((s) => s.endLap);

    const userTimes: number[] = new Array(ITERATIONS);
    const rivalTimes: number[] = new Array(ITERATIONS);
    let userWins = 0;
    let scTriggeredCount = 0;

    for (let i = 0; i < ITERATIONS; i++) {
      // Sample race neutralization event (Full SC or VSC on a random lap)
      const scRoll = rng();
      let eventType: 'NONE' | 'SC' | 'VSC' = 'NONE';
      let eventLap = -1;
      if (scRoll < circuit.historicalScProb) {
        eventType = 'SC';
        eventLap = 4 + Math.floor(rng() * (circuit.totalLaps - 8));
        scTriggeredCount++;
      } else if (scRoll < circuit.historicalScProb + circuit.historicalVscProb * 0.6) {
        eventType = 'VSC';
        eventLap = 4 + Math.floor(rng() * (circuit.totalLaps - 8));
      }

      const evalVariance = (baseTime: number, pitLaps: number[]) => {
        let t = baseTime;
        // Lap-to-lap driver & track evolution noise across full race
        t += gaussianRand(rng) * 2.1;

        for (const pLap of pitLaps) {
          // Pit stop execution variance + 5% slow wheel-gun tail
          let stopVar = gaussianRand(rng) * 0.42;
          if (rng() < 0.05) stopVar += 1.6 + rng() * 2.8;
          t += stopVar;

          // Traffic / dirty air rejoin penalty
          t += rng() * 1.4;

          // Check if pit window aligns with Safety Car / VSC free-stop window (+/- 4 laps)
          if (eventType === 'SC' && Math.abs(pLap - eventLap) <= 4) {
            t -= circuit.normalPitLossSec - circuit.scPitLossSec;
          } else if (eventType === 'VSC' && Math.abs(pLap - eventLap) <= 3) {
            t -= circuit.normalPitLossSec - circuit.vscPitLossSec;
          }
        }
        return t;
      };

      const ut = evalVariance(userBaseDet.totalRaceTimeSec, userPitLaps);
      const rt = evalVariance(rivalBaseDet.totalRaceTimeSec, rivalPitLaps);

      userTimes[i] = ut;
      rivalTimes[i] = rt;
      if (ut < rt) userWins++;
    }

    const sortedUser = [...userTimes].sort((a, b) => a - b);
    const sortedRival = [...rivalTimes].sort((a, b) => a - b);

    const p10 = sortedUser[Math.floor(ITERATIONS * 0.1)];
    const p50 = sortedUser[Math.floor(ITERATIONS * 0.5)];
    const p90 = sortedUser[Math.floor(ITERATIONS * 0.9)];
    const rivalP50 = sortedRival[Math.floor(ITERATIONS * 0.5)];

    // Build shared 18-bin histogram for SVG visualization
    const minT = Math.min(sortedUser[5], sortedRival[5]);
    const maxT = Math.max(sortedUser[ITERATIONS - 6], sortedRival[ITERATIONS - 6]);
    const BINS = 18;
    const binWidth = Math.max(0.5, (maxT - minT) / BINS);
    const userBins = new Array(BINS).fill(0);
    const rivalBins = new Array(BINS).fill(0);

    for (let i = 0; i < ITERATIONS; i++) {
      const ub = Math.min(BINS - 1, Math.max(0, Math.floor((userTimes[i] - minT) / binWidth)));
      const rb = Math.min(BINS - 1, Math.max(0, Math.floor((rivalTimes[i] - minT) / binWidth)));
      userBins[ub]++;
      rivalBins[rb]++;
    }
    const maxBinCount = Math.max(1, ...userBins, ...rivalBins);

    return {
      iterations: ITERATIONS,
      winProbPct: (userWins / ITERATIONS) * 100,
      p10,
      p50,
      p90,
      rivalP50,
      medianDeltaSec: p50 - rivalP50,
      scRatePct: (scTriggeredCount / ITERATIONS) * 100,
      minT,
      maxT,
      userBins,
      rivalBins,
      maxBinCount,
    };
  }, [circuit, userStints, rivalConfig, pushPace, mcSeed, safePit1, safePit2, stopPlan]);

  // Compute Lap-by-Lap Pace SVG coordinates
  const paceChart = useMemo(() => {
    const laps = deterministic.lapTimes;
    const minLap = Math.min(...laps.map((l) => l.time)) - 0.3;
    const maxLap = Math.max(...laps.map((l) => l.time)) + 0.3;
    const span = Math.max(1, maxLap - minLap);

    const path = laps
      .map((l, i) => {
        const x = ((l.lap - 1) / Math.max(1, circuit.totalLaps - 1)) * 760 + 20;
        const y = 135 - ((l.time - minLap) / span) * 110;
        return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');

    return { path, minLap, maxLap };
  }, [deterministic.lapTimes, circuit.totalLaps]);

  return (
    <div className="py-8 lg:py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8 pb-4 border-b border-zinc-800">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2 font-mono text-xs">
          <div className="inline-flex items-center gap-2 uppercase tracking-widest text-red-500 font-semibold">
            <GitBranch className="w-3.5 h-3.5 text-red-500" />
            STOCHASTIC RACE STRATEGY & MONTE CARLO ENGINE
          </div>
          <span className="text-[10px] text-amber-300 bg-amber-950/50 px-2.5 py-1 rounded border border-amber-800/60 font-bold">
            1,000-ITERATION MONTE CARLO PHYSICS MODEL
          </span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-white">
          Pit Wall Strategy & Monte Carlo Simulator
        </h2>
        <p className="text-sm text-zinc-400 mt-1 max-w-3xl">
          Architect 1-stop and 2-stop Grand Prix race plans, benchmark them across 1,000 stochastic simulations with real circuit Safety Car probabilities and pit-stop variance, and inspect lap-by-lap pace degradation.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Strategy Controls */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-6 rounded-xl bg-zinc-950/85 border border-zinc-800 space-y-5">
            <div className="flex items-center justify-between font-mono text-xs pb-3 border-b border-zinc-800">
              <span className="text-zinc-300 font-bold flex items-center gap-2">
                <Sliders className="w-4 h-4 text-red-500" />
                STRATEGY PARAMETERS
              </span>
              <button
                onClick={() => {
                  setStopPlan(1);
                  setStint1Compound('MEDIUM');
                  setStint2Compound('HARD');
                  setStint3Compound('SOFT');
                  setPitLap1(24);
                  setPitLap2(39);
                  setPushPace('BALANCED');
                  setSafetyCarMode('NONE');
                }}
                className="text-zinc-500 hover:text-white flex items-center gap-1 text-[11px]"
              >
                <RotateCcw className="w-3 h-3" /> Reset
              </button>
            </div>

            {/* 1. Circuit Selector */}
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-zinc-400 mb-2">
                1. Grand Prix Circuit ({circuit.totalLaps} Laps • {Math.round(circuit.historicalScProb * 100)}% SC Prob)
              </label>
              <select
                value={selectedCircuitId}
                onChange={(e) => {
                  const next = CIRCUITS.find((c) => c.id === e.target.value) || CIRCUITS[0];
                  setSelectedCircuitId(next.id);
                  setPitLap1(Math.round(next.totalLaps * 0.44));
                  setPitLap2(Math.round(next.totalLaps * 0.72));
                }}
                className="w-full px-3 py-2.5 rounded-lg bg-zinc-900 border border-zinc-700 text-white font-mono text-xs focus:outline-none focus:border-red-500"
              >
                {CIRCUITS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} — Pit Loss {c.normalPitLossSec}s • SC {Math.round(c.historicalScProb * 100)}%
                  </option>
                ))}
              </select>
            </div>

            {/* 2. Stop Plan Toggle (1-Stop vs 2-Stop) */}
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-zinc-400 mb-2">
                2. Pit Stop Architecture
              </label>
              <div className="grid grid-cols-2 gap-2 font-mono text-xs">
                <button
                  onClick={() => setStopPlan(1)}
                  className={`py-2.5 px-3 rounded-lg border transition-all ${
                    stopPlan === 1
                      ? 'bg-red-600 text-white border-red-500 font-bold'
                      : 'bg-zinc-900/60 text-zinc-400 border-zinc-800 hover:text-white'
                  }`}
                >
                  1-Stop Strategy
                </button>
                <button
                  onClick={() => setStopPlan(2)}
                  className={`py-2.5 px-3 rounded-lg border transition-all ${
                    stopPlan === 2
                      ? 'bg-red-600 text-white border-red-500 font-bold'
                      : 'bg-zinc-900/60 text-zinc-400 border-zinc-800 hover:text-white'
                  }`}
                >
                  2-Stop Aggressive
                </button>
              </div>
            </div>

            {/* 3. Compound Selection */}
            <div className={`grid gap-3 ${stopPlan === 2 ? 'grid-cols-3' : 'grid-cols-2'}`}>
              {[
                { label: 'Stint 1', val: stint1Compound, set: setStint1Compound },
                { label: 'Stint 2', val: stint2Compound, set: setStint2Compound },
                ...(stopPlan === 2
                  ? [{ label: 'Stint 3', val: stint3Compound, set: setStint3Compound }]
                  : []),
              ].map((stintCtrl, idx) => (
                <div key={idx}>
                  <label className="block text-[10px] font-mono uppercase text-zinc-400 mb-1.5">
                    {stintCtrl.label}
                  </label>
                  <div className="flex gap-1">
                    {(['SOFT', 'MEDIUM', 'HARD'] as Compound[]).map((comp) => (
                      <button
                        key={comp}
                        onClick={() => stintCtrl.set(comp)}
                        className={`flex-1 py-2 rounded border text-center font-mono text-xs font-bold transition-all ${
                          stintCtrl.val === comp
                            ? 'bg-zinc-800 text-white'
                            : 'border-zinc-800 bg-zinc-900/50 text-zinc-500 hover:text-white'
                        }`}
                        style={{
                          borderColor:
                            stintCtrl.val === comp ? COMPOUND_PROPERTIES[comp].color : undefined,
                        }}
                      >
                        <span
                          className="inline-block w-1.5 h-1.5 rounded-full mr-1"
                          style={{ backgroundColor: COMPOUND_PROPERTIES[comp].color }}
                        />
                        {comp[0]}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* 4. Pit Lap Sliders */}
            <div className="space-y-3">
              <div>
                <div className="flex items-center justify-between text-xs font-mono mb-1.5">
                  <span className="text-zinc-400 uppercase">
                    Pit Stop 1: <strong className="text-white">Lap {safePit1}</strong>
                  </span>
                  <span className="text-red-500 font-bold">{safePit1}L Stint 1</span>
                </div>
                <input
                  type="range"
                  min={6}
                  max={maxPit1}
                  value={safePit1}
                  onChange={(e) => setPitLap1(Number(e.target.value))}
                  className="w-full accent-red-600 bg-zinc-800 h-2 rounded-lg cursor-pointer"
                />
              </div>

              {stopPlan === 2 && (
                <div>
                  <div className="flex items-center justify-between text-xs font-mono mb-1.5">
                    <span className="text-zinc-400 uppercase">
                      Pit Stop 2: <strong className="text-white">Lap {safePit2}</strong>
                    </span>
                    <span className="text-amber-400 font-bold">
                      {safePit2 - safePit1}L Stint 2 / {circuit.totalLaps - safePit2}L Stint 3
                    </span>
                  </div>
                  <input
                    type="range"
                    min={safePit1 + 6}
                    max={circuit.totalLaps - 5}
                    value={safePit2}
                    onChange={(e) => setPitLap2(Number(e.target.value))}
                    className="w-full accent-amber-500 bg-zinc-800 h-2 rounded-lg cursor-pointer"
                  />
                </div>
              )}
            </div>

            {/* 5. Push Pace & Deterministic Neutralization */}
            <div>
              <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-400 mb-2">
                Driver Pace Management
              </label>
              <div className="grid grid-cols-3 gap-2 font-mono text-xs">
                {(
                  [
                    { id: 'CONSERVE' as PushPace, label: 'Conserve', desc: '-24% wear' },
                    { id: 'BALANCED' as PushPace, label: 'Balanced', desc: 'Baseline' },
                    { id: 'ATTACK' as PushPace, label: 'Max Attack', desc: '+52% wear' },
                  ]
                ).map((mode) => (
                  <button
                    key={mode.id}
                    onClick={() => setPushPace(mode.id)}
                    className={`p-2 rounded-lg border text-left transition-all ${
                      pushPace === mode.id
                        ? 'bg-zinc-900 border-red-600 text-white font-bold'
                        : 'bg-zinc-900/50 border-zinc-800 text-zinc-400 hover:text-white'
                    }`}
                  >
                    <div>{mode.label}</div>
                    <div className="text-[9px] text-zinc-500">{mode.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-400 mb-2">
                Deterministic Pit Lane Condition
              </label>
              <div className="grid grid-cols-3 gap-2 font-mono text-xs">
                {(
                  [
                    { id: 'NONE' as SafetyCarMode, label: 'Green', loss: `${circuit.normalPitLossSec}s` },
                    { id: 'VSC' as SafetyCarMode, label: 'VSC', loss: `${circuit.vscPitLossSec}s` },
                    { id: 'SC' as SafetyCarMode, label: 'Safety Car', loss: `${circuit.scPitLossSec}s` },
                  ]
                ).map((sc) => (
                  <button
                    key={sc.id}
                    onClick={() => setSafetyCarMode(sc.id)}
                    className={`p-2 rounded-lg border text-left transition-all ${
                      safetyCarMode === sc.id
                        ? 'bg-zinc-900 border-amber-500 text-amber-400 font-bold'
                        : 'bg-zinc-900/50 border-zinc-800 text-zinc-400 hover:text-white'
                    }`}
                  >
                    <div>{sc.label}</div>
                    <div className="text-[9px] text-zinc-500">Loss: {sc.loss}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Monte Carlo Results, Histogram & Lap-by-Lap Pace */}
        <div className="lg:col-span-7 space-y-5">
          {/* 1. Primary Deterministic + Stint Bar Card */}
          <div className="p-6 rounded-xl bg-zinc-950/90 border border-zinc-800 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-zinc-400 pb-3 border-b border-zinc-800">
              <span className="flex items-center gap-2 text-zinc-200 font-bold">
                <Timer className="w-4 h-4 text-red-500" />
                BASE RACE DURATION & STINT ARCHITECTURE
              </span>
              <span className="text-emerald-400">
                UNDERCUT OUT-LAP: +{deterministic.undercutDelta.toFixed(2)}s
              </span>
            </div>

            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <div>
                <div className="text-3xl sm:text-4xl font-black text-white font-mono tracking-tight">
                  {deterministic.formattedTime}
                </div>
                <div className="text-[11px] text-zinc-400 font-mono mt-1">
                  PIT LOSS: <strong className="text-white">{deterministic.totalPitLoss.toFixed(1)}s</strong> • AVG LAP:{' '}
                  <strong className="text-white">
                    {(deterministic.totalRaceTimeSec / circuit.totalLaps).toFixed(2)}s
                  </strong>
                </div>
              </div>

              {/* Win Probability Pill */}
              <div className="px-4 py-2.5 rounded-lg bg-zinc-900 border border-zinc-700 font-mono text-right">
                <div className="text-[10px] text-zinc-400 uppercase">VS {rivalConfig.label}</div>
                <div
                  className={`text-2xl font-black ${
                    monteCarlo.winProbPct >= 50 ? 'text-emerald-400' : 'text-red-400'
                  }`}
                >
                  {monteCarlo.winProbPct.toFixed(1)}% WIN PROB
                </div>
              </div>
            </div>

            {/* Visual Multi-Stint Progress Bar */}
            <div className="h-7 w-full rounded-md bg-zinc-900 border border-zinc-800 flex overflow-hidden p-0.5 gap-0.5">
              {userStints.map((stint, idx) => {
                const laps = stint.endLap - stint.startLap + 1;
                return (
                  <div
                    key={idx}
                    className="h-full rounded-xs flex items-center justify-center text-[10px] font-mono font-bold text-black transition-all truncate px-1"
                    style={{
                      width: `${(laps / circuit.totalLaps) * 100}%`,
                      backgroundColor: COMPOUND_PROPERTIES[stint.compound].color,
                    }}
                  >
                    S{idx + 1}: {stint.compound[0]} ({laps}L)
                  </div>
                );
              })}
            </div>

            {/* Regulatory & Cliff Alerts */}
            <div className="space-y-2">
              {deterministic.isIllegalSameCompound && (
                <div className="p-2.5 rounded-lg bg-amber-950/40 border border-amber-600/70 text-[11px] text-amber-200 flex items-start gap-2 font-mono">
                  <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                  <span>
                    <strong>FIA ART. 30.5.n VIOLATION:</strong> Dry Grands Prix require at least two distinct slick tyre compounds.
                  </span>
                </div>
              )}

              {deterministic.cliffWarnings.map((warn, i) => (
                <div
                  key={i}
                  className="p-2.5 rounded-lg bg-red-950/40 border border-red-800/60 text-[11px] text-red-300 flex items-center gap-2 font-mono"
                >
                  <AlertTriangle className="w-4 h-4 text-red-500 flex-shrink-0" />
                  <span>
                    <strong>THERMAL CLIFF:</strong> {warn}
                  </span>
                </div>
              ))}

              {!deterministic.isIllegalSameCompound && deterministic.cliffWarnings.length === 0 && (
                <div className="p-2.5 rounded-lg bg-emerald-950/40 border border-emerald-800/60 text-[11px] text-emerald-300 flex items-center gap-2 font-mono">
                  <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>
                    <strong>OPTIMAL & LEGAL WINDOW:</strong> FIA compliant two-compound allocation operating inside thermal thresholds.
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* 2. 1,000-Iteration Monte Carlo Distribution Histogram */}
          <div className="p-6 rounded-xl bg-zinc-950/90 border border-zinc-800 space-y-4 font-mono">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-zinc-800 text-xs">
              <span className="text-zinc-200 font-bold flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-amber-500" />
                MONTE CARLO DISTRIBUTION (N = 1,000 SIMULATED RACES)
              </span>
              <button
                onClick={() => setMcSeed((s) => s + 137)}
                className="px-2.5 py-1 rounded bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 text-[10px] flex items-center gap-1.5"
              >
                <Dice5 className="w-3.5 h-3.5 text-red-500" />
                Resample 1,000 Sims
              </button>
            </div>

            {/* Confidence Interval Stat Row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
              <div className="p-2.5 rounded bg-zinc-900/70 border border-zinc-800">
                <div className="text-[9px] text-zinc-500">P10 (LUCKY SC)</div>
                <div className="text-sm font-bold text-emerald-400 mt-0.5">{formatDuration(monteCarlo.p10)}</div>
              </div>
              <div className="p-2.5 rounded bg-zinc-900/70 border border-zinc-800">
                <div className="text-[9px] text-zinc-500">P50 MEDIAN TIME</div>
                <div className="text-sm font-bold text-white mt-0.5">{formatDuration(monteCarlo.p50)}</div>
              </div>
              <div className="p-2.5 rounded bg-zinc-900/70 border border-zinc-800">
                <div className="text-[9px] text-zinc-500">P90 (SLOW STOP)</div>
                <div className="text-sm font-bold text-red-400 mt-0.5">{formatDuration(monteCarlo.p90)}</div>
              </div>
              <div className="p-2.5 rounded bg-zinc-900/70 border border-zinc-800">
                <div className="text-[9px] text-zinc-500">MEDIAN VS RIVAL</div>
                <div
                  className={`text-sm font-bold mt-0.5 ${
                    monteCarlo.medianDeltaSec <= 0 ? 'text-emerald-400' : 'text-red-400'
                  }`}
                >
                  {monteCarlo.medianDeltaSec > 0 ? '+' : ''}
                  {monteCarlo.medianDeltaSec.toFixed(2)}s
                </div>
              </div>
            </div>

            {/* Dual-Overlay SVG Histogram */}
            <div>
              <div className="flex items-center justify-between text-[10px] text-zinc-400 mb-2">
                <div className="flex items-center gap-4">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 bg-red-500/80 rounded-xs" /> Your Strategy
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 bg-cyan-400/50 rounded-xs border border-cyan-400" /> {rivalConfig.label}
                  </span>
                </div>
                <span className="text-zinc-500">SC triggered in {monteCarlo.scRatePct.toFixed(0)}% of runs</span>
              </div>

              <svg viewBox="0 0 720 130" className="w-full h-32 select-none">
                <line x1="0" y1="112" x2="720" y2="112" stroke="#27272a" strokeWidth="1" />
                {monteCarlo.userBins.map((count, idx) => {
                  const barW = 720 / monteCarlo.userBins.length;
                  const x = idx * barW + 2;
                  const hUser = (count / monteCarlo.maxBinCount) * 98;
                  const hRival = (monteCarlo.rivalBins[idx] / monteCarlo.maxBinCount) * 98;
                  return (
                    <g key={idx}>
                      {/* Rival bin behind */}
                      <rect
                        x={x + 4}
                        y={112 - hRival}
                        width={barW - 8}
                        height={hRival}
                        fill="#06b6d4"
                        fillOpacity="0.32"
                        stroke="#06b6d4"
                        strokeOpacity="0.6"
                        strokeWidth="0.8"
                      />
                      {/* User bin */}
                      <rect
                        x={x + 1}
                        y={112 - hUser}
                        width={barW - 8}
                        height={hUser}
                        fill="#ef4444"
                        fillOpacity="0.72"
                      />
                    </g>
                  );
                })}
                <text x="4" y="126" fill="#71717a" fontSize="9" fontFamily="monospace">
                  Faster ({formatDuration(monteCarlo.minT)})
                </text>
                <text x="716" y="126" fill="#71717a" fontSize="9" textAnchor="end" fontFamily="monospace">
                  Slower ({formatDuration(monteCarlo.maxT)})
                </text>
              </svg>
            </div>
          </div>

          {/* 3. Lap-by-Lap Pace Evolution Trace */}
          <div className="p-5 rounded-xl bg-zinc-950/85 border border-zinc-800 space-y-2 font-mono text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-zinc-800">
              <span className="text-zinc-300 font-bold flex items-center gap-2">
                <TrendingDown className="w-4 h-4 text-cyan-400" />
                LAP-BY-LAP PACE EVOLUTION (FUEL BURN + TYRE WEAR)
              </span>
              <span className="text-[10px] text-zinc-500">
                <Flame className="w-3 h-3 inline text-amber-500 mr-1" />
                LOWER = FASTER
              </span>
            </div>

            <svg viewBox="0 0 800 155" className="w-full h-36 select-none">
              <line x1="20" y1="25" x2="780" y2="25" stroke="#27272a" strokeWidth="0.8" strokeDasharray="3 3" />
              <text x="24" y="21" fill="#71717a" fontSize="9">{paceChart.maxLap.toFixed(1)}s (Slower / Worn)</text>
              <line x1="20" y1="135" x2="780" y2="135" stroke="#27272a" strokeWidth="0.8" />
              <text x="24" y="131" fill="#71717a" fontSize="9">{paceChart.minLap.toFixed(1)}s (Faster / Fresh)</text>

              {/* Pit stop vertical lines */}
              {userStints.slice(0, -1).map((s, idx) => {
                const px = ((s.endLap - 1) / Math.max(1, circuit.totalLaps - 1)) * 760 + 20;
                return (
                  <g key={idx}>
                    <line x1={px} y1="15" x2={px} y2="140" stroke="#ef4444" strokeWidth="1.2" strokeDasharray="4 2" />
                    <text x={px + 4} y="38" fill="#ef4444" fontSize="9">PIT L{s.endLap}</text>
                  </g>
                );
              })}

              <path
                d={paceChart.path}
                fill="none"
                stroke="#06b6d4"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
};
