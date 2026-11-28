import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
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
      // LocalWP & Local Development Domains
      {
        protocol: "http",
        hostname: "localhost",
        port: "*",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "localhost",
        port: "*",
        pathname: "/**",
      },
      {
        protocol: "http",
        hostname: "127.0.0.1",
        port: "*",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "127.0.0.1",
        port: "*",
        pathname: "/**",
      },
      {
        protocol: "http",
        hostname: "*.local",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "*.local",
        pathname: "/**",
      },
      {
        protocol: "http",
        hostname: "colorvision.local",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "colorvision.local",
        pathname: "/**",
      },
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
};

export default nextConfig;
