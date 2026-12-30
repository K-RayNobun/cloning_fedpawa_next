// ==========================================================
// FEDPAWA — routes internes (vague A : squelette partagé)
// Les pages PHP deviennent des routes Next sans extension :
// index.php → "/", domiciliation.php → "/domiciliation", etc.
// FR = racine, EN = miroir sous /en.
// ==========================================================

export interface RouteMap {
  home: string;
  domiciliation: string;
  creationEntreprise: string;
  fiscalite: string;
  oapi: string;
  contrats: string;
  publications: string;
  notifications: string;
  aboutUs: string;
  contact: string;
  cgu: string;
  privacy: string;
  auth: string;
  forgotPassword: string;
  souscription: string;
  tunnel: string;
  espaceClient: string;
  adminDashboard: string;
  adminDocument: string;
  verificationEmail: string;
  paymentLink: (token: string) => string;
  signatureLink: (token: string) => string;
  profils: string;
  nosServices: string;
  temoignages: string;
  faq: string;
  tutoriels: string;
  tutorielService: (service: string) => string;
}

/** Routes FR (racine). */
export const frRoutes: RouteMap = {
  home: "/",
  domiciliation: "/domiciliation",
  creationEntreprise: "/creation-entreprise",
  fiscalite: "/fiscalite",
  oapi: "/oapi",
  contrats: "/contrats",
  publications: "/publications",
  notifications: "/notifications",
  aboutUs: "/qui-sommes-nous",
  contact: "/contact",
  cgu: "/cgu",
  privacy: "/politique-confidentialite",
  auth: "/authentification",
  forgotPassword: "/mot-de-passe-oublie",
  souscription: "/souscription/domiciliation",
  tunnel: "/tunnel-souscription",
  espaceClient: "/espace-client",
  adminDashboard: "/admin-dashboard",
  adminDocument: "/admin-document",
  verificationEmail: "/verification-email",
  paymentLink: (token: string) => `/souscription-nouveau-flux/paiement/${token}`,
  signatureLink: (token: string) => `/souscription-nouveau-flux/signature/${token}`,
  profils: "/profils",
  nosServices: "/nos-services",
  temoignages: "/temoignages",
  faq: "/faq",
  tutoriels: "/tutoriels",
  tutorielService: (service: string) => `/tutoriels/${service}`,
};

/** Routes EN (miroir sous /en). */
export const enRoutes: RouteMap = {
  ...frRoutes,
  home: "/en",
  domiciliation: "/en/domiciliation",
  creationEntreprise: "/en/creation-entreprise",
  fiscalite: "/en/fiscalite",
  oapi: "/en/oapi",
  contrats: "/en/contrats",
  publications: "/en/publications",
  notifications: "/en/notifications",
  aboutUs: "/en/qui-sommes-nous",
  contact: "/en/contact",
  cgu: "/en/cgu",
  privacy: "/en/politique-confidentialite",
  auth: "/en/authentification",
  forgotPassword: "/en/mot-de-passe-oublie",
  souscription: "/en/souscription/domiciliation",
  tunnel: "/en/tunnel-souscription",
  espaceClient: "/en/espace-client",
  adminDashboard: "/en/admin-dashboard",
  adminDocument: "/en/admin-document",
  verificationEmail: "/en/verification-email",
  paymentLink: (token: string) => `/en/souscription-nouveau-flux/paiement/${token}`,
  signatureLink: (token: string) => `/en/souscription-nouveau-flux/signature/${token}`,
  profils: "/en/profils",
  nosServices: "/en/nos-services",
  temoignages: "/en/temoignages",
  faq: "/en/faq",
  tutoriels: "/en/tutoriels",
  tutorielService: (service: string) => `/en/tutoriels/${service}`,
};

/** Routes pour une locale. */
export type Locale = "fr" | "en";

export function routesFor(locale: "fr" | "en"): RouteMap {
  return locale === "en" ? enRoutes : frRoutes;
}

/**
 * Garde anti open-redirect pour ?next= (audit #3, P0).
 * Parité auth.js source (regex .php|.html) transposée routes Next :
 * n'accepte QUE un chemin interne — commence par « / » unique,
 * jamais « // » (protocol-relative), jamais http(s)/protocole,
 * pas de backslash (équiv. « / » côté navigateur).
 */
export function isSafeNextPath(next: string | null | undefined): next is string {
  if (!next) return false;
  return /^\/(?!\/)[^\\]*$/.test(next);
}

// ==========================================================
// Changement de langue — page miroir (parité main.js source
// l.147-153 : switchLanguage conserve la page courante,
// FR: /page ↔ EN: /en/page). Table de correspondance explicite
// (équivalent du « file.split('/').pop() » PHP→Next sans .php).
// ==========================================================

/** Segments partagés FR↔EN (identiques dans les deux locales). */
const MIRROR_SEGMENTS = [
  "domiciliation",
  "creation-entreprise",
  "fiscalite",
  "oapi",
  "contrats",
  "publications",
  "notifications",
  "qui-sommes-nous",
  "contact",
  "cgu",
  "politique-confidentialite",
  "authentification",
  "mot-de-passe-oublie",
  "souscription-domiciliation",
  "tunnel-souscription",
  "espace-client",
  "admin-dashboard",
  "admin-document",
  "verification-email",
  "profils",
  "nos-services",
  "temoignages",
  "faq",
  "tutoriels",
  // M22 (audit 2026-12-27) : pages miroir existantes sous /en mais
  // absentes de la table — la bascule de langue y renvoyait à l'accueil.
  "client",
  "conseil-juridique-fiscal",
  "protection-oapi",
  "redaction-contrats",
  "solutions",
  "espace-admin",
] as const;

