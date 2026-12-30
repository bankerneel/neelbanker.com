import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // The new design mixes two root layouts and a static homepage, so its links are full page loads on purpose.
    files: ["app/(site)/**", "components/site/**"],
    rules: { "@next/next/no-html-link-for-pages": "off" },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Vendored library build used by the static homepage.
    "public/home/three.min.js",
    "node_modules/**",
    ".claude/**",
    ".agents/**",
    "test-results/**",
    "profile-data/**",
    "AGENTS.md",
    "CLAUDE.md",
    "MEMORY.md",
    "STATES.md",
    "ROADMAP.md"
  ]),
]);

export default eslintConfig;
