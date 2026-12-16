import { NextResponse } from "next/server";

// In-memory sliding window rate limiter (10 requests per 10 minutes per client IP)
const rateLimitMap = new Map<string, number[]>();
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 10;
const MAX_RATE_LIMIT_KEYS = 2000;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  if (rateLimitMap.size > MAX_RATE_LIMIT_KEYS) {
    for (const [key, times] of rateLimitMap.entries()) {
      if (times.every((time) => now - time >= RATE_LIMIT_WINDOW_MS)) {
        rateLimitMap.delete(key);
      }
    }
  }

  const timestamps = rateLimitMap.get(ip) || [];
  const validTimestamps = timestamps.filter((time) => now - time < RATE_LIMIT_WINDOW_MS);

  if (validTimestamps.length >= MAX_REQUESTS_PER_WINDOW) {
    rateLimitMap.set(ip, validTimestamps);
    return true;
  }

  validTimestamps.push(now);
  rateLimitMap.set(ip, validTimestamps);
  return false;
}

export async function POST(request: Request) {
  try {
    // 1. Rate Limiting Check
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "127.0.0.1";

    if (isRateLimited(ip)) {
      return NextResponse.json(
        {
          success: false,
          error: "Too many inquiry requests. Please wait a few minutes before submitting again.",
        },
        { status: 429 }
      );
    }

    let body: Record<string, unknown>;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, error: "Invalid JSON request body." },
        { status: 400 }
      );
    }
    const { name, email, company, budget, details, service, _hp } = body;

    // Honeypot anti-spam verification
    if (_hp) {
      return NextResponse.json(
        { success: false, error: "Spam submission detected." },
        { status: 400 }
      );
    }

    // 2. Strict Input Sanitization & Server-side Validation
    if (!name || typeof name !== "string" || name.trim().length < 2 || name.trim().length > 100) {
      return NextResponse.json(
        { success: false, error: "Please provide a valid full name (2 to 100 characters)." },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || typeof email !== "string" || !emailRegex.test(email.trim()) || email.trim().length > 120) {
      return NextResponse.json(
        { success: false, error: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    if (!service || typeof service !== "string" || service.trim().length < 2 || service.trim().length > 100) {
      return NextResponse.json(
        { success: false, error: "Please select a valid service category." },
        { status: 400 }
      );
    }

    if (!details || typeof details !== "string" || details.trim().length < 10 || details.trim().length > 5000) {
      return NextResponse.json(
        {
          success: false,
          error: "Please provide project details between 10 and 5,000 characters.",
        },
        { status: 400 }
      );
    }

    if (company !== undefined && (typeof company !== "string" || company.trim().length > 150)) {
      return NextResponse.json(
        { success: false, error: "Company name must be 150 characters or fewer." },
        { status: 400 }
      );
    }

    if (budget !== undefined && (typeof budget !== "string" || budget.trim().length > 100)) {
      return NextResponse.json(
        { success: false, error: "Budget selection must be 100 characters or fewer." },
        { status: 400 }
      );
    }

    // Check for configured email provider or webhook
    const resendApiKey = process.env.RESEND_API_KEY;
    const resendFromEmail =
      process.env.RESEND_FROM_EMAIL || "Color Vision Inquiries <onboarding@resend.dev>";
    const webhookUrl = process.env.CONTACT_WEBHOOK_URL;
    const recipientEmail = process.env.CONTACT_NOTIFICATION_EMAIL || "info@colorvision.lk";

    const cleanName = name.trim().replace(/[\r\n]+/g, " ");
    const cleanService = service.trim().replace(/[\r\n]+/g, " ");
    const formattedCompany = company && typeof company === "string" && company.trim() ? company.trim() : "Not specified";
    const formattedBudget = budget && typeof budget === "string" && budget.trim() ? budget.trim() : "Not specified";

    // 1. If Resend is configured
    if (resendApiKey) {
      try {
        const resendRes = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${resendApiKey}`,
          },
          body: JSON.stringify({
            from: resendFromEmail,
            to: [recipientEmail],
            reply_to: email.trim(),
            subject: `[New Inquiry] ${cleanService} — ${cleanName}`,
            text: `New project inquiry received:\n\nName: ${cleanName}\nEmail: ${email.trim()}\nCompany: ${formattedCompany}\nService: ${cleanService}\nBudget: ${formattedBudget}\n\nProject Details:\n${details.trim()}`,
          }),
        });

        if (resendRes.ok) {
          return NextResponse.json({
            success: true,
            message:
              "Thanks for reaching out. We've received your project details and will get back to you soon.",
          });
        } else {
          const errData = await resendRes.json();
          console.error("[Contact API] Resend error:", errData);
          return NextResponse.json(
            {
              success: false,
              error: "Failed to dispatch email notification via email service.",
            },
            { status: 502 }
          );
        }
      } catch (err) {
        console.error("[Contact API] Resend dispatch exception:", err);
        return NextResponse.json(
          {
            success: false,
            error: "Failed to connect to email provider.",
          },
          { status: 500 }
        );
      }
    }

    // 2. If Webhook URL is configured (e.g. Zapier, Slack, Make, CRM)
    if (webhookUrl) {
      try {
        const webhookRes = await fetch(webhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: cleanName,
            email: email.trim(),
            company: formattedCompany,
            service: cleanService,
            budget: formattedBudget,
            details: details.trim(),
            submittedAt: new Date().toISOString(),
          }),
        });

        if (webhookRes.ok) {
          return NextResponse.json({
            success: true,
            message:
              "Thanks for reaching out. We've received your project details and will get back to you soon.",
          });
        }

        console.error("[Contact API] Webhook returned non-OK status:", webhookRes.status);
        return NextResponse.json(
          {
            success: false,
            error: "Unable to deliver inquiry through configured notification webhook.",
          },
          { status: 502 }
        );
      } catch (err) {
        console.error("[Contact API] Webhook dispatch exception:", err);
        return NextResponse.json(
          {
            success: false,
            error: "Failed to reach notification webhook.",
          },
          { status: 502 }
        );
      }
    }

    // 3. Neither backend service is configured
    // Strictly follow rule: Do NOT pretend inquiries have been sent successfully.
    return NextResponse.json(
      {
        success: false,
        configured: false,
        error:
          "The project inquiry service backend is not yet configured with an email provider. Please send your inquiry directly to info@colorvision.lk.",
      },
      { status: 503 }
    );
  } catch (err) {
    console.error("[Contact API] Unexpected error:", err);
    return NextResponse.json(
      {
        success: false,
        error: "An unexpected error occurred while processing your inquiry.",
      },
      { status: 500 }
    );
  }
}
