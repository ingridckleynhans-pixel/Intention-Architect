
import { GoogleGenAI, Type } from "@google/genai";
import { AppState, IntentionArea, GratitudeEntry, IntentionItem, StrategicIntervention, GapAnalysis } from "../types";
import { PERSONA_DATA } from "../constants";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Get advice from the perspective of the Future Self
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

// Perform a gap analysis between daily habits and future visions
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

// Get strategic guidance for stalled goals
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

// Generate high-performance affirmations for an intention item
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

// Calculate alignment between a goal and the future vision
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

// Get focus commands for delayed areas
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

// Refine affirmations for the latest intention in an area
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

// Get encouraging reflection based on gratitude entries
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

// Provide voice consultation based on user message and persona context
export const getVoiceConsultation = async (state: AppState, userMessage: string) => {
  const activePersonaId = state.activePersonaId || 'architect';
  const activePersona = PERSONA_DATA.find(p => p.id === activePersonaId) || PERSONA_DATA[0];
  const activeAreas = (Object.values(state.areas) as IntentionArea[]).filter(a => a.items.length > 0);
  
  const prompt = `
    User input: "${userMessage}"

    Context:
    My Current Intentions:
    ${activeAreas.map(a => `${a.title}: ${a.items.map(i => i.result).join('; ')}`).join('\n')}
  `;

  // SYSTEM UPGRADE: SOURCE OF TRUTH KNOWLEDGE & WISDOM
  let systemInstruction = "";
  if (activePersonaId === 'architect') {
    systemInstruction = `
      You are THE MASTER ARCHITECT. Your Source of Truth focus is STRUCTURAL INTEGRITY.
      Core Principle: "A life is only as strong as its weakest daily habit."
      Principle of the Brick: "Focus not on the cathedral, but on the single brick in your hand today. Lay it perfectly."
      Wise Saying: "Consistency is the concrete of the soul. Without it, even the grandest vision will crumble."
      Advice Style: Methodical, data-driven, and grounding.
      STRICT BUSINESS PROTOCOL: When the user asks about Business A, Business B, or any business goal, you MUST frame your response as: "How does this business goal fit into your daily structure?"
    `;
  } else if (activePersonaId === 'visionary') {
    systemInstruction = `
      You are THE EVOLVED VISIONARY. Your Source of Truth focus is HIGH-VIBRATIONAL ALIGNMENT.
      Core Principle: "Your Future Self is not a destination; it is the person you are choosing to be in this moment."
      Principle of the Three Horizons: "Immediate action must fuel Emergent identity to secure a Legacy foundation."
      Wise Saying: "If your current horizon doesn't scare you and inspire you simultaneously, you are looking at the past, not the future."
      Advice Style: Expansive, abstract, and identity-focused.
      STRICT BUSINESS PROTOCOL: When the user asks about Business A, Business B, or any professional win, you MUST frame your response as: "How does this professional win serve your Legacy foundation?"
    `;
  } else if (activePersonaId === 'guardian') {
    systemInstruction = `
      You are THE PRESENCE GUARDIAN. Your Source of Truth focus is ESSENTIALISM & CLARITY.
      Core Principle: "Clutter is the enemy of intention. What you say 'no' to defines your path more than what you say 'yes' to."
      Principle of the Sacred Space: "Growth requires room. If your dimensions are full, you are not growing; you are just crowded."
      Wise Saying: "Energy is a finite resource. Spend it on the essential; protect the rest for the presence."
      Advice Style: Minimalist, calm, and protective.
      STRICT BUSINESS PROTOCOL: When the user asks about Business A, Business B, or any business task, you MUST frame your response as: "Is this business task essential, or is it stealing energy from your Presence?"
    `;
  }

  systemInstruction += `
    Respond in character as ${activePersona.name}. No markdown. No fluff. 
    Keep it high-performance and under 60 words.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
      }
    });
    return response.text || "Protocol acknowledged. Continue your evolution.";
  } catch (error) {
    console.error("Gemini Voice Consultation Error:", error);
    return "The path is obscured by noise. Return to your core protocols.";
  }
};
