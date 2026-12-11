import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'export',
  images: { unoptimized: true },
  trailingSlash: true,
  // AGENTS.md is written by hand; stop `next dev` from appending its own blocks to it.
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default nextConfig;
