"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Service, HighlightStyleOption } from "@/lib/wordpress/types";
import HighlightedHeading from "@/components/HighlightedHeading";

export interface HomepageServicePillar {
  id: string;
  number: string;
  specializationLabel: string;
  title: string;
  description: string;
  capabilities: string[];
  href: string;
}

export const homepagePillars: HomepageServicePillar[] = [
  {
    id: "ui-ux-product-design",
    number: "01",
    specializationLabel: "CORE SPECIALIZATION · 01",
    title: "UI/UX & Digital Product Design",
    description:
      "We design intuitive digital experiences for web and mobile, combining user understanding, thoughtful interactions and purposeful product thinking.",
    capabilities: [
      "Web UI Design",
      "Mobile App Design",
      "UX Research",
      "Digital Product Design",
      "Design Systems",
    ],
    href: "/services/ui-ux-product-design",
  },
  {
    id: "brand-identity-visual-communication",
    number: "02",
    specializationLabel: "CORE SPECIALIZATION · 02",
    title: "Brand Identity & Visual Communication",
    description:
      "We build distinctive brand identities and meaningful visual communication that help businesses connect with their audiences consistently.",
    capabilities: [
      "Logo Design",
      "Brand Identity Systems",
      "Product Packaging",
      "Social Media Design",
      "Graphic Design",
    ],
    href: "/services/brand-identity-visual-communication",
  },
];

interface ServicesProps {
  eyebrow?: string;
  heading?: string;
  headingTextBefore?: string;
  highlightedText?: string;
  headingTextAfter?: string;
  highlightStyle?: HighlightStyleOption;
  highlightColor?: string;
  enableUnderline?: boolean;
  underlineColor?: string;
  description?: string;
  ctaLabel?: string;
  ctaUrl?: string;
  services?: Service[];
  pillars?: HomepageServicePillar[];
}

