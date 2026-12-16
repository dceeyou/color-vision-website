import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    absolute: "Launch Teaser | Color Vision",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function LaunchLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
