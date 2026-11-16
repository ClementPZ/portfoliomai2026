import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Pas de tiret cadratin dans ce que le visiteur lit : chaines, gabarits et
  // texte JSX. Les commentaires de code ne sont pas concernes, eslint ne les
  // voit pas. Decision du 2026-09-07, cf. "Regles strictes" dans CLAUDE.md.
  {
    files: ["src/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: "Literal[value=/\u2014/]",
          message:
            "Tiret cadratin interdit dans le contenu. Point median (·) pour un titre, tiret court (-) pour un intervalle.",
        },
        {
          selector: "TemplateElement[value.raw=/\u2014/]",
          message:
            "Tiret cadratin interdit dans le contenu. Point median (·) pour un titre, tiret court (-) pour un intervalle.",
        },
        {
          selector: "JSXText[value=/\u2014/]",
          message:
            "Tiret cadratin interdit dans le contenu. Point median (·) pour un titre, tiret court (-) pour un intervalle.",
        },
        {
          selector: "Literal[value=/note de reprise|automatisme|that is the point|in case it is useful|a une définition/i]",
          message:
            "Mot inventé ou slogan banni dans le contenu. Les mots de métier restent en anglais (hook, skill, handoff), cf. Traduction dans CLAUDE.md.",
        },
        {
          selector: "TemplateElement[value.raw=/note de reprise|automatisme|that is the point|in case it is useful|a une définition/i]",
          message:
            "Mot inventé ou slogan banni dans le contenu. Les mots de métier restent en anglais (hook, skill, handoff), cf. Traduction dans CLAUDE.md.",
        },
      ],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Third party minified files copied as is for the unlisted /avatar/scroll page.
    "public/avatar/scroll/vendor/**",
    // Built static export of the course app, copied from its own project.
    "public/cours-design/**",
  ]),
]);

export default eslintConfig;
