
import { HygieneData, AlertSeverity } from "../types";

const DEFAULT_MODEL_ENDPOINT = "http://localhost:5000/predict";

export interface ModelResponse {
  locationId: string;
  hygieneScore: number;
  odorLevel: number;
  wasteLevel: number;
  // BME688 Data
  temperature: number;
  humidity: number;
  pressure: number;
  gasResistance: number;
  detectedAlerts?: {
    type: 'Odor' | 'Waste' | 'Hygiene' | 'Maintenance' | 'Environment';
    description: string;
    severity: AlertSeverity;
  }[];
}

export const fetchModelPredictions = async (endpoint: string = DEFAULT_MODEL_ENDPOINT): Promise<ModelResponse[]> => {
  try {
    // Check for Mixed Content issues (HTTPS dashboard fetching from HTTP localhost)
    if (window.location.protocol === 'https:' && endpoint.startsWith('http:')) {
      console.warn("Security Warning: Browser blocking insecure HTTP fetch from HTTPS dashboard.");
    }

    const response = await fetch(endpoint, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
      // Short timeout to prevent UI hang
      signal: AbortSignal.timeout(4000) 
    });

    if (!response.ok) {
      throw new Error(`Model API Offline: Status ${response.status}`);
    }

    const data = await response.json();
    
    if (Array.isArray(data) && data.length > 0 && 'gasResistance' in data[0]) {
      return data;
    } else if (data && 'gasResistance' in data) {
      return [data as ModelResponse];
    }
    
    throw new Error("Invalid Schema: Missing BME688 fields");
  } catch (error: any) {
    let errorMessage = "Connection Failed";
    
    if (error.name === 'TimeoutError') {
      errorMessage = "Server Timeout: Model taking too long to respond.";
    } else if (error.message === 'Failed to fetch') {
      errorMessage = "Network Error: Failed to fetch. Is your model server running with CORS enabled?";
      if (window.location.protocol === 'https:' && endpoint.startsWith('http:')) {
        errorMessage += " (Likely HTTPS/HTTP Mixed Content Block)";
      }
    } else {
      errorMessage = error.message || "Unknown Connection Error";
    }

    console.error("ML Inference Link Error:", errorMessage);
    throw new Error(errorMessage);
  }
};

export const simulateModelInference = (): ModelResponse[] => {
  return [
    {
      locationId: 'SNSR-001',
      hygieneScore: 65 + Math.floor(Math.random() * 15),
      odorLevel: 1.5 + (Math.random() * 2.5),
      wasteLevel: 40 + Math.floor(Math.random() * 20),
      temperature: 22 + (Math.random() * 5),
      humidity: 45 + (Math.random() * 15),
      pressure: 1010 + (Math.random() * 5),
      gasResistance: 120000 + (Math.random() * 50000),
      detectedAlerts: []
    }
  ];
};
