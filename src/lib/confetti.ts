import confetti from "canvas-confetti";

// Palettes par thème, lues au moment du tir : acide et encre sur light, acide et
// papier sur dark, l'identité aubergine sur aubergine. Défaut de tous les CTA.
const PALETTES: Record<string, string[]> = {
  light: ["#d7ff37", "#121212", "#5d5b57", "#c4e82d"],
  dark: ["#d7ff37", "#fbfaf7", "#a8a6a0", "#c4e82d"],
  aubergine: ["#b370c0", "#54255a", "#d3a6dd", "#f5eff6", "#7c3aed"],
};

export function themeConfettiColors(): string[] {
  const id = typeof document === "undefined" ? "" : document.documentElement.dataset.theme ?? "";
  return PALETTES[id] ?? PALETTES.light;
}

// Explosion de confettis centrée sur l'élément cliqué (sinon centre-bas de
// l'écran). Branchée sur les CTA menant hors du portfolio (mailto, LinkedIn,
// GitHub) : le clic ouvre un nouvel onglet / le mailer, la page reste visible.
// colors: override pour une page à l'identité propre (ex /spota), qui veut
// ses confettis dans SA palette plutôt que celle du thème du portfolio.
export function fireConfetti(el?: HTMLElement | null, colors: string[] = themeConfettiColors()) {
  let origin = { x: 0.5, y: 0.6 };
  if (el) {
    const r = el.getBoundingClientRect();
    origin = {
      x: (r.left + r.width / 2) / window.innerWidth,
      y: (r.top + r.height / 2) / window.innerHeight,
    };
  }
  confetti({ particleCount: 90, spread: 70, startVelocity: 42, origin, colors });
  confetti({
    particleCount: 40,
    spread: 100,
    startVelocity: 28,
    scalar: 0.9,
    origin,
    colors,
  });
}
