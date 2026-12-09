export type ChatSnippet = {
  id: string;
  title: string;
  text: string;
  source: string;
  kind: "profile" | "experience" | "skill" | "education" | "faq" | "repo";
};

export type ChatAnswer = {
  answer: string;
  sources: string[];
  answered: boolean;
  bookingUrl?: string;
  provider: "local" | "gemini" | "groq";
};
