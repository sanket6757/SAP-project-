
import { HygieneData, AlertSeverity, Alert, ResolutionStatus } from './types';

export const LOCATIONS: HygieneData[] = [
  {
    id: 'SNSR-001',
    location: 'Smart Sensor Unit Alpha (Gate 1)',
    hygieneScore: 72,
    odorLevel: 2.4,
    wasteFillLevel: 45,
    temperature: 24.5,
    humidity: 52.0,
    pressure: 1013.2,
    gasResistance: 150000,
    lastUpdated: new Date().toISOString(),
    status: AlertSeverity.NORMAL
  }
];

export const INITIAL_ALERTS: Alert[] = [
  {
    id: 'ALT-101',
    locationId: 'SNSR-001',
    locationName: 'Smart Sensor Unit Alpha',
    timestamp: new Date().toISOString(),
    type: 'Hygiene',
    description: 'Automatic maintenance check suggested based on traffic flow increase.',
    severity: AlertSeverity.NORMAL,
    status: ResolutionStatus.PENDING
  }
];

export const TREND_HISTORY = [
  { time: '08:00', odor: 1.1, hygiene: 95, temp: 22 },
  { time: '10:00', odor: 1.5, hygiene: 92, temp: 23 },
  { time: '12:00', odor: 2.2, hygiene: 85, temp: 26 },
  { time: '14:00', odor: 3.8, hygiene: 70, temp: 28 },
  { time: '16:00', odor: 4.5, hygiene: 62, temp: 27 },
  { time: '18:00', odor: 2.1, hygiene: 88, temp: 24 },
  { time: '20:00', odor: 1.8, hygiene: 92, temp: 22 },
];
