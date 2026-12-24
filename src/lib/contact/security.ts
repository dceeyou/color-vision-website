import crypto from "crypto";
import fs from "fs/promises";
import os from "os";
import path from "path";

export const MAX_CONTACT_BODY_BYTES = 32_768; // 32 KB ceiling

const IP_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_REQUESTS_PER_IP = 10;

const EMAIL_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_REQUESTS_PER_EMAIL = 5;

const DUPLICATE_WINDOW_MS = 5 * 60 * 1000; // 5 minutes for identical submissions
const MAX_STORED_KEYS = 2000;

interface RateLimitStore {
  ips: Record<string, number[]>;
  emails: Record<string, number[]>;
  fingerprints: Record<string, number>;
}

const memoryFallbackStore: RateLimitStore = {
  ips: {},
  emails: {},
  fingerprints: {},
};

const STORE_FILE_PATH = path.join(os.tmpdir(), "colorvision-contact-guard-v1.json");
let storeLock: Promise<unknown> = Promise.resolve();

function normalizeOriginUrl(raw?: string | null): string | null {
  if (!raw) return null;
  try {
    return new URL(raw.trim()).origin.toLowerCase();
  } catch {
    return null;
  }
}

export function extractClientIp(headers: Headers): string {
  const cfIp = headers.get("cf-connecting-ip")?.trim();
  if (cfIp) return cfIp;

  const forwarded = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (forwarded) return forwarded;

  const realIp = headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  return "127.0.0.1";
}

export function verifyRequestOrigin(request: Request): {
  allowed: boolean;
  reason?: string;
} {
  const secFetchSite = request.headers.get("sec-fetch-site")?.trim().toLowerCase();
  if (secFetchSite === "cross-site") {
    return { allowed: false, reason: "cross_site_fetch_rejected" };
  }

  const originHeader = request.headers.get("origin");
  const refererHeader = request.headers.get("referer");
  const candidateOrigin = normalizeOriginUrl(originHeader) || normalizeOriginUrl(refererHeader);

  // Allow server-to-server requests without Origin/Referer when not flagged cross-site,
  // but strictly enforce allowlist whenever an Origin or Referer header is supplied.
  if (!candidateOrigin) {
    return { allowed: true };
  }

  const allowedOrigins = new Set<string>([
    "https://colorvision.lk",
    "https://www.colorvision.lk",
    "https://proven-lawngreen-eland-05.hostingersite.com",
  ]);

  const envSiteOrigin = normalizeOriginUrl(process.env.NEXT_PUBLIC_SITE_URL);
  if (envSiteOrigin) allowedOrigins.add(envSiteOrigin);

  const reqOrigin = normalizeOriginUrl(request.url);
  if (reqOrigin) allowedOrigins.add(reqOrigin);

  const hostHeader =
    request.headers.get("x-forwarded-host")?.split(",")[0]?.trim() ||
    request.headers.get("host")?.trim();
  if (hostHeader) {
    const proto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() || "https";
    const derivedHostOrigin = normalizeOriginUrl(`${proto}://${hostHeader}`);
    if (derivedHostOrigin) allowedOrigins.add(derivedHostOrigin);
    const httpHostOrigin = normalizeOriginUrl(`http://${hostHeader}`);
    if (httpHostOrigin) allowedOrigins.add(httpHostOrigin);
  }

  if (process.env.NODE_ENV !== "production") {
    try {
      const parsed = new URL(candidateOrigin);
      if (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1") {
        allowedOrigins.add(candidateOrigin);
      }
    } catch {
      // Ignore malformed URL; already rejected below
    }
  }

  if (!allowedOrigins.has(candidateOrigin)) {
    return { allowed: false, reason: "untrusted_origin" };
  }

  return { allowed: true };
}

function sha256Short(input: string): string {
  return crypto.createHash("sha256").update(input).digest("hex").slice(0, 24);
}

function pruneStore(store: RateLimitStore, now: number): RateLimitStore {
  const cleanBucket = (bucket: Record<string, number[]>, windowMs: number) => {
    const entries = Object.entries(bucket)
      .map(([k, times]) => [k, times.filter((t) => now - t < windowMs)] as const)
      .filter(([, times]) => times.length > 0);
    return Object.fromEntries(entries.slice(-MAX_STORED_KEYS));
  };

  const cleanFingerprints = Object.fromEntries(
    Object.entries(store.fingerprints)
      .filter(([, ts]) => now - ts < DUPLICATE_WINDOW_MS)
      .slice(-MAX_STORED_KEYS)
  );

  return {
    ips: cleanBucket(store.ips || {}, IP_WINDOW_MS),
    emails: cleanBucket(store.emails || {}, EMAIL_WINDOW_MS),
    fingerprints: cleanFingerprints,
  };
}

