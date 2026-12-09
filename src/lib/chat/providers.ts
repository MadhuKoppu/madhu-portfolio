import type { ChatSnippet } from "@/lib/chat/types";
import { env } from "@/lib/env";
import { groundedSystemPrompt } from "@/lib/chat/retrieval";

const REQUEST_TIMEOUT_MS = 8_000;

type ProviderName = "gemini" | "groq";

function selectedProvider(): ProviderName | null {
  if (env.GEMINI_API_KEY) return "gemini";
  if (env.GROQ_API_KEY) return "groq";
  return null;
}

async function requestGemini(question: string, context: ChatSnippet[]) {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent?key=${encodeURIComponent(env.GEMINI_API_KEY ?? "")}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: groundedSystemPrompt(context) }],
        },
        contents: [{ role: "user", parts: [{ text: question }] }],
        generationConfig: { temperature: 0.2, maxOutputTokens: 500 },
      }),
    },
  );
  if (!response.ok) {
    throw new Error(`Gemini request failed (${response.status}).`);
  }
  const payload = (await response.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const answer = payload.candidates?.[0]?.content?.parts
    ?.map((part) => part.text ?? "")
    .join("")
    .trim();
  if (!answer) throw new Error("Gemini returned an empty answer.");
  return answer;
}

async function requestGroq(question: string, context: ChatSnippet[]) {
  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.GROQ_API_KEY}`,
      "Content-Type": "application/json",
    },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    body: JSON.stringify({
      model: "llama-3.1-8b-instant",
      messages: [
        { role: "system", content: groundedSystemPrompt(context) },
        { role: "user", content: question },
      ],
      temperature: 0.2,
      max_tokens: 500,
    }),
  });
  if (!response.ok) {
    throw new Error(`Groq request failed (${response.status}).`);
  }
  const payload = (await response.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const answer = payload.choices?.[0]?.message?.content?.trim();
  if (!answer) throw new Error("Groq returned an empty answer.");
  return answer;
}

export async function requestProviderAnswer(
  question: string,
  context: ChatSnippet[],
): Promise<{ answer: string; provider: ProviderName } | null> {
  const provider = selectedProvider();
  if (!provider) return null;
  try {
    const answer =
      provider === "gemini"
        ? await requestGemini(question, context)
        : await requestGroq(question, context);
    return { answer, provider };
  } catch (error) {
    const reason = error instanceof Error ? error.message : "Unknown provider error.";
    console.warn(
      JSON.stringify({
        event: "chat_provider_fallback",
        provider,
        reason,
      }),
    );
    return null;
  }
}
