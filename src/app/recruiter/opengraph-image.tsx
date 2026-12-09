import {
  createOpenGraphImage,
  openGraphImageContentType,
  openGraphImageSize,
} from "@/lib/og";

export const alt = "Recruiter mode — Madhu Koppu";
export const size = openGraphImageSize;
export const contentType = openGraphImageContentType;

export default function OpenGraphImage() {
  return createOpenGraphImage("Recruiter mode", "A concise professional snapshot");
}
