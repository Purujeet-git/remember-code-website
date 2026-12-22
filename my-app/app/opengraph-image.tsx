import { ImageResponse } from "next/og";

export const alt = "remember-code — local procedural memory engine & MCP server";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          backgroundColor: "#10141D",
          color: "#EEF0F4",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 64px",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "1px solid #2E3644",
            paddingBottom: "24px",
            fontSize: 22,
          }}
        >
          <span style={{ fontWeight: 600 }}>remember-code</span>
          <span style={{ color: "#7B93FF" }}>local memory · mcp server · rust</span>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "20px",
          }}
        >
          <div
            style={{
              fontSize: 58,
              lineHeight: 1.06,
              letterSpacing: "-0.03em",
              fontWeight: 500,
              maxWidth: "980px",
            }}
          >
            remember-code turns solved work into local agent memory.
          </div>
          <div style={{ fontSize: 26, color: "#9AA3B2" }}>
            sqlite-vec + fastembed ONNX · ~7 ms local recall · 0 embedding API calls
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid #2E3644",
            paddingTop: "24px",
            fontSize: 22,
            color: "#9AA3B2",
          }}
        >
          <span>94.5% fewer billed LLM tokens</span>
          <span style={{ color: "#7B93FF" }}>npm install -g remember-code</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
