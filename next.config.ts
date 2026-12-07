import path from "node:path";
import type { NextConfig } from "next";

// Vercel server runtime: authentication requires dynamic request cookies.
// Disable the old static-export and experimental cache settings.
const nextConfig: NextConfig = {turbopack:{root:path.join(__dirname)}};
export default nextConfig;
