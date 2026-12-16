import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import crypto from "crypto";

function isSecretMatch(provided: string | null | undefined, expected: string | undefined): boolean {
  if (!provided || !expected) return false;
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

/**
 * On-Demand Cache Revalidation Route for Headless WordPress.
 *
 * Triggered via POST by WordPress Action hooks whenever posts, pages, case studies,
 * or global settings are updated, published, trashed, or deleted.
 */
export async function POST(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    // Parse body before reading optional fallback secret field
    let body: Record<string, unknown> = {};
    try {
      body = await request.json();
    } catch {
      // Body may be empty when params come from headers
    }

    const secret =
      request.headers.get("x-revalidation-secret") ||
      request.headers.get("authorization")?.replace("Bearer ", "") ||
      (typeof body.secret === "string" ? body.secret : null);

    const expectedSecret = process.env.REVALIDATION_SECRET;

    // Constant-time secret validation
    if (!isSecretMatch(secret, expectedSecret)) {
      return NextResponse.json(
        { success: false, message: "Invalid or missing revalidation secret token." },
        { status: 401 }
      );
    }

    const paths: string[] = [];
    if (typeof body.path === "string" && body.path.trim()) paths.push(body.path.trim());
    if (Array.isArray(body.paths)) {
      body.paths.forEach((p) => typeof p === "string" && p.trim() && paths.push(p.trim()));
    }
    const queryPath = searchParams.get("path")?.trim();
    if (queryPath) paths.push(queryPath);

    const tags: string[] = [];
    if (typeof body.tag === "string" && body.tag.trim()) tags.push(body.tag.trim());
    if (Array.isArray(body.tags)) {
      body.tags.forEach((t) => typeof t === "string" && t.trim() && tags.push(t.trim()));
    }
    const queryTag = searchParams.get("tag")?.trim();
    if (queryTag) tags.push(queryTag);

    const uniquePaths = Array.from(new Set(paths));
    const uniqueTags = Array.from(new Set(tags));

    if (uniquePaths.length === 0 && uniqueTags.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Please specify either a 'path'/'paths' or 'tag'/'tags' to revalidate.",
        },
        { status: 400 }
      );
    }

    for (const p of uniquePaths) {
      revalidatePath(p);
    }

    for (const t of uniqueTags) {
      revalidateTag(t, { expire: 0 });
    }

    return NextResponse.json({
      success: true,
      revalidated: true,
      paths: uniquePaths,
      tags: uniqueTags,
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
