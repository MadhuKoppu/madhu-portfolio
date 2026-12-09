import {
  createOpenGraphImage,
  openGraphImageContentType,
  openGraphImageSize,
} from "@/lib/og";

export const alt = "About Madhu Koppu";
export const size = openGraphImageSize;
export const contentType = openGraphImageContentType;

export default function OpenGraphImage() {
  return createOpenGraphImage("About", "Experience · skills · education");
}
