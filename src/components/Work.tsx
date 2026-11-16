"use client";

import Link from "next/link";
import { work, recommendations, type Reco, type WorkId, type WorkItem } from "../data/content";
import { workCardCaption, workText, type Locale } from "../data/i18n";
import { nrcVisuals } from "../data/nrcVisuals";
import { EPISOURCE_SCREEN_CLEAN, episourceVisual } from "../data/episourceVisual";
import { useLocale } from "./LocaleProvider";

function Quote({ r }: { r: Reco }) {
  return (
    <blockquote className="quote">
      {/* Light et dark : la guillemet ouvrante dans une pastille acide de 40 px,
          à gauche du texte. Aubergine : le grand guillemet mauve au-dessus. */}
      <span aria-hidden className="quote-mark">
        &ldquo;
      </span>
      <div>
        <p className="text-lg leading-relaxed" style={{ color: "var(--text)" }}>
          {r.quote}
        </p>
        <footer className="mt-4 flex items-baseline gap-2 flex-wrap text-sm">
          <span className="font-display font-bold">{r.author}</span>
          <span style={{ color: "var(--text-muted)" }}>· {r.title}</span>
          <a
            href={r.linkedin || "#"}
            target="_blank"
            rel="noopener noreferrer"
            className="link-tertiary relative z-20"
          >
            LinkedIn ↗
          </a>
        </footer>
      </div>
    </blockquote>
  );
}

// Rayon des cartes d'expérience et de leurs visuels : 28 et 14 px sur light et
// dark, 8 px sur aubergine, via les tokens du thème.
const CARD_RADIUS = "var(--radius-card)";
const IMG_RADIUS = "var(--radius-img)";
// Les deux expériences santé ouvrent la home, côte à côte, chacune avec sa
// citation dessous. Les autres passent dans PastExperiences.
const FEATURED_IDS: WorkId[] = ["nrc", "episource"];

type LocalizedWork = (typeof workText)[Locale][WorkItem["id"]];

// Corps commun d'une carte d'expérience : entête, rôle, lieu, puis `children`
// (le visuel quand il s'empile), puces, impact et tags. `compact` retire les
// puces et l'impact : la carte de la home ne garde que l'entête, l'écran et
// les tags, le détail vit sur la page de l'expérience.
function ExperienceText({
  w,
  lx,
  children,
  compact = false,
  cta,
}: {
  w: WorkItem;
  lx: LocalizedWork | undefined;
  children?: React.ReactNode;
  compact?: boolean;
  cta?: string;
}) {
  const bullets = lx?.bullets ?? [];
  const impact = lx?.impact;
  return (
    <>
      <header className="flex items-baseline justify-between gap-4 mb-3">
        <h3 className="card-title">{w.company}</h3>
        <span className="text-xs whitespace-nowrap" style={{ color: "var(--text-muted)" }}>
          {w.period}
        </span>
      </header>
      <p className="text-sm font-medium mb-1" style={{ color: "var(--role)" }}>
        {lx?.role}
      </p>
      <p className="text-xs mb-4" style={{ color: "var(--text-muted)" }}>
        {w.location}
      </p>

      {children}

      {!compact && (
        <ul className="text-sm leading-relaxed mb-4 pl-4 space-y-2" style={{ listStyle: "disc" }}>
          {bullets.map((b) => (
            <li key={b}>{b}</li>
          ))}
        </ul>
      )}

      {!compact && impact && impact.length > 0 && (
        <div className="impact mb-4">
          <ul className="text-sm space-y-1" style={{ color: "var(--text)" }}>
            {impact.map((i) => (
              <li key={i}>{i}</li>
            ))}
          </ul>
        </div>
      )}

      {cta && (
        <span className="explore-link mt-auto mb-4" aria-hidden>
          {cta}
          <span className="explore-arrow">→</span>
        </span>
      )}

      <div className={cta ? "pt-2" : "mt-auto pt-2"}>
        <p className="text-xs" style={{ color: "var(--text-muted)" }}>
          {w.tags.join(" · ")}
        </p>
      </div>
    </>
  );
}

