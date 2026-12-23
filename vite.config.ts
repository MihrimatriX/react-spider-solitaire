// @ts-nocheck — Node builtins; this file is not in the app tsconfig.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { loadEnv, type Plugin } from "vite";
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

/** Everything the game needs offline: the build minus source maps, crawler files, install icons and old artwork. */
function precacheList(dist: string): string[] {
  const skip = /\.map$|^(index|404)\.html$|^(sw\.js|robots\.txt|sitemap\.xml|og-image\.jpg|soliter\.png)$|^assets\/game\/|^icons\/icon-(512|mask)/;
  return fs
    .readdirSync(dist, { recursive: true, withFileTypes: true })
    .filter((f) => f.isFile())
    .map((f) => path.relative(dist, path.join(f.parentPath, f.name)).replaceAll("\\", "/"))
    .filter((f) => !skip.test(f))
    .sort();
}

function siteFiles(siteUrl: string): Plugin {
  let dist = "dist";
  return {
    name: "site-files",
    apply: "build",
    configResolved(config) {
      dist = path.resolve(config.root, config.build.outDir);
    },
    transformIndexHtml: {
      order: "post",
      handler(html) {
        if (!siteUrl) return html;
        return html
          // Vite may already have prefixed `base`, so match any path ending in og-image.jpg.
          .replace(/content="[^"]*\/og-image\.jpg"/g, `content="${siteUrl}/og-image.jpg"`)
          .replaceAll('"url": "/"', `"url": "${siteUrl}/"`)
          .replaceAll('"image": "/og-image.jpg"', `"image": "${siteUrl}/og-image.jpg"`)
          .replace(
            "</head>",
            `    <link rel="canonical" href="${siteUrl}/" />\n    <meta property="og:url" content="${siteUrl}/" />\n  </head>`,
          );
      },
    },
    closeBundle() {
      if (!fs.existsSync(path.join(dist, "index.html"))) return;

      // The cache is named after the contents, so any change replaces it.
      const files = precacheList(dist);
      const hash = crypto.createHash("sha256");
      for (const f of ["index.html", ...files]) hash.update(f).update(fs.readFileSync(path.join(dist, f)));
      const sw = path.join(dist, "sw.js");
      fs.writeFileSync(
        sw,
        fs
          .readFileSync(sw, "utf8")
          .replace("%VERSION%", hash.digest("hex").slice(0, 12))
          .replace('["%FILES%"]', JSON.stringify(["./", ...files])),
      );

      // GitHub Pages has no rewrites: it serves 404.html for /game, which boots the SPA.
      fs.copyFileSync(path.join(dist, "index.html"), path.join(dist, "404.html"));

      const robots = [
        "User-agent: *",
        "Allow: /",
        "",
        ...(siteUrl ? [`Sitemap: ${siteUrl}/sitemap.xml`, ""] : []),
      ].join("\n");
      fs.writeFileSync(path.join(dist, "robots.txt"), robots);

      if (!siteUrl) return;

      // Only the home page: /game names it as canonical, and Pages serves /game with a 404 status.
      const today = new Date().toISOString().slice(0, 10);
      fs.writeFileSync(
        path.join(dist, "sitemap.xml"),
        `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${siteUrl}/</loc>
    <lastmod>${today}</lastmod>
  </url>
</urlset>
`,
      );
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const siteUrl = (env.VITE_SITE_URL ?? "").replace(/\/$/, "");

  return {
    // Serve from the site URL's path, e.g. /react-spider-solitaire/ on GitHub Pages.
    base: siteUrl ? new URL(`${siteUrl}/`).pathname : "/",
    plugins: [react(), siteFiles(siteUrl)],
    server: {
      port: 3000,
      open: true,
    },
    build: {
      sourcemap: true,
    },
    test: {
      globals: true,
      environment: "jsdom",
      setupFiles: ["./tests/setup.ts"],
      css: true,
      coverage: { include: ["src/**"] },
    },
  };
});
