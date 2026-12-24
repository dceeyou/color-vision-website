export type BudgetCurrencyCode = "USD" | "GBP" | "LKR";

export type BudgetStatus = "blank" | "selected" | "not_sure";

export interface CurrencyBudgetConfig {
  code: BudgetCurrencyCode;
  name: string;
  symbol: string;
  locale: string;
  min: number;
  max: number;
  step: number;
  maxDisplayLabel: string;
}

export const DEFAULT_BUDGET_CURRENCY: BudgetCurrencyCode = "USD";

/**
 * Central, easily adjustable currency slider ranges and step increments.
 * Note: These are UI guidance ranges only, not Color Vision official service pricing.
 */
export const BUDGET_CURRENCY_CONFIGS: Record<BudgetCurrencyCode, CurrencyBudgetConfig> = {
  USD: {
    code: "USD",
    name: "US Dollar",
    symbol: "$",
    locale: "en-US",
    min: 0,
    max: 10_000,
    step: 250,
    maxDisplayLabel: "$10,000+",
  },
  GBP: {
    code: "GBP",
    name: "British Pound",
    symbol: "£",
    locale: "en-GB",
    min: 0,
    max: 10_000,
    step: 250,
    maxDisplayLabel: "£10,000+",
  },
  LKR: {
    code: "LKR",
    name: "Sri Lankan Rupee",
    symbol: "Rs.",
    locale: "en-LK",
    min: 0,
    max: 3_000_000,
    step: 50_000,
    maxDisplayLabel: "Rs. 3,000,000+",
  },
};

export const SUPPORTED_BUDGET_CURRENCIES: CurrencyBudgetConfig[] = [
  BUDGET_CURRENCY_CONFIGS.LKR,
  BUDGET_CURRENCY_CONFIGS.USD,
  BUDGET_CURRENCY_CONFIGS.GBP,
];

export function isSupportedBudgetCurrency(value: unknown): value is BudgetCurrencyCode {
  return value === "USD" || value === "GBP" || value === "LKR";
}

export function formatCurrencyAmount(amount: number, currency: BudgetCurrencyCode): string {
  const cfg = BUDGET_CURRENCY_CONFIGS[currency];
  const rounded = Math.max(0, Math.round(amount));
  const formattedNumber = new Intl.NumberFormat(cfg.locale, {
    maximumFractionDigits: 0,
  }).format(rounded);

  return currency === "LKR" ? `${cfg.symbol} ${formattedNumber}` : `${cfg.symbol}${formattedNumber}`;
}

/**
 * Formats a structured budget selection cleanly for UI badges and email notifications,
 * preserving currency code clarity and upper-range indicators ("+").
 */
export function formatBudgetSummary(params: {
  status: BudgetStatus;
  currency?: BudgetCurrencyCode | null;
  amount?: number | null;
}): string {
  if (params.status === "not_sure") {
    return "Not sure yet";
  }
  if (params.status !== "selected" || params.amount === null || params.amount === undefined) {
    return "Not provided";
  }
  const currency = params.currency && isSupportedBudgetCurrency(params.currency)
    ? params.currency
    : DEFAULT_BUDGET_CURRENCY;
  const cfg = BUDGET_CURRENCY_CONFIGS[currency];
  const formatted = formatCurrencyAmount(params.amount, currency);
  const isAtSliderMax = params.amount === cfg.max;
  const exceedsSliderMax = params.amount > cfg.max;

  if (isAtSliderMax) {
    return `${currency} (${formatted}+)`;
  }
  if (exceedsSliderMax) {
    return `${currency} (${formatted} — custom amount above ${cfg.maxDisplayLabel} range)`;
  }
  return `${currency} (${formatted})`;
}
