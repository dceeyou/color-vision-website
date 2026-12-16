import type { Metadata } from "next";
import GlobalProgress from "@/components/GlobalProgress";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import FloatingActions from "@/components/FloatingActions";
import NotFoundExperience from "@/components/NotFoundExperience";
import { getSiteSettings } from "@/lib/wordpress/api";

export const metadata: Metadata = {
  title: {
    absolute: "404 — Page Not Found | Color Vision",
  },
  description:
    "The page you're looking for may have moved, changed, or no longer exists. Return to Color Vision or explore our featured work.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function NotFound() {
  const settings = await getSiteSettings();

  return (
    <>
      <GlobalProgress />
      <Navigation settings={settings} />
      <NotFoundExperience />
      <Footer settings={settings} />
      <FloatingActions phone={settings?.phone} whatsappUrl={settings?.whatsappUrl} />
    </>
  );
}
