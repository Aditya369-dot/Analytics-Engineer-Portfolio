import { ImageResponse } from "next/og";

export const alt = "Aditya Bholla, forward deployed engineer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px",
          background: "radial-gradient(circle at 70% 40%, rgba(139,92,246,0.35), transparent 45%), #07080d",
          color: "#f5f7ff",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 26, letterSpacing: 6, color: "#22d3ee", textTransform: "uppercase" }}>
          Forward deployed engineer · Data × AI
        </div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 76, fontWeight: 700, lineHeight: 1.02, textTransform: "uppercase" }}>
          <span>I embed with operators</span>
          <span style={{ color: "#a78bfa" }}>and ship AI to production.</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 28, color: "#9ba3b7" }}>
          <span>Aditya Bholla</span>
          <span>AtlasOps · SnapDispatch · snapbiz.ai</span>
        </div>
      </div>
    ),
    size,
  );
}
