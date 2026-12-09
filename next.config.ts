import type { NextConfig } from 'next';
const exportPreview = process.env.STATIC_PREVIEW === '1';
const config: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  experimental: { cpus: 2 },
  ...(exportPreview
    ? { output: 'export' as const, trailingSlash: true, images: { unoptimized: true } }
    : {}),
};
export default config;
