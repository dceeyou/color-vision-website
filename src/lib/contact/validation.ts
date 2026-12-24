import {
  BudgetCurrencyCode,
  BudgetStatus,
  formatBudgetSummary,
  isSupportedBudgetCurrency,
} from "@/lib/contact/budgetConfig";

export interface ValidatedInquiry {
  name: string;
  headerSafeName: string;
  email: string;
  company: string;
  service: string;
  customService: string;
  headerSafeService: string;
  budget: string;
  budgetStatus: BudgetStatus;
  budgetCurrency: BudgetCurrencyCode | null;
  budgetAmount: number | null;
  timeline: string;
  details: string;
}

export type ValidationOutcome =
  | {
      ok: true;
      data: ValidatedInquiry;
    }
  | {
      ok: false;
      isHoneypot?: boolean;
      error: string;
      fieldErrors?: Record<string, string>;
    };

// Practical RFC-style email pattern requiring domain + TLD and disallowing spaces or control chars
const EMAIL_REGEX =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/;

function stripUnsafeControlChars(input: string, preserveNewlines: boolean): string {
  if (preserveNewlines) {
    // Strip ASCII control characters except \n (0x0A) and \t (0x09)
    return input.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "");
  }
  return input.replace(/[\u0000-\u001F\u007F]/g, " ");
}

