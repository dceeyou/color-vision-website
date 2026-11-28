import { NextRequest, NextResponse } from "next/server";
import { draftMode } from "next/headers";

/**
 * Disables Next.js Draft Mode and redirects back to the website.
 *
 * Usage:
 * /api/disable-draft?redirect=/work/elegant-ai
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const redirectUrl = searchParams.get("redirect") || "/";

  const draft = await draftMode();
  draft.disable();

  return NextResponse.redirect(new URL(redirectUrl, request.url));
}
