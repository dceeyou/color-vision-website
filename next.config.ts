import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

function resolveOrigin(rawUrl: string | undefined, fallback: string): string {
  try {
    return new URL((rawUrl || fallback).trim()).origin;
  } catch {
    return fallback;
  }
}

const cmsOrigin = resolveOrigin(process.env.NEXT_PUBLIC_WORDPRESS_URL, "https://cms.colorvision.lk");
const connectSrcList = [
  "'self'",
  cmsOrigin,
  "https://www.googletagmanager.com",
  "https://tagmanager.google.com",
  "https://*.google-analytics.com",
  "https://*.analytics.google.com",
  ...(isDev ? ["http://colorvision.local", "http://localhost:3000"] : []),
].filter((v, i, arr) => arr.indexOf(v) === i);

const devRemotePatterns: NonNullable<NextConfig["images"]>["remotePatterns"] = isDev
  ? [
      // LocalWP & Local Development Domains (dev only)
      { protocol: "http", hostname: "localhost", port: "*", pathname: "/**" },
      { protocol: "https", hostname: "localhost", port: "*", pathname: "/**" },
      { protocol: "http", hostname: "127.0.0.1", port: "*", pathname: "/**" },
      { protocol: "https", hostname: "127.0.0.1", port: "*", pathname: "/**" },
      { protocol: "http", hostname: "*.local", pathname: "/**" },
      { protocol: "https", hostname: "*.local", pathname: "/**" },
      { protocol: "http", hostname: "colorvision.local", pathname: "/**" },
      { protocol: "https", hostname: "colorvision.local", pathname: "/**" },
    ]
  : [];

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 2592000,
    remotePatterns: [
      // Production CMS & Frontend Domains
      {
        protocol: "https",
        hostname: "cms.colorvision.lk",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "colorvision.lk",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "*.colorvision.lk",
        pathname: "/**",
      },
      ...devRemotePatterns,
      // External Media Hosts
      {
        protocol: "https",
        hostname: "secure.gravatar.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
    ],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "X-DNS-Prefetch-Control",
            value: "on",
          },
          {
            key: "X-Frame-Options",
            value: "SAMEORIGIN",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=31536000; includeSubDomains",
          },
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com https://tagmanager.google.com",
              "style-src 'self' 'unsafe-inline' https://tagmanager.google.com",
              "img-src 'self' data: blob: https:",
              "font-src 'self' data:",
              `connect-src ${connectSrcList.join(" ")}`,
              "frame-src 'self' https://www.googletagmanager.com https://tagmanager.google.com",
              "frame-ancestors 'self'",
              "base-uri 'self'",
              "form-action 'self'",
            ].join("; "),
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/contact-us",
        destination: "/contact",
        permanent: true,
      },
      {
        source: "/main-website-page",
        destination: "/",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
