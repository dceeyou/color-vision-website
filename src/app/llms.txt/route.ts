import { NextResponse } from "next/server";
import { getProjects, getSiteSettings } from "@/lib/wordpress/api";

export const revalidate = 300;

export async function GET() {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://colorvision.lk")
    .trim()
    .replace(/\/+$/, "");

  const [settings, projects] = await Promise.all([
    getSiteSettings().catch(() => null),
    getProjects().catch(() => []),
  ]);

  const publishedProjects = projects.filter((p) => p.status !== "COMING_SOON");
  const email = settings?.email || "info@colorvision.lk";
  const phone = settings?.phone || "+94 76 142 8445";
  const location = settings?.location || "Colombo, Sri Lanka";

  const projectLines =
    publishedProjects.length > 0
      ? publishedProjects.map(
          (p) =>
            `- [${p.title}](${baseUrl}/work/${p.slug}): ${p.shortDescription || "Case study by Color Vision."}`
        )
      : [
          `- [Selected Work Showcase](${baseUrl}/#work): UI/UX, digital product, and brand identity case studies.`,
        ];

  const markdown = [
    "# Color Vision",
    "",
    "> Creative design studio based in Sri Lanka founded by Dilshan Udawatta, specializing in UI/UX & Digital Product Design, Logo & Brand Identity, Design Systems, and Visual Communication.",
    "",
    `Color Vision partners with startups, entrepreneurs, growing teams, and established businesses in Sri Lanka and internationally. Every public page also supports \`Accept: text/markdown\` for token-efficient reading.`,
    "",
    "## Main Pages",
    "",
    `- [Home](${baseUrl}/): Studio overview, capabilities, selected portfolio work, five-stage design process, and FAQs.`,
    `- [Services Overview](${baseUrl}/services): Overview of Color Vision's two core creative & digital product pillars.`,
    `- [About Color Vision](${baseUrl}/about): Studio story, philosophy principles, and founder profile (Dilshan Udawatta).`,
    `- [Contact & Project Inquiry](${baseUrl}/contact): Interactive project inquiry intake, direct email, and WhatsApp details.`,
    "",
    "## Core Service Pillars",
    "",
    `- [UI/UX & Digital Product Design](${baseUrl}/services/ui-ux-product-design): Web UI design, mobile app UI/UX, UX research, SaaS & MVP product design, and design systems.`,
    `- [Brand Identity & Visual Communication](${baseUrl}/services/brand-identity-visual-communication): Logo design, brand identity systems, guidelines, product packaging, and visual communication.`,
    "",
    "## Selected Case Studies",
    "",
    ...projectLines,
    "",
    "## Studio Contact",
    "",
    `- Website: ${baseUrl}`,
    `- Email: ${email}`,
    `- Phone / WhatsApp: ${phone}`,
    `- Location: ${location}`,
    "",
    "## Optional",
    "",
    `- [Privacy Policy](${baseUrl}/privacy-policy): Data collection and privacy disclosures.`,
    `- [Terms & Conditions](${baseUrl}/terms-and-conditions): Terms governing website and service use.`,
    `- [XML Sitemap](${baseUrl}/sitemap.xml): Canonical URL index for crawlers.`,
    `- [MCP Server Card](${baseUrl}/.well-known/mcp/server-card.json): Machine-readable SEP-1649 MCP discovery manifest.`,
    "",
  ].join("\n");

  return new NextResponse(markdown, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=300, s-maxage=3600",
    },
  });
}
