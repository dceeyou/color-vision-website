"use client";

import { useRef, useState, useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ProcessStep, HighlightStyleOption } from "@/lib/wordpress/types";
import HighlightedHeading from "@/components/HighlightedHeading";

interface ProcessProps {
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
  steps?: ProcessStep[];
}

export default function Process({
  eyebrow: propEyebrow,
  heading: propHeading,
  headingTextBefore,
  highlightedText,
  headingTextAfter,
  highlightStyle,
  highlightColor,
  enableUnderline,
  underlineColor,
  description: propDescription,
  steps: propSteps,
}: ProcessProps) {
  const containerRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);

  // Active step index (0 to 4). Exactly ONE step is always active.
  const [activeStep, setActiveStep] = useState<number>(0);

  // 5 Canonical Process Steps
  const defaultSteps: ProcessStep[] = [
    {
      id: "1",
      stepNumber: "01",
      stepLabel: "DISCOVER",
      title: "Understand the challenge",
      description:
        "We combine client immersion with AI-assisted research to understand your business, audience, goals and challenges faster and more thoroughly.",
    },
    {
      id: "2",
      stepNumber: "02",
      stepLabel: "DEFINE",
      title: "Find the right direction",
      description:
        "We synthesize insights, streamline problem framing and establish a focused strategic direction guided by human judgement and business priorities.",
    },
    {
      id: "3",
      stepNumber: "03",
      stepLabel: "DESIGN",
      title: "Explore the possibilities",
      description:
        "We use intelligent workflows to accelerate visual exploration and concept generation, translating ideas into purposeful designs and intuitive experiences.",
    },
    {
      id: "4",
      stepNumber: "04",
      stepLabel: "REFINE",
      title: "Make the details count",
      description:
        "We rigorously review, test and iterate on the design, using efficient feedback workflows to ensure every detail meets our uncompromising quality standards.",
    },
    {
      id: "5",
      stepNumber: "05",
      stepLabel: "DELIVER",
      title: "Ready for the real world",
      description:
        "We prepare production-ready assets, clear documentation and comprehensive design foundations for seamless real-world implementation.",
    },
  ];

  const steps = propSteps && propSteps.length > 0 ? propSteps : defaultSteps;

  const eyebrowText = propEyebrow || "OUR APPROACH / HOW WE WORK";
  const descText =
    propDescription ||
    "From understanding the challenge to delivering the final experience, we combine strategic human thinking with intelligent tools to accelerate exploration, streamline iterations and ensure meaningful outcomes.";

  // GSAP scroll reveal for the section header
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (isReduced) {
      if (headerRef.current) gsap.set(headerRef.current, { opacity: 1, y: 0 });
      return;
    }

    const ctx = gsap.context(() => {
      if (headerRef.current) {
        gsap.fromTo(
          headerRef.current,
          { opacity: 0, y: 25 },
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
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="process"
      ref={containerRef}
      aria-label="Color Vision Process"
      className="relative w-full bg-[#08090D] py-20 md:py-28 lg:py-32 border-b border-white/[0.06] overflow-hidden select-none scroll-mt-24 sm:scroll-mt-28"
    >
      {/* Subtle ambient lighting */}
      <div
        className="absolute left-1/4 top-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-[radial-gradient(circle,rgba(255,81,8,0.05)_0%,transparent_70%)] pointer-events-none blur-3xl"
        aria-hidden="true"
      />

      <div className="w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* =========================================================================
            1. SECTION INTRODUCTION
            ========================================================================= */}
        <div
          ref={headerRef}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 md:gap-12 mb-12 sm:mb-16"
        >
          <div className="max-w-[640px]">
            {/* Eyebrow */}
            <div className="flex items-center gap-2.5 mb-4 sm:mb-5">
              <span
                className="w-1.5 h-1.5 rounded-full bg-[#FF5108] inline-block shadow-[0_0_8px_rgba(255,81,8,0.8)]"
                aria-hidden="true"
              />
              <p className="uppercase tracking-[0.24em] text-[11px] sm:text-[12px] md:text-[13px] font-[600] text-[#8E9098]">
                {eyebrowText}
              </p>
            </div>

            {/* Main Editorial Heading */}
            <HighlightedHeading
              as="h2"
              textBefore={headingTextBefore}
              highlightedText={highlightedText}
              textAfter={headingTextAfter}
              heading={propHeading || "A thoughtful process.\nMeaningful outcomes."}
              styleOption={highlightStyle || "text-color-underline"}
              highlightColor={highlightColor || "#FF5108"}
              enableUnderline={enableUnderline !== false}
              underlineColor={underlineColor || "#FF5108"}
              className="text-[34px] sm:text-[44px] md:text-[50px] lg:text-[56px] font-[800] leading-[1.06] tracking-[-0.035em] text-[#F4F2ED]"
            />
          </div>

          {/* Supporting Description */}
          <div className="max-w-[460px] pb-1">
            <p className="text-[#8E9098] text-[15px] sm:text-[16px] md:text-[17px] leading-[1.7] font-[400]">
              {descText}
            </p>
          </div>
        </div>

        {/* =========================================================================
            2. DESKTOP INTERACTIVE HORIZONTAL STEP SELECTOR (>= 1024px)
            Hover or focus expands the active panel smoothly while collapsing others,
            revealing text bottom-to-top from clipped overflow containers.
            ========================================================================= */}
        <div
          className="hidden lg:flex flex-row items-stretch w-full border-y border-white/[0.12] h-[255px] xl:h-[275px] overflow-hidden"
          role="region"
          aria-label="Desktop interactive process stages selector"
        >
          {steps.map((step, i) => {
            const isActive = i === activeStep;

            return (
              <button
                key={step.id || `process-step-${i}`}
                type="button"
                onMouseEnter={() => setActiveStep(i)}
                onFocus={() => setActiveStep(i)}
                onClick={() => setActiveStep(i)}
                style={{
                  flexGrow: isActive ? 4.6 : 1,
                  flexShrink: 1,
                  flexBasis: "0%",
                }}
                className={`flex flex-row items-center min-w-[122px] xl:min-w-[136px] h-full overflow-hidden border-r last:border-r-0 border-white/[0.12] cursor-pointer group text-left bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#FF5108] motion-safe:transition-[flex-grow,background-color] motion-safe:duration-[720ms] motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                  isActive
                    ? "bg-white/[0.02]"
                    : "hover:bg-white/[0.01]"
                }`}
                aria-pressed={isActive}
              >
                {/* Step Number & Label Block */}
                <div className="flex flex-col items-start justify-center p-5 xl:p-6 shrink-0">
                  {/* Indicator Line & Step Label */}
                  <div className="flex items-center gap-2 mb-3 max-w-full overflow-hidden">
                    <span
                      className={`h-[1.5px] shrink-0 motion-safe:transition-all motion-safe:duration-500 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                        isActive
                          ? "w-6 bg-[#FF5108] shadow-[0_0_8px_rgba(255,81,8,0.7)]"
                          : "w-2.5 bg-white/20 group-hover:bg-white/40"
                      }`}
                      aria-hidden="true"
                    />
                    <span
                      className={`text-[11px] xl:text-[12px] font-[600] uppercase tracking-[0.18em] truncate motion-safe:transition-all motion-safe:duration-500 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none motion-reduce:transform-none ${
                        isActive
                          ? "text-[#FF5108] translate-y-0"
                          : "text-[#8E9098] translate-y-0.5 group-hover:text-[#A6A8AE]"
                      }`}
                    >
                      {step.stepLabel}
                    </span>
                  </div>

                  {/* Oversized Step Number */}
                  <span
                    className={`font-sans text-[72px] xl:text-[96px] font-[700] leading-none tracking-[-0.04em] select-none motion-safe:transition-all motion-safe:duration-500 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none motion-reduce:transform-none ${
                      isActive
                        ? "text-[#F4F2ED] translate-y-0"
                        : "text-[#70737E] translate-y-1 group-hover:text-[#8E9098]"
                    }`}
                  >
                    {step.stepNumber}
                  </span>
                </div>

                {/* Expanded Description Panel (fixed inner width prevents text reflow mid-transition) */}
                <div
                  className="flex-1 min-w-0 h-full flex items-center overflow-hidden"
                  aria-hidden={!isActive}
                >
                  <div className="w-[340px] xl:w-[450px] shrink-0 pl-2 pr-6 xl:pr-8">
                    {/* Stage Eyebrow Reveal */}
                    <div className="overflow-hidden mb-1">
                      <span
                        className={`font-mono text-[11px] font-[600] text-[#FF5108] uppercase tracking-widest block motion-safe:transition-[transform,opacity] motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none motion-reduce:transform-none ${
                          isActive
                            ? "translate-y-0 opacity-100 motion-safe:duration-[440ms] motion-safe:delay-[110ms]"
                            : "translate-y-6 opacity-0 motion-safe:duration-[260ms] motion-safe:delay-0"
                        }`}
                      >
                        STAGE {step.stepNumber || String(i + 1).padStart(2, "0")}
                      </span>
                    </div>

                    {/* Stage Title Reveal */}
                    <div className="overflow-hidden mb-1.5">
                      <span
                        className={`block text-[22px] xl:text-[25px] font-[700] text-[#F4F2ED] tracking-[-0.025em] leading-[1.25] motion-safe:transition-[transform,opacity] motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none motion-reduce:transform-none ${
                          isActive
                            ? "translate-y-0 opacity-100 motion-safe:duration-[480ms] motion-safe:delay-[190ms]"
                            : "translate-y-6 opacity-0 motion-safe:duration-[260ms] motion-safe:delay-0"
                        }`}
                      >
                        {step.title}
                      </span>
                    </div>

                    {/* Stage Description Reveal */}
                    <div className="overflow-hidden">
                      <span
                        className={`block text-[14px] xl:text-[15px] text-[#92939B] leading-[1.65] font-[400] motion-safe:transition-[transform,opacity] motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none motion-reduce:transform-none ${
                          isActive
                            ? "translate-y-0 opacity-100 motion-safe:duration-[520ms] motion-safe:delay-[270ms]"
                            : "translate-y-6 opacity-0 motion-safe:duration-[260ms] motion-safe:delay-0"
                        }`}
                      >
                        {step.description}
                      </span>
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* =========================================================================
            3. MOBILE & TABLET ACCORDION LAYOUT (< 1024px)
            On mobile (<640px) and tablet (768px - 1023px), steps stack vertically
            to prevent horizontal text clipping. Each step smoothly expands on tap.
            ========================================================================= */}
        <div
          className="lg:hidden flex flex-col w-full border-y border-white/[0.12]"
          role="region"
          aria-label="Mobile and tablet process stages selector"
        >
          {steps.map((step, i) => {
            const isActive = i === activeStep;
            const mobilePanelId = `process-mobile-panel-${i}`;
            const mobileTriggerId = `process-mobile-trigger-${i}`;

            return (
              <div
                key={step.id || `process-step-mobile-${i}`}
                className={`border-b last:border-b-0 border-white/[0.12] motion-safe:transition-colors motion-safe:duration-300 motion-reduce:transition-none ${
                  isActive ? "bg-white/[0.03]" : "hover:bg-white/[0.01]"
                }`}
              >
                {/* Accordion Trigger Header */}
                <button
                  id={mobileTriggerId}
                  type="button"
                  onClick={() => setActiveStep(i)}
                  aria-expanded={isActive}
                  aria-controls={mobilePanelId}
                  className="w-full flex items-center justify-between p-4 sm:p-5 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#FF5108]"
                >
                  <div className="flex items-center gap-4 sm:gap-6 min-w-0">
                    {/* Step Number */}
                    <span
                      className={`font-sans text-[36px] sm:text-[48px] font-[700] leading-none tracking-[-0.03em] motion-safe:transition-colors motion-safe:duration-300 motion-reduce:transition-none ${
                        isActive ? "text-[#FF5108]" : "text-[#70737E]"
                      }`}
                    >
                      {step.stepNumber}
                    </span>

                    {/* Step Label & Title */}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span
                          className={`h-[1px] motion-safe:transition-all motion-safe:duration-300 motion-reduce:transition-none ${
                            isActive ? "w-4 bg-[#FF5108]" : "w-2 bg-white/20"
                          }`}
                          aria-hidden="true"
                        />
                        <span
                          className={`text-[10px] sm:text-[11px] font-[600] uppercase tracking-[0.18em] ${
                            isActive ? "text-[#FF5108]" : "text-[#8E9098]"
                          }`}
                        >
                          {step.stepLabel}
                        </span>
                      </div>
                      <span
                        className={`block text-[16px] sm:text-[18px] font-[600] truncate tracking-[-0.02em] ${
                          isActive ? "text-[#F4F2ED]" : "text-[#8E9098]"
                        }`}
                      >
                        {step.title}
                      </span>
                    </div>
                  </div>

                  {/* Expand / Active Indicator Chevron */}
                  <div
                    className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center border motion-safe:transition-all motion-safe:duration-300 motion-reduce:transition-none ${
                      isActive
                        ? "border-[#FF5108] bg-[#FF5108]/10 text-[#FF5108] rotate-90"
                        : "border-white/10 text-white/40 rotate-0"
                    }`}
                    aria-hidden="true"
                  >
                    <svg
                      className="w-3.5 h-3.5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  </div>
                </button>

                {/* Accordion Content Panel with Bottom-to-Top Clipped Reveal */}
                <div
                  id={mobilePanelId}
                  role="region"
                  aria-labelledby={mobileTriggerId}
                  className={`overflow-hidden motion-safe:transition-all motion-safe:duration-500 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none px-4 sm:px-5 ${
                    isActive ? "max-h-[300px] pb-5 pt-1 opacity-100" : "max-h-0 pb-0 pt-0 opacity-0"
                  }`}
                  aria-hidden={!isActive}
                >
                  <div className="pl-[52px] sm:pl-[72px] border-l border-[#FF5108]/30 overflow-hidden">
                    <p
                      className={`text-[14px] sm:text-[15px] text-[#92939B] leading-[1.7] font-[400] max-w-[620px] motion-safe:transition-[transform,opacity] motion-safe:duration-[450ms] motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none motion-reduce:transform-none ${
                        isActive ? "translate-y-0 opacity-100 motion-safe:delay-75" : "translate-y-4 opacity-0"
                      }`}
                    >
                      {step.description}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
