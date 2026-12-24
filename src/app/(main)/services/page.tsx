import { Metadata } from "next";
import { getServicesHubPage } from "@/lib/wordpress/api";
import ServicesHubOverview from "@/components/services/ServicesHubOverview";
import JsonLd from "@/components/seo/JsonLd";
import { getWebPageSchema, getBreadcrumbSchema } from "@/lib/seo/schema";

export async function generateMetadata(): Promise<Metadata> {
  const data = await getServicesHubPage();
  const canonicalUrl = "/services";
  const productionUrl = "https://colorvision.lk/services";

  return {
    title: {
      absolute: data.metaTitle,
    },
    description: data.metaDescription,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: data.metaTitle,
      description: data.metaDescription,
      url: productionUrl,
      siteName: "Color Vision",
      type: "website",
      images: [
        {
          url: "https://colorvision.lk/og-image.png",
          width: 1200,
          height: 630,
          alt: "Color Vision Design Services",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: data.metaTitle,
      description: data.metaDescription,
      images: ["https://colorvision.lk/og-image.png"],
    },
  };
}

export default async function ServicesPage() {
  const data = await getServicesHubPage();

  const webpageSchema = getWebPageSchema({
    path: "/services",
    name: data.metaTitle,
    description: data.metaDescription,
  });

  const breadcrumbsSchema = getBreadcrumbSchema([
    { name: "Home", url: "/" },
    { name: "Services", url: "/services" },
  ]);

  return (
    <main id="main-content" className="w-full min-h-screen bg-[#08090D]">
      <JsonLd data={webpageSchema} />
      <JsonLd data={breadcrumbsSchema} />
      <ServicesHubOverview data={data} />
    </main>
  );
}
