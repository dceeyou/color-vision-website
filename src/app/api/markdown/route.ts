import { NextRequest, NextResponse } from "next/server";
import { renderPageMarkdown } from "@/lib/agent/markdown";

export const revalidate = 60;

const RESOURCE_LINK_HEADER = [
  '</llms.txt>; rel="alternate"; type="text/markdown"; title="llms.txt"',
  '</>; rel="alternate"; type="text/markdown"',
  '</sitemap.xml>; rel="sitemap"; type="application/xml"',
  '</.well-known/mcp/server-card.json>; rel="describedby"; type="application/json"',
].join(", ");

export async function GET(request: NextRequest) {
  const rawPath = request.nextUrl.searchParams.get("path") || "/";

  // Accept only clean single-slash relative routes
  if (!rawPath.startsWith("/") || rawPath.startsWith("//") || rawPath.includes("..")) {
    return new NextResponse("Invalid path parameter", { status: 400 });
  }

  const markdown = await renderPageMarkdown(rawPath);
  if (!markdown) {
    return new NextResponse("# 404 — Page Not Found\n\nThe requested page could not be found.\n", {
      status: 404,
      headers: {
        "Content-Type": "text/markdown; charset=utf-8",
        Vary: "Accept",
        "X-Robots-Tag": "noindex",
      },
    });
  }

  return new NextResponse(markdown, {
    status: 200,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      Vary: "Accept",
      Link: RESOURCE_LINK_HEADER,
      "X-Robots-Tag": "noindex",
      "Cache-Control": "public, max-age=60, s-maxage=300",
    },
  });
}
