import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Do NOT use output: "export" for dynamic routes (SSR pages)  // output: "export",

  reactStrictMode: true,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.supabase.co",
      },
      {
        protocol: "https",
        hostname: "**.supabase.in",
      },
    ],  },
};

export default nextConfig;
