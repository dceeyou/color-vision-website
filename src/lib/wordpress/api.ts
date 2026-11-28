import { 
  SiteSettings, HeroContent, Stat, Service, 
  Project, ProcessStep, AboutContent, Testimonial, ContactContent,
  HomepageSection, HomepageSectionType
} from './types';
import { CaseStudyProject, CaseStudyBlock } from '../types/caseStudy';
import { demoCaseStudies } from './caseStudies';
import { faqData as defaultFaqData } from "@/lib/faq/faqData";
import { FAQData } from "@/lib/faq/types";
import { aboutData as defaultAboutData } from "@/lib/about/aboutData";
import { AboutPageData } from "@/lib/about/types";
import { contactData as defaultContactData } from "@/lib/contact/contactData";
import { ContactPageData } from "@/lib/contact/types";
import { privacyPolicyData } from "@/lib/legal/privacyPolicyData";
import { termsAndConditionsData } from "@/lib/legal/termsAndConditionsData";
import { LegalPageData } from "@/lib/legal/types";

const WP_URL = process.env.NEXT_PUBLIC_WORDPRESS_URL || 'https://cms.colorvision.lk';
const GRAPHQL_ENDPOINT = process.env.WORDPRESS_API_URL || `${WP_URL}/graphql`;
const REST_ENDPOINT = process.env.WORDPRESS_REST_URL || `${WP_URL}/wp-json`;

/**
 * Universal fetch method for WordPress GraphQL API.
 * Includes graceful error handling if WP is unavailable or mock mode is active.
 */
export async function fetchWP(
  query: string,
  variables: Record<string, unknown> = {},
  tags: string[] = []
) {
  // If no URL is set or in explicit mock mode, return null to trigger fallbacks
  if (!WP_URL || process.env.NEXT_PUBLIC_WORDPRESS_MOCK_MODE === 'true') {
    return null;
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4000);

    const res = await fetch(GRAPHQL_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(process.env.WORDPRESS_AUTH_REFRESH_TOKEN ? {
          Authorization: `Bearer ${process.env.WORDPRESS_AUTH_REFRESH_TOKEN}`
        } : {})
      },
      body: JSON.stringify({ query, variables }),
      signal: controller.signal,
      next: {
        revalidate: 60,
        tags
      }
    });

    clearTimeout(timeout);

    if (!res.ok) {
      console.warn(`[WordPress GraphQL API] Failed to fetch. Status: ${res.status}`);
      return null;
    }

    const json = await res.json();
    
    if (json.errors) {
      console.warn('[WordPress GraphQL API] Errors:', json.errors);
      return null;
    }
    
    return json.data;
  } catch {
    // Network errors, unreachable host, or timeouts gracefully return null
    return null;
  }
}

/**
 * Universal fetch method for WordPress REST API + ACF REST API.
 */
