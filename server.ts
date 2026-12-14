import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

// speechMetadata and speechConfig require v1beta on @google/genai 3.x
let ttsAi: GoogleGenAI | null = null;
function getTtsClient(): GoogleGenAI | null {
  const apiKey = process.env?.GEMINI_API_KEY;
  if (!apiKey) return null;
  if (!ttsAi) {
    ttsAi = new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return ttsAi;
}

const TTS_CACHE_LIMIT = 120;
const ttsCache = new Map<string, string>();

function getCachedTts(key: string): string | undefined {
  const hit = ttsCache.get(key);
  if (!hit) return undefined;
  ttsCache.delete(key);
  ttsCache.set(key, hit);
  return hit;
}

function setCachedTts(key: string, value: string): void {
  if (ttsCache.has(key)) {
    ttsCache.delete(key);
  } else if (ttsCache.size >= TTS_CACHE_LIMIT) {
    const oldest = ttsCache.keys().next().value;
    if (oldest) ttsCache.delete(oldest);
  }
  ttsCache.set(key, value);
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '32kb' }));

  app.post('/api/tts', async (req, res) => {
    const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    const tone = req.body?.tone === 'young' ? 'young' : 'standard';

    if (!rawText) {
      res.status(400).json({ error: 'Le texte à lire est vide.' });
      return;
    }

    const cleanText = rawText.slice(0, 420);
    const client = getTtsClient();
    if (!client) {
      res.status(503).json({ error: 'Service audio Gemini non configuré.' });
      return;
    }

    const cacheKey = `${tone}:${cleanText}`;
    const cached = getCachedTts(cacheKey);
    if (cached) {
      res.json({ audioBase64: cached, mimeType: 'audio/wav', cached: true });
      return;
    }

    const style =
      tone === 'young'
        ? 'Warm, gentle, cheerful French primary school teacher speaking clearly and slightly slowly for 7-year-old children'
        : 'Warm, friendly, clear French storyteller speaking naturally';

    try {
      const response = await client.models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: cleanText,
                speechMetadata: { style },
              },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' },
            },
          },
        },
      });

      const base64Audio =
        response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

      if (!base64Audio) {
        res.status(502).json({ error: 'Réponse audio vide.' });
        return;
      }

      setCachedTts(cacheKey, base64Audio);
      res.json({ audioBase64: base64Audio, mimeType: 'audio/wav', cached: false });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erreur TTS';
      console.error('Gemini TTS error:', message);
      res.status(502).json({ error: 'Impossible de générer la voix audio.' });
    }
  });

  if (!IS_PRODUCTION) {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Application non compilée.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NuméQuête server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
