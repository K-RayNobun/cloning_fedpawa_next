// Cgu en — conversion de cgu.php (vague B).

import type { Metadata } from "next";
import Cgu from "@/components/cgu/Cgu";
import { getDictionary } from "@/lib/i18n";

const { meta } = getDictionary("en").shared;

const title = "FEDPAWA CORPORATE SOLUTIONS | Terms of Service and Sale";
const description =
  "FEDPAWA CORPORATE SOLUTIONS SARL Terms of Service and Sale: client accounts, subscriptions, Mobile Money payments, mutual commitments, termination, liability, OHADA and Cameroonian law, Douala courts.";

export const metadata: Metadata = {
  // Title déjà complet (suffixe marque inclus) — absolute évite la
  // duplication du template « %s | FEDPAWA CORPORATE SOLUTIONS ».
  title: { absolute: title },
  description,
  alternates: {
    canonical: "https://www.fedpawa.com/en/cgu",
    languages: {
      fr: "https://www.fedpawa.com/cgu",
      en: "https://www.fedpawa.com/en/cgu",
      "x-default": "https://www.fedpawa.com/cgu",
    },
  },
  openGraph: {
    type: "website",
    siteName: meta.siteName,
    title,
    description,
    url: "https://www.fedpawa.com/en/cgu",
    locale: "en_US",
    alternateLocale: "fr_FR",
    images: [
      { url: "/assets/images/og-cover.jpg", width: 1200, height: 630, alt: meta.siteName },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/assets/images/og-cover.jpg"],
  },
};

export default function EnCguPage() {
  return <Cgu locale="en" />;
}
