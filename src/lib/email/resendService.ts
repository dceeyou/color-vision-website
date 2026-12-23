import { Resend } from "resend";
import { ValidatedInquiry } from "@/lib/contact/validation";
import {
  buildBusinessNotificationEmail,
  buildClientConfirmationEmail,
} from "@/lib/email/contactEmails";

const EMAIL_REQUEST_TIMEOUT_MS = 10_000;

export interface EmailServiceConfig {
  apiKey: string;
  fromEmail: string;
  notificationEmail: string;
}

export function getResendConfig(): EmailServiceConfig | null {
  const apiKey = process.env.RESEND_API_KEY?.trim() || "";
  const fromEmail = process.env.RESEND_FROM_EMAIL?.trim() || "";
  const notificationEmail =
    process.env.CONTACT_NOTIFICATION_EMAIL?.trim() || "info@colorvision.lk";

  if (!apiKey || !fromEmail) {
    return null;
  }

  // Never allow Resend's sandbox test sender in production builds
  if (
    process.env.NODE_ENV === "production" &&
    fromEmail.toLowerCase().includes("onboarding@resend.dev")
  ) {
    return null;
  }

  return {
    apiKey,
    fromEmail,
    notificationEmail,
  };
}

async function sendWithTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      reject(new Error(`Email provider request timed out after ${timeoutMs}ms`));
    }, timeoutMs);
  });

  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export interface SendInquiryEmailsResult {
  ok: boolean;
  notificationId?: string;
  confirmationId?: string;
  confirmationSent: boolean;
  errorStep?: "configuration" | "notification" | "confirmation";
  errorStatusCode?: number;
  errorMessage?: string;
}

/**
 * Dispatches the Color Vision business notification email first via official Resend SDK,
 * and sends automatic client confirmation strictly after notification acceptance.
 */
export async function sendContactInquiryEmails(
  inquiry: ValidatedInquiry,
  options: {
    requestId: string;
    idempotencyKey: string;
  }
): Promise<SendInquiryEmailsResult> {
  const config = getResendConfig();
  if (!config) {
    return {
      ok: false,
      confirmationSent: false,
      errorStep: "configuration",
      errorStatusCode: 503,
      errorMessage: "Email delivery service is not configured.",
    };
  }

  const resend = new Resend(config.apiKey);
  const submittedAt = new Date();

  const notification = buildBusinessNotificationEmail(inquiry, submittedAt);

  try {
    const notificationResponse = await sendWithTimeout(
      resend.emails.send(
        {
          from: config.fromEmail,
          to: [config.notificationEmail],
          replyTo: inquiry.email,
          subject: notification.subject,
          html: notification.html,
          text: notification.text,
          headers: {
            "X-Entity-Ref-ID": `cv-inquiry-${options.requestId}`,
          },
          tags: [
            { name: "category", value: "project_inquiry" },
            { name: "type", value: "business_notification" },
          ],
        },
        {
          idempotencyKey: `${options.idempotencyKey}-notify`,
        }
      ),
      EMAIL_REQUEST_TIMEOUT_MS
    );

    if (notificationResponse.error || !notificationResponse.data?.id) {
      return {
        ok: false,
        confirmationSent: false,
        errorStep: "notification",
        errorStatusCode: notificationResponse.error?.statusCode || 502,
        errorMessage:
          notificationResponse.error?.message || "Email provider rejected notification.",
      };
    }

    const notificationId = notificationResponse.data.id;

    // Send automatic visitor confirmation ONLY after business notification succeeded
    const confirmation = buildClientConfirmationEmail(
      inquiry,
      config.notificationEmail,
      submittedAt
    );

    try {
      const confirmationResponse = await sendWithTimeout(
        resend.emails.send(
          {
            from: config.fromEmail,
            to: [inquiry.email],
            replyTo: config.notificationEmail,
            subject: confirmation.subject,
            html: confirmation.html,
            text: confirmation.text,
            headers: {
              "X-Entity-Ref-ID": `cv-confirm-${options.requestId}`,
            },
            tags: [
              { name: "category", value: "project_inquiry" },
              { name: "type", value: "client_confirmation" },
            ],
          },
          {
            idempotencyKey: `${options.idempotencyKey}-confirm`,
          }
        ),
        EMAIL_REQUEST_TIMEOUT_MS
      );

      if (confirmationResponse.error || !confirmationResponse.data?.id) {
        return {
          ok: true,
          notificationId,
          confirmationSent: false,
          errorStep: "confirmation",
          errorStatusCode: confirmationResponse.error?.statusCode || 502,
          errorMessage:
            confirmationResponse.error?.message || "Client confirmation delivery failed.",
        };
      }

      return {
        ok: true,
        notificationId,
        confirmationId: confirmationResponse.data.id,
        confirmationSent: true,
      };
    } catch (confirmErr) {
      return {
        ok: true,
        notificationId,
        confirmationSent: false,
        errorStep: "confirmation",
        errorStatusCode: 502,
        errorMessage:
          confirmErr instanceof Error ? confirmErr.message : "Confirmation dispatch error.",
      };
    }
  } catch (err) {
    return {
      ok: false,
      confirmationSent: false,
      errorStep: "notification",
      errorStatusCode: 502,
      errorMessage: err instanceof Error ? err.message : "Failed to reach email provider.",
    };
  }
}
