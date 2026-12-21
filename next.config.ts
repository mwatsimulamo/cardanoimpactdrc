import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    serverActions: {
      // Couverture + jusqu'à deux images inline (data URL) dans le texte riche.
      bodySizeLimit: "16mb",
    },
  },
  // Adresses courtes du rapport de recherche 2026 : /report et /{fr|en}/report.
  async redirects() {
    return [
      { source: "/report", destination: "/en/rapport", permanent: true },
      { source: "/:locale(fr|en)/report", destination: "/:locale/rapport", permanent: true },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