async function readStore(now: number, storePath: string): Promise<RateLimitStore> {
  try {
    const raw = await fs.readFile(storePath, "utf8");
    const parsed = JSON.parse(raw) as RateLimitStore;
    return pruneStore(parsed, now);
  } catch {
    return pruneStore(memoryFallbackStore, now);
  }
}

async function writeStore(store: RateLimitStore, storePath: string): Promise<void> {
  memoryFallbackStore.ips = store.ips;
  memoryFallbackStore.emails = store.emails;
  memoryFallbackStore.fingerprints = store.fingerprints;

  const tmpPath = `${storePath}.${process.pid}.tmp`;
  try {
    await fs.writeFile(tmpPath, JSON.stringify(store), "utf8");
    await fs.rename(tmpPath, storePath);
  } catch {
    // Fallback quietly to in-memory mirror if temp filesystem is unavailable
    await fs.unlink(tmpPath).catch(() => undefined);
  }
}

export interface GuardResult {
  allowed: boolean;
  reason?: "ip_rate_limit" | "email_rate_limit" | "duplicate_submission";
  statusCode?: 409 | 429;
  error?: string;
  idempotencyKey: string;
}

/**
 * Persistent file-backed + memory-mirrored rate limit & duplicate-submission guard.
 * Survives Node.js process restarts on Hostinger single-instance Web App hosting.
 */
export async function checkAndRecordSubmission(params: {
  ip: string;
  email: string;
  service: string;
  details: string;
  storePath?: string;
}): Promise<GuardResult> {
  const storePath = params.storePath || STORE_FILE_PATH;
  const ipHash = sha256Short(`ip:${params.ip}`);
  const emailHash = sha256Short(`email:${params.email.toLowerCase()}`);
  const payloadHash = sha256Short(
    `inquiry:${params.email.toLowerCase()}|${params.service.toLowerCase()}|${params.details.trim()}`
  );
  const bucketWindow = Math.floor(Date.now() / DUPLICATE_WINDOW_MS);
  const idempotencyKey = `cv-inq-${payloadHash}-${bucketWindow}`;

  const runCheck = async (): Promise<GuardResult> => {
    const now = Date.now();
    const store = await readStore(now, storePath);

    const ipHits = store.ips[ipHash] || [];
    if (ipHits.length >= MAX_REQUESTS_PER_IP) {
      return {
        allowed: false,
        reason: "ip_rate_limit",
        statusCode: 429,
        error: "Too many inquiry requests. Please wait a few minutes before submitting again.",
        idempotencyKey,
      };
    }

    const emailHits = store.emails[emailHash] || [];
    if (emailHits.length >= MAX_REQUESTS_PER_EMAIL) {
      return {
        allowed: false,
        reason: "email_rate_limit",
        statusCode: 429,
        error: "Multiple inquiries from this email were received recently. Please wait a few minutes before trying again.",
        idempotencyKey,
      };
    }

    const lastDuplicateAt = store.fingerprints[payloadHash];
    if (lastDuplicateAt && now - lastDuplicateAt < DUPLICATE_WINDOW_MS) {
      return {
        allowed: false,
        reason: "duplicate_submission",
        statusCode: 409,
        error: "This project inquiry was already received a moment ago. You do not need to submit it again.",
        idempotencyKey,
      };
    }

    store.ips[ipHash] = [...ipHits, now];
    store.emails[emailHash] = [...emailHits, now];
    store.fingerprints[payloadHash] = now;
    await writeStore(store, storePath);

    return {
      allowed: true,
      idempotencyKey,
    };
  };

  const nextTask = storeLock.then(runCheck, runCheck);
  storeLock = nextTask.catch(() => undefined);
  return nextTask;
}

/**
 * Release the duplicate-submission fingerprint when email provider delivery fails,
 * so the visitor can retry immediately without hitting a false 409 duplicate error.
 */
export async function releaseSubmissionFingerprint(params: {
  email: string;
  service: string;
  details: string;
  storePath?: string;
}): Promise<void> {
  const storePath = params.storePath || STORE_FILE_PATH;
  const payloadHash = sha256Short(
    `inquiry:${params.email.toLowerCase()}|${params.service.toLowerCase()}|${params.details.trim()}`
  );

  const runRelease = async () => {
    const store = await readStore(Date.now(), storePath);
    if (store.fingerprints && payloadHash in store.fingerprints) {
      delete store.fingerprints[payloadHash];
      await writeStore(store, storePath);
    }
  };

  const nextTask = storeLock.then(runRelease, runRelease);
  storeLock = nextTask.catch(() => undefined);
  return nextTask;
}
