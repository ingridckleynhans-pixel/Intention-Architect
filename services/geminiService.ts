
import { GoogleGenAI, Type } from "@google/genai";
import { AppState, IntentionArea, GratitudeEntry, IntentionItem, StrategicIntervention, GapAnalysis } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getFutureSelfAdvice = async (state: AppState) => {
  const activeAreas = (Object.values(state.areas) as IntentionArea[]).filter(a => a.items.length > 0);
  
  const prompt = `
    Review my intentions across different life dimensions. 
    Act as my Future Self.
    
    Current Intentions:
    ${activeAreas.map(a => `${a.title}:\n${a.items.map(i => `- Result: ${i.result}${i.subType ? ` (${i.subType})` : ''}\n  Plan: ${i.action}\n  Feeling: ${i.feeling}`).join('\n')}`).join('\n\n')}
    
    Provide three simple, direct pieces of guidance. One for Life, one for Career, and one for Wealth.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction: "You are a direct and encouraging coach. Use simple, clear language. No corporate jargon. Output MUST be plain text. NO markdown.",
      }
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Keep moving forward. Focus on your daily habits and stay aligned with your vision.";
  }
};

export const getGapAnalysis = async (state: AppState): Promise<GapAnalysis[]> => {
  const activeAreas = (Object.values(state.areas) as IntentionArea[]).filter(a => a.items.length > 0);
  const visions = state.futureSelfVision.areaVisions;

  const prompt = `
    Perform a simple Gap Analysis.
    Compare my Current Protocols with my Future Self Visions.
    Where am I falling short or doing too little?

    Visions (Long-term):
    ${Object.entries(visions).map(([id, v]) => `${state.areas[id]?.title}: ${v.ultimate}`).join('\n')}

    Current Protocols (Daily):
    ${activeAreas.map(a => `${a.title}: ${a.items.filter(i => i.goalDate === 'Daily' || i.targetHorizon === 'proximity').map(i => i.result).join('; ')}`).join('\n')}

    Return a JSON array.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction: "You are a clarity coach. Identify gaps. Use short sentences and simple words. No buzzwords. NO MARKDOWN.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              areaId: { type: Type.STRING },
              areaTitle: { type: Type.STRING },
              misalignment: { type: Type.STRING },
              correctiveAction: { type: Type.STRING },
              severity: { type: Type.STRING, enum: ["low", "medium", "high"] }
            },
            required: ["areaId", "areaTitle", "misalignment", "correctiveAction", "severity"]
          }
        }
      }
    });
    return JSON.parse(response.text || '[]');
  } catch (error) {
    console.error("Gemini Gap Analysis Error:", error);
    return [];
  }
};

export const getStrategicGuidance = async (state: AppState): Promise<StrategicIntervention[]> => {
  const areas = (Object.values(state.areas) as IntentionArea[]);
  const delayedItems = areas.flatMap(a => 
    a.items.filter(i => i.status === 'delayed' || (i.status === 'on-track' && i.goalDate !== 'Daily' && new Date(i.goalDate) < new Date()))
      .map(i => ({ areaId: a.id, areaTitle: a.title, ...i }))
  );

  if (delayedItems.length === 0) return [];

  const prompt = `
    Provide a simple breakthrough for these stalled intentions. 
    Tell me exactly what to do differently in one simple step.

    Items:
    ${delayedItems.map(i => `- Area: ${i.areaTitle}, Intention: ${i.result}`).join('\n')}
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction: "You are a master of simplicity. Provide direct, one-step solutions. Use everyday language. NO MARKDOWN.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              itemId: { type: Type.STRING },
              areaId: { type: Type.STRING },
              areaTitle: { type: Type.STRING },
              originalResult: { type: Type.STRING },
              lens: { type: Type.STRING },
              intervention: { type: Type.STRING },
              insight: { type: Type.STRING },
            },
            required: ["itemId", "areaId", "areaTitle", "originalResult", "lens", "intervention", "insight"]
          }
        }
      }
    });
    return JSON.parse(response.text || '[]');
  } catch (error) {
    console.error("Gemini Strategic Error:", error);
    return [];
  }
};

export const calculateBridgeAlignment = async (areaTitle: string, result: string, alignmentText: string) => {
  const prompt = `
    Check if this goal matches the vision.
    Area: ${areaTitle}
    Goal: ${result}
    Vision: ${alignmentText}
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER },
            analysis: { type: Type.STRING }
          },
          required: ["score", "analysis"]
        }
      }
    });
    return JSON.parse(response.text || '{"score": 0, "analysis": "Alignment pending."}');
  } catch (error) {
    console.error("Gemini Alignment Error:", error);
    return { score: 0, analysis: "Offline." };
  }
};

export const getFocusInsights = async (state: AppState) => {
  const areas = (Object.values(state.areas) as IntentionArea[]);
  const delayedAreas = areas.filter(a => a.items.some(i => i.status === 'delayed'));
  
  const prompt = `Give me 3 short focus commands for today. Focus on: ${delayedAreas.map(a => a.title).join(', ')}`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction: "Speak in short, punchy commands. Plain text, no markdown.",
      }
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return null;
  }
}

export const refineAffirmation = async (area: IntentionArea) => {
  const latestIntention = area.items[area.items.length - 1];
  if (!latestIntention) return [];

  const prompt = `Make 3 short positive statements from: ${latestIntention.result}`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            affirmations: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["affirmations"]
        }
      }
    });
    return JSON.parse(response.text || '{"affirmations": []}').affirmations;
  } catch (error) {
    console.error("Gemini Error:", error);
    return [];
  }
};

export const getGratitudeReflection = async (entries: GratitudeEntry[]) => {
  if (entries.length === 0) return "Start recording your wins.";
  const recentEntries = entries.slice(-5).map(e => e.content).join('\n');
  const prompt = `What do these wins say about me? ${recentEntries}`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction: "Keep it simple and encouraging. Plain text, no markdown.",
      }
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "You are making progress. Keep building.";
  }
};
