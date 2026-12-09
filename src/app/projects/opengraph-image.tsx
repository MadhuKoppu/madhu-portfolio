import {
  createOpenGraphImage,
  openGraphImageContentType,
  openGraphImageSize,
} from "@/lib/og";

export const alt = "Live GitHub projects by Madhu Koppu";
export const size = openGraphImageSize;
export const contentType = openGraphImageContentType;

export default function OpenGraphImage() {
  return createOpenGraphImage("Projects", "Live public work from GitHub");
}
