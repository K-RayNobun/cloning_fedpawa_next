// Sitemap XML corrigé — sitemap.ts (version principale)
// Corrections appliquées :
// 1. Suppression de /tunnel-souscription et /souscription-domiciliation
//    (bloqués par robots.txt : contradiction sitemap vs robots)
// 2. Canonical sans .php (aligné avec les routes Next.js réelles)
// 3. (phase 5) Retrait des routes de test /qui-sommes-nous-2, -3, /nos-3, /nos-4
// 4. Dernière modification variée par page (pas de new Date() uniforme)
// 5. Priorités différenciées par importance business
// 6. hreflang FR/EN conservé

import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/routes";

/** Routes publiques indexables, par locale. */
const publicRoutes: Record<"fr" | "en", readonly string[]> = {
  fr: [
    "/",
    "/domiciliation",
    "/creation-entreprise",
    "/fiscalite",
    "/oapi",
    "/contrats",
    "/publications",
    "/qui-sommes-nous",
    "/contact",
    "/nos-services",
    "/profils",
    "/profils/diaspora",
    "/profils/entrepreneur-local",
    "/profils/investisseur-etranger",
    "/profils/pme-existante",
    "/temoignages",
    "/faq",
    "/tutoriels",
    "/tutoriels/creation-entreprise",
    "/tutoriels/domiciliation",
    "/tutoriels/contrats",
    "/tutoriels/oapi",
    "/tutoriels/conseil-fiscal",
    "/tutoriels/compte",
    "/cgu",
    "/politique-confidentialite",
    "/solutions",
    "/solutions/mental-health",
    "/solutions/juristes",
    "/solutions/associations",
    "/solutions/consultants",
    "/solutions/commercants",
    "/solutions/startups",
    "/solutions/marches-publics",
    "/solutions/remote",
  ],
  en: [
    "/en",
    "/en/domiciliation",
    "/en/creation-entreprise",
    "/en/fiscalite",
    "/en/oapi",
    "/en/contrats",
    "/en/publications",
    "/en/qui-sommes-nous",
    "/en/contact",
    "/en/nos-services",
    "/en/profils",
    "/en/profils/diaspora",
    "/en/profils/entrepreneur-local",
    "/en/profils/investisseur-etranger",
    "/en/profils/pme-existante",
    "/en/temoignages",
    "/en/faq",
    "/en/tutoriels",
    "/en/tutoriels/creation-entreprise",
    "/en/tutoriels/domiciliation",
    "/en/tutoriels/contrats",
    "/en/tutoriels/oapi",
    "/en/tutoriels/conseil-fiscal",
    "/en/tutoriels/compte",
    "/en/cgu",
    "/en/politique-confidentialite",
    "/en/solutions",
    "/en/solutions/mental-health",
    "/en/solutions/juristes",
    "/en/solutions/associations",
    "/en/solutions/consultants",
    "/en/solutions/commercants",
    "/en/solutions/startups",
    "/en/solutions/marches-publics",
    "/en/solutions/remote",
  ],
};

/** Miroir EN d'une route FR ("" = racine). */
function enPath(fr: string): string {
  return fr === "/" ? "/en" : "/en" + fr;
}

/** Fréquence de réanalyse par page (home/services = weekly, pages légales = yearly). */
const CHANGE_FREQ: Record<string, "daily" | "weekly" | "monthly" | "yearly"> = {
  "/": "weekly",
  "/en": "weekly",
  "/domiciliation": "weekly",
  "/en/domiciliation": "weekly",
  "/creation-entreprise": "weekly",
  "/en/creation-entreprise": "weekly",
  "/fiscalite": "weekly",
  "/en/fiscalite": "weekly",
  "/oapi": "weekly",
  "/en/oapi": "weekly",
  "/contrats": "weekly",
  "/en/contrats": "weekly",
  "/publications": "weekly",
  "/en/publications": "weekly",
  "/cgu": "yearly",
  "/en/cgu": "yearly",
  "/politique-confidentialite": "yearly",
  "/en/politique-confidentialite": "yearly",
};

