import { z } from "zod";

const optionalUrl = z.preprocess(
  (value) => (value === "" ? undefined : value),
  z.string().url().optional(),
);

const environmentSchema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    NEXT_PUBLIC_SITE_URL: optionalUrl,
    NEXT_PUBLIC_GITHUB_USERNAME: z.string().default("MadhuKoppu"),
    // Public Formspree form for the contact page; the endpoint is not a secret.
    NEXT_PUBLIC_FORMSPREE_ENDPOINT: z.preprocess(
      (value) => (value === "" ? undefined : value),
      z.string().url().default("https://formspree.io/f/xeozeobd"),
    ),
    NEXT_PUBLIC_ANALYTICS_ENABLED: z.enum(["true", "false"]).default("false"),
    GITHUB_TOKEN: z.string().optional(),
    GITHUB_CONTENT_TOKEN: z.string().optional(),
    GITHUB_REPOSITORY: z.string().default("MadhuKoppu/madhu-portfolio"),
    NEXTAUTH_URL: optionalUrl,
    NEXTAUTH_SECRET: z.string().optional(),
    GITHUB_ID: z.string().optional(),
    GITHUB_SECRET: z.string().optional(),
    // Tolerate whitespace or quotes pasted into the hosting dashboard.
    ADMIN_GITHUB_LOGIN: z
      .string()
      .default("MadhuKoppu")
      .transform(
        (value) => value.trim().replace(/^["'@]+|["']+$/g, "") || "MadhuKoppu",
      ),
    GEMINI_API_KEY: z.string().optional(),
    GROQ_API_KEY: z.string().optional(),
    UPSTASH_REDIS_REST_URL: optionalUrl,
    UPSTASH_REDIS_REST_TOKEN: z.string().optional(),
  })
  .superRefine((values, context) => {
    const hasUpstashUrl = Boolean(values.UPSTASH_REDIS_REST_URL);
    const hasUpstashToken = Boolean(values.UPSTASH_REDIS_REST_TOKEN);
    if (hasUpstashUrl !== hasUpstashToken) {
      context.addIssue({
        code: "custom",
        message: "Configure both Upstash REST URL and token, or leave both empty.",
        path: ["UPSTASH_REDIS_REST_URL"],
      });
    }

    const hasGitHubId = Boolean(values.GITHUB_ID);
    const hasGitHubSecret = Boolean(values.GITHUB_SECRET);
    if (hasGitHubId !== hasGitHubSecret) {
      context.addIssue({
        code: "custom",
        message: "Configure both GitHub OAuth credentials, or leave both empty.",
        path: ["GITHUB_ID"],
      });
    }
    if ((hasGitHubId || hasGitHubSecret) && !values.NEXTAUTH_SECRET) {
      context.addIssue({
        code: "custom",
        message: "NEXTAUTH_SECRET is required when GitHub OAuth is configured.",
        path: ["NEXTAUTH_SECRET"],
      });
    }
  });

/**
 * Upstash can be connected directly (UPSTASH_REDIS_REST_*) or through the Vercel
 * Marketplace, which injects KV_REST_API_* instead. Accept either.
 */
function withRedisFallbacks(source: NodeJS.ProcessEnv) {
  const url = source.UPSTASH_REDIS_REST_URL || source.KV_REST_API_URL;
  const token = source.UPSTASH_REDIS_REST_TOKEN || source.KV_REST_API_TOKEN;
  return {
    ...source,
    UPSTASH_REDIS_REST_URL: url?.trim(),
    UPSTASH_REDIS_REST_TOKEN: token?.trim(),
  };
}

export const env = environmentSchema.parse(withRedisFallbacks(process.env));

/** Canonical public origin, without a trailing slash. */
export const siteUrl = (env.NEXT_PUBLIC_SITE_URL ?? "https://madhukoppu.dev").replace(
  /\/+$/,
  "",
);
