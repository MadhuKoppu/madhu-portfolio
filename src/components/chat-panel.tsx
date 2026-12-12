"use client";

import ReactMarkdown from "react-markdown";
import { useReducedMotion } from "framer-motion";
import rehypeSanitize from "rehype-sanitize";
import remarkGfm from "remark-gfm";
import { FormEvent, useEffect, useRef, useState } from "react";
import { chatRequestSchema } from "@/content/chat.schema";
import { TrackedLink } from "@/components/tracked-link";
import { trackEvent } from "@/components/analytics";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { profile } from "@/lib/profile";

type Message = {
  role: "user" | "assistant";
  content: string;
  sources?: string[];
  bookingUrl?: string;
};

const starters = (
  profile.chatbot.starterQuestions.length
    ? profile.chatbot.starterQuestions
    : profile.chatbot.faq.map((item) => item.question)
).slice(0, 4);

export function ChatPanel({
  initialQuestion,
  compact = false,
}: {
  initialQuestion?: string;
  compact?: boolean;
}) {
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: profile.chatbot.greeting,
    },
  ]);
  const transcript = useRef<HTMLDivElement>(null);
  const autoAsked = useRef(false);
  const reduceMotion = useReducedMotion();

  async function sendQuestion(question: string) {
    const validated = chatRequestSchema.safeParse({ question });
    if (!validated.success) {
      setError("Enter a question using 1–500 characters.");
      return;
    }

    setPending(true);
    setError("");
    setInput("");
    setMessages((current) => [
      ...current,
      { role: "user", content: validated.data.question },
      { role: "assistant", content: "" },
    ]);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: validated.data.question }),
      });
      if (!response.ok) {
        const body = (await response.json()) as { error?: string };
        throw new Error(body.error ?? "MedhAI couldn’t answer just now.");
      }
      if (!response.body) throw new Error("The chat stream was unavailable.");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let complete = false;
      while (!complete) {
        const result = await reader.read();
        if (result.done) break;
        buffer += decoder.decode(result.value, { stream: true });
        const events = buffer.split("\n\n");
        buffer = events.pop() ?? "";
        for (const event of events) {
          const line = event.split("\n").find((value) => value.startsWith("data: "));
          if (!line) continue;
          const data = JSON.parse(line.slice(6)) as {
            token?: string;
            done?: boolean;
            sources?: string[];
            bookingUrl?: string;
          };
          if (data.token) {
            setMessages((current) => {
              const next = [...current];
              const last = next[next.length - 1];
              if (last?.role === "assistant") {
                next[next.length - 1] = {
                  ...last,
                  content: last.content + data.token,
                };
              }
              return next;
            });
          }
          if (data.done) {
            setMessages((current) => {
              const next = [...current];
              const last = next[next.length - 1];
              if (last?.role === "assistant") {
                next[next.length - 1] = {
                  ...last,
                  sources: data.sources ?? [],
                  bookingUrl: data.bookingUrl,
                };
              }
              return next;
            });
            complete = true;
          }
        }
      }
    } catch (caught) {
      const message =
        caught instanceof Error ? caught.message : "MedhAI couldn’t answer just now.";
      console.error("MedhAI request failed:", caught);
      setError(message);
      setMessages((current) => {
        const next = [...current];
        if (
          next[next.length - 1]?.role === "assistant" &&
          !next[next.length - 1].content
        ) {
          next.pop();
        }
        return next;
      });
    } finally {
      setPending(false);
    }
  }

  useEffect(() => {
    if (!initialQuestion || autoAsked.current) return;
    autoAsked.current = true;
    void sendQuestion(initialQuestion);
  }, [initialQuestion]);

  useEffect(() => {
    transcript.current?.scrollTo({
      top: transcript.current.scrollHeight,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }, [messages, reduceMotion]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    trackEvent("chat_question", { surface: compact ? "widget" : "chat page" });
    void sendQuestion(input);
  }

  return (
    <section
      aria-label="MedhAI chat"
      className={`chat-layout glass-card ${compact ? "chat-compact" : ""}`}
    >
      <div aria-live="polite" className="chat-transcript" ref={transcript} role="log">
        {messages.map((message, index) => (
          <div
            className={`chat-message ${message.role === "user" ? "chat-message-user" : ""}`}
            key={`${message.role}-${index}`}
          >
            {message.role === "assistant" ? (
              message.content ? (
                <div className="chat-markdown">
                  <ReactMarkdown
                    rehypePlugins={[rehypeSanitize]}
                    remarkPlugins={[remarkGfm]}
                  >
                    {message.content}
                  </ReactMarkdown>
                </div>
              ) : (
                <span className="typing-indicator">MedhAI is thinking…</span>
              )
            ) : (
              message.content
            )}
            {message.sources && message.sources.length > 0 && (
              <div aria-label="Answer sources" className="chat-sources">
                {message.sources.map((source) => (
                  <Badge key={source}>from: {source}</Badge>
                ))}
              </div>
            )}
            {message.bookingUrl && (
              <p>
                <TrackedLink
                  className="button button-outline button-small"
                  eventName="booking_clicked"
                  href={message.bookingUrl}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  Book a 15-min chat
                </TrackedLink>
              </p>
            )}
          </div>
        ))}
      </div>
      {messages.length <= 1 && (
        <div aria-label="Suggested questions" className="starter-questions">
          {starters.map((question) => (
            <button
              className="badge starter-button"
              disabled={pending}
              key={question}
              onClick={() => {
                trackEvent("chat_question", {
                  surface: compact ? "widget starter" : "chat page starter",
                });
                void sendQuestion(question);
              }}
              type="button"
            >
              {question}
            </button>
          ))}
        </div>
      )}
      <form className="chat-input-row" onSubmit={handleSubmit}>
        <label
          className="sr-only"
          htmlFor={compact ? "widget-chat-input" : "chat-input"}
        >
          Ask MedhAI a question (maximum 500 characters)
        </label>
        <input
          autoComplete="off"
          className="field"
          id={compact ? "widget-chat-input" : "chat-input"}
          maxLength={500}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Ask about Madhu’s work…"
          value={input}
        />
        <Button disabled={pending || !input.trim()} type="submit">
          {pending ? "Thinking…" : "Send"}
        </Button>
      </form>
      <p aria-live="polite" className="form-status" role={error ? "alert" : "status"}>
        {error || "Answers are grounded in profile facts and public repository data."}
      </p>
    </section>
  );
}
