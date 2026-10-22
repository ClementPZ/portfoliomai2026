import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { profile } from "../data/content";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = `${profile.name} · ${profile.tagline}`;

// Share card — circular photo centered, name below in ink, the tagline on an
// acid pill, on paper. The Light look of the Avatar identity. Minimal.
export default async function OpengraphImage() {
  const photo = await readFile(join(process.cwd(), "public/clement-bw.jpg"));
  const photoSrc = `data:image/jpeg;base64,${photo.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 44,
          background: "#fbfaf7",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            width: 230,
            height: 230,
            borderRadius: 999,
            overflow: "hidden",
            boxShadow: "0 20px 60px rgba(18,18,18,0.16)",
          }}
        >
          <img
            src={photoSrc}
            alt=""
            width={230}
            height={230}
            style={{
              width: 230,
              height: 230,
              borderRadius: 999,
              objectFit: "cover",
              objectPosition: "32% 26%",
            }}
          />
        </div>

        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
          <div
            style={{
              fontSize: 100,
              fontWeight: 800,
              letterSpacing: -3,
              lineHeight: 1,
              color: "#121212",
            }}
          >
            {profile.name}
          </div>
          <div
            style={{
              fontSize: 34,
              fontWeight: 500,
              color: "#121212",
              background: "#d7ff37",
              borderRadius: 999,
              padding: "10px 30px",
            }}
          >
            {profile.tagline}
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
