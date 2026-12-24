import type { Metadata } from "next";
import { Inter_Tight, Instrument_Serif } from "next/font/google";
import "./globals.css";
import SmoothScroll from "@/components/SmoothScroll";
import CustomCursor from "@/components/CustomCursor";
import JsonLd from "@/components/seo/JsonLd";
import WebMcpTools from "@/components/seo/WebMcpTools";
import { getOrganizationSchema, getWebSiteSchema } from "@/lib/seo/schema";

const interTight = Inter_Tight({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-primary",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-editorial",
});

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://colorvision.lk")
  .trim()
  .replace(/\/+$/, "");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Color Vision — Design That Matters.",
    template: "%s | Color Vision",
  },
  description:
    "Color Vision is a creative design team in Sri Lanka, combining human creativity and AI-powered workflows to help businesses build distinctive brands, digital products, and meaningful experiences.",
  icons: {
    icon: [
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  manifest: "/site.webmanifest",
  openGraph: {
    type: "website",
    locale: "en_LK",
    siteName: "Color Vision",
    images: [
      {
        url: `${siteUrl}/og-image.png`,
        width: 1200,
        height: 630,
        alt: "Color Vision — Design That Matters.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: [`${siteUrl}/og-image.png`],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const organizationSchema = getOrganizationSchema();
  const websiteSchema = getWebSiteSchema();

  return (
    <html lang="en" className={`${interTight.variable} ${instrumentSerif.variable}`}>
      <body className={`antialiased min-h-screen bg-[#08090D] text-[#F4F2ED] ${interTight.className}`}>
        {/* Sitewide Canonical Structured Data */}
        <JsonLd data={[organizationSchema, websiteSchema]} />
        <WebMcpTools />

        <div className="noise-overlay" />
        <div className="tech-grid" />

        <SmoothScroll>
          <CustomCursor />
          {children}
        </SmoothScroll>
      </body>
    </html>
  );
}
