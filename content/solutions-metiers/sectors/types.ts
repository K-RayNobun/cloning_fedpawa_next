// ==========================================================
// FEDPAWA — Schéma de contenu d'une page Solutions Métiers.
// Les prix ne sont JAMAIS saisis ici : le template les calcule
// depuis la source unique lib/tarifs.ts.
// ==========================================================

export type SectorService =
  | "domiciliation"
  | "creation"
  | "fiscalite"
  | "oapi"
  | "contrats";

export type SectorAnim =
  | "timeline"
  | "stepper"
  | "beforeAfter"
  | "compare"
  | "counter"
  | "carousel"
  | "checklist"
  | "milestones";

export interface SectorContent {
  slug: string;
  anim: SectorAnim;
  hero: {
    kicker: string;
    title: string;
    lead: string;
    stats?: { value: number; suffix?: string; prefix?: string; label: string }[];
  };
  defis: { titre: string; texte: string }[];
  services: { service: SectorService; titre: string; texte: string }[];
  animSection: {
    titre: string;
    intro: string;
    // timeline : [titre, texte][] ; stepper : {titre, texte}[] ou [titre, texte][] ;
    // beforeAfter : before/after ; compare : {icon,label,sans,avec}[] ;
    // counter : {value, suffix?, prefix?, label}[] ;
    // checklist : checklistItems {titre,texte}[] ;
    // milestones : milestones {titre,texte,badge}[]
    steps?: unknown[];
    before?: { title: string; items: string[] };
    after?: { title: string; items: string[] };
    rows?: unknown[];
    counters?: { value: number; suffix?: string; prefix?: string; label: string }[];
    checklistItems?: { titre: string; texte: string }[];
    milestones?: { titre: string; texte: string; badge: string }[];
  };
  avantages: { titre: string; texte: string }[];
  temoignages: { badge: string; texte: string; auteur: string; contexte: string }[];
  faq: { q: string; a: string }[];
  cta: { titre: string; texte: string; bouton: string };
  /** SEO */
  metaTitle: string;
  metaDescription: string;
}

/** Version EN du même contenu (structuralement identique). */
export type SectorContentEn = Omit<SectorContent, "slug" | "anim">;
