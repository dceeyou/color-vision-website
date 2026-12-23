import { NextRequest, NextResponse } from "next/server";
import { homepagePillars } from "@/lib/services/serviceData";
import {
  getAboutPage,
  getCaseStudyBySlug,
  getContactPage,
  getProjects,
  getServicePillarPage,
  getSiteSettings,
} from "@/lib/wordpress/api";

const PROTOCOL_VERSION = "2025-11-25";

const MCP_TOOLS = [
  {
    name: "get_studio_overview",
    description:
      "Retrieve Color Vision studio overview, founder background, service pillars, and direct contact details.",
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
  },
  {
    name: "list_services",
    description:
      "List Color Vision's design service pillars and capabilities, optionally loading full detail for a specific pillar slug.",
    inputSchema: {
      type: "object",
      properties: {
        slug: {
          type: "string",
          enum: ["ui-ux-product-design", "brand-identity-visual-communication"],
          description: "Optional service pillar slug for detailed capabilities and FAQs.",
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: "list_portfolio_projects",
    description:
      "List published portfolio projects created by Color Vision with categories, years, and case study URLs.",
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
  },
  {
    name: "get_case_study",
    description: "Fetch details for a published Color Vision case study by project slug.",
    inputSchema: {
      type: "object",
      properties: {
        slug: {
          type: "string",
          description: "The project slug, e.g. 'elegant-ai' or 'goodly'.",
        },
      },
      required: ["slug"],
      additionalProperties: false,
    },
  },
];

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept, Mcp-Session-Id, Mcp-Protocol-Version",
};

function jsonRpcError(id: string | number | null, code: number, message: string, status = 200) {
  return NextResponse.json(
    {
      jsonrpc: "2.0",
      id,
      error: { code, message },
    },
    { status, headers: CORS_HEADERS }
  );
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET() {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://colorvision.lk")
    .trim()
    .replace(/\/+$/, "");

  return NextResponse.json(
    {
      name: "lk.colorvision/website",
      title: "Color Vision MCP Server",
      protocol: "streamable-http",
      supportedProtocolVersions: ["2025-11-25", "2025-06-18"],
      serverCard: `${baseUrl}/.well-known/mcp/server-card.json`,
      toolsCount: MCP_TOOLS.length,
    },
    { status: 200, headers: CORS_HEADERS }
  );
}

export async function POST(request: NextRequest) {
  let body: {
    jsonrpc?: string;
    id?: string | number | null;
    method?: string;
    params?: Record<string, unknown>;
  };

  try {
    body = await request.json();
  } catch {
    return jsonRpcError(null, -32700, "Parse error: invalid JSON", 400);
  }

  const id = body.id ?? null;
  const method = body.method;

  if (!method || typeof method !== "string") {
    return jsonRpcError(id, -32600, "Invalid Request: missing method", 400);
  }

  if (method === "notifications/initialized") {
    return new NextResponse(null, { status: 202, headers: CORS_HEADERS });
  }

  if (method === "ping") {
    return NextResponse.json({ jsonrpc: "2.0", id, result: {} }, { headers: CORS_HEADERS });
  }

  if (method === "initialize") {
    return NextResponse.json(
      {
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion: PROTOCOL_VERSION,
          capabilities: {
            tools: { listChanged: false },
          },
          serverInfo: {
            name: "lk.colorvision/website",
            version: "1.0.0",
          },
        },
      },
      { headers: CORS_HEADERS }
    );
  }

  if (method === "tools/list") {
    return NextResponse.json(
      {
        jsonrpc: "2.0",
        id,
        result: { tools: MCP_TOOLS },
      },
      { headers: CORS_HEADERS }
    );
  }

  if (method === "tools/call") {
    const toolName = typeof body.params?.name === "string" ? body.params.name : "";
    const args = (body.params?.arguments as Record<string, unknown> | undefined) || {};
    const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://colorvision.lk")
      .trim()
      .replace(/\/+$/, "");

    if (toolName === "get_studio_overview") {
      const [settings, about, contact] = await Promise.all([
        getSiteSettings(),
        getAboutPage(),
        getContactPage(),
      ]);
      const data = {
        name: settings.brandName,
        tagline: settings.tagline,
        website: baseUrl,
        location: settings.location,
        email: contact.info.email,
        phone: contact.info.phone,
        founder: {
          name: about.founder.name,
          role: about.founder.role,
        },
        pillars: homepagePillars.map((p) => ({
          title: p.title,
          url: `${baseUrl}${p.href}`,
          capabilities: p.capabilities,
        })),
      };
      return NextResponse.json(
        {
          jsonrpc: "2.0",
          id,
          result: {
            content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
          },
        },
        { headers: CORS_HEADERS }
      );
    }

    if (toolName === "list_services") {
      const slug = typeof args.slug === "string" ? args.slug.trim() : "";
      if (slug) {
        const pillar = await getServicePillarPage(slug);
        if (!pillar) {
          return NextResponse.json(
            {
              jsonrpc: "2.0",
              id,
              result: {
                isError: true,
                content: [{ type: "text", text: `Service pillar '${slug}' not found.` }],
              },
            },
            { headers: CORS_HEADERS }
          );
        }
        return NextResponse.json(
          {
            jsonrpc: "2.0",
            id,
            result: {
              content: [
                {
                  type: "text",
                  text: JSON.stringify(
                    {
                      title: pillar.title,
                      url: `${baseUrl}/services/${pillar.slug}`,
                      summary: pillar.h1Sub,
                      capabilities: pillar.capabilities.map((c) => c.title),
                      faqs: pillar.faqs,
                    },
                    null,
                    2
                  ),
                },
              ],
            },
          },
          { headers: CORS_HEADERS }
        );
      }

      return NextResponse.json(
        {
          jsonrpc: "2.0",
          id,
          result: {
            content: [{ type: "text", text: JSON.stringify(homepagePillars, null, 2) }],
          },
        },
        { headers: CORS_HEADERS }
      );
    }

    if (toolName === "list_portfolio_projects") {
      const projects = (await getProjects()).filter((p) => p.status !== "COMING_SOON");
      const list = projects.map((p) => ({
        title: p.title,
        slug: p.slug,
        year: p.year,
        category: p.category,
        summary: p.shortDescription,
        url: `${baseUrl}/work/${p.slug}`,
      }));
      return NextResponse.json(
        {
          jsonrpc: "2.0",
          id,
          result: {
            content: [{ type: "text", text: JSON.stringify(list, null, 2) }],
          },
        },
        { headers: CORS_HEADERS }
      );
    }

    if (toolName === "get_case_study") {
      const slug = typeof args.slug === "string" ? args.slug.trim() : "";
      if (!slug) {
        return jsonRpcError(id, -32602, "Missing required argument: slug");
      }
      const project = await getCaseStudyBySlug(slug);
      if (!project || project.status === "COMING_SOON") {
        return NextResponse.json(
          {
            jsonrpc: "2.0",
            id,
            result: {
              isError: true,
              content: [{ type: "text", text: `Published case study '${slug}' not found.` }],
            },
          },
          { headers: CORS_HEADERS }
        );
      }
      return NextResponse.json(
        {
          jsonrpc: "2.0",
          id,
          result: {
            content: [
              {
                type: "text",
                text: JSON.stringify(
                  {
                    title: project.title,
                    slug: project.slug,
                    client: project.client,
                    year: project.year,
                    industry: project.industry,
                    services: project.services,
                    summary: project.shortDescription,
                    url: `${baseUrl}/work/${project.slug}`,
                  },
                  null,
                  2
                ),
              },
            ],
          },
        },
        { headers: CORS_HEADERS }
      );
    }

    return jsonRpcError(id, -32601, `Unknown tool: ${toolName}`);
  }

  return jsonRpcError(id, -32601, `Method not found: ${method}`);
}
