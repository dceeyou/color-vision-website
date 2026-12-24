import {
  SiteSettings, HeroContent, Service,
  Project, ProcessStep, AboutContent, Testimonial, ContactContent,
  HomepageSection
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
import { LegalPageData, LegalSection, LegalSubsection } from "@/lib/legal/types";
import { ServicePillarData, ServicesHubData } from "@/lib/services/types";
import { getServicePillarBySlug, servicesHubData as defaultServicesHubData, getAllServicePillarSlugs } from "@/lib/services/serviceData";

function allowDemoFallback(): boolean {
  return (
    process.env.NEXT_PUBLIC_WORDPRESS_MOCK_MODE === 'true' ||
    (process.env.NODE_ENV !== 'production' && process.env.NEXT_PUBLIC_WORDPRESS_MOCK_MODE !== 'false')
  );
}

const WP_URL = (process.env.NEXT_PUBLIC_WORDPRESS_URL || 'https://cms.colorvision.lk')
  .trim()
  .replace(/\/+$/, '');
const GRAPHQL_ENDPOINT = (
  process.env.WORDPRESS_GRAPHQL_URL ||
  process.env.WORDPRESS_API_URL ||
  `${WP_URL}/graphql`
).trim();
const REST_ENDPOINT = (process.env.WORDPRESS_REST_URL || `${WP_URL}/wp-json`)
  .trim()
  .replace(/\/+$/, '');

function safeEndpointLabel(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    return `${parsed.origin}${parsed.pathname}`;
  } catch {
    return 'configured-wordpress-endpoint';
  }
}

function getAuthHeaderValue(rawToken: string | undefined): string | null {
  const token = rawToken?.trim();
  if (!token) return null;
  if (/^(Basic|Bearer)\s+/i.test(token)) {
    return token;
  }
  // Support native WordPress Application Passwords formatted as "username:xxxx xxxx xxxx"
  if (token.includes(':') && !token.includes('.')) {
    return `Basic ${Buffer.from(token, 'utf8').toString('base64')}`;
  }
  return `Bearer ${token}`;
}

