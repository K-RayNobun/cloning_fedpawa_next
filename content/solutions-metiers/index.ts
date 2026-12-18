// ==========================================================
// FEDPAWA — Index des contenus « Solutions Métiers ».
// Chaque secteur expose { fr, en } : deux objets SectorContent.
// ==========================================================

import { juristesFR, juristesEN } from "./sectors/juristes";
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
  juristes: { fr: juristesFR, en: juristesEN },
};

export function getSectorContent(slug: string, locale: "fr" | "en" = "fr"): SectorContent | null {
  const bundle = SECTOR_CONTENT[slug];
  if (!bundle) return null;
  return locale === "en" ? bundle.en : bundle.fr;
}
