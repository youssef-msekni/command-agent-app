import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateText, stepCountIs } from 'ai';
import { commandeSkill, getDb, resetDb } from './skill.js';
import { resolveModel } from './model.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT ?? 3000);

// Pick the LLM provider from .env (Groq, OpenAI, Anthropic or Google)
let llm: ReturnType<typeof resolveModel> | undefined;
let configError: string | undefined;
try {
  llm = resolveModel();
} catch (e: any) {
  configError = e.message;
  console.warn(`\n[!] ${configError}\n`);
}

const app = express();
app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, '..', 'public')));

type ChatMessage = { role: 'user' | 'assistant'; content: string };

// Chat endpoint: runs the agent loop (tools + error recovery) and returns the trace
app.post('/api/chat', async (req, res) => {
  if (!llm) {
    return res.status(500).json({ error: configError ?? 'No model configured.' });
  }

  const messages = req.body?.messages as ChatMessage[] | undefined;
  if (
    !Array.isArray(messages) ||
    messages.length === 0 ||
    messages.some(
      (m) =>
        !m ||
        (m.role !== 'user' && m.role !== 'assistant') ||
        typeof m.content !== 'string'
    )
  ) {
    return res.status(400).json({ error: 'Body must be { messages: [{role, content}] }' });
  }

  try {
    const { text, steps, usage } = await generateText({
      model: llm.model,
      system: `Tu es un assistant service client autonome et rigoureux.\n${commandeSkill.instructions}`,
      messages,
      tools: commandeSkill.tools,
      stopWhen: stepCountIs(6),
      onStepFinish: ({ toolCalls, toolResults }: any) => {
        for (const c of toolCalls) console.log(`  -> ${c.toolName}(${JSON.stringify(c.input)})`);
        for (const r of toolResults) console.log(`  <- ${JSON.stringify(r.output)}`);
      },
    });

    res.json({
      text,
      steps: steps.map((s: any, i: number) => ({
        step: i + 1,
        toolCalls: (s.toolCalls ?? []).map((c: any) => ({ name: c.toolName, input: c.input })),
        toolResults: (s.toolResults ?? []).map((r: any) => ({ name: r.toolName, output: r.output })),
      })),
      totalTokens: usage?.totalTokens ?? null,
    });
  } catch (err: any) {
    console.error(err?.message ?? err);
    res.status(500).json({ error: err?.message ?? 'Unknown error' });
  }
});

// Live view of the simulated database
app.get('/api/db', (_req, res) => res.json(getDb()));

// Reset the simulated database to its initial state
app.post('/api/reset', (_req, res) => {
  resetDb();
  res.json(getDb());
});

app.listen(PORT, () => {
  console.log(
    `\nApp running on http://localhost:${PORT}` +
      (llm ? `  (provider: ${llm.provider}, model: ${llm.modelId})\n` : '  (NO MODEL CONFIGURED)\n')
  );
});
