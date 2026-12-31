import { z } from "zod";

const optionalUrl = z.union([z.literal(""), z.literal("TODO"), z.string().url()]);
const optionalResource = z.union([
  z.literal(""),
  z.literal("TODO"),
  z.string().url(),
  z.string().startsWith("/"),
]);

export const profileSchema = z.object({
  name: z.string().min(1),
  headline: z.string().min(1),
  positioningLine: z.string().min(1),
  rotatingRoles: z.array(z.string().min(1)),
  summary: z.string().min(1),
  location: z.string(),
  highlights: z.array(
    z.object({
      value: z.number().nonnegative(),
      prefix: z.string().optional(),
      suffix: z.string().optional(),
      label: z.string().min(1),
      source: z.string().optional(),
    }),
  ),
  experience: z.array(
    z.object({
      company: z.string().min(1),
      client: z.string().optional(),
      role: z.string().min(1),
      startDate: z.string().min(1),
      endDate: z.string().min(1),
      location: z.string(),
      domain: z.string().optional(),
      stack: z.array(z.string()),
      highlights: z.array(z.string()),
    }),
  ),
  skills: z.array(
    z.object({
      category: z.string().min(1),
      items: z.array(z.string()),
    }),
  ),
  education: z.array(
    z.object({
      institution: z.string().min(1),
      degree: z.string().min(1),
      specialization: z.string().optional(),
      startDate: z.string().min(1),
      endDate: z.string().min(1),
      location: z.string(),
    }),
  ),
  certifications: z.array(z.string()),
  links: z.object({
    email: z.string().email(),
    github: z.string().url(),
    linkedin: optionalUrl,
    booking: optionalUrl,
  }),
  recruiter: z.object({
    targetRoles: z.array(z.string()),
    yearsExperience: z.number().int().nonnegative(),
    availability: z.string(),
    workAuthorization: z.string(),
    resumeUrl: optionalResource,
  }),
  now: z.string(),
  caseStudies: z.array(
    z.object({
      slug: z.string().regex(/^[\w-]+$/),
      repo: z.string().min(1),
      tagline: z.string(),
      coverImage: z.string(),
      problem: z.string(),
      results: z.string(),
    }),
  ),
  featuredRepos: z.array(z.string()),
  hiddenRepos: z.array(z.string()),
  contributions: z.array(
    z.object({
      project: z.string().min(1),
      repo: z.string().regex(/^[\w.-]+\/[\w.-]+$/),
      pullRequest: z.number().int().positive(),
      summary: z.string().min(1),
    }),
  ),
  chatbot: z.object({
    name: z.string().min(1),
    greeting: z.string().min(1),
    starterQuestions: z.array(z.string().min(1).max(500)),
    facts: z.array(z.string()),
    faq: z.array(
      z.object({
        question: z.string().min(1),
        answer: z.string().min(1),
      }),
    ),
  }),
});

export type Profile = z.infer<typeof profileSchema>;
