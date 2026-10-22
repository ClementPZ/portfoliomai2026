"use client";

import { profile } from "../data/content";
import { fireConfetti } from "../lib/confetti";

export function Footer({ tight = false }: { tight?: boolean }) {
  const year = new Date().getFullYear();
  return (
    <footer className={`site-footer ${tight ? "mt-4" : "mt-16"} pt-14 pb-10`}>
      <div className="max-w-6xl mx-auto px-6 flex flex-wrap items-end justify-between gap-6">
        {/* Bas gauche : signature + liens (+ langues sur desktop) */}
        <div>
          <p className="footer-title">Handcrafted by Clément &amp; Claude</p>

          <div className="footer-meta flex flex-wrap gap-5 mt-4">
            <a
              href={`mailto:${profile.email}`}
              className="hover:underline"
              onClick={(e) => fireConfetti(e.currentTarget)}
            >
              Email
            </a>
            <a
              href={profile.links.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline"
              onClick={(e) => fireConfetti(e.currentTarget)}
            >
              LinkedIn
            </a>
            <a
              href={profile.links.github}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline"
              onClick={(e) => fireConfetti(e.currentTarget)}
            >
              GitHub
            </a>
          </div>

        </div>

        {/* Haut droite : copyright */}
        <span className="footer-meta shrink-0" style={{ opacity: 0.7 }}>
          © {year}
        </span>
      </div>
    </footer>
  );
}
