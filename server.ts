import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';
import { createServer as createViteServer } from 'vite';
import { AIReflectionResponseSchema } from './prompts/reflectionSchemas.ts';
import {
  buildMissionReflectionPrompt,
  REFLECTION_GEMINI_SCHEMA,
} from './prompts/reflectionPrompts.ts';
import { CompanionReplySchema } from './prompts/companionSchemas.ts';
import {
  buildCompanionPrompt,
  COMPANION_GEMINI_SCHEMA,
} from './prompts/companionPrompts.ts';
import { RecommendationsBundleSchema } from './prompts/recommendationsSchemas.ts';
import {
  buildRecommendationsPrompt,
  RECOMMENDATIONS_GEMINI_SCHEMA,
} from './prompts/recommendationsPrompts.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = 'gemini-4-hydrogen';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function runStructuredAI<T>(
  prompt: string,
  systemInstruction: string,
  responseSchema: object,
  zodSchema: z.ZodType<T>
): Promise<{ data?: T; error?: string; status?: number }> {
  const ai = getGeminiClient();
  if (!ai) {
    return { error: 'Gemini API key is not configured on server', status: 503 };
  }

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema,
      },
    });
    const rawText = (response.text ?? '').trim();
    const json = JSON.parse(rawText);
    const validated = zodSchema.safeParse(json);
    if (!validated.success) {
      return { error: 'AI response failed schema validation', status: 502 };
    }
    return { data: validated.data };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'AI generation failed';
    return { error: message, status: 502 };
  }
}

const MissionReflectionRequestSchema = z.object({
  missionTitle: z.string().min(2).max(180),
  fieldName: z.string().min(2).max(80),
  scenario: z.string().min(10).max(1200),
  accuracyScore: z.number().min(0).max(100),
  userSummaryAnswer: z.string().min(1).max(1200),
  userReflectionNote: z.string().max(1200).default(''),
  skillsPracticed: z.array(z.string().max(60)).min(1).max(6),
  solutionExplanation: z.string().min(10).max(1200),
});

const CompanionRequestSchema = z.object({
  question: z.string().min(2).max(1200),
  historySummary: z.string().min(5).max(3000),
  recentTurns: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().max(1200),
      })
    )
    .max(8)
    .default([]),
});

const RecommendationsRequestSchema = z.object({
  historySummary: z.string().min(5).max(3000),
  careerGoal: z.string().max(400).default(''),
  weeklyStudyHours: z.number().min(2).max(30).default(6),
  qualificationLevel: z.string().min(2).max(80).default('undergraduate'),
  completedRoadmapSteps: z.number().min(0).max(100).default(0),
});

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, aiConfigured: Boolean(getGeminiClient()) });
  });

  app.post('/api/ai/mission-reflection', async (req: Request, res: Response) => {
    const parsed = MissionReflectionRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid mission reflection request payload.' });
      return;
    }

    const result = await runStructuredAI(
      buildMissionReflectionPrompt(parsed.data),
      'You are the Nexora — Discover Your Future reflection coach. Return valid JSON grounded strictly in the student submission.',
      REFLECTION_GEMINI_SCHEMA,
      AIReflectionResponseSchema
    );

    if (result.error || !result.data) {
      res.status(result.status || 502).json({ error: result.error });
      return;
    }

    res.json({ ...result.data, generatedBy: 'gemini' });
  });

  app.post('/api/ai/companion', async (req: Request, res: Response) => {
    const parsed = CompanionRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please enter a question between 2 and 1200 characters.' });
      return;
    }

    const result = await runStructuredAI(
      buildCompanionPrompt(parsed.data),
      'You are the Nexora — Discover Your Future AI Companion. Ground guidance strictly in the user exploration history, goals, study hours, and valid experience IDs.',
      COMPANION_GEMINI_SCHEMA,
      CompanionReplySchema
    );

    if (result.error || !result.data) {
      res.status(result.status || 502).json({ error: result.error });
      return;
    }

    res.json({ ...result.data, generatedBy: 'gemini' });
  });

  app.post('/api/ai/recommendations', async (req: Request, res: Response) => {
    const parsed = RecommendationsRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid recommendation profile payload.' });
      return;
    }

    const result = await runStructuredAI(
      buildRecommendationsPrompt(parsed.data),
      'You are the Nexora — Discover Your Future guidance advisor. Return 3 structured 4-part career recommendations strictly grounded in the student profile without inventing salaries, compatibility percentages, or guarantees.',
      RECOMMENDATIONS_GEMINI_SCHEMA,
      RecommendationsBundleSchema
    );

    if (result.error || !result.data) {
      res.status(result.status || 502).json({ error: result.error });
      return;
    }

    res.json({ ...result.data, generatedBy: 'gemini' });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Nexora — Discover Your Future server listening on http://localhost:${PORT}`);
  });
}

startServer();
