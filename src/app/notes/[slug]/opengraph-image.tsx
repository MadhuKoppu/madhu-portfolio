import { getNote } from "@/lib/notes";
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
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const note = await getNote(decodeURIComponent(slug));
  return createOpenGraphImage(
    note?.title ?? "Learning note",
    note?.summary ?? "Learning in public",
  );
}
