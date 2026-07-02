import { createOpenAI } from '@ai-sdk/openai';
import { minimax } from 'vercel-minimax-ai-provider';

const openai = createOpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export function openaiProvider(model: string) {
  return openai.languageModel(model);
}

export { minimax };
