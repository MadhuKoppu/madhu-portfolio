import { getRepository } from "@/lib/github";
import {
  createOpenGraphImage,
  openGraphImageContentType,
  openGraphImageSize,
} from "@/lib/og";
import { profile } from "@/lib/profile";

export const size = openGraphImageSize;
export const contentType = openGraphImageContentType;

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const override = profile.caseStudies.find(
    (item) => item.slug === decodeURIComponent(slug),
  );
  const repoName =
    override?.repo ??
    profile.featuredRepos.find(
      (item) => item.toLowerCase() === decodeURIComponent(slug).toLowerCase(),
    );
  const repository = repoName ? await getRepository(repoName) : null;
  return createOpenGraphImage(
    override?.tagline || repository?.name || "Case study",
    repository?.description ?? "A featured project by Madhu Koppu",
  );
}
