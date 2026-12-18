// ==========================================================
// FEDPAWA — Solutions Métiers (pages sectorielles, inspirées
// des « Industry Solutions » d'OSI Offices). Source unique des
// 8 secteurs : menu déroulant desktop, menu mobile OSI et pages
// /solutions/[slug].
// ==========================================================

export interface SolutionSector {
  slug: string;
  icon: string;
  fr: { label: string; tagline: string };
  en: { label: string; tagline: string };
}

export const SOLUTION_SECTORS: SolutionSector[] = [
  {
    slug: "mental-health",
    icon: "check",
    fr: { label: "Santé Mentale & Bien-être", tagline: "Praticiens, psychologues, cabinets de thérapie" },
    en: { label: "Mental Health Practitioners", tagline: "Therapists, psychologists, private practices" },
  },
  {
    slug: "juristes",
    icon: "shield",
    fr: { label: "Juristes & Avocats", tagline: "Cabinets d'avocats, notaires, consultants juridiques" },
    en: { label: "Legal Professionals", tagline: "Law firms, notaries, legal consultants" },
  },
  {
    slug: "associations",
    icon: "user",
    fr: { label: "Associations & ONG", tagline: "ONG locales et internationales, projets, coopération" },
    en: { label: "Nonprofits & Associations", tagline: "Local and international NGOs, projects, cooperation" },
  },
  {
    slug: "consultants",
    icon: "file",
    fr: { label: "Consultants & Indépendants", tagline: "Freelances, experts, formateurs, coachs" },
    en: { label: "Consultants", tagline: "Freelancers, experts, trainers, coaches" },
  },
  {
    slug: "commercants",
    icon: "coins",
    fr: { label: "Commerçants & PME", tagline: "Négoce, distribution, retail et PME en croissance" },
    en: { label: "Merchants & SMEs", tagline: "Trade, distribution, retail and growing SMEs" },
  },
  {
    slug: "startups",
    icon: "rocket",
    fr: { label: "Startups & Entrepreneurs", tagline: "Jeunes pousses, fondateurs, premiers clients" },
    en: { label: "Startups & Founders", tagline: "Young companies, founders, first customers" },
  },
  {
    slug: "marches-publics",
    icon: "building",
    fr: { label: "Marchés Publics & Grands Comptes", tagline: "Appels d'offres, donneurs d'ordre, entreprises B2B" },
    en: { label: "Public Tenders & Large Accounts", tagline: "Tenders, major clients, B2B companies" },
  },
  {
    slug: "remote",
    icon: "globe",
    fr: { label: "Télétravail & Nomades Numériques", tagline: "Travailleurs à distance, diaspora, freelances internationaux" },
    en: { label: "Remote Workers & Digital Nomads", tagline: "Remote workers, diaspora, international freelancers" },
  },
];

export function getSectors(locale: "fr" | "en" = "fr") {
  return SOLUTION_SECTORS.map((s) => ({
    slug: s.slug,
    icon: s.icon,
    label: s[locale].label,
    tagline: s[locale].tagline,
  }));
}

export function solutionHref(locale: "fr" | "en", slug: string): string {
  return locale === "en" ? `/en/solutions/${slug}` : `/solutions/${slug}`;
}

export function getSolutionsI18n(locale: "fr" | "en") {
  return locale === "en"
    ? { menu: "Industry Solutions", all: "All industry solutions →", title: "Solutions by industry" }
    : { menu: "Solutions Métiers", all: "Toutes les solutions métiers →", title: "Solutions par métier" };
}
