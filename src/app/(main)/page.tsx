import Hero from "@/components/Hero";
import Marquee from "@/components/Marquee";
import Services from "@/components/Services";
import Work from "@/components/Work";
import Process from "@/components/Process";
import Statement from "@/components/Statement";
import Testimonials from "@/components/Testimonials";
import FAQSection from "@/components/home/FAQSection";
import ContinuousBackground from "@/components/ContinuousBackground";
import { HeroContent } from "@/lib/wordpress/types";
import { 
  getHero, 
  getAbout, 
  getServices, 
  getProjects, 
  getProcessSteps, 
  getTestimonials, 
  getFAQ,
  getHomepageSections 
} from "@/lib/wordpress/api";

export default async function Home() {
  const [sections, hero, about, services, projects, processSteps, testimonials, faq] = await Promise.all([
    getHomepageSections(),
    getHero(),
    getAbout(),
    getServices(),
    getProjects(),
    getProcessSteps(),
    getTestimonials(),
    getFAQ()
  ]);

  const activeSections = sections.filter((s) => s.isEnabled !== false);

  return (
    <main className="flex flex-col relative w-full overflow-hidden">
      <ContinuousBackground />
      {activeSections.map((sec) => {
        switch (sec.section) {
          case "hero": {
            const d = sec.data || {};
            const mergedHero: HeroContent = {
              ...hero,
              ...(d.eyebrow ? { eyebrow: d.eyebrow } : {}),
              headingLine1: d.headingLine1 || hero.headingLine1 || "WE TRANSFORM",
              headingLine2: d.headingLine2 || hero.headingLine2 || "IDEAS INTO",
              headingHighlight: d.headingHighlight || hero.headingHighlight || "EXPERIENCES.",
              highlightedText: d.headingHighlight || hero.highlightedText || "into meaningful experiences.",
              heading: [d.headingLine1 || hero.headingLine1, d.headingLine2 || hero.headingLine2].filter(Boolean).join(" "),
              ...(d.description ? { description: d.description } : {}),
              ...(d.primaryCtaLabel ? { primaryCtaLabel: d.primaryCtaLabel } : {}),
              ...(d.primaryCtaUrl ? { primaryCtaUrl: d.primaryCtaUrl } : {}),
              ...(d.secondaryCtaLabel ? { secondaryCtaLabel: d.secondaryCtaLabel } : {}),
              ...(d.secondaryCtaUrl ? { secondaryCtaUrl: d.secondaryCtaUrl } : {}),
            };
            return <Hero key={sec.id || "hero"} hero={mergedHero} />;
          }
          case "marquee":
            return <Marquee key={sec.id || "marquee"} text={sec.data?.text} />;
          case "services":
            return <Services key={sec.id || "services"} services={services} />;
          case "work":
            return <Work key={sec.id || "work"} projects={projects} />;
          case "process":
            return <Process key={sec.id || "process"} steps={processSteps} />;
          case "about": {
            const d = sec.data || {};
            const mergedAbout = {
              ...about,
              ...(d.eyebrow ? { eyebrow: d.eyebrow } : {}),
              ...(d.heading ? { heading: d.heading } : {}),
              ...(d.description ? { description: d.description } : {}),
              ...(d.secondaryDescription ? { secondaryDescription: d.secondaryDescription } : {}),
              ...(d.ctaLabel ? { ctaLabel: d.ctaLabel } : {}),
              ...(d.ctaUrl ? { ctaUrl: d.ctaUrl } : {}),
            };
            return <Statement key={sec.id || "about"} about={mergedAbout} />;
          }
          case "testimonials":
            return <Testimonials key={sec.id || "testimonials"} testimonials={testimonials} />;
          case "faq":
            return <FAQSection key={sec.id || "faq"} data={faq} />;
          default:
            return null;
        }
      })}
    </main>
  );
}
