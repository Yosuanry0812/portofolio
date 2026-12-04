import { ImageResponse } from "next/og";
import { profile } from "@/data/profile";

export const alt = `${profile.nama} — Full-Stack Developer, Bali`;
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
          background: "#0a0c10",
          color: "#e6edf3",
          padding: 72,
          border: "1px solid #1c2128",
        }}
      >
        <div style={{ display: "flex", fontSize: 30, color: "#7d8590" }}>
          <span style={{ color: "#3fb950" }}>yosuanry</span>
          <span>@</span>
          <span style={{ color: "#58a6ff" }}>bali</span>
          <span>:~$</span>
          <span style={{ marginLeft: 12, width: 16, height: 34, background: "#3fb950" }} />
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 96, fontWeight: 700, letterSpacing: -4, lineHeight: 1 }}>
            {profile.nama}
          </div>
          <div style={{ display: "flex", fontSize: 44, marginTop: 24, color: "#9aa4b0" }}>
            <span>Full-stack developer · </span>
            <span style={{ color: "#f85149", marginLeft: 12 }}>Bali</span>
          </div>
        </div>
        <div style={{ display: "flex", fontSize: 28, color: "#7d8590" }}>
          Next.js · Laravel · React Native · three.js
        </div>
      </div>
    ),
    size,
  );
}
