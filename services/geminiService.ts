
import { GoogleGenAI, Type } from "@google/genai";
import { HygieneData, Alert } from "../types";

export const getAIInsights = async (data: HygieneData[], alerts: Alert[]): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    You are the Municipal Authority Strategic AI Analyst. Your objective is to review sensor data from the BME688 AI NOSE units and provide a COMMAND BRIEFING for the Officer-in-Charge.
    
    ENVIRONMENTAL CONTEXT:
    ${JSON.stringify(data.map(d => ({ 
      id: d.id, 
      loc: d.location, 
      score: d.hygieneScore, 
      odor: d.odorLevel,
      temp: d.temperature,
      humid: d.humidity,
      gasRes: d.gasResistance 
    })))}
    
    ACTIVE INCIDENTS:
    ${JSON.stringify(alerts.filter(a => a.status !== 'RESOLVED').map(a => ({ 
      id: a.id, 
      type: a.type, 
      sev: a.severity, 
      desc: a.description 
    })))}
    
    REQUIRED OUTPUT STRUCTURE:
    1. OPERATIONAL READINESS: A 1-sentence assessment of overall sector health.
    2. TACTICAL PRIORITIES: Bulleted list of immediate maintenance or security actions needed.
    3. ATMOSPHERIC ANOMALIES: Technical assessment of BME688 gas resistance vs environmental conditions.
    4. RESOURCE ALLOCATION: Suggestions for crew dispatch optimization based on predicted waste/odor trends.
    
    Keep the tone professional, urgent, and focused on municipal accountability.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        temperature: 0.5,
        thinkingConfig: { thinkingBudget: 0 }
      }
    });

    return response.text || "SYSTEM ERROR: DATA SYNTHESIS FAILED.";
  } catch (error) {
    console.error("Authority AI Error:", error);
    return "COMMAND LINK FAILURE: UNABLE TO CONTACT STRATEGIC INTELLIGENCE MODULE.";
  }
};
