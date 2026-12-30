// ============================================================
// FEDPAWA — Tutorials hub (EN)
// Route : /en/tutoriels
// ============================================================

import type { Metadata } from "next";
import TutorielsHub from "@/components/tutoriels/TutorielsHub";
import { getDictionary } from "@/lib/i18n";
import { SITE_URL } from "@/lib/routes";

const { meta } = getDictionary("en").shared;

export const metadata: Metadata = {
  title: {
    absolute: `Subscription tutorials — Step-by-step guides | ${meta.siteName}`,
  },
  description:
    "How to subscribe to each of the five FEDPAWA services: illustrated step-by-step documentation (access, form, Mobile Money / bank transfer payment, signature) and an interactive guided tutorial.",
  alternates: {
    canonical: SITE_URL + "/en/tutoriels",
    languages: {
      fr: SITE_URL + "/tutoriels",
      en: SITE_URL + "/en/tutoriels",
      "x-default": SITE_URL + "/tutoriels",
    },
  },
  openGraph: {
    type: "website",
    siteName: meta.siteName,
    title: "Subscription tutorials — Step-by-step guides",
    description:
      "Illustrated documentation for subscribing to the five FEDPAWA services + interactive “Try guided mode” tutorial.",
    url: SITE_URL + "/en/tutoriels",
    locale: "en_US",
    images: [{ url: "/assets/images/og-cover.jpg", width: 1200, height: 630, alt: meta.siteName }],
  },
};

export default function TutorialsPage() {
  return <TutorielsHub locale="en" />;
}
