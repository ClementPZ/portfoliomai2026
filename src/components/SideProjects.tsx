"use client";

import { useState } from "react";
import Link from "next/link";
import { recentProjects, sideProjectIds, type RecentProject } from "../data/content";
import { highlightText, projectText, statusText } from "../data/i18n";
import { useLocale } from "./LocaleProvider";
import { BuilderDemo } from "./BuilderDemo";
import { SpotaFeature } from "./SpotaFeature";

// Builder en vedette. Sur aubergine : le gradient aux couleurs d'identité du
// projet (builder-flow), texte blanc. Sur light et dark : un panneau teinté au
// texte sombre, le terminal restant sombre (voir .builder-card dans globals.css).
const builder = recentProjects.find((p) => p.id === "builder-flow");
const accent = builder?.accent ?? "#7c3aed";
const accent2 = builder?.accent2 ?? "#1e1b4b";

function BuilderFeature() {
  const { locale } = useLocale();
  const t = highlightText[locale];
  // Compteur incrémenté à chaque clic "Lancer demo" : BuilderDemo (re)joue son
  // script à chaque changement de valeur (0 = pas de clic encore). La première
  // lecture, elle, part toute seule quand le terminal entre à l'écran.
  const [demoTrigger, setDemoTrigger] = useState(0);

  return (
    <div
      className="builder-card relative overflow-hidden grid md:grid-cols-2 gap-8"
      style={{ "--builder-a": accent, "--builder-b": accent2 } as React.CSSProperties}
    >
      {/* Carte entière cliquable (lien étiré), seul retour au survol : le
          curseur. Les boutons de la démo passent au-dessus (z-20). */}
      <Link
        href="/builder"
        aria-label={`${t.title}, ${t.ctaSecondary}`}
        className="absolute inset-0 z-10 rounded-[inherit]"
      />

      {/* Texte : titre en haut, paragraphe centré dans l'espace restant, les
          deux CTA en bas, comme la carte SpotA de la maquette. Les CTA passent
          au-dessus du lien étiré (z-20). */}
      <div className="flex flex-col gap-8">
        <div>
          <h3 className="card-title builder-title">{t.title}</h3>
          <p className="text-sm font-medium mt-1" style={{ color: "var(--bc-sub)" }}>
            {t.tagline}
          </p>
        </div>
        <p
          className="text-base leading-relaxed my-auto max-w-[46ch]"
          style={{ color: "var(--bc-body)" }}
        >
          {t.blurb}
        </p>
        <div className="relative z-20 flex flex-wrap items-center gap-3">
          <Link
            href="/builder"
            className="cta"
            style={{ border: "1px solid var(--bc-line)", color: "var(--bc-text)" }}
          >
            {t.ctaSecondary}
            <span aria-hidden>→</span>
          </Link>
          <button
            type="button"
            onClick={() => setDemoTrigger((n) => n + 1)}
            className="cta"
            style={{ background: "var(--bc-btn-bg)", color: "var(--bc-btn-fg)" }}
          >
            {t.ctaPrimary}
          </button>
        </div>
      </div>

      {/* Démo : moitié droite sur desktop, empilée en dessous sur mobile. */}
      <div className="flex flex-col justify-center">
        <BuilderDemo trigger={demoTrigger} />
      </div>
    </div>
  );
}

