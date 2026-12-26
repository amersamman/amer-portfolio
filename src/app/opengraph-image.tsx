import { ImageResponse } from "next/og";
import { site } from "@/content/site";

export const alt = `${site.name} — ${site.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Prerendered at build time; required by the static export.
export const dynamic = "force-static";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "#09090b",
          color: "#fafafa",
          backgroundImage:
            "linear-gradient(to right, rgba(39,39,42,0.6) 1px, transparent 1px), linear-gradient(to bottom, rgba(39,39,42,0.6) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
        }}
      >
        <div style={{ display: "flex", fontSize: 28, color: "#a1a1aa", letterSpacing: 4, textTransform: "uppercase" }}>
          <span style={{ color: "#a3e635", marginRight: 16 }}>●</span>
          {site.eyebrow}
        </div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 84, fontWeight: 600, lineHeight: 1.05, letterSpacing: -2 }}>
          {site.headline.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 30 }}>
          <span style={{ color: "#fafafa" }}>{site.name}</span>
          <span style={{ color: "#a3e635" }}>amer@samman:~$</span>
        </div>
      </div>
    ),
    size,
  );
}
