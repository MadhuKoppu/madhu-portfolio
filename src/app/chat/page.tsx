import type { Metadata } from "next";
import { ChatPanel } from "@/components/chat-panel";

export const metadata: Metadata = {
  title: "Chat with MedhAI",
  description: "Ask grounded questions about Madhu Koppu’s experience and work.",
};

type ChatPageProps = {
  searchParams: Promise<{ question?: string }>;
};

export default async function ChatPage({ searchParams }: ChatPageProps) {
  const { question } = await searchParams;
  return (
    <div className="page-shell">
      <header className="page-heading">
        <p className="eyebrow">Meet MedhAI</p>
        <h1>Questions about my work?</h1>
        <p className="hero-positioning">
          MedhAI retrieves verified profile and public repository facts. It won’t make
          up details.
        </p>
      </header>
      <ChatPanel initialQuestion={question?.slice(0, 500)} />
    </div>
  );
}
