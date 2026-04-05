// ✅ Paste your OpenRouter API key from https://openrouter.ai/keys
// Or just let it pick up from .env.local
const HARDCODED_KEY = "YOUR_OPENROUTER_API_KEY_HERE";
const OPENROUTER_API_KEY = (process.env.OPENROUTER_API_KEY && process.env.OPENROUTER_API_KEY !== "") 
  ? process.env.OPENROUTER_API_KEY 
  : HARDCODED_KEY;

// Choose any model from https://openrouter.ai/models
// Free options: "mistralai/mistral-7b-instruct", "google/gemma-3-27b-it:free"
// Premium:      "openai/gpt-4o", "anthropic/claude-3.5-sonnet", "google/gemini-2.0-flash-001"
const MODEL = "openai/gpt-4o-mini";

export async function POST(req: Request) {
  const { messages } = await req.json();

  if (!OPENROUTER_API_KEY || OPENROUTER_API_KEY === "YOUR_OPENROUTER_API_KEY_HERE") {
    return new Response(
      JSON.stringify({ error: "⚠️ OpenRouter API Key missing. Please add it to your .env.local file or route.ts!" }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  // Map messages to OpenAI-compatible format
  const formattedMessages = [
    {
      role: "system",
      content:
        "You are Apple AI, a brilliant, helpful, and friendly AI assistant. Give clear, well-structured answers. Use markdown formatting — **bold**, *italic*, `code`, and bullet points — where it improves readability. Be concise yet thorough, and match the tone of the user.",
    },
    ...messages.map((m: { role: string; content: string }) => ({
      role: m.role === "assistant" ? "assistant" : "user",
      content: m.content,
    })),
  ];

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "http://localhost:3000",
        "X-Title": "Apple AI",
      },
      body: JSON.stringify({
        model: MODEL,
        messages: formattedMessages,
        stream: true,
        temperature: 0.7,
        max_tokens: 2048,
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      return new Response(JSON.stringify({ error: err }), {
        status: response.status,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Stream SSE → plain text chunks
    const stream = new ReadableStream({
      async start(controller) {
        const reader = response.body!.getReader();
        const decoder = new TextDecoder();
        const encoder = new TextEncoder();

        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            const chunk = decoder.decode(value, { stream: true });
            const lines = chunk.split("\n").filter((l) => l.trim());

            for (const line of lines) {
              if (!line.startsWith("data: ")) continue;
              const data = line.slice(6).trim();
              if (data === "[DONE]") {
                controller.close();
                return;
              }
              try {
                const parsed = JSON.parse(data);
                const text = parsed.choices?.[0]?.delta?.content;
                if (text) controller.enqueue(encoder.encode(text));
              } catch {
                // skip malformed chunks
              }
            }
          }
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache",
        "Transfer-Encoding": "chunked",
      },
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
