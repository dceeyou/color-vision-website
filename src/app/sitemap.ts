import { MetadataRoute } from "next";
import { getPublishedCaseStudySlugs } from "@/lib/wordpress/api";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://colorvision.lk")
    .trim()
    .replace(/\/+$/, "");
  const now = new Date();

  // Core canonical site routes
  const routes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/services`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/services/ui-ux-product-design`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/services/brand-identity-visual-communication`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/privacy-policy`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.5,
    },
    {
      url: `${baseUrl}/terms-and-conditions`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.5,
    },
  ];

  // Dynamic project case study routes from WordPress (excluding coming-soon / unpublished)
  try {
    const slugs = await getPublishedCaseStudySlugs();
    const projectRoutes: MetadataRoute.Sitemap = slugs.map((slug) => ({
      url: `${baseUrl}/work/${slug}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    }));

    return [...routes, ...projectRoutes];
  } catch (err) {
    console.error("[Sitemap Generator] Error fetching case study slugs:", err);
    return routes;
  }
}
