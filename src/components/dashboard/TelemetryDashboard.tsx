'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  SILVERSTONE_TELEMETRY,
  TYRE_DEG_CURVE,
} from '@/data/telemetryData';
import {
  Activity,
  Gauge,
  Sliders,
  Zap,
  Layers,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Wind,
  Cpu,
} from 'lucide-react';

type TelemetryTabType = 'SPEED' | 'PEDALS' | 'POWERTRAIN' | 'DELTA' | 'TYRES';

interface TelemetrySample {
  distanceM: number;
  cornerName?: string;
  speed1: number;
  speed2: number;
  throttle1: number;
  throttle2: number;
  brake1: number;
  brake2: number;
  gear1: number;
  gear2: number;
  rpm1: number;
  rpm2: number;
  drs1: boolean;
  drs2: boolean;
  deltaSeconds: number;
}

interface TelemetryPayload {
  source: 'OPENF1_LIVE' | 'CALIBRATED_SAMPLE';
  fetchedAt?: string;
  session: {
    sessionKey: number;
    name: string;
    circuit: string;
    country: string;
    year: number;
    lengthM: number;
    corners: { distanceM: number; label: string }[];
  };
  driver1: {
    number: number;
    lapNumber: number;
    lapDurationSec: number | null;
    lapDurationFormatted: string;
    speedTrapKmh: number;
    maxSpeedKmh: number;
    maxRpm: number;
    rawSamples: number;
  };
  driver2: {
    number: number;
    lapNumber: number;
    lapDurationSec: number | null;
    lapDurationFormatted: string;
    speedTrapKmh: number;
    maxSpeedKmh: number;
    maxRpm: number;
    rawSamples: number;
  };
  sectors: {
    sector: number;
    driver1Sec: number | null;
    driver2Sec: number | null;
    driver1Formatted: string;
    driver2Formatted: string;
    deltaSec: number | null;
  }[];
  points: TelemetrySample[];
}

interface GridDriverOption {
  number: number;
  code: string;
  name: string;
  team: string;
  color: string;
}

const SESSION_OPTIONS = [
  { key: 9554, label: '2024 British GP — Silverstone Q3', circuit: 'Silverstone' },
  { key: 9586, label: '2024 Italian GP — Monza Q3', circuit: 'Monza' },
  { key: 9519, label: '2024 Monaco GP — Monte Carlo Q3', circuit: 'Monaco' },
  { key: 9570, label: '2024 Belgian GP — Spa-Francorchamps Q3', circuit: 'Spa' },
  { key: 9492, label: '2024 Japanese GP — Suzuka Q3', circuit: 'Suzuka' },
  { key: 9602, label: '2024 Singapore GP — Marina Bay Q3', circuit: 'Singapore' },
];

const GRID_DRIVERS: GridDriverOption[] = [
  { number: 1, code: 'VER', name: 'Max Verstappen', team: 'Red Bull Racing', color: '#EF4444' },
  { number: 44, code: 'HAM', name: 'Lewis Hamilton', team: 'Mercedes-AMG (2024)', color: '#06B6D4' },
  { number: 4, code: 'NOR', name: 'Lando Norris', team: 'McLaren', color: '#F97316' },
  { number: 16, code: 'LEC', name: 'Charles Leclerc', team: 'Ferrari', color: '#DC2626' },
  { number: 63, code: 'RUS', name: 'George Russell', team: 'Mercedes-AMG', color: '#14B8A6' },
  { number: 81, code: 'PIA', name: 'Oscar Piastri', team: 'McLaren', color: '#FB923C' },
  { number: 55, code: 'SAI', name: 'Carlos Sainz', team: 'Ferrari (2024)', color: '#F43F5E' },
  { number: 14, code: 'ALO', name: 'Fernando Alonso', team: 'Aston Martin', color: '#10B981' },
];

function buildFallbackPayload(): TelemetryPayload {
  return {
    source: 'CALIBRATED_SAMPLE',
    session: {
      sessionKey: 9554,
      name: 'Silverstone Calibrated Reference (Sample)',
      circuit: 'Silverstone',
      country: 'United Kingdom',
      year: 2024,
      lengthM: 5891,
      corners: [
        { distanceM: 350, label: 'Abbey' },
        { distanceM: 980, label: 'Village' },
        { distanceM: 1700, label: 'Wellington' },
        { distanceM: 2250, label: 'Brooklands' },
        { distanceM: 3350, label: 'Copse' },
        { distanceM: 4000, label: 'Maggotts/Becketts' },
        { distanceM: 4800, label: 'Hangar Str.' },
        { distanceM: 5200, label: 'Stowe' },
        { distanceM: 5650, label: 'Club' },
      ],
    },
    driver1: {
      number: 1,
      lapNumber: 18,
      lapDurationSec: 86.72,
      lapDurationFormatted: '1:26.720',
      speedTrapKmh: 326,
      maxSpeedKmh: 326,
      maxRpm: 12150,
      rawSamples: SILVERSTONE_TELEMETRY.length,
    },
    driver2: {
      number: 44,
      lapNumber: 20,
      lapDurationSec: 86.902,
      lapDurationFormatted: '1:26.902',
      speedTrapKmh: 331,
      maxSpeedKmh: 331,
      maxRpm: 12280,
      rawSamples: SILVERSTONE_TELEMETRY.length,
    },
    sectors: [
      { sector: 1, driver1Sec: 27.412, driver2Sec: 27.42, driver1Formatted: '27.412', driver2Formatted: '27.420', deltaSec: -0.008 },
      { sector: 2, driver1Sec: 34.821, driver2Sec: 34.995, driver1Formatted: '34.821', driver2Formatted: '34.995', deltaSec: -0.174 },
      { sector: 3, driver1Sec: 24.498, driver2Sec: 24.502, driver1Formatted: '24.498', driver2Formatted: '24.502', deltaSec: -0.004 },
    ],
    points: SILVERSTONE_TELEMETRY.map((p) => ({
      distanceM: p.distanceM,
      cornerName: p.cornerName,
      speed1: p.speedVerstappen,
      speed2: p.speedHamilton,
      throttle1: p.throttleVerstappen,
      throttle2: p.throttleHamilton,
      brake1: p.brakeVerstappen,
      brake2: p.brakeHamilton,
      gear1: p.gearVerstappen,
      gear2: p.gearHamilton,
      rpm1: 8200 + p.gearVerstappen * 420 + Math.round(p.speedVerstappen * 2.5),
      rpm2: 8150 + p.gearHamilton * 430 + Math.round(p.speedHamilton * 2.6),
      drs1: p.distanceM >= 1450 && p.distanceM <= 1900 || p.distanceM >= 4450 && p.distanceM <= 4950,
      drs2: p.distanceM >= 1450 && p.distanceM <= 1900 || p.distanceM >= 4450 && p.distanceM <= 4950,
      deltaSeconds: p.deltaSeconds,
    })),
  };
}

