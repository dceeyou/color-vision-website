import React from "react";
import { CapabilityItem } from "@/lib/services/types";

interface CapabilityGridProps {
  eyebrow?: string;
  heading?: string;
  intro?: string;
  capabilities: CapabilityItem[];
}

export default function CapabilityGrid({
  eyebrow = "OUR CAPABILITIES",
  heading = "What We Do",
  capabilities,
}: CapabilityGridProps) {
  const items = capabilities.slice(0, 6);

  return (
    <section
      id="capabilities"
      className="relative w-full py-20 sm:py-24 md:py-32 bg-[#08090D] border-b border-white/[0.08]"
    >
      <div className="relative w-full max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8">
        {/* Compact Section Header */}
        <div className="mb-12 sm:mb-16">
          <div className="flex items-center gap-2.5 mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF5108] shadow-[0_0_8px_rgba(255,81,8,0.6)]" />
            <p className="font-mono text-[11px] sm:text-[12px] uppercase tracking-[0.2em] text-[#8E9098]">
              {eyebrow}
            </p>
          </div>
          <h2 className="text-[34px] sm:text-[44px] md:text-[54px] font-[800] tracking-[-0.03em] leading-tight text-[#F4F2ED]">
            {heading}
          </h2>
        </div>

        {/* Restrained Two-Column Editorial List */}
        <div className="grid grid-cols-1 md:grid-cols-2 border-t border-white/[0.08]">
          {items.map((cap, idx) => {
            const num = cap.number || String(idx + 1).padStart(2, "0");
            const isLeftCol = idx % 2 === 0;

            return (
              <div
                key={cap.id || idx}
                className={`py-7 sm:py-9 border-b border-white/[0.08] flex items-start gap-5 sm:gap-6 ${
                  isLeftCol ? "md:pr-10 lg:pr-14 md:border-r md:border-r-white/[0.08]" : "md:pl-10 lg:pl-14"
                }`}
              >
                <span className="font-mono text-[13px] font-[700] tracking-[0.16em] text-[#FF5108] pt-1 shrink-0">
                  {num}
                </span>

                <div>
                  <h3 className="text-[20px] sm:text-[22px] font-[700] tracking-[-0.02em] text-[#F4F2ED] mb-1.5">
                    {cap.title}
                  </h3>
                  <p className="text-[14px] sm:text-[15px] text-[#8E9098] leading-[1.6] font-[400]">
                    {cap.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
