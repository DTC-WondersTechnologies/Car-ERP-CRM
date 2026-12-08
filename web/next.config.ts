import type { NextConfig } from "next";

// GitHub Pages serves the project from https://<owner>.github.io/<repo>/.
// The workflow sets these env vars before building; local builds stay at "/".
const isPages = process.env.GITHUB_PAGES === "true";
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  productionBrowserSourceMaps: false,
  ...(isPages
    ? {
        output: "export" as const,
        trailingSlash: true,
        basePath,
        images: { unoptimized: true },
      }
    : {}),
};

export default nextConfig;