function decodeHtmlEntities(value: string): string {
  return value
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#0*39;|&apos;/g, "'")
    .replace(/&#8211;/g, '–')
    .replace(/&#8212;/g, '—')
    .replace(/&#8217;/g, '’');
}

function normalizeUrlValue(raw?: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith('/')) {
    return trimmed;
  }
  if (/^www\./i.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return trimmed;
}

type AcfImageField =
  | {
      node?: { sourceUrl?: string | null; altText?: string | null } | null;
      sourceUrl?: string | null;
      altText?: string | null;
    }
  | null
  | undefined;

function unwrapAcfImage(image: AcfImageField): { sourceUrl: string; altText: string } | null {
  const media = image?.node ?? image;
  const sourceUrl = media?.sourceUrl?.trim();
  if (!sourceUrl) return null;
  return {
    sourceUrl,
    altText: media?.altText?.trim() || '',
  };
}

function normalizeScalarValue(raw: string | string[] | null | undefined, fallback: string = ''): string {
  if (Array.isArray(raw)) {
    const first = raw.find((item) => typeof item === 'string' && item.trim().length > 0);
    return first ? first.trim() : fallback;
  }
  if (typeof raw === 'string' && raw.trim().length > 0) {
    return raw.trim();
  }
  return fallback;
}

/**
 * Universal fetch method for WordPress GraphQL API.
 * Includes graceful error handling if WP is unavailable or mock mode is active.
 */
export async function fetchWP(
  query: string,
  variables: Record<string, unknown> = {},
  tags: string[] = [],
  isDraft: boolean = false
) {
  // If no URL is set or in explicit mock mode, return null to trigger fallbacks
  if (!WP_URL || process.env.NEXT_PUBLIC_WORDPRESS_MOCK_MODE === 'true') {
    return null;
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    const authHeader = isDraft ? getAuthHeaderValue(process.env.WORDPRESS_AUTH_REFRESH_TOKEN) : null;
    if (authHeader) {
      headers.Authorization = authHeader;
    }

    const res = await fetch(GRAPHQL_ENDPOINT, {
      method: 'POST',
      headers,
      body: JSON.stringify({ query, variables }),
      signal: controller.signal,
      ...(isDraft
        ? { cache: 'no-store' as const }
        : {
            next: {
              revalidate: 60,
              tags,
            },
          }),
    });

    clearTimeout(timeout);

    if (!res.ok) {
      console.warn(
        `[WordPress GraphQL API] HTTP ${res.status} from ${safeEndpointLabel(GRAPHQL_ENDPOINT)}`
      );
      return null;
    }

    const json = await res.json();

    if (json.errors) {
      console.warn('[WordPress GraphQL API] GraphQL errors:', json.errors);
      return null;
    }

    return json.data;
  } catch (err) {
    if (err instanceof Error) {
      const reason = err.name === 'AbortError' ? 'Request timed out after 10000ms' : err.message;
      console.warn(
        `[WordPress GraphQL API] Error contacting ${safeEndpointLabel(GRAPHQL_ENDPOINT)}: ${reason}`
      );
    }
    return null;
  }
}

/**
 * Universal fetch method for WordPress REST API + ACF REST API.
 */
export async function fetchWPRest<T>(
  endpoint: string,
  options: RequestInit = {},
  tags: string[] = [],
  isDraft: boolean = false
): Promise<T | null> {
  if (!WP_URL || process.env.NEXT_PUBLIC_WORDPRESS_MOCK_MODE === 'true') {
    return null;
  }

  const url = endpoint.startsWith('http') ? endpoint : `${REST_ENDPOINT}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    const headers = new Headers(options.headers);
    if (!headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }
    const authHeader = isDraft ? getAuthHeaderValue(process.env.WORDPRESS_AUTH_REFRESH_TOKEN) : null;
    if (authHeader) {
      headers.set('Authorization', authHeader);
    }

    const res = await fetch(url, {
      ...options,
      headers,
      signal: controller.signal,
      ...(isDraft
        ? { cache: 'no-store' as const }
        : {
            next: {
              revalidate: 60,
              tags,
            },
          }),
    });

    clearTimeout(timeout);

    if (!res.ok) {
      console.warn(
        `[WordPress REST API] HTTP ${res.status} from ${safeEndpointLabel(url)}`
      );
      return null;
    }

    return await res.json() as T;
  } catch (err) {
    if (err instanceof Error) {
      const reason = err.name === 'AbortError' ? 'Request timed out after 10000ms' : err.message;
      console.warn(
        `[WordPress REST API] Error contacting ${safeEndpointLabel(url)}: ${reason}`
      );
    }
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
    `query SiteSettingsQuery {
      siteSettings {
        brandName
        tagline
        logoUrl
        email
        phone
        whatsappUrl
        location
        footerDescription
        copyrightText
        footerStatement
        instagram
        linkedin
        behance
        dribbble
      }
    }`,
    {},
    ['settings']
  );
  if (data?.siteSettings) {
    const s = data.siteSettings;
    return {
      brandName: s.brandName || "Color Vision",
      tagline: s.tagline || "Design That Matters.",
      logoUrl: s.logoUrl || "/logo.png",
      email: s.email || "info@colorvision.lk",
      phone: s.phone || "+94 76 142 8445",
      whatsappUrl: s.whatsappUrl || "https://wa.me/94761428445",
      location: s.location || "Colombo, Sri Lanka",
      footerDescription:
        s.footerDescription ||
        "Creative design team based in Sri Lanka, helping ambitious businesses turn ideas into clear brands, digital products, and meaningful experiences.",
      socialLinks: {
        instagram: s.instagram || "https://instagram.com/colorvision",
        linkedin: s.linkedin || "https://linkedin.com/company/colorvision",
        behance: s.behance || "https://behance.net/colorvision",
        dribbble: s.dribbble || "https://dribbble.com/colorvision",
      },
      copyrightText: s.copyrightText || "© Color Vision. All rights reserved.",
      footerStatement: s.footerStatement || "Ideas, made clear.",
    };
  }
  
  return {
    brandName: "Color Vision",
    tagline: "Design That Matters.",
    logoUrl: "/logo.png",
    email: "info@colorvision.lk",
    phone: "+94 76 142 8445",
    whatsappUrl: "https://wa.me/94761428445",
    location: "Sri Lanka",
    footerDescription: "Creative design team based in Sri Lanka, helping ambitious businesses turn ideas into clear brands, digital products, and meaningful experiences.",
    socialLinks: {
      instagram: "https://instagram.com/colorvision",
      linkedin: "https://linkedin.com/company/colorvision",
      behance: "https://behance.net/colorvision",
      dribbble: "https://dribbble.com/colorvision"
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

export async function getHomepageSections(isDraft: boolean = false): Promise<HomepageSection[]> {
  // 1. Try WPGraphQL query for dynamic Gutenberg block sections
  const data = await fetchWP(`
    query HomepageSections {
      page(id: "home", idType: URI) {
        homepageSectionsJson
      }
    }
  `, {}, ['homepage', 'homepage-sections'], isDraft);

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
  const restData = await fetchWPRest<HomepageSection[]>('/colorvision/v1/home-sections', {}, ['homepage', 'homepage-sections'], isDraft);
  if (Array.isArray(restData) && restData.length > 0) {
    return restData;
  }

  // 3. Fallback to default canonical order
  return defaultHomepageSections;
}

export async function getHero(isDraft: boolean = false): Promise<HeroContent> {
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
  `, {}, ['homepage', 'hero'], isDraft);

  if (data?.page?.homepageFields) {
    const h = data.page.homepageFields;
    const heading = [h.heroHeadingLine1, h.heroHeadingLine2].filter(Boolean).join(" ") || "We transform ideas";
    return {
      eyebrow: h.heroEyebrow || "CREATIVE DESIGN TEAM · SRI LANKA",
      heading,
      headingLine1: h.heroHeadingLine1 || "WE TRANSFORM",
      headingLine2: h.heroHeadingLine2 || "IDEAS INTO",
      headingHighlight: h.heroHeadingHighlight || "EXPERIENCES.",
      highlightedText: h.heroHeadingHighlight || "into meaningful experiences.",
      description: h.heroDescription || "We combine creative thinking, thoughtful design and AI-powered solutions to transform ideas into meaningful digital experiences — helping businesses move forward faster.",
      primaryCtaLabel: h.heroPrimaryCtaLabel || "VIEW OUR WORK →",
      primaryCtaUrl: h.heroPrimaryCtaUrl || "#work",
      secondaryCtaLabel: h.heroSecondaryCtaLabel || "START A PROJECT →",
      secondaryCtaUrl: h.heroSecondaryCtaUrl || "/contact"
    };
  }
  
  return {
    eyebrow: "CREATIVE DESIGN TEAM · SRI LANKA",
    heading: "We transform ideas",
    headingLine1: "WE TRANSFORM",
    headingLine2: "IDEAS INTO",
    headingHighlight: "EXPERIENCES.",
    highlightedText: "into meaningful experiences.",
    description: "We combine creative thinking, thoughtful design and AI-powered solutions to transform ideas into meaningful digital experiences — helping businesses move forward faster.",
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
      description: a.aboutDescription || "Color Vision is a creative design team based in Sri Lanka, working across brand identity, UI/UX design, digital products, websites, design systems, and visual communication.",
      secondaryDescription: "We believe good design sits between what a business needs to achieve and what people need to understand. That's why we don't begin with colours, screens, or trends. We begin with the problem.",
      ctaLabel: "LET'S TALK ABOUT YOUR PROJECT",
      ctaUrl: "/contact"
    };
  }

  return {
    eyebrow: "ABOUT COLOR VISION",
    heading: "We turn ideas\ninto clear,\nexperiences.",
    highlightedHeading: "meaningful",
    description: "Color Vision is a creative design team based in Sri Lanka, working across brand identity, UI/UX design, digital products, websites, design systems, and visual communication.",
    secondaryDescription: "We believe good design sits between what a business needs to achieve and what people need to understand. That's why we don't begin with colours, screens, or trends. We begin with the problem.",
    ctaLabel: "LET'S TALK ABOUT YOUR PROJECT",
    ctaUrl: "/contact"
  };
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
          category?: string | string[];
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
        category: normalizeScalarValue(sf.category, "Design"),
        slug: node.slug || node.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')
      };
    });
  }

  return [
    {
      id: "1",
      serviceNumber: "01",
      name: "Brand Identity",
      shortDescription: "AI-assisted research, visual exploration and creative ideation, supported by human-led brand strategy and distinctive identity development.",
      longDescription: "AI-assisted research, visual exploration and creative ideation, supported by human-led brand strategy and distinctive identity development.",
      category: "Branding",
      slug: "brand-identity"
    },
    {
      id: "2",
      serviceNumber: "02",
      name: "UI/UX Design",
      shortDescription: "AI-supported research, workflow optimization, interface exploration and faster design iteration, guided by user needs and design expertise.",
      longDescription: "AI-supported research, workflow optimization, interface exploration and faster design iteration, guided by user needs and design expertise.",
      category: "Design",
      slug: "ui-ux-design"
    },
    {
      id: "3",
      serviceNumber: "03",
      name: "Digital Product Design",
      shortDescription: "Intelligent workflows that help simplify complex product requirements, accelerate exploration and improve product design processes.",
      longDescription: "Intelligent workflows that help simplify complex product requirements, accelerate exploration and improve product design processes.",
      category: "Product",
      slug: "digital-product-design"
    },
    {
      id: "4",
      serviceNumber: "04",
      name: "Web Design",
      shortDescription: "Modern design and development workflows that combine creative direction, intelligent tools and efficient production.",
      longDescription: "Modern design and development workflows that combine creative direction, intelligent tools and efficient production.",
      category: "Web",
      slug: "web-design"
    },
    {
      id: "5",
      serviceNumber: "05",
      name: "Design Systems",
      shortDescription: "Structured and reusable design foundations, supported by efficient documentation and workflow improvements.",
      longDescription: "Structured and reusable design foundations, supported by efficient documentation and workflow improvements.",
      category: "Systems",
      slug: "design-systems"
    },
    {
      id: "6",
      serviceNumber: "06",
      name: "Visual Communication",
      shortDescription: "AI-assisted creative exploration and visual production, guided by human judgement, brand consistency and communication objectives.",
      longDescription: "AI-assisted creative exploration and visual production, guided by human judgement, brand consistency and communication objectives.",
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
                node {
                  sourceUrl
                  altText
                }
              }
              thumbnailImage {
                node {
                  sourceUrl
                  altText
                }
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
          projectStatus?: string | string[];
          featuredProject?: boolean;
          servicesProvided?: string;
          toolsUsed?: string;
          liveUrl?: string;
          heroImage?: AcfImageField;
          thumbnailImage?: AcfImageField;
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
      const isComingSoon = normalizeScalarValue(pf.projectStatus) === "COMING_SOON";
      const thumbImg = unwrapAcfImage(pf.thumbnailImage);
      const heroImg = unwrapAcfImage(pf.heroImage);
      const featuredImg = thumbImg?.sourceUrl || heroImg?.sourceUrl || null;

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

  // If WordPress responded successfully with 0 projects, respect the empty CMS state
  if (data?.projects?.edges && data.projects.edges.length === 0) {
    return [];
  }

  // If WordPress connection is configured (mock mode false) or in production, do not resurrect fallback projects
  if (data !== null || !allowDemoFallback()) {
    if (data === null && process.env.NEXT_PUBLIC_WORDPRESS_MOCK_MODE === 'false') {
      console.error('[WordPress CMS] Unable to reach WordPress for projects while mock mode is disabled.');
    }
    return [];
  }

  // Fallback Data (Preserves established showcase projects only when WP is unreachable)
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
      description: "We combine client immersion with AI-assisted research to understand your business, audience, goals and challenges faster and more thoroughly."
    },
    {
      id: "2",
      stepNumber: "02",
      stepLabel: "DEFINE",
      title: "Find the right direction",
      description: "We synthesize insights, streamline problem framing and establish a focused strategic direction guided by human judgement and business priorities."
    },
    {
      id: "3",
      stepNumber: "03",
      stepLabel: "DESIGN",
      title: "Explore the possibilities",
      description: "We use intelligent workflows to accelerate visual exploration and concept generation, translating ideas into purposeful designs and intuitive experiences."
    },
    {
      id: "4",
      stepNumber: "04",
      stepLabel: "REFINE",
      title: "Make the details count",
      description: "We rigorously review, test and iterate on the design, using efficient feedback workflows to ensure every detail meets our uncompromising quality standards."
    },
    {
      id: "5",
      stepNumber: "05",
      stepLabel: "DELIVER",
      title: "Ready for the real world",
      description: "We prepare production-ready assets, clear documentation and comprehensive design foundations for seamless real-world implementation."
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
            featuredImage {
              node {
                sourceUrl
              }
            }
            resolvedService {
              databaseId
              title
              slug
            }
            resolvedProject {
              databaseId
              title
              slug
            }
            legacyServiceCategory
            legacyProjectReference
            testimonialFields {
              clientRole
              companyName
              quote
              companyLogo {
                node {
                  sourceUrl
                }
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
        featuredImage?: { node?: { sourceUrl?: string } };
        resolvedService?: { databaseId?: number; title?: string; slug?: string } | null;
        resolvedProject?: { databaseId?: number; title?: string; slug?: string } | null;
        legacyServiceCategory?: string | null;
        legacyProjectReference?: string | null;
        testimonialFields?: {
          clientRole?: string;
          companyName?: string;
          quote?: string;
          serviceCategory?: string;
          projectReference?: string;
          companyLogo?: AcfImageField;
        };
      };
    }, index: number) => {
      const n = edge.node;
      const tf = n.testimonialFields || {};
      const resolvedServiceTitle = n.resolvedService?.title?.trim() || undefined;
      const resolvedProjectTitle = n.resolvedProject?.title?.trim() || undefined;

      return {
        id: n.id || `testimonial-${index + 1}`,
        clientName: n.title,
        clientRole: tf.clientRole || "Client Partner",
        companyName: tf.companyName || "Organization",
        testimonial: tf.quote || "",
        clientPhoto: n.featuredImage?.node?.sourceUrl || null,
        companyLogo: unwrapAcfImage(tf.companyLogo)?.sourceUrl || null,
        projectReference: resolvedProjectTitle || n.legacyProjectReference || tf.projectReference || undefined,
        projectSlug: n.resolvedProject?.slug || undefined,
        serviceCategory: resolvedServiceTitle || n.legacyServiceCategory || tf.serviceCategory || undefined,
        serviceSlug: n.resolvedService?.slug || undefined,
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
    `query CaseStudyBySlug($slug: ID!, $asPreview: Boolean = false) {
      project(id: $slug, idType: SLUG, asPreview: $asPreview) {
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
            node {
              sourceUrl
              altText
            }
          }
          thumbnailImage {
            node {
              sourceUrl
              altText
            }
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
    { slug, asPreview: isDraft },
    ["project", `project-${slug}`],
    isDraft
  );

  if (data?.project) {
    const p = data.project;
    if (!isDraft && typeof p.status === 'string' && p.status.toLowerCase() !== 'publish') {
      return null;
    }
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

    const resolvedHeroImg = unwrapAcfImage(pf.heroImage);
    const heroImage = resolvedHeroImg
      ? {
          src: resolvedHeroImg.sourceUrl,
          alt: resolvedHeroImg.altText || `${p.title} Hero presentation`,
          aspectRatio: "16/9"
        }
      : (demoCaseStudies[slug]?.heroImage || null);

    const resolvedThumbImg = unwrapAcfImage(pf.thumbnailImage);
    const thumbnailImage = resolvedThumbImg
      ? {
          src: resolvedThumbImg.sourceUrl,
          alt: resolvedThumbImg.altText || `${p.title} Thumbnail preview`,
          aspectRatio: "4/3"
        }
      : (demoCaseStudies[slug]?.thumbnailImage || null);

    const isComingSoon = normalizeScalarValue(pf.projectStatus) === "COMING_SOON";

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

  // If WordPress responded cleanly, or demo fallback is disallowed, do not resurrect deleted projects
  if (data !== null || !allowDemoFallback()) {
    return null;
  }

  // Graceful local demonstration data adapter (only in mock/offline mode when WP is unreachable)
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
  
  // If WordPress responded or demo fallback is disallowed, return only live WordPress slugs
  if (wpProjects?.projects?.edges || !allowDemoFallback()) {
    return liveSlugs;
  }

  const fallback = await getProjects();
  const allSlugs = new Set([
    ...liveSlugs,
    ...Object.keys(demoCaseStudies),
    ...fallback.map((p) => p.slug),
  ]);
  return Array.from(allSlugs);
}

/**
 * Filtered slugs for production sitemap generation (Task 4 & Task 5).
 * Strictly excludes Coming Soon and unpublished projects from public search engine indexes.
 */
export async function getPublishedCaseStudySlugs(): Promise<string[]> {
  const wpProjects = await fetchWP(`
    query PublishedProjectSlugs {
      projects(first: 100) {
        edges {
          node {
            slug
            projectFields {
              projectStatus
            }
          }
        }
      }
    }
  `, {}, ['projects']);

  if (wpProjects?.projects?.edges) {
    return wpProjects.projects.edges
      .filter((e: { node: { slug: string; projectFields?: { projectStatus?: string | string[] } } }) => {
        return normalizeScalarValue(e.node.projectFields?.projectStatus) !== 'COMING_SOON';
      })
      .map((e: { node: { slug: string } }) => e.node.slug);
  }

  if (!allowDemoFallback()) {
    return [];
  }

  // Fallback to published demo projects excluding coming-soon items
  const fallback = await getProjects();
  return fallback
    .filter((p) => p.status !== "COMING_SOON")
    .map((p) => p.slug);
}

/**
 * Testimonial verification helper for pre-launch content integrity (Task 6).
 * Ensures placeholder demo cards and synthetic reviews are never exposed publicly.
 */
export function isVerifiedTestimonial(t: Testimonial): boolean {
  if (!t.clientName || !t.testimonial) return false;
  if (t.id && (t.id.startsWith("demo-") || t.id.includes("placeholder"))) return false;
  if (t.clientName.includes("[Demo Placeholder]")) return false;
  if (/lorem ipsum/i.test(t.testimonial)) return false;
  const placeholderTitles = [
    "Client Partner",
    "Design Director",
    "Founder & CEO",
    "VP of Engineering",
    "Managing Director",
    "Head of Product",
  ];
  if (placeholderTitles.includes(t.clientName.trim())) return false;
  return true;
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
            menuOrder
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
    type RawFaqNode = {
      id: string;
      title: string;
      menuOrder?: number;
      faqFields?: { question?: string; answer?: string; displayOrder?: number };
    };
    const sortedEdges = [...data.faqs.edges].sort((a: { node: RawFaqNode }, b: { node: RawFaqNode }) => {
      const orderA = Number(a.node.faqFields?.displayOrder) || a.node.menuOrder || 999;
      const orderB = Number(b.node.faqFields?.displayOrder) || b.node.menuOrder || 999;
      return orderA - orderB;
    });

    return {
      eyebrow: "GOOD TO KNOW / FAQ",
      heading: "Frequently Asked Questions",
      description: "Everything you need to know about working with Color Vision, our design process, timelines, deliverables and how we collaborate.",
      items: sortedEdges.map((edge: { node: RawFaqNode }, index: number) => ({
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
        aboutSectionsJson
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
          founderBio
          founderPortrait {
            sourceUrl
            altText
          }
          founderLinkedin
          founderBehance
          founderWhatsapp
          founderFacebook
          founderInstagram
          founderDribbble
          founderWebsite
          founderQuoteLine1
          founderQuoteHighlight
          founderQuoteLine2
          founderQuoteSupporting
        }
      }
    }
  `, {}, ["about"]);

  if (data?.page?.aboutSectionsJson) {
    try {
      const sections = JSON.parse(data.page.aboutSectionsJson);
      if (Array.isArray(sections) && sections.length > 0) {
        const result: AboutPageData = { ...defaultAboutData };

        for (const s of sections) {
          if (!s || s.isEnabled === false) continue;
          const attrs = s.attributes || {};

          if (s.slug === 'about-hero') {
            result.hero = {
              ...result.hero,
              eyebrow: attrs.eyebrow || result.hero.eyebrow,
              headingLine1: attrs.headingLine1 || result.hero.headingLine1,
              headingLine2: attrs.headingLine2 || result.hero.headingLine2,
              description: attrs.description || result.hero.description,
              primaryAction: {
                label: attrs.primaryCtaLabel || result.hero.primaryAction?.label || "EXPLORE OUR STORY",
                href: attrs.primaryCtaUrl || result.hero.primaryAction?.href || "#story",
              },
              secondaryAction: {
                label: attrs.secondaryCtaLabel || result.hero.secondaryAction?.label || "MEET THE FOUNDER",
                href: attrs.secondaryCtaUrl || result.hero.secondaryAction?.href || "#founder",
              },
            };
          } else if (s.slug === 'about-story') {
            const parsedStoryParagraphs = attrs.paragraphs
              ? (typeof attrs.paragraphs === 'string'
                  ? attrs.paragraphs.split(/\n\n+/).map((p: string) => p.trim()).filter(Boolean)
                  : attrs.paragraphs)
              : result.story.paragraphs;

            result.story = {
              ...result.story,
              eyebrow: attrs.eyebrow || result.story.eyebrow,
              heading: attrs.heading || result.story.heading,
              highlightStatement: attrs.highlightStatement || result.story.highlightStatement,
              paragraphs: parsedStoryParagraphs.length > 0 ? parsedStoryParagraphs : result.story.paragraphs,
              headingTextBefore: attrs.headingTextBefore,
              highlightedText: attrs.highlightedText,
              headingTextAfter: attrs.headingTextAfter,
              highlightStyle: attrs.highlightStyle,
              highlightColor: attrs.highlightColor,
              enableUnderline: attrs.enableUnderline !== false,
              underlineColor: attrs.underlineColor,
            };
          } else if (s.slug === 'about-philosophy') {
            const parsedPrinciples = attrs.principles
              ? attrs.principles.split('\n').map((line: string) => line.trim()).filter(Boolean).map((line: string) => {
                  const parts = line.split('|').map((p: string) => p.trim());
                  return {
                    number: parts[0] || '01',
                    title: parts[1] || '',
                    description: parts[2] || '',
                  };
                })
              : result.philosophy.principles;

            result.philosophy = {
              ...result.philosophy,
              eyebrow: attrs.eyebrow || result.philosophy.eyebrow,
              heading: attrs.heading || result.philosophy.heading,
              principles: parsedPrinciples.length > 0 ? parsedPrinciples : result.philosophy.principles,
              headingTextBefore: attrs.headingTextBefore,
              highlightedText: attrs.highlightedText,
              headingTextAfter: attrs.headingTextAfter,
              highlightStyle: attrs.highlightStyle,
              highlightColor: attrs.highlightColor,
              enableUnderline: attrs.enableUnderline !== false,
              underlineColor: attrs.underlineColor,
            };
          } else if (s.slug === 'about-founder') {
            const parsedBio = typeof attrs.bio === 'string' && attrs.bio.trim()
              ? attrs.bio
                  .replace(/<\/p>\s*<p[^>]*>/gi, '\n\n')
                  .replace(/<[^>]*>/g, '')
                  .split(/\n\n+/)
                  .map((p: string) => p.trim())
                  .filter(Boolean)
              : [];

            result.founder = {
              ...result.founder,
              eyebrow: decodeHtmlEntities(attrs.eyebrow || result.founder.eyebrow),
              headingBefore: decodeHtmlEntities(attrs.headingBefore || result.founder.headingBefore),
              headingHighlight: decodeHtmlEntities(attrs.headingHighlight || result.founder.headingHighlight),
              name: decodeHtmlEntities(attrs.name || result.founder.name),
              role: decodeHtmlEntities(attrs.role || result.founder.role),
              location: decodeHtmlEntities(attrs.location || result.founder.location),
              bioParagraphs: parsedBio.length > 0 ? parsedBio.map(decodeHtmlEntities) : result.founder.bioParagraphs,
              imageSrc: attrs.portraitUrl || result.founder.imageSrc,
              imageAlt: decodeHtmlEntities(attrs.portraitAlt || result.founder.imageAlt),
              linkedinUrl: normalizeUrlValue(attrs.linkedinUrl) || result.founder.linkedinUrl,
              behanceUrl: normalizeUrlValue(attrs.behanceUrl) || result.founder.behanceUrl,
              whatsappUrl: normalizeUrlValue(attrs.whatsappUrl) || result.founder.whatsappUrl,
              facebookUrl: normalizeUrlValue(attrs.facebookUrl) || result.founder.facebookUrl,
              instagramUrl: normalizeUrlValue(attrs.instagramUrl) || result.founder.instagramUrl,
              dribbbleUrl: normalizeUrlValue(attrs.dribbbleUrl) || result.founder.dribbbleUrl,
              websiteUrl: normalizeUrlValue(attrs.websiteUrl) || result.founder.websiteUrl,
            };
          } else if (s.slug === 'about-quote') {
            result.founderQuote = {
              quoteLine1: attrs.quoteLine1 || result.founderQuote.quoteLine1,
              quoteHighlight: attrs.quoteHighlight || result.founderQuote.quoteHighlight,
              quoteLine2: attrs.quoteLine2 || result.founderQuote.quoteLine2,
              supportingText: attrs.supportingText || result.founderQuote.supportingText,
            };
          } else if (s.slug === 'about-cta') {
            result.cta = {
              ...result.cta,
              eyebrow: attrs.eyebrow || result.cta.eyebrow,
              heading: attrs.heading || result.cta.heading,
              description: attrs.description || result.cta.description,
              primaryAction: {
                label: attrs.primaryCtaLabel || result.cta.primaryAction.label,
                href: attrs.primaryCtaUrl || result.cta.primaryAction.href,
              },
              secondaryAction: {
                label: attrs.secondaryCtaLabel || result.cta.secondaryAction.label,
                href: attrs.secondaryCtaUrl || result.cta.secondaryAction.href,
              },
              headingTextBefore: attrs.headingTextBefore,
              highlightedText: attrs.highlightedText,
              headingTextAfter: attrs.headingTextAfter,
              highlightStyle: attrs.highlightStyle,
              highlightColor: attrs.highlightColor,
              enableUnderline: attrs.enableUnderline !== false,
              underlineColor: attrs.underlineColor,
            };
          }
        }

        return result;
      }
    } catch (e) {
      console.warn("Failed to parse aboutSectionsJson:", e);
    }
  }

  if (data?.page?.aboutFields) {
    const f = data.page.aboutFields;
    const parsedStoryParagraphs = f.storyParagraphs
      ? (typeof f.storyParagraphs === 'string'
          ? f.storyParagraphs.split(/\n\n+/).map((p: string) => p.trim()).filter(Boolean)
          : f.storyParagraphs)
      : defaultAboutData.story.paragraphs;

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
        paragraphs: parsedStoryParagraphs.length > 0 ? parsedStoryParagraphs : defaultAboutData.story.paragraphs,
      },
      founder: {
        ...defaultAboutData.founder,
        name: f.founderName || defaultAboutData.founder.name,
        role: f.founderRole || defaultAboutData.founder.role,
        location: f.founderLocation || defaultAboutData.founder.location,
        bioParagraphs: f.founderBio
          ? (typeof f.founderBio === 'string'
              ? f.founderBio
                  .replace(/<\/p>\s*<p[^>]*>/gi, '\n\n')
                  .replace(/<[^>]*>/g, '')
                  .split(/\n\n+/)
                  .map((p: string) => p.trim())
                  .filter(Boolean)
              : defaultAboutData.founder.bioParagraphs)
          : defaultAboutData.founder.bioParagraphs,
        imageSrc: f.founderPortrait?.sourceUrl || defaultAboutData.founder.imageSrc,
        imageAlt: f.founderPortrait?.altText || defaultAboutData.founder.imageAlt,
        linkedinUrl: f.founderLinkedin || defaultAboutData.founder.linkedinUrl,
        behanceUrl: f.founderBehance || defaultAboutData.founder.behanceUrl,
        whatsappUrl: f.founderWhatsapp || defaultAboutData.founder.whatsappUrl,
        facebookUrl: f.founderFacebook || defaultAboutData.founder.facebookUrl,
        instagramUrl: f.founderInstagram || defaultAboutData.founder.instagramUrl,
        dribbbleUrl: f.founderDribbble || defaultAboutData.founder.dribbbleUrl,
        websiteUrl: f.founderWebsite || defaultAboutData.founder.websiteUrl,
      },
      founderQuote: {
        quoteLine1: f.founderQuoteLine1 || defaultAboutData.founderQuote.quoteLine1,
        quoteHighlight: f.founderQuoteHighlight || defaultAboutData.founderQuote.quoteHighlight,
        quoteLine2: f.founderQuoteLine2 || defaultAboutData.founderQuote.quoteLine2,
        supportingText: f.founderQuoteSupporting || defaultAboutData.founderQuote.supportingText,
      }
    };
  }

  return defaultAboutData;
}

