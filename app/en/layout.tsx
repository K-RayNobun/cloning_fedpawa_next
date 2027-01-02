// Layout racine EN (audit lang/SEO) — miroir de app/(site)/layout.tsx
// mais rend <html lang="en"> (fix lang codé dur). Multi-root layouts
// Next 16 : chaque locale a son propre document <html>. JSON-LD
// Organization+WebSite avec inLanguage "en", urlTemplate sans .php.

import type { Metadata, Viewport } from "next";
import { Playfair_Display, Open_Sans } from "next/font/google";
// F1 (audit défaillance 1) — point d'entrée CSS unique (miroir FR) :
// globals.css puis reference-theme.css puis legacy-complex.css, ordre
// garanti par le bundle via le module d'@import unique.
import "../../styles/theme-order.css";


// P2 — socle design (copie ALT) : polices de la référence via next/font
// (variables CSS consommées par les tokens --font-serif / --font-sans),
// à la place du <link> Google Fonts (auto-hébergement, zéro FOUT).
const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["500", "700", "800"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
  display: "swap",
});

const openSans = Open_Sans({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-open-sans",
  display: "swap",
});

import Header from "@/components/site/Header";
import Footer from "@/components/site/Footer";
import RevealOnScroll from "@/components/site/RevealOnScroll";
import PromoBanner from "@/components/site/PromoBanner";
import ContactModal from "@/components/site/ContactModal";
import BackToTop from "@/components/site/BackToTop";
import AnalyticsBeacon from "@/components/AnalyticsBeacon";
import PwaProvider from "@/components/pwa/PwaProvider";
import NotificationPopup from "@/components/pwa/NotificationPopup";
import WelcomeTour from "@/components/tutoriels/WelcomeTour";
import EmailVerificationProvider from "@/components/verification/EmailVerificationProvider";
import { GlobalLoaderProvider } from "@/components/ui/GlobalLoaderContext";
import { ConfirmDialogHost } from "@/components/ui/confirm";
import PageLoader from "@/components/ui/PageLoader";
import { getDictionary } from "@/lib/i18n";
import { SITE_URL } from "@/lib/routes";

const { meta } = getDictionary("en").shared;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: meta.defaultTitle,
    template: `%s | ${meta.siteName}`,
  },
  description: meta.defaultDescription,
  alternates: {
    canonical: SITE_URL + "/en",
    languages: {
      fr: SITE_URL + "/",
      en: SITE_URL + "/en",
      "x-default": SITE_URL + "/",
    },
  },
  openGraph: {
    type: "website",
    siteName: meta.siteName,
    title: meta.defaultTitle,
    description: meta.defaultDescription,
    url: SITE_URL + "/en",
    locale: "en_US",
    alternateLocale: "fr_FR",
    images: [
      {
        url: "/assets/images/og-cover.jpg",
        width: 1200,
        height: 630,
        alt: meta.siteName,
      },
    ],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#15294D",
};

// JSON-LD EN (L016) — miroir du FR, inLanguage "en".
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": SITE_URL + "/#organization",
      name: "FEDPAWA CORPORATE SOLUTIONS",
      legalName: "FEDPAWA CORPORATE SOLUTIONS SARL",
      url: SITE_URL + "/",
      logo: SITE_URL + "/assets/images/logo.jpg",
      description:
        "Business infrastructure and operational hub in Douala, Logpom (Cameroon): company domiciliation, company formation, tax advisory, OAPI protection and contract drafting.",
      email: "contact@fedpawa.com",
      telephone: "+237691704802",
      address: {
        "@type": "PostalAddress",
        streetAddress: "Logpom Pharmacy Building",
        addressLocality: "Douala",
        addressRegion: "Littoral",
        postalCode: "",
        addressCountry: "CM",
      },
      openingHoursSpecification: [
        ["Monday", "08:00", "18:00"],
        ["Tuesday", "08:00", "18:00"],
        ["Wednesday", "08:00", "18:00"],
        ["Thursday", "08:00", "18:00"],
        ["Friday", "08:00", "18:00"],
        ["Saturday", "09:00", "14:00"],
      ].map(([day, opens, closes]) => ({
        "@type": "OpeningHoursSpecification",
        dayOfWeek: day,
        opens,
        closes,
      })),
      sameAs: ["https://wa.me/237691704802"],
    },
    {
      "@type": "WebSite",
      "@id": SITE_URL + "/#website",
      url: SITE_URL + "/en",
      name: "FEDPAWA CORPORATE SOLUTIONS",
      inLanguage: "en",
      publisher: { "@id": SITE_URL + "/#organization" },
      potentialAction: {
        "@type": "SearchAction",
        target: {
          "@type": "EntryPoint",
          urlTemplate: SITE_URL + "/en?s={search_term_string}",
        },
        "query-input": "required name=search_term_string",
      },
    },
  ],
};

export default function EnRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="navy" data-mode="light"
      className={`${playfair.variable} ${openSans.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {/* Thème jour/nuit : restaure le mode choisi AVANT la première
            peinture (anti-flash). Défaut = clair (data-mode du <html>). La clé v2
            ignore les anciens choix « dark » persistés sous l'ancienne clé. */}
        <script
          dangerouslySetInnerHTML={{
            __html: "(function(){try{localStorage.removeItem('fedpawa-theme-mode');var m=localStorage.getItem('fedpawa-theme-mode-v2');if(m==='light'||m==='dark'){document.documentElement.setAttribute('data-mode',m);}}catch(e){}})();",
          }}
        />
      </head>
      <body>
        <GlobalLoaderProvider>
          {/* KEEN-0063 : accessible dialog host (replaces native alert/confirm) */}
          <ConfirmDialogHost confirmLabel="Confirm" cancelLabel="Cancel" closeLabel="Close" />
          {/* P3 — trio transverse de la référence (copie ALT). */}
          <PromoBanner />
          {/* is-active polyfill: parité PHP (état actif rendu avant JS, aucun flash) */}
          {/* Email verification: email_verified status (source /auth/me) */}
          <EmailVerificationProvider>
            <PwaProvider locale="en">
              <Header locale="en" />
              <main>
                <PageLoader />
                {children}
              </main>
              <Footer locale="en" />
              <BackToTop />
              <ContactModal />
              <NotificationPopup locale="en" />
              {/* Tour de première visite (mandat tutoriels 2026-12-30) */}
              <WelcomeTour locale="{loc}" />
            </PwaProvider>
          </EmailVerificationProvider>
          {/* GlobalLoader supprimé : plus de loader overlay rectangulaire pendant les requêtes API.
               Seul le circle spinner de page (page-skeleton) reste, entre header et footer. */}
          <RevealOnScroll />
          {/* Mesure d'audience navigateur — inerte sauf si NEXT_PUBLIC_ANALYTICS_ENABLED=true au build */}
          <AnalyticsBeacon />
        </GlobalLoaderProvider>
      </body>
    </html>
  );
}
