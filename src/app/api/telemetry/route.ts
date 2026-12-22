import { NextRequest, NextResponse } from 'next/server';

interface OpenF1SessionOption {
  sessionKey: number;
  name: string;
  circuit: string;
  country: string;
  year: number;
  lengthM: number;
  corners: { distanceM: number; label: string }[];
}

const OPENF1_SESSIONS: OpenF1SessionOption[] = [
  {
    sessionKey: 9554,
    name: '2024 British GP — Qualifying',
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
  {
    sessionKey: 9586,
    name: '2024 Italian GP — Qualifying',
    circuit: 'Monza',
    country: 'Italy',
    year: 2024,
    lengthM: 5793,
    corners: [
      { distanceM: 950, label: 'T1 Rettifilo' },
      { distanceM: 1650, label: 'Curva Grande' },
      { distanceM: 2350, label: 'Roggia' },
      { distanceM: 2950, label: 'Lesmo 1' },
      { distanceM: 3450, label: 'Lesmo 2' },
      { distanceM: 4300, label: 'Ascari' },
      { distanceM: 5300, label: 'Parabolica' },
    ],
  },
  {
    sessionKey: 9519,
    name: '2024 Monaco GP — Qualifying',
    circuit: 'Monte Carlo',
    country: 'Monaco',
    year: 2024,
    lengthM: 3337,
    corners: [
      { distanceM: 280, label: 'Sainte Devote' },
      { distanceM: 900, label: 'Massenet' },
      { distanceM: 1150, label: 'Casino' },
      { distanceM: 1550, label: 'Fairmont Hairpin' },
      { distanceM: 2050, label: 'Tunnel' },
      { distanceM: 2350, label: 'Nouvelle Chicane' },
      { distanceM: 2750, label: 'Swimming Pool' },
      { distanceM: 3100, label: 'Rascasse' },
    ],
  },
  {
    sessionKey: 9570,
    name: '2024 Belgian GP — Qualifying',
    circuit: 'Spa-Francorchamps',
    country: 'Belgium',
    year: 2024,
    lengthM: 7004,
    corners: [
      { distanceM: 380, label: 'La Source' },
      { distanceM: 1150, label: 'Eau Rouge/Raidillon' },
      { distanceM: 2150, label: 'Les Combes' },
      { distanceM: 3100, label: 'Rivage' },
      { distanceM: 4000, label: 'Pouhon' },
      { distanceM: 5150, label: 'Stavelot' },
      { distanceM: 6100, label: 'Blanchimont' },
      { distanceM: 6750, label: 'Bus Stop' },
    ],
  },
  {
    sessionKey: 9492,
    name: '2024 Japanese GP — Qualifying',
    circuit: 'Suzuka',
    country: 'Japan',
    year: 2024,
    lengthM: 5807,
    corners: [
      { distanceM: 550, label: 'T1/T2' },
      { distanceM: 1450, label: 'Esses' },
      { distanceM: 2250, label: 'Degner' },
      { distanceM: 3050, label: 'Hairpin' },
      { distanceM: 4100, label: 'Spoon' },
      { distanceM: 5050, label: '130R' },
      { distanceM: 5450, label: 'Casio Triangle' },
    ],
  },
  {
    sessionKey: 9602,
    name: '2024 Singapore GP — Qualifying',
    circuit: 'Marina Bay',
    country: 'Singapore',
    year: 2024,
    lengthM: 4940,
    corners: [
      { distanceM: 420, label: 'Sheares T1' },
      { distanceM: 1350, label: 'Memorial T7' },
      { distanceM: 2150, label: 'Stamford' },
      { distanceM: 2950, label: 'Anderson Bridge' },
      { distanceM: 3750, label: 'Esplanade' },
      { distanceM: 4500, label: 'Final Chicane' },
    ],
  },
];

interface RawLap {
  lap_number: number;
  date_start: string | null;
  lap_duration: number | null;
  duration_sector_1: number | null;
  duration_sector_2: number | null;
  duration_sector_3: number | null;
  i1_speed: number | null;
  i2_speed: number | null;
  st_speed: number | null;
  is_pit_out_lap: boolean;
}

interface RawCarData {
  date: string;
  speed: number;
  throttle: number;
  brake: number;
  n_gear: number;
  rpm: number;
  drs: number;
}

interface ProcessedSample {
  distanceM: number;
  elapsedSec: number;
  speed: number;
  throttle: number;
  brake: number;
  gear: number;
  rpm: number;
  drsActive: boolean;
}

const memoryCache = new Map<string, { expiresAt: number; payload: unknown }>();
const CACHE_TTL_MS = 1000 * 60 * 30; // 30 minutes

function formatLapTime(seconds: number | null): string {
  if (seconds === null || !Number.isFinite(seconds)) return '—';
  const mins = Math.floor(seconds / 60);
  const rem = seconds - mins * 60;
  return `${mins}:${rem < 10 ? '0' : ''}${rem.toFixed(3)}`;
}

async function fetchOpenF1Json<T>(url: string, attempt = 0): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 14000);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
      next: { revalidate: 86400 },
    });
    if (res.status === 429 && attempt < 2) {
      await new Promise((r) => setTimeout(r, 500 * (attempt + 1)));
      return fetchOpenF1Json<T>(url, attempt + 1);
    }
    if (!res.ok) {
      throw new Error(`OpenF1 HTTP ${res.status}`);
    }
    return (await res.json()) as T;
  } finally {
    clearTimeout(timeout);
  }
}

