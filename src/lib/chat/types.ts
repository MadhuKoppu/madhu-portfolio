export type ChatSnippet = {
  id: string;
  title: string;
  text: string;
  /** Extra search terms that are never shown to the visitor. */
  keywords?: string;
  source: string;
  kind: "profile" | "experience" | "skill" | "education" | "faq" | "repo" | "note";
};

export type ChatAnswer = {
  answer: string;
  sources: string[];
  answered: boolean;
  bookingUrl?: string;
  provider: "local" | "gemini" | "groq";
};
