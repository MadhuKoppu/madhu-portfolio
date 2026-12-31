import { z } from "zod";
import { env } from "@/lib/env";
import { profile } from "@/lib/profile";

const GITHUB_API = "https://api.github.com";
const CACHE_SECONDS = 60 * 60;

const repositorySchema = z.object({
  name: z.string(),
  full_name: z.string(),
  description: z.string().nullable(),
  html_url: z.string().url(),
  homepage: z.string().nullable(),
  private: z.boolean(),
  fork: z.boolean(),
  archived: z.boolean(),
  size: z.number(),
  language: z.string().nullable(),
  topics: z.array(z.string()).default([]),
  stargazers_count: z.number(),
  open_issues_count: z.number(),
  created_at: z.string().datetime(),
  updated_at: z.string().datetime(),
  pushed_at: z.string().datetime().nullable(),
  default_branch: z.string(),
});

export type GitHubRepository = z.infer<typeof repositorySchema>;

const commitSchema = z.object({
  html_url: z.string().url(),
  commit: z.object({
    message: z.string(),
    author: z.object({
      date: z.string().datetime().nullable(),
    }),
  }),
});

/** The `username/username` repository only holds the GitHub profile README. */
function isProfileReadmeRepository(name: string) {
  return name.toLowerCase() === env.NEXT_PUBLIC_GITHUB_USERNAME.toLowerCase();
}

function apiHeaders(accept = "application/vnd.github+json") {
  return {
    Accept: accept,
    "X-GitHub-Api-Version": "2022-11-28",
    ...(env.GITHUB_TOKEN ? { Authorization: `Bearer ${env.GITHUB_TOKEN}` } : {}),
  };
}

/**
 * Parse a GitHub JSON body defensively. Statistics endpoints can answer 200/204
 * with an empty body while GitHub is still computing; treat that as "no data".
 */
async function readJson(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text.trim()) return null;
  return JSON.parse(text);
}

/** Optional per-repository extras must never fail a page build. */
function logSoftFailure(what: string, repository: GitHubRepository, error: unknown) {
  console.warn(
    JSON.stringify({
      event: "github_optional_data_unavailable",
      what,
      repository: repository.full_name,
      reason: error instanceof Error ? error.message : String(error),
    }),
  );
}

async function githubFetch(url: string, accept?: string): Promise<Response> {
  const request = () =>
    fetch(url, {
      headers: apiHeaders(accept),
      next: { revalidate: CACHE_SECONDS },
    });
  // One dropped connection should not fail a whole build.
  return request().catch(request).catch(request);
}

export async function getRepositories(): Promise<GitHubRepository[]> {
  const response = await githubFetch(
    `${GITHUB_API}/users/${env.NEXT_PUBLIC_GITHUB_USERNAME}/repos?per_page=100&sort=updated`,
  );
  if (!response.ok) {
    throw new Error(`GitHub repositories request failed (${response.status}).`);
  }

  const repositories = z.array(repositorySchema).parse(await response.json());
  const hidden = new Set(profile.hiddenRepos.map((name) => name.toLowerCase()));
  const featuredOrder = new Map(
    profile.featuredRepos.map((name, index) => [name.toLowerCase(), index]),
  );

  return repositories
    .filter(
      (repository) =>
        !repository.private &&
        !repository.fork &&
        repository.size > 0 &&
        !isProfileReadmeRepository(repository.name) &&
        !hidden.has(repository.name.toLowerCase()),
    )
    .sort((left, right) => {
      const leftOrder = featuredOrder.get(left.name.toLowerCase());
      const rightOrder = featuredOrder.get(right.name.toLowerCase());
      if (leftOrder !== undefined || rightOrder !== undefined) {
        if (leftOrder === undefined) return 1;
        if (rightOrder === undefined) return -1;
        return leftOrder - rightOrder;
      }

      return (
        new Date(right.pushed_at ?? right.created_at).getTime() -
        new Date(left.pushed_at ?? left.created_at).getTime()
      );
    });
}

const pullRequestSearchSchema = z.object({
  items: z.array(
    z.object({
      number: z.number(),
      title: z.string(),
      state: z.enum(["open", "closed"]),
      html_url: z.string().url(),
      repository_url: z.string().url(),
      created_at: z.string().datetime(),
      pull_request: z.object({ merged_at: z.string().datetime().nullable() }),
    }),
  ),
});

