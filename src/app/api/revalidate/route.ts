import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";

/**
 * On-Demand Cache Revalidation Route for Headless WordPress.
 *
 * Triggered by WordPress Webhook plugins (e.g., WP Webhooks, ACF Action hooks)
 * whenever posts, pages, case studies, or options are created, updated, or trashed.
 *
 * Usage:
 * POST /api/revalidate?secret=YOUR_REVALIDATION_SECRET&path=/work/elegant-ai
 * POST /api/revalidate?secret=YOUR_REVALIDATION_SECRET&tag=projects
 */
export async function POST(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const secret =
      searchParams.get("secret") ||
      request.headers.get("x-revalidation-secret") ||
      request.headers.get("authorization")?.replace("Bearer ", "");

    const expectedSecret = process.env.REVALIDATION_SECRET;

    // Validate secret token
    if (!expectedSecret || secret !== expectedSecret) {
      return NextResponse.json(
        { success: false, message: "Invalid or missing revalidation secret token." },
        { status: 401 }
      );
    }

    // Parse body for webhook payloads if present
    let body: Record<string, unknown> = {};
    try {
      body = await request.json();
    } catch {
      // Body may be empty if params were passed via query string
    }

    const path = (searchParams.get("path") || (body.path as string))?.trim();
    const tag = (searchParams.get("tag") || (body.tag as string))?.trim();

    if (!path && !tag) {
      return NextResponse.json(
        {
          success: false,
          message: "Please specify either a 'path' or 'tag' to revalidate.",
        },
        { status: 400 }
      );
    }

    const revalidatedItems: { path?: string; tag?: string } = {};

    if (path) {
      revalidatePath(path);
      revalidatedItems.path = path;
    }

    if (tag) {
      revalidateTag(tag, { expire: 0 });
      revalidatedItems.tag = tag;
    }

    return NextResponse.json({
      success: true,
      revalidated: true,
      ...revalidatedItems,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("[Revalidate API] Error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error during revalidation." },
      { status: 500 }
    );
  }
}

// Allow GET for simple webhook integrations
export async function GET(request: NextRequest) {
  return POST(request);
}
