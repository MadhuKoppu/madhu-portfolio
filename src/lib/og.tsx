import { ImageResponse } from "next/og";
import { profile } from "@/lib/profile";

export const openGraphImageSize = { width: 1200, height: 630 };
export const openGraphImageContentType = "image/png";

export function createOpenGraphImage(
  title: string,
  subtitle = profile.positioningLine,
) {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "72px",
        color: "#f3f6f2",
        background:
          "radial-gradient(circle at 85% 20%, #243c2b 0, transparent 34%), linear-gradient(135deg, #090d11 0%, #111a1d 100%)",
        fontFamily: "Arial",
      }}
    >
      <div
        style={{
          display: "flex",
          width: "100%",
          justifyContent: "space-between",
          color: "#b7f47b",
          fontSize: 24,
          fontWeight: 700,
        }}
      >
        <span>MK.</span>
        <span>SOFTWARE ENGINEERING · APPLIED AI</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <div
          style={{
            color: "#b7f47b",
            fontSize: 24,
            fontWeight: 700,
            letterSpacing: 4,
            textTransform: "uppercase",
          }}
        >
          {profile.name}
        </div>
        <div
          style={{
            maxWidth: "1000px",
            fontSize: 68,
            fontWeight: 800,
            letterSpacing: -3,
            lineHeight: 1.05,
          }}
        >
          {title}
        </div>
        <div style={{ maxWidth: "920px", color: "#a9b8b2", fontSize: 28 }}>
          {subtitle}
        </div>
      </div>
      <div style={{ color: "#b7f47b", fontSize: 22 }}>madhu-koppu · portfolio</div>
    </div>,
    openGraphImageSize,
  );
}
