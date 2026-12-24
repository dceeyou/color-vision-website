import { Metadata } from "next";
import { notFound } from "next/navigation";
import { draftMode } from "next/headers";
import Link from "next/link";
import { getCaseStudyBySlug, getAllCaseStudySlugs } from "@/lib/wordpress/api";
import ProjectHero from "@/components/case-study/ProjectHero";
import BlockRenderer from "@/components/case-study/BlockRenderer";
import NextProjectNav from "@/components/case-study/NextProjectNav";
import LockedCaseStudy from "@/components/case-study/LockedCaseStudy";
import JsonLd from "@/components/seo/JsonLd";
import { getWebPageSchema, getBreadcrumbSchema } from "@/lib/seo/schema";

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

// Generate static routes for all demo and CMS projects
export async function generateStaticParams() {
  const slugs = await getAllCaseStudySlugs();
  return slugs.map((slug) => ({
    slug,
  }));
}

// Generate SEO and OpenGraph metadata per project
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const draft = await draftMode();
  const project = await getCaseStudyBySlug(slug, draft.isEnabled);

  if (!project) {
    return {
      title: {
        absolute: "Project Not Found — Color Vision",
      },
      description: "The requested project case study could not be located.",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const title = project.seoTitle || `${project.title} — Case Study | Color Vision`;
  const description = project.seoDescription || project.shortDescription;
  const isComingSoon = project.status === "COMING_SOON";
  const canonicalUrl = `/work/${slug}`;
  const productionUrl = `https://colorvision.lk/work/${slug}`;

  const ogImageUrl =
    project.heroImage?.src && !project.heroImage.src.endsWith(".svg")
      ? project.heroImage.src
      : "https://colorvision.lk/og-image.png";

  return {
    title: {
      absolute: title,
    },
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    ...(isComingSoon
      ? {
          robots: {
            index: false,
            follow: false,
          },
        }
      : {}),
    openGraph: {
      title,
      description,
      url: productionUrl,
      siteName: "Color Vision",
      type: "article",
      images: [
        {
          url: ogImageUrl,
          ...(ogImageUrl.endsWith("/og-image.png") ? { width: 1200, height: 630 } : {}),
          alt: project.heroImage?.alt || `${project.title} Case Study`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImageUrl],
    },
  };
}

// Dynamic Case Study Page Template
export default async function CaseStudyPage({ params }: PageProps) {
  const { slug } = await params;
  const draft = await draftMode();
  const project = await getCaseStudyBySlug(slug, draft.isEnabled);

  if (!project) {
    notFound();
  }

  // Intercept Coming Soon case studies
  if (project.status === "COMING_SOON") {
    return <LockedCaseStudy project={project} />;
  }

  const webpageSchema = getWebPageSchema({
    path: `/work/${slug}`,
    name: `${project.title} — Case Study | Color Vision`,
    description: project.shortDescription || project.subtitle || `${project.title} case study at Color Vision.`,
  });

  const isProductDesign =
    slug === "elegant-ai" ||
    slug === "vehicle-service-platform" ||
    /(ui|ux|product|web|app|saas)/i.test(
      `${project.projectType || ""} ${(project.categories || []).join(" ")}`
    );
  const parentService = isProductDesign
    ? { name: "UI/UX & Product Design", url: "/services/ui-ux-product-design" }
    : { name: "Brand Identity & Visual Communication", url: "/services/brand-identity-visual-communication" };

  const breadcrumbSchema = getBreadcrumbSchema([
    { name: "Home", url: "/" },
    { name: "Services", url: "/services" },
    parentService,
    { name: project.title, url: `/work/${slug}` },
  ]);

  return (
    <main id="main-content" className="min-h-screen bg-[#08090D] text-[#F4F2ED] selection:bg-[#FF5108] selection:text-[#08090D]">
      <article>
      {/* Route-Specific Structured Data & BreadcrumbList */}
      <JsonLd data={[webpageSchema, breadcrumbSchema]} />

      {/* Draft Mode Preview Banner */}
      {draft.isEnabled && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[60] max-w-[92vw] rounded-full bg-[#FF5108] text-[#08090D] px-5 py-2 text-center text-xs font-[700] uppercase tracking-wider flex items-center justify-center gap-3 shadow-lg">
          <span>WordPress Preview Mode Active (Viewing Draft Content)</span>
          <Link
            href={`/api/disable-draft?redirect=/work/${slug}`}
            className="underline hover:text-[#F4F2ED] bg-[#08090D] text-[#FF5108] px-2.5 py-0.5 rounded-full transition-colors"
          >
            Exit Preview
          </Link>
        </div>
      )}

      {/* 01. Dynamic Project Hero */}
      <ProjectHero project={project} />

      {/* 02. Flexible Dynamic Section Builder */}
      <BlockRenderer blocks={project.sections} />

      {/* 02.5 Contextual Service Pillar Association */}
      <section className="relative w-full py-12 md:py-16 border-t border-b border-white/[0.08] bg-white/[0.01]">
        <div className="max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#FF5108]">
              STUDIO SPECIALIZATION
            </span>
            <p className="text-[16px] sm:text-[18px] text-[#F4F2ED] font-[600] mt-1">
              Interested in similar outcomes for your business?
            </p>
          </div>
          <Link
            href={parentService.url}
            className="inline-flex items-center gap-2 text-[#FF5108] hover:text-[#F4F2ED] font-mono text-[13px] font-[700] uppercase tracking-[0.12em] transition-colors"
          >
            <span>Explore {parentService.name}</span>
            <span>→</span>
          </Link>
        </div>
      </section>

      {/* 03. Editorial Next Project Transition */}
      <NextProjectNav nextProject={project.nextProject} />
      </article>
    </main>
  );
}
