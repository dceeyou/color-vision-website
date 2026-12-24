import type { Metadata } from "next";
import { getAboutPage, getProcessSteps } from "@/lib/wordpress/api";
import AboutHero from "@/components/about/AboutHero";
import StudioStory from "@/components/about/StudioStory";
import StudioPhilosophy from "@/components/about/StudioPhilosophy";
import FounderProfile from "@/components/about/FounderProfile";
import FounderQuote from "@/components/about/FounderQuote";
import ExpertiseGrid from "@/components/about/ExpertiseGrid";
import Process from "@/components/Process";
import AboutCTA from "@/components/about/AboutCTA";
import JsonLd from "@/components/seo/JsonLd";
import { getWebPageSchema, getBreadcrumbSchema } from "@/lib/seo/schema";

export const metadata: Metadata = {
  title: "About Us — Creative Design Team & Founder",
  description:
    "Discover Color Vision, a professional creative design team founded by Dilshan Udawatta. Explore our philosophy of human creativity and AI-powered efficiency, and our intentional approach to digital products and brand identity.",
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    title: "About Us — Creative Design Team & Founder | Color Vision",
    description:
      "Discover Color Vision, a professional creative design team founded by Dilshan Udawatta. Explore our philosophy of human creativity and AI-powered efficiency, and our intentional approach to digital products and brand identity.",
    url: "https://colorvision.lk/about",
    siteName: "Color Vision",
    type: "website",
    locale: "en_LK",
    images: [
      {
        url: "https://colorvision.lk/og-image.png",
        width: 1200,
        height: 630,
        alt: "About Color Vision Creative Design Team",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "About Us — Creative Design Team & Founder | Color Vision",
    description:
      "Discover Color Vision, a professional creative design team founded by Dilshan Udawatta. Explore our philosophy of human creativity and AI-powered efficiency, and our intentional approach to digital products and brand identity.",
    images: ["https://colorvision.lk/og-image.png"],
  },
};

export default async function AboutPage() {
  const [aboutData, processSteps] = await Promise.all([
    getAboutPage(),
    getProcessSteps(),
  ]);

  const webpageSchema = getWebPageSchema({
    path: "/about",
    name: "About Us — Creative Design Team & Founder | Color Vision",
    description:
      "Discover Color Vision, a professional creative design team founded by Dilshan Udawatta. Explore our philosophy of human creativity and AI-powered efficiency, and our intentional approach to digital products and brand identity.",
  });

  const breadcrumbSchema = getBreadcrumbSchema([
    { name: "Home", url: "/" },
    { name: "About", url: "/about" },
  ]);

  return (
    <main id="main-content" className="relative min-h-screen bg-[#08090D] text-[#F4F2ED] selection:bg-[#FF5108]/20 selection:text-[#FF5108]">
      {/* Route-Specific Structured Data & BreadcrumbList */}
      <JsonLd data={[webpageSchema, breadcrumbSchema]} />

      {/* 1. Hero */}
      <AboutHero data={aboutData.hero} />

      {/* 2. Our Story */}
      <StudioStory data={aboutData.story} />

      {/* 3. Our Philosophy */}
      <StudioPhilosophy data={aboutData.philosophy} />

      {/* 4. Founder Profile — Main Feature */}
      <FounderProfile data={aboutData.founder} />

      {/* 5. Founder's Design Philosophy Quote */}
      <FounderQuote data={aboutData.founderQuote} />

      {/* 6. What We Do / Expertise */}
      <ExpertiseGrid data={aboutData.expertise} />

      {/* 7. How We Work / Process (Dynamic CMS Process Steps) */}
      <Process steps={processSteps} />

      {/* 8. Closing Call to Action */}
      <AboutCTA data={aboutData.cta} />
    </main>
  );
}
