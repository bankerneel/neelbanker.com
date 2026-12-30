import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: { globalNotFound: true },
  async rewrites() {
    return {
      // The homepage is a self-contained page (public/home/): its own markup, styles and classic scripts,
      // with no React and none of the site-wide CSS. Every other route is untouched.
      beforeFiles: [{ source: "/", destination: "/home/index.html" }],
      afterFiles: [],
      fallback: [],
    };
  },
};

export default nextConfig;
