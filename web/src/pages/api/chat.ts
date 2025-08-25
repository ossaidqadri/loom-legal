import type { APIRoute } from 'astro';

export const POST: APIRoute = async ({ request }) => {
  try {
    const { messages } = await request.json();
    
    // For now, return a simple streamed response
    // You can integrate with any AI provider here (OpenAI, Anthropic, etc.)
    const mockResponse = generateLegalResponse(messages[messages.length - 1]?.content || '');
    
    // Create a streaming response
    const stream = new ReadableStream({
      start(controller) {
        const words = mockResponse.split(' ');
        let index = 0;
        
        const sendNext = () => {
          if (index < words.length) {
            const word = words[index];
            const chunk = JSON.stringify({
              choices: [{
                delta: {
                  content: (index === 0 ? '' : ' ') + word
                }
              }]
            });
            
            controller.enqueue(new TextEncoder().encode(`data: ${chunk}\n\n`));
            index++;
            setTimeout(sendNext, 50 + Math.random() * 100); // Simulate typing
          } else {
            controller.enqueue(new TextEncoder().encode(`data: [DONE]\n\n`));
            controller.close();
          }
        };
        
        sendNext();
      }
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });
  } catch (error) {
    console.error('Chat API Error:', error);
    return new Response(
      JSON.stringify({ error: 'Failed to process chat request' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};

function generateLegalResponse(userMessage: string): string {
  const lowerMessage = userMessage.toLowerCase();
  
  // Legal domain responses
  if (lowerMessage.includes('contract')) {
    return "I can help you with contract matters in Pakistani law. Contracts in Pakistan are governed by the Contract Act 1872. Key elements include offer, acceptance, consideration, and lawful object. What specific aspect of contract law do you need assistance with?";
  }
  
  if (lowerMessage.includes('property') || lowerMessage.includes('real estate')) {
    return "Property law in Pakistan involves various regulations including the Transfer of Property Act 1882 and provincial laws. Whether you're dealing with buying, selling, or property disputes, I can guide you through the legal requirements and procedures.";
  }
  
  if (lowerMessage.includes('business') || lowerMessage.includes('company')) {
    return "Business law in Pakistan is governed by the Companies Act 2017 and various other regulations. I can assist with company formation, compliance requirements, corporate governance, and business regulations. What specific business legal matter can I help you with?";
  }
  
  if (lowerMessage.includes('family') || lowerMessage.includes('divorce') || lowerMessage.includes('marriage')) {
    return "Family law in Pakistan includes marriage, divorce, custody, and inheritance matters. The law varies based on religion and includes Muslim Family Laws Ordinance 1961 and other personal status laws. I can provide guidance on family legal matters.";
  }
  
  // Default response
  return "As your legal AI assistant specializing in Pakistani law, I'm here to help with various legal matters including contracts, property law, business regulations, family law, and court procedures. Please describe your specific legal question, and I'll provide relevant guidance based on Pakistani legal framework.";
}