// Server-side proxy for all AI calls.
// The Gemini key lives only in Vercel's environment (GEMINI_API_KEY) and never reaches the browser.
import { GoogleGenAI } from '@google/genai';

const MODEL = process.env.GEMINI_MODEL || 'gemini-flash-latest';
const MAX_INPUT_CHARS = 20000;

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  // Basic same-site check, so other websites can't use this endpoint from a browser.
  const origin = req.headers.origin as string | undefined;
  const host = req.headers.host as string | undefined;
  if (origin && host && new URL(origin).host !== host) {
    res.status(403).json({ error: 'Forbidden' });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.status(503).json({ error: 'AI is not configured' });
    return;
  }

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const { contents, config } = body as { contents?: unknown; config?: Record<string, unknown> };
  if (contents === undefined || contents === null) {
    res.status(400).json({ error: 'Missing contents' });
    return;
  }
  if (JSON.stringify(body).length > MAX_INPUT_CHARS) {
    res.status(413).json({ error: 'Request too large' });
    return;
  }

  // Only pass through the config fields the app uses.
  const safeConfig: Record<string, unknown> = {};
  if (config) {
    for (const key of ['systemInstruction', 'responseMimeType', 'responseSchema', 'temperature']) {
      if (config[key] !== undefined) safeConfig[key] = config[key];
    }
  }
  safeConfig.maxOutputTokens = 2048;

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: contents as any,
      config: safeConfig as any,
    });
    res.status(200).json({ text: response.text ?? '' });
  } catch (error: any) {
    console.error('AI request failed', error?.message || error);
    res.status(502).json({ error: 'AI request failed' });
  }
}
