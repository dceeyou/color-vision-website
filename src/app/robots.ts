import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://colorvision.lk";

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/api/",
          "/wp-admin/",
          "/preview/",
          "/launch",
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
