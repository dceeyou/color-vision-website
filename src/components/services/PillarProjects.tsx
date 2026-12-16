import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ServiceProjectPreview } from "@/lib/services/types";
import { ArrowUpRight } from "lucide-react";

interface PillarProjectsProps {
  heading?: string;
  intro?: string;
  projects: ServiceProjectPreview[];
}

function renderPortfolioThumbnail(slug: string, title: string, featuredImageUrl?: string) {
  if (featuredImageUrl) {
    return (
      <Image
        src={featuredImageUrl}
        alt={`${title} — Color Vision Case Study`}
        fill
        className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        sizes="(max-width: 768px) 100vw, 50vw"
      />
    );
  }

  const key = slug ? slug.replace(/-\d+$/, "") : "";

  switch (key) {
    case "elegant-ai":
      return (
        <Image
          src="/case-studies/elegant-ai-hero.svg"
          alt={`${title} — Color Vision Digital Product Case Study`}
          fill
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          sizes="(max-width: 768px) 100vw, 50vw"
        />
      );

    case "goodly":
      return (
        <Image
          src="/case-studies/goodly-hero.svg"
          alt={`${title} — Color Vision Brand Identity & Packaging Case Study`}
          fill
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          sizes="(max-width: 768px) 100vw, 50vw"
        />
      );

    case "vehicle-service-platform":
      return (
        <div className="w-full h-full bg-[#0A0C10] relative overflow-hidden flex items-center justify-center p-6 transition-transform duration-700 ease-out group-hover:scale-[1.03]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,81,8,0.08)_0%,transparent_70%)]" />
          <div className="absolute top-4 left-4 text-[10px] font-mono tracking-widest text-[#8E9098]">
            TELEMETRY // FLEET.OS
          </div>
          <div className="absolute bottom-4 right-4 text-[10px] font-mono tracking-widest text-[#FF5108]">
            STATUS: ACTIVE
          </div>
          <svg
            viewBox="0 0 360 180"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full max-w-[340px] md:max-w-[400px] h-auto relative z-10"
            aria-label="Vehicle Service Platform diagnostic interface preview"
          >
            <line x1="0" y1="90" x2="360" y2="90" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
            <line x1="0" y1="45" x2="360" y2="45" stroke="rgba(255,255,255,0.04)" strokeWidth="0.5" strokeDasharray="4 4" />
            <line x1="0" y1="135" x2="360" y2="135" stroke="rgba(255,255,255,0.04)" strokeWidth="0.5" strokeDasharray="4 4" />
            <path
              d="M10 90 H70 L90 60 L110 120 L130 35 L155 135 L170 90 H225 L245 70 L260 105 L275 90 H350"
              stroke="#FF5108"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="130" cy="35" r="4" fill="#F4F2ED" />
            <circle cx="260" cy="105" r="3" fill="#FF5108" />
          </svg>
        </div>
      );

    case "cr-cricket-bar":
      return (
        <div className="w-full h-full bg-[#090B0E] relative overflow-hidden flex items-center justify-center p-6 transition-transform duration-700 ease-out group-hover:scale-[1.03]">
          <div className="absolute top-4 left-4 text-[10px] font-mono tracking-widest text-[#8E9098]">
            SPATIAL // CR.03
          </div>
          <div className="absolute top-4 right-4 text-[10px] font-mono tracking-widest text-[#FF5108]">
            COLOMBO // SL
          </div>
          <svg
            viewBox="0 0 280 200"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full max-w-[280px] md:max-w-[320px] h-auto relative z-10"
            aria-label="CR Cricket Bar identity architecture preview"
          >
            <rect x="25" y="20" width="230" height="160" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
            <line x1="25" y1="100" x2="255" y2="100" stroke="#FF5108" strokeWidth="1.5" />
            <line x1="140" y1="20" x2="140" y2="180" stroke="#FF5108" strokeWidth="1" strokeDasharray="4 4" />
            <circle cx="140" cy="100" r="38" stroke="#F4F2ED" strokeWidth="1" opacity="0.4" />
            <circle cx="140" cy="100" r="8" fill="#FF5108" />
            <text x="40" y="55" fill="#F4F2ED" fontSize="15" fontWeight="800" fontFamily="monospace">
              MATCHDAY
            </text>
            <text x="40" y="74" fill="#FF5108" fontSize="10" fontWeight="600" letterSpacing="2">
              CR-001 // NIGHT
            </text>
          </svg>
        </div>
      );

    default:
      return (
        <div className="w-full h-full bg-[#0A0C10] relative overflow-hidden flex flex-col items-center justify-center p-8 transition-transform duration-700 ease-out group-hover:scale-[1.03]">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:36px_36px]" />
          <span className="text-[#F4F2ED] font-[700] text-lg uppercase tracking-wider relative z-10 text-center">
            {title}
          </span>
        </div>
      );
  }
}

