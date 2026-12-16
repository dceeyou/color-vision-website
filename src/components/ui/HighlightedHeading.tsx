import React from "react";
import {
  HighlightedHeadingProps,
  resolveHighlightStyle,
  sanitizeHexColor,
  getReadablePillColors,
} from "@/lib/types/highlightedHeading";

export default function HighlightedHeading({
  textBefore,
  highlightedText,
  textAfter,
  heading,
  rawHeading,
  styleOption = "text-color-underline",
  highlightColor = "#FF5108",
  enableUnderline = true,
  underlineColor = "#FF5108",
  as: Tag = "h2",
  className = "",
  beforeClassName = "",
  highlightClassName = "",
  afterClassName = "",
  underlineClassName = "",
  underlineRef,
  children,
  id,
}: HighlightedHeadingProps) {
  // 1. Resolve fallback plain text if no highlightedText is provided
  const hasHighlight = Boolean(highlightedText && highlightedText.trim().length > 0);

  if (!hasHighlight) {
    const plainText = (heading || rawHeading || textBefore || (typeof children === "string" ? children : "")) as string;

    if (!plainText && children) {
      return (
        <Tag id={id} className={className}>
          {children}
        </Tag>
      );
    }

    // Render plain text with line breaks if present
    const lines = plainText.split("\n");
    return (
      <Tag id={id} className={className}>
        {lines.map((line, idx) => (
          <React.Fragment key={idx}>
            {line}
            {idx < lines.length - 1 && <br className="hidden sm:inline" />}
          </React.Fragment>
        ))}
      </Tag>
    );
  }

  // 2. Highlighting styles configuration
  const resolvedStyle = resolveHighlightStyle(styleOption, "text-color");
  const safeHighlightColor = sanitizeHexColor(highlightColor, "#FF5108");
  const safeUnderlineColor = sanitizeHexColor(underlineColor, safeHighlightColor);
  const isUnderline = resolvedStyle === "text-color-underline" && enableUnderline !== false;
  const isItalic = resolvedStyle === "italic-emphasis";
  const isAccentBg = resolvedStyle === "accent-background";

  // Build custom styles for the highlight span
  const pillColors = isAccentBg ? getReadablePillColors(safeHighlightColor) : null;
  const highlightStyles: React.CSSProperties = pillColors
    ? {
        color: pillColors.color,
        backgroundColor: pillColors.backgroundColor,
        borderColor: pillColors.borderColor,
      }
    : {
        color: safeHighlightColor,
      };

  // Parse lines for textBefore and textAfter if they contain \n
  const renderTextSegment = (text?: string, extraClass: string = "") => {
    if (!text) return null;
    const lines = text.split("\n");
    if (lines.length <= 1) {
      return <span className={extraClass}>{text}</span>;
    }
    return (
      <span className={extraClass}>
        {lines.map((line, idx) => (
          <React.Fragment key={idx}>
            {line}
            {idx < lines.length - 1 && <br className="hidden sm:inline" />}
          </React.Fragment>
        ))}
      </span>
    );
  };

  return (
    <Tag id={id} className={className}>
      {/* Text before highlight */}
      {textBefore && renderTextSegment(textBefore, beforeClassName)}
      {textBefore && !textBefore.endsWith(" ") && !textBefore.endsWith("\n") && " "}

      {/* Highlighted text container */}
      <span
        className={`relative inline-block ${isItalic ? "font-editorial italic font-serif" : ""} ${
          isAccentBg ? "px-2 sm:px-3 py-0.5 sm:py-1 rounded-md sm:rounded-lg border mx-1" : ""
        } ${highlightClassName}`}
        style={highlightStyles}
      >
        {highlightedText}

        {/* Bespoke Baseline Underline (Reference Design) */}
        {isUnderline && (
          <span
            ref={underlineRef}
            className={`absolute -bottom-1 sm:-bottom-2 left-0 w-full h-[2px] sm:h-[3px] rounded-full origin-left pointer-events-none ${underlineClassName}`}
            style={{
              backgroundColor: safeUnderlineColor,
              boxShadow: `0 0 8px ${safeUnderlineColor}99`,
            }}
            aria-hidden="true"
          />
        )}
      </span>

      {/* Text after highlight */}
      {textAfter && !textAfter.startsWith(" ") && !textAfter.startsWith("\n") && " "}
      {textAfter && renderTextSegment(textAfter, afterClassName)}
    </Tag>
  );
}
