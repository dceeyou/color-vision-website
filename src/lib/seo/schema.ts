export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://colorvision.lk")
  .trim()
  .replace(/\/+$/, "");
export const LOGO_URL = `${SITE_URL}/logo.png`;

export const OG_IMAGE_URL = `${SITE_URL}/og-image.png`;

export interface BreadcrumbItem {
  name: string;
  url: string;
}

/**
 * Sitewide Organization Schema
 * Connects the studio entity with its founder and verified contact point.
 * Follows strict Schema.org standards (valid Organization and Person types).
 */
export function getOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: "Color Vision",
    url: SITE_URL,
    telephone: "+94 76 142 8445",
    email: "info@colorvision.lk",
    sameAs: [
      "https://instagram.com/colorvision",
      "https://linkedin.com/company/colorvision",
      "https://behance.net/colorvision",
      "https://dribbble.com/colorvision",
    ],
    logo: {
      "@type": "ImageObject",
      "@id": `${SITE_URL}/#logo`,
      url: LOGO_URL,
      caption: "Color Vision Creative Design Team Logo",
    },
    image: OG_IMAGE_URL,
    description:
      "Color Vision is a creative design team based in Sri Lanka, combining human creativity with AI-powered workflows across UI/UX design, digital products, brand identity, and visual communication.",
    founder: {
      "@type": "Person",
      "@id": `${SITE_URL}/#founder`,
      name: "Dilshan Udawatta",
      jobTitle: "Founder & Creative Lead",
      url: `${SITE_URL}/about`,
      sameAs: [
        "https://linkedin.com/in/dceeyou",
        "https://www.dilshanudawatta.com",
      ],
    },
    address: {
      "@type": "PostalAddress",
      addressLocality: "Colombo",
      addressCountry: "LK",
    },
    contactPoint: {
      "@type": "ContactPoint",
      telephone: "+94 76 142 8445",
      contactType: "customer service",
      email: "info@colorvision.lk",
      availableLanguage: ["English", "Sinhala"],
    },
  };
}

/**
 * Root WebSite Schema
 * Represents the digital domain publication entity.
 */
export function getWebSiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: SITE_URL,
    name: "Color Vision",
    description:
      "Creative design team specializing in UI/UX design, digital products, logo and brand identity, and visual communication.",
    publisher: {
      "@id": `${SITE_URL}/#organization`,
    },
    inLanguage: "en",
  };
}

/**
 * Page-Specific WebPage Schema
 */
export function getWebPageSchema({
  path,
  name,
  description,
}: {
  path: string;
  name: string;
  description: string;
}) {
  const url = `${SITE_URL}${path}`;
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${url}#webpage`,
    url,
    name,
    description,
    isPartOf: {
      "@id": `${SITE_URL}/#website`,
    },
    about: {
      "@id": `${SITE_URL}/#organization`,
    },
    inLanguage: "en",
  };
}

/**
 * BreadcrumbList Schema for Navigation Hierarchy
 */
export function getBreadcrumbSchema(items: BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url.startsWith("http") ? item.url : `${SITE_URL}${item.url}`,
    })),
  };
}