// Lien étiré : la carte entière mène à sa page. Rien d'autre n'est
// cliquable dedans, pas de lien imbriqué.
function CardLink({ w }: { w: WorkItem }) {
  const { t } = useLocale();
  if (!w.link) return null;
  return (
    <Link
      href={w.link}
      aria-label={`${w.company}, ${t.caseStudy}`}
      className="absolute inset-0 z-10 rounded-[inherit]"
    />
  );
}

// Écran posé entre l'entête et les tags : "après" de /nrc pour NRC, écran
// Click to Code sans marqueurs pour Episource. Les deux sont des recréations
// illustratives, leur mention reste sous l'image.
function cardVisual(id: WorkId, locale: Locale) {
  if (id === "nrc") {
    return {
      src: "/nrc/after.webp",
      alt: nrcVisuals[locale].slider.alt,
      width: 3090,
      height: 1760,
      disclaimer: workCardCaption[locale].nrc,
      white: false,
    };
  }
  if (id === "episource") {
    return {
      src: EPISOURCE_SCREEN_CLEAN,
      alt: episourceVisual[locale].step.alt,
      width: 1561,
      height: 880,
      disclaimer: workCardCaption[locale].episource,
      white: true,
    };
  }
  return null;
}

// Les deux dernières expériences côte à côte sur desktop, chaque carte entière
// cliquable vers sa page, sa citation dessous. La grille se remplit par colonne
// (carte, citation, carte, citation) : en une colonne l'ordre est le même, sur
// desktop les cartes partagent la même hauteur de ligne et les citations aussi.
export function LastExperience() {
  const { locale, t } = useLocale();
  const featured = FEATURED_IDS.map((id) => work.find((x) => x.id === id)).filter(
    (x): x is WorkItem => Boolean(x)
  );
  const pinnedByWork = new Map(
    recommendations.filter((r) => r.quote && r.pinnedTo).map((r) => [r.pinnedTo, r])
  );
  // Citations sans carte à laquelle s'épingler : en bloc dessous.
  const loose = recommendations.filter(
    (r) => r.quote && !(r.pinnedTo && FEATURED_IDS.includes(r.pinnedTo))
  );

  return (
    <section
      id="work"
      className="max-w-6xl mx-auto px-6 pt-[var(--space-sm)] pb-[var(--space-md)]"
    >
      <div className="section-head">
        <h2 className="section-title">{t.workTitle}</h2>
      </div>

      <div className="grid gap-x-[var(--space-sm)] gap-y-0 lg:gap-y-[var(--space-sm)] lg:grid-flow-col relative lg:grid-cols-2 lg:grid-rows-[auto_1fr]">
        {featured.flatMap((w, i) => {
          const visual = cardVisual(w.id, locale);
          const quote = pinnedByWork.get(w.id);
          return [
            ...(i > 0
              ? [
                  <div
                    key={`${w.id}-rule`}
                    aria-hidden
                    className="work-rule lg:hidden h-px mt-[var(--space-sm)]"
                  />,
                ]
              : []),
            <article
              key={w.id}
              className={`panel${w.id === "nrc" ? " card-featured" : ""} p-6 sm:p-8 flex flex-col${
                i > 0 ? " mt-[var(--space-sm)] lg:mt-0" : ""
              }${w.link ? " relative card-link" : ""}`}
              style={{ borderRadius: CARD_RADIUS }}
            >
              <CardLink w={w} />
              <ExperienceText w={w} lx={workText[locale][w.id]} compact cta={t.exploreUseCase}>
                {visual && (
                  <figure className="m-0 mb-5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={visual.src}
                      alt={visual.alt}
                      width={visual.width}
                      height={visual.height}
                      loading="lazy"
                      className="card-shot block w-full h-auto"
                      style={{
                        borderRadius: IMG_RADIUS,
                        ...(visual.white ? { background: "#ffffff" } : null),
                      }}
                    />
                    <figcaption className="text-xs mt-2" style={{ color: "var(--text-muted)" }}>
                      {visual.disclaimer}
                    </figcaption>
                  </figure>
                )}
              </ExperienceText>
            </article>,
            <div key={`${w.id}-quote`} className={quote ? "mt-[var(--space-sm)] lg:mt-0" : ""}>
              {quote && <Quote r={quote} />}
            </div>,
          ];
        })}
      </div>

      {loose.length > 0 && (
        <div className="grid gap-[var(--space-sm)] sm:grid-cols-2 mt-[var(--space-sm)]">
          {loose.map((r) => (
            <Quote key={r.author} r={r} />
          ))}
        </div>
      )}
    </section>
  );
}

