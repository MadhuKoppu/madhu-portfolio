import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { recordProjectView } from "@/lib/chat/insights";
import { getRepositories } from "@/lib/github";

const requestSchema = z.object({
  project: z.string().regex(/^[\w.-]{1,100}$/),
});

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
    }
    throw error;
  }
  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid project name." }, { status: 400 });
  }
  const repositories = await getRepositories();
  const isPublicRepository = repositories.some(
    (repository) => repository.name.toLowerCase() === parsed.data.project.toLowerCase(),
  );
  if (!isPublicRepository) {
    return NextResponse.json(
      { error: "Project is not a visible public repository." },
      { status: 404 },
    );
  }
  try {
    await recordProjectView(parsed.data.project);
  } catch (error) {
    const reason = error instanceof Error ? error.message : "Unknown Redis error.";
    console.error(JSON.stringify({ event: "project_view_log_failed", reason }));
    return NextResponse.json(
      { error: "Could not record project view." },
      { status: 503 },
    );
  }
  return new Response(null, { status: 204 });
}
