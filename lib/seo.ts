// Utilitaire SEO : canonical auto-référencée + hreflang fr/en/x-default
// Règle du cahier des charges (§2.4) : canonical absolue, générée depuis la
// route, AUCUN suffixe ajouté manuellement.

export const SITE_URL = "https://www.fedpawa.com";

/**
 * @param {string} path chemin FR, ex. "/profils/diaspora" ("" pour la home)
 * @param {"fr"|"en"} locale
 * @param {{title: string, description: string}} seo
 */
export function buildMetadata(path: string, locale: "fr" | "en", seo: { title: string; description: string }) {
  const frPath = path || "/";
  const enPath = `/en${path}`;
  const canonical = locale === "fr" ? frPath : enPath;
  return {
    title: seo.title,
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
      title: seo.title,
      description: seo.description,
      url: `${SITE_URL}${canonical}`,
      siteName: "FEDPAWA Corporate Solutions",
      locale: locale === "fr" ? "fr_FR" : "en_US",
      type: "website",
    },
  };
}

/** URL absolue d'une page selon la locale (pour le JSON-LD). */
export function pageUrl(path: string, locale: "fr" | "en") {
  return `${SITE_URL}${locale === "fr" ? path || "/" : `/en${path}`}`;
}