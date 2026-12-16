import type { HighlightStyleOption } from "@/lib/types/highlightedHeading";

export interface ContactHeroData {
  eyebrow: string;
  headingLine1: string;
  headingLine2: string;
  description: string;
  headingTextBefore?: string;
  highlightedText?: string;
  headingTextAfter?: string;
  highlightStyle?: HighlightStyleOption;
  highlightColor?: string;
  enableUnderline?: boolean;
  underlineColor?: string;
}

export interface ContactInfoData {
  heading: string;
  email: string;
  secondaryEmail?: string;
  phone: string;
  whatsappNumber?: string;
  whatsappUrl: string;
  location: string;
  businessHours?: string;
  linkedinUrl?: string;
  behanceUrl?: string;
  facebookUrl?: string;
  instagramUrl?: string;
  dribbbleUrl?: string;
  websiteUrl?: string;
}

export interface WhatHappensNextStep {
  number: string;
  title: string;
  description: string;
}

export interface WhatHappensNextData {
  heading: string;
  expectedResponseTime?: string;
  steps: WhatHappensNextStep[];
}

export interface ContactFormData {
  heading: string;
  description: string;
  serviceOptions: string[];
  budgetOptions: string[];
  nameLabel?: string;
  emailLabel?: string;
  companyLabel?: string;
  serviceLabel?: string;
  budgetLabel?: string;
  detailsLabel?: string;
  submitButtonLabel?: string;
  successMessage?: string;
  errorMessage?: string;
  recipientEmail?: string;
}

export interface ContactPageData {
  hero: ContactHeroData;
  form: ContactFormData;
  info: ContactInfoData;
  whatHappensNext: WhatHappensNextData;
  seoTitle?: string;
  metaDescription?: string;
}
