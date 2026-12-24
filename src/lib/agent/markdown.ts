import {
  getAbout,
  getAboutPage,
  getCaseStudyBySlug,
  getContactPage,
  getFAQ,
  getHero,
  getLegalPage,
  getProcessSteps,
  getProjects,
  getServicePillarPage,
  getServices,
  getServicesHubPage,
  getSiteSettings,
} from "@/lib/wordpress/api";
import { homepagePillars } from "@/lib/services/serviceData";

function getBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "https://colorvision.lk")
    .trim()
    .replace(/\/+$/, "");
}

function normalizePath(rawPath: string): string {
  const clean = (rawPath || "/").split("?")[0].trim();
  if (!clean || clean === "/") return "/";
  return `/${clean.replace(/^\/+|\/+$/g, "")}`;
}

export async function renderPageMarkdown(rawPath: string): Promise<string | null> {
  const path = normalizePath(rawPath);
  const baseUrl = getBaseUrl();

  if (path === "/") {
    const [settings, hero, about, services, projects, steps, faq] = await Promise.all([
      getSiteSettings(),
      getHero(),
      getAbout(),
      getServices(),
      getProjects(),
      getProcessSteps(),
      getFAQ(),
    ]);

    const publishedProjects = projects.filter((p) => p.status !== "COMING_SOON");
    const comingSoonProjects = projects.filter((p) => p.status === "COMING_SOON");

    return [
      `# ${settings.brandName || "Color Vision"} — ${hero.heading || "We transform ideas"} ${hero.headingHighlight || "EXPERIENCES."}`.trim(),
      "",
      `> ${hero.description}`,
      "",
      `- **Location:** ${settings.location}`,
      `- **Email:** ${settings.email}`,
      `- **Phone / WhatsApp:** ${settings.phone || "+94 76 142 8445"}`,
      `- **Website:** ${baseUrl}/`,
      `- **Agent Index:** ${baseUrl}/llms.txt`,
      "",
      "## Core Service Pillars",
      "",
      ...homepagePillars.map(
        (p) =>
          `### ${p.number}. [${p.title}](${baseUrl}${p.href})\n${p.description}\n- Capabilities: ${p.capabilities.join(", ")}`
      ),
      "",
      ...(services.length > 0
        ? [
            "## Capabilities",
            "",
            ...services.map((s) => `- **${s.name}**: ${s.shortDescription}`),
            "",
          ]
        : []),
      "## Selected Work",
      "",
      ...(publishedProjects.length > 0
        ? publishedProjects.map(
            (p) =>
              `- [${p.title}](${baseUrl}/work/${p.slug}) (${p.year}) — ${p.shortDescription}`
          )
        : ["- Portfolio items are managed via Headless WordPress."]),
      ...(comingSoonProjects.length > 0
        ? [
            "",
            "### Upcoming Projects",
            ...comingSoonProjects.map((p) => `- **${p.title}** (Coming Soon) — ${p.shortDescription}`),
          ]
        : []),
      "",
      "## Our Process",
      "",
      ...steps.map((s) => `- **${s.stepNumber} · ${s.stepLabel} (${s.title}):** ${s.description}`),
      "",
      "## About Color Vision",
      "",
      about.description,
      "",
      about.secondaryDescription,
      "",
      `[Learn more about Color Vision](${baseUrl}/about) · [Start a Project](${baseUrl}/contact)`,
      "",
      "## Frequently Asked Questions",
      "",
      ...faq.items.map((item) => `### ${item.question}\n${item.answer}`),
      "",
    ].join("\n");
  }

  if (path === "/about") {
    const aboutData = await getAboutPage();
    return [
      `# ${aboutData.hero.headingLine1} ${aboutData.hero.headingLine2}`.trim(),
      "",
      `> ${aboutData.hero.description}`,
      "",
      `## ${aboutData.story.heading}`,
      "",
      `**${aboutData.story.highlightStatement}**`,
      "",
      ...aboutData.story.paragraphs,
      "",
      `## ${aboutData.philosophy.heading}`,
      "",
      ...aboutData.philosophy.principles.map(
        (p) => `- **${p.number} · ${p.title}:** ${p.description}`
      ),
      "",
      `## Founder — ${aboutData.founder.name}`,
      "",
      `- **Role:** ${aboutData.founder.role}`,
      `- **Location:** ${aboutData.founder.location}`,
      "",
      ...aboutData.founder.bioParagraphs,
      "",
      `> "${aboutData.founderQuote.quoteLine1} ${aboutData.founderQuote.quoteHighlight} ${aboutData.founderQuote.quoteLine2}"`,
      "",
      `[Start a Conversation](${baseUrl}/contact)`,
      "",
    ].join("\n");
  }

  if (path === "/services") {
    const hub = await getServicesHubPage();
    return [
      `# ${hub.h1} ${hub.h1Highlight}`.trim(),
      "",
      `> ${hub.intro}`,
      "",
      hub.supporting,
      "",
      "## Core Service Pillars",
      "",
      ...hub.pillars.map(
        (p) =>
          `### ${p.number}. [${p.title}](${baseUrl}/services/${p.slug})\n${p.description}\n- Capabilities: ${p.capabilities.join(", ")}`
      ),
      "",
      `## ${hub.aiAdvantageHeading}`,
      "",
      hub.aiAdvantageBody,
      "",
      "## Frequently Asked Questions",
      "",
      ...hub.faqs.map((f) => `### ${f.question}\n${f.answer}`),
      "",
    ].join("\n");
  }

  if (path.startsWith("/services/")) {
    const slug = path.replace("/services/", "");
    const pillar = await getServicePillarPage(slug);
    if (!pillar) return null;

    return [
      `# ${pillar.h1} ${pillar.h1Highlight}`.trim(),
      "",
      `> ${pillar.h1Sub}`,
      "",
      pillar.introParagraph,
      "",
      pillar.supportingParagraph,
      "",
      `## ${pillar.capabilitiesHeading}`,
      "",
      ...pillar.capabilities.map((c) => `- **${c.title}:** ${c.description}`),
      "",
      `## ${pillar.methodologyHeading}`,
      "",
      ...pillar.methodologyStages.map(
        (s) => `- **${s.number} · ${s.name} (${s.title}):** ${s.description}`
      ),
      "",
      `## ${pillar.faqsHeading}`,
      "",
      ...pillar.faqs.map((f) => `### ${f.question}\n${f.answer}`),
      "",
      `[Start a Project](${baseUrl}/contact)`,
      "",
    ].join("\n");
  }

  if (path === "/contact") {
    const [contact, services] = await Promise.all([getContactPage(), getServices()]);
    const serviceNames =
      services.length > 0
        ? Array.from(new Set(services.map((s) => s.name)))
        : contact.form.serviceOptions;

    return [
      `# ${contact.hero.headingLine1} ${contact.hero.headingLine2}`.trim(),
      "",
      `> ${contact.hero.description}`,
      "",
      "## Direct Contact Channels",
      "",
      `- **Email:** ${contact.info.email}`,
      `- **Phone / WhatsApp:** ${contact.info.phone} (${contact.info.whatsappUrl})`,
      `- **Location:** ${contact.info.location}`,
      ...(contact.info.businessHours ? [`- **Studio Hours:** ${contact.info.businessHours}`] : []),
      "",
      `## ${contact.form.heading}`,
      "",
      contact.form.description,
      "",
      `- **Endpoint:** \`POST ${baseUrl}/api/contact\` (Content-Type: \`application/json\`)`,
      `- **Required Fields:** \`name\`, \`email\`, \`service\`, \`details\``,
      `- **Optional Fields:** \`company\`, \`budget\`, \`timeline\``,
      `- **Available Services:** ${serviceNames.join(", ")}`,
      "",
      `## ${contact.whatHappensNext.heading}`,
      "",
      ...contact.whatHappensNext.steps.map(
        (s) => `- **${s.number} · ${s.title}:** ${s.description}`
      ),
      "",
    ].join("\n");
  }

  if (path.startsWith("/work/")) {
    const slug = path.replace("/work/", "");
    const project = await getCaseStudyBySlug(slug);
    if (!project) return null;

    if (project.status === "COMING_SOON") {
      return [
        `# ${project.title} (Coming Soon)`,
        "",
        `> ${project.shortDescription}`,
        "",
        `Case study publication is currently in progress. View other work at [${baseUrl}/](${baseUrl}/).`,
        "",
      ].join("\n");
    }

    const sectionText: string[] = [];
    for (const block of project.sections) {
      if (block.type === "rich_text") {
        if (block.data.heading) sectionText.push(`## ${block.data.heading}`);
        sectionText.push(...block.data.content);
        if (block.data.bullets?.length) {
          sectionText.push(...block.data.bullets.map((b) => `- ${b}`));
        }
        sectionText.push("");
      } else if (block.type === "two_column_content") {
        sectionText.push(`## ${block.data.heading}`, ...block.data.content, "");
      } else if (block.type === "statistics") {
        if (block.data.heading) sectionText.push(`## ${block.data.heading}`);
        sectionText.push(
          ...block.data.items.map((i) => `- **${i.value} — ${i.label}:** ${i.description || ""}`),
          ""
        );
      } else if (block.type === "quote") {
        sectionText.push(`> "${block.data.quote}" — ${block.data.author}, ${block.data.role}`, "");
      }
    }

    return [
      `# ${project.title}`,
      "",
      `> ${project.subtitle || project.shortDescription}`,
      "",
      `- **Client:** ${project.client}`,
      `- **Year:** ${project.year}`,
      `- **Industry:** ${project.industry}`,
      `- **Services:** ${project.services.join(", ")}`,
      "",
      project.fullDescription,
      "",
      ...sectionText,
    ].join("\n");
  }

  if (path === "/privacy-policy" || path === "/terms-and-conditions") {
    const slug = path === "/privacy-policy" ? "privacy-policy" : "terms-and-conditions";
    const legal = await getLegalPage(slug);
    return [
      `# ${legal.title}`,
      "",
      `> ${legal.introduction}`,
      "",
      `- **Last Updated:** ${legal.lastUpdated}`,
      "",
      ...legal.sections.flatMap((sec) => [
        `## ${sec.sectionNumber}. ${sec.title}`,
        "",
        ...sec.content,
        ...(sec.bulletPoints?.map((b) => `- ${b}`) || []),
        ...(sec.trailingContent || []),
        ...(sec.subsections?.flatMap((sub) => [
          `### ${sub.subtitle}`,
          ...sub.paragraphs,
          ...(sub.bulletPoints?.map((b) => `- ${b}`) || []),
          ...(sub.afterParagraphs || []),
        ]) || []),
        "",
      ]),
    ].join("\n");
  }

  return null;
}
