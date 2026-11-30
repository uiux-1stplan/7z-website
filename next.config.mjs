import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  webpack: (config) => {
    config.resolve.alias["@"] = path.resolve(__dirname);
    return config;
  },
  async rewrites() {
    return [
      {
        source: "/",
        destination: "/index.html",
      },
      {
        source: "/marketplace",
        destination: "/marketplace/index.html",
      },
      {
        source: "/marketplace/",
        destination: "/marketplace/index.html",
      },
      {
        source: "/talent-partnership",
        destination: "/talent-partnership/index.html",
      },
      {
        source: "/talent-partnership/",
        destination: "/talent-partnership/index.html",
      },
      {
        source: "/about",
        destination: "/about/index.html",
      },
      {
        source: "/services",
        destination: "/services/index.html",
      },
      {
        source: "/founders",
        destination: "/founders/index.html",
      },
      {
        source: "/partners",
        destination: "/partners/index.html",
      },
      {
        source: "/contact",
        destination: "/contact/index.html",
      },
      {
        source: "/websites",
        destination: "/websites/index.html",
      },
      {
        source: "/learn",
        destination: "/learn/index.html",
      },
      {
        source: "/learn/",
        destination: "/learn/index.html",
      },
    ];
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
};

export default nextConfig;