/**
 * Dedicated Contact Page content getter.
 * Fetches dynamic Gutenberg sections or ACF fields from WordPress with resilient fallbacks.
 */
export async function getContactPage(): Promise<ContactPageData> {
  const data = await fetchWP(`
    query ContactPage {
      page(id: "contact", idType: URI) {
        contactSectionsJson
        contactFields {
          heroEyebrow
          heroHeading1
          heroHeading2
          heroDescription
          email
          secondaryEmail
          phone
          whatsappNumber
          whatsappUrl
          location
          businessHours
          linkedinUrl
          behanceUrl
          facebookUrl
          instagramUrl
          dribbbleUrl
          websiteUrl
          formHeading
          formDescription
          formSubmitLabel
          formSuccessMessage
          formErrorMessage
          formRecipientEmail
          workflowHeading
          workflowResponseTime
          seoTitle
          metaDescription
        }
      }
    }
  `, {}, ["contact"]);

  if (data?.page?.contactSectionsJson) {
    try {
      const sections = JSON.parse(data.page.contactSectionsJson);
      if (Array.isArray(sections) && sections.length > 0) {
        const result: ContactPageData = { ...defaultContactData };

        for (const s of sections) {
          if (!s || s.isEnabled === false) continue;
          const attrs = s.attributes || {};

          if (s.slug === 'contact-hero') {
            result.hero = {
              ...result.hero,
              eyebrow: attrs.eyebrow || result.hero.eyebrow,
              headingLine1: attrs.headingLine1 || result.hero.headingLine1,
              headingLine2: attrs.headingLine2 || result.hero.headingLine2,
              description: attrs.description || result.hero.description,
              headingTextBefore: attrs.headingTextBefore,
              highlightedText: attrs.highlightedText,
              headingTextAfter: attrs.headingTextAfter,
              highlightStyle: attrs.highlightStyle,
              highlightColor: attrs.highlightColor,
              enableUnderline: attrs.enableUnderline !== false,
              underlineColor: attrs.underlineColor,
            };
          } else if (s.slug === 'contact-channels') {
            result.info = {
              ...result.info,
              heading: attrs.heading || result.info.heading,
              email: attrs.primaryEmail || result.info.email,
              secondaryEmail: attrs.secondaryEmail,
              phone: attrs.phone || result.info.phone,
              whatsappNumber: attrs.whatsappNumber,
              whatsappUrl: attrs.whatsappUrl || result.info.whatsappUrl,
              location: attrs.location || result.info.location,
              businessHours: attrs.businessHours,
              linkedinUrl: attrs.linkedinUrl,
              behanceUrl: attrs.behanceUrl,
              facebookUrl: attrs.facebookUrl,
              instagramUrl: attrs.instagramUrl,
              dribbbleUrl: attrs.dribbbleUrl,
              websiteUrl: attrs.websiteUrl,
            };
          } else if (s.slug === 'contact-form') {
            const parsedServices = attrs.serviceOptions
              ? (typeof attrs.serviceOptions === 'string'
                  ? attrs.serviceOptions.split('\n').map((l: string) => l.trim()).filter(Boolean)
                  : attrs.serviceOptions)
              : result.form.serviceOptions;

            const parsedBudgets = attrs.budgetOptions
              ? (typeof attrs.budgetOptions === 'string'
                  ? attrs.budgetOptions.split('\n').map((l: string) => l.trim()).filter(Boolean)
                  : attrs.budgetOptions)
              : result.form.budgetOptions;

            result.form = {
              ...result.form,
              heading: attrs.heading || result.form.heading,
              description: attrs.description || result.form.description,
              serviceOptions: parsedServices.length > 0 ? parsedServices : result.form.serviceOptions,
              budgetOptions: parsedBudgets.length > 0 ? parsedBudgets : result.form.budgetOptions,
              nameLabel: attrs.nameLabel,
              emailLabel: attrs.emailLabel,
              companyLabel: attrs.companyLabel,
              serviceLabel: attrs.serviceLabel,
              budgetLabel: attrs.budgetLabel,
              detailsLabel: attrs.detailsLabel,
              submitButtonLabel: attrs.submitButtonLabel,
              successMessage: attrs.successMessage,
              errorMessage: attrs.errorMessage,
              recipientEmail: attrs.recipientEmail,
            };
          } else if (s.slug === 'contact-workflow') {
            const parsedSteps = attrs.steps
              ? attrs.steps.split('\n').map((l: string) => l.trim()).filter(Boolean).map((line: string) => {
                  const parts = line.split('|').map((p: string) => p.trim());
                  return {
                    number: parts[0] || '01',
                    title: parts[1] || '',
                    description: parts[2] || '',
                  };
                })
              : result.whatHappensNext.steps;

            result.whatHappensNext = {
              ...result.whatHappensNext,
              heading: attrs.heading || result.whatHappensNext.heading,
              expectedResponseTime: attrs.expectedResponseTime,
              steps: parsedSteps.length > 0 ? parsedSteps : result.whatHappensNext.steps,
            };
          }
        }

        if (data.page.contactFields) {
          result.seoTitle = data.page.contactFields.seoTitle || result.seoTitle;
          result.metaDescription = data.page.contactFields.metaDescription || result.metaDescription;
        }

        return result;
      }
    } catch (e) {
      console.warn("Failed to parse contactSectionsJson:", e);
    }
  }

  if (data?.page?.contactFields) {
    const f = data.page.contactFields;
    return {
      ...defaultContactData,
      hero: {
        ...defaultContactData.hero,
        eyebrow: f.heroEyebrow || defaultContactData.hero.eyebrow,
        headingLine1: f.heroHeading1 || defaultContactData.hero.headingLine1,
        headingLine2: f.heroHeading2 || defaultContactData.hero.headingLine2,
        description: f.heroDescription || defaultContactData.hero.description,
      },
      info: {
        ...defaultContactData.info,
        email: f.email || defaultContactData.info.email,
        secondaryEmail: f.secondaryEmail,
        phone: f.phone || defaultContactData.info.phone,
        whatsappNumber: f.whatsappNumber,
        whatsappUrl: f.whatsappUrl || defaultContactData.info.whatsappUrl,
        location: f.location || defaultContactData.info.location,
        businessHours: f.businessHours,
        linkedinUrl: f.linkedinUrl,
        behanceUrl: f.behanceUrl,
        facebookUrl: f.facebookUrl,
        instagramUrl: f.instagramUrl,
        dribbbleUrl: f.dribbbleUrl,
        websiteUrl: f.websiteUrl,
      },
      form: {
        ...defaultContactData.form,
        heading: f.formHeading || defaultContactData.form.heading,
        description: f.formDescription || defaultContactData.form.description,
        submitButtonLabel: f.formSubmitLabel,
        successMessage: f.formSuccessMessage,
        errorMessage: f.formErrorMessage,
        recipientEmail: f.formRecipientEmail,
      },
      whatHappensNext: {
        ...defaultContactData.whatHappensNext,
        heading: f.workflowHeading || defaultContactData.whatHappensNext.heading,
        expectedResponseTime: f.workflowResponseTime,
      },
      seoTitle: f.seoTitle,
      metaDescription: f.metaDescription,
    };
  }

  return defaultContactData;
}