export type Contribution = {
  project: string;
  summary: string;
  url: string;
  /** Null when GitHub could not be reached, so no status is claimed. */
  status: "merged" | "open" | null;
};

/**
 * Pull requests to other people's repositories, merged first and then newest.
 * Status is live. The profile supplies the wording; a pull request it does not
 * list yet is shown with its own title, and closed unmerged ones are left out.
 */
export async function getContributions(): Promise<Contribution[]> {
  const username = env.NEXT_PUBLIC_GITHUB_USERNAME;
  try {
    const query = new URLSearchParams({
      q: `author:${username} type:pr -user:${username}`,
      sort: "created",
      order: "desc",
      per_page: "100",
    });
    const response = await githubFetch(`${GITHUB_API}/search/issues?${query}`);
    if (!response.ok) {
      throw new Error(`GitHub pull request search failed (${response.status}).`);
    }
    const { items } = pullRequestSearchSchema.parse(await readJson(response));
    return items
      .filter((item) => item.state === "open" || item.pull_request.merged_at)
      .map((item) => {
        const repo = item.repository_url.split("/").slice(-2).join("/");
        const curated = profile.contributions.find(
          (entry) =>
            entry.pullRequest === item.number &&
            entry.repo.toLowerCase() === repo.toLowerCase(),
        );
        return {
          project: curated?.project ?? repo,
          summary: curated?.summary ?? item.title,
          url: item.html_url,
          status: item.pull_request.merged_at ? ("merged" as const) : ("open" as const),
          createdAt: item.created_at,
        };
      })
      .sort(
        (left, right) =>
          Number(right.status === "merged") - Number(left.status === "merged") ||
          right.createdAt.localeCompare(left.createdAt),
      )
      .map(({ project, summary, url, status }) => ({ project, summary, url, status }));
  } catch (error) {
    console.warn(
      JSON.stringify({
        event: "github_contributions_unavailable",
        reason: error instanceof Error ? error.message : String(error),
      }),
    );
    return profile.contributions.map((entry) => ({
      project: entry.project,
      summary: entry.summary,
      url: `https://github.com/${entry.repo}/pull/${entry.pullRequest}`,
      status: null,
    }));
  }
}

export async function getRepository(name: string): Promise<GitHubRepository | null> {
  if (!/^[\w.-]+$/.test(name) || isProfileReadmeRepository(name)) return null;

  const response = await githubFetch(
    `${GITHUB_API}/repos/${env.NEXT_PUBLIC_GITHUB_USERNAME}/${encodeURIComponent(name)}`,
  );
  if (response.status === 404) return null;
  if (!response.ok) {
    throw new Error(`GitHub repository request failed (${response.status}).`);
  }

  const repository = repositorySchema.parse(await response.json());
  if (repository.private || repository.fork || repository.size === 0) return null;
  if (
    profile.hiddenRepos.some((hidden) => hidden.toLowerCase() === name.toLowerCase())
  ) {
    return null;
  }
  return repository;
}

export async function getRepositoryFile(
  repository: GitHubRepository,
  path: string,
): Promise<string | null> {
  const normalizedPath = path
    .split("/")
    .filter((segment) => segment && segment !== "." && segment !== "..")
    .join("/");
  const url = `https://raw.githubusercontent.com/${repository.full_name}/${encodeURIComponent(repository.default_branch)}/${normalizedPath
    .split("/")
    .map(encodeURIComponent)
    .join("/")}`;
  const response = await githubFetch(url, "text/plain");
  if (response.status === 404) return null;
  if (!response.ok) {
    throw new Error(`GitHub file request failed for ${path} (${response.status}).`);
  }
  return response.text();
}

export async function getRepositoryLanguages(
  repository: GitHubRepository,
): Promise<Record<string, number>> {
  try {
    const response = await githubFetch(
      `${GITHUB_API}/repos/${repository.full_name}/languages`,
    );
    if (!response.ok) {
      throw new Error(`GitHub languages request failed (${response.status}).`);
    }
    return z.record(z.string(), z.number()).parse((await readJson(response)) ?? {});
  } catch (error) {
    logSoftFailure("languages", repository, error);
    return {};
  }
}

