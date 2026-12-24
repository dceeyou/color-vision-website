"use client";

import React, { useMemo, useRef, useState } from "react";
import { CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { ContactFormData } from "@/lib/contact/types";
import {
  BudgetCurrencyCode,
  BudgetStatus,
  DEFAULT_BUDGET_CURRENCY,
  formatBudgetSummary,
} from "@/lib/contact/budgetConfig";
import EstimatedBudgetField from "@/components/contact/EstimatedBudgetField";

interface ContactFormProps {
  data: ContactFormData;
}

export default function ContactForm({ data }: ContactFormProps) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    company: "",
    service: "",
    customService: "",
    details: "",
    _hp: "",
  });

  const [budgetCurrency, setBudgetCurrency] = useState<BudgetCurrencyCode>(DEFAULT_BUDGET_CURRENCY);
  const [budgetAmount, setBudgetAmount] = useState<number | null>(null);
  const [budgetStatus, setBudgetStatus] = useState<BudgetStatus>("blank");

  const serviceOptions = useMemo(() => {
    const cleaned = (data.serviceOptions || []).filter(Boolean);
    if (cleaned.some((opt) => opt.trim().toLowerCase() === "other")) {
      return cleaned;
    }
    return [...cleaned, "Other"];
  }, [data.serviceOptions]);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const submittingRef = useRef<boolean>(false);
  const successRef = useRef<HTMLDivElement>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitStatus, setSubmitStatus] = useState<"idle" | "success" | "error">("idle");
  const [statusMessage, setStatusMessage] = useState<string>("");

  const validateField = (
    field: string,
    value: string,
    currentService: string = formData.service
  ): string => {
    switch (field) {
      case "name":
        if (!value.trim()) return "Full name is required.";
        if (value.trim().length < 2) return "Name must be at least 2 characters.";
        return "";
      case "email":
        if (!value.trim()) return "Email address is required.";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) {
          return "Please enter a valid email address.";
        }
        return "";
      case "service":
        if (!value) return "Please select a service category.";
        return "";
      case "customService":
        if (currentService === "Other") {
          if (!value.trim()) return "Please specify your service requirement.";
          if (value.trim().length < 3) {
            return "Custom service requirement must be at least 3 characters.";
          }
          if (value.trim().length > 150) {
            return "Custom service requirement must be 150 characters or fewer.";
          }
        }
        return "";
      case "details":
        if (!value.trim()) return "Project details are required.";
        if (value.trim().length < 10) return "Please provide at least 10 characters describing your project.";
        return "";
      default:
        return "";
    }
  };

  const handleBlur = (field: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const val = formData[field as keyof typeof formData] ?? "";
    const error = validateField(field, String(val));
    setErrors((prev) => ({ ...prev, [field]: error }));
  };

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => {
      const updated = { ...prev, [field]: value };
      if (field === "service" && value !== "Other") {
        updated.customService = prev.customService;
      }
      return updated;
    });

    if (field === "service" && value !== "Other") {
      setErrors((prev) => ({ ...prev, customService: "" }));
    }

    if (touched[field]) {
      const nextService = field === "service" ? value : formData.service;
      const error = validateField(field, value, nextService);
      setErrors((prev) => ({ ...prev, [field]: error }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRef.current || isSubmitting) return;

    // Mark all required fields touched
    const allTouched = {
      name: true,
      email: true,
      service: true,
      ...(formData.service === "Other" ? { customService: true } : {}),
      details: true,
    };
    setTouched((prev) => ({ ...prev, ...allTouched }));

    // Validate all required fields
    const newErrors: Record<string, string> = {
      name: validateField("name", formData.name),
      email: validateField("email", formData.email),
      service: validateField("service", formData.service),
      customService: validateField("customService", formData.customService, formData.service),
      details: validateField("details", formData.details),
    };

    setErrors(newErrors);

    const hasErrors = Object.values(newErrors).some((err) => err.length > 0);
    if (hasErrors) {
      const firstErrorKey = Object.keys(newErrors).find((k) => newErrors[k]);
      if (firstErrorKey) {
        const targetId =
          firstErrorKey === "customService" ? "field-custom-service" : `field-${firstErrorKey}`;
        document.getElementById(targetId)?.focus();
      }
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);
    setSubmitStatus("idle");
    setStatusMessage("");

    const formattedBudget =
      budgetStatus === "blank"
        ? ""
        : formatBudgetSummary({
            status: budgetStatus,
            currency: budgetCurrency,
            amount: budgetAmount,
          });

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          company: formData.company,
          service: formData.service,
          customService: formData.service === "Other" ? formData.customService : "",
          budget: formattedBudget,
          budgetStatus,
          budgetCurrency,
          budgetAmount,
          details: formData.details,
          _hp: formData._hp,
        }),
      });

      const resData = await res.json().catch(() => ({}));

      if (res.ok && resData.success) {
        setSubmitStatus("success");
        setStatusMessage(
          resData.message ||
            data.successMessage ||
            "Thank you! Your project inquiry has been received. Our team will review your details and get back to you."
        );
        requestAnimationFrame(() => {
          successRef.current?.focus();
        });
      } else {
        if (resData.fieldErrors && typeof resData.fieldErrors === "object") {
          setErrors((prev) => ({ ...prev, ...resData.fieldErrors }));
        }
        setSubmitStatus("error");
        setStatusMessage(
          resData.error ||
            data.errorMessage ||
            "We could not submit your inquiry right now. Please try again in a few moments."
        );
      }
    } catch (err) {
      console.error("[ContactForm] Submit error:", err);
      setSubmitStatus("error");
      setStatusMessage("Unable to reach the server. Please check your connection and try again.");
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setFormData({
      name: "",
      email: "",
      company: "",
      service: "",
      customService: "",
      details: "",
      _hp: "",
    });
    setBudgetCurrency(DEFAULT_BUDGET_CURRENCY);
    setBudgetAmount(null);
    setBudgetStatus("blank");
    setTouched({});
    setErrors({});
    setSubmitStatus("idle");
    setStatusMessage("");
  };

  return (
    <div className="rounded-2xl border border-white/[0.1] bg-[#111218] p-6 sm:p-8 md:p-10 shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
      {/* Form Header */}
      <div className="mb-8 sm:mb-10 pb-6 border-b border-white/[0.08]">
        <h2 className="text-[26px] sm:text-[30px] md:text-[34px] font-[800] tracking-[-0.03em] text-[#F4F2ED]">
          {data.heading}
        </h2>
        <p className="mt-2 text-[#92939B] text-[15px] sm:text-[16px] leading-[1.65]">
          {data.description}
        </p>
      </div>

      {/* Success Notification */}
      {submitStatus === "success" && (
        <div
          ref={successRef}
          tabIndex={-1}
          role="status"
          aria-live="polite"
          className="p-6 rounded-xl border border-emerald-500/30 bg-emerald-500/10 mb-8 flex flex-col gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5108]"
        >
          <div className="flex items-center gap-3 text-emerald-400 font-[700] text-[16px]">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>Inquiry Received</span>
          </div>
          <p className="text-emerald-200/80 text-[14px] leading-relaxed">
            {statusMessage}
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="self-start mt-2 px-4 py-2 rounded-full border border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/20 text-[12px] font-mono tracking-wider uppercase transition-colors"
          >
            Submit another inquiry
          </button>
        </div>
      )}

      {/* Submission Error Notification */}
      {submitStatus === "error" && (
        <div role="alert" aria-live="assertive" className="p-5 rounded-xl border border-red-500/30 bg-red-500/10 mb-8 flex items-start gap-3 text-red-300 text-[14px]">
          <AlertCircle className="w-5 h-5 shrink-0 text-red-400 mt-0.5" />
          <p>{statusMessage}</p>
        </div>
      )}

      {/* The Form (hidden once successfully submitted until user requests another inquiry) */}
      {submitStatus !== "success" && (
      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        {/* Anti-spam honeypot */}
        <div className="hidden" aria-hidden="true">
          <input
            type="text"
            name="_hp"
            value={formData._hp}
            onChange={(e) => setFormData((prev) => ({ ...prev, _hp: e.target.value }))}
            tabIndex={-1}
            autoComplete="off"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {/* Full Name Field */}
          <div>
            <label
              htmlFor="field-name"
              className="block text-[13px] font-[600] uppercase tracking-[0.12em] text-[#F4F2ED] mb-2"
            >
              {data.nameLabel || "Full Name"} <span className="text-[#FF5108]">*</span>
            </label>
            <input
              type="text"
              id="field-name"
              name="name"
              value={formData.name}
              onChange={(e) => handleChange("name", e.target.value)}
              onBlur={() => handleBlur("name")}
              placeholder="e.g. Alex Morgan"
              className={`w-full px-4 py-3.5 rounded-xl bg-white/[0.03] border text-[#F4F2ED] placeholder:text-[#8E9098] text-[15px] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5108] ${
                touched.name && errors.name
                  ? "border-red-500/70 bg-red-500/[0.02]"
                  : "border-white/[0.12] hover:border-white/[0.2] focus:border-[#FF5108]"
              }`}
              aria-invalid={Boolean(touched.name && errors.name)}
              aria-describedby={touched.name && errors.name ? "error-name" : undefined}
            />
            {touched.name && errors.name && (
              <p id="error-name" role="alert" className="text-red-400 text-[12.5px] mt-1.5 flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>{errors.name}</span>
              </p>
            )}
          </div>

          {/* Email Address Field */}
          <div>
            <label
              htmlFor="field-email"
              className="block text-[13px] font-[600] uppercase tracking-[0.12em] text-[#F4F2ED] mb-2"
            >
              {data.emailLabel || "Email Address"} <span className="text-[#FF5108]">*</span>
            </label>
            <input
              type="email"
              id="field-email"
              name="email"
              maxLength={120}
              value={formData.email}
              onChange={(e) => handleChange("email", e.target.value)}
              onBlur={() => handleBlur("email")}
              placeholder="e.g. alex@company.com"
              className={`w-full px-4 py-3.5 rounded-xl bg-white/[0.03] border text-[#F4F2ED] placeholder:text-[#8E9098] text-[15px] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5108] ${
                touched.email && errors.email
                  ? "border-red-500/70 bg-red-500/[0.02]"
                  : "border-white/[0.12] hover:border-white/[0.2] focus:border-[#FF5108]"
              }`}
              aria-invalid={Boolean(touched.email && errors.email)}
              aria-describedby={touched.email && errors.email ? "error-email" : undefined}
            />
            {touched.email && errors.email && (
              <p id="error-email" role="alert" className="text-red-400 text-[12.5px] mt-1.5 flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>{errors.email}</span>
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {/* Company / Business Field (Optional) */}
          <div>
            <label
              htmlFor="field-company"
              className="block text-[13px] font-[600] uppercase tracking-[0.12em] text-[#F4F2ED] mb-2"
            >
              {data.companyLabel || "Company / Business"}{" "}
              {!/\(optional\)/i.test(data.companyLabel || "") && (
                <span className="text-[#8E9098] font-[400] text-[11px] font-mono">(Optional)</span>
              )}
            </label>
            <input
              type="text"
              id="field-company"
              name="company"
              maxLength={150}
              value={formData.company}
              onChange={(e) => handleChange("company", e.target.value)}
              placeholder="e.g. Studio, Brand, or Startup"
              className="w-full px-4 py-3.5 rounded-xl bg-white/[0.03] border border-white/[0.12] hover:border-white/[0.2] focus:border-[#FF5108] text-[#F4F2ED] placeholder:text-[#8E9098] text-[15px] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5108]"
            />
          </div>

          {/* Service Required Dropdown */}
          <div>
            <label
              htmlFor="field-service"
              className="block text-[13px] font-[600] uppercase tracking-[0.12em] text-[#F4F2ED] mb-2"
            >
              {data.serviceLabel || "Service Required"} <span className="text-[#FF5108]">*</span>
            </label>
            <select
              id="field-service"
              name="service"
              value={formData.service}
              onChange={(e) => handleChange("service", e.target.value)}
              onBlur={() => handleBlur("service")}
              className={`w-full px-4 py-3.5 rounded-xl bg-[#0e0f14] border text-[#F4F2ED] text-[15px] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5108] cursor-pointer ${
                touched.service && errors.service
                  ? "border-red-500/70"
                  : "border-white/[0.12] hover:border-white/[0.2] focus:border-[#FF5108]"
              }`}
              aria-invalid={Boolean(touched.service && errors.service)}
              aria-describedby={touched.service && errors.service ? "error-service" : undefined}
            >
              <option value="" disabled className="text-[#8E9098]">
                Select a service
              </option>
              {serviceOptions.map((opt, idx) => (
                <option key={`${opt}-${idx}`} value={opt} className="bg-[#111218] text-[#F4F2ED]">
                  {opt}
                </option>
              ))}
            </select>
            {touched.service && errors.service && (
              <p id="error-service" role="alert" className="text-red-400 text-[12.5px] mt-1.5 flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>{errors.service}</span>
              </p>
            )}
          </div>
        </div>

        {/* Conditional Custom Requirement Field when "Other" Service is Selected */}
        {formData.service === "Other" && (
          <div>
            <label
              htmlFor="field-custom-service"
              className="block text-[13px] font-[600] uppercase tracking-[0.12em] text-[#F4F2ED] mb-2"
            >
              Custom Service Requirement <span className="text-[#FF5108]">*</span>
            </label>
            <input
              type="text"
              id="field-custom-service"
              name="customService"
              maxLength={150}
              value={formData.customService}
              onChange={(e) => handleChange("customService", e.target.value)}
              onBlur={() => handleBlur("customService")}
              placeholder="e.g. Pitch deck design, consulting workshop, custom integration"
              className={`w-full px-4 py-3.5 rounded-xl bg-white/[0.03] border text-[#F4F2ED] placeholder:text-[#8E9098] text-[15px] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5108] ${
                touched.customService && errors.customService
                  ? "border-red-500/70 bg-red-500/[0.02]"
                  : "border-white/[0.12] hover:border-white/[0.2] focus:border-[#FF5108]"
              }`}
              aria-invalid={Boolean(touched.customService && errors.customService)}
              aria-describedby={touched.customService && errors.customService ? "error-custom-service" : undefined}
            />
            {touched.customService && errors.customService && (
              <p id="error-custom-service" role="alert" className="text-red-400 text-[12.5px] mt-1.5 flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>{errors.customService}</span>
              </p>
            )}
          </div>
        )}

        {/* Interactive Currency & Budget Slider (Optional) */}
        <EstimatedBudgetField
          currency={budgetCurrency}
          amount={budgetAmount}
          status={budgetStatus}
          error={errors.budget}
          onCurrencyChange={(nextCurrency) => {
            setBudgetCurrency(nextCurrency);
            if (errors.budget) setErrors((prev) => ({ ...prev, budget: "" }));
          }}
          onAmountChange={(nextAmount, nextStatus) => {
            setBudgetAmount(nextAmount);
            setBudgetStatus(nextStatus);
            if (errors.budget) setErrors((prev) => ({ ...prev, budget: "" }));
          }}
          onToggleNotSure={() => {
            setBudgetStatus((prev) =>
              prev === "not_sure" ? (budgetAmount !== null ? "selected" : "blank") : "not_sure"
            );
            if (errors.budget) setErrors((prev) => ({ ...prev, budget: "" }));
          }}
        />

        {/* Project Details Textarea */}
        <div>
          <label
            htmlFor="field-details"
            className="block text-[13px] font-[600] uppercase tracking-[0.12em] text-[#F4F2ED] mb-2"
          >
            {data.detailsLabel || "Project Details"} <span className="text-[#FF5108]">*</span>
          </label>
          <textarea
            id="field-details"
            name="details"
            rows={5}
            maxLength={5000}
            value={formData.details}
            onChange={(e) => handleChange("details", e.target.value)}
            onBlur={() => handleBlur("details")}
            placeholder="Tell us about the challenge you're facing, the timeline you have in mind, and what you hope to achieve..."
            className={`w-full px-4 py-3.5 rounded-xl bg-white/[0.03] border text-[#F4F2ED] placeholder:text-[#8E9098] text-[15px] leading-relaxed transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5108] resize-y ${
              touched.details && errors.details
                ? "border-red-500/70 bg-red-500/[0.02]"
                : "border-white/[0.12] hover:border-white/[0.2] focus:border-[#FF5108]"
            }`}
            aria-invalid={Boolean(touched.details && errors.details)}
            aria-describedby={touched.details && errors.details ? "error-details" : undefined}
          />
          {touched.details && errors.details && (
            <p id="error-details" role="alert" className="text-red-400 text-[12.5px] mt-1.5 flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5" />
              <span>{errors.details}</span>
            </p>
          )}
        </div>

        {/* Submit Button */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-8 sm:px-10 py-4 sm:py-4.5 rounded-full bg-[#FF5108] text-[#08090D] font-[700] text-[13px] sm:text-[14px] uppercase tracking-[0.16em] hover:bg-white hover:shadow-[0_0_28px_rgba(255,81,8,0.4)] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#FF5108]"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Sending Inquiry...</span>
              </>
            ) : (
              <>
                <span>{data.submitButtonLabel || "SEND PROJECT INQUIRY"}</span>
                <span className="transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true">
                  →
                </span>
              </>
            )}
          </button>
        </div>
      </form>
      )}
    </div>
  );
}