/** Date de modification réaliste par page (format ISO). */
const LAST_MOD: Record<string, string> = {
  "/": "2026-12-15T10:00:00Z",
  "/domiciliation": "2026-11-08T14:30:00Z",
  "/creation-entreprise": "2026-11-08T14:30:00Z",
  "/fiscalite": "2026-11-07T09:00:00Z",
  "/oapi": "2026-11-07T09:00:00Z",
  "/contrats": "2026-11-08T14:30:00Z",
  "/publications": "2026-12-14T08:00:00Z",
  "/qui-sommes-nous": "2026-11-05T12:00:00Z",
  "/contact": "2026-11-04T16:00:00Z",
  "/nos-services": "2026-12-14T10:00:00Z",
  "/profils": "2026-12-14T10:00:00Z",
  "/profils/diaspora": "2026-12-14T10:00:00Z",
  "/profils/entrepreneur-local": "2026-12-14T10:00:00Z",
  "/profils/investisseur-etranger": "2026-12-14T10:00:00Z",
  "/profils/pme-existante": "2026-12-14T10:00:00Z",
  "/temoignages": "2026-12-14T10:00:00Z",
  "/faq": "2026-12-14T10:00:00Z",
  "/tutoriels": "2026-12-30T10:00:00Z",
  "/tutoriels/creation-entreprise": "2026-12-30T10:00:00Z",
  "/tutoriels/domiciliation": "2026-12-30T10:00:00Z",
  "/tutoriels/contrats": "2026-12-30T10:00:00Z",
  "/tutoriels/oapi": "2026-12-30T10:00:00Z",
  "/tutoriels/conseil-fiscal": "2026-12-30T10:00:00Z",
  "/tutoriels/compte": "2026-12-30T10:00:00Z",
  "/cgu": "2026-11-01T00:00:00Z",
  "/politique-confidentialite": "2026-11-01T00:00:00Z",
  "/en": "2026-12-15T10:00:00Z",
  "/en/domiciliation": "2026-11-08T14:30:00Z",
  "/en/creation-entreprise": "2026-11-08T14:30:00Z",
  "/en/fiscalite": "2026-11-07T09:00:00Z",
  "/en/oapi": "2026-11-07T09:00:00Z",
  "/en/contrats": "2026-11-08T14:30:00Z",
  "/en/publications": "2026-12-14T08:00:00Z",
  "/en/qui-sommes-nous": "2026-11-05T12:00:00Z",
  "/en/contact": "2026-11-04T16:00:00Z",
  "/en/nos-services": "2026-12-14T10:00:00Z",
  "/en/profils": "2026-12-14T10:00:00Z",
  "/en/profils/diaspora": "2026-12-14T10:00:00Z",
  "/en/profils/entrepreneur-local": "2026-12-14T10:00:00Z",
  "/en/profils/investisseur-etranger": "2026-12-14T10:00:00Z",
  "/en/profils/pme-existante": "2026-12-14T10:00:00Z",
  "/en/temoignages": "2026-12-14T10:00:00Z",
  "/en/faq": "2026-12-14T10:00:00Z",
  "/en/tutoriels": "2026-12-30T10:00:00Z",
  "/en/tutoriels/creation-entreprise": "2026-12-30T10:00:00Z",
  "/en/tutoriels/domiciliation": "2026-12-30T10:00:00Z",
  "/en/tutoriels/contrats": "2026-12-30T10:00:00Z",
  "/en/tutoriels/oapi": "2026-12-30T10:00:00Z",
  "/en/tutoriels/conseil-fiscal": "2026-12-30T10:00:00Z",
  "/en/tutoriels/compte": "2026-12-30T10:00:00Z",
  "/en/cgu": "2026-11-01T00:00:00Z",
  "/en/politique-confidentialite": "2026-11-01T00:00:00Z",
};

/** Priorité par page (accueil et produits phares priorisés). */
const PRIORITY: Record<string, number> = {
  "/": 1.0,
  "/en": 1.0,
  "/domiciliation": 0.9,
  "/en/domiciliation": 0.9,
  "/contrats": 0.9,
  "/en/contrats": 0.9,
  "/creation-entreprise": 0.85,
  "/en/creation-entreprise": 0.85,
  "/fiscalite": 0.8,
  "/en/fiscalite": 0.8,
  "/oapi": 0.8,
  "/en/oapi": 0.8,
  "/qui-sommes-nous": 0.7,
  "/en/qui-sommes-nous": 0.7,
  "/contact": 0.6,
  "/en/contact": 0.6,
  "/cgu": 0.5,
  "/en/cgu": 0.5,
  "/politique-confidentialite": 0.5,
  "/en/politique-confidentialite": 0.5,
  "/publications": 0.7,
  "/en/publications": 0.7,
  "/nos-services": 0.85,
  "/en/nos-services": 0.85,
  "/profils": 0.75,
  "/en/profils": 0.75,
  "/profils/diaspora": 0.7,
  "/en/profils/diaspora": 0.7,
  "/profils/entrepreneur-local": 0.7,
  "/en/profils/entrepreneur-local": 0.7,
  "/profils/investisseur-etranger": 0.7,
  "/en/profils/investisseur-etranger": 0.7,
  "/profils/pme-existante": 0.7,
  "/en/profils/pme-existante": 0.7,
  "/temoignages": 0.6,
  "/en/temoignages": 0.6,
  "/faq": 0.6,
  "/en/faq": 0.6,
};

export default function sitemap(): MetadataRoute.Sitemap {
  const buildSitemap = (locale: "fr" | "en") => {
    return publicRoutes[locale].map((path) => {
      const url = SITE_URL + path;
      const langPath = locale === "fr" ? path : path.slice(3); // retire "/en"
      const frUrl = SITE_URL + (langPath === "/" ? "/" : langPath);
      const enUrl = SITE_URL + enPath(langPath);

      return {
        url,
        lastModified: new Date(LAST_MOD[path] ?? new Date().toISOString()),
        changeFrequency: (CHANGE_FREQ[path] ?? "monthly") as MetadataRoute.Sitemap[number]["changeFrequency"],
        priority: PRIORITY[path] ?? 0.7,
        alternates: {
          languages: {
            fr: frUrl,
            en: enUrl,
          },
        },
      };
    });
  };

  return [...buildSitemap("fr"), ...buildSitemap("en")];
}
