import type { NextConfig } from "next";

const basePath = process.env.NEXT_BASE_PATH || "";

const config: NextConfig = {
  basePath,
  distDir: process.env.NEXT_DIST_DIR || ".next",
  // @adtrue/css dist is copied to public/adtrue-ui; tell the components (icon sprite) where it is served.
  // Import only the components a page uses (the barrel would otherwise pull every client component,
  // and with them @adtrue/js, into each page).
  experimental: { optimizePackageImports: ["@adtrue/react"] },
  env: { ADTRUE_UI_BASE: `${basePath}/adtrue-ui` },
};

export default config;
