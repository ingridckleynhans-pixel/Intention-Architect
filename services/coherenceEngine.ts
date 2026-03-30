
import { ArchitectureLog, AppState, CategoryId, IntentionItem, IntentionArea } from '../types';
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const extractTargetValue = (text: string): number | null => {
  const match = text.replace(/,/g, '').match(/(\d+(\.\d+)?)/);
  return match ? parseFloat(match[0]) : null;
};

const extractLabel = (text: string, fallback: string): string => {
  if (!text) return fallback;
  // Try to get a short version of the result text
  const clean = text.split(/[Rr]?\d+/)[0].trim().replace(/[:\-\.]/g, '');
  return clean.length > 3 ? clean.toUpperCase() : fallback.toUpperCase();
};

export const getDynamicTargets = (state: AppState) => {
  const healthItems = state.areas[CategoryId.HEALTH]?.items || [];
  const financeItems = state.areas[CategoryId.FINANCIAL]?.items || [];
  const careerItems = state.areas[CategoryId.CAREER]?.items || [];

  // Find the primary numeric intentions
  const physicalItem = healthItems.find(i => i.goalDate === 'Daily' && (i.result.toLowerCase().includes('rep') || i.result.toLowerCase().includes('push') || i.result.toLowerCase().includes('sit') || i.result.toLowerCase().includes('run')));
  const debtItem = financeItems.find(i => i.result.toLowerCase().includes('debt') || i.result.toLowerCase().includes('credit') || i.result.toLowerCase().includes('loan'));
  const invItem = financeItems.find(i => i.result.toLowerCase().includes('invest') || i.result.toLowerCase().includes('save') || i.result.toLowerCase().includes('contribution'));
  const clientItem = careerItems.find(i => i.result.toLowerCase().includes('client') || i.result.toLowerCase().includes('sale') || i.result.toLowerCase().includes('revenue'));

  return {
    wakeUp: {
      label: 'Wake-up Time',
      target: '04:30'
    },
    physical: {
      label: extractLabel(physicalItem?.result || '', 'Rep Count'),
      target: extractTargetValue(physicalItem?.result || '') || 80
    },
    debt: {
      label: extractLabel(debtItem?.result || '', 'Debt Reduction'),
      target: extractTargetValue(debtItem?.result || '') || 0
    },
    investment: {
      label: extractLabel(invItem?.result || '', 'Inv. Contribution'),
      target: extractTargetValue(invItem?.result || '') || 0
    },
    career: {
      label: extractLabel(clientItem?.result || '', 'Career Metric'),
      target: extractTargetValue(clientItem?.result || '') || 0
    }
  };
};

export const analyzeSentiment = async (text: string, state: AppState): Promise<number> => {
  if (!text.trim()) return 0.5;

  const visions = Object.values(state.futureSelfVision.areaVisions)
    .flatMap(av => Object.values(av))
    .join(' ');

  const prompt = `Analyze the identity shift in this log entry. 
  Is the user speaking as their current self or as their high-performance Future Self?
  
  Future Self Vision Reference: "${visions.slice(0, 500)}"
  Log Entry: "${text}"
  
  Return a score between 0.0 (Scarcity/Current Self) and 1.0 (Abundance/Future Self Mastery). 
  Higher scores for alignment with the reference vision language and "Brave, Powerful, Fearless" archetypes.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER }
          },
          required: ["score"]
        }
      }
    });
    const result = JSON.parse(response.text || '{"score": 0.5}');
    return result.score;
  } catch (e) {
    return 0.5;
  }
};

export const calculateMasterCoherence = async (
  state: AppState,
  log: ArchitectureLog
): Promise<number> => {
  // 1. Dynamic Weight Selection based on Active Persona
  const activePersonaId = state.activePersonaId || 'architect';
  let weights = { protocol: 0.4, emotion: 0.4, identity: 0.2 }; // Default

  if (activePersonaId === 'architect') {
    weights = { protocol: 0.6, emotion: 0.2, identity: 0.2 };
  } else if (activePersonaId === 'visionary') {
    weights = { protocol: 0.2, emotion: 0.2, identity: 0.6 };
  } else if (activePersonaId === 'guardian') {
    weights = { protocol: 0.2, emotion: 0.6, identity: 0.2 };
  }

  // Override with user custom weights if they exist and are intentional
  const userWeights = state.user?.coherenceWeights;
  const pW = userWeights?.protocol ?? weights.protocol;
  const eW = userWeights?.emotion ?? weights.emotion;
  const iW = userWeights?.identity ?? weights.identity;

  const today = new Date().toISOString().split('T')[0];

  // 2. Protocol Discipline Score (Action)
  const areas = (Object.values(state.areas) as IntentionArea[]).filter(a => a.visible);
  const dailyItems = areas.flatMap(a => a.items.filter(i => i.goalDate === 'Daily'));

  let totalWeighted = 0;
  let completedWeighted = 0;

  dailyItems.forEach(item => {
    const multiplier = item.isHighImpact ? 2 : 1;
    totalWeighted += multiplier;
    if (item.dailyCompletions?.includes(today)) {
      completedWeighted += multiplier;
    }
  });

  const actionScore = totalWeighted > 0 ? (completedWeighted / totalWeighted) : 1;

  // 3. Emotional Resonance & Vibrational Quality Score
  const intendedEmos = log.emotionalState.intended.toLowerCase().split(',').map(s => s.trim()).filter(s => s);
  const actualEmos = log.emotionalState.actual.toLowerCase().split(',').map(s => s.trim()).filter(s => s);

  let matchRatio = 1;
  if (intendedEmos.length > 0) {
    const matchCount = intendedEmos.filter(e => actualEmos.some(a => a.includes(e) || e.includes(a))).length;
    matchRatio = matchCount / intendedEmos.length;
  }

  // NEW: Vibrational Quality check - rewards matching HIGH VIBRATION states
  // We check if the actual emotions exist in our master EMOTION_DICTIONARY constants
  const highVibrationBonus = actualEmos.some(e => {
    // Basic check against common high-vibe patterns if dictionary isn't directly importable here
    // In a real app we'd import the keys of EMOTION_DICTIONARY
    return ['powerful', 'invincible', 'radiant', 'clear', 'aligned', 'limitless'].some(h => e.includes(h));
  }) ? 1.1 : 1.0;

  const emoBaseScore = (matchRatio * 0.7) + (log.emotionalState.intensity / 10 * 0.3);

  // NEW: Somatic Regulation Multiplier (Polyvagal Theory)
  // Ventral Vagal (Safe) = 1.0
  // Sympathetic (Fight/Flight) = 0.8 (High energy but low alignment)
  // Dorsal Vagal (Freeze) = 0.6 (Disconnect from the blueprint)
  const somaticMultiplier = log.emotionalState.vagalState === 'ventral' ? 1.0 :
    log.emotionalState.vagalState === 'sympathetic' ? 0.8 : 0.6;

  const emoScore = Math.min(emoBaseScore * highVibrationBonus * somaticMultiplier, 1.0);

  // 4. Identity Archetype Score (Qualitative AI)
  const identityScore = log.sentimentScore;

  // 5. THE INTEGRITY PENALTY
  // A "Vision" (Identity) without "Structure" (Action) is non-coherent.
  let integrityMultiplier = 1.0;
  if (identityScore > (actionScore + 0.4)) {
    // If the person sounds like a god but did zero work, slash the final score
    integrityMultiplier = 0.7;
  }

  const weightedTotal = (actionScore * pW) +
    (emoScore * eW) +
    (identityScore * iW);

  return Math.round(weightedTotal * integrityMultiplier * 100);
};
