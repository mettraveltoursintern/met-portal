import path from "node:path";
import type { NextConfig } from "next";

// GitHub Pages serves this repo at /met-portal/, not at the domain
// root, so the build needs a matching basePath/assetPrefix. Only set
// it inside the GitHub Actions build — local dev and other hosts
// (e.g. Vercel) should keep serving from the root.
const isGithubPagesBuild = process.env.GITHUB_PAGES_BUILD === "true";
const repoName = "met-portal";

const nextConfig: NextConfig = {
  /* config options here */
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
