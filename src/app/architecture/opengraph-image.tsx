import {
  createOpenGraphImage,
  openGraphImageContentType,
  openGraphImageSize,
} from "@/lib/og";

export const alt = "Architecture of Madhu Koppu’s portfolio";
export const size = openGraphImageSize;
export const contentType = openGraphImageContentType;

export default function OpenGraphImage() {
  return createOpenGraphImage("Architecture", "Decisions · diagrams · request flows");
}
