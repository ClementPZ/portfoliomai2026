"use client";

import Link from "next/link";
import { profile } from "../data/content";
import { highlightText } from "../data/i18n";
import { fireConfetti } from "../lib/confetti";
import { useLocale } from "./LocaleProvider";

// Pied de page en trois colonnes, repris de la structure d'une maquette de
// référence : un grand panneau à coin supérieur arrondi (une arche sur
// mobile), la signature à gauche, la navigation au centre, le contact à
// droite. Les couleurs viennent des tokens --foot-* de chaque thème.
export function Footer({ tight = false }: { tight?: boolean }) {
  const { locale, t } = useLocale();
  const year = new Date().getFullYear();
  const nav = [
    { href: "/#work", label: t.navWork },
    { href: "/#featured", label: highlightText[locale].sectionTitle },
    { href: "/#past", label: t.navPast },
    { href: "/#stack", label: t.navStack },
    { href: "/making-of", label: t.makingOfWidget },
  ];
  return (
    <footer className={`site-footer ${tight ? "mt-4" : "mt-16"}`}>
      <div className="footer-grid max-w-6xl mx-auto px-6">
        <div>
          <p className="footer-title">Handcrafted by Clément &amp; Claude</p>
          <p className="footer-meta mt-4" style={{ opacity: 0.7 }}>
            © {year} Clément Picard-Zivy
          </p>
        </div>

        <nav aria-label={t.footerNavTitle}>
          <p className="footer-head">{t.footerNavTitle}</p>
          <ul className="footer-links">
            {nav.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="hover:underline">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <a
            href={`mailto:${profile.email}`}
            className="footer-cta"
            onClick={(e) => fireConfetti(e.currentTarget)}
          >
            {t.getInTouch}
          </a>
          <p className="footer-head mt-8">{t.footerContactTitle}</p>
          <div className="flex flex-wrap gap-3">
            <a
              href={profile.links.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="footer-chip"
              onClick={(e) => fireConfetti(e.currentTarget)}
            >
              LinkedIn
            </a>
            <a
              href={profile.links.github}
              target="_blank"
              rel="noopener noreferrer"
              className="footer-chip"
              onClick={(e) => fireConfetti(e.currentTarget)}
            >
              GitHub
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
