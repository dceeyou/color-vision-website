import type { HighlightStyleOption } from "@/lib/types/highlightedHeading";

export interface SiteSettings {
  brandName: string;
  tagline: string;
  logoUrl?: string;
  email: string;
  phone?: string;
  whatsappUrl?: string;
  location: string;
  footerDescription: string;
  socialLinks: {
    instagram: string;
    linkedin: string;
    behance: string;
    dribbble: string;
  };
  copyrightText: string;
  footerStatement: string;
}

export interface HeroContent {
  eyebrow: string;
  heading: string;
  highlightedText: string;
  description: string;
  primaryCtaLabel: string;
  primaryCtaUrl: string;
  secondaryCtaLabel: string;
  secondaryCtaUrl: string;
  headingLine1?: string;
  headingLine2?: string;
  headingHighlight?: string;
  headingTextBefore?: string;
  headingTextAfter?: string;
  highlightStyle?: HighlightStyleOption;
  highlightColor?: string;
  enableUnderline?: boolean;
  underlineColor?: string;
}

export interface Stat {
  id: string;
  number: string;
  label: string;
}

export interface Service {
  id: string;
  serviceNumber: string;
  name: string;
  shortDescription: string;
  longDescription: string;
  category: string;
  slug: string;
  deliverables?: string[];
}

export type ProjectAvailabilityStatus = "COMING_SOON";

export interface Project {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  fullDescription: string;
  clientName: string;
  year: string;
  category: string[];
  featuredImage: string | null;
  galleryImages: string[];
  projectUrl: string;
  caseStudyUrl: string;
  servicesUsed: string[];
  featuredProject: boolean;
  status?: "COMING_SOON";
}

export interface ProcessStep {
  id: string;
  stepNumber: string;
  stepLabel: string;
  title: string;
  description: string;
}

export interface AboutContent {
  eyebrow: string;
  heading: string;
  highlightedHeading?: string;
  description: string;
  secondaryDescription: string;
  ctaLabel: string;
  ctaUrl: string;
  headingTextBefore?: string;
  highlightedText?: string;
  headingTextAfter?: string;
  highlightStyle?: HighlightStyleOption;
  highlightColor?: string;
  enableUnderline?: boolean;
  underlineColor?: string;
}

export interface Testimonial {
  id: string;
  clientName: string;
  clientRole: string;
  companyName: string;
  testimonial: string;
  clientPhoto: string | null;
  companyLogo: string | null;
  projectReference?: string;
  projectSlug?: string;
  serviceCategory?: string;
  serviceSlug?: string;
}

export interface ContactContent {
  eyebrow: string;
  heading: string;
  highlightedHeading: string;
  description: string;
  ctaLabel: string;
  email: string;
  phone: string;
  location: string;
  formHeading: string;
  formSuccessMessage: string;
}

export type HomepageSectionType =
  | "hero"
  | "marquee"
  | "services"
  | "work"
  | "process"
  | "about"
  | "testimonials"
  | "faq";

export interface HomepageSection {
  id: string;
  section: HomepageSectionType;
  isEnabled: boolean;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data: Record<string, any>;
}

// Re-export page and component data models for unified Headless CMS access
export type { HighlightedHeadingData, HighlightedHeadingProps, HighlightStyleOption } from "@/lib/types/highlightedHeading";
export type { FAQData, FAQItem } from "@/lib/faq/types";
export type { AboutPageData } from "@/lib/about/types";
export type { ContactPageData } from "@/lib/contact/types";
export type { LegalPageData, LegalSection } from "@/lib/legal/types";
export type { CaseStudyProject, CaseStudyBlock } from "@/lib/types/caseStudy";

