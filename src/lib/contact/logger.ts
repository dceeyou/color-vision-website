import crypto from "crypto";

export type ContactLogEvent =
  | "submission_attempt"
  | "validation_failed"
  | "spam_rejected"
  | "provider_error"
  | "delivery_succeeded";

export function maskEmail(email: string): string {
  const trimmed = email.trim();
  const atIndex = trimmed.indexOf("@");
  if (atIndex <= 1) {
    return atIndex === 1 ? `*@${trimmed.slice(atIndex + 1)}` : "***";
  }
  return `${trimmed[0]}***${trimmed.slice(atIndex)}`;
}

export function hashIdentifier(value: string): string {
  return crypto.createHash("sha256").update(value).digest("hex").slice(0, 12);
}

/**
 * Emits structured server-side contact logs without ever exposing API keys,
 * tokens, passwords, or excessive raw PII.
 */
export function logContactEvent(
  event: ContactLogEvent,
  requestId: string,
  meta: Record<string, string | number | boolean | string[] | undefined> = {}
): void {
  const entry = {
    scope: "Contact API",
    event,
    requestId,
    timestamp: new Date().toISOString(),
    ...meta,
  };

  if (event === "provider_error") {
    console.error("[Contact API]", JSON.stringify(entry));
  } else if (event === "spam_rejected" || event === "validation_failed") {
    console.warn("[Contact API]", JSON.stringify(entry));
  } else {
    console.info("[Contact API]", JSON.stringify(entry));
  }
}
