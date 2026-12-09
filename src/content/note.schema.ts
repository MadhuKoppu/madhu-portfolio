import { z } from "zod";

export const noteFrontmatterSchema = z.object({
  title: z.string().min(1),
  date: z.string().min(1),
  summary: z.string().min(1),
  tags: z.array(z.string()),
  repo: z.string(),
  linkedinUrl: z.string(),
  draft: z.boolean(),
});

export type NoteFrontmatter = z.infer<typeof noteFrontmatterSchema>;
