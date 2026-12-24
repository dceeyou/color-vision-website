import type { Metadata } from "next";
import { draftMode } from "next/headers";
import Link from "next/link";
import Hero from "@/components/Hero";
import Marquee from "@/components/Marquee";
import Services from "@/components/Services";
import Work from "@/components/Work";
import Process from "@/components/Process";
import Statement from "@/components/Statement";
import Testimonials from "@/components/Testimonials";
import FAQSection from "@/components/home/FAQSection";
import ContinuousBackground from "@/components/ContinuousBackground";
import JsonLd from "@/components/seo/JsonLd";
import { getWebPageSchema } from "@/lib/seo/schema";
import { HeroContent } from "@/lib/wordpress/types";
import { 
  getHero, 
  getAbout, 
  getServices, 
  getProjects, 
  getProcessSteps, 
  getTestimonials, 
  getFAQ,
  getHomepageSections,
  isVerifiedTestimonial
} from "@/lib/wordpress/api";

export const metadata: Metadata = {
  title: {
    absolute: "Color Vision — Creative Design Team | UI/UX & Brand Identity",
  },
  description:
    "Color Vision is a creative design team in Sri Lanka, combining human creativity and AI-powered workflows across UI/UX design, digital products, brand identity, and visual communication.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Color Vision — Creative Design Team | UI/UX & Brand Identity",
    description:
      "Color Vision is a creative design team in Sri Lanka, combining human creativity and AI-powered workflows across UI/UX design, digital products, brand identity, and visual communication.",
    url: "https://colorvision.lk/",
    siteName: "Color Vision",
    type: "website",
    locale: "en_LK",
    images: [
      {
        url: "https://colorvision.lk/og-image.png",
        width: 1200,
        height: 630,
        alt: "Color Vision — Creative Design Team",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Color Vision — Creative Design Team | UI/UX & Brand Identity",
    description:
      "Color Vision is a creative design team in Sri Lanka, combining human creativity and AI-powered workflows across UI/UX design, digital products, brand identity, and visual communication.",
    images: ["https://colorvision.lk/og-image.png"],
  },
};

export default async function Home() {
  const draft = await draftMode();
  const isDraft = draft.isEnabled;

  const [sections, hero, about, services, projects, processSteps, testimonials, faq] = await Promise.all([
    getHomepageSections(isDraft),
    getHero(isDraft),
    getAbout(),
    getServices(),
    getProjects(),
    getProcessSteps(),
    getTestimonials(),
    getFAQ()
  ]);

  const activeSections = sections.filter((s) => s.isEnabled !== false);

  const webpageSchema = getWebPageSchema({
    path: "/",
    name: "Color Vision — Creative Design Team | UI/UX & Brand Identity",
    description:
      "Color Vision is a creative design team in Sri Lanka, combining human creativity and AI-powered workflows across UI/UX design, digital products, brand identity, and visual communication.",
  });

  return (
    <main id="main-content" className="flex flex-col relative w-full overflow-hidden">
      {/* Draft Mode Preview Banner */}
      {isDraft && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[60] max-w-[92vw] rounded-full bg-[#FF5108] text-[#08090D] px-5 py-2 text-center text-xs font-[700] uppercase tracking-wider flex items-center justify-center gap-3 shadow-lg">
          <span>WordPress Preview Mode Active (Homepage Live Check)</span>
          <Link
            href="/api/disable-draft?redirect=/"
            className="underline hover:text-[#F4F2ED] bg-[#08090D] text-[#FF5108] px-2.5 py-0.5 rounded-full transition-colors"
          >
            Exit Preview
          </Link>
        </div>
      )}
      {/* Route-Specific Structured Data */}
      <JsonLd data={webpageSchema} />
      <ContinuousBackground />
      {activeSections.map((sec) => {
        switch (sec.section) {
          case "hero": {
            const d = sec.data || {};
            const rawSecUrl = d.secondaryCtaUrl || hero.secondaryCtaUrl;
            const sanitizedSecUrl = rawSecUrl === "/contact-us" ? "/contact" : rawSecUrl;
            const mergedHero: HeroContent = {
              ...hero,
              ...(d.eyebrow ? { eyebrow: d.eyebrow } : {}),
              headingLine1: d.headingLine1 || hero.headingLine1 || "WE TRANSFORM",
              headingLine2: d.headingLine2 || hero.headingLine2 || "IDEAS INTO",
              headingHighlight: d.headingHighlight || hero.headingHighlight || "EXPERIENCES.",
              highlightedText: d.highlightedText || d.headingHighlight || hero.highlightedText || "into meaningful experiences.",
              headingTextBefore: d.headingTextBefore || hero.headingTextBefore,
              headingTextAfter: d.headingTextAfter || hero.headingTextAfter,
              highlightStyle: d.highlightStyle || hero.highlightStyle,
              highlightColor: d.highlightColor || hero.highlightColor,
              enableUnderline: (d.highlightStyle || hero.highlightStyle) === "text-color-underline",
              underlineColor: d.underlineColor || hero.underlineColor,
              heading: [d.headingLine1 || hero.headingLine1, d.headingLine2 || hero.headingLine2].filter(Boolean).join(" "),
              ...(d.description ? { description: d.description } : {}),
              ...(d.primaryCtaLabel ? { primaryCtaLabel: d.primaryCtaLabel } : {}),
              ...(d.primaryCtaUrl ? { primaryCtaUrl: d.primaryCtaUrl } : {}),
              ...(d.secondaryCtaLabel ? { secondaryCtaLabel: d.secondaryCtaLabel } : {}),
              ...(sanitizedSecUrl ? { secondaryCtaUrl: sanitizedSecUrl } : {}),
            };
            return <Hero key={sec.id || "hero"} hero={mergedHero} />;
          }
          case "marquee":
            return <Marquee key={sec.id || "marquee"} text={sec.data?.text} />;
          case "services": {
            const d = sec.data || {};
            return (
              <Services
                key={sec.id || "services"}
                eyebrow={d.eyebrow || "WHAT WE DO"}
                heading={d.heading || "Capabilities built for clarity and impact."}
                headingTextBefore={d.headingTextBefore || "Capabilities built for"}
                highlightedText={d.highlightedText || "clarity and impact."}
                headingTextAfter={d.headingTextAfter}
                highlightStyle={d.highlightStyle}
                highlightColor={d.highlightColor}
                enableUnderline={d.enableUnderline}
                underlineColor={d.underlineColor}
                description={
                  d.description ||
                  "We bring brands and digital experiences to life through thoughtful product design and distinctive visual identities. Every solution is shaped around your goals, your audience and the value you want to create."
                }
                ctaLabel={d.ctaLabel || "EXPLORE ALL SERVICES"}
                ctaUrl={d.ctaUrl || "/services"}
                services={services}
              />
            );
          }
          case "work": {
            const d = sec.data || {};
            return (
              <Work
                key={sec.id || "work"}
                eyebrow={d.eyebrow}
                heading={d.heading}
                headingTextBefore={d.headingTextBefore}
                highlightedText={d.highlightedText}
                headingTextAfter={d.headingTextAfter}
                highlightStyle={d.highlightStyle}
                highlightColor={d.highlightColor}
                enableUnderline={d.enableUnderline}
                underlineColor={d.underlineColor}
                description={d.description}
                ctaLabel={d.ctaLabel}
                ctaUrl={d.ctaUrl}
                projects={projects}
              />
            );
          }
          case "process": {
            const d = sec.data || {};
            return (
              <Process
                key={sec.id || "process"}
                eyebrow={d.eyebrow}
                heading={d.heading}
                headingTextBefore={d.headingTextBefore}
                highlightedText={d.highlightedText}
                headingTextAfter={d.headingTextAfter}
                highlightStyle={d.highlightStyle}
                highlightColor={d.highlightColor}
                enableUnderline={d.enableUnderline}
                underlineColor={d.underlineColor}
                description={d.description}
                steps={processSteps}
              />
            );
          }
          case "about": {
            const d = sec.data || {};
            const mergedAbout = {
              ...about,
              ...(d.eyebrow ? { eyebrow: d.eyebrow } : {}),
              ...(d.heading ? { heading: d.heading } : {}),
              headingTextBefore: d.headingTextBefore,
              highlightedText: d.highlightedText,
              headingTextAfter: d.headingTextAfter,
              highlightStyle: d.highlightStyle,
              highlightColor: d.highlightColor,
              enableUnderline: d.enableUnderline,
              underlineColor: d.underlineColor,
              ...(d.description ? { description: d.description } : {}),
              ...(d.secondaryDescription ? { secondaryDescription: d.secondaryDescription } : {}),
              ...(d.ctaLabel ? { ctaLabel: d.ctaLabel } : {}),
              ...(d.ctaUrl ? { ctaUrl: d.ctaUrl } : {}),
            };
            return <Statement key={sec.id || "about"} about={mergedAbout} />;
          }
          case "testimonials": {
            const d = sec.data || {};
            const verifiedTestimonials = testimonials.filter(isVerifiedTestimonial);
            if (verifiedTestimonials.length === 0) {
              return null;
            }
            return (
              <Testimonials
                key={sec.id || "testimonials"}
                eyebrow={d.eyebrow}
                heading={d.heading}
                headingTextBefore={d.headingTextBefore}
                highlightedText={d.highlightedText}
                headingTextAfter={d.headingTextAfter}
                highlightStyle={d.highlightStyle}
                highlightColor={d.highlightColor}
                enableUnderline={d.enableUnderline}
                underlineColor={d.underlineColor}
                description={d.description}
                testimonials={verifiedTestimonials}
              />
            );
          }
          case "faq": {
            const d = sec.data || {};
            const mergedFaq = {
              ...faq,
              ...(d.eyebrow ? { eyebrow: d.eyebrow } : {}),
              ...(d.heading ? { heading: d.heading } : {}),
              headingTextBefore: d.headingTextBefore,
              highlightedText: d.highlightedText,
              headingTextAfter: d.headingTextAfter,
              highlightStyle: d.highlightStyle,
              highlightColor: d.highlightColor,
              enableUnderline: d.enableUnderline,
              underlineColor: d.underlineColor,
              ...(d.description ? { description: d.description } : {}),
            };
            return <FAQSection key={sec.id || "faq"} data={mergedFaq} />;
          }
          default:
            return null;
        }
      })}
    </main>
  );
}
