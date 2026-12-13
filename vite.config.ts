import { defineConfig } from 'vite';

// Build date shown in the header (YY.MM.DD). See SPEC.md 5.1.
const now = new Date();
const pad = (n: number) => String(n).padStart(2, '0');
const buildDate = `${pad(now.getFullYear() % 100)}.${pad(now.getMonth() + 1)}.${pad(now.getDate())}`;

export default defineConfig({
  // GitHub Pages project site: https://4ratama.github.io/4ratama_portfolio/
  base: '/4ratama_portfolio/',
  define: {
    __BUILD_DATE__: JSON.stringify(buildDate),
  },
});
