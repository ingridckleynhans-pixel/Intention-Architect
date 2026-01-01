
import { GoogleGenAI, Type } from "@google/genai";
import { AppState, IntentionArea, GratitudeEntry, IntentionItem, StrategicIntervention, GapAnalysis } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getFutureSelfAdvice = async (state: AppState) => {
  const activeAreas = (Object.values(state.areas) as IntentionArea[]).filter(a => a.items.length > 0);
  
  const prompt = `
    Review these intentions. 
    Provide 3 simple, direct pieces of advice. 
    No fluff. No jargon. 
    
    Current Intentions:
    ${activeAreas.map(a => `${a.title}: ${a.items.map(i => i.result).join('; ')}`).join('\n')}
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction: "You are an ultra-direct performance coach. Use short sentences. No markdown. No conversational filler. Just the advice.",
      }
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Focus on your daily habits. Stay aligned with your vision.";
  }
};

export const getGapAnalysis = async (state: AppState): Promise<GapAnalysis[]> => {
  const activeAreas = (Object.values(state.areas) as IntentionArea[]).filter(a => a.items.length > 0);
  const visions = state.futureSelfVision.areaVisions;

  const prompt = `
    Audit my daily habits against my long-term vision.
    Where is the gap? Tell me simply.

    Visions:
    ${Object.entries(visions).map(([id, v]) => `${state.areas[id]?.title}: ${v.ultimate}`).join('\n')}

    Daily Protocols:
    ${activeAreas.map(a => `${a.title}: ${a.items.filter(i => i.goalDate === 'Daily').map(i => i.result).join('; ')}`).join('\n')}
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction: "Identify misalignment between habits and vision. Use short, simple sentences. Return JSON array.",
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
    a.items.filter(i => i.status === 'delayed')
      .map(i => ({ areaId: a.id, areaTitle: a.title, ...i }))
  );

  if (delayedItems.length === 0) return [];

  const prompt = `
    Fix these stalled goals.
    Give me one simple breakthrough step for each.

    Items:
    ${delayedItems.map(i => `- ${i.areaTitle}: ${i.result}`).join('\n')}
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction: "Provide one-step breakthroughs for stalled goals. Use everyday language. Return JSON array.",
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

export const generateAffirmationsForItem = async (item: Partial<IntentionItem>): Promise<string[]> => {
  const prompt = `
    Generate 3 high-performance affirmations for this intention.
    Focus on "Future Self" identity. Use present tense.
    
    Intention: ${item.result}
    Action: ${item.action}
    Target Emotion: ${item.feeling}
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction: "Create 3 high-frequency, present-tense affirmations. No jargon. Professional and powerful. Return JSON array of strings.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        }
      }
    });
    return JSON.parse(response.text || '[]');
  } catch (error) {
    console.error("Gemini Affirmation Error:", error);
    return [];
  }
};

export const calculateBridgeAlignment = async (areaTitle: string, result: string, alignmentText: string) => {
  const prompt = `Match goal to vision. Area: ${areaTitle}, Goal: ${result}, Vision: ${alignmentText}`;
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
    return JSON.parse(response.text || '{"score": 0, "analysis": "Pending."}');
  } catch (error) {
    return { score: 0, analysis: "Offline." };
  }
};

export const getFocusInsights = async (state: AppState) => {
  const areas = (Object.values(state.areas) as IntentionArea[]);
  const delayedAreas = areas.filter(a => a.items.some(i => i.status === 'delayed'));
  const prompt = `Focus commands for: ${delayedAreas.map(a => a.title).join(', ')}`;
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: { systemInstruction: "3 short commands. Plain text." }
    });
    return response.text;
  } catch (error) { return null; }
}

export const refineAffirmation = async (area: IntentionArea) => {
  const latestIntention = area.items[area.items.length - 1];
  if (!latestIntention) return [];
  const prompt = `3 short positive statements from: ${latestIntention.result}`;
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: { affirmations: { type: Type.ARRAY, items: { type: Type.STRING } } },
          required: ["affirmations"]
        }
      }
    });
    return JSON.parse(response.text || '{"affirmations": []}').affirmations;
  } catch (error) { return []; }
};

export const getGratitudeReflection = async (entries: GratitudeEntry[]) => {
  if (entries.length === 0) return "Record your wins.";
  const recentEntries = entries.slice(-5).map(e => e.content).join('\n');
  const prompt = `Summarize patterns in these wins: ${recentEntries}`;
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: { systemInstruction: "One encouraging sentence. Plain text." }
    });
    return response.text;
  } catch (error) { return "Keep building."; }
};
