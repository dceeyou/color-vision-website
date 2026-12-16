import React from "react";

interface IndustryExperienceProps {
  data: {
    eyebrow: string;
    heading: string;
    description: string;
    industries: string[];
  };
}

export default function IndustryExperience({ data }: IndustryExperienceProps) {
  return (
    <section className="relative w-full py-16 sm:py-20 md:py-28 bg-[#0C0D12] border-b border-white/[0.08]">
      <div className="relative w-full max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-8 lg:gap-16 mb-10 sm:mb-14">
          <div className="lg:w-7/12">
            <div className="flex items-center gap-2.5 mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF5108] shadow-[0_0_8px_rgba(255,81,8,0.6)]" />
              <p className="font-mono text-[11px] sm:text-[12px] uppercase tracking-[0.2em] text-[#8E9098]">
                {data.eyebrow}
              </p>
            </div>
            <h2 className="text-[30px] sm:text-[38px] md:text-[46px] font-[800] tracking-[-0.03em] leading-[1.08] text-[#F4F2ED]">
              {data.heading}
            </h2>
          </div>

          <div className="lg:w-5/12">
            <p className="text-[15px] sm:text-[17px] text-[#8E9098] leading-[1.7] font-[400] max-w-[460px]">
              {data.description}
            </p>
          </div>
        </div>

        {/* Restrained Typographic Industry Labels */}
        <div className="pt-8 border-t border-white/[0.08] flex flex-wrap items-center gap-3 sm:gap-4">
          {data.industries.map((industry, idx) => (
            <div
              key={industry}
              className="inline-flex items-center gap-2.5 px-4 sm:px-5 py-2.5 rounded-full border border-white/[0.1] bg-white/[0.02]"
            >
              <span className="font-mono text-[11px] text-[#FF5108] tracking-[0.14em]">
                0{idx + 1}
              </span>
              <span className="text-[14px] sm:text-[15px] font-[600] text-[#F4F2ED] tracking-[-0.01em]">
                {industry}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
