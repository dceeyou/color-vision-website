import { NextRequest, NextResponse } from "next/server";
import { draftMode } from "next/headers";
import crypto from "crypto";

function isSecretMatch(provided: string | null, expected: string | undefined): boolean {
  if (!provided || !expected) return false;
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function sanitizeSlug(rawSlug: string | null): string {
  if (!rawSlug) return "";
  return rawSlug
    .trim()
    .replace(/^\/+|\/+$/g, "")
    .replace(/[^a-zA-Z0-9/_-]/g, "");
}

/**
 * Preview Mode Endpoint for Headless WordPress.
 *
 * Allows authorized content editors to preview draft posts, projects, and case studies
 * in Next.js without publishing them to the public website.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const secret =
    request.headers.get("x-preview-secret") ||
    searchParams.get("secret");
  const slug = sanitizeSlug(searchParams.get("slug"));
  const type = searchParams.get("type") || "work";

  const expectedSecret = process.env.WORDPRESS_PREVIEW_SECRET;

  // 1. Constant-time secret token check
  if (!isSecretMatch(secret, expectedSecret)) {
    return new NextResponse("Invalid preview token", { status: 401 });
  }

  // 2. Enable Draft Mode
  const draft = await draftMode();
  draft.enable();

  // 3. Resolve strictly same-origin destination path
  let redirectUrl = "/";
  if (type === "work" && slug) {
    redirectUrl = `/work/${slug}`;
  } else if (type === "services" && slug) {
    redirectUrl = `/services/${slug}`;
  } else if (slug) {
    redirectUrl = slug === "home" ? "/" : `/${slug}`;
  }

  // 4. Redirect cleanly on the same origin
  return NextResponse.redirect(new URL(redirectUrl, request.url));
}
