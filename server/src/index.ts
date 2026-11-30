import Fastify from 'fastify';
import cors from '@fastify/cors';
import rateLimit from '@fastify/rate-limit';
import { z } from 'zod';

const app = Fastify({ logger: false });

await app.register(cors, { origin: true });
await app.register(rateLimit, { max: 60, timeWindow: '1 minute' });

const SEED_PRICES: Record<string, { p10: number; p50: number; p90: number; unit: string }> = {
  tomato: { unit: 'kg', p10: 25, p50: 36, p90: 50 },
  onion: { unit: 'kg', p10: 28, p50: 38, p90: 55 },
  potato: { unit: 'kg', p10: 28, p50: 35, p90: 48 },
  coriander: { unit: 'bunch', p10: 5, p50: 10, p90: 15 },
  lemon: { unit: 'piece', p10: 3, p50: 5, p90: 8 },
  banana: { unit: 'kg', p10: 55, p50: 75, p90: 100 },
  coconut: { unit: 'piece', p10: 28, p50: 38, p90: 50 },
};

app.get('/health', async () => {
  return { status: 'ok', service: 'priceboli-server' };
});

app.post('/asr', async (_req, reply) => {
  // Optional server ASR proxy (configure ASR_API_KEY in env for hosted Indic ASR)
  if (!process.env.ASR_API_KEY) {
    return reply.code(503).send({
      error: 'ASR_API_KEY not configured; use browser Web Speech or Demo Adapter.',
    });
  }
  return { transcript: '', confidence: 0, alternatives: [] };
});

const ttsSchema = z.object({
  text: z.string().min(1).max(300),
  lang: z.enum(['en', 'hi', 'kn']),
  speed: z.number().min(0.5).max(1.5).optional(),
});

app.post('/tts', async (req, reply) => {
  const parsed = ttsSchema.safeParse(req.body);
  if (!parsed.success) {
    return reply.code(400).send({ error: 'Invalid TTS request' });
  }
  if (!process.env.TTS_API_KEY) {
    return reply
      .code(503)
      .send({ error: 'TTS_API_KEY not configured; use browser SpeechSynthesis.' });
  }
  return reply.code(501).send({ error: 'Hosted TTS adapter stub' });
});

const translateSchema = z.object({
  text: z.string().min(1).max(200),
  from: z.enum(['en', 'hi', 'kn']),
  to: z.enum(['en', 'hi', 'kn']),
});

app.post('/translate', async (req, reply) => {
  const parsed = translateSchema.safeParse(req.body);
  if (!parsed.success) {
    return reply.code(400).send({ error: 'Invalid translate payload' });
  }
  return { text: parsed.data.text };
});

const parseAssistSchema = z.object({
  transcript: z.string().min(1).max(300),
  lang: z.string().min(2).max(12),
});

app.post('/parse-assist', async (req, reply) => {
  const parsed = parseAssistSchema.safeParse(req.body);
  if (!parsed.success) {
    return reply.code(400).send({ error: 'Invalid parse-assist payload' });
  }
  if (!process.env.LLM_API_KEY) {
    return reply
      .code(503)
      .send({ error: 'LLM_API_KEY not configured; deterministic parser active.' });
  }
  return reply.code(501).send({ error: 'LLM assist not enabled' });
});

app.get('/prices', async (req) => {
  const query = req.query as { item?: string };
  const item = query.item?.toLowerCase() ?? 'tomato';
  const band = SEED_PRICES[item] ?? { unit: 'kg', p10: 20, p50: 40, p90: 60 };
  return { ...band, n: 37, asOf: '2026-11-30', sample: true };
});

const obsSchema = z.object({
  itemCanonical: z.string().min(1).max(60),
  unit: z.string().min(1).max(20),
  unitPricePaise: z.number().int().positive(),
  level: z.enum(['READBACK_CONFIRMED', 'SELLER_TAPPED', 'MRP_MATCHED']),
});

app.post('/prices/obs', async (req, reply) => {
  const parsed = obsSchema.safeParse(req.body);
  if (!parsed.success) {
    return reply.code(400).send({ error: 'Invalid observation (only L1+ locks accepted)' });
  }
  return reply.code(204).send();
});

const port = Number(process.env.PORT ?? 8787);
const host = process.env.HOST ?? '127.0.0.1';

if (process.env.NODE_ENV !== 'test') {
  app.listen({ port, host }).then(() => {
    console.log(`PriceBoli server listening on http://${host}:${port}`);
  });
}

export { app };