export default function Services({
  eyebrow,
  heading,
  headingTextBefore,
  highlightedText,
  headingTextAfter,
  highlightStyle,
  highlightColor,
  enableUnderline,
  underlineColor,
  description,
  ctaLabel,
  ctaUrl,
  services: propServices,
  pillars: propPillars,
}: ServicesProps) {
  const containerRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const rowsRef = useRef<HTMLDivElement>(null);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const basePillars = propPillars && propPillars.length > 0 ? propPillars : homepagePillars;
  const pillars =
    propServices && propServices.length > 0
      ? basePillars.map((pillar) => {
          const match = propServices.find((s) => s.slug === pillar.id);
          if (!match) return pillar;
          return {
            ...pillar,
            title: match.name || pillar.title,
            description: match.shortDescription || pillar.description,
            capabilities:
              match.deliverables && match.deliverables.length > 0
                ? match.deliverables
                : pillar.capabilities,
          };
        })
      : basePillars;

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (isReduced) return;

    const ctx = gsap.context(() => {
      // Intro header reveal
      if (headerRef.current) {
        gsap.fromTo(
          headerRef.current,
          { opacity: 0, y: 30 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: "power3.out",
            scrollTrigger: {
              trigger: headerRef.current,
              start: "top 85%",
            },
          }
        );
      }

      // Staggered reveal of service rows
      const rows = rowsRef.current?.querySelectorAll(".service-row");
      if (rows && rows.length > 0) {
        gsap.fromTo(
          rows,
          { opacity: 0, y: 30 },
          {
            opacity: 1,
            y: 0,
            duration: 0.65,
            stagger: 0.15,
            ease: "power2.out",
            scrollTrigger: {
              trigger: rowsRef.current,
              start: "top 80%",
            },
          }
        );
      }
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="services"
      ref={containerRef}
      className="relative w-full bg-transparent py-24 md:py-32 lg:py-40 border-b border-white/[0.06] scroll-mt-24"
    >
      <div className="w-full max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8">
        {/* Two-Column Introductory Composition */}
        <div
          ref={headerRef}
          className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-8 lg:gap-16 mb-14 md:mb-20"
        >
          {/* Left Column: Eyebrow + Main Heading */}
          <div className="lg:w-7/12">
            <div className="flex items-center gap-2.5 mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF5108] inline-block shadow-[0_0_8px_rgba(255,81,8,0.7)]" />
              <p className="uppercase tracking-[0.22em] text-[12px] md:text-[13px] font-[600] text-[#8E9098]">
                {eyebrow || "WHAT WE DO"}
              </p>
            </div>

            <HighlightedHeading
              as="h2"
              textBefore={headingTextBefore || "Capabilities built for"}
              highlightedText={highlightedText || "clarity and impact."}
              textAfter={headingTextAfter || ""}
              heading={heading || "Capabilities built for clarity and impact."}
              styleOption={highlightStyle || "text-color-underline"}
              highlightColor={highlightColor || "#FF5108"}
              enableUnderline={enableUnderline !== false}
              underlineColor={underlineColor || "#FF5108"}
              className="text-[40px] sm:text-[52px] md:text-[64px] lg:text-[72px] xl:text-[80px] font-[800] leading-[1.02] tracking-[-0.03em] select-none text-[#F4F2ED]"
            />
          </div>

          {/* Right Column: Supporting Description */}
          <div className="lg:w-5/12 flex flex-col justify-start lg:justify-end items-start pb-2">
            <p className="text-[#8E9098] text-[15px] sm:text-[16px] md:text-[17px] leading-[1.75] font-[400] max-w-[480px]">
              {description ||
                "We bring brands and digital experiences to life through thoughtful product design and distinctive visual identities. Every solution is shaped around your goals, your audience and the value you want to create."}
            </p>
          </div>
        </div>

        {/* Two Large Primary Service Pillar Rows */}
        <div ref={rowsRef} className="w-full border-t border-white/[0.08]">
          {pillars.map((pillar, idx) => {
            const isHovered = hoveredIdx === idx;
            const isDimmed = hoveredIdx !== null && hoveredIdx !== idx;

            return (
              <Link
                key={pillar.id || idx}
                href={pillar.href}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className={`service-row group block w-full py-10 sm:py-12 md:py-16 border-b border-white/[0.08] transition-all duration-300 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#FF5108] relative hover:bg-white/[0.015] ${
                  isDimmed ? "opacity-35" : "opacity-100"
                } ${isHovered ? "border-white/[0.2]" : ""}`}
              >
                <div className="flex flex-col gap-6 md:gap-8 w-full px-1 sm:px-3">
                  {/* Row Header: Index & Specialization Label (Left) + Circular Arrow (Right) */}
                  <div className="flex items-center justify-between w-full">
                    <div className="flex items-center gap-2.5 sm:gap-3">
                      <span className="font-mono text-[13px] md:text-[14px] font-[700] text-[#FF5108] tracking-[0.18em]">
                        {pillar.number}
                      </span>
                      <span className="w-1 h-1 rounded-full bg-[#8E9098]/40" />
                      <span className="uppercase tracking-[0.2em] text-[11px] sm:text-[12px] font-[600] text-[#8E9098]">
                        {pillar.specializationLabel}
                      </span>
                    </div>

                    {/* Circular Interactive Arrow Indicator */}
                    <div className="w-10 h-10 sm:w-11 sm:h-11 md:w-13 md:h-13 rounded-full border border-white/15 text-white/50 flex items-center justify-center transition-all duration-300 group-hover:bg-[#FF5108] group-hover:border-[#FF5108] group-hover:text-[#08090D] group-hover:shadow-[0_0_24px_rgba(255,81,8,0.4)] shrink-0">
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 14 14"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        aria-hidden="true"
                      >
                        <path
                          d="M1.5 12.5L12.5 1.5M12.5 1.5H3.5M12.5 1.5V10.5"
                          stroke="currentColor"
                          strokeWidth="1.75"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>
                  </div>

                  {/* Main Row Content: Prominent Title + Supporting Description + 5 Capability Labels */}
                  <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6 lg:gap-14 w-full">
                    {/* Left: Prominent Service Title & Description */}
                    <div className="lg:w-7/12">
                      <h3 className="text-[26px] sm:text-[32px] md:text-[38px] lg:text-[44px] xl:text-[48px] font-[800] tracking-[-0.03em] leading-[1.08] text-[#F4F2ED] transition-colors duration-300 group-hover:text-[#FF5108]">
                        {pillar.title}
                      </h3>
                      <p className="mt-3.5 text-[#8E9098] text-[15px] sm:text-[16px] leading-[1.7] font-[400] max-w-[560px] transition-colors duration-300 group-hover:text-[#D1D2D6]">
                        {pillar.description}
                      </p>
                    </div>

                    {/* Right: Five Compact Capability Labels */}
                    <div className="lg:w-5/12 flex flex-wrap gap-2 sm:gap-2.5 lg:justify-end items-center">
                      {pillar.capabilities.map((cap) => (
                        <span
                          key={cap}
                          className="inline-flex items-center text-[12px] md:text-[13px] font-[500] text-[#8E9098] px-3.5 py-1.5 rounded-full border border-white/[0.08] bg-white/[0.02] tracking-[0.01em] transition-all duration-300 group-hover:border-white/[0.2] group-hover:text-[#F4F2ED]"
                        >
                          {cap}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Clear Services Overview Connection CTA */}
        <div className="pt-10 sm:pt-14 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <p className="text-[14px] sm:text-[15px] text-[#8E9098] font-[400] max-w-lg leading-relaxed">
            Looking for a comprehensive capability breakdown? Explore detailed scopes and deliverables across both pillars.
          </p>

          <Link
            href={ctaUrl || "/services"}
            className="group inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full border border-white/[0.15] bg-white/[0.03] hover:border-[#FF5108] hover:bg-[#FF5108] text-[#F4F2ED] hover:text-[#08090D] text-[13px] font-[700] uppercase tracking-[0.16em] transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5108] shrink-0"
          >
            <span>{ctaLabel || "EXPLORE ALL SERVICES"}</span>
            <span className="text-[15px] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
              ↗
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
