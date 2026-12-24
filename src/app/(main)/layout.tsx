import GlobalProgress from "@/components/GlobalProgress";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import FloatingActions from "@/components/FloatingActions";
import { getSiteSettings } from "@/lib/wordpress/api";

export default async function MainLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSiteSettings();

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:px-5 focus:py-3 focus:rounded-full focus:bg-[#FF5108] focus:text-[#08090D] focus:font-[700] focus:text-[13px] focus:shadow-lg"
      >
        Skip to main content
      </a>
      <GlobalProgress />
      <Navigation settings={settings} />
      {children}
      <Footer settings={settings} />
      <FloatingActions phone={settings?.phone} whatsappUrl={settings?.whatsappUrl} />
    </>
  );
}
