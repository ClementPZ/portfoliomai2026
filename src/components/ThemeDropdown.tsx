"use client";

import { useEffect, useRef, useState } from "react";
import { themeIds, type ThemeId } from "../data/content";
import { useLocale } from "./LocaleProvider";
import { useTheme } from "./ThemeProvider";

// Même mécanique que LanguageDropdown (et ses classes .lang-dd*), avec une
// pastille de couleur par thème. L'id du déclencheur reste mode-toggle : le
// faux curseur de LiveCursors vole vers lui.
export function ThemeDropdown({ align = "right" }: { align?: "left" | "right" }) {
  const { theme, setTheme } = useTheme();
  const { t } = useLocale();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const labels: Record<ThemeId, string> = {
    light: t.themeLight,
    dark: t.themeDark,
    aubergine: t.themeAubergine,
  };

  return (
    <div ref={ref} className="lang-dd">
      <button
        id="mode-toggle"
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="lang-dd-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${t.themeLabel}: ${labels[theme]}`}
        title={t.themeLabel}
      >
        <span className="theme-swatch" data-swatch={theme} aria-hidden />
        <span className="lang-dd-caret" aria-hidden>
          ▾
        </span>
      </button>
      {open && (
        <div
          className="lang-dd-menu"
          role="listbox"
          aria-label={t.themeLabel}
          style={{ [align]: 0 } as React.CSSProperties}
        >
          {themeIds.map((id) => (
            <button
              key={id}
              type="button"
              role="option"
              aria-selected={id === theme}
              onClick={() => {
                setTheme(id);
                setOpen(false);
              }}
              className="lang-dd-item"
              data-active={id === theme}
            >
              <span className="theme-swatch" data-swatch={id} aria-hidden />
              <span style={{ fontWeight: 600 }}>{labels[id]}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
