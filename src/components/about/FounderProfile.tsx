"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Layers, Monitor, Users, ArrowUpRight } from "lucide-react";
import { AboutFounderData } from "@/lib/about/types";

function decodeHtmlEntities(str: string): string {
  if (!str) return "";
  return str
    .replace(/&#8220;/g, "“")
    .replace(/&#8221;/g, "”")
    .replace(/&ldquo;/g, "“")
    .replace(/&rdquo;/g, "”")
    .replace(/&#8216;/g, "‘")
    .replace(/&#8217;/g, "’")
    .replace(/&lsquo;/g, "‘")
    .replace(/&rsquo;/g, "’")
    .replace(/&#039;/g, "'")
    .replace(/&#8212;/g, "—")
    .replace(/&mdash;/g, "—")
    .replace(/&#8211;/g, "–")
    .replace(/&ndash;/g, "–")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"');
}

function normalizeExternalUrl(url?: string): string {
  if (!url) return "";
  const trimmed = url.trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

interface FounderProfileProps {
  data: AboutFounderData;
}

const EXPERTISE_ITEMS = [
  {
    key: "brand",
    line1: "Brand &",
    line2: "Visual Identity",
    icon: Layers,
  },
  {
    key: "uiux",
    line1: "UI/UX &",
    line2: "Product Design",
    icon: Monitor,
  },
  {
    key: "leadership",
    line1: "Creative",
    line2: "Team Leadership",
    icon: Users,
  },
];

export default function FounderProfile({ data }: FounderProfileProps) {
  const containerRef = useRef<HTMLElement>(null);
  const portraitWrapRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const highlightsRef = useRef<HTMLDivElement>(null);

  const displayEyebrow =
    data.eyebrow && data.eyebrow.trim() !== ""
      ? data.eyebrow
      : "ABOUT THE FOUNDER";

  const rawRole = decodeHtmlEntities(
    data.role || "FOUNDER & CREATIVE LEAD · COLOR VISION"
  );
  const displayRole = rawRole.toUpperCase().includes("COLOR VISION")
    ? rawRole
    : `${rawRole} · COLOR VISION`;

  // Use uploaded framed editorial portrait when CMS still points to legacy defaults
  const portraitSrc =
    !data.imageSrc ||
    data.imageSrc.includes("dilshan-udawatta.webp") ||
    data.imageSrc.includes("dilshan-udawatta-portrait.jpg") ||
    data.imageSrc.includes("dilshan-udawatta-portrait.png")
      ? "/founder/dilshan-udawatta-framed.jpg"
      : data.imageSrc;

  const linkedinHref = normalizeExternalUrl(
    data.linkedinUrl || "https://linkedin.com/in/dceeyou"
  );
  const websiteHref = normalizeExternalUrl(
    data.websiteUrl || "https://www.dilshanudawatta.com"
  );
  const behanceHref = normalizeExternalUrl(data.behanceUrl);
  const instagramHref = normalizeExternalUrl(data.instagramUrl);
  const dribbbleHref = normalizeExternalUrl(data.dribbbleUrl);
  const facebookHref = normalizeExternalUrl(data.facebookUrl);
  const whatsappHref = normalizeExternalUrl(data.whatsappUrl);

  const socialLinks = [
    linkedinHref ? { label: "LinkedIn", href: linkedinHref } : null,
    websiteHref ? { label: "Website", href: websiteHref } : null,
    behanceHref ? { label: "Behance", href: behanceHref } : null,
    instagramHref ? { label: "Instagram", href: instagramHref } : null,
    dribbbleHref ? { label: "Dribbble", href: dribbbleHref } : null,
    facebookHref ? { label: "Facebook", href: facebookHref } : null,
    whatsappHref ? { label: "WhatsApp", href: whatsappHref } : null,
  ].filter(Boolean) as { label: string; href: string }[];

  // Support both single-paragraph and multi-paragraph CMS biographies
  const bioParagraphs =
    data.bioParagraphs && data.bioParagraphs.length > 0
      ? data.bioParagraphs
      : [
          "I'm Dilshan Udawatta, the founder of Color Vision. I bring over eight years of experience in graphic design, brand identity and digital product design, with a passion for turning ideas into clear, purposeful and impactful design experiences.",
          "Today, I lead a collaborative creative design team that combines strategic thinking, professional design expertise and intelligent workflows to create brands and digital experiences that make a real difference for businesses and people.",
        ];

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (isReduced) return;

    const ctx = gsap.context(() => {
      if (portraitWrapRef.current) {
        gsap.fromTo(
          portraitWrapRef.current,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.9,
            ease: "power3.out",
            scrollTrigger: {
              trigger: containerRef.current,
              start: "top 80%",
            },
          }
        );
      }

      if (headingRef.current) {
        gsap.fromTo(
          headingRef.current,
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: "power3.out",
            scrollTrigger: {
              trigger: containerRef.current,
              start: "top 80%",
            },
          }
        );
      }

      const highlightItems = highlightsRef.current?.querySelectorAll(".founder-expertise-item");
      if (highlightItems && highlightItems.length > 0) {
        gsap.fromTo(
          highlightItems,
          { opacity: 0, y: 14 },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            stagger: 0.1,
            ease: "power2.out",
            scrollTrigger: {
              trigger: highlightsRef.current,
              start: "top 88%",
            },
          }
        );
      }
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="founder"
      ref={containerRef}
      aria-label="About the Founder"
      className="relative w-full py-20 sm:py-28 md:py-36 bg-[#08090D] border-b border-white/[0.08] overflow-hidden"
    >
      {/* Subtle Top-Right Decorative Thin Orange Arc */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -right-28 w-[360px] h-[360px] rounded-full border border-[#FF5108]/20"
      />

      {/* Ambient Orange Lighting Behind Portrait & Bottom Right */}
      <div
        className="pointer-events-none absolute left-[4%] top-[8%] w-[460px] h-[460px] bg-[radial-gradient(circle,rgba(255,81,8,0.14)_0%,transparent_68%)] blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 right-[4%] w-[420px] h-[300px] bg-[radial-gradient(circle,rgba(255,81,8,0.12)_0%,transparent_70%)] blur-3xl"
        aria-hidden="true"
      />

      <div className="w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 xl:gap-16 items-center">
          {/* =================================================================
              LEFT COLUMN: Seamless Editorial Founder Portrait + Overlay Attribution
              ================================================================= */}
          <div
            ref={portraitWrapRef}
            className="lg:col-span-5 flex flex-col items-center lg:items-start"
          >
            <div className="relative w-full max-w-[440px] mx-auto lg:mx-0">
              {/* Framed Portrait with Subtle Editorial Border */}
              <div className="relative aspect-[746/1024] w-full rounded-2xl border border-white/[0.1] hover:border-white/[0.18] bg-[#0B0C11] shadow-[0_24px_60px_rgba(0,0,0,0.55)] overflow-hidden transition-colors duration-300 group">
                <Image
                  src={portraitSrc}
                  alt={data.imageAlt || "Dilshan Udawatta — Founder and Creative Lead of Color Vision."}
                  fill
                  priority
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 440px"
                  className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.02]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#08090D]/70 to-transparent"
                />
              </div>

              {/* Portrait Attribution Below Frame with Thin Orange Slash Accent */}
              <div className="mt-6 pl-1 flex items-center gap-4">
                <span
                  aria-hidden="true"
                  className="w-[2px] h-11 sm:h-12 bg-[#FF5108] rotate-[16deg] shrink-0"
                />
                <div>
                  <p className="font-editorial italic text-[30px] sm:text-[36px] md:text-[38px] leading-[1.05] text-[#F4F2ED] tracking-[-0.01em]">
                    {decodeHtmlEntities(data.name || "Dilshan Udawatta")}
                  </p>
                  <p className="mt-1.5 text-[10px] sm:text-[11px] uppercase tracking-[0.24em] text-[#8E9098] font-[600]">
                    {displayRole}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* =================================================================
              RIGHT COLUMN: Founder Story, 3-Column Highlights & Social Pills
              ================================================================= */}
          <div className="lg:col-span-7 flex flex-col">
            {/* Eyebrow & Main Heading */}
            <div ref={headingRef} className="mb-7 sm:mb-8">
              <div className="flex items-center gap-2.5 mb-5">
                <span
                  className="w-1.5 h-1.5 rounded-full bg-[#FF5108] inline-block shadow-[0_0_8px_rgba(255,81,8,0.7)]"
                  aria-hidden="true"
                />
                <p className="uppercase tracking-[0.22em] text-[11px] sm:text-[12px] font-[600] text-[#B2B4BC]">
                  {displayEyebrow}
                </p>
              </div>

              <h2 className="text-[36px] sm:text-[46px] md:text-[54px] lg:text-[58px] xl:text-[62px] font-[800] tracking-[-0.035em] leading-[1.02] text-[#F4F2ED]">
                {data.headingBefore || "Designing meaningful experiences, with a"}{" "}
                <span className="text-[#FF5108] block">
                  {data.headingHighlight || "bigger purpose."}
                </span>
              </h2>
            </div>

            {/* Concise 2-Paragraph Biography */}
            <div className="space-y-4 sm:space-y-5 text-[15.5px] sm:text-[17px] leading-[1.7] font-[400] text-[#B2B4BC] max-w-[590px] mb-10">
              {bioParagraphs.map((para, idx) => (
                <p key={idx}>{decodeHtmlEntities(para)}</p>
              ))}
            </div>

            {/* Three Compact Expertise Highlights (3-Column Row) */}
            <div
              ref={highlightsRef}
              className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8 mb-8"
            >
              {EXPERTISE_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.key}
                    className="founder-expertise-item flex items-center gap-3.5"
                  >
                    <Icon
                      className="w-5 h-5 text-[#FF5108] shrink-0"
                      strokeWidth={1.65}
                      aria-hidden="true"
                    />
                    <div className="text-[13.5px] sm:text-[14px] leading-[1.35] font-[500] text-[#D1D2D6]">
                      <span className="block">{item.line1}</span>
                      <span className="block">{item.line2}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Hairline Divider & Bottom-Right Social Pill Buttons */}
            <div className="pt-7 border-t border-white/[0.1] flex flex-wrap items-center justify-start sm:justify-end gap-3">
              {socialLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-white/[0.16] bg-white/[0.02] text-[13px] font-[500] text-[#E4E2DD] hover:border-[#FF5108] hover:bg-[#FF5108]/10 hover:text-[#FF5108] transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5108]"
                >
                  <span>{link.label}</span>
                  <ArrowUpRight
                    className="w-3.5 h-3.5 text-[#8E9098] group-hover:text-[#FF5108] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
