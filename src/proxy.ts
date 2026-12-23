import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const RESOURCE_LINK_HEADER = [
  '</llms.txt>; rel="alternate"; type="text/markdown"; title="llms.txt"',
  '</>; rel="alternate"; type="text/markdown"',
  '</sitemap.xml>; rel="sitemap"; type="application/xml"',
  '</.well-known/mcp/server-card.json>; rel="describedby"; type="application/json"',
].join(", ");

const MARKDOWN_ELIGIBLE_PREFIXES = [
  "/services",
  "/work",
];

const MARKDOWN_ELIGIBLE_EXACT = new Set([
  "/",
  "/about",
  "/services",
  "/contact",
  "/privacy-policy",
  "/terms-and-conditions",
]);

function isMarkdownEligiblePath(pathname: string): boolean {
  if (MARKDOWN_ELIGIBLE_EXACT.has(pathname)) return true;
  return MARKDOWN_ELIGIBLE_PREFIXES.some((prefix) => pathname.startsWith(`${prefix}/`));
}

function prefersMarkdown(acceptHeader: string | null): boolean {
  if (!acceptHeader) return false;
  const lower = acceptHeader.toLowerCase();
  if (!lower.includes("text/markdown")) return false;

  // Extract explicit quality weights if both text/markdown and text/html exist
  const parts = lower.split(",").map((p) => p.trim());
  let mdQ = -1;
  let htmlQ = -1;

  for (const part of parts) {
    const [type, ...params] = part.split(";").map((s) => s.trim());
    let q = 1;
    for (const param of params) {
      if (param.startsWith("q=")) {
        const parsed = parseFloat(param.slice(2));
        if (!Number.isNaN(parsed)) q = parsed;
      }
    }
    if (type === "text/markdown") mdQ = Math.max(mdQ, q);
    if (type === "text/html") htmlQ = Math.max(htmlQ, q);
  }

  return mdQ > 0 && mdQ >= htmlQ;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const method = request.method.toUpperCase();

  if ((method === "GET" || method === "HEAD") && isMarkdownEligiblePath(pathname)) {
    const accept = request.headers.get("accept");

    if (prefersMarkdown(accept)) {
      const url = request.nextUrl.clone();
      url.pathname = "/api/markdown";
      url.search = `?path=${encodeURIComponent(pathname)}`;
      return NextResponse.rewrite(url);
    }

    const response = NextResponse.next();
    response.headers.set("Link", RESOURCE_LINK_HEADER);
    response.headers.append("Vary", "Accept");
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|api/|mcp|llms\\.txt|robots\\.txt|sitemap\\.xml|\\.well-known/|favicon\\.ico|.*\\.(?:png|jpg|jpeg|gif|webp|svg|ico|woff|woff2|webmanifest)$).*)",
  ],
};
