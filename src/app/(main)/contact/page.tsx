import type { Metadata } from "next";
import { getContactPage, getServices } from "@/lib/wordpress/api";
import ContactHero from "@/components/contact/ContactHero";
import ContactForm from "@/components/contact/ContactForm";
import ContactInformation from "@/components/contact/ContactInformation";
import WhatHappensNext from "@/components/contact/WhatHappensNext";
import JsonLd from "@/components/seo/JsonLd";
import { getWebPageSchema, getBreadcrumbSchema } from "@/lib/seo/schema";

export async function generateMetadata(): Promise<Metadata> {
  const contactData = await getContactPage();
  const title = contactData.seoTitle || "Contact Color Vision | Start a Project";
  const description =
    contactData.metaDescription ||
    "Have a project in mind? Contact Color Vision to discuss UI/UX design, digital products, brand identity, and creative design services with our studio team.";

  return {
    title: {
      absolute: title,
    },
    description,
    alternates: {
      canonical: "/contact",
    },
    openGraph: {
      title,
      description,
      url: "https://colorvision.lk/contact",
      siteName: "Color Vision",
      type: "website",
      locale: "en_LK",
      images: [
        {
          url: "https://colorvision.lk/og-image.png",
          width: 1200,
          height: 630,
          alt: "Contact Color Vision Creative Design Studio",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["https://colorvision.lk/og-image.png"],
    },
  };
}

export default async function ContactPage() {
  const [contactData, services] = await Promise.all([
    getContactPage(),
    getServices(),
  ]);

  // Dynamically populate form service options from CMS services collection (deduplicated + "Other")
  const baseServiceOptions =
    services.length > 0
      ? Array.from(new Set(services.map((s) => s.name)))
      : contactData.form.serviceOptions;
  const serviceOptionsWithOther = baseServiceOptions.some((opt) => opt.trim().toLowerCase() === "other")
    ? baseServiceOptions
    : [...baseServiceOptions, "Other"];

  const dynamicForm = {
    ...contactData.form,
    serviceOptions: serviceOptionsWithOther,
  };

  const webpageSchema = getWebPageSchema({
    path: "/contact",
    name: "Contact Color Vision | Start a Project",
    description:
      "Have a project in mind? Contact Color Vision to discuss UI/UX design, digital products, brand identity, and creative design services with our studio team.",
  });

  const breadcrumbSchema = getBreadcrumbSchema([
    { name: "Home", url: "/" },
    { name: "Contact", url: "/contact" },
  ]);

  return (
    <main id="main-content" className="relative min-h-screen bg-[#08090D] text-[#F4F2ED] selection:bg-[#FF5108]/20 selection:text-[#FF5108]">
      {/* Route-Specific Structured Data & BreadcrumbList */}
      <JsonLd data={[webpageSchema, breadcrumbSchema]} />

      {/* 1. Contact Hero */}
      <ContactHero data={contactData.hero} />

      {/* 2. Main Two-Column Contact Section */}
      <section
        id="inquiry"
        aria-label="Project Inquiry Form & Studio Information"
        className="relative w-full py-16 sm:py-20 md:py-24 pb-28 sm:pb-36 overflow-hidden"
      >
        {/* Subtle background ambient warmth */}
        <div
          className="pointer-events-none absolute right-0 top-1/3 w-[600px] h-[600px] bg-[radial-gradient(circle,rgba(255,81,8,0.035)_0%,transparent_70%)] blur-3xl"
          aria-hidden="true"
        />

        <div className="w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left Column: Inquiry Form (Desktop 7 Cols) */}
            <div className="lg:col-span-7">
              <ContactForm data={dynamicForm} />
            </div>

            {/* Right Column: Direct Info & Workflow (Desktop 5 Cols) */}
            <div className="lg:col-span-5 space-y-8 lg:sticky lg:top-28">
              <ContactInformation data={contactData.info} />
              <WhatHappensNext data={contactData.whatHappensNext} />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