function decodeLegalHtmlText(rawHtml: string): string {
  return rawHtml
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/?[^>]+>/g, "")
    .replace(/&#(\d+);/g, (_, dec) => String.fromCharCode(Number(dec)))
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .split("\n")
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .join("\n");
}

function parseWordPressLegalHtml(html: string): {
  introduction?: string;
  lastUpdated?: string;
  sections: LegalSection[];
} {
  const headingRegex = /<h2[^>]*>([\s\S]*?)<\/h2>/gi;
  const matches = Array.from(html.matchAll(headingRegex));
  if (matches.length === 0) {
    return { sections: [] };
  }

  // Extract pre-section metadata (Last Updated + Intro paragraphs)
  const preamble = html.slice(0, matches[0].index ?? 0);
  const introParagraphs: string[] = [];
  let parsedLastUpdated: string | undefined;

  for (const pMatch of preamble.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)) {
    const text = decodeLegalHtmlText(pMatch[1]);
    if (!text) continue;
    const updatedMatch = text.match(/^Last Updated:\s*(.+)$/i);
    if (updatedMatch) {
      parsedLastUpdated = updatedMatch[1].trim();
    } else {
      introParagraphs.push(text);
    }
  }

  const sections: LegalSection[] = [];
  const tokenRegex = /<h3[^>]*>([\s\S]*?)<\/h3>|<ul[^>]*>([\s\S]*?)<\/ul>|<p[^>]*>([\s\S]*?)<\/p>/gi;

  for (let i = 0; i < matches.length; i++) {
    const headingText = decodeLegalHtmlText(matches[i][1]);
    if (!headingText) continue;

    const startIdx = (matches[i].index ?? 0) + matches[i][0].length;
    const endIdx = i + 1 < matches.length ? (matches[i + 1].index ?? html.length) : html.length;
    const bodyHtml = html.slice(startIdx, endIdx);

    const numMatch = headingText.match(/^(\d+)\.\s*(.+)$/);
    const sectionNumber = numMatch
      ? numMatch[1].padStart(2, "0")
      : String(sections.length + 1).padStart(2, "0");
    const cleanTitle = (numMatch ? numMatch[2] : headingText).trim();
    const rawSlug = cleanTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const id = rawSlug === "contact-us" ? "contact" : rawSlug || `section-${sections.length + 1}`;

    const content: string[] = [];
    const bulletPoints: string[] = [];
    const trailingContent: string[] = [];
    const subsections: LegalSubsection[] = [];
    let currentSub: LegalSubsection | null = null;

    for (const token of bodyHtml.matchAll(tokenRegex)) {
      if (token[1] !== undefined) {
        const subtitle = decodeLegalHtmlText(token[1]);
        if (subtitle) {
          currentSub = { subtitle, paragraphs: [] };
          subsections.push(currentSub);
        }
      } else if (token[2] !== undefined) {
        const items = Array.from(token[2].matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi))
          .map((m) => decodeLegalHtmlText(m[1]))
          .filter(Boolean);
        if (items.length > 0) {
          if (currentSub) {
            currentSub.bulletPoints = [...(currentSub.bulletPoints || []), ...items];
          } else {
            bulletPoints.push(...items);
          }
        }
      } else if (token[3] !== undefined) {
        const pText = decodeLegalHtmlText(token[3]);
        if (!pText) continue;
        if (currentSub) {
          if (currentSub.bulletPoints && currentSub.bulletPoints.length > 0) {
            currentSub.afterParagraphs = [...(currentSub.afterParagraphs || []), pText];
          } else {
            currentSub.paragraphs.push(pText);
          }
        } else if (bulletPoints.length > 0) {
          trailingContent.push(pText);
        } else {
          content.push(pText);
        }
      }
    }

    sections.push({
      id,
      sectionNumber,
      title: cleanTitle,
      content,
      ...(bulletPoints.length > 0 ? { bulletPoints } : {}),
      ...(trailingContent.length > 0 ? { trailingContent } : {}),
      ...(subsections.length > 0 ? { subsections } : {}),
    });
  }

  return {
    introduction: introParagraphs.length > 0 ? introParagraphs.join(" ") : undefined,
    lastUpdated: parsedLastUpdated,
    sections,
  };
}