export async function getRepositoryCommits(repository: GitHubRepository) {
  try {
    const response = await githubFetch(
      `${GITHUB_API}/repos/${repository.full_name}/commits?per_page=5`,
    );
    if (response.status === 409) return []; // empty repository
    if (!response.ok) {
      throw new Error(`GitHub commits request failed (${response.status}).`);
    }
    return z.array(commitSchema).parse((await readJson(response)) ?? []);
  } catch (error) {
    logSoftFailure("commits", repository, error);
    return [];
  }
}

export async function getRepositoryActivity(
  repository: GitHubRepository,
): Promise<number[]> {
  try {
    const response = await githubFetch(
      `${GITHUB_API}/repos/${repository.full_name}/stats/commit_activity`,
    );
    if (response.status === 202 || response.status === 204 || response.status === 404) {
      return [];
    }
    if (!response.ok) {
      throw new Error(`GitHub commit activity request failed (${response.status}).`);
    }
    const body = await readJson(response);
    if (!Array.isArray(body)) return [];
    return z
      .array(z.object({ total: z.number() }))
      .parse(body)
      .map((week) => week.total);
  } catch (error) {
    logSoftFailure("commit activity", repository, error);
    return [];
  }
}

export async function getRepositoryAdrs(repository: GitHubRepository) {
  const response = await githubFetch(
    `${GITHUB_API}/repos/${repository.full_name}/contents/docs/adr`,
  );
  if (response.status === 404) return [];
  if (!response.ok) {
    throw new Error(`GitHub ADR directory request failed (${response.status}).`);
  }
  const entries = z
    .array(z.object({ name: z.string(), type: z.string() }))
    .parse(await response.json());
  const files = entries.filter(
    (entry) => entry.type === "file" && /\.md$/i.test(entry.name),
  );
  return Promise.all(
    files.map(async (file) => ({
      name: file.name,
      content: await getRepositoryFile(repository, `docs/adr/${file.name}`),
    })),
  );
}

/** Lower-case heading text without emoji or punctuation, for tolerant matching. */
function normalizeHeading(text: string) {
  return text
    .replace(/[^\p{L}\p{N}\s'-]/gu, "")
    .trim()
    .toLowerCase();
}

function findHeadings(lines: string[]) {
  const headings: { line: number; level: number; text: string }[] = [];
  let fence: string | null = null;
  lines.forEach((line, index) => {
    const marker = /^\s*(```|~~~)/.exec(line)?.[1];
    if (marker) {
      if (!fence) fence = marker;
      else if (fence === marker) fence = null;
      return;
    }
    const match = fence ? null : /^(#{1,6})\s+(.*)$/.exec(line);
    if (match) {
      headings.push({
        line: index,
        level: match[1].length,
        text: normalizeHeading(match[2]),
      });
    }
  });
  return headings;
}

/**
 * Return the body of the first section whose heading matches, trying each
 * candidate in order. Subsections are included; `#` inside code is ignored.
 */
export function extractMarkdownSection(
  markdown: string,
  heading: string | string[],
): string | null {
  const lines = markdown.split(/\r?\n/);
  const headings = findHeadings(lines);
  for (const candidate of [heading].flat()) {
    const target = normalizeHeading(candidate);
    const start = headings.findIndex((item) => item.text === target);
    if (start < 0) continue;
    const end = headings
      .slice(start + 1)
      .find((item) => item.level <= headings[start].level);
    const section = lines
      .slice(headings[start].line + 1, end?.line)
      .join("\n")
      .replace(/\n\s*(-{3,}|\*{3,})\s*$/, "")
      .trim();
    if (section) return section;
  }
  return null;
}

export function summarizeLearning(markdown: string): string | null {
  const section = extractMarkdownSection(markdown, "What I learned");
  if (!section) return null;
  const text = section
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/^\s*(?:[-*>]|\d+\.)\s+/gm, "")
    .replace(/[*`]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (text.length <= 280) return text;
  return `${text.slice(0, 280).replace(/\s+\S*$/, "")}…`;
}
