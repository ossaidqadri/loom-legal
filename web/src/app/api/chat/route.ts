import { streamText, createUIMessageStreamResponse, toUIMessageStream } from 'ai';
import { minimax } from 'vercel-minimax-ai-provider';

export async function POST(req: Request) {
  const { messages } = await req.json();

  const result = streamText({
    model: minimax('MiniMax-M2.7'),
    messages,
    system: 'You are a legal assistant for Loom Legal...',
    maxOutputTokens: 4096,
  });

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({ stream: result.stream }),
  });
}
