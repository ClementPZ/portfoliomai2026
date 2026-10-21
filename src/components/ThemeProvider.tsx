"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { defaultTheme, themeIds, type ThemeId } from "../data/content";

type Ctx = {
  theme: ThemeId;
  setTheme: (id: ThemeId) => void;
};

const ThemeCtx = createContext<Ctx | null>(null);

// Clé du choix du visiteur. "mode-v2" (dark|light) était celle des deux thèmes
// d'avant : sans choix enregistré, un visiteur resté en dark arrive sur Dark,
// tous les autres sur Light. Le même calcul est dans le script inline de
// layout.tsx, qui pose l'attribut avant le premier rendu.
const KEY = "theme-v3";

function isThemeId(v: unknown): v is ThemeId {
  return (themeIds as readonly unknown[]).includes(v);
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeId>(defaultTheme);

  useEffect(() => {
    let next: ThemeId = defaultTheme;
    try {
      const saved = window.localStorage.getItem(KEY);
      if (isThemeId(saved)) next = saved;
      else if (window.localStorage.getItem("mode-v2") === "dark") next = "dark";
    } catch {}
    // Lecture client-only de localStorage au mount (post-hydratation) : le
    // setState ici est intentionnel et sûr, pas une cascade de renders.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setThemeState(next);
    document.documentElement.setAttribute("data-theme", next);
  }, []);

  const setTheme = useCallback((id: ThemeId) => {
    setThemeState(id);
    document.documentElement.setAttribute("data-theme", id);
    try {
      window.localStorage.setItem(KEY, id);
    } catch {}
  }, []);

  return <ThemeCtx.Provider value={{ theme, setTheme }}>{children}</ThemeCtx.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeCtx);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}
