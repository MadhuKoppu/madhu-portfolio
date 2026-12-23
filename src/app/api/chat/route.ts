import { NextRequest, NextResponse } from "next/server";
import { chatRequestSchema } from "@/content/chat.schema";
import {
  composeLocalAnswer,
  isContactQuestion,
  isGreeting,
  isOffTopic,
  isPromptInjection,
  retrieveSnippets,
} from "@/lib/chat/retrieval";
import { requestProviderAnswer } from "@/lib/chat/providers";
import { allowChatRequest } from "@/lib/chat/rate-limit";
import { recordQuestion } from "@/lib/chat/insights";
import { profile } from "@/lib/profile";

export const runtime = "nodejs";

function clientKey(request: NextRequest) {
  const forwarded = request.headers.get("x-forwarded-for");
  return (
    request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() ??
    forwarded?.split(",")[0]?.trim() ??
    "unknown"
  );
}

function streamAnswer(answer: string, sources: string[], bookingUrl?: string) {
  const encoder = new TextEncoder();
  const words = answer.split(/(\s+)/).filter(Boolean);
  let index = 0;
  return new ReadableStream<Uint8Array>({
    async pull(controller) {
      if (index < words.length) {
        const token = words[index++];
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ token })}\n\n`));
        await new Promise((resolve) => setTimeout(resolve, 24));
        return;
      }
      controller.enqueue(
        encoder.encode(
          `data: ${JSON.stringify({ done: true, sources, bookingUrl })}\n\n`,
        ),
      );
      controller.close();
    },
  });
}

export async function POST(request: NextRequest) {
  if (!allowChatRequest(clientKey(request))) {
    return NextResponse.json(
      { error: "You’ve reached the chat limit. Please try again in a minute." },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { error: "Request body must be valid JSON." },
        { status: 400 },
      );
    }
    throw error;
  }
  const parsed = chatRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Enter a question of 1–500 characters." },
      { status: 400 },
    );
  }

  const question = parsed.data.question;
  const snippets = await retrieveSnippets(question);
  const bookingUrl =
    profile.links.booking &&
    profile.links.booking !== "TODO" &&
    profile.links.booking !== ""
      ? profile.links.booking
      : undefined;
  const local = composeLocalAnswer(question, snippets, bookingUrl);
  let answer = local.answer;
  let provider: "local" | "gemini" | "groq" = "local";

  if (
    !isPromptInjection(question) &&
    !isOffTopic(question) &&
    !isGreeting(question) &&
    !isContactQuestion(question) &&
    local.answered &&
    snippets.length > 0
  ) {
    const providerAnswer = await requestProviderAnswer(question, snippets);
    if (providerAnswer) {
      answer = providerAnswer.answer;
      provider = providerAnswer.provider;
    }
  }

  const logRecord = {
    question,
    sources: local.sources,
    answered: local.answered,
    createdAt: new Date().toISOString(),
  };
  try {
    await recordQuestion(logRecord);
  } catch (error) {
    const reason = error instanceof Error ? error.message : "Unknown Redis error.";
    console.error(JSON.stringify({ event: "chat_insight_log_failed", reason }));
  }

  console.info(
    JSON.stringify({
      event: "chat_answer",
      provider,
      answered: local.answered,
      sourceCount: local.sources.length,
    }),
  );

  return new Response(streamAnswer(answer, local.sources, local.bookingUrl), {
    headers: {
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "Content-Type": "text/event-stream; charset=utf-8",
      "X-Accel-Buffering": "no",
    },
  });
}
