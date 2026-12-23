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
        color: "#f4f2ff",
        background:
          "radial-gradient(circle at 88% 12%, #155e75 0, transparent 40%), radial-gradient(circle at 5% 0%, #4c1d95 0, transparent 45%), linear-gradient(135deg, #07060f 0%, #120f26 100%)",
        fontFamily: "Arial",
      }}
    >
      <div
        style={{
          display: "flex",
          width: "100%",
          justifyContent: "space-between",
          color: "#a78bfa",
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
            color: "#a78bfa",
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
        <div style={{ maxWidth: "920px", color: "#b9b4d6", fontSize: 28 }}>
          {subtitle}
        </div>
      </div>
      <div style={{ color: "#a78bfa", fontSize: 22 }}>madhukoppu.dev</div>
    </div>,
    openGraphImageSize,
  );
}