/**
 * Legal page content getter (Privacy Policy / Terms & Conditions).
 */
export async function getLegalPage(slug: "privacy-policy" | "terms-and-conditions"): Promise<LegalPageData> {
  const fallback = slug === "privacy-policy" ? privacyPolicyData : termsAndConditionsData;

  const data = await fetchWP(`
    query LegalPageBySlug($slug: ID!) {
      page(id: $slug, idType: URI) {
        id
        title
        content
        date
        modified
      }
    }
  `, { slug }, [slug, "legal"]);

  if (data?.page) {
    const p = data.page;
    const parsed = typeof p.content === "string" && p.content.trim().length > 0
      ? parseWordPressLegalHtml(p.content)
      : { sections: [] };

    const hasStructuredSections = parsed.sections.length >= 2;

    return {
      ...fallback,
      title: p.title || fallback.title,
      introduction: (hasStructuredSections && parsed.introduction) || fallback.introduction,
      lastUpdated:
        parsed.lastUpdated ||
        (hasStructuredSections && p.modified
          ? new Date(p.modified).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
          : fallback.lastUpdated),
      sections: hasStructuredSections ? parsed.sections : fallback.sections,
    };
  }

  return fallback;
}

/**
 * Service Pillar page getter with robust WPGraphQL retrieval and static fallback.
 */
