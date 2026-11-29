import { google } from '@ai-sdk/google';
import { openai } from '@ai-sdk/openai';
import { anthropic } from '@ai-sdk/anthropic';
import { groq } from '@ai-sdk/groq';
import type { LanguageModel } from 'ai';

export type Provider = 'groq' | 'openai' | 'anthropic' | 'google';

// Which env variable holds the key for each provider
const KEY_VARS: Record<Provider, string> = {
  groq: 'GROQ_API_KEY',
  openai: 'OPENAI_API_KEY',
  anthropic: 'ANTHROPIC_API_KEY',
  google: 'GOOGLE_GENERATIVE_AI_API_KEY',
};

// Default model per provider (override with MODEL in .env)
const DEFAULT_MODELS: Record<Provider, string> = {
  groq: 'llama-3.3-70b-versatile',
  openai: 'gpt-4o-mini',
  anthropic: 'claude-haiku-5-5',
  google: 'gemini-2.5-flash-lite',
};

const hasKey = (p: Provider) => {
  const v = process.env[KEY_VARS[p]];
  return !!v && !v.startsWith('your_');
};

export function resolveModel(): { model: LanguageModel; provider: Provider; modelId: string } {
  const requested = process.env.PROVIDER?.trim().toLowerCase();
  const all = Object.keys(KEY_VARS) as Provider[];

  let provider: Provider | undefined;
  if (requested) {
    if (!all.includes(requested as Provider)) {
      throw new Error(`Unknown PROVIDER "${requested}". Use one of: ${all.join(', ')}.`);
    }
    provider = requested as Provider;
    if (!hasKey(provider)) {
      throw new Error(`PROVIDER=${provider} but ${KEY_VARS[provider]} is not set in .env.`);
    }
  } else {
    // Auto-detect: first provider that has a key
    provider = all.find(hasKey);
    if (!provider) {
      throw new Error(
        'No API key found. Put one of these in .env: ' +
          all.map((p) => KEY_VARS[p]).join(', ') +
          '.'
      );
    }
  }

  const modelId = process.env.MODEL?.trim() || DEFAULT_MODELS[provider];

  const model =
    provider === 'groq' ? groq(modelId)
    : provider === 'openai' ? openai(modelId)
    : provider === 'anthropic' ? anthropic(modelId)
    : google(modelId);

  return { model, provider, modelId };
}