export async function fetchWPRest<T>(
  endpoint: string,
  options: RequestInit = {},
  tags: string[] = []
): Promise<T | null> {
  if (!WP_URL || process.env.NEXT_PUBLIC_WORDPRESS_MOCK_MODE === 'true') {
    return null;
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4000);
    const url = endpoint.startsWith('http') ? endpoint : `${REST_ENDPOINT}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;

    const res = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(process.env.WORDPRESS_AUTH_REFRESH_TOKEN ? {
          Authorization: `Bearer ${process.env.WORDPRESS_AUTH_REFRESH_TOKEN}`
        } : {}),
        ...options.headers,
      },
      signal: controller.signal,
      next: {
        revalidate: 60,
        tags
      }
    });

    clearTimeout(timeout);

    if (!res.ok) {
      console.warn(`[WordPress REST API] ${endpoint} returned status: ${res.status}`);
      return null;
    }

    return await res.json() as T;
  } catch {
    return null;
  }
}

// -------------------------------------------------------------
// Data Fetchers with Zero-Cost WordPress CPT & ACF Free Integration
// -------------------------------------------------------------

export async function getSiteSettings(): Promise<SiteSettings> {
  // 1. First attempt native Zero-Cost REST endpoint (/wp-json/colorvision/v1/settings)
  const restSettings = await fetchWPRest<SiteSettings>('colorvision/v1/settings', {}, ['settings']);
  if (restSettings && restSettings.brandName) {
    return restSettings;
  }

  // 2. Secondary attempt GraphQL query
  const data = await fetchWP(
    `query SiteSettingsQuery { siteSettings { brandName tagline email location footerDescription copyrightText footerStatement } }`,
    {},
    ['settings']
  );
  if (data?.siteSettings) return data.siteSettings;
  
  return {
    brandName: "Color Vision",
    tagline: "Design That Matters.",
    email: "info@colorvision.lk",
    phone: "+94 76 142 8445",
    location: "Sri Lanka",
    footerDescription: "Independent design studio based in Sri Lanka, helping ambitious businesses turn ideas into clear brands, digital products, and meaningful experiences.",
    socialLinks: {
      instagram: "#",
      linkedin: "#",
      behance: "#",
      dribbble: "#"
    },
    copyrightText: "© Color Vision. All rights reserved.",
    footerStatement: "Ideas, made clear."
  };
}

export const defaultHomepageSections: HomepageSection[] = [
  { id: "home-sec-hero-0", section: "hero", isEnabled: true, data: {} },
  { id: "home-sec-marquee-1", section: "marquee", isEnabled: true, data: {} },
  { id: "home-sec-services-2", section: "services", isEnabled: true, data: {} },
  { id: "home-sec-work-3", section: "work", isEnabled: true, data: {} },
  { id: "home-sec-process-4", section: "process", isEnabled: true, data: {} },
  { id: "home-sec-about-5", section: "about", isEnabled: true, data: {} },
  { id: "home-sec-testimonials-6", section: "testimonials", isEnabled: true, data: {} },
  { id: "home-sec-faq-7", section: "faq", isEnabled: true, data: {} },
];

export async function getHomepageSections(): Promise<HomepageSection[]> {
  // 1. Try WPGraphQL query for dynamic Gutenberg block sections
  const data = await fetchWP(`
    query HomepageSections {
      page(id: "home", idType: URI) {
        homepageSectionsJson
      }
    }
  `, {}, ['homepage', 'homepage-sections']);

  if (data?.page?.homepageSectionsJson) {
    try {
      const parsed = JSON.parse(data.page.homepageSectionsJson);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    } catch {
      // Fall through to REST
    }
  }

  // 2. Fallback to custom REST endpoint
  const restData = await fetchWPRest<HomepageSection[]>('/colorvision/v1/home-sections', {}, ['homepage', 'homepage-sections']);
  if (Array.isArray(restData) && restData.length > 0) {
    return restData;
  }

  // 3. Fallback to default canonical order
  return defaultHomepageSections;
}

export async function getHero(): Promise<HeroContent> {
  const data = await fetchWP(`
    query HomepageHero {
      page(id: "home", idType: URI) {
        homepageFields {
          heroEyebrow
          heroHeadingLine1
          heroHeadingLine2
          heroHeadingHighlight
          heroDescription
          heroPrimaryCtaLabel
          heroPrimaryCtaUrl
          heroSecondaryCtaLabel
          heroSecondaryCtaUrl
        }
      }
    }
  `, {}, ['homepage', 'hero']);

  if (data?.page?.homepageFields) {
    const h = data.page.homepageFields;
    const heading = [h.heroHeadingLine1, h.heroHeadingLine2].filter(Boolean).join(" ") || "We transform ideas";
    return {
      eyebrow: h.heroEyebrow || "INDEPENDENT DESIGN STUDIO · SRI LANKA",
      heading,
      headingLine1: h.heroHeadingLine1 || "WE TRANSFORM",
      headingLine2: h.heroHeadingLine2 || "IDEAS INTO",
      headingHighlight: h.heroHeadingHighlight || "EXPERIENCES.",
      highlightedText: h.heroHeadingHighlight || "into meaningful experiences.",
      description: h.heroDescription || "Color Vision brings strategy, creativity and thoughtful design together to shape distinctive brands, intuitive digital products and meaningful digital experiences.",
      primaryCtaLabel: h.heroPrimaryCtaLabel || "VIEW OUR WORK →",
      primaryCtaUrl: h.heroPrimaryCtaUrl || "#work",
      secondaryCtaLabel: h.heroSecondaryCtaLabel || "START A PROJECT →",
      secondaryCtaUrl: h.heroSecondaryCtaUrl || "/contact"
    };
  }
  
  return {
    eyebrow: "INDEPENDENT DESIGN STUDIO · SRI LANKA",
    heading: "We transform ideas",
    headingLine1: "WE TRANSFORM",
    headingLine2: "IDEAS INTO",
    headingHighlight: "EXPERIENCES.",
    highlightedText: "into meaningful experiences.",
    description: "Color Vision brings strategy, creativity and thoughtful design together to shape distinctive brands, intuitive digital products and meaningful digital experiences.",
    primaryCtaLabel: "VIEW OUR WORK →",
    primaryCtaUrl: "#work",
    secondaryCtaLabel: "START A PROJECT →",
    secondaryCtaUrl: "/contact"
  };
}

export async function getAbout(): Promise<AboutContent> {
  const data = await fetchWP(`
    query HomepageAbout {
      page(id: "home", idType: URI) {
        homepageFields {
          aboutEyebrow
          aboutHeading
          aboutDescription
        }
      }
    }
  `, {}, ['homepage', 'about']);

  if (data?.page?.homepageFields?.aboutHeading) {
    const a = data.page.homepageFields;
    return {
      eyebrow: a.aboutEyebrow || "ABOUT COLOR VISION",
      heading: a.aboutHeading || "We turn ideas\ninto clear,\nexperiences.",
      highlightedHeading: "meaningful",
      description: a.aboutDescription || "Color Vision is an independent design studio based in Sri Lanka, working across brand identity, UI/UX design, digital products, websites, design systems, and visual communication.",
      secondaryDescription: "We believe good design sits between what a business needs to achieve and what people need to understand. That's why we don't begin with colours, screens, or trends. We begin with the problem.",
      ctaLabel: "LET'S TALK ABOUT YOUR PROJECT",
      ctaUrl: "/contact"
    };
  }

  return {
    eyebrow: "ABOUT COLOR VISION",
    heading: "We turn ideas\ninto clear,\nexperiences.",
    highlightedHeading: "meaningful",
    description: "Color Vision is an independent design studio based in Sri Lanka, working across brand identity, UI/UX design, digital products, websites, design systems, and visual communication.",
    secondaryDescription: "We believe good design sits between what a business needs to achieve and what people need to understand. That's why we don't begin with colours, screens, or trends. We begin with the problem.",
    ctaLabel: "LET'S TALK ABOUT YOUR PROJECT",
    ctaUrl: "/contact"
  };
}

export async function getStats(): Promise<Stat[]> {
  return [
    { id: "1", number: "15+", label: "AWARDS" },
    { id: "2", number: "40+", label: "BRANDS" },
    { id: "3", number: "99%", label: "SUCCESS" },
    { id: "4", number: "10+", label: "YEARS" }
  ];
}

export async function getServices(): Promise<Service[]> {
  const data = await fetchWP(`
    query AllServices {
      services(first: 20, where: { orderby: { field: MENU_ORDER, order: ASC } }) {
        edges {
          node {
            id
            title
            slug
            serviceFields {
              serviceNumber
              shortDescription
              longDescription
              category
              isFeatured
            }
          }
        }
      }
    }
  `, {}, ['services']);

  if (data?.services?.edges && data.services.edges.length > 0) {
    return data.services.edges.map((edge: {
      node: {
        id: string;
        title: string;
        slug: string;
        serviceFields?: {
          serviceNumber?: string;
          shortDescription?: string;
          longDescription?: string;
          category?: string;
          isFeatured?: boolean;
        };
      };
    }, index: number) => {
      const node = edge.node;
      const sf = node.serviceFields || {};
      return {
        id: node.id || `service-${index + 1}`,
        serviceNumber: sf.serviceNumber || String(index + 1).padStart(2, '0'),
        name: node.title,
        shortDescription: sf.shortDescription || "",
        longDescription: sf.longDescription || sf.shortDescription || "",
        category: sf.category || "Design",
        slug: node.slug || node.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')
      };
    });
  }

  return [
    {
      id: "1",
      serviceNumber: "01",
      name: "Brand Identity",
      shortDescription: "A clear visual language that makes a brand distinctive, consistent, and easy to recognize.",
      longDescription: "A clear visual language that makes a brand distinctive, consistent, and easy to recognize.",
      category: "Branding",
      slug: "brand-identity"
    },
    {
      id: "2",
      serviceNumber: "02",
      name: "UI/UX Design",
      shortDescription: "Digital experiences shaped around real people, clear interactions, and purposeful journeys.",
      longDescription: "Digital experiences shaped around real people, clear interactions, and purposeful journeys.",
      category: "Design",
      slug: "ui-ux-design"
    },
    {
      id: "3",
      serviceNumber: "03",
      name: "Digital Product Design",
      shortDescription: "Structured product experiences that turn complex requirements into simple, useful interfaces.",
      longDescription: "Structured product experiences that turn complex requirements into simple, useful interfaces.",
      category: "Product",
      slug: "digital-product-design"
    },
    {
      id: "4",
      serviceNumber: "04",
      name: "Web Design",
      shortDescription: "Responsive digital experiences that balance brand character, usability, clarity, and conversion.",
      longDescription: "Responsive digital experiences that balance brand character, usability, clarity, and conversion.",
      category: "Web",
      slug: "web-design"
    },
    {
      id: "5",
      serviceNumber: "05",
      name: "Design Systems",
      shortDescription: "Flexible visual foundations that keep digital products consistent, scalable, and easier to evolve.",
      longDescription: "Flexible visual foundations that keep digital products consistent, scalable, and easier to evolve.",
      category: "Systems",
      slug: "design-systems"
    },
    {
      id: "6",
      serviceNumber: "06",
      name: "Visual Communication",
      shortDescription: "Purposeful visuals that make ideas easier to understand, remember, and connect with.",
      longDescription: "Purposeful visuals that make ideas easier to understand, remember, and connect with.",
      category: "Communication",
      slug: "visual-communication"
    }
  ];
}

export async function getProjects(): Promise<Project[]> {
  const data = await fetchWP(`
    query AllProjects {
      projects(first: 50, where: { orderby: { field: DATE, order: DESC } }) {
        edges {
          node {
            id
            title
            slug
            projectFields {
              subtitle
              shortDescription
              fullDescription
              client
              industry
              year
              duration
              projectStatus
              featuredProject
              servicesProvided
              toolsUsed
              liveUrl
              heroImage {
                sourceUrl
                altText
              }
              thumbnailImage {
                sourceUrl
                altText
              }
            }
            projectCategories {
              edges {
                node {
                  name
                  slug
                }
              }
            }
          }
        }
      }
    }
  `, {}, ['projects']);
  
  if (data?.projects?.edges && data.projects.edges.length > 0) {
    return data.projects.edges.map((edge: {
      node: {
        id: string;
        title: string;
        slug: string;
        projectFields?: {
          subtitle?: string;
          shortDescription?: string;
          fullDescription?: string;
          client?: string;
          industry?: string;
          year?: string;
          duration?: string;
          projectStatus?: string;
          featuredProject?: boolean;
          servicesProvided?: string;
          toolsUsed?: string;
          liveUrl?: string;
          heroImage?: { sourceUrl?: string; altText?: string };
          thumbnailImage?: { sourceUrl?: string; altText?: string };
        };
        projectCategories?: {
          edges?: Array<{ node: { name: string; slug: string } }>;
        };
      };
    }) => {
      const n = edge.node;
      const pf = n.projectFields || {};
      const cats: string[] = n.projectCategories?.edges?.map((c) => c.node.name) || [];
      if (cats.length === 0 && pf.industry) {
        cats.push(pf.industry);
      }
      const servicesUsed = pf.servicesProvided
        ? pf.servicesProvided.split(',').map((s) => s.trim()).filter(Boolean)
        : [];
      const isComingSoon = pf.projectStatus === "COMING_SOON";
      const featuredImg = pf.thumbnailImage?.sourceUrl || pf.heroImage?.sourceUrl || null;

      return {
        id: n.slug || n.id,
        title: n.title,
        slug: n.slug,
        shortDescription: pf.shortDescription || pf.subtitle || "",
        fullDescription: pf.fullDescription || pf.shortDescription || "",
        clientName: pf.client || "Client Partner",
        year: pf.year || "2025",
        category: cats.length > 0 ? cats : ["Branding", "UI/UX"],
        featuredImage: featuredImg,
        galleryImages: [],
        projectUrl: `/work/${n.slug}`,
        caseStudyUrl: `/work/${n.slug}`,
        servicesUsed,
        featuredProject: pf.featuredProject !== false,
        status: isComingSoon ? ("COMING_SOON" as const) : undefined
      };
    });
  }

  // Fallback Data (Preserves established showcase projects)
  return [
    {
      id: "elegant-ai",
      title: "Elegant AI",
      slug: "elegant-ai",
      category: ["UI/UX", "Digital", "UI/UX / Digital Product"],
      shortDescription: "A clearer digital experience for AI-powered technology, making complex capabilities easier to understand and use.",
      fullDescription: "A clearer digital experience for AI-powered technology, making complex capabilities easier to understand and use.",
      clientName: "Elegant AI Labs",
      year: "2025",
      featuredImage: "/case-studies/elegant-ai-hero.svg",
      galleryImages: [],
      projectUrl: "/work/elegant-ai",
      caseStudyUrl: "/work/elegant-ai",
      servicesUsed: ["Interface Design", "Product Strategy", "Design System"],
      featuredProject: true,
    },
    {
      id: "vehicle-service-platform",
      title: "Vehicle Service Platform",
      slug: "vehicle-service-platform",
      category: ["UI/UX", "Digital", "UI/UX / Product Design"],
      shortDescription: "A connected product experience designed to simplify vehicle servicing workflows and everyday operations.",
      fullDescription: "A connected product experience designed to simplify vehicle servicing workflows and everyday operations.",
      clientName: "FleetMotion Mobility",
      year: "2025",
      featuredImage: "/case-studies/elegant-ai-redesign.svg",
      galleryImages: [],
      projectUrl: "/work/vehicle-service-platform",
      caseStudyUrl: "/work/vehicle-service-platform",
      servicesUsed: ["Web Application", "Mobile Experience", "Service Design"],
      featuredProject: true,
    },
    {
      id: "cr-cricket-bar",
      title: "CR Cricket Bar",
      slug: "cr-cricket-bar",
      category: ["Branding", "Graphic Design", "Brand Identity / Visual Design"],
      shortDescription: "A distinctive identity translating the energy of cricket culture into a bold and memorable brand.",
      fullDescription: "A distinctive identity translating the energy of cricket culture into a bold and memorable brand.",
      clientName: "CR Hospitality",
      year: "2024",
      featuredImage: "/case-studies/goodly-hero.svg",
      galleryImages: [],
      projectUrl: "/work/cr-cricket-bar",
      caseStudyUrl: "/work/cr-cricket-bar",
      servicesUsed: ["Visual Identity", "Environmental Design", "Print & Signage"],
      featuredProject: false,
    },
    {
      id: "goodly",
      title: "Goodly",
      slug: "goodly",
      category: ["Branding", "Graphic Design", "Brand Identity / Packaging"],
      shortDescription: "A fresh visual identity for a healthy snack brand, balancing an approachable personality with contemporary packaging design.",
      fullDescription: "A fresh visual identity for a healthy snack brand, balancing an approachable personality with contemporary packaging design.",
      clientName: "Goodly Organics",
      year: "2024",
      featuredImage: "/case-studies/goodly-hero.svg",
      galleryImages: [],
      projectUrl: "/work/goodly",
      caseStudyUrl: "/work/goodly",
      servicesUsed: ["Brand Strategy", "Packaging System", "Visual Identity"],
      featuredProject: false,
    },
    {
      id: "my-little-kevi",
      title: "My Little Kevi",
      slug: "my-little-kevi",
      category: ["UI/UX", "Digital", "UI/UX / Mobile"],
      shortDescription: "A thoughtful mobile experience designed around pregnancy tracking and everyday personal care.",
      fullDescription: "A thoughtful mobile experience designed around pregnancy tracking and everyday personal care.",
      clientName: "Kevi Healthcare",
      year: "2024",
      featuredImage: "/case-studies/elegant-ai-hero.svg",
      galleryImages: [],
      projectUrl: "/work/my-little-kevi",
      caseStudyUrl: "/work/my-little-kevi",
      servicesUsed: ["Mobile UI/UX", "User Research", "Interaction Design"],
      featuredProject: false,
      status: "COMING_SOON",
    },
    {
      id: "baps",
      title: "BAPS",
      slug: "baps",
      category: ["Branding", "Digital", "Graphic Design", "Branding / Web Design"],
      shortDescription: "A cohesive visual identity and digital presentation designed to establish a consistent brand experience.",
      fullDescription: "A cohesive visual identity and digital presentation designed to establish a consistent brand experience.",
      clientName: "BAPS Group",
      year: "2024",
      featuredImage: "/case-studies/goodly-hero.svg",
      galleryImages: [],
      projectUrl: "/work/baps",
      caseStudyUrl: "/work/baps",
      servicesUsed: ["Brand Identity", "Web Experience", "Design Guidelines"],
      featuredProject: false,
      status: "COMING_SOON",
    }
  ];
}

export async function getProcessSteps(): Promise<ProcessStep[]> {
  const data = await fetchWP(`
    query AllProcessSteps {
      processSteps(first: 20, where: { orderby: { field: MENU_ORDER, order: ASC } }) {
        edges {
          node {
            id
            title
            processFields {
              stepNumber
              stepLabel
              stepDescription
            }
          }
        }
      }
    }
  `, {}, ['process_steps']);

  if (data?.processSteps?.edges && data.processSteps.edges.length > 0) {
    return data.processSteps.edges.map((edge: {
      node: {
        id: string;
        title: string;
        processFields?: {
          stepNumber?: string;
          stepLabel?: string;
          stepDescription?: string;
        };
      };
    }, index: number) => {
      const n = edge.node;
      const pf = n.processFields || {};
      return {
        id: n.id || `step-${index + 1}`,
        stepNumber: pf.stepNumber || String(index + 1).padStart(2, '0'),
        stepLabel: pf.stepLabel || n.title.toUpperCase(),
        title: n.title,
        description: pf.stepDescription || ""
      };
    });
  }

  return [
    {
      id: "1",
      stepNumber: "01",
      stepLabel: "DISCOVER",
      title: "Understand the challenge",
      description: "We learn about your business, audience, goals and challenges to understand what really matters."
    },
    {
      id: "2",
      stepNumber: "02",
      stepLabel: "DEFINE",
      title: "Find the right direction",
      description: "We identify priorities, clarify the problem and establish a focused direction for the project."
    },
    {
      id: "3",
      stepNumber: "03",
      stepLabel: "DESIGN",
      title: "Explore the possibilities",
      description: "We translate ideas into purposeful visual concepts and intuitive digital experiences."
    },
    {
      id: "4",
      stepNumber: "04",
      stepLabel: "REFINE",
      title: "Make the details count",
      description: "We review, test and improve the solution to ensure every detail works as intended."
    },
    {
      id: "5",
      stepNumber: "05",
      stepLabel: "DELIVER",
      title: "Ready for the real world",
      description: "We prepare and hand over the final work for implementation and real-world use."
    }
  ];
}

export async function getTestimonials(): Promise<Testimonial[]> {
  const data = await fetchWP(`
    query AllTestimonials {
      testimonials(first: 20, where: { orderby: { field: MENU_ORDER, order: ASC } }) {
        edges {
          node {
            id
            title
            content
            featuredImage {
              node {
                sourceUrl
              }
            }
            testimonialFields {
              clientRole
              companyName
              quote
              serviceCategory
              projectReference
              companyLogo {
                sourceUrl
              }
            }
          }
        }
      }
    }
  `, {}, ['testimonials']);

  if (data?.testimonials?.edges && data.testimonials.edges.length > 0) {
    return data.testimonials.edges.map((edge: {
      node: {
        id: string;
        title: string;
        content?: string;
        featuredImage?: { node?: { sourceUrl?: string } };
        testimonialFields?: {
          clientRole?: string;
          companyName?: string;
          quote?: string;
          serviceCategory?: string;
          projectReference?: string;
          companyLogo?: { sourceUrl?: string };
        };
      };
    }, index: number) => {
      const n = edge.node;
      const tf = n.testimonialFields || {};
      const rawContent = n.content ? n.content.replace(/<[^>]*>?/gm, '').trim() : '';
      return {
        id: n.id || `testimonial-${index + 1}`,
        clientName: n.title,
        clientRole: tf.clientRole || "Client Partner",
        companyName: tf.companyName || "Organization",
        testimonial: tf.quote || rawContent || "",
        clientPhoto: n.featuredImage?.node?.sourceUrl || null,
        companyLogo: tf.companyLogo?.sourceUrl || null,
        projectReference: tf.projectReference || undefined,
        serviceCategory: tf.serviceCategory || undefined
      };
    });
  }

  return [
    {
      id: "demo-1",
      clientName: "Client Partner [Demo Placeholder]",
      clientRole: "Product Director",
      companyName: "Fintech & Mobility Ecosystem",
      serviceCategory: "UI/UX & Product Design",
      testimonial: "Working with Color Vision brought clarity to our product structure from day one. Their team took the time to understand the underlying problem before touching a single wireframe, resulting in an interface that our users found genuinely intuitive.",
      clientPhoto: null,
      companyLogo: null,
      projectReference: "02 — Vehicle Service Platform"
    },
    {
      id: "demo-2",
      clientName: "Design Director [Demo Placeholder]",
      clientRole: "Brand Strategy Lead",
      companyName: "Digital Technology Group",
      serviceCategory: "Brand Identity & Design System",
      testimonial: "The visual identity and design system created by Color Vision gave our brand a distinct, enduring presence. Their disciplined approach to typography, layout, and purpose-driven design set a completely new benchmark for our team.",
      clientPhoto: null,
      companyLogo: null,
      projectReference: "01 — Elegant AI"
    },
    {
      id: "demo-3",
      clientName: "Founder & CEO [Demo Placeholder]",
      clientRole: "Executive Leadership",
      companyName: "Consumer Goods & Retail",
      serviceCategory: "Packaging & E-Commerce",
      testimonial: "Color Vision's collaborative process is remarkably focused and transparent. They transformed complex technical requirements into a clean, purposeful digital experience that scaled effortlessly across our entire platform.",
      clientPhoto: null,
      companyLogo: null,
      projectReference: "04 — Goodly Packaging & Web"
    },
    {
      id: "demo-4",
      clientName: "VP of Engineering [Demo Placeholder]",
      clientRole: "Platform Architecture",
      companyName: "Cloud Infrastructure Labs",
      serviceCategory: "Design Systems & Web",
      testimonial: "Their attention to technical feasibility and design system modularity saved us months of rework. Every component, token, and responsive state was documented with exceptional rigor and craft.",
      clientPhoto: null,
      companyLogo: null,
      projectReference: "03 — Enterprise Design System"
    },
    {
      id: "demo-5",
      clientName: "Managing Director [Demo Placeholder]",
      clientRole: "Brand Experience",
      companyName: "CR Hospitality Group",
      serviceCategory: "Brand Identity & Environmental",
      testimonial: "From spatial signage to digital touchpoints, Color Vision captured the raw energy of our concept and refined it into an unforgettable, cohesive brand world that customers constantly comment on.",
      clientPhoto: null,
      companyLogo: null,
      projectReference: "05 — CR Cricket Bar"
    },
    {
      id: "demo-6",
      clientName: "Head of Product [Demo Placeholder]",
      clientRole: "Mobile & Health",
      companyName: "CarePulse Health Technologies",
      serviceCategory: "UI/UX & Mobile Experience",
      testimonial: "Color Vision brought empathy and clarity to an intricate personal care workflow. Their design decisions were always backed by clear reasoning, resulting in rapid adoption and deep user trust.",
      clientPhoto: null,
      companyLogo: null,
      projectReference: "06 — My Little Kevi Mobile"
    }
  ];
}

export async function getContact(): Promise<ContactContent> {
  const data = await fetchWP(
    `query ContactPage {
      page(id: "contact", idType: URI) {
        contactFields {
          heroEyebrow
          heroHeading1
          heroHeading2
          heroDescription
          email
          phone
          location
          formHeading
          formDescription
        }
      }
    }`,
    {},
    ["contact"]
  );

  if (data?.page?.contactFields) {
    const f = data.page.contactFields;
    return {
      eyebrow: f.heroEyebrow || "LET'S CREATE TOGETHER",
      heading: [f.heroHeading1, f.heroHeading2].filter(Boolean).join("\n") || "Have a project in mind?\nLet's make it",
      highlightedHeading: "matter.",
      description: f.heroDescription || "Have an idea, a challenge, or a product that needs a clearer direction? Tell us what you're working on and what you're trying to solve.",
      ctaLabel: "SEND INQUIRY",
      email: f.email || "info@colorvision.lk",
      phone: f.phone || "",
      location: f.location || "Colombo, Sri Lanka",
      formHeading: f.formHeading || "Project Inquiry",
      formSuccessMessage: "Thanks for reaching out. We've received your project details and will get back to you soon."
    };
  }

  return {
    eyebrow: "LET'S CREATE TOGETHER",
    heading: "Have a project in mind?\nLet's make it",
    highlightedHeading: "matter.",
    description: "Have an idea, a challenge, or a product that needs a clearer direction? Tell us what you're working on and what you're trying to solve. We'll bring strategy and purposeful design together to turn your idea into an experience people can understand, use, and remember.",
    ctaLabel: "SEND INQUIRY",
    email: "info@colorvision.lk",
    phone: "",
    location: "Colombo, Sri Lanka",
    formHeading: "Project Inquiry",
    formSuccessMessage: "Thanks for reaching out. We've received your project details and will get back to you soon."
  };
}

/**
 * Universal Case Study getter by project slug.
 * Supports Headless WordPress GraphQL with full Gutenberg block deserialization
 * and fallback to local demonstration case study repository.
 */
export async function getCaseStudyBySlug(slug: string, isDraft: boolean = false): Promise<CaseStudyProject | null> {
  const data = await fetchWP(
    `query CaseStudyBySlug($slug: ID!) {
      project(id: $slug, idType: SLUG) {
        id
        title
        slug
        status
        caseStudyBlocksJson
        projectFields {
          subtitle
          shortDescription
          fullDescription
          client
          year
          duration
          industry
          projectStatus
          featuredProject
          servicesProvided
          toolsUsed
          teamCredits
          liveUrl
          heroImage {
            sourceUrl
            altText
          }
          thumbnailImage {
            sourceUrl
            altText
          }
          seoTitle
          seoDescription
        }
        projectCategories {
          edges {
            node {
              name
              slug
            }
          }
        }
      }
    }`,
    { slug },
    ["project", `project-${slug}`]
  );

  if (data?.project) {
    const p = data.project;
    const pf = p.projectFields || {};

    let sections: CaseStudyBlock[] = [];
    if (p.caseStudyBlocksJson) {
      try {
        const parsed = typeof p.caseStudyBlocksJson === 'string'
          ? JSON.parse(p.caseStudyBlocksJson)
          : p.caseStudyBlocksJson;
        if (Array.isArray(parsed) && parsed.length > 0) {
          sections = parsed;
        }
      } catch (err) {
        console.warn(`[getCaseStudyBySlug] Failed to parse caseStudyBlocksJson for ${slug}:`, err);
      }
    }

    if (sections.length === 0 && demoCaseStudies[slug]?.sections) {
      sections = demoCaseStudies[slug].sections;
    }

    const services = pf.servicesProvided
      ? pf.servicesProvided.split(',').map((s: string) => s.trim()).filter(Boolean)
      : (demoCaseStudies[slug]?.services || ["Strategy", "Design System"]);

    const tools = pf.toolsUsed
      ? pf.toolsUsed.split(',').map((s: string) => s.trim()).filter(Boolean)
      : (demoCaseStudies[slug]?.toolsAndTechnologies || ["Figma"]);

    const projectTeam = pf.teamCredits
      ? pf.teamCredits.split('\n').map((line: string) => {
          const parts = line.split(':');
          if (parts.length >= 2) {
            return { role: parts[0].trim(), name: parts.slice(1).join(':').trim() };
          }
          return { role: "Contributor", name: line.trim() };
        }).filter((t: { role: string; name: string }) => t.name)
      : (demoCaseStudies[slug]?.projectTeam || [{ role: "Lead Designer", name: "Color Vision Studio" }]);

    const categories: string[] = p.projectCategories?.edges?.map((c: { node: { name: string } }) => c.node.name) ||
      (demoCaseStudies[slug]?.categories || [pf.industry || "UI/UX & Branding"]);

    const heroImage = pf.heroImage?.sourceUrl
      ? {
          src: pf.heroImage.sourceUrl,
          alt: pf.heroImage.altText || `${p.title} Hero presentation`,
          aspectRatio: "16/9"
        }
      : (demoCaseStudies[slug]?.heroImage || null);

    const thumbnailImage = pf.thumbnailImage?.sourceUrl
      ? {
          src: pf.thumbnailImage.sourceUrl,
          alt: pf.thumbnailImage.altText || `${p.title} Thumbnail preview`,
          aspectRatio: "4/3"
        }
      : (demoCaseStudies[slug]?.thumbnailImage || null);

    const isComingSoon = pf.projectStatus === "COMING_SOON";

    return {
      id: p.id || slug,
      title: p.title,
      slug: p.slug,
      subtitle: pf.subtitle || demoCaseStudies[slug]?.subtitle || "",
      shortDescription: pf.shortDescription || demoCaseStudies[slug]?.shortDescription || "",
      fullDescription: pf.fullDescription || demoCaseStudies[slug]?.fullDescription || "",
      projectType: categories[0] || "Brand & Digital",
      industry: pf.industry || demoCaseStudies[slug]?.industry || "Technology & Design",
      client: pf.client || demoCaseStudies[slug]?.client || "Client Partner",
      year: pf.year || demoCaseStudies[slug]?.year || "2025",
      duration: pf.duration || demoCaseStudies[slug]?.duration || "8 Weeks",
      projectStatus: isComingSoon ? "In Development" : "Completed",
      status: isComingSoon ? ("COMING_SOON" as const) : undefined,
      featured: pf.featuredProject !== false,
      displayOrder: 1,
      categories,
      services,
      toolsAndTechnologies: tools,
      projectTeam,
      projectCredits: demoCaseStudies[slug]?.projectCredits || [],
      thumbnailImage,
      heroImage,
      galleryImages: demoCaseStudies[slug]?.galleryImages || [],
      seoTitle: pf.seoTitle || `${p.title} — Case Study | Color Vision`,
      seoDescription: pf.seoDescription || pf.shortDescription || `${p.title} case study by Color Vision.`,
      sections,
      relatedProjects: demoCaseStudies[slug]?.relatedProjects,
      nextProject: demoCaseStudies[slug]?.nextProject,
      previousProject: demoCaseStudies[slug]?.previousProject
    };
  }

  // Graceful local demonstration data adapter
  if (demoCaseStudies[slug]) {
    return demoCaseStudies[slug];
  }

  // Check fallback project definitions for Coming Soon and demo projects
  const fallbackProjects = await getProjects();
  const matchedProject = fallbackProjects.find((p) => p.slug === slug);
  if (matchedProject) {
    return {
      id: matchedProject.id,
      title: matchedProject.title,
      slug: matchedProject.slug,
      subtitle: matchedProject.shortDescription,
      shortDescription: matchedProject.shortDescription,
      fullDescription: matchedProject.fullDescription,
      projectType: matchedProject.category[0] || "Digital Design",
      industry: "Design & Technology",
      client: matchedProject.clientName || "Studio Partner",
      year: matchedProject.year || "2025",
      duration: "In Progress",
      projectStatus: matchedProject.status === "COMING_SOON" ? "In Development" : "Completed",
      status: matchedProject.status,
      featured: matchedProject.featuredProject,
      displayOrder: 1,
      categories: matchedProject.category,
      services: matchedProject.servicesUsed,
      toolsAndTechnologies: ["Figma", "Design Systems"],
      projectTeam: [{ role: "Lead Designer", name: "Color Vision Studio" }],
      projectCredits: [],
      thumbnailImage: null,
      heroImage: null,
      galleryImages: [],
      seoTitle: matchedProject.status === "COMING_SOON"
        ? `${matchedProject.title} — Case Study Coming Soon | Color Vision`
        : `${matchedProject.title} — Case Study | Color Vision`,
      seoDescription: `${matchedProject.shortDescription} Case study at Color Vision.`,
      sections: [],
    };
  }

  return null;
}

export async function getAllCaseStudySlugs(): Promise<string[]> {
  const wpProjects = await fetchWP(`
    query AllProjectSlugs {
      projects(first: 100) {
        edges {
          node {
            slug
          }
        }
      }
    }
  `, {}, ['projects']);

  const liveSlugs: string[] = wpProjects?.projects?.edges?.map((e: { node: { slug: string } }) => e.node.slug) || [];
  const fallback = await getProjects();
  const allSlugs = new Set([
    ...liveSlugs,
    ...Object.keys(demoCaseStudies),
    ...fallback.map((p) => p.slug),
  ]);
  return Array.from(allSlugs);
}

/**
 * FAQ Data getter.
 * Fetches published FAQs from WordPress, falling back to local studio FAQ data.
 */
export async function getFAQ(): Promise<FAQData> {
  const data = await fetchWP(`
    query AllFAQs {
      faqs(where: { status: PUBLISH, orderby: { field: MENU_ORDER, order: ASC } }, first: 50) {
        edges {
          node {
            id
            title
            faqFields {
              question
              answer
              displayOrder
            }
          }
        }
      }
    }
  `, {}, ["faq"]);

  if (data?.faqs?.edges && data.faqs.edges.length > 0) {
    return {
      eyebrow: "GOOD TO KNOW / FAQ",
      heading: "Frequently Asked Questions",
      description: "Everything you need to know about working with Color Vision, our design process, timelines, deliverables and how we collaborate.",
      items: data.faqs.edges.map((edge: { node: { id: string; title: string; faqFields?: { question?: string; answer?: string; displayOrder?: number } } }, index: number) => ({
        id: edge.node.id || `faq-${index + 1}`,
        question: edge.node.faqFields?.question || edge.node.title,
        answer: edge.node.faqFields?.answer || ""
      }))
    };
  }

  return defaultFaqData;
}

/**
 * About Page content getter.
 * Fetches Studio Story, Founder Profile, and Philosophy from WordPress, falling back to local studio data.
 */
export async function getAboutPage(): Promise<AboutPageData> {
  const data = await fetchWP(`
    query AboutPage {
      page(id: "about", idType: URI) {
        aboutFields {
          heroEyebrow
          heroHeading1
          heroHeading2
          heroDescription
          storyHeading
          storyHighlight
          storyParagraphs
          founderName
          founderRole
          founderLocation
          founderExperienceYears
          founderFoundedDate
          founderBio
          founderImage {
            sourceUrl
            altText
          }
        }
      }
    }
  `, {}, ["about"]);

  if (data?.page?.aboutFields) {
    const f = data.page.aboutFields;
    return {
      ...defaultAboutData,
      hero: {
        ...defaultAboutData.hero,
        eyebrow: f.heroEyebrow || defaultAboutData.hero.eyebrow,
        headingLine1: f.heroHeading1 || defaultAboutData.hero.headingLine1,
        headingLine2: f.heroHeading2 || defaultAboutData.hero.headingLine2,
        description: f.heroDescription || defaultAboutData.hero.description,
      },
      story: {
        ...defaultAboutData.story,
        heading: f.storyHeading || defaultAboutData.story.heading,
        highlightStatement: f.storyHighlight || defaultAboutData.story.highlightStatement,
        paragraphs: f.storyParagraphs || defaultAboutData.story.paragraphs,
      },
      founder: {
        ...defaultAboutData.founder,
        name: f.founderName || defaultAboutData.founder.name,
        role: f.founderRole || defaultAboutData.founder.role,
        location: f.founderLocation || defaultAboutData.founder.location,
        experienceYears: f.founderExperienceYears || defaultAboutData.founder.experienceYears,
        foundedDate: f.founderFoundedDate || defaultAboutData.founder.foundedDate,
        bioParagraphs: f.founderBio || defaultAboutData.founder.bioParagraphs,
        imageSrc: f.founderImage?.sourceUrl || defaultAboutData.founder.imageSrc,
        imageAlt: f.founderImage?.altText || defaultAboutData.founder.imageAlt,
      }
    };
  }

  return defaultAboutData;
}

/**
 * Dedicated Contact Page content getter.
 */
export async function getContactPage(): Promise<ContactPageData> {
  const data = await fetchWP(`
    query ContactPage {
      page(id: "contact", idType: URI) {
        contactFields {
          heroEyebrow
          heroHeading1
          heroHeading2
          heroDescription
          email
          phone
          location
          formHeading
          formDescription
        }
      }
    }
  `, {}, ["contact"]);

  if (data?.page?.contactFields) {
    const f = data.page.contactFields;
    return {
      ...defaultContactData,
      hero: {
        eyebrow: f.heroEyebrow || defaultContactData.hero.eyebrow,
        headingLine1: f.heroHeading1 || defaultContactData.hero.headingLine1,
        headingLine2: f.heroHeading2 || defaultContactData.hero.headingLine2,
        description: f.heroDescription || defaultContactData.hero.description,
      },
      info: {
        ...defaultContactData.info,
        email: f.email || defaultContactData.info.email,
        phone: f.phone || defaultContactData.info.phone,
        location: f.location || defaultContactData.info.location,
      },
      form: {
        ...defaultContactData.form,
        heading: f.formHeading || defaultContactData.form.heading,
        description: f.formDescription || defaultContactData.form.description,
      }
    };
  }

  return defaultContactData;
}

/**
 * Legal page content getter (Privacy Policy / Terms & Conditions).
 */
export async function getLegalPage(slug: "privacy-policy" | "terms-and-conditions"): Promise<LegalPageData | null> {
  if (slug === "privacy-policy") {
    return privacyPolicyData;
  }
  if (slug === "terms-and-conditions") {
    return termsAndConditionsData;
  }
  return null;
}
