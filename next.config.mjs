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
  async redirects() {
    return [
      {
        source: "/marketplace",
        has: [{ type: "host", value: "7z-magic.com" }],
        destination: "https://nexus.7z-magic.com/",
        permanent: true,
      },
      {
        source: "/marketplace/",
        has: [{ type: "host", value: "7z-magic.com" }],
        destination: "https://nexus.7z-magic.com/",
        permanent: true,
      },
      {
        source: "/learn",
        has: [{ type: "host", value: "7z-magic.com" }],
        destination: "https://nexus.7z-magic.com/student-access",
        permanent: true,
      },
      {
        source: "/learn/:path*",
        has: [{ type: "host", value: "7z-magic.com" }],
        destination: "https://nexus.7z-magic.com/student-access",
        permanent: true,
      },
      {
        source: "/private-access",
        has: [{ type: "host", value: "7z-magic.com" }],
        destination: "https://nexus.7z-magic.com/private-access/",
        permanent: true,
      },
      {
        source: "/private-access/:path*",
        has: [{ type: "host", value: "7z-magic.com" }],
        destination: "https://nexus.7z-magic.com/private-access/",
        permanent: true,
      },
    ];
  },
  async rewrites() {
    return [
      // NEXUS HOST ROUTING (has: host nexus.7z-magic.com)
      // a) https://nexus.7z-magic.com/ -> Marketplace
      {
        source: "/",
        has: [{ type: "host", value: "nexus.7z-magic.com" }],
        destination: "/marketplace/index.html",
      },
      {
        source: "/marketplace",
        has: [{ type: "host", value: "nexus.7z-magic.com" }],
        destination: "/marketplace/index.html",
      },
      {
        source: "/marketplace/",
        has: [{ type: "host", value: "nexus.7z-magic.com" }],
        destination: "/marketplace/index.html",
      },
      {
        source: "/marketplace/:path*",
        has: [{ type: "host", value: "nexus.7z-magic.com" }],
        destination: "/marketplace/:path*",
      },
      {
        source: "/ai-for-engineers",
        has: [{ type: "host", value: "nexus.7z-magic.com" }],
        destination: "/marketplace/ai-for-engineers/index.html",
      },
      {
        source: "/ai-for-engineers/:path*",
        has: [{ type: "host", value: "nexus.7z-magic.com" }],
        destination: "/marketplace/ai-for-engineers/:path*",
      },
      {
        source: "/cinematic-filmmaking-with-ai",
        has: [{ type: "host", value: "nexus.7z-magic.com" }],
        destination: "/marketplace/cinematic-filmmaking-with-ai/index.html",
      },
      {
        source: "/cinematic-filmmaking-with-ai/:path*",
        has: [{ type: "host", value: "nexus.7z-magic.com" }],
        destination: "/marketplace/cinematic-filmmaking-with-ai/:path*",
      },
      {
        source: "/content-creation-monetization",
        has: [{ type: "host", value: "nexus.7z-magic.com" }],
        destination: "/marketplace/content-creation-monetization/index.html",
      },
      {
        source: "/content-creation-monetization/:path*",
        has: [{ type: "host", value: "nexus.7z-magic.com" }],
        destination: "/marketplace/content-creation-monetization/:path*",
      },
      {
        source: "/ai-web-platforms",
        has: [{ type: "host", value: "nexus.7z-magic.com" }],
        destination: "/marketplace/ai-web-platforms/index.html",
      },
      {
        source: "/ai-web-platforms/:path*",
        has: [{ type: "host", value: "nexus.7z-magic.com" }],
        destination: "/marketplace/ai-web-platforms/:path*",
      },
      {
        source: "/ai-foundations-bundle",
        has: [{ type: "host", value: "nexus.7z-magic.com" }],
        destination: "/marketplace/ai-foundations-bundle/index.html",
      },
      {
        source: "/ai-foundations-bundle/:path*",
        has: [{ type: "host", value: "nexus.7z-magic.com" }],
        destination: "/marketplace/ai-foundations-bundle/:path*",
      },
      // b) https://nexus.7z-magic.com/student-access -> Student Academy Portal
      {
        source: "/student-access",
        has: [{ type: "host", value: "nexus.7z-magic.com" }],
        destination: "/learn/index.html",
      },
      {
        source: "/student-access/",
        has: [{ type: "host", value: "nexus.7z-magic.com" }],
        destination: "/learn/index.html",
      },
      {
        source: "/student-access/:path*",
        has: [{ type: "host", value: "nexus.7z-magic.com" }],
        destination: "/learn/index.html",
      },
      // c) https://nexus.7z-magic.com/private-access/ -> Private Client Vault
      {
        source: "/private-access",
        has: [{ type: "host", value: "nexus.7z-magic.com" }],
        destination: "/private-access/index.html",
      },
      {
        source: "/private-access/",
        has: [{ type: "host", value: "nexus.7z-magic.com" }],
        destination: "/private-access/index.html",
      },
      {
        source: "/private-access/:path*",
        has: [{ type: "host", value: "nexus.7z-magic.com" }],
        destination: "/private-access/:path*",
      },
      // d) https://nexus.7z-magic.com/talent-partnership -> Talent Partnership page
      {
        source: "/talent-partnership",
        has: [{ type: "host", value: "nexus.7z-magic.com" }],
        destination: "/talent-partnership/index.html",
      },
      {
        source: "/talent-partnership/",
        has: [{ type: "host", value: "nexus.7z-magic.com" }],
        destination: "/talent-partnership/index.html",
      },

      // 7Z-MAGIC HOST & FALLBACK ROUTING
      {
        source: "/",
        destination: "/agency-home.html",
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
        source: "/student-access",
        destination: "/learn/index.html",
      },
      {
        source: "/student-access/",
        destination: "/learn/index.html",
      },
      {
        source: "/student-access/:path*",
        destination: "/learn/index.html",
      },
      {
        source: "/private-access",
        destination: "/private-access/index.html",
      },
      {
        source: "/private-access/",
        destination: "/private-access/index.html",
      },
      {
        source: "/private-access/:path*",
        destination: "/private-access/:path*",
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
