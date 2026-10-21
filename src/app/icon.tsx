import { ImageResponse } from "next/og";

// Favicon PNG généré (robuste cross-navigateur — Safari gère mal les SVG à
// texte). "C" acide sur tuile encre (identité Avatar, thème light par défaut). Le SVG adaptatif est en /_archive.
export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#121212",
          borderRadius: 14,
          color: "#d7ff37",
          fontSize: 44,
          fontWeight: 800,
          fontFamily: "sans-serif",
        }}
      >
        C
      </div>
    ),
    { ...size }
  );
}