export async function getServicePillarPage(slug: string): Promise<ServicePillarData | null> {
  const fallback = getServicePillarBySlug(slug);
  if (!fallback) {
    return null;
  }

  try {
    const data = await fetchWP(`
      query ServicePillarBySlug($slug: ID!) {
        service(id: $slug, idType: SLUG) {
          id
          title
          slug
          serviceFields {
            serviceNumber
            shortDescription
            longDescription
          }
          servicePillarFields {
            badge
            h1
            h1Highlight
            h1Sub
            metaTitle
            metaDescription
            introParagraph
            supportingParagraph
            differentiationHeading
            differentiationBody
          }
          serviceSectionsJson
        }
      }
    `, { slug }, [slug, "services", "service-pillar"]);

    if (data?.service) {
      const s = data.service;
      const spf = s.servicePillarFields || {};
      
      const merged: ServicePillarData = {
        ...fallback,
        title: s.title || fallback.title,
        badge: spf.badge || fallback.badge,
        h1: spf.h1 || fallback.h1,
        h1Highlight: spf.h1Highlight || spf.h1highlight || fallback.h1Highlight,
        h1Sub: spf.h1Sub || spf.h1sub || fallback.h1Sub,
        metaTitle: spf.metaTitle || spf.metatitle || fallback.metaTitle,
        metaDescription: spf.metaDescription || spf.metadescription || fallback.metaDescription,
        introParagraph: spf.introParagraph || spf.introparagraph || fallback.introParagraph,
        supportingParagraph: spf.supportingParagraph || spf.supportingparagraph || fallback.supportingParagraph,
        differentiationHeading: spf.differentiationHeading || spf.differentiationheading || fallback.differentiationHeading,
        differentiationBody: spf.differentiationBody || spf.differentiationbody || fallback.differentiationBody,
      };

      if (s.serviceSectionsJson) {
        try {
          const sections = JSON.parse(s.serviceSectionsJson);
          if (Array.isArray(sections)) {
            for (const sec of sections) {
              if (sec.slug === 'capabilities' && Array.isArray(sec.attrs?.capabilities)) {
                merged.capabilities = sec.attrs.capabilities;
              } else if (sec.slug === 'faqs' && Array.isArray(sec.attrs?.faqs)) {
                merged.faqs = sec.attrs.faqs;
              }
            }
          }
        } catch {
          // Keep fallback sections if JSON parsing fails
        }
      }

      return merged;
    }
  } catch (err) {
    console.warn(`[getServicePillarPage] WordPress fetch error for ${slug}, using local fallback:`, err);
  }

  return fallback;
}

