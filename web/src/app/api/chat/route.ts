import { streamText, createUIMessageStreamResponse, toUIMessageStream } from 'ai';
import { minimax } from 'vercel-minimax-ai-provider';

export async function POST(req: Request) {
  const { messages } = await req.json();

  // Filter out any messages with missing or undefined content that would
  // fail AI SDK's strict message schema validation (UserContent/AssistantContent
  // only accept string | Array<Part>, never undefined).
  const validMessages = (messages ?? []).filter(
    (msg: { role: string; content?: unknown }) =>
      msg.content != null &&
      (typeof msg.content === "string" || Array.isArray(msg.content)),
  );

  const result = streamText({
    model: minimax('MiniMax-M2.7'),
    messages: validMessages,
    system: 'You are a legal assistant for Loom Legal...',
    maxOutputTokens: 4096,
  });

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({ stream: result.stream }),
  });
}
