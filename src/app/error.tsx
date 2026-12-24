"use client";

import { useEffect } from "react";
import Link from "next/link";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[App Error Boundary]", error);
  }, [error]);

  return (
    <div className="min-h-screen flex flex-col bg-[#08090D] text-[#F4F2ED]">
      <Navigation />
      <main id="main-content" className="flex-1 flex flex-col items-center justify-center px-6 py-32 text-center relative overflow-hidden">
        <div className="max-w-[640px] mx-auto space-y-6 relative z-10">
          <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full border border-white/[0.08] bg-white/[0.03]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF5108]" aria-hidden="true" />
            <span className="uppercase tracking-[0.2em] text-[11px] font-[600] text-[#8E9098]">
              UNEXPECTED ERROR
            </span>
          </div>

          <h1 className="text-[36px] sm:text-[48px] md:text-[56px] font-[800] tracking-[-0.03em] leading-[1.05] text-[#F4F2ED]">
            Something went{" "}
            <span className="font-serif italic font-[400] text-[#FF5108]">
              off script.
            </span>
          </h1>

          <p className="text-[#8E9098] text-[16px] sm:text-[17px] leading-[1.7] max-w-[480px] mx-auto">
            An unexpected interruption occurred while rendering this view. You can try reloading the section or return to the homepage.
          </p>

          <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => reset()}
              className="inline-flex items-center justify-center px-7 py-3.5 rounded-full bg-[#FF5108] text-[#08090D] font-[700] text-[13px] tracking-[0.06em] uppercase hover:bg-[#ff6726] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5108] focus-visible:ring-offset-2 focus-visible:ring-offset-[#08090D]"
            >
              Try Again
            </button>
            <Link
              href="/"
              className="inline-flex items-center justify-center px-7 py-3.5 rounded-full border border-[#2A2C31] bg-white/[0.02] text-[#F4F2ED] font-[600] text-[13px] tracking-[0.06em] uppercase hover:border-[#FF5108]/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5108] focus-visible:ring-offset-2 focus-visible:ring-offset-[#08090D]"
            >
              Back to Home →
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
