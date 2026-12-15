import path from 'path';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

// Runs the /api/ai server function during `npm run dev`, so AI works locally too.
// In production, Vercel runs api/ai.ts itself. The key stays on the server in both cases.
const localApi = (env: Record<string, string>): Plugin => ({
  name: 'local-api',
  configureServer(server) {
    server.middlewares.use('/api/ai', async (req, res) => {
      process.env.GEMINI_API_KEY ||= env.GEMINI_API_KEY;
      process.env.GEMINI_MODEL ||= env.GEMINI_MODEL;
      let raw = '';
      for await (const chunk of req) raw += chunk;
      const mod = await server.ssrLoadModule('/api/ai.ts');
      const shim: any = {
        status(code: number) { res.statusCode = code; return shim; },
        json(data: unknown) { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(data)); },
      };
      await mod.default({ method: req.method, headers: req.headers, body: raw }, shim);
    });
  },
});

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  return {
    server: {
      port: 3004,
      host: '0.0.0.0',
    },
    plugins: [react(), localApi(env)],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      }
    }
  };
});
