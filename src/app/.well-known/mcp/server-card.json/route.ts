import { NextResponse } from "next/server";

export const revalidate = 3600;

export async function GET() {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://colorvision.lk")
    .trim()
    .replace(/\/+$/, "");

  const card = {
    $schema: "https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json",
    name: "lk.colorvision/website",
    title: "Color Vision",
    description:
      "Public read-only MCP interface for Color Vision studio services, published portfolio case studies, studio info, and contact channels.",
    version: "1.0.0",
    websiteUrl: `${baseUrl}/`,
    remotes: [
      {
        type: "streamable-http",
        url: `${baseUrl}/mcp`,
        supportedProtocolVersions: ["2025-11-25", "2025-06-18"],
      },
    ],
    capabilities: {
      tools: {
        listChanged: false,
      },
      resources: {
        subscribe: false,
        listChanged: false,
      },
    },
  };

  return NextResponse.json(card, {
    status: 200,
    headers: {
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
      "Access-Control-Allow-Origin": "*",
    },
  });
}
