import type { Metadata } from "next";
import NotFoundExperience from "@/components/NotFoundExperience";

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

export default function MainNotFound() {
  return <NotFoundExperience />;
}
