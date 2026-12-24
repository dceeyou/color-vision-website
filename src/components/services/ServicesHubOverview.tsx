"use client";

import { useState } from "react";
import Link from "next/link";
import { ServicesHubData } from "@/lib/services/types";
import { ArrowUpRight, ArrowRight, ChevronDown, Sparkles } from "lucide-react";

interface ServicesHubOverviewProps {
  data: ServicesHubData;
}

export default function ServicesHubOverview({ data }: ServicesHubOverviewProps) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const toggleFaq = (idx: number) => {
    setOpenFaq(openFaq === idx ? null : idx);
  };

  return (
    <div className="w-full bg-[#08090D] text-[#F4F2ED]">
      {/* 1. Hero Section */}
      <section className="relative w-full pt-24 sm:pt-40 md:pt-48 pb-20 sm:pb-24 border-b border-white/[0.08] overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:48px_48px] pointer-events-none" />
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[350px] bg-[#FF5108]/[0.05] blur-[140px] rounded-full pointer-events-none" />

        <div className="relative w-full max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8 z-10">
          <div className="flex items-center gap-2 mb-4 sm:mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF5108] shadow-[0_0_8px_rgba(255,81,8,0.7)]" />
            <p className="font-mono text-[11px] sm:text-[12px] uppercase tracking-[0.2em] text-[#FF5108]">
              {data.badge}
            </p>
          </div>

          <h1 className="text-[34px] sm:text-[54px] md:text-[70px] lg:text-[84px] font-[800] tracking-[-0.035em] leading-[1.05] mb-4 sm:mb-8 max-w-5xl">
            <span className="text-[#F4F2ED] block">{data.h1}</span>
            <span className="font-serif italic font-normal text-[#FF5108] block mt-1 sm:mt-2">
              {data.h1Highlight}
            </span>
          </h1>

          <p className="text-[16px] sm:text-[20px] md:text-[22px] text-[#A6A9B2] leading-[1.6] sm:leading-[1.65] font-[400] max-w-3xl mb-4 sm:mb-6">
            {data.intro}
          </p>
          <p className="text-[14px] sm:text-[16px] text-[#8E9098] leading-[1.65] sm:leading-[1.7] max-w-2xl mb-7 sm:mb-10">
            {data.supporting}
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
            <Link
              href="/contact"
              className="inline-flex items-center justify-center gap-2 px-5 sm:px-8 py-3.5 sm:py-4 rounded-full bg-[#FF5108] text-[#08090D] font-[700] text-[12.5px] sm:text-[14px] uppercase tracking-[0.08em] sm:tracking-[0.1em] transition-all duration-300 hover:bg-[#ff6726] hover:shadow-[0_0_24px_rgba(255,81,8,0.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <span>Discuss Your Project</span>
              <ArrowUpRight className="w-4 h-4 shrink-0" />
            </Link>

            <Link
              href="#pillars"
              className="inline-flex items-center justify-center gap-2 px-5 sm:px-8 py-3.5 sm:py-4 rounded-full bg-white/[0.04] border border-white/[0.12] text-[#F4F2ED] font-[600] text-[12.5px] sm:text-[14px] uppercase tracking-[0.08em] sm:tracking-[0.1em] transition-all duration-300 hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5108]"
            >
              <span>Explore Specializations</span>
              <span aria-hidden="true">↓</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Side-by-Side Flagship Pillars Section */}
      <section id="pillars" className="relative w-full py-20 sm:py-28 md:py-36 bg-[#0C0D12] border-b border-white/[0.08]">
        <div className="relative w-full max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8">
          <div className="max-w-3xl mb-14 sm:mb-20">
            <div className="flex items-center gap-2 mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF5108]" />
              <p className="font-mono text-[11px] sm:text-[12px] uppercase tracking-[0.2em] text-[#8E9098]">
                THE TWO PILLARS
              </p>
            </div>
            <h2 className="text-[32px] sm:text-[44px] md:text-[54px] font-[800] tracking-[-0.03em] leading-tight text-[#F4F2ED] mb-4">
              Core Strategic Specializations
            </h2>
            <p className="text-[16px] sm:text-[18px] text-[#A6A9B2] leading-[1.7]">
              Both specializations receive equal strategic craft, deep discipline expertise, and modern workflow acceleration.
            </p>
          </div>

          {/* Two Flagship Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10">
            {data.pillars.map((pillar) => (
              <div
                key={pillar.slug}
                className="group relative p-8 sm:p-10 md:p-12 rounded-3xl bg-white/[0.02] border border-white/[0.1] hover:border-[#FF5108]/50 transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <span className="font-mono text-[14px] tracking-[0.16em] text-[#FF5108] font-[700]">
                      PILLAR // {pillar.number}
                    </span>
                    <span className="text-[11px] font-mono tracking-[0.1em] px-3 py-1 rounded-full bg-white/[0.04] text-[#8E9098] border border-white/[0.08]">
                      SPECIALIZATION
                    </span>
                  </div>

                  <h3 className="text-[28px] sm:text-[36px] font-[800] tracking-[-0.025em] text-[#F4F2ED] mb-2 group-hover:text-[#FF5108] transition-colors">
                    {pillar.title}
                  </h3>
                  <p className="font-mono text-[13px] text-[#FF5108]/90 tracking-[0.02em] mb-5">
                    {pillar.tagline}
                  </p>

                  <p className="text-[#A6A9B2] text-[15px] sm:text-[16px] leading-[1.7] mb-8">
                    {pillar.description}
                  </p>

                  {/* Capabilities List */}
                  <div className="pt-6 border-t border-white/[0.06] mb-8">
                    <p className="text-[12px] font-mono uppercase tracking-[0.12em] text-[#F4F2ED] mb-4">
                      Core Disciplines Included:
                    </p>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {pillar.capabilities.map((cap, cIdx) => (
                        <li key={cIdx} className="flex items-center gap-2 text-[13px] text-[#A6A9B2]">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#FF5108] shrink-0" />
                          <span>{cap}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Featured Project Preview */}
                  <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.06] mb-8">
                    <span className="text-[11px] font-mono text-[#8E9098] uppercase tracking-[0.1em] block mb-1">
                      Featured Work Evidence:
                    </span>
                    <strong className="text-[14px] text-[#F4F2ED] block font-[600]">
                      {pillar.featuredProject.title}
                    </strong>
                    <p className="text-[12px] text-[#8E9098] mt-1 leading-[1.5]">
                      {pillar.featuredProject.description}
                    </p>
                  </div>
                </div>

                {/* Primary Button */}
                <Link
                  href={`/services/${pillar.slug}`}
                  className="inline-flex items-center justify-between w-full p-4 rounded-2xl bg-white/[0.04] border border-white/[0.1] group-hover:bg-[#FF5108] group-hover:text-[#08090D] group-hover:border-[#FF5108] text-[#F4F2ED] font-[700] text-[14px] uppercase tracking-[0.1em] transition-all duration-300"
                >
                  <span>Explore {pillar.title}</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Combined Workflows Section */}
      <section className="relative w-full py-20 sm:py-28 md:py-36 bg-[#08090D] border-b border-white/[0.08]">
        <div className="relative w-full max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8">
          <div className="max-w-3xl mb-14 sm:mb-20">
            <div className="flex items-center gap-2 mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF5108]" />
              <p className="font-mono text-[11px] sm:text-[12px] uppercase tracking-[0.2em] text-[#8E9098]">
                COMBINED HARMONY
              </p>
            </div>
            <h2 className="text-[32px] sm:text-[44px] md:text-[54px] font-[800] tracking-[-0.03em] leading-tight text-[#F4F2ED] mb-4">
              {data.combinedWorkflowHeading}
            </h2>
            <p className="text-[16px] sm:text-[18px] text-[#A6A9B2] leading-[1.7]">
              {data.combinedWorkflowIntro}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {data.combinedWorkflowSteps.map((step) => (
              <div
                key={step.number}
                className="p-8 rounded-2xl bg-[#0D0E14] border border-white/[0.08] hover:border-white/[0.18] transition-all duration-300"
              >
                <div className="flex items-center justify-between mb-6">
                  <span className="font-mono text-[12px] text-[#FF5108] tracking-[0.16em]">
                    STAGE // {step.number}
                  </span>
                  <span className="text-[11px] font-mono text-[#8E9098] uppercase tracking-[0.1em]">
                    {step.phase}
                  </span>
                </div>
                <h3 className="text-[20px] sm:text-[22px] font-[700] text-[#F4F2ED] mb-3">
                  {step.title}
                </h3>
                <p className="text-[14px] sm:text-[15px] text-[#8E9098] leading-[1.65]">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Software Philosophy & AI Accelerator */}
      <section className="relative w-full py-20 sm:py-24 md:py-32 bg-[#0C0D12] border-b border-white/[0.08]">
        <div className="relative w-full max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">
            {/* Left: Software */}
            <div className="p-8 sm:p-10 rounded-2xl bg-white/[0.02] border border-white/[0.08]">
              <div className="flex items-center gap-2 mb-4">
                <span className="w-1.5 h-1.5 rounded-full bg-[#FF5108]" />
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#8E9098]">
                  DESIGN TOOLING
                </p>
              </div>
              <h2 className="text-[24px] sm:text-[28px] font-[800] text-[#F4F2ED] mb-4">
                {data.softwarePhilosophyHeading}
              </h2>
              <p className="text-[16px] text-[#A6A9B2] leading-[1.7] mb-6">
                {data.softwarePhilosophyStatement}
              </p>
              <div className="flex flex-wrap gap-2 pt-4 border-t border-white/[0.06]">
                <span className="px-3 py-1 rounded bg-white/[0.04] text-[12px] font-mono text-[#F4F2ED]">Figma</span>
                <span className="px-3 py-1 rounded bg-white/[0.04] text-[12px] font-mono text-[#F4F2ED]">Sketch</span>
                <span className="px-3 py-1 rounded bg-white/[0.04] text-[12px] font-mono text-[#F4F2ED]">Adobe Photoshop</span>
                <span className="px-3 py-1 rounded bg-white/[0.04] text-[12px] font-mono text-[#F4F2ED]">Adobe Illustrator</span>
                <span className="px-3 py-1 rounded bg-white/[0.04] text-[12px] font-mono text-[#F4F2ED]">Adobe InDesign</span>
              </div>
            </div>

            {/* Right: AI */}
            <div className="p-8 sm:p-10 rounded-2xl bg-white/[0.02] border border-white/[0.08]">
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="w-4 h-4 text-[#FF5108]" />
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#FF5108]">
                  OUR CORE PHILOSOPHY
                </p>
              </div>
              <h2 className="text-[24px] sm:text-[28px] font-[800] text-[#F4F2ED] mb-4">
                {data.aiAdvantageHeading}
              </h2>
              <p className="text-[16px] text-[#A6A9B2] leading-[1.7]">
                {data.aiAdvantageBody}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Frequently Asked Questions */}
      <section className="relative w-full py-20 sm:py-28 md:py-36 bg-[#08090D] border-b border-white/[0.08]">
        <div className="relative w-full max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8">
          <div className="max-w-3xl mb-14 sm:mb-20">
            <div className="flex items-center gap-2 mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF5108]" />
              <p className="font-mono text-[11px] sm:text-[12px] uppercase tracking-[0.2em] text-[#8E9098]">
                STUDIO FAQS
              </p>
            </div>
            <h2 className="text-[32px] sm:text-[44px] md:text-[54px] font-[800] tracking-[-0.03em] leading-tight text-[#F4F2ED] mb-4">
              Frequently Asked Questions
            </h2>
            <p className="text-[16px] sm:text-[18px] text-[#A6A9B2] leading-[1.7]">
              Understanding our service scopes, engagement models, and getting started.
            </p>
          </div>

          <div className="max-w-4xl space-y-4">
            {data.faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={idx}
                  className={`rounded-2xl border transition-all duration-300 overflow-hidden ${
                    isOpen
                      ? "bg-white/[0.03] border-white/[0.2]"
                      : "bg-white/[0.015] border-white/[0.08] hover:border-white/[0.14]"
                  }`}
                >
                  <button
                    id={`services-hub-faq-btn-${idx}`}
                    type="button"
                    onClick={() => toggleFaq(idx)}
                    aria-expanded={isOpen}
                    aria-controls={`services-hub-faq-${idx}`}
                    className="w-full flex items-center justify-between gap-4 p-6 sm:p-7 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5108]"
                  >
                    <span className="text-[18px] sm:text-[20px] font-[700] text-[#F4F2ED]">
                      {faq.question}
                    </span>
                    <div
                      className={`w-8 h-8 rounded-full border border-white/10 flex items-center justify-center shrink-0 transition-transform duration-300 motion-reduce:transition-none ${
                        isOpen ? "rotate-180 bg-[#FF5108] text-[#08090D] border-[#FF5108]" : "text-[#8E9098]"
                      }`}
                    >
                      <ChevronDown className="w-4 h-4" />
                    </div>
                  </button>

                  {isOpen && (
                    <div
                      id={`services-hub-faq-${idx}`}
                      role="region"
                      aria-labelledby={`services-hub-faq-btn-${idx}`}
                      className="px-6 pb-6 sm:px-7 sm:pb-7 pt-0 text-[#A6A9B2] text-[15px] sm:text-[16px] leading-[1.7] border-t border-white/[0.04]"
                    >
                      <div className="pt-4">{faq.answer}</div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Closing Call to Action */}
      <section className="relative w-full py-20 sm:py-28 md:py-36 bg-[#0C0D12] overflow-hidden">
        <div className="relative w-full max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8">
          <div className="p-8 sm:p-12 md:p-16 lg:p-20 rounded-3xl bg-white/[0.02] border border-white/[0.1] text-center max-w-4xl mx-auto">
            <span className="font-mono text-[12px] uppercase tracking-[0.2em] text-[#FF5108] block mb-4">
              START YOUR PROJECT
            </span>
            <h2 className="text-[36px] sm:text-[48px] md:text-[56px] font-[800] tracking-[-0.03em] leading-tight text-[#F4F2ED] mb-6">
              Let&apos;s Build Something Meaningful Together.
            </h2>
            <p className="text-[16px] sm:text-[18px] text-[#A6A9B2] leading-[1.7] max-w-2xl mx-auto mb-10">
              Tell us about your business, your product vision, or your brand challenge. We will respond within 24 to 48 business hours with next steps.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/contact"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-[#FF5108] text-[#08090D] font-[700] text-[14px] uppercase tracking-[0.1em] transition-all duration-300 hover:bg-[#ff6726] hover:shadow-[0_0_24px_rgba(255,81,8,0.35)]"
              >
                <span>Start a Project</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
              <Link
                href="/#work"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-white/[0.04] border border-white/[0.12] text-[#F4F2ED] font-[600] text-[14px] uppercase tracking-[0.1em] transition-all duration-300 hover:bg-white/[0.08]"
              >
                <span>View Portfolio</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
