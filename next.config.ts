import path from "node:path";
import type { NextConfig } from "next";

// GitHub Pages serves this repo at /met-portal/, not at the domain
// root, so the build needs a matching basePath/assetPrefix. Only set
// it inside the GitHub Actions build — local dev and other hosts
// (e.g. Vercel) should keep serving from the root.
const isGithubPagesBuild = process.env.GITHUB_PAGES_BUILD === "true";
const repoName = "met-portal";
const mode = process.env.MET_RUNTIME_MODE ?? "demo";
if (mode !== "demo" && mode !== "protected-staging") throw new Error("Invalid MET_RUNTIME_MODE");
if (isGithubPagesBuild && mode !== "demo") throw new Error("Protected staging requires server runtime");

const nextConfig: NextConfig = {
  // Runtime-only route extension: excluded from public demo/static export.
  pageExtensions: mode === "protected-staging" ? ["runtime.ts", "tsx", "ts", "jsx", "js"] : ["tsx", "ts", "jsx", "js"],
  env: { NEXT_PUBLIC_MET_RUNTIME_MODE: mode },
  // Lets phones on the same Wi-Fi use hot reload. Ignored by production builds.
  allowedDevOrigins: ["192.168.*.*"],
  // cacheComponents / partialPrefetching aren't supported with a
  // static export, so they're only enabled outside the Pages build.
  ...(!isGithubPagesBuild && {
    cacheComponents: true,
    partialPrefetching: true,
  }),
  turbopack: {
    root: path.join(__dirname),
  },
  ...(isGithubPagesBuild && {
    output: "export",
    basePath: `/${repoName}`,
    assetPrefix: `/${repoName}/`,
    trailingSlash: true,
    images: { unoptimized: true },
  }),
};

export default nextConfig;
