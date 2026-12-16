export interface CapabilityItem {
  id: string;
  number?: string;
  title: string;
  tagline?: string;
  description: string;
  deliverables?: string[];
  bestFor?: string;
}

export interface SoftwareTool {
  name: string;
  platformCategory: string; // e.g. "Interface & Systems" or "Vector & Identity"
  description: string;
  capabilities: string[];
}

export interface AIEfficiencyPoint {
  stage: string;
  aiAssistance: string;
  humanExpertise: string;
}

export interface MethodologyStage {
  number: string; // "01", "02", etc.
  name: string; // "DISCOVER", "DEFINE", "DESIGN", "REFINE", "DELIVER"
  title: string;
  description: string;
  activities: string[];
  clientCollaboration: string;
}

export interface ClientScopeItem {
  tier: string; // "Startups & MVPs", "Growing Businesses", "Established Companies"
  focus: string;
  typicalNeeds: string[];
  outcomes: string;
}

export interface ServiceFAQ {
  question: string;
  answer: string;
}

export interface ServiceProjectPreview {
  slug: string;
  title: string;
  category: string;
  shortDescription: string;
  clientName: string;
  year: string;
  featuredImageUrl?: string;
  liveUrl?: string;
}

export interface CrossPillarCTA {
  slug: string;
  title: string;
  eyebrow: string;
  headline: string;
  description: string;
  buttonLabel: string;
}

export interface ServicePillarData {
  slug: "ui-ux-product-design" | "brand-identity-visual-communication";
  pillarNumber: string; // "01", "02"
  title: string;
  badge: string;
  h1: string;
  h1Highlight: string;
  h1Sub: string;
  heroPrimaryCtaLabel: string;
  heroSecondaryCtaLabel?: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  introParagraph: string;
  supportingParagraph: string;
  differentiationHeading: string;
  differentiationBody: string;
  differentiationPoints: {
    term: string;
    definition: string;
  }[];
  capabilitiesEyebrow: string;
  capabilitiesHeading: string;
  capabilitiesIntro: string;
  capabilities: CapabilityItem[];
  industryExperience?: {
    eyebrow: string;
    heading: string;
    description: string;
    industries: string[];
  };
  startupSupport?: {
    eyebrow: string;
    heading: string;
    description: string;
    capabilities: string[];
  };
  approachEyebrow: string;
  approachHeading: string;
  approachDescription: string;
  softwareHeading: string;
  softwareStatement: string;
  softwareTools: SoftwareTool[];
  aiHeading: string;
  aiPhilosophy: string;
  aiPoints: AIEfficiencyPoint[];
  methodologyHeading: string;
  methodologyIntro: string;
  methodologyStages: MethodologyStage[];
  clientScopesHeading: string;
  clientScopes: ClientScopeItem[];
  projectsHeading: string;
  projectsIntro: string;
  projects: ServiceProjectPreview[];
  faqsHeading: string;
  faqs: ServiceFAQ[];
  crossPillar: CrossPillarCTA;
  finalCtaHeading: string;
  finalCtaDescription: string;
  finalCtaLabel: string;
}

export interface ServicesHubData {
  badge: string;
  h1: string;
  h1Highlight: string;
  metaTitle: string;
  metaDescription: string;
  intro: string;
  supporting: string;
  pillars: {
    number: string;
    slug: string;
    title: string;
    tagline: string;
    description: string;
    capabilities: string[];
    featuredProject: {
      title: string;
      slug: string;
      description: string;
    };
  }[];
  combinedWorkflowHeading: string;
  combinedWorkflowIntro: string;
  combinedWorkflowSteps: {
    number: string;
    phase: string;
    title: string;
    description: string;
  }[];
  softwarePhilosophyHeading: string;
  softwarePhilosophyStatement: string;
  aiAdvantageHeading: string;
  aiAdvantageBody: string;
  faqs: ServiceFAQ[];
}
