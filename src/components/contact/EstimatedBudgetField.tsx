"use client";

import React, { useMemo } from "react";
import {
  BUDGET_CURRENCY_CONFIGS,
  BudgetCurrencyCode,
  BudgetStatus,
  formatBudgetSummary,
  formatCurrencyAmount,
  SUPPORTED_BUDGET_CURRENCIES,
} from "@/lib/contact/budgetConfig";

interface EstimatedBudgetFieldProps {
  currency: BudgetCurrencyCode;
  amount: number | null;
  status: BudgetStatus;
  error?: string;
  onCurrencyChange: (currency: BudgetCurrencyCode) => void;
  onAmountChange: (amount: number | null, status: BudgetStatus) => void;
  onToggleNotSure: () => void;
}

export default function EstimatedBudgetField({
  currency,
  amount,
  status,
  error,
  onCurrencyChange,
  onAmountChange,
  onToggleNotSure,
}: EstimatedBudgetFieldProps) {
  const config = BUDGET_CURRENCY_CONFIGS[currency];
  const isNotSure = status === "not_sure";
  const isSelected = status === "selected" && amount !== null;

  const sliderValue = useMemo(() => {
    if (!isSelected || amount === null) return config.min;
    return Math.min(config.max, Math.max(config.min, amount));
  }, [amount, config.max, config.min, isSelected]);

  const fillPercent = useMemo(() => {
    if (isNotSure || !isSelected) return 0;
    const span = config.max - config.min;
    if (span <= 0) return 0;
    return Math.min(100, Math.max(0, ((sliderValue - config.min) / span) * 100));
  }, [config.max, config.min, isNotSure, isSelected, sliderValue]);

  const formattedInputDisplay = useMemo(() => {
    if (!isSelected || amount === null) return "";
    return new Intl.NumberFormat(config.locale, {
      maximumFractionDigits: 0,
    }).format(amount);
  }, [amount, config.locale, isSelected]);

  const exceedsUpperRange = isSelected && amount !== null && amount > config.max;
  const atUpperRange = isSelected && amount !== null && amount === config.max;

  const statusSummary = useMemo(() => {
    if (isNotSure) {
      return "Budget marked as flexible (Not sure yet)";
    }
    if (!isSelected || amount === null) {
      return "Optional — drag the slider, type an amount, or leave blank";
    }
    const base = formatBudgetSummary({ status: "selected", currency, amount });
    if (atUpperRange) {
      return `${base} · Upper slider range`;
    }
    return base;
  }, [amount, atUpperRange, currency, isNotSure, isSelected]);

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextVal = Number(e.target.value);
    if (!Number.isFinite(nextVal)) return;
    onAmountChange(Math.max(config.min, Math.round(nextVal)), "selected");
  };

  const handleManualInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digitsOnly = e.target.value.replace(/[^\d]/g, "");
    if (digitsOnly === "") {
      onAmountChange(null, "blank");
      return;
    }
    const parsed = Number(digitsOnly);
    if (!Number.isFinite(parsed)) return;
    const clamped = Math.min(1_000_000_000, Math.max(0, Math.round(parsed)));
    onAmountChange(clamped, "selected");
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label
          htmlFor="field-budget-amount"
          className="block text-[13px] font-[600] uppercase tracking-[0.12em] text-[#F4F2ED]"
        >
          ESTIMATED PROJECT BUDGET{" "}
          <span className="text-[#8E9098] font-[400] text-[11px] font-mono">(OPTIONAL)</span>
        </label>

        <div className="flex items-center gap-2">
          {isSelected && (
            <button
              type="button"
              onClick={() => onAmountChange(null, "blank")}
              className="px-2.5 py-1 rounded-full text-[11px] font-mono uppercase tracking-wider text-[#8E9098] hover:text-[#F4F2ED] border border-white/[0.1] hover:border-white/[0.25] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5108]"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={onToggleNotSure}
            aria-pressed={isNotSure}
            className={`px-3 py-1 rounded-full text-[11px] font-mono uppercase tracking-wider border transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5108] ${
              isNotSure
                ? "bg-[#FF5108]/15 border-[#FF5108] text-[#FF5108] font-[600]"
                : "bg-[#0e0f14] border-white/[0.12] text-[#A6A8AE] hover:text-[#F4F2ED] hover:border-white/[0.25]"
            }`}
          >
            {isNotSure ? "✓ Not sure yet" : "Not sure yet"}
          </button>
        </div>
      </div>

      <div
        className={`rounded-xl border p-4 sm:p-5 space-y-4 transition-colors duration-200 ${
          error
            ? "border-red-500/70 bg-red-500/[0.02]"
            : isNotSure
              ? "border-white/[0.08] bg-white/[0.015]"
              : "border-white/[0.12] bg-white/[0.02]"
        }`}
      >
        {/* Top Controls: Currency Selector + Editable Amount Input */}
        <div className="grid grid-cols-1 sm:grid-cols-[200px_1fr] gap-3">
          <div>
            <label htmlFor="field-budget-currency" className="sr-only">
              Budget Currency
            </label>
            <select
              id="field-budget-currency"
              name="budgetCurrency"
              value={currency}
              disabled={isNotSure}
              onChange={(e) => onCurrencyChange(e.target.value as BudgetCurrencyCode)}
              className="w-full px-3.5 py-3 rounded-xl bg-[#0e0f14] border border-white/[0.12] hover:border-white/[0.22] focus:border-[#FF5108] text-[#F4F2ED] text-[14px] font-[500] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5108] cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            >
              {SUPPORTED_BUDGET_CURRENCIES.map((c) => (
                <option key={c.code} value={c.code} className="bg-[#111218] text-[#F4F2ED]">
                  {c.code} ({c.symbol})
                </option>
              ))}
            </select>
          </div>

          <div
            className={`relative flex items-center rounded-xl bg-[#0e0f14] border transition-all duration-200 ${
              isNotSure
                ? "border-white/[0.08] opacity-45"
                : "border-white/[0.12] hover:border-white/[0.22] focus-within:border-[#FF5108] focus-within:ring-2 focus-within:ring-[#FF5108]"
            }`}
          >
            <span
              className="pl-4 pr-2 text-[14px] font-mono font-[600] text-[#FF5108] select-none shrink-0"
              aria-hidden="true"
            >
              {config.symbol}
            </span>
            <input
              id="field-budget-amount"
              name="budgetAmount"
              type="text"
              inputMode="numeric"
              disabled={isNotSure}
              value={formattedInputDisplay}
              onChange={handleManualInputChange}
              placeholder={isNotSure ? "Budget flexible (Not sure yet)" : "Enter amount (optional)"}
              aria-describedby="budget-range-status budget-helper-text"
              className="w-full pr-4 py-3 bg-transparent text-[#F4F2ED] placeholder:text-[#8E9098] text-[15px] font-[600] tabular-nums focus:outline-none disabled:cursor-not-allowed"
            />
            {atUpperRange && !isNotSure && (
              <span className="pr-3.5 text-[11px] font-mono uppercase tracking-wider text-[#FF5108] shrink-0">
                + Upper
              </span>
            )}
            {exceedsUpperRange && !isNotSure && (
              <span className="pr-3.5 text-[11px] font-mono uppercase tracking-wider text-[#FF7A24] shrink-0">
                Custom
              </span>
            )}
          </div>
        </div>

        {/* Interactive Range Slider */}
        <div className={isNotSure ? "opacity-40 pointer-events-none" : ""}>
          <div className="flex items-center min-h-[44px]">
            <input
              id="field-budget-slider"
              type="range"
              aria-label={`Estimated project budget slider in ${config.name}`}
              aria-valuetext={
                isSelected && amount !== null
                  ? formatCurrencyAmount(amount, currency)
                  : "Not specified"
              }
              min={config.min}
              max={config.max}
              step={config.step}
              value={sliderValue}
              disabled={isNotSure}
              onChange={handleSliderChange}
              style={{
                background: `linear-gradient(to right, #FF5108 0%, #FF5108 ${fillPercent}%, rgba(255, 255, 255, 0.14) ${fillPercent}%, rgba(255, 255, 255, 0.14) 100%)`,
              }}
              className="cv-budget-range w-full h-1.5 rounded-full appearance-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5108] focus-visible:ring-offset-4 focus-visible:ring-offset-[#111218] disabled:cursor-not-allowed"
            />
          </div>

          <div className="flex items-center justify-between text-[11.5px] font-mono text-[#8E9098] mt-1">
            <span>{formatCurrencyAmount(config.min, currency)}</span>
            <span>{config.maxDisplayLabel} (Upper range)</span>
          </div>
        </div>

        {/* Selected Value / Range Indicator */}
        <div
          id="budget-range-status"
          className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/[0.06] text-[12px]"
        >
          <span className={isSelected || isNotSure ? "text-[#F4F2ED] font-[500]" : "text-[#8E9098]"}>
            {statusSummary}
          </span>
          {exceedsUpperRange && (
            <span className="text-[#FF7A24] font-mono text-[11px]">
              Exceeds {config.maxDisplayLabel} slider range
            </span>
          )}
        </div>
      </div>

      {error && (
        <p id="error-budget" role="alert" className="text-red-400 text-[12.5px]">
          {error}
        </p>
      )}

      <p id="budget-helper-text" className="text-[12.5px] text-[#8E9098] leading-[1.6]">
        Share an approximate budget to help us understand your project requirements. Final pricing
        will be discussed based on the project scope.
      </p>
    </div>
  );
}
