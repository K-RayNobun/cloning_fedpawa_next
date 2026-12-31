// 404 RACINE — catch global. Multi-root layouts Next 16 : les 404
// hors (site) et hors /en (ex: /page-inexistante) ne traversent
// AUCUN layout (pas de app/layout.tsx racine) → Next rendrait son
// 404 nu. Ce fichier est le seul not-found.tsx appelé sans layout
// parent : il porte donc son propre <html> + Header + Footer FR.
// Les 404 SOUS (site) et sous /en passent par leurs layouts
// respectifs et rendent app/(site)/not-found.tsx / app/en/not-found.tsx.

import type { Metadata } from "next";
import { Playfair_Display, Open_Sans } from "next/font/google";
import Link from "next/link";
import Header from "@/components/site/Header";
import Footer from "@/components/site/Footer";
// F10 (audit défaillance 10) — même point d'entrée CSS que les layouts :
// globals.css seul laissait la 404 en tokens clairs avec un header/footer
// de la référence (mélange clair/sombre plus tranché que le reste du site).
import "../styles/theme-order.css";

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


export const metadata: Metadata = {
  title: "404 — Page introuvable",
  description:
    "La page demandée n'existe pas. Retournez à l'accueil FEDPAWA CORPORATE SOLUTIONS.",
  robots: { index: false },
};

export default function RootNotFound() {
  return (
    <html lang="fr" data-theme="navy" data-mode="light"
      className={`${playfair.variable} ${openSans.variable}`}>
      <head>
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
        <Header locale="fr" />
        <main>
          <section className="page-hero">
            <div className="container" style={{ textAlign: "center" }}>
              <p
                style={{
                  fontSize: "0.75rem",
                  fontWeight: 700,
                  letterSpacing: "0.12em",
                  textTransform: "uppercase",
                  margin: 0,
                }}
              >
                Erreur 404
              </p>
              <h1 style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)", margin: "16px 0 8px" }}>
                Page introuvable
              </h1>
              <p style={{ margin: "0 0 32px" }}>
                La page que vous cherchez n'existe pas ou a été déplacée.
              </p>
              <Link className="btn btn-primary" href="/">
                Retour à l'accueil
              </Link>
            </div>
          </section>
        </main>
        <Footer locale="fr" />
      </body>
    </html>
  );
}