/**
 * M22 (audit 2026-12-27) : sous-arbres ENTIÈREMENT mirrorés sous /en/
 * (parité vérifiée arborescence par arborescence) — la bascule de
 * langue conserve la page courante, y compris ses sous-chemins
 * (tunnels de souscription, espace client, back-office admin) au
 * lieu de rejeter l'utilisateur vers l'accueil.
 */
const MIRROR_TREES = ["souscription", "espace-client", "admin"] as const;

/**
 * Sous-arbres PARTIELLEMENT mirrorés : seule la partie listée existe
 * sous /en (le reste — pages fonctionnelles à jeton non traduites —
 * retombe sur l'accueil de la locale cible).
 */
const PARTIAL_MIRROR_TREES: Record<string, readonly string[]> = {
  // /en/souscription-nouveau-flux/signature existe ; /paiement/{token} (lien
  // e-mail) n'a pas de miroir EN.
  "souscription-nouveau-flux": ["signature"],
};

/**
 * Calcule l'href de la page jumelle (FR↔EN) depuis le pathname
 * courant. `/` ↔ `/en` ; `/fiscalite` ↔ `/en/fiscalite` ;
 * `/souscription/oapi` ↔ `/en/souscription/oapi` (arbre mirroré).
 * Fallback : accueil de la locale cible (comportement source :
 * page inconnue → index de l'autre langue).
 */
export function mirrorHref(pathname: string, locale: "fr" | "en"): string {
  const clean = pathname.split("?")[0].split("#")[0];
  const segments = clean.split("/").filter(Boolean);
  const isEn = segments[0] === "en";
  const rest = isEn ? segments.slice(1) : segments;

  // Racine : `/` ↔ `/en`
  if (rest.length === 0) return locale === "en" ? "/en" : "/";

  const first = rest[0];
  const sub = rest.slice(1); // sous-chemin éventuel
  const prefix = locale === "en" ? "/en" : "";

  // Page mappée : conserve la page courante
  if (MIRROR_SEGMENTS.includes(first as (typeof MIRROR_SEGMENTS)[number])) {
    return `${prefix}/${rest.join("/")}`;
  }

  // M22 : arbre entièrement mirroré — conserve la page ET son sous-chemin.
  if ((MIRROR_TREES as readonly string[]).includes(first)) {
    return `${prefix}/${rest.join("/")}`;
  }

  // M22 : arbre partiellement mirroré — seul le sous-chemin listé
  // possède un miroir EN.
  const partial = PARTIAL_MIRROR_TREES[first];
  if (partial && sub.length > 0 && partial.includes(sub[0])) {
    return `${prefix}/${rest.join("/")}`;
  }

  // Page inconnue (404, routes dynamiques…) → accueil (parité source)
  return locale === "en" ? "/en" : "/";
}

/** URL absolue de production (canonical/hreflang) — source unique : lib/seo.ts. */
export { SITE_URL } from "./seo";

/**
 * Route de la page dédiée à un service (présentation complète + tarifs,
 * issues de la vague B : /domiciliation, /creation-entreprise, /fiscalite,
 * /oapi, /contrats). Les pages d'agrégation (/nos-services) et le menu
 * pointent vers ces pages pour rendre chaque offre accessible directement.
 * Retourne null si le slug ne correspond pas à une page dédiée.
 */
export function dedicatedServiceRoute(
  routes: RouteMap,
  slug: string,
): string | null {
  const map: Record<string, string> = {
    domiciliation: routes.domiciliation,
    creation: routes.creationEntreprise,
    fiscalite: routes.fiscalite,
    oapi: routes.oapi,
    contrats: routes.contrats,
  };
  return map[slug] ?? null;
}

/** Toutes les routes services dédiées (FR ou EN selon la locale). */
export function dedicatedServiceRoutes(routes: RouteMap): string[] {
  return Object.values({
    domiciliation: routes.domiciliation,
    creation: routes.creationEntreprise,
    fiscalite: routes.fiscalite,
    oapi: routes.oapi,
    contrats: routes.contrats,
  });
}

/**
 * Parcours de souscription par service et par locale.
 * FR et EN → formulaires génériques /souscription/<service> (specs JSON,
 * miroirs EN existants sous /en/souscription/*). Audit 2026-12-24 : l'ancien
 * renvoi EN de la domiciliation vers /en/souscription-domiciliation (flux
 * signature/paiement SANS formulaire) bloquait le parcours anglophone.
 */
export function souscriptionHref(
  locale: "fr" | "en",
  slug: "domiciliation" | "creation" | "fiscalite" | "oapi" | "contrats",
): string {
  if (locale === "en") {
    switch (slug) {
      case "domiciliation":
        return "/en/souscription/domiciliation";
      case "creation":
        return "/en/creation-entreprise/souscription";
      case "fiscalite":
        return "/en/conseil-juridique-fiscal/souscription";
      case "oapi":
        return "/en/protection-oapi/souscription";
      case "contrats":
        return "/en/redaction-contrats/souscription";
    }
  }
  switch (slug) {
    case "domiciliation":
      return "/souscription/domiciliation";
    case "creation":
      return "/souscription/creation-entreprise";
    case "fiscalite":
      return "/souscription/conseil-fiscal";
    case "oapi":
      return "/souscription/oapi";
    case "contrats":
      return "/souscription/contrats";
  }
}