export default function PillarProjects({
  heading = "Selected Work",
  intro,
  projects,
}: PillarProjectsProps) {
  // Strictly show 2-3 published projects
  const publishedProjects = projects.slice(0, 3);

  if (publishedProjects.length === 0) {
    return null;
  }

  return (
    <section
      id="selected-work"
      className="relative w-full py-20 sm:py-28 md:py-36 bg-[#0C0D12] border-b border-white/[0.08]"
    >
      <div className="relative w-full max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 sm:mb-16">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2.5 mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF5108] shadow-[0_0_8px_rgba(255,81,8,0.6)]" />
              <p className="font-mono text-[11px] sm:text-[12px] uppercase tracking-[0.2em] text-[#8E9098]">
                SELECTED WORK
              </p>
            </div>
            <h2 className="text-[34px] sm:text-[44px] md:text-[54px] font-[800] tracking-[-0.03em] leading-tight text-[#F4F2ED]">
              {heading}
            </h2>
            {intro && (
              <p className="mt-4 text-[15px] sm:text-[17px] text-[#8E9098] leading-[1.65] font-[400]">
                {intro}
              </p>
            )}
          </div>

          <Link
            href="/#work"
            className="inline-flex items-center gap-2 text-[#8E9098] hover:text-[#FF5108] font-mono text-[12px] sm:text-[13px] font-[600] uppercase tracking-[0.14em] transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5108] rounded"
          >
            <span>Explore All Work</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Large Visual-Led Published Project Showcase */}
        <div
          className={`grid grid-cols-1 gap-10 lg:gap-12 ${
            publishedProjects.length === 3 ? "md:grid-cols-2 lg:grid-cols-3" : "md:grid-cols-2"
          }`}
        >
          {publishedProjects.map((proj, idx) => (
            <Link
              key={proj.slug || idx}
              href={`/work/${proj.slug}`}
              className="group block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5108] rounded-xl"
            >
              {/* Large High-Quality Thumbnail Canvas */}
              <div className="relative w-full aspect-[16/10] rounded-xl overflow-hidden border border-white/[0.08] group-hover:border-[#FF5108]/50 bg-[#08090D] transition-colors duration-300 mb-5">
                {renderPortfolioThumbnail(proj.slug, proj.title, proj.featuredImageUrl)}
              </div>

              {/* Concise Editorial Metadata */}
              <div className="flex items-start justify-between gap-4 px-1">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#FF5108] mb-1.5">
                    {proj.category}
                  </p>
                  <h3 className="text-[24px] sm:text-[28px] font-[800] tracking-[-0.025em] text-[#F4F2ED] group-hover:text-[#FF5108] transition-colors leading-tight">
                    {proj.title}
                  </h3>
                </div>

                <div
                  className="w-10 h-10 rounded-full border border-white/[0.15] text-[#8E9098] group-hover:bg-[#FF5108] group-hover:border-[#FF5108] group-hover:text-[#08090D] flex items-center justify-center transition-all duration-300 shrink-0 mt-1"
                  aria-hidden="true"
                >
                  <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
