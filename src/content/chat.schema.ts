import { z } from "zod";

export const chatRequestSchema = z.object({
  question: z.string().trim().min(1).max(500),
});

export const insightRecordSchema = z.object({
  question: z.string().max(500),
  sources: z.array(z.string()).max(8),
  answered: z.boolean(),
  createdAt: z.string().datetime(),
});

export type InsightRecord = z.infer<typeof insightRecordSchema>;
