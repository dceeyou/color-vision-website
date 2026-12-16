"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

interface ServiceHeroProps {
  badge: string;
  pillarNumber: string;
  h1: string;
  h1Highlight: string;
  h1Sub: string;
  primaryCtaLabel?: string;
  primaryCtaUrl?: string;
  secondaryCtaLabel?: string;
  secondaryCtaUrl?: string;
}

export default function ServiceHero({
  badge,
  pillarNumber,
  h1,
  h1Highlight,
  h1Sub,
  primaryCtaLabel = "Discuss Your Project",
  primaryCtaUrl = "/contact",
  secondaryCtaLabel = "Explore Capabilities",
  secondaryCtaUrl = "#capabilities",
}: ServiceHeroProps) {
  return (
    <section className="relative w-full pt-32 sm:pt-40 md:pt-48 pb-16 sm:pb-20 md:pb-24 border-b border-white/[0.08] overflow-hidden bg-[#08090D]">
      {/* Subtle Grid Accent Texture */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:48px_48px] pointer-events-none" />

      {/* Decorative Radial Glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-[#FF5108]/[0.05] blur-[120px] rounded-full pointer-events-none" />

      <div className="relative w-full max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8 z-10">
        {/* Eyebrow & Number Badge */}
        <div className="flex flex-wrap items-center gap-3 sm:gap-4 mb-6 sm:mb-8">
          <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.1] text-[11px] sm:text-[12px] font-mono tracking-[0.14em] text-[#FF5108]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF5108] shadow-[0_0_8px_rgba(255,81,8,0.7)]" />
            {badge}
          </span>
          <span className="font-mono text-[11px] sm:text-[12px] tracking-[0.2em] text-[#8E9098] uppercase">
            COLOR VISION · PILLAR {pillarNumber}
          </span>
        </div>

        {/* Dynamic Editorial H1 */}
        <h1 className="text-[38px] sm:text-[52px] md:text-[68px] lg:text-[80px] font-[800] tracking-[-0.035em] leading-[1.05] mb-6 sm:mb-8 max-w-5xl">
          <span className="text-[#F4F2ED] block">{h1}</span>
          <span className="font-serif italic font-normal text-[#FF5108] block mt-1 sm:mt-2">
            {h1Highlight}
          </span>
        </h1>

        {/* Concise Introduction */}
        <p className="text-[17px] sm:text-[19px] md:text-[21px] text-[#A6A9B2] leading-[1.65] font-[400] max-w-2xl mb-10 sm:mb-12">
          {h1Sub}
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 sm:gap-6">
          <Link
            href={primaryCtaUrl}
            className="inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-full bg-[#FF5108] text-[#08090D] font-[700] text-[13px] sm:text-[14px] uppercase tracking-[0.12em] transition-all duration-300 hover:bg-[#ff6726] hover:shadow-[0_0_24px_rgba(255,81,8,0.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <span>{primaryCtaLabel}</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>

          {secondaryCtaLabel && (
            <Link
              href={secondaryCtaUrl}
              className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-white/[0.04] border border-white/[0.12] text-[#F4F2ED] font-[600] text-[13px] sm:text-[14px] uppercase tracking-[0.12em] transition-all duration-300 hover:bg-white/[0.08] hover:border-white/[0.25] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5108]"
            >
              <span>{secondaryCtaLabel}</span>
              <span>↓</span>
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