function buildDistanceSeries(
  points: RawCarData[],
  lapStartMs: number,
  lapDurationSec: number,
  trackLengthM: number
): ProcessedSample[] {
  if (points.length < 5) return [];

  const sorted = [...points].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  // Integrate distance via trapezoidal rule from speed (km/h -> m/s)
  const rawDist: number[] = [0];
  const rawTimes: number[] = [
    Math.max(0, (new Date(sorted[0].date).getTime() - lapStartMs) / 1000),
  ];

  for (let i = 1; i < sorted.length; i++) {
    const tPrev = new Date(sorted[i - 1].date).getTime();
    const tCurr = new Date(sorted[i].date).getTime();
    const dt = Math.max(0, (tCurr - tPrev) / 1000);
    const vAvgMs = ((sorted[i - 1].speed + sorted[i].speed) * 0.5) / 3.6;
    rawDist.push(rawDist[i - 1] + vAvgMs * dt);
    rawTimes.push(Math.max(0, (tCurr - lapStartMs) / 1000));
  }

  const integratedTotal = rawDist[rawDist.length - 1] || 1;
  const scale = trackLengthM / integratedTotal;

  // Normalize elapsed time endpoint cleanly to official lapDurationSec
  const t0 = rawTimes[0];
  const tSpan = Math.max(0.1, rawTimes[rawTimes.length - 1] - t0);

  return sorted.map((p, i) => ({
    distanceM: rawDist[i] * scale,
    elapsedSec: ((rawTimes[i] - t0) / tSpan) * lapDurationSec,
    speed: p.speed,
    throttle: Math.max(0, Math.min(100, p.throttle)),
    brake: p.brake > 0 ? Math.min(100, p.brake) : 0,
    gear: p.n_gear,
    rpm: p.rpm,
    drsActive: p.drs >= 10,
  }));
}

