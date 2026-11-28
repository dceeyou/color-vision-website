import { NextRequest, NextResponse } from "next/server";
import { draftMode } from "next/headers";

/**
 * Preview Mode Endpoint for Headless WordPress.
 *
 * Allows authorized content editors to preview draft posts, projects, and case studies
 * in Next.js without publishing them to the public website.
 *
 * Usage:
 * /api/draft?secret=YOUR_PREVIEW_SECRET&slug=elegant-ai&type=work
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const secret = searchParams.get("secret");
  const slug = searchParams.get("slug");
  const type = searchParams.get("type") || "work";

  const expectedSecret = process.env.WORDPRESS_PREVIEW_SECRET;

  // 1. Check secret token
  if (!expectedSecret || secret !== expectedSecret) {
    return new NextResponse("Invalid preview token", { status: 401 });
  }

  // 2. Enable Draft Mode
  const draft = await draftMode();
  draft.enable();

  // 3. Resolve destination URL safely
  let redirectUrl = "/";
  if (type === "work" && slug) {
    redirectUrl = `/work/${slug}`;
  } else if (type === "page" && slug) {
    redirectUrl = `/${slug}`;
  } else if (slug) {
    redirectUrl = `/${slug}`;
  }

  // 4. Redirect to target page with preview cookies set
  return NextResponse.redirect(new URL(redirectUrl, request.url));
}
