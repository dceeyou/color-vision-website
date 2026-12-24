import type { Metadata } from "next";
import Script from "next/script";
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

const GTM_ID = "GTM-K5NPLSHG";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const organizationSchema = getOrganizationSchema();
  const websiteSchema = getWebSiteSchema();

  return (
    <html lang="en" className={`${interTight.variable} ${instrumentSerif.variable}`}>
      <Script id="google-tag-manager" strategy="afterInteractive">
        {`(function(w,d,s,l,i){w[l]=w[l]||[];if(d.querySelector('script[src*="googletagmanager.com/gtm.js?id='+i+'"]')){return;}w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_ID}');`}
      </Script>
      <body className={`antialiased min-h-screen bg-[#08090D] text-[#F4F2ED] ${interTight.className}`}>
        {/* Google Tag Manager (noscript) */}
        <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
            title="Google Tag Manager"
          />
        </noscript>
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