export function sanitizeHeaderValue(value: string): string {
  return value
    .replace(/[\r\n]+/g, " ")
    .replace(/[<>]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function parseAndValidateInquiry(rawBody: unknown): ValidationOutcome {
  if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
    return {
      ok: false,
      error: "Invalid request payload.",
    };
  }

  const body = rawBody as Record<string, unknown>;

  // Honeypot trap for automated bots
  if (body._hp !== undefined && body._hp !== null && String(body._hp).trim() !== "") {
    return {
      ok: false,
      isHoneypot: true,
      error: "Spam submission detected.",
    };
  }

  const fieldErrors: Record<string, string> = {};

  const rawName = typeof body.name === "string" ? stripUnsafeControlChars(body.name, false).trim() : "";
  if (rawName.length < 2 || rawName.length > 100) {
    fieldErrors.name = "Please provide a valid full name (2 to 100 characters).";
  }

  const rawEmail = typeof body.email === "string" ? body.email.trim() : "";
  const hasCrlfInEmail = /[\r\n\u0000-\u001F\u007F]/.test(rawEmail);
  const hasConsecutiveDots = rawEmail.includes("..");
  if (
    !rawEmail ||
    hasCrlfInEmail ||
    hasConsecutiveDots ||
    rawEmail.length > 120 ||
    !EMAIL_REGEX.test(rawEmail)
  ) {
    fieldErrors.email = "Please provide a valid email address.";
  }

  const rawService =
    typeof body.service === "string" ? stripUnsafeControlChars(body.service, false).trim() : "";
  if (rawService.length < 2 || rawService.length > 100) {
    fieldErrors.service = "Please select a valid service category.";
  }

  let cleanCustomService = "";
  if (rawService === "Other") {
    cleanCustomService =
      typeof body.customService === "string"
        ? stripUnsafeControlChars(body.customService, false).trim()
        : "";
    if (cleanCustomService.length < 3 || cleanCustomService.length > 150) {
      fieldErrors.customService =
        "Please describe the custom service you require (3 to 150 characters).";
    }
  } else if (body.customService !== undefined && body.customService !== null && typeof body.customService === "string") {
    cleanCustomService = stripUnsafeControlChars(body.customService, false).trim().slice(0, 150);
  }

  const rawDetails =
    typeof body.details === "string"
      ? stripUnsafeControlChars(body.details.replace(/\r\n?/g, "\n"), true).trim()
      : "";
  if (rawDetails.length < 10 || rawDetails.length > 5000) {
    fieldErrors.details = "Please provide project details between 10 and 5,000 characters.";
  }

  let cleanCompany = "";
  if (body.company !== undefined && body.company !== null) {
    if (typeof body.company !== "string") {
      fieldErrors.company = "Company name must be plain text.";
    } else {
      cleanCompany = stripUnsafeControlChars(body.company, false).trim();
      if (cleanCompany.length > 150) {
        fieldErrors.company = "Company name must be 150 characters or fewer.";
      }
    }
  }

  // Budget status, currency, and numeric amount (plus backward-compatible string support)
  let cleanBudget = "";
  let resolvedBudgetStatus: BudgetStatus = "blank";
  let resolvedBudgetCurrency: BudgetCurrencyCode | null = null;
  let resolvedBudgetAmount: number | null = null;

  const hasStructuredBudget =
    body.budgetStatus !== undefined ||
    body.budgetCurrency !== undefined ||
    body.budgetAmount !== undefined;

  if (hasStructuredBudget) {
    const rawStatus = body.budgetStatus;
    if (
      rawStatus !== undefined &&
      rawStatus !== "blank" &&
      rawStatus !== "selected" &&
      rawStatus !== "not_sure"
    ) {
      fieldErrors.budget = "Invalid budget status.";
    } else {
      resolvedBudgetStatus = (rawStatus as BudgetStatus) || "blank";
    }

    if (resolvedBudgetStatus === "selected") {
      if (!isSupportedBudgetCurrency(body.budgetCurrency)) {
        fieldErrors.budget = "Please select a supported budget currency (USD, GBP, or LKR).";
      } else {
        resolvedBudgetCurrency = body.budgetCurrency;
      }

      if (
        typeof body.budgetAmount !== "number" ||
        !Number.isFinite(body.budgetAmount) ||
        body.budgetAmount < 0 ||
        body.budgetAmount > 1_000_000_000
      ) {
        fieldErrors.budget = "Please enter a valid positive budget amount.";
      } else {
        resolvedBudgetAmount = Math.round(body.budgetAmount);
      }
    } else if (resolvedBudgetStatus === "not_sure") {
      if (body.budgetCurrency !== undefined && body.budgetCurrency !== null && isSupportedBudgetCurrency(body.budgetCurrency)) {
        resolvedBudgetCurrency = body.budgetCurrency;
      }
      resolvedBudgetAmount = null;
    }

    if (!fieldErrors.budget) {
      cleanBudget = formatBudgetSummary({
        status: resolvedBudgetStatus,
        currency: resolvedBudgetCurrency,
        amount: resolvedBudgetAmount,
      });
    }
  } else if (body.budget !== undefined && body.budget !== null) {
    if (typeof body.budget !== "string") {
      fieldErrors.budget = "Budget selection must be plain text.";
    } else {
      cleanBudget = stripUnsafeControlChars(body.budget, false).trim();
      if (cleanBudget.length > 100) {
        fieldErrors.budget = "Budget selection must be 100 characters or fewer.";
      } else if (/^not sure yet$/i.test(cleanBudget)) {
        resolvedBudgetStatus = "not_sure";
      } else if (cleanBudget.length > 0) {
        resolvedBudgetStatus = "selected";
      }
    }
  }

  let cleanTimeline = "";
  if (body.timeline !== undefined && body.timeline !== null) {
    if (typeof body.timeline !== "string") {
      fieldErrors.timeline = "Timeline must be plain text.";
    } else {
      cleanTimeline = stripUnsafeControlChars(body.timeline, false).trim();
      if (cleanTimeline.length > 120) {
        fieldErrors.timeline = "Timeline must be 120 characters or fewer.";
      }
    }
  }

  const errorKeys = Object.keys(fieldErrors);
  if (errorKeys.length > 0) {
    return {
      ok: false,
      error: fieldErrors[errorKeys[0]],
      fieldErrors,
    };
  }

  const [localPart, domainPart] = rawEmail.split("@");
  const normalizedEmail = `${localPart}@${domainPart.toLowerCase()}`;
  const displayService =
    rawService === "Other" && cleanCustomService
      ? `Other — ${cleanCustomService}`
      : rawService;

  return {
    ok: true,
    data: {
      name: rawName,
      headerSafeName: sanitizeHeaderValue(rawName) || "Visitor",
      email: normalizedEmail,
      company: cleanCompany || "Not provided",
      service: displayService,
      customService: rawService === "Other" ? cleanCustomService : "",
      headerSafeService: sanitizeHeaderValue(displayService) || "Design Inquiry",
      budget: cleanBudget || "Not provided",
      budgetStatus: resolvedBudgetStatus,
      budgetCurrency: resolvedBudgetCurrency,
      budgetAmount: resolvedBudgetAmount,
      timeline: cleanTimeline || "Not provided",
      details: rawDetails,
    },
  };
}
