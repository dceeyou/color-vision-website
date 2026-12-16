import { NextRequest, NextResponse } from "next/server";
import { draftMode } from "next/headers";

function sanitizeRedirectPath(rawPath: string | null): string {
  if (!rawPath) return "/";
  const trimmed = rawPath.trim();
  // Allow only strict relative single-slash paths cleanly inside same origin
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.includes("\\")) {
    return "/";
  }
  return trimmed;
}

/**
 * Disables Next.js Draft Mode and redirects safely back to the website.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const redirectUrl = sanitizeRedirectPath(searchParams.get("redirect"));

  const draft = await draftMode();
  draft.disable();

  return NextResponse.redirect(new URL(redirectUrl, request.url));
}
