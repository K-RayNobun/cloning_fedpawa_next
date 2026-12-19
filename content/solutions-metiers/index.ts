// ==========================================================
// FEDPAWA — Index des contenus « Solutions Métiers ».
// Chaque secteur expose { fr, en } : deux objets SectorContent.
// ==========================================================

import { juristesFR, juristesEN } from "./sectors/juristes";
import { mentalHealthFR, mentalHealthEN } from "./sectors/mental-health";
import { associationsFR, associationsEN } from "./sectors/associations";
import { consultantsFR, consultantsEN } from "./sectors/consultants";
import { commerantsFR, commerantsEN } from "./sectors/commercants";
import { startupsFR, startupsEN } from "./sectors/startups";
import { marchesPublicsFR, marchesPublicsEN } from "./sectors/marches-publics";
import { remoteFR, remoteEN } from "./sectors/remote";
import type { SectorContent } from "./sectors/types";

// Ré-export de l'annuaire des secteurs (content/solutions.ts) pour un
// point d'import unique pour les pages /solutions/*.
export { getSectors, getSolutionsI18n, solutionHref } from "@/content/solutions";
export type { SolutionSector } from "@/content/solutions";

export interface SectorBundle {
  fr: SectorContent;
  en: SectorContent;
}

export const SECTOR_CONTENT: Record<string, SectorBundle> = {
  "mental-health": { fr: mentalHealthFR, en: mentalHealthEN },
  juristes: { fr: juristesFR, en: juristesEN },
  associations: { fr: associationsFR, en: associationsEN },
  consultants: { fr: consultantsFR, en: consultantsEN },
  commercants: { fr: commerantsFR, en: commerantsEN },
  startups: { fr: startupsFR, en: startupsEN },
  "marches-publics": { fr: marchesPublicsFR, en: marchesPublicsEN },
  remote: { fr: remoteFR, en: remoteEN },
};

export function getSectorContent(slug: string, locale: "fr" | "en" = "fr"): SectorContent | null {
  const bundle = SECTOR_CONTENT[slug];
  if (!bundle) return null;
  return locale === "en" ? bundle.en : bundle.fr;
}
