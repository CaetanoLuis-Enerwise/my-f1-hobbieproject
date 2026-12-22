export type Compound = 'SOFT' | 'MEDIUM' | 'HARD' | 'INTERMEDIATE' | 'WET';

export type PushPace = 'CONSERVE' | 'BALANCED' | 'ATTACK';

export interface HistoryEra {
  id: string;
  name: string;
  period: string;
  subtitle: string;
  engineSpec: string;
  powerOutput: string;
  carWeight: string;
  keyInnovations: string[];
  iconicCar: {
    name: string;
    team: string;
    championshipWon: boolean;
    technicalHighlights: string;
  };
  summary: string;
  technicalRevolution: string;
}

export interface EngineeringComponent {
  id: string;
  name: string;
  code: string;
  category: 'AERO' | 'POWER_UNIT' | 'CHASSIS_SAFETY' | 'TYRES_BRAKES' | 'FUTURE_2026';
  summary: string;
  technicalDetails: string[];
  operatingMetrics: {
    label: string;
    value: string;
    unit?: string;
  }[];
  regulationsContext: string;
}

export interface Driver {
  id: string;
  name: string;
  shortCode: string;
  number: number;
  country: string;
  countryCode: string;
  team: string;
  teamColor: string;
  championships: number;
  careerWins: number;
  podiums: number;
  polePositions: number;
  status: 'CURRENT_GRID' | 'CHAMPION' | 'LEGEND';
  racingStyle: string;
  keyStrength: string;
  bio: string;
  statsVerified?: string;
}

export interface Circuit {
  id: string;
  name: string;
  location: string;
  country: string;
  circuitType: 'STREET' | 'HIGH_SPEED' | 'TECHNICAL' | 'HYBRID';
  lengthKm: number;
  corners: number;
  drsZones: number;
  lapRecord: {
    time: string;
    driver: string;
    year: number;
  };
  downforceRequirement: 'LOW' | 'MEDIUM' | 'HIGH' | 'MAXIMUM';
  elevationChangeM: number;
  characteristics: string[];
  trackSvgPath: string;
  startFinishCoord?: {
    x: number;
    y: number;
  };
}

export interface TelemetryPoint {
  distanceM: number;
  cornerName?: string;
  speedVerstappen: number;
  speedHamilton: number;
  throttleVerstappen: number;
  throttleHamilton: number;
  brakeVerstappen: number;
  brakeHamilton: number;
  gearVerstappen: number;
  gearHamilton: number;
  deltaSeconds: number; // positive = Hamilton ahead, negative = Verstappen ahead
}

export interface StrategyOption {
  id: string;
  name: string;
  description: string;
  stints: {
    compound: Compound;
    laps: number;
  }[];
  totalTimeEstSeconds: number;
  pitStops: number;
  undercutWindowLap: number;
  riskRating: 'LOW' | 'MEDIUM' | 'HIGH';
}