function interpolateAtDistance(series: ProcessedSample[], targetDist: number): ProcessedSample {
  if (targetDist <= series[0].distanceM) return series[0];
  const last = series[series.length - 1];
  if (targetDist >= last.distanceM) return last;

  let lo = 0;
  let hi = series.length - 1;
  while (lo + 1 < hi) {
    const mid = (lo + hi) >> 1;
    if (series[mid].distanceM <= targetDist) lo = mid;
    else hi = mid;
  }

  const a = series[lo];
  const b = series[hi];
  const span = Math.max(1e-6, b.distanceM - a.distanceM);
  const f = (targetDist - a.distanceM) / span;

  return {
    distanceM: targetDist,
    elapsedSec: a.elapsedSec + (b.elapsedSec - a.elapsedSec) * f,
    speed: Math.round(a.speed + (b.speed - a.speed) * f),
    throttle: Math.round(a.throttle + (b.throttle - a.throttle) * f),
    brake: Math.round(a.brake + (b.brake - a.brake) * f),
    gear: f < 0.5 ? a.gear : b.gear,
    rpm: Math.round(a.rpm + (b.rpm - a.rpm) * f),
    drsActive: f < 0.5 ? a.drsActive : b.drsActive,
  };
}

async function fetchDriverBestLapTelemetry(
  sessionKey: number,
  driverNumber: number,
  trackLengthM: number
) {
  const laps = await fetchOpenF1Json<RawLap[]>(
    `https://api.openf1.org/v1/laps?session_key=${sessionKey}&driver_number=${driverNumber}`
  );

  const validLaps = laps.filter(
    (l) =>
      l.lap_duration !== null &&
      l.lap_duration > 55 &&
      l.lap_duration < 160 &&
      l.date_start !== null &&
      !l.is_pit_out_lap
  );

  if (validLaps.length === 0) {
    throw new Error(`No valid timed lap found for driver #${driverNumber} in session ${sessionKey}`);
  }

  validLaps.sort((a, b) => (a.lap_duration ?? 999) - (b.lap_duration ?? 999));
  const best = validLaps[0];

  const startMs = new Date(best.date_start as string).getTime();
  const lapDuration = best.lap_duration as number;
  const startIso = new Date(startMs - 500).toISOString();
  const endIso = new Date(startMs + (lapDuration + 0.5) * 1000).toISOString();

  const carData = await fetchOpenF1Json<RawCarData[]>(
    `https://api.openf1.org/v1/car_data?session_key=${sessionKey}&driver_number=${driverNumber}&date>=${encodeURIComponent(
      startIso
    )}&date<=${encodeURIComponent(endIso)}`
  );

  const series = buildDistanceSeries(carData, startMs, lapDuration, trackLengthM);
  if (series.length < 20) {
    throw new Error(`Insufficient car_data samples for driver #${driverNumber}`);
  }

  return { best, series, rawPointCount: carData.length };
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const sessionKeyParam = Number(searchParams.get('sessionKey') || '9554');
  const driver1Param = Number(searchParams.get('driver1') || '1');
  const driver2Param = Number(searchParams.get('driver2') || '44');

  const session = OPENF1_SESSIONS.find((s) => s.sessionKey === sessionKeyParam);
  if (!session) {
    return NextResponse.json({ error: 'Unsupported sessionKey' }, { status: 400 });
  }
  if (!Number.isInteger(driver1Param) || !Number.isInteger(driver2Param) || driver1Param === driver2Param) {
    return NextResponse.json({ error: 'Provide two distinct valid driver numbers' }, { status: 400 });
  }

  const cacheKey = `${session.sessionKey}:${driver1Param}:${driver2Param}`;
  const cached = memoryCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return NextResponse.json(cached.payload, {
      headers: { 'X-Telemetry-Cache': 'HIT' },
    });
  }

  try {
    // Fetch drivers sequentially to stay cleanly below OpenF1 burst rate limits
    const d1 = await fetchDriverBestLapTelemetry(session.sessionKey, driver1Param, session.lengthM);
    const d2 = await fetchDriverBestLapTelemetry(session.sessionKey, driver2Param, session.lengthM);

    const SAMPLES = 120;
    const points = [];
    let maxSpeed1 = 0;
    let maxSpeed2 = 0;
    let maxRpm1 = 0;
    let maxRpm2 = 0;

    for (let i = 0; i <= SAMPLES; i++) {
      const dist = (i / SAMPLES) * session.lengthM;
      const p1 = interpolateAtDistance(d1.series, dist);
      const p2 = interpolateAtDistance(d2.series, dist);

      if (p1.speed > maxSpeed1) maxSpeed1 = p1.speed;
      if (p2.speed > maxSpeed2) maxSpeed2 = p2.speed;
      if (p1.rpm > maxRpm1) maxRpm1 = p1.rpm;
      if (p2.rpm > maxRpm2) maxRpm2 = p2.rpm;

      // Nearest corner annotation if within 120m
      let cornerName: string | undefined;
      let bestCornerDiff = 140;
      for (const c of session.corners) {
        const diff = Math.abs(c.distanceM - dist);
        if (diff < bestCornerDiff) {
          bestCornerDiff = diff;
          cornerName = c.label;
        }
      }

      points.push({
        distanceM: Math.round(dist),
        cornerName,
        speed1: p1.speed,
        speed2: p2.speed,
        throttle1: p1.throttle,
        throttle2: p2.throttle,
        brake1: p1.brake,
        brake2: p2.brake,
        gear1: p1.gear,
        gear2: p2.gear,
        rpm1: p1.rpm,
        rpm2: p2.rpm,
        drs1: p1.drsActive,
        drs2: p2.drsActive,
        // negative = driver1 ahead (took less time to reach dist); positive = driver2 ahead
        deltaSeconds: Number((p1.elapsedSec - p2.elapsedSec).toFixed(3)),
      });
    }

    const sectors = [1, 2, 3].map((secNum) => {
      const key = `duration_sector_${secNum}` as
        | 'duration_sector_1'
        | 'duration_sector_2'
        | 'duration_sector_3';
      const t1 = d1.best[key];
      const t2 = d2.best[key];
      const delta = t1 !== null && t2 !== null ? t1 - t2 : null;
      return {
        sector: secNum,
        driver1Sec: t1,
        driver2Sec: t2,
        driver1Formatted: t1 !== null ? t1.toFixed(3) : '—',
        driver2Formatted: t2 !== null ? t2.toFixed(3) : '—',
        deltaSec: delta !== null ? Number(delta.toFixed(3)) : null,
      };
    });

    const payload = {
      source: 'OPENF1_LIVE' as const,
      fetchedAt: new Date().toISOString(),
      session: {
        sessionKey: session.sessionKey,
        name: session.name,
        circuit: session.circuit,
        country: session.country,
        year: session.year,
        lengthM: session.lengthM,
        corners: session.corners,
      },
      driver1: {
        number: driver1Param,
        lapNumber: d1.best.lap_number,
        lapDurationSec: d1.best.lap_duration,
        lapDurationFormatted: formatLapTime(d1.best.lap_duration),
        speedTrapKmh: d1.best.st_speed ?? maxSpeed1,
        maxSpeedKmh: maxSpeed1,
        maxRpm: maxRpm1,
        rawSamples: d1.rawPointCount,
      },
      driver2: {
        number: driver2Param,
        lapNumber: d2.best.lap_number,
        lapDurationSec: d2.best.lap_duration,
        lapDurationFormatted: formatLapTime(d2.best.lap_duration),
        speedTrapKmh: d2.best.st_speed ?? maxSpeed2,
        maxSpeedKmh: maxSpeed2,
        maxRpm: maxRpm2,
        rawSamples: d2.rawPointCount,
      },
      sectors,
      points,
    };

    memoryCache.set(cacheKey, {
      expiresAt: Date.now() + CACHE_TTL_MS,
      payload,
    });

    return NextResponse.json(payload, {
      headers: { 'X-Telemetry-Cache': 'MISS' },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown OpenF1 fetch error';
    return NextResponse.json(
      {
        source: 'UNAVAILABLE',
        error: message,
      },
      { status: 502 }
    );
  }
}
