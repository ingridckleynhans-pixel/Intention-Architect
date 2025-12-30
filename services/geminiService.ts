import { GoogleGenAI, Type } from "@google/genai";
import { AppState, IntentionArea, GratitudeEntry, IntentionItem, StrategicIntervention, GapAnalysis } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getFutureSelfAdvice = async (state: AppState) => {
  const activeAreas = (Object.values(state.areas) as IntentionArea[]).filter(a => a.items.length > 0);
  
  const prompt = `
    Review my intentions across different life dimensions. 
    Act as my Future Self, integrating the wisdom of a Life Coach, Career Mentor, and Financial Wealth Architect.
    
    Current Intentions:
    ${activeAreas.map(a => `${a.title}:\n${a.items.map(i => `- Result: ${i.result}${i.subType ? ` (${i.subType})` : ''}\n  Plan: ${i.action}\n  Feeling: ${i.feeling}`).join('\n')}`).join('\n\n')}
    
    Provide three pieces of profound guidance. One focused on holistic living (Life), one on professional momentum (Career/Business), and one on sustainable security (Finance).
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction: "You are a Coaching Collective. For Career items, balance employee contribution with entrepreneurial legacy. Speak in the first person. Output MUST be plain text. NO markdown.",
      }
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "The path is unfolding. Trust your ability to balance life, career, and wealth.";
  }
};

export const getGapAnalysis = async (state: AppState): Promise<GapAnalysis[]> => {
  const activeAreas = (Object.values(state.areas) as IntentionArea[]).filter(a => a.items.length > 0);
  const visions = state.futureSelfVision.areaVisions;

  const prompt = `
    Perform a high-performance Gap Analysis.
    Compare my Current Intentions/Protocols with my Ultimate Future Self Visions.
    Identify where my daily actions are misaligned or insufficient to reach the long-term goal.

    Visions (Long-term):
    ${Object.entries(visions).map(([id, v]) => `${state.areas[id]?.title}: ${v.ultimate}`).join('\n')}

    Current Protocols (Daily/Short-term):
    ${activeAreas.map(a => `${a.title}: ${a.items.filter(i => i.goalDate === 'Daily' || i.targetHorizon === 'proximity').map(i => i.result).join('; ')}`).join('\n')}

    Return a JSON array of misalignments and corrective actions.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction: "You are a Strategic Auditor. Identify gaps between current behavior and future destination. Be direct and architectural. NO MARKDOWN.",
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
    Analyze these stalled intentions. 
    Career areas = PROFESSIONAL/BUSINESS COACHING.
    Financial areas = FINANCE COACHING.
    All others = LIFE COACHING.

    For each item, provide a breakthrough strategic intervention.
    Items:
    ${delayedItems.map(i => `- ID: ${i.id}, Area: ${i.areaTitle}, Result: ${i.result}${i.subType ? ` (Type: ${i.subType})` : ''}`).join('\n')}
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction: "You are a Master Coach. Return a JSON array. IMPORTANT: Use ONLY plain text for all string fields. NO MARKDOWN.",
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
    Analyze alignment between goal and vision.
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
    return { score: 0, analysis: "Alignment calculation currently offline." };
  }
};

export const getFocusInsights = async (state: AppState) => {
  const areas = (Object.values(state.areas) as IntentionArea[]);
  const delayedAreas = areas.filter(a => a.items.some(i => i.status === 'delayed'));
  
  const prompt = `Review dashboard. Provide 3 specific Focus Commands. Delayed: ${delayedAreas.map(a => a.title).join(', ')}`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction: "You are a Master Integrator. Sharp commands, plain text, no markdown.",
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

  const prompt = `Generate 3 affirmations based on: ${latestIntention.result}`;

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
  const prompt = `Analyze wins: ${recentEntries}`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction: "Celebration Coach. Validating, high-vibe, plain text, no markdown.",
      }
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Your progress is undeniable. Keep building.";
  }
};