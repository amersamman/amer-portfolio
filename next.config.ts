import type { NextConfig } from "next";

// GitHub Pages serves a project site under /<repo>; CI sets this to "/amer-portfolio".
// Left empty, the site builds for the root of a domain (and for local dev).
const basePath = process.env.NEXT_PUBLIC_BASE_PATH?.replace(/\/+$/, "") ?? "";

const nextConfig: NextConfig = {
  // Static HTML export to out/, for GitHub Pages or any static host.
  output: "export",
  basePath,
  poweredByHeader: false,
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
