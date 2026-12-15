import { ImageResponse } from "next/og";
import { SITE_NAME_CONSTANT } from "../lib/seo";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = `${SITE_NAME_CONSTANT} — Bringing Hearts Closer`;

export default async function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 80,
          background: "linear-gradient(135deg, #ffd6e5 0%, #fff6f9 55%, #e9f7f1 100%)",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ fontSize: 40, fontWeight: 700, color: "#b01e45" }}>
          {SITE_NAME_CONSTANT}
        </div>
        <div style={{ fontSize: 76, fontWeight: 800, color: "#2b2b2b", marginTop: 18 }}>
          Bringing Hearts Closer
        </div>
        <div style={{ fontSize: 34, color: "#555", marginTop: 18, maxWidth: 900 }}>
          A private, trusted space for friends and Partners.
        </div>
      </div>
    ),
    size,
  );
}