// Le bento de "Earlier experience", pour tous les thèmes : Le Wagon pleine
// largeur (visuel à gauche, texte à droite), puis une rangée avec Seif sur
// Welcomhere à gauche, deux cartes de même hauteur, et Devialet à droite à la
// même hauteur totale, son visuel grandit pour la remplir. Une colonne sur
// mobile. Une expérience hors de ces trois places passe en grille dessous.
const BENTO_WIDE: WorkId = "lewagon";
const BENTO_STACK: WorkId[] = ["seif", "welcomhere"];
const BENTO_TALL: WorkId = "devialet";

export function PastExperiences() {
  const { locale, t } = useLocale();
  const localized = workText[locale];
  const past = work.filter((x) => !FEATURED_IDS.includes(x.id));
  const byId = (id: WorkId) => past.find((x) => x.id === id);
  const wide = byId(BENTO_WIDE);
  const stacked = BENTO_STACK.map(byId).filter((x): x is WorkItem => Boolean(x));
  const tall = byId(BENTO_TALL);
  const placed: WorkId[] = [BENTO_WIDE, ...BENTO_STACK, BENTO_TALL];
  const rest = past.filter((x) => !placed.includes(x.id));

  const cardClass = (w: WorkItem) => `panel p-6 sm:p-8 flex flex-col${w.link ? " relative" : ""}`;

  return (
    <section
      id="past"
      className="max-w-6xl mx-auto px-6 pt-[var(--space-sm)] pb-[var(--space-md)]"
    >
      <div className="section-head">
        <h2 className="section-title">{t.pastTitle}</h2>
      </div>

      <div className="grid gap-[var(--space-sm)]">
        {wide && (
          <article
            className={`panel p-6 sm:p-8 grid gap-6 md:grid-cols-2 md:gap-8${wide.link ? " relative" : ""}`}
            style={{ borderRadius: CARD_RADIUS }}
          >
            <CardLink w={wide} />
            {/* The frame takes the row height, the photo fills it. A photo at
                h-full straight in the grid overflowed under the text in Safari. */}
            {wide.photo && (
              <div className="relative h-[260px] md:h-auto md:min-h-[260px]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={wide.photo}
                  alt={wide.company}
                  className="absolute inset-0 w-full h-full object-cover"
                  style={{ borderRadius: IMG_RADIUS }}
                />
              </div>
            )}
            <div className="flex flex-col">
              <ExperienceText w={wide} lx={localized[wide.id]} />
            </div>
          </article>
        )}

        {(stacked.length > 0 || tall) && (
          <div className="grid gap-[var(--space-sm)] lg:grid-cols-2">
            <div className="grid gap-[var(--space-sm)] lg:grid-rows-2">
              {stacked.map((w) => (
                <article key={w.id} className={cardClass(w)} style={{ borderRadius: CARD_RADIUS }}>
                  <CardLink w={w} />
                  <ExperienceText w={w} lx={localized[w.id]} />
                </article>
              ))}
            </div>
            {tall && (
              <article className={cardClass(tall)} style={{ borderRadius: CARD_RADIUS }}>
                <CardLink w={tall} />
                <ExperienceText w={tall} lx={localized[tall.id]}>
                  {tall.photo && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={tall.photo}
                      alt={tall.company}
                      className="w-full mb-4 object-cover flex-1"
                      style={{ minHeight: 227, borderRadius: IMG_RADIUS }}
                    />
                  )}
                </ExperienceText>
              </article>
            )}
          </div>
        )}

        {rest.length > 0 && (
          <div className="grid gap-[var(--space-sm)] md:grid-cols-2">
            {rest.map((w) => (
              <article key={w.id} className={cardClass(w)} style={{ borderRadius: CARD_RADIUS }}>
                <CardLink w={w} />
                <ExperienceText w={w} lx={localized[w.id]}>
                  {w.photo && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={w.photo}
                      alt={w.company}
                      className="w-full mb-4 object-cover"
                      style={{ aspectRatio: "3 / 2", borderRadius: IMG_RADIUS }}
                    />
                  )}
                </ExperienceText>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
