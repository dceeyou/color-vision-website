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
      <GlobalProgress />
      <Navigation settings={settings} />
      {children}
      <Footer settings={settings} />
      <FloatingActions phone={settings?.phone} whatsappUrl={settings?.whatsappUrl} />
    </>
  );
}
