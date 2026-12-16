"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SiteSettings } from "@/lib/wordpress/types";

interface FooterProps {
  settings?: SiteSettings;
}

const VERIFIED_SOCIAL_URLS = {
  instagram: "https://instagram.com/colorvision",
  linkedin: "https://linkedin.com/company/colorvision",
  behance: "https://behance.net/colorvision",
  dribbble: "https://dribbble.com/colorvision",
};

function resolveSocialUrl(candidate: string | undefined, fallback: string): string {
  if (!candidate || candidate.trim() === "" || candidate.trim() === "#") {
    return fallback;
  }
  return candidate;
}

export default function Footer({ settings }: FooterProps) {
  const footerRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Work", href: "/#work" },
    { name: "Services", href: "/services" },
    { name: "About", href: "/about" },
    { name: "Contact", href: "/contact" },
  ];

  const socialLinks = [
    {
      name: "Instagram",
      url: resolveSocialUrl(settings?.socialLinks?.instagram, VERIFIED_SOCIAL_URLS.instagram),
    },
    {
      name: "LinkedIn",
      url: resolveSocialUrl(settings?.socialLinks?.linkedin, VERIFIED_SOCIAL_URLS.linkedin),
    },
    {
      name: "Behance",
      url: resolveSocialUrl(settings?.socialLinks?.behance, VERIFIED_SOCIAL_URLS.behance),
    },
    {
      name: "Dribbble",
      url: resolveSocialUrl(settings?.socialLinks?.dribbble, VERIFIED_SOCIAL_URLS.dribbble),
    },
  ];

  const email = settings?.email || "info@colorvision.lk";
  const phone = settings?.phone || "+94 76 142 8445";
  const cleanPhoneHref = `tel:${phone.replace(/[^0-9+]/g, "")}`;
  const whatsappUrl =
    settings?.whatsappUrl && settings.whatsappUrl !== "#"
      ? settings.whatsappUrl
      : `https://wa.me/${phone.replace(/[^0-9]/g, "")}`;

  const currentYear = new Date().getFullYear();
  const copyrightText =
    settings?.copyrightText && /\d{4}/.test(settings.copyrightText)
      ? settings.copyrightText
      : `© ${currentYear} Color Vision. All rights reserved.`;

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (isReduced || !contentRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        contentRef.current,
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.75,
          ease: "power3.out",
          scrollTrigger: {
            trigger: footerRef.current,
            start: "top 88%",
          },
        }
      );

      if (headingRef.current) {
        gsap.fromTo(
          headingRef.current,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.75,
            delay: 0.08,
            ease: "power3.out",
            scrollTrigger: {
              trigger: footerRef.current,
              start: "top 88%",
            },
          }
        );
      }
    }, footerRef);

    return () => ctx.revert();
  }, []);

  const handleScrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (!href.startsWith("/#")) {
      return;
    }
    const targetId = href.replace(/^\/?#/, "");
    if (
      typeof window !== "undefined" &&
      (window.location.pathname === "/" || window.location.pathname === "")
    ) {
      const target = document.getElementById(targetId);
      if (target) {
        e.preventDefault();
        const headerOffset = 80;
        const elementPosition = target.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
        const isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({
          top: offsetPosition,
          behavior: isReduced ? "auto" : "smooth",
        });
      }
    }
  };

  const handleScrollToTop = () => {
    const isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({
      top: 0,
      behavior: isReduced ? "auto" : "smooth",
    });
  };

  return (
    <footer
      ref={footerRef}
      className="relative w-full bg-[#08090D] pt-16 md:pt-20 lg:pt-24 pb-24 sm:pb-12 md:pb-14 border-t border-[#2A2C31]/70 overflow-hidden"
    >
      {/* Subtle low-opacity ambient radial glow behind top contact area */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-12 -translate-x-1/2 w-[85%] max-w-[1040px] h-[340px] bg-[radial-gradient(ellipse_at_center,rgba(255,81,8,0.06)_0%,transparent_72%)] blur-3xl"
      />

      <div ref={contentRef} className="relative w-full z-10">
        <div className="w-full max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8">
        {/* A. MAIN CONTACT CTA */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-10 lg:gap-16 pb-14 md:pb-20">
          {/* Left Column */}
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full border border-[#2A2C31] bg-white/[0.02] mb-6 sm:mb-7">
              <span
                className="w-2 h-2 rounded-full bg-[#22C55E] shadow-[0_0_8px_rgba(34,197,94,0.65)]"
                aria-hidden="true"
              />
              <span className="text-[12px] font-[500] text-[#D1D2D6] tracking-[0.02em]">
                Available for new projects
              </span>
            </div>

            <h2 ref={headingRef} className="leading-[1.02] tracking-[-0.035em] select-none">
              <span className="block font-[800] text-[#F4F2ED] text-[40px] sm:text-[54px] md:text-[64px] lg:text-[72px]">
                Have an idea?
              </span>
              <span className="block font-editorial italic font-[400] text-[#FF5108] text-[44px] sm:text-[58px] md:text-[68px] lg:text-[78px] tracking-[-0.015em] leading-[1.06] mt-1">
                Let&apos;s make it matter.
              </span>
            </h2>
          </div>

          {/* Right Column */}
          <div className="flex flex-col items-start lg:items-end gap-3 pb-1">
            <a
              href={`mailto:${email}`}
              className="text-[22px] sm:text-[26px] md:text-[28px] font-[700] tracking-[-0.02em] text-[#F4F2ED] hover:text-[#FF5108] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#FF5108] rounded py-0.5"
            >
              {email}
            </a>

            <a
              href={cleanPhoneHref}
              className="text-[16px] sm:text-[18px] font-[500] text-[#8E9098] hover:text-[#F4F2ED] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#FF5108] rounded py-0.5"
            >
              {phone}
            </a>

            <Link
              href="/contact"
              className="group mt-4 inline-flex items-center gap-3.5 pl-6 pr-2.5 py-2.5 rounded-full bg-[#FF5108] text-[#08090D] font-[700] text-[14px] tracking-[0.04em] hover:bg-[#ff6726] hover:shadow-[0_0_24px_rgba(255,81,8,0.35)] transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <span>Start a project</span>
              <span
                aria-hidden="true"
                className="w-8 h-8 rounded-full bg-[#08090D] text-[#FF5108] flex items-center justify-center transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 16 16"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <path
                    d="M4.5 11.5L11.5 4.5M11.5 4.5H5.5M11.5 4.5V10.5"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </Link>
          </div>
        </div>

        {/* C. INFORMATION NAVIGATION */}
        <div className="pt-12 md:pt-14 pb-12 md:pb-16 border-t border-[#2A2C31] grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-0 md:divide-x md:divide-[#2A2C31]">
          {/* Column 1 — NAVIGATION */}
          <nav aria-label="Footer navigation" className="space-y-4 sm:space-y-5 md:pr-8 lg:pr-12">
            <h3 className="text-[11px] sm:text-[12px] uppercase tracking-[0.2em] text-[#8E9098] font-[600]">
              NAVIGATION
            </h3>
            <ul className="space-y-2.5 sm:space-y-3">
              {navLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    onClick={(e) => handleScrollToSection(e, link.href)}
                    className="inline-block text-[#8E9098] hover:text-[#FF5108] transition-colors duration-200 text-[15px] font-[500] py-1 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#FF5108] rounded"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Column 2 — SOCIALS */}
          <div className="space-y-4 sm:space-y-5 md:px-8 lg:px-12">
            <h3 className="text-[11px] sm:text-[12px] uppercase tracking-[0.2em] text-[#8E9098] font-[600]">
              SOCIALS
            </h3>
            <ul className="space-y-2.5 sm:space-y-3">
              {socialLinks.map((social) => (
                <li key={social.name}>
                  <a
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-2 text-[#8E9098] hover:text-[#F4F2ED] transition-colors duration-200 text-[15px] font-[500] py-1 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#FF5108] rounded"
                  >
                    <span>{social.name}</span>
                    <span
                      aria-hidden="true"
                      className="text-[12px] text-[#FF5108] opacity-80 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    >
                      ↗
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3 — GET IN TOUCH */}
          <div className="space-y-4 sm:space-y-5 md:pl-8 lg:pl-12">
            <h3 className="text-[11px] sm:text-[12px] uppercase tracking-[0.2em] text-[#8E9098] font-[600]">
              GET IN TOUCH
            </h3>
            <ul className="space-y-2.5 sm:space-y-3">
              <li>
                <a
                  href={`mailto:${email}`}
                  className="inline-block text-[#8E9098] hover:text-[#FF5108] transition-colors duration-200 text-[15px] font-[500] py-1 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#FF5108] rounded"
                >
                  Email
                </a>
              </li>
              <li>
                <a
                  href={cleanPhoneHref}
                  className="inline-block text-[#8E9098] hover:text-[#FF5108] transition-colors duration-200 text-[15px] font-[500] py-1 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#FF5108] rounded"
                >
                  Phone
                </a>
              </li>
              <li>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-2 text-[#8E9098] hover:text-[#F4F2ED] transition-colors duration-200 text-[15px] font-[500] py-1 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#FF5108] rounded"
                >
                  <span>WhatsApp</span>
                  <span
                    aria-hidden="true"
                    className="text-[12px] text-[#FF5108] opacity-80 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  >
                    ↗
                  </span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* D. OVERSIZED COLOR VISION WORDMARK */}
        <div className="relative w-full py-8 sm:py-10 md:py-12 flex justify-center overflow-hidden">
          <div
            tabIndex={0}
            role="img"
            aria-label="Color Vision"
            className="footer-wordmark group/wordmark relative w-full flex items-start justify-center cursor-default select-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#FF5108]/70 rounded-lg py-1"
          >
            {/* Ambient orange glow behind wordmark (subtle increase on hover) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[92%] h-[82%] bg-[radial-gradient(ellipse_at_center,rgba(255,81,8,0.14)_0%,transparent_70%)] blur-3xl opacity-35 transition-opacity duration-[600ms] ease-out group-hover/wordmark:opacity-100 group-focus-visible/wordmark:opacity-100 motion-reduce:transition-none"
            />

            {/* Stacked Wordmark Layers (identical metrics, zero font-weight/size/position change) */}
            <span className="relative z-10 inline-grid place-items-center">
              {/* Layer 1: Default solid dark grey (#696B72 — >= 3.8:1 large-text WCAG AA on #08090D) */}
              <span
                className="col-start-1 row-start-1 uppercase whitespace-nowrap tracking-[-0.035em] leading-[0.88] text-[clamp(2.4rem,13.1vw,11.35rem)] md:text-[clamp(5rem,13.8vw,11.35rem)] text-[#696B72]"
                style={{
                  fontWeight: 900,
                  fontVariationSettings: '"wght" 900',
                }}
              >
                COLOR VISION
              </span>

              {/* Layer 2: Premium orange gradient transition (#FF5108 dominant + brighter highlight) */}
              <span
                aria-hidden="true"
                className="footer-wordmark-illuminate col-start-1 row-start-1 pointer-events-none uppercase whitespace-nowrap tracking-[-0.035em] leading-[0.88] text-[clamp(2.4rem,13.1vw,11.35rem)] md:text-[clamp(5rem,13.8vw,11.35rem)]"
                style={{
                  fontWeight: 900,
                  fontVariationSettings: '"wght" 900',
                }}
              >
                COLOR VISION
              </span>

              {/* Layer 3: Gentle left-to-right bright orange light sweep across letters on hover/focus */}
              <span
                aria-hidden="true"
                className="footer-wordmark-sweep col-start-1 row-start-1 pointer-events-none uppercase whitespace-nowrap tracking-[-0.035em] leading-[0.88] text-[clamp(2.4rem,13.1vw,11.35rem)] md:text-[clamp(5rem,13.8vw,11.35rem)]"
                style={{
                  fontWeight: 900,
                  fontVariationSettings: '"wght" 900',
                }}
              >
                COLOR VISION
              </span>
            </span>

            {/* Superscript Registered Mark ® */}
            <sup
              aria-hidden="true"
              className="relative z-10 text-[clamp(0.8rem,2.1vw,1.85rem)] leading-none font-[700] ml-1.5 sm:ml-2 mt-1 sm:mt-2 text-[#7D8088] transition-colors duration-[600ms] ease-out group-hover/wordmark:text-[#FF5108] group-focus-visible/wordmark:text-[#FF5108] motion-reduce:transition-none"
            >
              ®
            </sup>
          </div>
        </div>

        {/* E. BOTTOM LEGAL SECTION */}
        <div className="pt-7 md:pt-8 border-t border-[#2A2C31] flex flex-col sm:flex-row justify-between items-center gap-4 sm:gap-6 text-[12px] md:text-[13px] font-[500] text-[#8E9098]">
          <p className="text-center sm:text-left">{copyrightText}</p>

          <div className="flex flex-wrap items-center justify-center gap-5 sm:gap-7 sm:pr-16 md:pr-20">
            <Link
              href="/privacy-policy"
              className="hover:text-[#FF5108] transition-colors duration-200 py-1 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#FF5108] rounded"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms-and-conditions"
              className="hover:text-[#FF5108] transition-colors duration-200 py-1 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#FF5108] rounded"
            >
              Terms &amp; Conditions
            </Link>
            <button
              type="button"
              onClick={handleScrollToTop}
              aria-label="Scroll back to top of page"
              className="group w-10 h-10 rounded-full border border-[#FF5108]/65 bg-[#08090D] text-[#FF5108] hover:border-[#FF5108] hover:bg-[#FF5108] hover:text-[#08090D] hover:shadow-[0_0_18px_rgba(255,81,8,0.3)] flex items-center justify-center transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5108] focus-visible:ring-offset-2 focus-visible:ring-offset-[#08090D] motion-reduce:transition-none"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
                className="transition-transform duration-300 group-hover:-translate-y-0.5 motion-reduce:transition-none"
              >
                <path
                  d="M12 19V5M12 5L6 11M12 5L18 11"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
        </div>
        </div>
      </div>
    </footer>
  );
}
