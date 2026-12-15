// Browser-side AI client. Same call shape as `ai.models.generateContent` from @google/genai,
// but every request goes through our own /api/ai server function, which holds the key.
// The `model` field is ignored here: the server decides which model to use.

interface GenerateRequest {
  model?: string;
  contents: unknown;
  config?: Record<string, unknown>;
}

export class AIUnavailableError extends Error {}

// AI is switched off: the app runs fully privately with no API key and nothing to pay.
// Set to true (and add GEMINI_API_KEY in Vercel) to turn AI suggestions back on.
export const AI_ENABLED = false;

export const ai = {
  models: {
    generateContent: async ({ contents, config }: GenerateRequest): Promise<{ text: string }> => {
      if (!AI_ENABLED) throw new AIUnavailableError('AI is turned off');
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents, config }),
      });
      if (!res.ok) {
        const message = `AI unavailable (${res.status})`;
        console.warn(message);
        throw new AIUnavailableError(message);
      }
      const data = await res.json();
      return { text: data.text ?? '' };
    },
  },
};

// Schema type names used in responseSchema (same values as @google/genai's `Type` enum),
// defined here so the browser bundle doesn't need the whole Gemini SDK.
export const Type = {
  STRING: 'STRING',
  NUMBER: 'NUMBER',
  INTEGER: 'INTEGER',
  BOOLEAN: 'BOOLEAN',
  ARRAY: 'ARRAY',
  OBJECT: 'OBJECT',
} as const;

export const AI_OFFLINE_MESSAGE = AI_ENABLED
  ? "The AI coach couldn't be reached just now. Please try again in a moment."
  : "AI suggestions are turned off. Everything you write stays private on this device.";
