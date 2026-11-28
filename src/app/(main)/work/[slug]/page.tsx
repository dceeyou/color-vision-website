import { Metadata } from "next";
import { notFound } from "next/navigation";
import { draftMode } from "next/headers";
import Link from "next/link";
import { getCaseStudyBySlug, getAllCaseStudySlugs } from "@/lib/wordpress/api";
import ProjectHero from "@/components/case-study/ProjectHero";
import BlockRenderer from "@/components/case-study/BlockRenderer";
import NextProjectNav from "@/components/case-study/NextProjectNav";
import LockedCaseStudy from "@/components/case-study/LockedCaseStudy";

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
  const project = await getCaseStudyBySlug(slug);

  if (!project) {
    return {
      title: "Project Not Found — Color Vision",
      description: "The requested project case study could not be located.",
    };
  }

  const title = project.seoTitle || `${project.title} — Case Study | Color Vision`;
  const description = project.seoDescription || project.shortDescription;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "article",
      images: project.heroImage?.src ? [{ url: project.heroImage.src }] : [],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: project.heroImage?.src ? [project.heroImage.src] : [],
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

  return (
    <article className="min-h-screen bg-[#08090D] text-[#F4F2ED] selection:bg-[#FF5108] selection:text-[#08090D]">
      {/* Draft Mode Preview Banner */}
      {draft.isEnabled && (
        <div className="sticky top-0 z-50 w-full bg-[#FF5108] text-[#08090D] px-4 py-2 text-center text-xs font-[700] uppercase tracking-wider flex items-center justify-center gap-3">
          <span>WordPress Preview Mode Active (Viewing Draft Content)</span>
          <Link
            href={`/api/disable-draft?redirect=/work/${slug}`}
            className="underline hover:text-white transition-colors"
          >
            Exit Preview
          </Link>
        </div>
      )}

      {/* 01. Dynamic Project Hero */}
      <ProjectHero project={project} />

      {/* 02. Flexible Dynamic Section Builder */}
      <BlockRenderer blocks={project.sections} />

      {/* 03. Editorial Next Project Transition */}
      <NextProjectNav nextProject={project.nextProject} />
    </article>
  );
}
