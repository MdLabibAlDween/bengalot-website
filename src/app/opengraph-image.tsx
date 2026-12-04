import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "Bengalot Software Agency — Websites, Apps, SaaS & Bots";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OgImage() {
  const svg = await readFile(join(process.cwd(), "public", "brand", "wordmark.svg"), "utf8");
  const logo = `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
  const services = ["Websites", "Mobile Apps", "SaaS", "Linux Apps", "Discord Bots", "Telegram Bots"];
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
          background: "#07080c",
          backgroundImage:
            "radial-gradient(circle at 15% 10%, rgba(124,108,255,0.45), transparent 45%), radial-gradient(circle at 90% 90%, rgba(34,211,182,0.30), transparent 45%)",
          color: "#f4f6fa",
          fontFamily: "sans-serif",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logo} width={288} height={72} alt="" />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 76, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2 }}>We design & build</div>
          <div style={{ fontSize: 76, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2, color: "#a99dff" }}>software people love.</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 36 }}>
            {services.map((s) => (
              <div key={s} style={{ display: "flex", padding: "10px 20px", borderRadius: 999, border: "1px solid rgba(255,255,255,0.15)", fontSize: 26, color: "#c8cdd8" }}>{s}</div>
            ))}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 28, color: "#25D366" }}>
          <div style={{ width: 14, height: 14, borderRadius: 999, background: "#25D366" }} />
          Get a fixed quote on WhatsApp · bengalot
        </div>
      </div>
    ),
    size,
  );
}
