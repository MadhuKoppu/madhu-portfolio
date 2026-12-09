"use server";

import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { noteFrontmatterSchema } from "@/content/note.schema";
import { profileSchema } from "@/content/profile.schema";
import { authOptions } from "@/lib/auth";
import { commitRepositoryFile } from "@/lib/github-content";
import { profile } from "@/lib/profile";
import { env } from "@/lib/env";

export type AdminActionState = {
  status: "idle" | "success" | "error";
  message: string;
  commitUrl?: string;
};

async function assertAdmin() {
  const session = await getServerSession(authOptions);
  if (
    !session?.user?.githubLogin ||
    session.user.githubLogin.toLowerCase() !== env.ADMIN_GITHUB_LOGIN.toLowerCase()
  ) {
    throw new Error("Admin authorization is required.");
  }
}

export async function saveProfileAction(
  _previous: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  await assertAdmin();
  const serializedProfile = formData.get("profile");
  if (typeof serializedProfile !== "string") {
    return { status: "error", message: "Profile content was not submitted." };
  }

  let candidate: unknown;
  try {
    candidate = JSON.parse(serializedProfile);
  } catch (error) {
    if (error instanceof SyntaxError) {
      return { status: "error", message: "Profile content must be valid JSON." };
    }
    throw error;
  }
  const validated = profileSchema.safeParse(candidate);
  if (!validated.success) {
    return {
      status: "error",
      message: validated.error.issues[0]?.message ?? "Profile validation failed.",
    };
  }

  try {
    const result = await commitRepositoryFile(
      "content/profile.json",
      `${JSON.stringify(validated.data, null, 2)}\n`,
      "content: update profile via admin",
    );
    revalidatePath("/", "layout");
    revalidatePath("/projects");
    revalidatePath("/work");
    revalidatePath("/recruiter");
    revalidatePath("/notes");
    return {
      status: "success",
      message: "Profile committed. Vercel will rebuild this site.",
      commitUrl: result.htmlUrl,
    };
  } catch (error) {
    const reason = error instanceof Error ? error.message : "Unknown GitHub API error.";
    console.error(JSON.stringify({ event: "admin_profile_save_failed", reason }));
    return {
      status: "error",
      message: "Could not commit the profile. Check token permissions and try again.",
    };
  }
}

const noteEditorSchema = noteFrontmatterSchema.extend({
  slug: profileSchema.shape.name,
  body: profileSchema.shape.summary,
});

export async function saveNoteAction(
  _previous: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  await assertAdmin();
  const slug = String(formData.get("slug") ?? "").trim();
  if (!/^[\w-]{1,80}$/.test(slug)) {
    return {
      status: "error",
      message: "Use a simple slug with letters, numbers, and hyphens.",
    };
  }
  const tags = String(formData.get("tags") ?? "")
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
  const validated = noteEditorSchema.safeParse({
    slug,
    title: String(formData.get("title") ?? ""),
    date: String(formData.get("date") ?? ""),
    summary: String(formData.get("summary") ?? ""),
    tags,
    repo: String(formData.get("repo") ?? ""),
    linkedinUrl: String(formData.get("linkedinUrl") ?? ""),
    draft: formData.get("draft") === "on",
    body: String(formData.get("body") ?? ""),
  });
  if (!validated.success) {
    return {
      status: "error",
      message: validated.error.issues[0]?.message ?? "Note validation failed.",
    };
  }

  const frontmatter = [
    "---",
    `title: ${JSON.stringify(validated.data.title)}`,
    `date: ${JSON.stringify(validated.data.date)}`,
    `summary: ${JSON.stringify(validated.data.summary)}`,
    `tags: ${JSON.stringify(validated.data.tags)}`,
    `repo: ${JSON.stringify(validated.data.repo)}`,
    `linkedinUrl: ${JSON.stringify(validated.data.linkedinUrl)}`,
    `draft: ${validated.data.draft}`,
    "---",
    "",
    validated.data.body,
    "",
  ].join("\n");

  try {
    const result = await commitRepositoryFile(
      `content/notes/${slug}.mdx`,
      frontmatter,
      `content: update note ${slug} via admin`,
    );
    revalidatePath("/notes");
    revalidatePath(`/notes/${slug}`);
    revalidatePath("/rss.xml");
    return {
      status: "success",
      message: "Note committed. Vercel will rebuild this site.",
      commitUrl: result.htmlUrl,
    };
  } catch (error) {
    const reason = error instanceof Error ? error.message : "Unknown GitHub API error.";
    console.error(JSON.stringify({ event: "admin_note_save_failed", slug, reason }));
    return {
      status: "error",
      message: "Could not commit this note. Check token permissions and try again.",
    };
  }
}

export async function addFaqQuestionAction(formData: FormData) {
  await assertAdmin();
  const question = String(formData.get("question") ?? "")
    .trim()
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[redacted email]")
    .replace(/\+?\d[\d\s().-]{7,}\d/g, "[redacted number]");
  if (question.length < 5 || question.length > 200) {
    throw new Error("FAQ questions must be between 5 and 200 characters.");
  }
  const duplicate = profile.chatbot.faq.some(
    (item) => item.question.toLowerCase() === question.toLowerCase(),
  );
  if (duplicate) return;

  const validated = profileSchema.parse({
    ...profile,
    chatbot: {
      ...profile.chatbot,
      faq: [...profile.chatbot.faq, { question, answer: "TODO" }],
    },
  });
  try {
    await commitRepositoryFile(
      "content/profile.json",
      `${JSON.stringify(validated, null, 2)}\n`,
      "content: add FAQ question via admin",
    );
    revalidatePath("/");
    revalidatePath("/chat");
    revalidatePath("/admin");
  } catch (error) {
    const reason = error instanceof Error ? error.message : "Unknown GitHub API error.";
    console.error(JSON.stringify({ event: "admin_faq_add_failed", reason }));
    throw new Error("Could not add this question to the profile FAQ.");
  }
}
