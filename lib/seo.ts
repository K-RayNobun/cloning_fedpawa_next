// Utilitaire SEO : canonical auto-référencée + hreflang fr/en/x-default
// Règle du cahier des charges (§2.4) : canonical absolue, générée depuis la
// route, AUCUN suffixe ajouté manuellement.

export const SITE_URL = "https://www.fedpawa.com";

/**
 * @param {string} path chemin FR, ex. "/profils/diaspora" ("" pour la home)
 * @param {"fr"|"en"} locale
 * @param {{title: string, description: string}} seo
 */
/**
 * Retire un éventuel suffixe de marque déjà présent dans le titre :
 * le template de layout ajoute « | FEDPAWA CORPORATE SOLUTIONS », or
 * certains titres de contenu embarquent déjà « | FEDPAWA » → double
 * suffixe « … | FEDPAWA | FEDPAWA CORPORATE SOLUTIONS » (13 pages).
 */
export function stripBrandSuffix(title: string): string {
  return title
    .replace(/\s*\|\s*FEDPAWA\s+CORPORATE\s+SOLUTIONS\s*$/i, "")
    .replace(/\s*\|\s*FEDPAWA\s+Corporate\s+Solutions\s*$/i, "")
    .replace(/\s*\|\s*FEDPAWA\s*$/i, "")
    .trimEnd();
}

export function buildMetadata(path: string, locale: "fr" | "en", seo: { title: string; description: string }) {
  const frPath = path || "/";
  const enPath = `/en${path}`;
  const canonical = locale === "fr" ? frPath : enPath;
  return {
    title: stripBrandSuffix(seo.title),
    description: seo.description,
    alternates: {
      canonical: `${SITE_URL}${canonical}`,
      languages: {
        fr: `${SITE_URL}${frPath}`,
        en: `${SITE_URL}${enPath}`,
        "x-default": `${SITE_URL}${frPath}`,
      },
    },
    openGraph: {
      title: stripBrandSuffix(seo.title),
      description: seo.description,
      url: `${SITE_URL}${canonical}`,
      siteName: "FEDPAWA Corporate Solutions",
      locale: locale === "fr" ? "fr_FR" : "en_US",
      type: "website",
      // KEEN-0071 : vignette de partage branchée (l'asset existait sans
      // aucune référence — partages WhatsApp/LinkedIn sans image).
      images: [
        {
          url: `${SITE_URL}/assets/images/og-cover.jpg`,
          width: 1200,
          height: 630,
          alt: "FEDPAWA Corporate Solutions",
        },
      ],
    },
  };
}

/** URL absolue d'une page selon la locale (pour le JSON-LD). */
export function pageUrl(path: string, locale: "fr" | "en") {
  return `${SITE_URL}${locale === "fr" ? path || "/" : `/en${path}`}`;
}