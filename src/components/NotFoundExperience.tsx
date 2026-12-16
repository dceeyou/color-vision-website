"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";

function lerp(start: number, end: number, factor: number): number {
  return start + (end - start) * factor;
}

export default function NotFoundExperience() {
  const sectionRef = useRef<HTMLElement>(null);
  const displayRef = useRef<HTMLDivElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);
  const wordSpotlightRef = useRef<HTMLSpanElement>(null);
  const eyebrowRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const copyRef = useRef<HTMLParagraphElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);

  const [isHovered404, setIsHovered404] = useState(false);

  // Subtle magnetic hover offset for CTAs
  const [primaryPull, setPrimaryPull] = useState({ x: 0, y: 0 });
  const [secondaryPull, setSecondaryPull] = useState({ x: 0, y: 0 });

  // Progressive entrance animation (GSAP runs client-side; SSR/no-JS stays visible at opacity 1)
  useEffect(() => {
    const isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (isReduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      if (displayRef.current) {
        gsap.from(displayRef.current, {
          y: 36,
          opacity: 0,
          filter: "blur(8px)",
          duration: 0.9,
          ease: "power3.out",
          clearProps: "transform,filter,opacity",
        });
      }

      const staggerTargets = [
        eyebrowRef.current,
        headingRef.current,
        copyRef.current,
        actionsRef.current,
      ].filter(Boolean);

      if (staggerTargets.length > 0) {
        gsap.from(staggerTargets, {
          y: 22,
          opacity: 0,
          duration: 0.72,
          stagger: 0.09,
          delay: 0.16,
          ease: "power3.out",
          clearProps: "transform,opacity",
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // Cursor spotlight & refined 3D tilt (fine pointer + non-mobile + reduced-motion safe)
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finePointerQuery = window.matchMedia("(hover: hover) and (pointer: fine)");

    if (reducedQuery.matches || !finePointerQuery.matches) return;

    let rafId = 0;
    let isActive = false;

    let sectionWidth = section.clientWidth || 1;
    let sectionHeight = section.clientHeight || 1;
    let wordOffsetX = 0;
    let wordOffsetY = 0;

    const measureOffsets = () => {
      sectionWidth = section.clientWidth || 1;
      sectionHeight = section.clientHeight || 1;
      if (wordSpotlightRef.current) {
        const wordRect = wordSpotlightRef.current.getBoundingClientRect();
        const sectionRect = section.getBoundingClientRect();
        wordOffsetX = wordRect.left - sectionRect.left;
        wordOffsetY = wordRect.top - sectionRect.top;
      }
    };
    measureOffsets();

    const state = {
      targetX: 0.5,
      targetY: 0.45,
      currentX: 0.5,
      currentY: 0.45,
      targetTiltX: 0,
      targetTiltY: 0,
      currentTiltX: 0,
      currentTiltY: 0,
      spotOpacity: 0,
      targetSpotOpacity: 0,
    };

    const updateFrame = () => {
      state.currentX = lerp(state.currentX, state.targetX, 0.11);
      state.currentY = lerp(state.currentY, state.targetY, 0.11);
      state.currentTiltX = lerp(state.currentTiltX, state.targetTiltX, 0.1);
      state.currentTiltY = lerp(state.currentTiltY, state.targetTiltY, 0.1);
      state.spotOpacity = lerp(state.spotOpacity, state.targetSpotOpacity, 0.12);

      const px = state.currentX * sectionWidth;
      const py = state.currentY * sectionHeight;

      if (spotlightRef.current) {
        spotlightRef.current.style.opacity = state.spotOpacity.toFixed(3);
        spotlightRef.current.style.background = `radial-gradient(520px circle at ${px.toFixed(1)}px ${py.toFixed(1)}px, rgba(255, 81, 8, 0.11), rgba(255, 81, 8, 0.03) 45%, transparent 72%)`;
      }

      if (displayRef.current) {
        const tiltScale = window.innerWidth < 1024 ? 0.55 : 1;
        const rx = state.currentTiltX * tiltScale;
        const ry = state.currentTiltY * tiltScale;
        displayRef.current.style.transform = `perspective(1000px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateZ(0)`;
      }

      if (wordSpotlightRef.current) {
        const localX = px - wordOffsetX;
        const localY = py - wordOffsetY;
        wordSpotlightRef.current.style.setProperty("--spot-x", `${localX.toFixed(1)}px`);
        wordSpotlightRef.current.style.setProperty("--spot-y", `${localY.toFixed(1)}px`);
        wordSpotlightRef.current.style.setProperty("--spot-alpha", state.spotOpacity.toFixed(3));
      }

      const settled =
        !isActive &&
        Math.abs(state.currentTiltX) < 0.02 &&
        Math.abs(state.currentTiltY) < 0.02 &&
        state.spotOpacity < 0.01;

      if (!settled) {
        rafId = window.requestAnimationFrame(updateFrame);
      } else {
        rafId = 0;
        if (displayRef.current) {
          displayRef.current.style.transform = "perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0)";
        }
      }
    };

    const startLoop = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateFrame);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || window.innerWidth < 768) return;
      const rect = section.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const nx = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      const ny = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));

      isActive = true;
      state.targetX = nx;
      state.targetY = ny;
      state.targetSpotOpacity = 1;

      // Subtle, restrained 3D tilt (max ±5.5deg desktop, scaled ±3deg tablet)
      state.targetTiltY = (nx - 0.5) * 11;
      state.targetTiltX = -(ny - 0.5) * 9;

      startLoop();
    };

    const handlePointerLeave = () => {
      isActive = false;
      state.targetTiltX = 0;
      state.targetTiltY = 0;
      state.targetSpotOpacity = 0;
      startLoop();
    };

    window.addEventListener("resize", measureOffsets, { passive: true });
    section.addEventListener("pointermove", handlePointerMove, { passive: true });
    section.addEventListener("pointerleave", handlePointerLeave);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", measureOffsets);
      section.removeEventListener("pointermove", handlePointerMove);
      section.removeEventListener("pointerleave", handlePointerLeave);
    };
  }, []);

  const handleMagneticMove = (
    e: React.MouseEvent<HTMLAnchorElement>,
    setter: React.Dispatch<React.SetStateAction<{ x: number; y: number }>>
  ) => {
    if (
      typeof window === "undefined" ||
      window.innerWidth < 768 ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !window.matchMedia("(hover: hover) and (pointer: fine)").matches
    ) {
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 10;
    const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 8;
    setter({ x: dx, y: dy });
  };

  return (
    <main className="relative bg-[#08090D] text-[#F4F2ED]">
      <section
        ref={sectionRef}
        aria-labelledby="error-404-heading"
        className="relative min-h-[100svh] w-full flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8 pt-28 pb-20 md:pt-32 md:pb-24 overflow-hidden"
      >
        {/* Subtle base radial atmosphere */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-[44%] -translate-x-1/2 -translate-y-1/2 w-[90%] max-w-[820px] h-[380px] bg-[radial-gradient(ellipse_at_center,rgba(255,81,8,0.06)_0%,transparent_72%)] blur-3xl"
        />

        {/* Cursor-following spotlight (desktop & tablet fine-pointer only) */}
        <div
          ref={spotlightRef}
          aria-hidden="true"
          className="hidden md:block pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300"
        />

        <div className="relative z-10 w-full max-w-[1120px] mx-auto flex flex-col items-center text-center">
          {/* Eyebrow Label */}
          <div
            ref={eyebrowRef}
            className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full border border-[#2A2C31] bg-white/[0.02] mb-6 sm:mb-8"
          >
            <span
              aria-hidden="true"
              className="w-1.5 h-1.5 rounded-full bg-[#FF5108] shadow-[0_0_8px_rgba(255,81,8,0.65)]"
            />
            <span className="text-[11px] sm:text-[12px] font-[600] uppercase tracking-[0.22em] text-[#8E9098]">
              PAGE NOT FOUND · ERROR 404
            </span>
          </div>

          {/* Central Interactive 404 Typography */}
          <div
            ref={displayRef}
            onMouseEnter={() => setIsHovered404(true)}
            onMouseLeave={() => setIsHovered404(false)}
            className="relative select-none mb-4 sm:mb-6 will-change-transform"
          >
            <div className="relative inline-grid place-items-center">
              {/* Layer 1: Muted dark grey default */}
              <span
                aria-hidden="true"
                className="col-start-1 row-start-1 px-4 leading-[0.82] tracking-[-0.055em] text-[clamp(6.5rem,29vw,19.5rem)] text-[#2E3036]"
                style={{
                  fontWeight: 900,
                  fontVariationSettings: '"wght" 900',
                }}
              >
                404
              </span>

              {/* Layer 2: Dynamic cursor-localized radial orange glow inside 404 digits */}
              <span
                ref={wordSpotlightRef}
                aria-hidden="true"
                className="hidden md:block col-start-1 row-start-1 px-4 pointer-events-none leading-[0.82] tracking-[-0.055em] text-[clamp(6.5rem,29vw,19.5rem)] bg-clip-text text-transparent"
                style={{
                  fontWeight: 900,
                  fontVariationSettings: '"wght" 900',
                  opacity: "var(--spot-alpha, 0)",
                  backgroundImage:
                    "radial-gradient(240px circle at var(--spot-x, 50%) var(--spot-y, 50%), #FF5108 0%, #FF8243 42%, rgba(255, 81, 8, 0.14) 78%, transparent 100%)",
                }}
              >
                404
              </span>

              {/* Layer 3: Full orange gradient illumination on direct hover */}
              <span
                aria-hidden="true"
                className={`col-start-1 row-start-1 px-4 pointer-events-none leading-[0.82] tracking-[-0.055em] text-[clamp(6.5rem,29vw,19.5rem)] bg-clip-text text-transparent transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                  isHovered404 ? "opacity-100" : "opacity-0"
                }`}
                style={{
                  fontWeight: 900,
                  fontVariationSettings: '"wght" 900',
                  backgroundImage:
                    "linear-gradient(125deg, #FF5108 0%, #FF7833 48%, #FFA068 78%, #FF5108 100%)",
                }}
              >
                404
              </span>
            </div>
          </div>

          {/* Editorial Main Heading */}
          <h1
            id="error-404-heading"
            ref={headingRef}
            className="max-w-3xl text-[34px] sm:text-[46px] md:text-[56px] lg:text-[64px] leading-[1.06] tracking-[-0.03em] font-[800] text-[#F4F2ED] mb-5 sm:mb-6"
          >
            Looks like this idea went{" "}
            <span className="font-editorial italic font-[400] text-[#FF5108] tracking-[-0.015em]">
              off the brief.
            </span>
          </h1>

          {/* Supporting Copy */}
          <p
            ref={copyRef}
            className="max-w-[540px] text-[15px] sm:text-[17px] leading-[1.65] text-[#8E9098] mb-9 sm:mb-11"
          >
            The page you&apos;re looking for may have moved, changed, or no longer exists.
            Let&apos;s get you back to something meaningful.
          </p>

          {/* Primary & Secondary CTAs */}
          <div
            ref={actionsRef}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full sm:w-auto"
          >
            <Link
              href="/"
              onMouseMove={(e) => handleMagneticMove(e, setPrimaryPull)}
              onMouseLeave={() => setPrimaryPull({ x: 0, y: 0 })}
              style={{
                transform: `translate3d(${primaryPull.x}px, ${primaryPull.y}px, 0)`,
              }}
              className="group w-full sm:w-auto inline-flex items-center justify-center gap-3 px-7 py-3.5 sm:py-4 rounded-full bg-[#FF5108] text-[#08090D] font-[700] text-[14px] tracking-[0.04em] hover:bg-[#ff6726] hover:shadow-[0_0_26px_rgba(255,81,8,0.35)] transition-[background-color,box-shadow,transform] duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#08090D] motion-reduce:transition-none"
            >
              <span>Back to Home</span>
              <span
                aria-hidden="true"
                className="transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none"
              >
                →
              </span>
            </Link>

            <Link
              href="/#work"
              onMouseMove={(e) => handleMagneticMove(e, setSecondaryPull)}
              onMouseLeave={() => setSecondaryPull({ x: 0, y: 0 })}
              style={{
                transform: `translate3d(${secondaryPull.x}px, ${secondaryPull.y}px, 0)`,
              }}
              className="group w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 sm:py-4 rounded-full border border-[#2A2C31] bg-white/[0.02] text-[#F4F2ED] font-[600] text-[14px] tracking-[0.03em] hover:border-[#FF5108]/75 hover:text-[#FF5108] hover:bg-[#FF5108]/[0.05] transition-[border-color,color,background-color,transform] duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5108] focus-visible:ring-offset-2 focus-visible:ring-offset-[#08090D] motion-reduce:transition-none"
            >
              <span>Explore Our Work</span>
              <span
                aria-hidden="true"
                className="text-[#FF5108] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
              >
                ↗
              </span>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
