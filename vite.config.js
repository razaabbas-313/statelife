import { defineConfig } from "vite";
import { resolve } from "node:path";
import { agent } from "./src/config/agent.js";

// Injects SEO / Open Graph tags from src/config/agent.js at build time.
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const seo = () => ({
  name: "agent-seo",
  transformIndexHtml(html) {
    return html
      .replaceAll("%SITE_TITLE%", esc(agent.siteTitle))
      .replaceAll("%SITE_DESC%", esc(agent.siteDescription))
      .replaceAll("%SITE_URL%", esc(agent.siteUrl))
      .replaceAll("%THEME%", agent.theme.navy);
  },
});

// Two pages: the demo site (index.html, personalised per lead by api/page.js) and the lead dashboard (admin.html).
export default defineConfig({
  plugins: [seo()],
  build: {
    target: "es2020",
    rollupOptions: { input: { main: resolve(import.meta.dirname, "index.html"), admin: resolve(import.meta.dirname, "admin.html") } },
  },
});
