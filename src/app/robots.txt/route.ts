import { NextResponse } from "next/server";

export const revalidate = 3600;

export async function GET() {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://colorvision.lk")
    .trim()
    .replace(/\/+$/, "");

  const body = [
    "User-Agent: *",
    "Content-Signal: search=yes, ai-input=yes, ai-train=no",
    "Allow: /",
    "Allow: /llms.txt",
    "Allow: /.well-known/",
    "Disallow: /api/",
    "Disallow: /wp-admin/",
    "Disallow: /preview/",
    "Disallow: /launch",
    "",
    `Sitemap: ${baseUrl}/sitemap.xml`,
    "",
  ].join("\n");

  return new NextResponse(body, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
