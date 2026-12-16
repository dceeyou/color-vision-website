import type { HighlightStyleOption } from "@/lib/types/highlightedHeading";

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
}

export interface FAQData {
  eyebrow: string;
  heading: string;
  description: string;
  items: FAQItem[];
  headingTextBefore?: string;
  highlightedText?: string;
  headingTextAfter?: string;
  highlightStyle?: HighlightStyleOption;
  highlightColor?: string;
  enableUnderline?: boolean;
  underlineColor?: string;
}
