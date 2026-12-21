// ==========================================================
// FEDPAWA — SOURCE UNIQUE DES TARIFS (catalogue officiel)
//
// Référence : PROJECT FEDPAWA.docx (tarifs réels FEDPAWA, 2026-12).
// Toute modification de prix se fait ICI et uniquement ici.
// Consommateurs : plans.ts (souscription + tunnel), espace-client,
// specs JSON du formulaire générique (via appliquerTarifsSurSpec),
// i18n pages, SEO JSON-LD, calculateur d'estimation.
// Miroir backend : config/tarifs.php (dépôt fedpawa-api).
// ==========================================================

export interface TarifPack {
  id: string;
  label: string;
  prixFCFA: number;
  /** Référence USD indicative (gamme internationale uniquement). */
  usd: number | null;
}

/** Domiciliation — 6 packs, gammen nationale + internationale. */
export const TARIFS_DOMICILIATION: TarifPack[] = [
  // Gamme nationale (grille officielle « FEDPAWA CORPORATE SOLUTIONS SARL »)
  { id: "national-essential", label: "Pack ESSENTIAL", prixFCFA: 25000, usd: null },
  { id: "national-business", label: "Pack BUSINESS", prixFCFA: 45000, usd: null },
  { id: "national-premium", label: "Pack PREMIUM", prixFCFA: 75000, usd: null },
  // Gamme internationale
  { id: "international-essential", label: "ESSENTIAL DIGITAL", prixFCFA: 50000, usd: 88 },
  { id: "international-business", label: "BUSINESS VIRTUAL", prixFCFA: 110000, usd: 180 },
  { id: "international-premium", label: "PREMIUM EXECUTIVE", prixFCFA: 175000, usd: 290 },
];

/** Grille plate id -> prix mensuel FCFA (miroir du PHP config('tarifs.packs')). */
export const PACKS_DOMICILIATION: Record<string, number> = Object.fromEntries(
  TARIFS_DOMICILIATION.map((p) => [p.id, p.prixFCFA])
);

export const TARIF_CREATION = {
  packCode: "creation-standard",
  prixFCFA: 100000,
  note: "Frais FEDPAWA. Les frais de notaire, les taxes légales d'enregistrement, les droits de timbre et les débours officiels sont facturés au coût réel, sur présentation des justificatifs.",
} as const;

export const TARIF_FISCALITE = {
  simplifie: {
    packCode: "fiscalite-simplifie",
    prixFCFA: 35000,
    aPartirDe: true,
    note: "Forfait Régime Simplifié — à partir de 35 000 FCFA / mois. Inclut la veille réglementaire permanente.",
  },
  reel: {
    packCode: "fiscalite-reel",
    prixFCFA: 0,
    surDevis: true,
    note: "Forfait Régime du Réel / Corporate — sur devis personnalisé. Calibré pour les grandes structures et les entreprises à fort volume de transactions.",
  },
} as const;

export const TARIF_OAPI = {
  packCode: "oapi-standard",
  min: 200000,
  max: 900000,
  surDevis: false,
  note: "Forfait Protect Brand & Tech — de 200 000 à 900 000 FCFA / dossier. Les taxes officielles OAPI, la recherche d'antériorité complète et les frais de publication sont facturés au coût réel.",
} as const;

export const TARIF_CONTRATS = {
  standard: {
    packCode: "contrats-standard",
    prixFCFA: 50000,
    min: 50000,
    max: 150000,
    note: "Forfait Acte Standard — de 50 000 à 150 000 FCFA HT (contrat de travail, NDA, avenant, LOI).",
  },
  complexe: {
    packCode: "contrats-complexe",
    prixFCFA: 150000,
    min: 150000,
    max: 500000,
    note: "Forfait Acte Complexe & Stratégique — de 150 000 à 500 000 FCFA HT (partenariat commercial, bail OHADA, distribution exclusive, sous-traitance international).",
  },
  audit: {
    packCode: "contrats-audit",
    prixFCFA: 0,
    surDevis: true,
    note: "Audit Juridique de Contrat Tiers — sur devis personnalisé.",
  },
} as const;

/** Grille plate tous services (id/alias -> prix mensuel FCFA), miroir backend. */
export const TARIFS_GRILLE: Record<string, number> = {
  ...PACKS_DOMICILIATION,
  [TARIF_CREATION.packCode]: TARIF_CREATION.prixFCFA,
  [TARIF_FISCALITE.simplifie.packCode]: TARIF_FISCALITE.simplifie.prixFCFA,
  [TARIF_FISCALITE.reel.packCode]: TARIF_FISCALITE.reel.prixFCFA,
  [TARIF_OAPI.packCode]: TARIF_OAPI.min,
  [TARIF_CONTRATS.standard.packCode]: TARIF_CONTRATS.standard.prixFCFA,
  [TARIF_CONTRATS.complexe.packCode]: TARIF_CONTRATS.complexe.prixFCFA,
  [TARIF_CONTRATS.audit.packCode]: TARIF_CONTRATS.audit.prixFCFA,
};

/** Alias legacy conservés pour compatibilité dossiers anciens (grille D6). */
export const TARIFS_ALIAS_LEGACY: Record<string, number> = {
  "national-basic": 20000,
  "national-pro": 35000,
};

/** Formate un montant FCFA « 20 000 FCFA » (espace insécable fine). */
export function fmtTarifFCFA(n: number): string {
  return n.toLocaleString("fr-FR").replace(/\u202f|\u00a0/g, " ") + " FCFA";
}

/**
 * Applique la source unique des tarifs sur un spec JSON du formulaire
 * générique. Les specs restent descriptifs (structure, libellés, features) ;
 * les prix proviennent TOUJOURS de ce module au chargement de la page.
 */
export function appliquerTarifsSurSpec<T extends Record<string, any>>(spec: T): T {
  const spec2: any = structuredClone(spec);

  // 1. Prix fixe du service (contrats, création).
  const grille = TARIFS_GRILLE as Record<string, number>;
  if (typeof spec2.priceFixedFCFA === "number") {
    const code = spec2.packCode ?? packCodeParService(spec2.serviceId);
    if (code && code in grille) {
      spec2.priceFixedFCFA = grille[code];
    }
  }

  // 2. Gammes + packs imbriqués (domiciliation, conseil fiscal).
  const patchPacks = (liste: any[]) => {
    for (const p of liste ?? []) {
      if (p?.id && p.id in grille) p.priceFCFA = grille[p.id];
    }
  };
  for (const g of spec2.gammes ?? []) patchPacks(g.packs);
  patchPacks(spec2.packs);

  // 3. packDetails (prix du récapitulatif / facture).
  for (const [id, detail] of Object.entries(spec2.packDetails ?? {})) {
    const ref = TARIFS_DOMICILIATION.find((p) => p.id === id);
    if (ref) {
      (detail as any).priceFCFA = ref.prixFCFA;
      (detail as any).usd = ref.usd;
    } else if (id in grille) {
      (detail as any).priceFCFA = grille[id];
    }
  }

  return spec2 as T;
}

/** Code pack backend par serviceId de spec (services à prix fixe). */
export function packCodeParService(serviceId: string): string | undefined {
  switch (serviceId) {
    case "creation-entreprise":
      return TARIF_CREATION.packCode;
    case "conseil-fiscal":
      return TARIF_FISCALITE.simplifie.packCode;
    case "contrats":
      return TARIF_CONTRATS.standard.packCode;
    case "oapi":
      return TARIF_OAPI.packCode;
    default:
      return undefined;
  }
}
