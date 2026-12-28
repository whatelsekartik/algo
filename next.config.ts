import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow the Arena live-preview proxy host to load Next.js dev resources
  // (HMR + client chunks); without this the preview blocks them cross-origin.
  allowedDevOrigins: ["*.e2b.app"],
};

export default nextConfig;
