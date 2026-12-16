import React from "react";

interface ServiceApproachProps {
  eyebrow?: string;
  heading?: string;
  description: string;
}

export default function ServiceApproach({
  eyebrow = "OUR APPROACH",
  heading = "Thoughtful by Design.",
  description,
}: ServiceApproachProps) {
  return (
    <section className="relative w-full py-20 sm:py-24 md:py-32 bg-[#08090D] border-b border-white/[0.08]">
      <div className="relative w-full max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8 lg:gap-16">
          {/* Left: Eyebrow & Editorial Heading */}
          <div className="lg:w-5/12">
            <div className="flex items-center gap-2.5 mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF5108] shadow-[0_0_8px_rgba(255,81,8,0.6)]" />
              <p className="font-mono text-[11px] sm:text-[12px] uppercase tracking-[0.2em] text-[#8E9098]">
                {eyebrow}
              </p>
            </div>
            <h2 className="text-[34px] sm:text-[44px] md:text-[52px] font-[800] tracking-[-0.03em] leading-[1.06] text-[#F4F2ED]">
              {heading}
            </h2>
          </div>

          {/* Right: Brief Editorial Philosophy Copy */}
          <div className="lg:w-7/12 lg:pl-10 lg:border-l lg:border-[#FF5108]/40">
            <p className="text-[17px] sm:text-[19px] md:text-[21px] text-[#A6A9B2] leading-[1.7] font-[400] max-w-2xl">
              {description}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
