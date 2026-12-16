export type HighlightStyleOption =
  | "text-color"
  | "text-color-underline"
  | "italic-emphasis"
  | "accent-background";

const VALID_HIGHLIGHT_STYLES: ReadonlySet<string> = new Set([
  "text-color",
  "text-color-underline",
  "italic-emphasis",
  "accent-background",
]);

/**
 * Normalizes a CMS highlight appearance string to one of the 4 supported variants.
 * Missing or invalid values fall back safely to "text-color" (Text Colour Only).
 */
export function resolveHighlightStyle(
  style?: string | null,
  fallback: HighlightStyleOption = "text-color"
): HighlightStyleOption {
  if (style && VALID_HIGHLIGHT_STYLES.has(style)) {
    return style as HighlightStyleOption;
  }
  return fallback;
}

/**
 * Validates hex color tokens so invalid CMS inputs cannot break inline styles.
 */
export function sanitizeHexColor(color?: string | null, fallback: string = "#FF5108"): string {
  const trimmed = (color || "").trim();
  if (/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(trimmed)) {
    return trimmed;
  }
  return fallback;
}

/**
 * Computes WCAG-readable pill surface, border, and foreground colors for "accent-background".
 */
export function getReadablePillColors(accentHex: string): {
  backgroundColor: string;
  borderColor: string;
  color: string;
} {
  const safeHex = sanitizeHexColor(accentHex, "#FF5108");
  const normalized =
    safeHex.length === 4
      ? `#${safeHex[1]}${safeHex[1]}${safeHex[2]}${safeHex[2]}${safeHex[3]}${safeHex[3]}`
      : safeHex;
  const r = parseInt(normalized.slice(1, 3), 16) / 255;
  const g = parseInt(normalized.slice(3, 5), 16) / 255;
  const b = parseInt(normalized.slice(5, 7), 16) / 255;
  const toLinear = (c: number) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  const luminance = 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);

  return {
    backgroundColor: `${normalized}24`,
    borderColor: `${normalized}59`,
    // If chosen accent hue is too dark against #08090D, use warm white text for contrast
    color: luminance >= 0.14 ? normalized : "#F4F2ED",
  };
}

export interface HighlightedHeadingData {
  textBefore?: string;
  highlightedText?: string;
  textAfter?: string;
  styleOption?: HighlightStyleOption;
  highlightColor?: string;
  enableUnderline?: boolean;
  underlineColor?: string;
}

export interface HighlightedHeadingProps extends HighlightedHeadingData {
  // Fallback raw string heading
  heading?: string;
  rawHeading?: string;

  // Semantic tag
  as?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "p" | "span" | "div";
  
  // Custom class overrides
  className?: string;
  beforeClassName?: string;
  highlightClassName?: string;
  afterClassName?: string;
  underlineClassName?: string;

  // Underline animation ref
  underlineRef?: React.Ref<HTMLSpanElement>;

  // Children fallback
  children?: React.ReactNode;
  id?: string;
}
