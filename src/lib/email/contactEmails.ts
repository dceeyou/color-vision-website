import { ValidatedInquiry } from "@/lib/contact/validation";

const HTML_ESCAPE_MAP: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
  "/": "&#x2F;",
};

export function escapeHtml(raw: string): string {
  return raw.replace(/[&<>"'/]/g, (ch) => HTML_ESCAPE_MAP[ch] || ch);
}

export function formatMultilineHtml(raw: string): string {
  return escapeHtml(raw).replace(/\n/g, "<br />");
}

export function formatSubmissionTimestamps(date: Date = new Date()): {
  colombo: string;
  utc: string;
  combined: string;
} {
  const colombo = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Colombo",
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  }).format(date);

  const utc = date.toISOString();
  return {
    colombo: `${colombo} (Sri Lanka / GMT+5:30)`,
    utc,
    combined: `${colombo} (GMT+5:30) / ${utc}`,
  };
}

export interface RenderedEmailContent {
  subject: string;
  html: string;
  text: string;
}

export function buildBusinessNotificationEmail(
  inquiry: ValidatedInquiry,
  submittedAt: Date = new Date()
): RenderedEmailContent {
  const ts = formatSubmissionTimestamps(submittedAt);
  const safeName = escapeHtml(inquiry.name);
  const safeEmail = escapeHtml(inquiry.email);
  const safeCompany = escapeHtml(inquiry.company);
  const safeService = escapeHtml(inquiry.service);
  const safeBudget = escapeHtml(inquiry.budget);
  const safeBudgetMeta =
    inquiry.budgetStatus === "selected" && inquiry.budgetCurrency && inquiry.budgetAmount !== null
      ? `Currency: ${inquiry.budgetCurrency} · Amount: ${inquiry.budgetAmount.toLocaleString("en-US")}`
      : inquiry.budgetStatus === "not_sure"
        ? "Status: Not sure yet"
        : "Status: Not provided (left blank)";
  const safeBudgetMetaHtml = escapeHtml(safeBudgetMeta);
  const safeTimeline = escapeHtml(inquiry.timeline);
  const safeDetailsHtml = formatMultilineHtml(inquiry.details);
  const safeTimestamp = escapeHtml(ts.combined);

  const subject = `New Project Inquiry — ${inquiry.headerSafeName}`;

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;padding:0;background-color:#08090D;color:#F4F2ED;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#08090D;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:640px;background-color:#111218;border:1px solid #2A2C31;border-radius:14px;overflow:hidden;">
          <tr>
            <td style="height:4px;background-color:#FF5108;font-size:0;line-height:0;">&nbsp;</td>
          </tr>
          <tr>
            <td style="padding:28px 28px 20px 28px;border-bottom:1px solid #2A2C31;">
              <p style="margin:0 0 8px 0;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#FF5108;font-weight:700;">
                COLOR VISION · NEW PROJECT INQUIRY
              </p>
              <h1 style="margin:0;font-size:24px;line-height:1.25;color:#F4F2ED;font-weight:700;">
                Inquiry from ${safeName}
              </h1>
              <p style="margin:8px 0 0 0;font-size:13px;line-height:1.5;color:#8E9098;">
                Reply directly to this email to respond to ${safeName} (${safeEmail}).
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding:24px 28px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border-collapse:collapse;">
                <tr>
                  <td style="padding:10px 0;border-bottom:1px solid #2A2C31;width:170px;vertical-align:top;font-size:12px;text-transform:uppercase;letter-spacing:1px;color:#8E9098;">
                    Full Name
                  </td>
                  <td style="padding:10px 0;border-bottom:1px solid #2A2C31;vertical-align:top;font-size:14px;color:#F4F2ED;font-weight:600;">
                    ${safeName}
                  </td>
                </tr>
                <tr>
                  <td style="padding:10px 0;border-bottom:1px solid #2A2C31;vertical-align:top;font-size:12px;text-transform:uppercase;letter-spacing:1px;color:#8E9098;">
                    Email Address
                  </td>
                  <td style="padding:10px 0;border-bottom:1px solid #2A2C31;vertical-align:top;font-size:14px;color:#FF5108;">
                    <a href="mailto:${safeEmail}" style="color:#FF5108;text-decoration:none;font-weight:600;">${safeEmail}</a>
                  </td>
                </tr>
                <tr>
                  <td style="padding:10px 0;border-bottom:1px solid #2A2C31;vertical-align:top;font-size:12px;text-transform:uppercase;letter-spacing:1px;color:#8E9098;">
                    Company / Business
                  </td>
                  <td style="padding:10px 0;border-bottom:1px solid #2A2C31;vertical-align:top;font-size:14px;color:#F4F2ED;">
                    ${safeCompany}
                  </td>
                </tr>
                <tr>
                  <td style="padding:10px 0;border-bottom:1px solid #2A2C31;vertical-align:top;font-size:12px;text-transform:uppercase;letter-spacing:1px;color:#8E9098;">
                    Service Required
                  </td>
                  <td style="padding:10px 0;border-bottom:1px solid #2A2C31;vertical-align:top;font-size:14px;color:#F4F2ED;font-weight:600;">
                    ${safeService}
                  </td>
                </tr>
                <tr>
                  <td style="padding:10px 0;border-bottom:1px solid #2A2C31;vertical-align:top;font-size:12px;text-transform:uppercase;letter-spacing:1px;color:#8E9098;">
                    Estimated Budget
                  </td>
                  <td style="padding:10px 0;border-bottom:1px solid #2A2C31;vertical-align:top;font-size:14px;color:#F4F2ED;">
                    <span style="display:block;font-weight:600;">${safeBudget}</span>
                    <span style="display:block;font-size:12px;color:#8E9098;margin-top:2px;">${safeBudgetMetaHtml}</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding:10px 0;border-bottom:1px solid #2A2C31;vertical-align:top;font-size:12px;text-transform:uppercase;letter-spacing:1px;color:#8E9098;">
                    Timeline
                  </td>
                  <td style="padding:10px 0;border-bottom:1px solid #2A2C31;vertical-align:top;font-size:14px;color:#F4F2ED;">
                    ${safeTimeline}
                  </td>
                </tr>
                <tr>
                  <td style="padding:10px 0;border-bottom:1px solid #2A2C31;vertical-align:top;font-size:12px;text-transform:uppercase;letter-spacing:1px;color:#8E9098;">
                    Submitted At
                  </td>
                  <td style="padding:10px 0;border-bottom:1px solid #2A2C31;vertical-align:top;font-size:13px;color:#B2B4BC;">
                    ${safeTimestamp}
                  </td>
                </tr>
              </table>

              <div style="margin-top:24px;">
                <p style="margin:0 0 10px 0;font-size:12px;text-transform:uppercase;letter-spacing:1px;color:#8E9098;font-weight:700;">
                  Project Description
                </p>
                <div style="padding:16px 18px;background-color:#08090D;border:1px solid #2A2C31;border-radius:10px;font-size:14px;line-height:1.65;color:#F4F2ED;">
                  ${safeDetailsHtml}
                </div>
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding:18px 28px;background-color:#0B0C11;border-top:1px solid #2A2C31;font-size:12px;color:#8E9098;">
              Sent via Color Vision website inquiry system · <a href="https://colorvision.lk" style="color:#F4F2ED;text-decoration:none;">colorvision.lk</a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const text = [
    "COLOR VISION — NEW PROJECT INQUIRY",
    "====================================",
    `Full Name: ${inquiry.name}`,
    `Email Address: ${inquiry.email}`,
    `Company / Business: ${inquiry.company}`,
    `Service Required: ${inquiry.service}`,
    `Estimated Budget: ${inquiry.budget} (${safeBudgetMeta})`,
    `Timeline: ${inquiry.timeline}`,
    `Submitted At: ${ts.combined}`,
    "",
    "Project Description:",
    "--------------------",
    inquiry.details,
  ].join("\n");

  return { subject, html, text };
}

