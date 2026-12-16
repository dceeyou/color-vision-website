import React from "react";

interface StartupSupportProps {
  data: {
    eyebrow: string;
    heading: string;
    description: string;
    capabilities: string[];
  };
}

export default function StartupSupport({ data }: StartupSupportProps) {
  return (
    <section className="relative w-full py-16 sm:py-20 md:py-28 bg-[#08090D] border-b border-white/[0.08]">
      <div className="relative w-full max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row justify-between items-start gap-10 lg:gap-16">
          {/* Left Column: Intro */}
          <div className="lg:w-6/12">
            <div className="flex items-center gap-2.5 mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF5108] shadow-[0_0_8px_rgba(255,81,8,0.6)]" />
              <p className="font-mono text-[11px] sm:text-[12px] uppercase tracking-[0.2em] text-[#8E9098]">
                {data.eyebrow}
              </p>
            </div>
            <h2 className="text-[30px] sm:text-[38px] md:text-[46px] font-[800] tracking-[-0.03em] leading-[1.08] text-[#F4F2ED] mb-5">
              {data.heading}
            </h2>
            <p className="text-[16px] sm:text-[18px] text-[#A6A9B2] leading-[1.7] font-[400] max-w-xl">
              {data.description}
            </p>
          </div>

          {/* Right Column: Concise Support Scope List */}
          <div className="lg:w-6/12 w-full border-t border-white/[0.08]">
            {data.capabilities.map((item, idx) => (
              <div
                key={item}
                className="py-4 border-b border-white/[0.08] flex items-center gap-4"
              >
                <span className="font-mono text-[12px] text-[#FF5108] tracking-[0.14em] shrink-0">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span className="text-[15px] sm:text-[16px] font-[500] text-[#F4F2ED] tracking-[-0.01em]">
                  {item}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
