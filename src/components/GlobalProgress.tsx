"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export default function GlobalProgress() {
  const progressRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (isReduced) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      if (!progressRef.current) return;
      gsap.to(progressRef.current, {
        scaleY: 1,
        ease: "none",
        scrollTrigger: {
          trigger: document.body,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.1,
        },
      });
    });

    return () => ctx.revert();
  }, [pathname]);

  return (
    <div
      aria-hidden="true"
      className="fixed right-0 top-0 w-1 h-screen bg-white/5 z-50 pointer-events-none"
    >
      <div
        ref={progressRef}
        className="w-full h-full bg-accent origin-top scale-y-0"
      />
    </div>
  );
}
