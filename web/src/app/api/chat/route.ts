import { streamText, createUIMessageStreamResponse, toUIMessageStream } from 'ai';
import { minimax } from 'vercel-minimax-ai-provider';
import { convertToModelMessages, validateUIMessages } from 'ai';

export async function POST(req: Request) {
  const { messages } = await req.json();

  // Validate and convert UI messages (from useChat) to ModelMessages (for streamText).
  // useChat sends UIMessage format (with parts array), but streamText expects
  // ModelMessage format (with content: string | Array<Part>).
  const validatedMessages = await validateUIMessages({ messages });
  const modelMessages = await convertToModelMessages(validatedMessages);

  const result = streamText({
    model: minimax('MiniMax-M2.7'),
    messages: modelMessages,
    system: 'You are a legal assistant for Loom Legal...',
    maxOutputTokens: 4096,
  });

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({ stream: result.stream }),
  });
}