export const TelemetryDashboard: React.FC = () => {
  const [selectedSessionKey, setSelectedSessionKey] = useState<number>(9554);
  const [driver1Num, setDriver1Num] = useState<number>(1);
  const [driver2Num, setDriver2Num] = useState<number>(44);
  const [activeDistanceIndex, setActiveDistanceIndex] = useState<number>(60);
  const [activeTelemetryTab, setActiveTelemetryTab] = useState<TelemetryTabType>('SPEED');

  const [telemetry, setTelemetry] = useState<TelemetryPayload>(() => buildFallbackPayload());
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const driver1Meta = GRID_DRIVERS.find((d) => d.number === driver1Num) || GRID_DRIVERS[0];
  const driver2Meta = GRID_DRIVERS.find((d) => d.number === driver2Num) || GRID_DRIVERS[1];

  // Ensure distinct chart stroke colors even if two Ferrari/McLaren teammates are picked
  const color1 = '#EF4444'; // High-contrast Racing Red for Driver A
  const color2 = '#06B6D4'; // High-contrast Telemetry Cyan for Driver B

  const loadLiveTelemetry = useCallback(async (sessionKey: number, d1: number, d2: number) => {
    setIsLoading(true);
    setFetchError(null);
    try {
      const res = await fetch(
        `/api/telemetry?sessionKey=${sessionKey}&driver1=${d1}&driver2=${d2}`
      );
      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        throw new Error(errBody.error || `HTTP ${res.status}`);
      }
      const data: TelemetryPayload = await res.json();
      setTelemetry(data);
      setActiveDistanceIndex(Math.floor(data.points.length * 0.55));
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to reach OpenF1 API';
      setFetchError(msg);
      const fallback = buildFallbackPayload();
      setTelemetry(fallback);
      setActiveDistanceIndex(Math.min(15, fallback.points.length - 1));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLiveTelemetry(selectedSessionKey, driver1Num, driver2Num);
  }, [selectedSessionKey, driver1Num, driver2Num, loadLiveTelemetry]);

  const points = telemetry.points;
  const safeIndex = Math.min(Math.max(0, activeDistanceIndex), Math.max(0, points.length - 1));
  const currentPoint: TelemetrySample = points[safeIndex] || points[0];
  const maxDistance = telemetry.session.lengthM || 5891;
  const maxSpeed = 360;

  // Dynamic delta bounds for chart scaling
  const deltaBounds = useMemo(() => {
    let maxAbs = 0.25;
    for (const p of points) {
      const a = Math.abs(p.deltaSeconds);
      if (a > maxAbs) maxAbs = a;
    }
    return Math.min(2.5, Math.ceil(maxAbs * 10) / 10 + 0.1);
  }, [points]);

  // SVG Path generators
  const speedPath1 = useMemo(() => {
    return points
      .map((p, i) => {
        const x = (p.distanceM / maxDistance) * 800;
        const y = 240 - (p.speed1 / maxSpeed) * 210;
        return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  }, [points, maxDistance]);

  const speedPath2 = useMemo(() => {
    return points
      .map((p, i) => {
        const x = (p.distanceM / maxDistance) * 800;
        const y = 240 - (p.speed2 / maxSpeed) * 210;
        return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  }, [points, maxDistance]);

  const throttlePath1 = useMemo(() => {
    return points
      .map((p, i) => {
        const x = (p.distanceM / maxDistance) * 800;
        const y = 110 - (p.throttle1 / 100) * 85;
        return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  }, [points, maxDistance]);

  const throttlePath2 = useMemo(() => {
    return points
      .map((p, i) => {
        const x = (p.distanceM / maxDistance) * 800;
        const y = 110 - (p.throttle2 / 100) * 85;
        return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  }, [points, maxDistance]);

  const brakePath1 = useMemo(() => {
    return points
      .map((p, i) => {
        const x = (p.distanceM / maxDistance) * 800;
        const y = 225 - (p.brake1 / 100) * 80;
        return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  }, [points, maxDistance]);

  const brakePath2 = useMemo(() => {
    return points
      .map((p, i) => {
        const x = (p.distanceM / maxDistance) * 800;
        const y = 225 - (p.brake2 / 100) * 80;
        return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  }, [points, maxDistance]);

  const rpmPath1 = useMemo(() => {
    return points
      .map((p, i) => {
        const x = (p.distanceM / maxDistance) * 800;
        const clamped = Math.max(4000, Math.min(13500, p.rpm1));
        const y = 125 - ((clamped - 4000) / 9500) * 100;
        return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  }, [points, maxDistance]);

  const rpmPath2 = useMemo(() => {
    return points
      .map((p, i) => {
        const x = (p.distanceM / maxDistance) * 800;
        const clamped = Math.max(4000, Math.min(13500, p.rpm2));
        const y = 125 - ((clamped - 4000) / 9500) * 100;
        return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  }, [points, maxDistance]);

  const gearPath1 = useMemo(() => {
    return points
      .map((p, i) => {
        const x = (p.distanceM / maxDistance) * 800;
        const y = 230 - (Math.max(1, Math.min(8, p.gear1)) / 8) * 75;
        return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  }, [points, maxDistance]);

  const gearPath2 = useMemo(() => {
    return points
      .map((p, i) => {
        const x = (p.distanceM / maxDistance) * 800;
        const y = 230 - (Math.max(1, Math.min(8, p.gear2)) / 8) * 75;
        return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  }, [points, maxDistance]);

  const deltaPath = useMemo(() => {
    return points
      .map((p, i) => {
        const x = (p.distanceM / maxDistance) * 800;
        const clamped = Math.max(-deltaBounds, Math.min(deltaBounds, p.deltaSeconds));
        // negative delta (Driver 1 faster) goes UP? Convention: below 0 line = Driver 1 ahead, above = Driver 2 ahead
        const y = 100 - (clamped / deltaBounds) * 75;
        return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  }, [points, maxDistance, deltaBounds]);

  // DRS active spans for shading on Speed chart
  const drsBands = useMemo(() => {
    const bands: { x1: number; x2: number }[] = [];
    let startX: number | null = null;
    for (let i = 0; i < points.length; i++) {
      const active = points[i].drs1 || points[i].drs2;
      const x = (points[i].distanceM / maxDistance) * 800;
      if (active && startX === null) {
        startX = x;
      } else if (!active && startX !== null) {
        bands.push({ x1: startX, x2: x });
        startX = null;
      }
    }
    if (startX !== null) bands.push({ x1: startX, x2: 800 });
    return bands;
  }, [points, maxDistance]);

  const handleChartPointer = (
    e: React.MouseEvent<SVGSVGElement> | React.TouchEvent<SVGSVGElement>
  ) => {
    if (points.length === 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const relX = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const targetDist = relX * maxDistance;
    let closestIdx = 0;
    let minDiff = Infinity;
    points.forEach((p, idx) => {
      const diff = Math.abs(p.distanceM - targetDist);
      if (diff < minDiff) {
        minDiff = diff;
        closestIdx = idx;
      }
    });
    setActiveDistanceIndex(closestIdx);
  };

  const scrubX = currentPoint ? (currentPoint.distanceM / maxDistance) * 800 : 0;

  return (
    <div className="py-8 lg:py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-6 pb-4 border-b border-zinc-800">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2 font-mono text-xs">
          <div className="inline-flex items-center gap-2 uppercase tracking-widest text-red-500 font-semibold">
            <Activity className="w-3.5 h-3.5 text-red-500" />
            OPENF1 / FIA LIVE TELEMETRY DATA LAB
          </div>

          {telemetry.source === 'OPENF1_LIVE' ? (
            <span className="inline-flex items-center gap-1.5 text-[10px] text-emerald-300 bg-emerald-950/60 px-2.5 py-1 rounded border border-emerald-700/60 font-bold">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              VERIFIED FIA / OPENF1 TELEMETRY ({telemetry.driver1.rawSamples + telemetry.driver2.rawSamples} ECU SAMPLES)
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-[10px] text-amber-300 bg-amber-950/50 px-2.5 py-1 rounded border border-amber-700/60 font-bold">
              <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
              CALIBRATED SAMPLE FALLBACK (OPENF1 OFFLINE)
            </span>
          )}
        </div>
        <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-white">
          Multi-Session High-Frequency Telemetry
        </h2>
        <p className="text-sm text-zinc-400 mt-1 max-w-3xl">
          Compare genuine FIA qualifying telemetry streams pulled directly from OpenF1 across 6 iconic 2024 Grands Prix. Scrub anywhere on the charts to inspect speed, RPM, gears, DRS deployment, and corner-by-corner lap delta.
        </p>
      </div>

      {/* Live Session & Driver Comparison Control Bar */}
      <div className="p-4 rounded-xl bg-zinc-950/90 border border-zinc-800 mb-6 grid grid-cols-1 md:grid-cols-12 gap-3 items-end font-mono text-xs">
        <div className="md:col-span-5">
          <label className="block text-[10px] text-zinc-400 uppercase mb-1.5">
            1. FIA Qualifying Session (OpenF1 Live API)
          </label>
          <select
            value={selectedSessionKey}
            onChange={(e) => setSelectedSessionKey(Number(e.target.value))}
            className="w-full px-3 py-2.5 rounded-lg bg-zinc-900 border border-zinc-700 text-white text-xs focus:outline-none focus:border-red-500"
          >
            {SESSION_OPTIONS.map((s) => (
              <option key={s.key} value={s.key}>
                {s.label}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <label className="block text-[10px] text-red-400 uppercase mb-1.5 font-bold">
            2. Driver A (Red Trace)
          </label>
          <select
            value={driver1Num}
            onChange={(e) => {
              const next = Number(e.target.value);
              if (next === driver2Num) setDriver2Num(driver1Num);
              setDriver1Num(next);
            }}
            className="w-full px-3 py-2.5 rounded-lg bg-zinc-900 border border-red-700/60 text-white text-xs focus:outline-none focus:border-red-500"
          >
            {GRID_DRIVERS.map((d) => (
              <option key={d.number} value={d.number}>
                #{d.number} {d.code} — {d.name}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <label className="block text-[10px] text-cyan-400 uppercase mb-1.5 font-bold">
            3. Driver B (Cyan Trace)
          </label>
          <select
            value={driver2Num}
            onChange={(e) => {
              const next = Number(e.target.value);
              if (next === driver1Num) setDriver1Num(driver2Num);
              setDriver2Num(next);
            }}
            className="w-full px-3 py-2.5 rounded-lg bg-zinc-900 border border-cyan-700/60 text-white text-xs focus:outline-none focus:border-cyan-500"
          >
            {GRID_DRIVERS.map((d) => (
              <option key={d.number} value={d.number}>
                #{d.number} {d.code} — {d.name}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-1">
          <button
            onClick={() => loadLiveTelemetry(selectedSessionKey, driver1Num, driver2Num)}
            disabled={isLoading}
            className="w-full py-2.5 px-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 flex items-center justify-center gap-1.5 disabled:opacity-50"
            title="Refresh OpenF1 Telemetry"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-red-500' : ''}`} />
          </button>
        </div>
      </div>

      {fetchError && (
        <div className="mb-6 p-3 rounded-lg bg-amber-950/40 border border-amber-800/60 text-xs font-mono text-amber-300 flex items-center justify-between gap-3">
          <span>
            OpenF1 session lookup note ({fetchError}). Showing calibrated Silverstone fallback model.
          </span>
          <button
            onClick={() => loadLiveTelemetry(selectedSessionKey, driver1Num, driver2Num)}
            className="px-2.5 py-1 rounded bg-amber-900/60 hover:bg-amber-800 text-white font-bold flex-shrink-0"
          >
            Retry Live
          </button>
        </div>
      )}

      {/* Top Scrubber & Live ECU Channel Readout */}
      <div className="p-4 sm:p-5 rounded-xl bg-zinc-950/90 border border-zinc-800 mb-6 font-mono">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-zinc-800 text-xs">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-red-600 animate-ping" />
            <span className="text-zinc-400">SECTOR / CORNER:</span>
            <span className="text-white font-bold text-sm">
              {currentPoint?.cornerName || `${telemetry.session.circuit} — ${currentPoint?.distanceM ?? 0} m`}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs">
            <span>
              DISTANCE: <strong className="text-white">{currentPoint?.distanceM ?? 0} m</strong> / {maxDistance} m
            </span>
            <span className="text-zinc-600">|</span>
            <span>
              LIVE DELTA ({driver1Meta.code} vs {driver2Meta.code}):{' '}
              <strong
                className={
                  (currentPoint?.deltaSeconds ?? 0) <= 0 ? 'text-red-400' : 'text-cyan-400'
                }
              >
                {(currentPoint?.deltaSeconds ?? 0) > 0 ? '+' : ''}
                {(currentPoint?.deltaSeconds ?? 0).toFixed(3)}s
              </strong>
            </span>
          </div>
        </div>

        {/* 5 Live ECU Telemetry Boxes */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 pt-3 text-xs">
          <div className="p-3 rounded-lg bg-zinc-900/60 border border-zinc-800">
            <div className="text-[10px] text-zinc-500 flex items-center justify-between">
              <span>SPEED (KM/H)</span>
              <Gauge className="w-3 h-3 text-amber-500" />
            </div>
            <div className="mt-1 flex items-baseline justify-between">
              <div>
                <span className="text-[10px] text-red-500 font-bold mr-1">{driver1Meta.code}:</span>
                <span className="text-lg font-bold text-white">{currentPoint?.speed1 ?? 0}</span>
              </div>
              <div>
                <span className="text-[10px] text-cyan-400 font-bold mr-1">{driver2Meta.code}:</span>
                <span className="text-lg font-bold text-white">{currentPoint?.speed2 ?? 0}</span>
              </div>
            </div>
          </div>

          <div className="p-3 rounded-lg bg-zinc-900/60 border border-zinc-800">
            <div className="text-[10px] text-zinc-500 flex items-center justify-between">
              <span>THROTTLE %</span>
              <Zap className="w-3 h-3 text-emerald-400" />
            </div>
            <div className="mt-1 flex items-baseline justify-between">
              <div>
                <span className="text-[10px] text-red-500 font-bold mr-1">{driver1Meta.code}:</span>
                <span className="text-lg font-bold text-emerald-400">{currentPoint?.throttle1 ?? 0}%</span>
              </div>
              <div>
                <span className="text-[10px] text-cyan-400 font-bold mr-1">{driver2Meta.code}:</span>
                <span className="text-lg font-bold text-emerald-400">{currentPoint?.throttle2 ?? 0}%</span>
              </div>
            </div>
          </div>

          <div className="p-3 rounded-lg bg-zinc-900/60 border border-zinc-800">
            <div className="text-[10px] text-zinc-500 flex items-center justify-between">
              <span>BRAKE %</span>
              <Activity className="w-3 h-3 text-red-500" />
            </div>
            <div className="mt-1 flex items-baseline justify-between">
              <div>
                <span className="text-[10px] text-red-500 font-bold mr-1">{driver1Meta.code}:</span>
                <span className="text-lg font-bold text-red-400">{currentPoint?.brake1 ?? 0}%</span>
              </div>
              <div>
                <span className="text-[10px] text-cyan-400 font-bold mr-1">{driver2Meta.code}:</span>
                <span className="text-lg font-bold text-red-400">{currentPoint?.brake2 ?? 0}%</span>
              </div>
            </div>
          </div>

          <div className="p-3 rounded-lg bg-zinc-900/60 border border-zinc-800">
            <div className="text-[10px] text-zinc-500 flex items-center justify-between">
              <span>ENGINE RPM & GEAR</span>
              <Cpu className="w-3 h-3 text-purple-400" />
            </div>
            <div className="mt-1 flex items-baseline justify-between">
              <div>
                <span className="text-[10px] text-red-500 font-bold mr-1">G{currentPoint?.gear1 ?? 0}</span>
                <span className="text-sm font-bold text-purple-300">{currentPoint?.rpm1 ?? 0}</span>
              </div>
              <div>
                <span className="text-[10px] text-cyan-400 font-bold mr-1">G{currentPoint?.gear2 ?? 0}</span>
                <span className="text-sm font-bold text-purple-300">{currentPoint?.rpm2 ?? 0}</span>
              </div>
            </div>
          </div>

          <div className="p-3 rounded-lg bg-zinc-900/60 border border-zinc-800 col-span-2 sm:col-span-1">
            <div className="text-[10px] text-zinc-500 flex items-center justify-between">
              <span>DRS FLAP STATUS</span>
              <Wind className="w-3 h-3 text-emerald-400" />
            </div>
            <div className="mt-1.5 flex items-center justify-between gap-2">
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                  currentPoint?.drs1
                    ? 'bg-emerald-950/70 text-emerald-300 border-emerald-500'
                    : 'bg-zinc-950 text-zinc-500 border-zinc-800'
                }`}
              >
                {driver1Meta.code}: {currentPoint?.drs1 ? 'OPEN' : 'CLOSED'}
              </span>
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                  currentPoint?.drs2
                    ? 'bg-emerald-950/70 text-emerald-300 border-emerald-500'
                    : 'bg-zinc-950 text-zinc-500 border-zinc-800'
                }`}
              >
                {driver2Meta.code}: {currentPoint?.drs2 ? 'OPEN' : 'CLOSED'}
              </span>
            </div>
          </div>
        </div>

        {/* Distance Scrubber Slider */}
        <div className="mt-4 pt-3 border-t border-zinc-800/80">
          <div className="flex items-center justify-between text-[11px] text-zinc-400 mb-1.5">
            <span>SCRUB LAP DISTANCE (OR HOVER DIRECTLY OVER CHARTS):</span>
            <span className="text-white font-bold">
              {((currentPoint?.distanceM ?? 0) / maxDistance * 100).toFixed(1)}% OF LAP
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={Math.max(0, points.length - 1)}
            value={safeIndex}
            onChange={(e) => setActiveDistanceIndex(Number(e.target.value))}
            className="w-full accent-red-600 bg-zinc-800 h-2 rounded-lg cursor-pointer"
          />
        </div>
      </div>

      {/* Chart Channel Switcher Tabs */}
      <div className="flex items-center gap-2 mb-4 font-mono text-xs overflow-x-auto pb-1 scrollbar-thin">
        {(
          [
            { id: 'SPEED' as TelemetryTabType, label: 'Speed + DRS Zones' },
            { id: 'PEDALS' as TelemetryTabType, label: 'Throttle & Brake %' },
            { id: 'POWERTRAIN' as TelemetryTabType, label: 'RPM & Gear Trace' },
            { id: 'DELTA' as TelemetryTabType, label: 'Continuous Lap Delta' },
            { id: 'TYRES' as TelemetryTabType, label: 'Tyre Deg Model' },
          ]
        ).map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTelemetryTab(tab.id)}
            className={`px-3.5 py-2 rounded-lg border whitespace-nowrap transition-all ${
              activeTelemetryTab === tab.id
                ? 'bg-red-600 text-white border-red-500 font-bold shadow-md shadow-red-950/40'
                : 'bg-zinc-900/80 text-zinc-400 hover:text-zinc-200 border-zinc-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Primary SVG Chart Canvas */}
      <div className="p-6 rounded-xl bg-zinc-950/90 border border-zinc-800 relative overflow-hidden mb-8">
        {isLoading && (
          <div className="absolute inset-0 z-20 bg-zinc-950/80 backdrop-blur-xs flex flex-col items-center justify-center font-mono text-xs gap-2">
            <RefreshCw className="w-6 h-6 text-red-500 animate-spin" />
            <span className="text-zinc-200 font-bold">
              STREAMING FIA TELEMETRY FROM OPENF1...
            </span>
            <span className="text-zinc-500">
              Synchronizing distance channels for #{driver1Num} vs #{driver2Num}
            </span>
          </div>
        )}

        {/* Chart Header & Legend */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-zinc-800 font-mono text-xs">
          <div className="flex flex-wrap items-center gap-5">
            <span className="flex items-center gap-2 text-zinc-100">
              <span className="w-3.5 h-1 bg-red-500 rounded-sm" />
              <span>
                #{driver1Meta.number} {driver1Meta.name} —{' '}
                <strong className="text-white">{telemetry.driver1.lapDurationFormatted}</strong>{' '}
                <span className="text-zinc-500">(L{telemetry.driver1.lapNumber})</span>
              </span>
            </span>
            <span className="flex items-center gap-2 text-zinc-300">
              <span className="w-3.5 h-1 bg-cyan-400 rounded-sm" />
              <span>
                #{driver2Meta.number} {driver2Meta.name} —{' '}
                <strong className="text-white">{telemetry.driver2.lapDurationFormatted}</strong>{' '}
                <span className="text-zinc-500">(L{telemetry.driver2.lapNumber})</span>
              </span>
            </span>
          </div>
          <span className="text-[11px] text-zinc-500 uppercase">
            {telemetry.session.name}
          </span>
        </div>

        {/* 1. SPEED TRACE CHART + DRS BANDS */}
        {activeTelemetryTab === 'SPEED' && (
          <div className="relative">
            <svg
              viewBox="0 0 800 265"
              className="w-full h-64 sm:h-80 select-none overflow-visible cursor-crosshair"
              onMouseMove={handleChartPointer}
              onClick={handleChartPointer}
              onTouchMove={handleChartPointer}
            >
              {/* Shaded DRS Activation Zones */}
              {drsBands.map((b, i) => (
                <g key={i}>
                  <rect
                    x={b.x1}
                    y={18}
                    width={Math.max(4, b.x2 - b.x1)}
                    height={222}
                    fill="#10b981"
                    fillOpacity="0.08"
                  />
                  <text
                    x={(b.x1 + b.x2) / 2}
                    y={14}
                    fill="#10b981"
                    fontSize="8.5"
                    textAnchor="middle"
                    fontFamily="monospace"
                  >
                    DRS
                  </text>
                </g>
              ))}

              {/* Grid Lines */}
              {[300, 200, 100].map((spd) => {
                const y = 240 - (spd / maxSpeed) * 210;
                return (
                  <g key={spd}>
                    <line x1="0" y1={y} x2="800" y2={y} stroke="#27272a" strokeWidth="0.8" strokeDasharray="3 3" />
                    <text x="5" y={y - 3} fill="#71717a" fontSize="10" fontFamily="monospace">
                      {spd} km/h
                    </text>
                  </g>
                );
              })}

              {/* Corner Markers */}
              {telemetry.session.corners.map((c, idx) => {
                const x = (c.distanceM / maxDistance) * 800;
                return (
                  <g key={idx}>
                    <line x1={x} y1="20" x2={x} y2="240" stroke="#1f242d" strokeWidth="0.8" />
                    <text
                      x={x}
                      y="258"
                      fill="#71717a"
                      fontSize="8.5"
                      textAnchor="middle"
                      fontFamily="monospace"
                    >
                      {c.label.split(' ')[0]}
                    </text>
                  </g>
                );
              })}

              {/* Driver 2 Speed Line (Cyan) */}
              <path
                d={speedPath2}
                fill="none"
                stroke={color2}
                strokeWidth="2"
                strokeLinecap="round"
                opacity="0.9"
              />

              {/* Driver 1 Speed Line (Red) */}
              <path
                d={speedPath1}
                fill="none"
                stroke={color1}
                strokeWidth="2.4"
                strokeLinecap="round"
                className="drop-shadow-[0_0_6px_rgba(239,68,68,0.45)]"
              />

              {/* Active Scrubber */}
              {currentPoint && (
                <g>
                  <line x1={scrubX} y1="15" x2={scrubX} y2="240" stroke="#ffffff" strokeWidth="1.2" strokeDasharray="4 2" />
                  <circle cx={scrubX} cy={240 - (currentPoint.speed1 / maxSpeed) * 210} r="4" fill={color1} stroke="#ffffff" strokeWidth="1.5" />
                  <circle cx={scrubX} cy={240 - (currentPoint.speed2 / maxSpeed) * 210} r="4" fill={color2} stroke="#ffffff" strokeWidth="1.5" />
                </g>
              )}
            </svg>
          </div>
        )}

        {/* 2. THROTTLE & BRAKE PEDALS CHART */}
        {activeTelemetryTab === 'PEDALS' && (
          <div className="relative">
            <svg
              viewBox="0 0 800 245"
              className="w-full h-64 sm:h-80 select-none overflow-visible cursor-crosshair"
              onMouseMove={handleChartPointer}
              onClick={handleChartPointer}
              onTouchMove={handleChartPointer}
            >
              {/* Top Panel: Throttle */}
              <line x1="0" y1="25" x2="800" y2="25" stroke="#27272a" strokeWidth="0.8" strokeDasharray="3 3" />
              <text x="5" y="21" fill="#10b981" fontSize="9.5" fontFamily="monospace">100% THROTTLE</text>
              <line x1="0" y1="110" x2="800" y2="110" stroke="#3f3f46" strokeWidth="1" />
              <text x="5" y="106" fill="#71717a" fontSize="9" fontFamily="monospace">0% THROTTLE</text>

              <path d={throttlePath2} fill="none" stroke={color2} strokeWidth="1.8" opacity="0.85" />
              <path d={throttlePath1} fill="none" stroke={color1} strokeWidth="2.1" />

              {/* Bottom Panel: Brake */}
              <line x1="0" y1="145" x2="800" y2="145" stroke="#27272a" strokeWidth="0.8" strokeDasharray="3 3" />
              <text x="5" y="141" fill="#ef4444" fontSize="9.5" fontFamily="monospace">100% BRAKE PRESSURE</text>
              <line x1="0" y1="225" x2="800" y2="225" stroke="#3f3f46" strokeWidth="1" />
              <text x="5" y="221" fill="#71717a" fontSize="9" fontFamily="monospace">0% BRAKE</text>

              <path d={brakePath2} fill="none" stroke={color2} strokeWidth="1.8" strokeDasharray="4 2" />
              <path d={brakePath1} fill="none" stroke={color1} strokeWidth="2.1" />

              <line x1={scrubX} y1="15" x2={scrubX} y2="230" stroke="#ffffff" strokeWidth="1.2" strokeDasharray="3 2" />
            </svg>
          </div>
        )}

        {/* 3. POWERTRAIN RPM & GEAR CHART */}
        {activeTelemetryTab === 'POWERTRAIN' && (
          <div className="relative">
            <svg
              viewBox="0 0 800 245"
              className="w-full h-64 sm:h-80 select-none overflow-visible cursor-crosshair"
              onMouseMove={handleChartPointer}
              onClick={handleChartPointer}
              onTouchMove={handleChartPointer}
            >
              {/* Top Panel: Engine RPM */}
              <line x1="0" y1="25" x2="800" y2="25" stroke="#27272a" strokeWidth="0.8" strokeDasharray="3 3" />
              <text x="5" y="21" fill="#c084fc" fontSize="9.5" fontFamily="monospace">13,500 RPM</text>
              <line x1="0" y1="125" x2="800" y2="125" stroke="#3f3f46" strokeWidth="1" />
              <text x="5" y="121" fill="#71717a" fontSize="9" fontFamily="monospace">4,000 RPM</text>

              <path d={rpmPath2} fill="none" stroke={color2} strokeWidth="1.8" opacity="0.85" />
              <path d={rpmPath1} fill="none" stroke={color1} strokeWidth="2.1" />

              {/* Bottom Panel: Gear */}
              <line x1="0" y1="155" x2="800" y2="155" stroke="#27272a" strokeWidth="0.8" strokeDasharray="3 3" />
              <text x="5" y="151" fill="#f59e0b" fontSize="9.5" fontFamily="monospace">GEAR 8</text>
              <line x1="0" y1="230" x2="800" y2="230" stroke="#3f3f46" strokeWidth="1" />
              <text x="5" y="226" fill="#71717a" fontSize="9" fontFamily="monospace">GEAR 1</text>

              <path d={gearPath2} fill="none" stroke={color2} strokeWidth="1.8" strokeDasharray="3 2" />
              <path d={gearPath1} fill="none" stroke={color1} strokeWidth="2.1" />

              <line x1={scrubX} y1="15" x2={scrubX} y2="235" stroke="#ffffff" strokeWidth="1.2" strokeDasharray="3 2" />
            </svg>
          </div>
        )}

        {/* 4. CONTINUOUS DELTA CHART */}
        {activeTelemetryTab === 'DELTA' && (
          <div className="relative">
            <svg
              viewBox="0 0 800 205"
              className="w-full h-64 select-none overflow-visible cursor-crosshair"
              onMouseMove={handleChartPointer}
              onClick={handleChartPointer}
              onTouchMove={handleChartPointer}
            >
              <line x1="0" y1="100" x2="800" y2="100" stroke="#52525b" strokeWidth="1.5" />
              <text x="5" y="95" fill="#a1a1aa" fontSize="10" fontFamily="monospace">0.000s EVEN</text>
              <text x="5" y="30" fill="#06b6d4" fontSize="10" fontFamily="monospace">
                +{deltaBounds.toFixed(1)}s {driver2Meta.code} AHEAD
              </text>
              <text x="5" y="180" fill="#ef4444" fontSize="10" fontFamily="monospace">
                -{deltaBounds.toFixed(1)}s {driver1Meta.code} AHEAD
              </text>

              <path
                d={deltaPath}
                fill="none"
                stroke="#f59e0b"
                strokeWidth="2.5"
                strokeLinecap="round"
              />

              {currentPoint && (
                <g>
                  <line x1={scrubX} y1="15" x2={scrubX} y2="190" stroke="#ffffff" strokeWidth="1.2" strokeDasharray="3 2" />
                  <circle
                    cx={scrubX}
                    cy={100 - (Math.max(-deltaBounds, Math.min(deltaBounds, currentPoint.deltaSeconds)) / deltaBounds) * 75}
                    r="4.5"
                    fill="#f59e0b"
                    stroke="#ffffff"
                    strokeWidth="1.5"
                  />
                </g>
              )}
            </svg>
          </div>
        )}

        {/* 5. TYRE DEGRADATION MODEL */}
        {activeTelemetryTab === 'TYRES' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4 font-mono text-xs">
              <div className="flex flex-wrap items-center gap-5">
                <span className="flex items-center gap-1.5 text-red-400">
                  <span className="w-3 h-1 bg-red-500 rounded-sm" /> C4 Soft (Sharp cliff @ L18)
                </span>
                <span className="flex items-center gap-1.5 text-amber-400">
                  <span className="w-3 h-1 bg-amber-500 rounded-sm" /> C3 Medium (Balanced wear)
                </span>
                <span className="flex items-center gap-1.5 text-zinc-300">
                  <span className="w-3 h-1 bg-zinc-200 rounded-sm" /> C2 Hard (Low deg)
                </span>
              </div>
              <span className="text-[10px] text-zinc-500">PHYSICS WEAR MODEL</span>
            </div>

            <svg viewBox="0 0 800 200" className="w-full h-64 select-none">
              <line x1="0" y1="30" x2="800" y2="30" stroke="#27272a" strokeWidth="0.8" strokeDasharray="3 3" />
              <text x="5" y="26" fill="#71717a" fontSize="10" fontFamily="monospace">+10.0s Lap Drop</text>
              <line x1="0" y1="100" x2="800" y2="100" stroke="#27272a" strokeWidth="0.8" strokeDasharray="3 3" />
              <text x="5" y="96" fill="#71717a" fontSize="10" fontFamily="monospace">+5.0s Lap Drop</text>
              <line x1="0" y1="170" x2="800" y2="170" stroke="#27272a" strokeWidth="0.8" />
              <text x="5" y="166" fill="#71717a" fontSize="10" fontFamily="monospace">0.0s New Soft Baseline</text>

              <path
                d={TYRE_DEG_CURVE.map((d, i) => {
                  const x = (d.lap / 40) * 800;
                  const y = 170 - (d.softDeltaSec / 10.8) * 140;
                  return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)},${y.toFixed(1)}`;
                }).join(' ')}
                fill="none"
                stroke="#ef4444"
                strokeWidth="2.5"
              />
              <path
                d={TYRE_DEG_CURVE.map((d, i) => {
                  const x = (d.lap / 40) * 800;
                  const y = 170 - (d.mediumDeltaSec / 10.8) * 140;
                  return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)},${y.toFixed(1)}`;
                }).join(' ')}
                fill="none"
                stroke="#f59e0b"
                strokeWidth="2.5"
              />
              <path
                d={TYRE_DEG_CURVE.map((d, i) => {
                  const x = (d.lap / 40) * 800;
                  const y = 170 - (d.hardDeltaSec / 10.8) * 140;
                  return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)},${y.toFixed(1)}`;
                }).join(' ')}
                fill="none"
                stroke="#e4e4e7"
                strokeWidth="2.5"
              />
            </svg>
          </div>
        )}
      </div>

      {/* Sector-by-Sector Breakdown & Peak Telemetry Summary */}
      <div className="p-6 rounded-xl bg-zinc-950/80 border border-zinc-800">
        <div className="text-xs font-mono uppercase tracking-wider text-zinc-400 mb-4 pb-2 border-b border-zinc-800 flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-2 text-zinc-300 font-bold">
            <Layers className="w-4 h-4 text-red-500" />
            OFFICIAL SECTOR SPLITS, TRAP SPEEDS & PEAK RPM
          </span>
          <span className="text-red-500">
            {telemetry.source === 'OPENF1_LIVE' ? 'OPENF1 FIA TIMING' : 'SAMPLE TIMING'}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left font-mono text-xs">
            <thead>
              <tr className="border-b border-zinc-800 text-zinc-500">
                <th className="py-2.5 px-3">METRIC / SECTOR</th>
                <th className="py-2.5 px-3 text-red-400">
                  #{driver1Meta.number} {driver1Meta.code}
                </th>
                <th className="py-2.5 px-3 text-cyan-400">
                  #{driver2Meta.number} {driver2Meta.code}
                </th>
                <th className="py-2.5 px-3">DELTA</th>
                <th className="py-2.5 px-3">ADVANTAGE</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {telemetry.sectors.map((sec) => {
                const faster1 = sec.deltaSec !== null && sec.deltaSec < 0;
                const faster2 = sec.deltaSec !== null && sec.deltaSec > 0;
                return (
                  <tr key={sec.sector} className="hover:bg-zinc-900/40">
                    <td className="py-3 px-3 font-bold text-white">SECTOR {sec.sector}</td>
                    <td className="py-3 px-3 text-red-300 font-bold">{sec.driver1Formatted}s</td>
                    <td className="py-3 px-3 text-cyan-300 font-bold">{sec.driver2Formatted}s</td>
                    <td className="py-3 px-3 text-zinc-200">
                      {sec.deltaSec !== null
                        ? `${sec.deltaSec > 0 ? '+' : ''}${sec.deltaSec.toFixed(3)}s`
                        : '—'}
                    </td>
                    <td className="py-3 px-3">
                      {faster1 && (
                        <span className="px-2 py-0.5 rounded bg-red-950/60 border border-red-800/60 text-red-400 text-[10px] font-bold">
                          {driver1Meta.code} FASTER
                        </span>
                      )}
                      {faster2 && (
                        <span className="px-2 py-0.5 rounded bg-cyan-950/60 border border-cyan-800/60 text-cyan-300 text-[10px] font-bold">
                          {driver2Meta.code} FASTER
                        </span>
                      )}
                      {!faster1 && !faster2 && (
                        <span className="text-zinc-500 text-[10px]">EVEN</span>
                      )}
                    </td>
                  </tr>
                );
              })}
              <tr className="bg-zinc-900/40">
                <td className="py-3 px-3 font-bold text-white">FASTEST LAP TOTAL</td>
                <td className="py-3 px-3 text-red-400 font-black">{telemetry.driver1.lapDurationFormatted}</td>
                <td className="py-3 px-3 text-cyan-400 font-black">{telemetry.driver2.lapDurationFormatted}</td>
                <td className="py-3 px-3 text-amber-400 font-bold">
                  {telemetry.driver1.lapDurationSec !== null && telemetry.driver2.lapDurationSec !== null
                    ? `${
                        telemetry.driver1.lapDurationSec - telemetry.driver2.lapDurationSec > 0 ? '+' : ''
                      }${(telemetry.driver1.lapDurationSec - telemetry.driver2.lapDurationSec).toFixed(3)}s`
                    : '—'}
                </td>
                <td className="py-3 px-3">
                  <span className="px-2 py-0.5 rounded bg-zinc-800 text-zinc-200 text-[10px] font-bold">
                    SPEED TRAP: {telemetry.driver1.speedTrapKmh} vs {telemetry.driver2.speedTrapKmh} KM/H
                  </span>
                </td>
              </tr>
              <tr className="hover:bg-zinc-900/40">
                <td className="py-3 px-3 font-bold text-zinc-300">PEAK SPEED / PEAK RPM</td>
                <td className="py-3 px-3 text-zinc-200">
                  {telemetry.driver1.maxSpeedKmh} km/h • {telemetry.driver1.maxRpm} RPM
                </td>
                <td className="py-3 px-3 text-zinc-200">
                  {telemetry.driver2.maxSpeedKmh} km/h • {telemetry.driver2.maxRpm} RPM
                </td>
                <td className="py-3 px-3 text-zinc-400">
                  {telemetry.driver1.maxSpeedKmh - telemetry.driver2.maxSpeedKmh > 0 ? '+' : ''}
                  {telemetry.driver1.maxSpeedKmh - telemetry.driver2.maxSpeedKmh} km/h
                </td>
                <td className="py-3 px-3 text-zinc-500 text-[10px]">
                  <Sliders className="w-3 h-3 inline mr-1" />
                  120 DISTANCE SLICES
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
