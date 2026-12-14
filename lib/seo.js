// Utilitaire SEO : canonical auto-référencée + hreflang fr/en/x-default
// Règle du cahier des charges (§2.4) : canonical absolue, générée depuis la
// route, AUCUN suffixe ajouté manuellement.

export const SITE_URL = "https://www.fedpawa.com";

/**
 * @param {string} path chemin FR, ex. "/profils/diaspora" ("" pour la home)
 * @param {"fr"|"en"} locale
 * @param {{title: string, description: string}} seo
 */
export function buildMetadata(path, locale, seo) {
  const frPath = path || "/";
  const enPath = `/en${path}`;
  const canonical = locale === "fr" ? frPath : enPath;
  return {
    title: seo.title,
    description: seo.description,
    alternates: {
      canonical,
      languages: {
        fr: frPath,
        en: enPath,
        "x-default": frPath,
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
export function pageUrl(path, locale) {
  return `${SITE_URL}${locale === "fr" ? path || "/" : `/en${path}`}`;
}