export function buildClientConfirmationEmail(
  inquiry: ValidatedInquiry,
  notificationEmail: string,
  submittedAt: Date = new Date()
): RenderedEmailContent {
  const ts = formatSubmissionTimestamps(submittedAt);
  const safeName = escapeHtml(inquiry.name);
  const safeService = escapeHtml(inquiry.service);
  const safeBudget = escapeHtml(inquiry.budget);
  const safeContactEmail = escapeHtml(notificationEmail);
  const safeTimestamp = escapeHtml(ts.colombo);

  const subject = "Thank You for Your Project Inquiry — Color Vision";

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;padding:0;background-color:#08090D;color:#F4F2ED;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#08090D;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;background-color:#111218;border:1px solid #2A2C31;border-radius:14px;overflow:hidden;">
          <tr>
            <td style="height:4px;background-color:#FF5108;font-size:0;line-height:0;">&nbsp;</td>
          </tr>
          <tr>
            <td style="padding:28px 28px 20px 28px;border-bottom:1px solid #2A2C31;">
              <p style="margin:0 0 8px 0;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#FF5108;font-weight:700;">
                COLOR VISION · INQUIRY CONFIRMATION
              </p>
              <h1 style="margin:0;font-size:24px;line-height:1.25;color:#F4F2ED;font-weight:700;">
                Thank you for reaching out, ${safeName}.
              </h1>
            </td>
          </tr>
          <tr>
            <td style="padding:24px 28px;font-size:15px;line-height:1.7;color:#D6D4CE;">
              <p style="margin:0 0 16px 0;">
                We have received your project inquiry and recorded the details below. Our team will carefully review your requirements and reach out to discuss the next steps.
              </p>

              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#08090D;border:1px solid #2A2C31;border-radius:10px;margin:20px 0;">
                <tr>
                  <td style="padding:14px 18px;border-bottom:1px solid #2A2C31;">
                    <span style="display:block;font-size:11px;text-transform:uppercase;letter-spacing:1px;color:#8E9098;">Selected Service</span>
                    <span style="display:block;font-size:14px;color:#F4F2ED;font-weight:600;margin-top:4px;">${safeService}</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding:14px 18px;border-bottom:1px solid #2A2C31;">
                    <span style="display:block;font-size:11px;text-transform:uppercase;letter-spacing:1px;color:#8E9098;">Estimated Budget</span>
                    <span style="display:block;font-size:14px;color:#F4F2ED;margin-top:4px;">${safeBudget}</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding:14px 18px;">
                    <span style="display:block;font-size:11px;text-transform:uppercase;letter-spacing:1px;color:#8E9098;">Received On</span>
                    <span style="display:block;font-size:13px;color:#B2B4BC;margin-top:4px;">${safeTimestamp}</span>
                  </td>
                </tr>
              </table>

              <p style="margin:0 0 8px 0;font-size:14px;color:#B2B4BC;">
                If you would like to add extra context or share supporting files, simply reply to this email or contact us directly:
              </p>
              <p style="margin:0;font-size:14px;color:#F4F2ED;line-height:1.8;">
                Email: <a href="mailto:${safeContactEmail}" style="color:#FF5108;text-decoration:none;">${safeContactEmail}</a><br />
                Phone / WhatsApp: +94 76 142 8445<br />
                Website: <a href="https://colorvision.lk" style="color:#F4F2ED;text-decoration:none;">https://colorvision.lk</a><br />
                Location: Colombo, Sri Lanka
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding:18px 28px;background-color:#0B0C11;border-top:1px solid #2A2C31;font-size:12px;color:#8E9098;">
              Color Vision — Design That Matters.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const text = [
    `Thank you for reaching out, ${inquiry.name}.`,
    "",
    "We have received your project inquiry. Our team will carefully review your details and reach out to discuss next steps.",
    "",
    `Selected Service: ${inquiry.service}`,
    `Estimated Budget: ${inquiry.budget}`,
    `Received On: ${ts.colombo}`,
    "",
    "Studio Contact Details:",
    `Email: ${notificationEmail}`,
    "Phone / WhatsApp: +94 76 142 8445",
    "Website: https://colorvision.lk",
    "Location: Colombo, Sri Lanka",
    "",
    "Color Vision — Design That Matters.",
  ].join("\n");

  return { subject, html, text };
}
