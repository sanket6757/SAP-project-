
export enum AlertSeverity {
  CRITICAL = 'CRITICAL',
  WARNING = 'WARNING',
  NORMAL = 'NORMAL'
}

export enum ResolutionStatus {
  PENDING = 'PENDING',
  IN_PROGRESS = 'IN_PROGRESS',
  RESOLVED = 'RESOLVED'
}

export interface HygieneData {
  id: string;
  location: string;
  hygieneScore: number; // 0-100
  odorLevel: number; // 0-10
  wasteFillLevel: number; // 0-100%
  // BME688 Environmental Data
  temperature: number; // °C
  humidity: number; // %
  pressure: number; // hPa
  gasResistance: number; // Ohms
  lastUpdated: string;
  status: AlertSeverity;
}

export interface Alert {
  id: string;
  locationId: string;
  locationName: string;
  timestamp: string;
  type: 'Odor' | 'Waste' | 'Hygiene' | 'Maintenance' | 'Environment';
  description: string;
  severity: AlertSeverity;
  status: ResolutionStatus;
}

export interface TrendData {
  time: string;
  odor: number;
  hygiene: number;
  temp?: number;
}
