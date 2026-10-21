import type { Metadata } from "next";
import { Sora, DM_Sans, Space_Grotesk, Instrument_Serif } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";
import { ThemeProvider } from "../components/ThemeProvider";
import { LocaleProvider } from "../components/LocaleProvider";
import { profile, defaultTheme } from "../data/content";
import { introText } from "../data/i18n";

// Light et dark : Space Grotesk (corps, H1, H3, variable donc toutes les
// graisses) et Instrument Serif (H2, une seule graisse, 400).
const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

// Aubergine : Sora et DM Sans. Hors préchargement, seul ce thème s'en sert, le
// navigateur ne les télécharge que s'il l'affiche.
const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
  display: "swap",
  preload: false,
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
  preload: false,
});

// NB : les fonts des thèmes de marque archivés (Inter/Syne pour Wise, Plus
// Jakarta Sans pour Airbnb) ont été retirées du bundle. Les réintroduire ici
// si un thème est réactivé depuis /_archive.

export const metadata: Metadata = {
  title: `${profile.name} · ${profile.tagline}`,
  description: introText.en,
  metadataBase: new URL("https://clementpz.com"),
  alternates: { canonical: "/" },
  openGraph: {
    title: `${profile.name} · ${profile.tagline}`,
    description: introText.en,
    type: "website",
    locale: "en_US",
    siteName: profile.name,
  },
  twitter: {
    card: "summary_large_image",
    title: `${profile.name} · ${profile.tagline}`,
    description: introText.en,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // data-theme = thème par défaut (rendu SSR). Le ThemeProvider peut le changer
  // côté client après hydration sans flicker grâce à un script inline.
  return (
    <html
      lang="en"
      data-theme={defaultTheme}
      className={`${spaceGrotesk.variable} ${instrumentSerif.variable} ${sora.variable} ${dmSans.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Applique le thème AVANT le render pour éviter le flash. Même calcul
            que ThemeProvider : choix enregistré, sinon l'ancien "dark" devient
            Dark, sinon Light. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('theme-v3');if(t!=='light'&&t!=='dark'&&t!=='aubergine'){t=localStorage.getItem('mode-v2')==='dark'?'dark':'light';}document.documentElement.setAttribute('data-theme',t);}catch(e){}})();`,
          }}
        />
      </head>
      <body>
        <ThemeProvider>
          <LocaleProvider>{children}</LocaleProvider>
        </ThemeProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
