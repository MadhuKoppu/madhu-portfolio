import { Octokit } from "@octokit/rest";
import { env } from "@/lib/env";

function repositoryParts() {
  const [owner, repo] = env.GITHUB_REPOSITORY.split("/");
  if (!owner || !repo || env.GITHUB_REPOSITORY.split("/").length !== 2) {
    throw new Error("GITHUB_REPOSITORY must use owner/repository format.");
  }
  return { owner, repo };
}

function readClient() {
  return new Octokit(env.GITHUB_TOKEN ? { auth: env.GITHUB_TOKEN } : {});
}

function writeClient() {
  if (!env.GITHUB_CONTENT_TOKEN) {
    throw new Error("GITHUB_CONTENT_TOKEN is required to save admin changes.");
  }
  return new Octokit({ auth: env.GITHUB_CONTENT_TOKEN });
}

export async function commitRepositoryFile(
  path: string,
  content: string,
  message: string,
) {
  if (!/^(content\/profile\.json|content\/notes\/[\w-]+\.mdx)$/.test(path)) {
    throw new Error("Admin write path is not allowed.");
  }
  const octokit = writeClient();
  const { owner, repo } = repositoryParts();
  let sha: string | undefined;
  try {
    const current = await octokit.rest.repos.getContent({ owner, repo, path });
    if (!Array.isArray(current.data) && current.data.type === "file") {
      sha = current.data.sha;
    }
  } catch (error) {
    const status =
      typeof error === "object" && error !== null && "status" in error
        ? error.status
        : undefined;
    if (status !== 404) throw error;
  }

  const result = await octokit.rest.repos.createOrUpdateFileContents({
    owner,
    repo,
    path,
    message,
    content: Buffer.from(content, "utf8").toString("base64"),
    ...(sha ? { sha } : {}),
  });
  return {
    sha: result.data.commit.sha ?? "",
    htmlUrl:
      result.data.commit.html_url ?? `https://github.com/${owner}/${repo}/commits`,
  };
}

export async function getLastProfileCommit() {
  const { owner, repo } = repositoryParts();
  const response = await readClient().rest.repos.listCommits({
    owner,
    repo,
    path: "content/profile.json",
    per_page: 1,
  });
  const commit = response.data[0];
  if (!commit) return null;
  return {
    date: commit.commit.committer?.date ?? commit.commit.author?.date ?? "",
    url: commit.html_url,
  };
}

export function getRepositoryHistoryUrl(path: string) {
  const { owner, repo } = repositoryParts();
  return `https://github.com/${owner}/${repo}/commits/main/${path}`;
}

export async function readRepositoryFile(path: string) {
  if (!/^content\/notes\/[\w-]+\.mdx$/.test(path)) {
    throw new Error("Admin read path is not allowed.");
  }
  const { owner, repo } = repositoryParts();
  const result = await readClient().rest.repos.getContent({ owner, repo, path });
  if (Array.isArray(result.data) || result.data.type !== "file") {
    throw new Error("Requested content path is not a file.");
  }
  return Buffer.from(result.data.content, "base64").toString("utf8");
}