// Visuel d'une carte. Days a le sien, une carte qui porte `image` aussi, les
// autres n'ont pas de cadre.
function CardVisual({ p, ratio }: { p: RecentProject; ratio: string }) {
  const box: React.CSSProperties = { aspectRatio: ratio, borderRadius: "var(--radius-img)" };

  if (p.id === "days") {
    return (
      <div
        className="relative overflow-hidden flex justify-center items-end"
        style={{
          ...box,
          background: `linear-gradient(150deg, ${p.accent} 0%, ${p.accent2} 100%)`,
        }}
      >
        {/* La capture dépasse par le bas : on n'en voit que le haut. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/days/home.png"
          alt=""
          className="block"
          style={{
            width: "34%",
            minWidth: 150,
            transform: "translateY(18%)",
            borderRadius: "22px 22px 0 0",
            boxShadow: "0 18px 40px rgba(0,0,0,0.45)",
          }}
        />
      </div>
    );
  }

  if (p.image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={p.image} alt="" className="w-full object-cover" style={{ ...box, objectPosition: "center 55%" }} />
    );
  }

  // Pas de visuel : la carte commence par son titre, sans cadre vide.
  return null;
}

// Carte projet : visuel, nom (avec un point à ses couleurs), état, une phrase,
// la description, tags en texte discret. "wide" : pleine ligne, visuel à gauche
// et texte à droite (comme la carte Episource), empilés sur mobile.
function ProjectCard({ p, wide = false }: { p: RecentProject; wide?: boolean }) {
  const { locale, t } = useLocale();
  const lx = projectText[locale][p.id];
  const status = statusText[locale][p.status];
  const live = p.status === "live" || p.status === "private-live" || p.status === "app-store";

  return (
    <article
      className={`panel p-4 sm:p-5 ${
        wide ? "grid gap-6 md:grid-cols-2 md:gap-10 items-center" : "flex flex-col"
      }${p.link ? " card-link relative" : ""}`}
    >
      {p.link && (
        <Link href={p.link} aria-label={p.name} className="absolute inset-0 z-10 rounded-[inherit]" />
      )}
      <CardVisual p={p} ratio="16 / 9" />
      <div className={`px-1 pb-1 flex flex-col flex-1 ${wide ? "" : "pt-5"}`}>
        <div className="flex items-baseline justify-between gap-4">
          <h3 className="card-title flex items-center gap-2.5">
            <span
              aria-hidden
              className="inline-block shrink-0 rounded-full"
              style={{
                width: 10,
                height: 10,
                background: p.accent,
              }}
            />
            {p.name}
          </h3>
          <span
            className="text-xs whitespace-nowrap inline-flex items-center gap-1.5"
            style={{ color: "var(--text-muted)" }}
          >
            {live && <span aria-hidden className="live-dot" />}
            {status}
          </span>
        </div>
        <p className="text-sm font-medium mt-2">{lx?.tagline}</p>
        <p className="text-sm leading-relaxed mt-2" style={{ color: "var(--text-muted)" }}>
          {lx?.description}
        </p>
        <div className="mt-auto pt-4 flex items-center justify-between gap-4">
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>
            {p.tags.join(" · ")}
          </p>
          {p.appStore && (
            <a
              href={p.appStore}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost cta relative z-20"
            >
              {t.getTheApp}
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

// Section Side projects de la home. Ordre dans `sideProjectIds` : les deux
// premiers ont leur grande carte (Builder, SpotA), puis une ligne à deux
// cartes à parts égales s'il en reste au moins trois, le reste seul sur sa ligne.
export function SideProjects() {
  const { locale, t } = useLocale();
  const title = highlightText[locale].sectionTitle;
  const cards = sideProjectIds
    .slice(2)
    .map((id) => recentProjects.find((p) => p.id === id))
    .filter((p): p is RecentProject => Boolean(p));
  const pair = cards.length >= 3 ? cards.slice(0, 2) : [];
  const last = cards.slice(pair.length);

  return (
    <section
      id="featured"
      className="max-w-6xl mx-auto px-6 pt-[var(--space-sm)] pb-[var(--space-md)]"
    >
      <div className="section-head">
        <h2 className="section-title">{title}</h2>
      </div>

      <div className="grid gap-[var(--space-sm)]">
        <BuilderFeature />
        <SpotaFeature />
      </div>

      {pair.length > 0 && (
        <div className="grid gap-[var(--space-sm)] md:grid-cols-2 mt-[var(--space-sm)]">
          {pair.map((p) => (
            <ProjectCard key={p.id} p={p} />
          ))}
        </div>
      )}

      {last.map((p) => (
        <div key={p.id} className="mt-[var(--space-sm)]">
          <ProjectCard p={p} wide />
        </div>
      ))}

      <div className="mt-[var(--space-sm)]">
        <Link href="/making-of" className="btn-ghost hero-btn">
          {t.makingOfWidget}
        </Link>
      </div>
    </section>
  );
}
