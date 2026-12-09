import { getRepository } from "@/lib/github";
import {
  createOpenGraphImage,
  openGraphImageContentType,
  openGraphImageSize,
} from "@/lib/og";

export const size = openGraphImageSize;
export const contentType = openGraphImageContentType;

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ repo: string }>;
}) {
  const { repo } = await params;
  const repository = await getRepository(decodeURIComponent(repo));
  return createOpenGraphImage(
    repository?.name ?? "GitHub project",
    repository?.description ?? "Public project by Madhu Koppu",
  );
}
