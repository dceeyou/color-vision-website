"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";

function subscribePointer(callback: () => void) {
  const fineQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
  const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  fineQuery.addEventListener("change", callback);
  reducedQuery.addEventListener("change", callback);
  return () => {
    fineQuery.removeEventListener("change", callback);
    reducedQuery.removeEventListener("change", callback);
  };
}

function getCursorEnabledSnapshot() {
  return (
    window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export default function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const enabled = useSyncExternalStore(
    subscribePointer,
    getCursorEnabledSnapshot,
    () => false
  );

  useEffect(() => {
    if (!enabled || !dotRef.current || !ringRef.current) return;

    document.body.classList.add("custom-cursor-active");
    const dot = dotRef.current;
    const ring = ringRef.current;
    const textEl = textRef.current;

    const xDotSet = gsap.quickSetter(dot, "x", "px");
    const yDotSet = gsap.quickSetter(dot, "y", "px");
    const xRingTo = gsap.quickTo(ring, "x", { duration: 0.15, ease: "power2.out" });
    const yRingTo = gsap.quickTo(ring, "y", { duration: 0.15, ease: "power2.out" });

    const onMouseMove = (e: MouseEvent) => {
      const { clientX, clientY } = e;
      xDotSet(clientX);
      yDotSet(clientY);
      xRingTo(clientX);
      yRingTo(clientY);
    };

    const setDefaultState = () => {
      gsap.to(ring, {
        scale: 1,
        backgroundColor: "transparent",
        borderColor: "rgba(255,255,255,0.3)",
        duration: 0.25,
      });
      gsap.to(dot, { backgroundColor: "#fff", scale: 1, duration: 0.25 });
      if (textRef.current) {
        textRef.current.innerText = "";
        gsap.to(textRef.current, { opacity: 0, duration: 0.15 });
      }
    };

    // Delegate hover states cleanly so client-side navigation never loses listeners
    const onMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      if (target.closest(".cursor-view")) {
        gsap.to(ring, { scale: 2.5, backgroundColor: "#FF5108", borderColor: "#FF5108", duration: 0.25 });
        gsap.to(dot, { scale: 0, duration: 0.25 });
        if (textRef.current) {
          textRef.current.innerText = "VIEW";
          gsap.to(textRef.current, { opacity: 1, duration: 0.2 });
        }
        return;
      }

      if (target.closest("a, button, input, textarea, select, .cursor-hover")) {
        gsap.to(ring, {
          scale: 1.5,
          backgroundColor: "rgba(255, 81, 8, 0.1)",
          borderColor: "#FF5108",
          duration: 0.25,
        });
        gsap.to(dot, { backgroundColor: "#FF5108", scale: 0, duration: 0.25 });
      }
    };

    const onMouseOut = (e: MouseEvent) => {
      const related = e.relatedTarget as HTMLElement | null;
      if (!related || !related.closest("a, button, input, textarea, select, .cursor-hover, .cursor-view")) {
        setDefaultState();
      }
    };

    setDefaultState();
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    document.addEventListener("mouseover", onMouseOver, { passive: true });
    document.addEventListener("mouseout", onMouseOut, { passive: true });

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseover", onMouseOver);
      document.removeEventListener("mouseout", onMouseOut);
      gsap.killTweensOf([ring, dot, textEl]);
      document.body.classList.remove("custom-cursor-active");
    };
  }, [enabled, pathname]);

  if (!enabled) return null;

  return (
    <>
      <div
        ref={ringRef}
        className="fixed top-0 left-0 w-8 h-8 border border-white/30 rounded-full pointer-events-none z-[10000] -ml-4 -mt-4 flex items-center justify-center transition-colors"
      >
        <div ref={textRef} className="text-[#050608] text-[8px] font-bold tracking-widest opacity-0 select-none" />
      </div>
      <div
        ref={dotRef}
        className="fixed top-0 left-0 w-1.5 h-1.5 bg-white rounded-full pointer-events-none z-[10001] -ml-[3px] -mt-[3px]"
      />
    </>
  );
}
