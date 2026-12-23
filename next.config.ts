import type { NextConfig } from "next";

/**
 * STATIC_EXPORT=1 (GitHub Pages workflow / `npm run build:static`) writes a fully static site to `out/`.
 * Without it the default Next output is used (Vercel / `next start`). The page uses no request-time APIs, so both
 * modes prerender everything. Cache Components is left off: it rejects the `force-static` config the generated
 * icon/OG/robots/sitemap routes need for static export, and offers nothing to a page with no dynamic data.
 */
const isStaticExport = process.env.STATIC_EXPORT === "1";
/** `@content` is `src/data/content.json`; `CONTENT_FIXTURE=src/data/fixtures/content.max.json` builds the site from a fixture. */
const contentSource = process.env.CONTENT_FIXTURE || "./src/data/content.json";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  ...(isStaticExport ? { output: "export" as const, images: { unoptimized: true } } : {}),
  turbopack: {
    resolveAlias: { "@content": contentSource.startsWith(".") ? contentSource : `./${contentSource}` },
    rules: {
      // Tailwind v4 processes the global stylesheet only. CSS Modules must stay modules: running them through the loader
      // with `as: "*.css"` turns every *.module.css into plain global CSS (unhashed selectors, empty imports).
      "*.css": {
        condition: { all: [{ not: "foreign" }, { not: { path: /\.module\.css$/ } }] },
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
