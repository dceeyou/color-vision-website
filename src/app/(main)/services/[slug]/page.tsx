import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getServicePillarPage, getAllServiceSlugs, getProjects } from "@/lib/wordpress/api";
import { Project } from "@/lib/wordpress/types";
import { ServiceProjectPreview } from "@/lib/services/types";
import ServiceHero from "@/components/services/ServiceHero";
import CapabilityGrid from "@/components/services/CapabilityGrid";
import IndustryExperience from "@/components/services/IndustryExperience";
import StartupSupport from "@/components/services/StartupSupport";
import PillarProjects from "@/components/services/PillarProjects";
import ServiceApproach from "@/components/services/ServiceApproach";
import ServiceFinalCTA from "@/components/services/ServiceFinalCTA";
import JsonLd from "@/components/seo/JsonLd";
import { getWebPageSchema, getBreadcrumbSchema } from "@/lib/seo/schema";

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

function projectMatchesPillar(project: Project, slug: string): boolean {
  const haystack = [
    project.slug,
    ...(Array.isArray(project.category) ? project.category : [project.category]),
    ...(project.servicesUsed || []),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  if (slug === "ui-ux-product-design") {
    return /(ui\/ux|ui-ux|ux|product|digital|web|mobile|app|artificial intelligence|interface|elegant-ai|vehicle-service)/.test(
      haystack
    );
  }

  if (slug === "brand-identity-visual-communication") {
    return /(brand|branding|identity|packaging|graphic|visual|logo|social|signage|cr-cricket|goodly)/.test(
      haystack
    );
  }

  return false;
}

function toProjectPreview(project: Project): ServiceProjectPreview {
  const cats = Array.isArray(project.category) ? project.category : [project.category].filter(Boolean);
  const conciseCategory = cats[2] || cats[0] || "Design";

  return {
    slug: project.slug,
    title: project.title,
    category: conciseCategory,
    shortDescription: project.shortDescription,
    clientName: project.clientName,
    year: project.year,
    featuredImageUrl: project.featuredImage || undefined,
  };
}

export async function generateStaticParams() {
  const slugs = await getAllServiceSlugs();
  return slugs.map((slug) => ({
    slug,
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const data = await getServicePillarPage(slug);

  if (!data) {
    return {
      title: "Service Not Found — Color Vision",
      description: "The requested design service could not be located.",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const canonicalUrl = `/services/${slug}`;
  const productionUrl = `https://colorvision.lk/services/${slug}`;

  return {
    title: {
      absolute: data.metaTitle,
    },
    description: data.metaDescription,
    keywords: data.keywords,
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
          alt: `${data.title} — Color Vision`,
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

export default async function ServicePillarPage({ params }: PageProps) {
  const { slug } = await params;
  const [data, allProjects] = await Promise.all([
    getServicePillarPage(slug),
    getProjects(),
  ]);

  if (!data) {
    notFound();
  }

  // Filter published portfolio projects matching this pillar (strictly excluding COMING_SOON)
  const publishedMatchingProjects = allProjects
    .filter((p) => p.status !== "COMING_SOON" && projectMatchesPillar(p, slug))
    .map(toProjectPreview);

  // Respect WordPress published projects when CMS is active; only show local fallback previews in explicit mock mode
  const resolvedProjects: ServiceProjectPreview[] = [...publishedMatchingProjects];
  if (
    resolvedProjects.length === 0 &&
    process.env.NEXT_PUBLIC_WORDPRESS_MOCK_MODE === "true"
  ) {
    for (const fallbackProj of data.projects) {
      if (resolvedProjects.length >= 3) break;
      resolvedProjects.push(fallbackProj);
    }
  }

  const selectedWorkProjects = resolvedProjects.slice(0, 3);

  const webpageSchema = getWebPageSchema({
    path: `/services/${slug}`,
    name: data.metaTitle,
    description: data.metaDescription,
  });

  const breadcrumbsSchema = getBreadcrumbSchema([
    { name: "Home", url: "/" },
    { name: "Services", url: "/services" },
    { name: data.title, url: `/services/${slug}` },
  ]);

  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `https://colorvision.lk/services/${slug}#service`,
    name: data.title,
    description: data.metaDescription,
    provider: {
      "@id": "https://colorvision.lk/#organization",
    },
    serviceType: data.title,
    areaServed: [
      {
        "@type": "Country",
        name: "Sri Lanka",
      },
      "Worldwide",
    ],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: `${data.title} Capabilities`,
      itemListElement: data.capabilities.slice(0, 6).map((cap) => ({
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: cap.title,
          description: cap.description,
        },
      })),
    },
  };

  return (
    <main id="main-content" className="w-full min-h-screen bg-[#08090D] text-[#F4F2ED]">
      <JsonLd data={webpageSchema} />
      <JsonLd data={breadcrumbsSchema} />
      <JsonLd data={serviceSchema} />

      {/* Section 01 — Hero */}
      <ServiceHero
        badge={data.badge}
        pillarNumber={data.pillarNumber}
        h1={data.h1}
        h1Highlight={data.h1Highlight}
        h1Sub={data.h1Sub}
        primaryCtaLabel={data.heroPrimaryCtaLabel}
        primaryCtaUrl="/contact"
        secondaryCtaLabel={
          selectedWorkProjects.length > 0
            ? data.heroSecondaryCtaLabel
            : "Explore Capabilities"
        }
        secondaryCtaUrl={
          selectedWorkProjects.length > 0 ? "#selected-work" : "#capabilities"
        }
      />

      {/* Section 02 — Our Capabilities */}
      <CapabilityGrid
        eyebrow={data.capabilitiesEyebrow}
        heading={data.capabilitiesHeading}
        capabilities={data.capabilities}
      />

      {/* Section 03 — Industry Experience (UI/UX & Product Design) */}
      {data.industryExperience && (
        <IndustryExperience data={data.industryExperience} />
      )}

      {/* Section 04 — Startups & MVP Support (UI/UX & Product Design) */}
      {data.startupSupport && <StartupSupport data={data.startupSupport} />}

      {/* Selected Work */}
      <PillarProjects
        heading={data.projectsHeading}
        intro={data.projectsIntro}
        projects={selectedWorkProjects}
      />

      {/* Section 04 — Our Approach */}
      <ServiceApproach
        eyebrow={data.approachEyebrow}
        heading={data.approachHeading}
        description={data.approachDescription}
      />

      {/* Section 05 — Final CTA */}
      <ServiceFinalCTA
        heading={data.finalCtaHeading}
        description={data.finalCtaDescription}
        ctaLabel={data.finalCtaLabel}
        ctaUrl="/contact"
      />
    </main>
  );
}
