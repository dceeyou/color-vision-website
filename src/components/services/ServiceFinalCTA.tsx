import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

interface ServiceFinalCTAProps {
  heading: string;
  description: string;
  ctaLabel?: string;
  ctaUrl?: string;
}

export default function ServiceFinalCTA({
  heading,
  description,
  ctaLabel = "DISCUSS YOUR PROJECT",
  ctaUrl = "/contact",
}: ServiceFinalCTAProps) {
  return (
    <section className="relative w-full py-24 sm:py-32 md:py-40 bg-[#0C0D12] overflow-hidden">
      {/* Subtle Grid Accent */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:48px_48px] pointer-events-none" />

      {/* Warm Ambient Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[640px] h-[300px] bg-[#FF5108]/[0.05] blur-[140px] rounded-full pointer-events-none" />

      <div className="relative w-full max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8 z-10">
        <div className="max-w-3xl">
          <div className="flex items-center gap-2.5 mb-5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF5108] shadow-[0_0_8px_rgba(255,81,8,0.7)]" />
            <p className="font-mono text-[11px] sm:text-[12px] uppercase tracking-[0.2em] text-[#8E9098]">
              START A CONVERSATION
            </p>
          </div>

          <h2 className="text-[36px] sm:text-[48px] md:text-[60px] font-[800] tracking-[-0.03em] leading-[1.06] text-[#F4F2ED] mb-6">
            {heading}
          </h2>

          <p className="text-[16px] sm:text-[18px] md:text-[19px] text-[#A6A9B2] leading-[1.7] font-[400] max-w-2xl mb-10">
            {description}
          </p>

          <Link
            href={ctaUrl}
            className="inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-full bg-[#FF5108] text-[#08090D] font-[700] text-[13px] sm:text-[14px] uppercase tracking-[0.12em] transition-all duration-300 hover:bg-[#ff6726] hover:shadow-[0_0_24px_rgba(255,81,8,0.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <span>{ctaLabel}</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
