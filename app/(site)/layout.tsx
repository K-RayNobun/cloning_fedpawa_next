// Layout racine FR (audit lang/SEO) — conversion de l'ancien
// app/layout.tsx : squelette <head> repris du partial source
// (templates/partials/site-header.php) : fonts Google, meta/OG
// par défaut, JSON-LD Organization+WebSite (corrigé : téléphone
// complet depuis le PHP source, urlTemplate sans index.php,
// inLanguage fr), Header + <main> + Footer, reveal au scroll.
// Multi-root layouts Next 16 : ce layout rend <html lang="fr">,
// app/en/layout.tsx rend <html lang="en">.

import type { Metadata, Viewport } from "next";
import { Playfair_Display, Open_Sans } from "next/font/google";
// F1 (audit défaillance 1) — point d'entrée CSS unique : globals.css puis
// reference-theme.css puis legacy-complex.css, dans un ordre garanti par le
// bundle (l'import JS séparé laissait le chunk clair gagner la cascade).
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

const { meta } = getDictionary("fr").shared;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: meta.defaultTitle,
    template: `%s | ${meta.siteName}`,
  },
  description: meta.defaultDescription,
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/assets/images/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/assets/images/favicon-16x16.png", sizes: "16x16", type: "image/png" },
    ],
    apple: "/assets/images/apple-touch-icon.png",
  },
  alternates: {
    canonical: SITE_URL + "/",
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
    url: SITE_URL + "/",
    locale: "fr_FR",
    alternateLocale: "en_US",
    images: [
      {
        url: "/assets/images/og-cover.jpg",
        width: 1200,
        height: 630,
        alt: meta.siteName,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: meta.defaultTitle,
    description: meta.defaultDescription,
    images: ["/assets/images/og-cover.jpg"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#15294D",
};

// JSON-LD global (L016) — repris du partial source, corrigé
// (audit SEO) : téléphone complet +237691704802 (le PHP source
// concatène '+237' . '691' . '70' . '4802', le masque ****4802
// était une erreur de conversion), urlTemplate sans index.php
// (routes Next sans extension), inLanguage "fr" (ce layout).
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
        "Infrastructure d'affaires et hub opérationnel à Douala, Logpom (Cameroun) : domiciliation d'entreprises, création d'entreprise, conseil fiscal, protection OAPI et rédaction de contrats.",
      email: "contact@fedpawa.com",
      telephone: "+237691704802",
      address: {
        "@type": "PostalAddress",
        streetAddress: "Immeuble Pharmacie de Logpom",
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
      url: SITE_URL + "/",
      name: "FEDPAWA CORPORATE SOLUTIONS",
      inLanguage: "fr",
      publisher: { "@id": SITE_URL + "/#organization" },
      potentialAction: {
        "@type": "SearchAction",
        target: {
          "@type": "EntryPoint",
          urlTemplate: SITE_URL + "/?s={search_term_string}",
        },
        "query-input": "required name=search_term_string",
      },
    },
  ],
};

export default function FrRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" data-theme="navy" data-mode="light"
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
          {/* KEEN-0063 : boîte de dialogue accessible (remplace alert/confirm natifs) */}
          <ConfirmDialogHost />
          {/* P3 — trio transverse de la référence (copie ALT). */}
          <PromoBanner />
          {/* is-active polyfill: parité PHP (état actif rendu avant JS, aucun flash) */}
          {/* PWA : enregistre /sw.js + bouton notifications (contexte) */}
          {/* Vérification e-mail : statut email_verified (source /auth/me) */}
          <EmailVerificationProvider>
            <PwaProvider locale="fr">
              <Header locale="fr" />
              <main>
                <PageLoader />
                {children}
              </main>
              <Footer locale="fr" />
              <BackToTop />
              <ContactModal />
              <NotificationPopup locale="fr" />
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