/**
 * Services Overview Hub content getter.
 */
export async function getServicesHubPage(): Promise<ServicesHubData> {
  try {
    const data = await fetchWP(`
      query ServicesHubPage {
        page(id: "services", idType: URI) {
          title
          servicesHubFields {
            badge
            h1
            h1Highlight
            intro
            supporting
            metaTitle
            metaDescription
          }
        }
      }
    `, {}, ["services-hub", "services"]);

    if (data?.page?.servicesHubFields) {
      const shf = data.page.servicesHubFields;
      return {
        ...defaultServicesHubData,
        badge: shf.badge || defaultServicesHubData.badge,
        h1: shf.h1 || defaultServicesHubData.h1,
        h1Highlight: shf.h1Highlight || defaultServicesHubData.h1Highlight,
        intro: shf.intro || defaultServicesHubData.intro,
        supporting: shf.supporting || defaultServicesHubData.supporting,
        metaTitle: shf.metaTitle || defaultServicesHubData.metaTitle,
        metaDescription: shf.metaDescription || defaultServicesHubData.metaDescription,
      };
    }
  } catch (err) {
    console.warn("[getServicesHubPage] WordPress fetch error, using local fallback:", err);
  }

  return defaultServicesHubData;
}

/**
 * Returns all valid service pillar slugs for static generation.
 */
export async function getAllServiceSlugs(): Promise<string[]> {
  return getAllServicePillarSlugs();
}
