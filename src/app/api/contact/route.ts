import crypto from "crypto";
import { NextResponse } from "next/server";
import { hashIdentifier, logContactEvent, maskEmail } from "@/lib/contact/logger";
import {
  checkAndRecordSubmission,
  extractClientIp,
  MAX_CONTACT_BODY_BYTES,
  releaseSubmissionFingerprint,
  verifyRequestOrigin,
} from "@/lib/contact/security";
import { parseAndValidateInquiry } from "@/lib/contact/validation";
import { getResendConfig, sendContactInquiryEmails } from "@/lib/email/resendService";

const SUCCESS_RESPONSE_MESSAGE =
  "Thank you! Your project inquiry has been received. Our team will review your details and get back to you.";

export async function POST(request: Request) {
  const requestId = crypto.randomUUID().slice(0, 8);
  const clientIp = extractClientIp(request.headers);
  const ipHash = hashIdentifier(clientIp);

  try {
    // 1. Origin & Cross-Site Request Verification
    const originCheck = verifyRequestOrigin(request);
    if (!originCheck.allowed) {
      logContactEvent("spam_rejected", requestId, {
        reason: originCheck.reason || "invalid_origin",
        ipHash,
      });
      return NextResponse.json(
        {
          success: false,
          error: "Request origin is not authorized.",
        },
        { status: 403 }
      );
    }

    // 2. Strict Content-Type & Body Size Guard
    const contentType = request.headers.get("content-type")?.toLowerCase() || "";
    if (!contentType.includes("application/json")) {
      logContactEvent("validation_failed", requestId, {
        reason: "unsupported_content_type",
        ipHash,
      });
      return NextResponse.json(
        {
          success: false,
          error: "Requests must be submitted as application/json.",
        },
        { status: 415 }
      );
    }

    const declaredLength = Number(request.headers.get("content-length") || "0");
    if (Number.isFinite(declaredLength) && declaredLength > MAX_CONTACT_BODY_BYTES) {
      logContactEvent("spam_rejected", requestId, {
        reason: "payload_too_large_header",
        ipHash,
      });
      return NextResponse.json(
        {
          success: false,
          error: "Submitted inquiry exceeds maximum allowed size.",
        },
        { status: 413 }
      );
    }

    let rawText = "";
    try {
      rawText = await request.text();
    } catch {
      return NextResponse.json(
        { success: false, error: "Unable to read request body." },
        { status: 400 }
      );
    }

    if (Buffer.byteLength(rawText, "utf8") > MAX_CONTACT_BODY_BYTES) {
      logContactEvent("spam_rejected", requestId, {
        reason: "payload_too_large_body",
        ipHash,
      });
      return NextResponse.json(
        {
          success: false,
          error: "Submitted inquiry exceeds maximum allowed size.",
        },
        { status: 413 }
      );
    }

    let parsedBody: unknown;
    try {
      parsedBody = JSON.parse(rawText);
    } catch {
      logContactEvent("validation_failed", requestId, {
        reason: "invalid_json",
        ipHash,
      });
      return NextResponse.json(
        { success: false, error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    // 3. Server-Side Input Validation & Honeypot Check
    const validation = parseAndValidateInquiry(parsedBody);
    if (!validation.ok) {
      if (validation.isHoneypot) {
        logContactEvent("spam_rejected", requestId, {
          reason: "honeypot_triggered",
          ipHash,
        });
      } else {
        logContactEvent("validation_failed", requestId, {
          reason: "invalid_fields",
          fields: validation.fieldErrors ? Object.keys(validation.fieldErrors) : [],
          ipHash,
        });
      }

      return NextResponse.json(
        {
          success: false,
          error: validation.error,
          ...(validation.fieldErrors ? { fieldErrors: validation.fieldErrors } : {}),
        },
        { status: 400 }
      );
    }

    const inquiry = validation.data;
    const maskedEmail = maskEmail(inquiry.email);

    logContactEvent("submission_attempt", requestId, {
      ipHash,
      email: maskedEmail,
      service: inquiry.headerSafeService,
    });

    // 4. Verify Email Provider Configuration Before Recording Delivery Slot
    if (!getResendConfig()) {
      logContactEvent("provider_error", requestId, {
        reason: "resend_not_configured",
        ipHash,
      });
      return NextResponse.json(
        {
          success: false,
          error:
            "Our inquiry service is temporarily unavailable. Please try again in a few moments.",
        },
        { status: 503 }
      );
    }

    // 5. Persistent Hostinger Rate Limiting & Duplicate Submission Guard
    const guard = await checkAndRecordSubmission({
      ip: clientIp,
      email: inquiry.email,
      service: inquiry.service,
      details: inquiry.details,
    });

    if (!guard.allowed) {
      logContactEvent("spam_rejected", requestId, {
        reason: guard.reason || "rate_limited",
        ipHash,
        email: maskedEmail,
      });
      return NextResponse.json(
        {
          success: false,
          error: guard.error || "Too many inquiry requests. Please wait before trying again.",
        },
        { status: guard.statusCode || 429 }
      );
    }

    // 6. Send Business Notification + Client Confirmation via Official Resend SDK
    const delivery = await sendContactInquiryEmails(inquiry, {
      requestId,
      idempotencyKey: guard.idempotencyKey,
    });

    if (!delivery.ok) {
      await releaseSubmissionFingerprint({
        email: inquiry.email,
        service: inquiry.service,
        details: inquiry.details,
      });
      logContactEvent("provider_error", requestId, {
        step: delivery.errorStep,
        statusCode: delivery.errorStatusCode,
        message: delivery.errorMessage,
        ipHash,
        email: maskedEmail,
      });
      return NextResponse.json(
        {
          success: false,
          error:
            "We could not deliver your inquiry right now. Please try submitting again shortly.",
        },
        { status: delivery.errorStatusCode && delivery.errorStatusCode >= 500 ? delivery.errorStatusCode : 502 }
      );
    }

    if (!delivery.confirmationSent) {
      logContactEvent("provider_error", requestId, {
        step: "confirmation",
        notificationId: delivery.notificationId,
        statusCode: delivery.errorStatusCode,
        message: delivery.errorMessage,
        email: maskedEmail,
      });
    }

    logContactEvent("delivery_succeeded", requestId, {
      notificationId: delivery.notificationId,
      confirmationId: delivery.confirmationId,
      confirmationSent: delivery.confirmationSent,
      email: maskedEmail,
    });

    return NextResponse.json({
      success: true,
      message: SUCCESS_RESPONSE_MESSAGE,
    });
  } catch (err) {
    logContactEvent("provider_error", requestId, {
      step: "unexpected",
      message: err instanceof Error ? err.message : "Unhandled contact API error",
      ipHash,
    });
    return NextResponse.json(
      {
        success: false,
        error: "An unexpected error occurred while sending your inquiry. Please try again.",
      },
      { status: 500 }
    );
  }
}
