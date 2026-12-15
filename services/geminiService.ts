
import { ai, Type, AI_OFFLINE_MESSAGE } from "./aiClient";
import { AppState, IntentionArea, GratitudeEntry, IntentionItem, StrategicIntervention, GapAnalysis, ProfessionalMode } from "../types";
import { PERSONA_DATA } from "../constants";


// Get advice from the perspective of the Future Self
export const getFutureSelfAdvice = async (state: AppState) => {
  const activeAreas = (Object.values(state.areas) as IntentionArea[]).filter(a => a.items.length > 0);
  const prompt = `Review these intentions. Provide 3 simple, direct pieces of advice. No fluff. No jargon. \n\nCurrent Intentions:\n${activeAreas.map(a => `${a.title}: ${a.items.map(i => i.result).join('; ')}`).join('\n')}`;
  try {
    const response = await ai.models.generateContent({
      contents: prompt,
      config: { systemInstruction: "You are an ultra-direct performance coach. Use short sentences. No markdown. Just advice." }
    });
    return response.text;
  } catch (error) {
    return AI_OFFLINE_MESSAGE;
  }
};

// Perform a gap analysis between daily habits and future visions
export const getGapAnalysis = async (state: AppState): Promise<GapAnalysis[]> => {
  const activeAreas = (Object.values(state.areas) as IntentionArea[]).filter(a => a.items.length > 0);
  const visions = state.futureSelfVision.areaVisions;
  const prompt = `Audit my daily habits against my long-term vision. Visions:\n${Object.entries(visions).map(([id, v]) => `${state.areas[id]?.title}: ${v.ultimate}`).join('\n')}\n\nDaily Protocols:\n${activeAreas.map(a => `${a.title}: ${a.items.filter(i => i.goalDate === 'Daily').map(i => i.result).join('; ')}`).join('\n')}`;
  try {
    const response = await ai.models.generateContent({
      contents: prompt,
      config: {
        systemInstruction: "Identify misalignment between habits and vision. Return JSON array.",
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
  } catch (error) { return []; }
};

// Get strategic guidance for stalled goals
export const getStrategicGuidance = async (state: AppState): Promise<StrategicIntervention[]> => {
  const delayedItems = (Object.values(state.areas) as IntentionArea[]).flatMap(a => a.items.filter(i => i.status === 'delayed').map(i => ({ areaId: a.id, areaTitle: a.title, ...i })));
  if (delayedItems.length === 0) return [];
  const prompt = `Fix stalled goals. One breakthrough step each.\n\nItems:\n${delayedItems.map(i => `- ${i.areaTitle}: ${i.result}`).join('\n')}`;
  try {
    const response = await ai.models.generateContent({
      contents: prompt,
      config: {
        systemInstruction: "Provide breakthroughs. Return JSON array.",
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
              insight: { type: Type.STRING }
            },
            required: ["itemId", "areaId", "areaTitle", "originalResult", "lens", "intervention", "insight"]
          }
        }
      }
    });
    return JSON.parse(response.text || '[]');
  } catch (error) { return []; }
};

export const generateAffirmationsForItem = async (item: Partial<IntentionItem>): Promise<string[]> => {
  const prompt = `Generate 3 affirmations for: ${item.result}. Action: ${item.action}. Emotion: ${item.feeling}.`;
  try {
    const response = await ai.models.generateContent({
      contents: prompt,
      config: {
        systemInstruction: "Create 3 high-frequency affirmations. Return JSON array.",
        responseMimeType: "application/json",
        responseSchema: { type: Type.ARRAY, items: { type: Type.STRING } }
      }
    });
    return JSON.parse(response.text || '[]');
  } catch (error) { return []; }
};

export const calculateBridgeAlignment = async (areaTitle: string, result: string, alignmentText: string) => {
  const prompt = `Match goal to vision. Area: ${areaTitle}, Goal: ${result}, Vision: ${alignmentText}`;
  try {
    const response = await ai.models.generateContent({
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: { score: { type: Type.NUMBER }, analysis: { type: Type.STRING } },
          required: ["score", "analysis"]
        }
      }
    });
    return JSON.parse(response.text || '{"score": 0, "analysis": "Pending."}');
  } catch (error) { return { score: 0, analysis: AI_OFFLINE_MESSAGE }; }
};

export const getFocusInsights = async (state: AppState) => {
  const delayedAreas = (Object.values(state.areas) as IntentionArea[]).filter(a => a.items.some(i => i.status === 'delayed'));
  const prompt = `Focus commands for: ${delayedAreas.map(a => a.title).join(', ')}`;
  try {
    const response = await ai.models.generateContent({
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
      contents: prompt,
      config: { systemInstruction: "One encouraging sentence. Plain text." }
    });
    return response.text;
  } catch (error) { return "Keep building."; }
};

