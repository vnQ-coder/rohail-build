import { ImageResponse } from "next/og";
import { colors } from "@/theme/tokens";
import { site } from "@/data/site";

export const alt = `${site.brand}: ${site.coreMessage}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OG() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", background: colors.obsidian, color: colors.ink, display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72 }}>
        <div style={{ display: "flex", fontSize: 34, fontWeight: 700, letterSpacing: -1 }}>ROHAIL<span style={{ color: colors.lime }}>.</span>BUILD</div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 92, fontWeight: 700, lineHeight: 0.98, letterSpacing: -3, textTransform: "uppercase" }}>
          <span>Complex problems.</span>
          <span style={{ color: colors.lime }}>Engineered solutions.</span>
        </div>
        <div style={{ fontSize: 28, color: colors.muted }}>{site.title}</div>
      </div>
    ),
    size
  );
}
