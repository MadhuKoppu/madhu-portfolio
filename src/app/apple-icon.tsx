import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "#07060f",
        background: "linear-gradient(135deg, #a78bfa, #22d3ee)",
        fontSize: 84,
        fontWeight: 800,
        letterSpacing: -4,
      }}
    >
      MK
    </div>,
    size,
  );
}