export const getVoiceConsultation = async (state: AppState, userMessage: string) => {
  const activePersonaId = state.activePersonaId || 'architect';
  const dimensionsText = Object.values(state.areas).map(a => `${a.title}: ${a.items.map(i => `${i.result} (Status: ${i.status})`).join('; ')}`).join('\n');
  const visionsText = Object.entries(state.futureSelfVision.areaVisions).map(([id, h]) => `${state.areas[id]?.title || id}: Ultimate: ${h.ultimate}`).join('\n');
  const vaultText = state.vaultNotes?.map(n => `[${n.category}] ${n.title}: ${n.content}`).join('\n') || "No notes.";

  const allPersonas = [...PERSONA_DATA, ...state.customPersonas];
  const activePersona = allPersonas.find(p => p.id === activePersonaId) || allPersonas[0];

  const pInstr = `Persona: ${activePersona.name.toUpperCase()}. Tagline: ${activePersona.tagline}. Description: ${activePersona.description}. Focus on anchoring the user's focus in this specific perspective.`;

  const systemInstruction = `
    ${pInstr}
    GLOBAL:
    1. Full access to Context.
    2. Answer factual queries FIRST using Context data (tasks, metrics, vault notes).
    3. If factual info missing, return to Intention Architect philosophy.
    4. STRICT: Refer to professional streams as 'Your Career Path'. No industry assumptions.
    5. Direct, under 60 words.
    CONTEXT:
    USER: ${state.user?.name || 'Architect'}. MODE: ${state.user?.professionalMode}.
    DIMENSIONS: ${dimensionsText}
    VISIONS: ${visionsText}
    VAULT: ${vaultText}
  `;

  try {
    const response = await ai.models.generateContent({
      contents: userMessage,
      config: { systemInstruction }
    });
    return response.text || "Protocol acknowledged.";
  } catch (error) { return AI_OFFLINE_MESSAGE; }
};

export const getDeepBlueprintScan = async (state: AppState) => {
  const activeAreas = (Object.values(state.areas) as IntentionArea[]).filter(a => a.visible);
  const careerEntities = activeAreas.find(a => a.id === 'career')?.careerEntities || [];
  const logs = state.architectureLogs.slice(-10);
  const visions = state.futureSelfVision.areaVisions;

  const context = `
    Identity: ${state.user?.name} (${state.user?.professionalMode})
    Active Dimensions: ${activeAreas.map(a => a.title).join(', ')}
    Career Portfolio: ${careerEntities.map(e => `${e.name} (${e.status})`).join('; ')}
    Recent Emotional/Coherence Patterns: ${logs.map(l => `${l.emotionalState.vagalState} state, Score: ${l.coherenceScore}`).join(' | ')}
    Visions: ${Object.entries(visions).map(([id, v]) => `${id}: ${v.ultimate}`).join('\n')}
  `;

  const prompt = `Perform a Deep Blueprint Scan. Extract the "Subconscious Reality" of this Architect.
  Identify:
  1. The Trajectory (Where is this system actually headed?)
  2. The Bottleneck (The single point of failure in the identity architecture)
  3. The Portal (The highest leverage opportunity for a quantum leap)
  4. Future-Self Alignment %
  
  CONTEXT:
  ${context}`;

  try {
    const response = await ai.models.generateContent({
      contents: prompt,
      config: {
        systemInstruction: "You are the Blueprint Architect. Use cold, analytical, high-intelligence language. Structure with clear headers. No fluff.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            trajectory: { type: Type.STRING },
            bottleneck: { type: Type.STRING },
            portal: { type: Type.STRING },
            alignment: { type: Type.NUMBER },
            summary: { type: Type.STRING }
          },
          required: ["trajectory", "bottleneck", "portal", "alignment", "summary"]
        }
      }
    });
    return JSON.parse(response.text || '{}');
  } catch (error) {
    return {
      trajectory: "Data insufficient for full scan.",
      bottleneck: "Undefined.",
      portal: "Continue daily protocol.",
      alignment: 50,
      summary: AI_OFFLINE_MESSAGE
    };
  }
};

export const getIdentityTransmission = async (state: AppState) => {
  const activePersonaId = state.activePersonaId || 'architect';
  const intentions = (Object.values(state.areas) as IntentionArea[])
    .flatMap(a => a.items.filter(i => i.goalDate === 'Daily').map(i => i.result))
    .slice(0, 5)
    .join(', ');
  const prompt = `User Intentions: ${intentions}. Active Persona: ${activePersonaId}. Create a single, high-frequency "Identity Transmission" (mantra). Style: Esoteric, Command-based, Future-Self focused. Limit: One sentence. Maximum 15 words.`;

  try {
    const response = await ai.models.generateContent({
      contents: prompt,
      config: { systemInstruction: "You are the Voice of the Ultimate Horizon. Use cold, elegant, and resonant commands. No hashtags. No quotes." }
    });
    return response.text || "I am the architect of my own reality.";
  } catch (error) {
    return "The path is clear. Proceed with absolute intent.";
  }
};

// Help reframe an unhelpful thought, in the voice of the user's own highest self.
export const getThoughtReframe = async (state: AppState, thought: string, feeling: string): Promise<string> => {
  const visions = Object.entries(state.futureSelfVision.areaVisions)
    .map(([id, v]) => `${state.areas[id]?.title || id}: ${v.ultimate || v.emerging || v.proximity || ''}`)
    .filter(line => !line.endsWith(': '))
    .join('\n');
  const prompt = `Thought I'm having: "${thought}"\nHow it makes me feel: ${feeling || 'not sure'}\n\nMy vision of my highest self:\n${visions || '(not written yet)'}`;
  try {
    const response = await ai.models.generateContent({
      contents: prompt,
      config: {
        systemInstruction: "You help someone reframe an unhelpful thought, in the style of cognitive reframing. First, in one short sentence, gently name what the thought assumes. Then offer one believable replacement thought, written in first person, that their highest self would think, using their own vision words where they fit. Be warm and plain. No toxic positivity, no markdown, under 70 words."
      }
    });
    return response.text || AI_OFFLINE_MESSAGE;
  } catch (error) { return AI_OFFLINE_MESSAGE; }
};
