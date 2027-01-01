// ==========================================================
// FEDPAWA — SOURCE UNIQUE DES TARIFS (catalogue officiel)
//
// Référence : GRILLE FEDPAWA.pdf — « Grille Tarifaire Officielle »
// FEDPAWA CORPORATE SOLUTIONS SARL (2026-12). Le document distingue
// systématiquement :
//   1. les HONORAIRES FEDPAWA (frais de service du cabinet) ;
//   2. les FRAIS ADMINISTRATIFS officiels (frais administratifs &
//      timbres, tarif IGS annuel, taxes OAPI) — facturés au coût réel.
// Toute modification de prix se fait ICI et uniquement ici.
// Consommateurs : GeneriqueFormulaire, espace-client, specs JSON
// (via appliquerTarifsSurSpec), pages vitrine, SEO JSON-LD.
// Miroirs backend : PACKS_SERVER (SouscriptionController) et
// FraisAdminService (dépôt fedpawa-api).
// ==========================================================

export interface TarifPack {
  id: string;
  label: string;
  prixFCFA: number;
  /** Référence USD indicative (gamme internationale uniquement). */
  usd: number | null;
}

/** Domiciliation — 6 packs, gamme nationale + internationale. */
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

/* ==========================================================
   1. CRÉATION / TRANSFORMATION / RESTRUCTURATION D'ENTREPRISES
   ========================================================== */

/** Frais administratifs & timbres officiels (CFCE + enregistrement)
 *  pour les créations sous seing privé : SARL pluripersonnelle
 *  (capital ≤ 1 000 000) et SARLU. */
export const FRAIS_ADMIN_CREATION = {
  fraisAdministratifsFCFA: 110000,
  timbresMinFCFA: 20000,
  libelle: "Frais administratifs & timbres (CFCE + enregistrement)",
  detail: "110 000 FCFA + timbres (min. 20 000 FCFA)",
} as const;

export const TARIF_CREATION = {
  packCode: "creation-standard",
  prixFCFA: 100000,
  note: "Frais FEDPAWA. Les frais administratifs & timbres (110 000 FCFA + timbres) sont des frais officiels facturés au coût réel.",
} as const;

/** Établissement (Nom propre) — forfait TOUT INCLUS (mandat 2027-01) :
 *  90 000 FCFA couvre les honoraires FEDPAWA ET les frais administratifs. */
export const TARIF_CREATION_ETABLISSEMENT = {
  packCode: "creation-etablissement",
  prixFCFA: 90000,
  note: "Honoraires FEDPAWA et frais administratifs inclus — tout est couvert par ce forfait.",
} as const;

/** Actes relevant d'un DEVIS PERSONNALISÉ (acte notarié obligatoire). */
export const CREATION_SUR_DEVIS: {
  valeurFormeJuridique: RegExp;
  criteres: string;
}[] = [
  {
    valeurFormeJuridique: /^(SAS|SASU|SA\b|Société Anonyme)/i,
    criteres: "forme juridique SA / SAS (acte notarié obligatoire)",
  },
];

/** Formes juridiques traitées au forfait (acte sous seing privé). */
export const CREATION_FORFAIT_FORMES = ["SARL", "SARLU"] as const;

/* ==========================================================
   2. CONSEIL JURIDIQUE & SUIVI FISCAL — barème IGS en 10 classes
   ========================================================== */

export interface ClasseIgs {
  classe: string;
  caMin: number | null;
  caMax: number | null;
  /** Tarif IGS annuel officiel (FCFA) — payable à la DGI. */
  tarifIgsAnnuelFCFA: number;
  /** Honoraires FEDPAWA par mois (FCFA). */
  honorairesMoisFCFA: number;
}

/** Barème IGS en 10 classes (art. C40 LPF) + Régime du Réel.
 *  `caMax = null` signifie « et plus ». */
export const GRILLE_IGS: ClasseIgs[] = [
  { classe: "Classe 1", caMin: 0, caMax: 499999, tarifIgsAnnuelFCFA: 20000, honorairesMoisFCFA: 35000 },
  { classe: "Classe 2", caMin: 500000, caMax: 999999, tarifIgsAnnuelFCFA: 30000, honorairesMoisFCFA: 35000 },
  { classe: "Classe 3", caMin: 1000000, caMax: 1499999, tarifIgsAnnuelFCFA: 40000, honorairesMoisFCFA: 35000 },
  { classe: "Classe 4", caMin: 1500000, caMax: 1999999, tarifIgsAnnuelFCFA: 50000, honorairesMoisFCFA: 35000 },
  { classe: "Classe 5", caMin: 2000000, caMax: 2499999, tarifIgsAnnuelFCFA: 60000, honorairesMoisFCFA: 35000 },
  { classe: "Classe 6", caMin: 2500000, caMax: 4999999, tarifIgsAnnuelFCFA: 150000, honorairesMoisFCFA: 35000 },
  { classe: "Classe 7", caMin: 5000000, caMax: 9999999, tarifIgsAnnuelFCFA: 300000, honorairesMoisFCFA: 35000 },
  { classe: "Classe 8", caMin: 10000000, caMax: 19999999, tarifIgsAnnuelFCFA: 500000, honorairesMoisFCFA: 50000 },
  { classe: "Classe 9", caMin: 20000000, caMax: 29999999, tarifIgsAnnuelFCFA: 1000000, honorairesMoisFCFA: 50000 },
  { classe: "Classe 10", caMin: 30000000, caMax: 49999999, tarifIgsAnnuelFCFA: 2000000, honorairesMoisFCFA: 75000 },
];

export const TARIF_FISCALITE = {
  simplifie: {
    packCode: "fiscalite-simplifie",
    label: "Forfait Starter — IGS Classes 1 à 7",
    prixFCFA: 35000,
    aPartirDe: true,
    note: "Forfait Starter (IGS classes 1 à 7) — 35 000 FCFA / mois. Le Tarif IGS annuel est un frais officiel payé à la DGI.",
  },
  cls89: {
    packCode: "fiscalite-cls8-9",
    label: "Forfait Pro — IGS Classes 8 et 9",
    prixFCFA: 50000,
    note: "Forfait Pro (IGS classes 8 et 9, CA annuel de 10 à 30 M FCFA) — 50 000 FCFA / mois. Le Tarif IGS annuel est un frais officiel payé à la DGI.",
  },
  cls10: {
    packCode: "fiscalite-cls10",
    label: "Forfait Premium — IGS Classe 10",
    prixFCFA: 75000,
    note: "Forfait Premium (IGS classe 10, CA annuel de 30 à 50 M FCFA) — 75 000 FCFA / mois. Le Tarif IGS annuel est un frais officiel payé à la DGI.",
  },
  reel: {
    packCode: "fiscalite-reel",
    label: "Régime du Réel / Corporate",
    prixFCFA: 0,
    surDevis: true,
    note: "Régime du Réel (CA ≥ 50 000 000 FCFA : IS / TVA / Patente) — sur devis personnalisé.",
  },
} as const;

/** Classe IGS correspondant à un chiffre d'affaires annuel HT (FCFA). */
export function classeIgsPourCa(ca: number | null | undefined): ClasseIgs | null {
  if (ca == null || Number.isNaN(ca)) return null;
  return GRILLE_IGS.find((c) => ca >= (c.caMin ?? 0) && (c.caMax == null || ca <= c.caMax)) ?? null;
}

/* ==========================================================
   3. PROPRIÉTÉ INTELLECTUELLE OAPI — par type de titre
   ========================================================== */

export interface TarifOapiType {
  /** Code pack backend (miroir PACKS_SERVER). */
  packCode: string;
  /** Libellé métier du type d'actif (option du formulaire). */
  typeActif: string;
  /** Frais administratifs officiels OAPI (FCFA) — null = SUR DEVIS. */
  fraisAdminOapiFCFA: number | null;
  /** Supplément officiel par classe de Nice supplémentaire (marques). */
  supplementParClasseFCFA: number | null;
  /** Honoraires FEDPAWA (FCFA) — null = SUR DEVIS PERSONNALISÉ. */
  honorairesFCFA: number | null;
}

export const TARIFS_OAPI_TYPES: TarifOapiType[] = [
  { packCode: "oapi-brevets", typeActif: "Invention (brevet)", fraisAdminOapiFCFA: null, supplementParClasseFCFA: null, honorairesFCFA: null },
  { packCode: "oapi-modele-utilite", typeActif: "Modèle d'utilité", fraisAdminOapiFCFA: 115000, supplementParClasseFCFA: null, honorairesFCFA: 200000 },
  { packCode: "oapi-marque", typeActif: "Marque", fraisAdminOapiFCFA: 350000, supplementParClasseFCFA: 75000, honorairesFCFA: 350000 },
  { packCode: "oapi-nom-commercial", typeActif: "Nom commercial", fraisAdminOapiFCFA: 60000, supplementParClasseFCFA: null, honorairesFCFA: 200000 },
  { packCode: "oapi-droits-auteur", typeActif: "Droit d'auteur (logiciel & application)", fraisAdminOapiFCFA: 50000, supplementParClasseFCFA: null, honorairesFCFA: 360000 },
  { packCode: "oapi-dessins-modeles", typeActif: "Dessin et modèle esthétique", fraisAdminOapiFCFA: 30000, supplementParClasseFCFA: null, honorairesFCFA: 200000 },
  { packCode: "oapi-indications-geographiques", typeActif: "Indication géographique", fraisAdminOapiFCFA: 150000, supplementParClasseFCFA: null, honorairesFCFA: 300000 },
  { packCode: "oapi-obtentions-vegetales", typeActif: "Obtention végétale", fraisAdminOapiFCFA: 250000, supplementParClasseFCFA: null, honorairesFCFA: 500000 },
];

export const TARIF_OAPI = {
  packCode: "oapi-marque",
  min: 200000,
  max: 500000,
  surDevis: false,
  note: "Honoraires FEDPAWA de 200 000 à 500 000 FCFA selon le type de titre. Les taxes officielles OAPI (30 000 à 350 000 FCFA selon le titre, + 75 000 FCFA par classe de Nice supplémentaire pour les marques) sont des frais administratifs officiels.",
} as const;

/** Tarif OAPI d'un type d'actif du formulaire (null si inconnu). */
export function tarifOapiPourType(typeActif: string | null | undefined): TarifOapiType | null {
  if (!typeActif) return null;
  const norm = (s: string) => s.toLowerCase().replace(/[\s\u00a0]+/g, " ").trim();
  const v = norm(typeActif);
  return (
    TARIFS_OAPI_TYPES.find((t) => norm(t.typeActif) === v) ??
    TARIFS_OAPI_TYPES.find(
      (t) => v.includes(norm(t.typeActif).split(" (")[0]) || norm(t.typeActif).includes(v.split(" (")[0]),
    ) ??
    null
  );
}

/* ==========================================================
   4. RÉDACTION DE CONTRATS & AUDITS JURIDIQUES — forfaits
   ========================================================== */

export interface ForfaitContrat {
  /** Code pack backend (miroir PACKS_SERVER). */
  packCode: string;
  /** Libellé de l'acte (option du formulaire). */
  acte: string;
  honorairesFCFA: number;
  categorie: "standard" | "complexe" | "audit";
}

/** A. Forfaits actes standards (50 000 – 150 000 FCFA). */
export const FORFAITS_CONTRATS: ForfaitContrat[] = [
  { packCode: "contrats-garantie-cautionnement", acte: "Engagement de garantie / cautionnement simple", honorairesFCFA: 50000, categorie: "standard" },
  { packCode: "contrats-mandat-procuration", acte: "Contrat de mandat / procuration", honorairesFCFA: 50000, categorie: "standard" },
  { packCode: "contrats-avenant", acte: "Avenant simple à un contrat existant", honorairesFCFA: 60000, categorie: "standard" },
  { packCode: "contrats-nda", acte: "Accord de confidentialité (NDA)", honorairesFCFA: 65000, categorie: "standard" },
  { packCode: "contrats-travail", acte: "Contrat de travail (CDD / CDI / essai)", honorairesFCFA: 85000, categorie: "standard" },
  { packCode: "contrats-prestation-simple", acte: "Contrat de prestation de services simple", honorairesFCFA: 100000, categorie: "standard" },
  { packCode: "contrats-cgv-cgu", acte: "Conditions Générales de Vente / d'Utilisation (CGV / CGU)", honorairesFCFA: 135000, categorie: "standard" },
  { packCode: "contrats-bail", acte: "Bail commercial ou d'habitation standard", honorairesFCFA: 150000, categorie: "standard" },
  { packCode: "contrats-location-gerance", acte: "Contrat de location-gérance / mise à disposition de flotte", honorairesFCFA: 220000, categorie: "complexe" },
  { packCode: "contrats-sous-traitance", acte: "Contrat de sous-traitance / marché de travaux", honorairesFCFA: 250000, categorie: "complexe" },
  { packCode: "contrats-informatique", acte: "Contrat informatique / licence logicielle / SLA", honorairesFCFA: 300000, categorie: "complexe" },
  { packCode: "contrats-distribution-franchise", acte: "Contrat de distribution, franchise ou agence commerciale", honorairesFCFA: 350000, categorie: "complexe" },
  { packCode: "contrats-cession-fonds", acte: "Cession de fonds de commerce / parts sociales (hors notaire)", honorairesFCFA: 420000, categorie: "complexe" },
  { packCode: "contrats-partenariat-jv", acte: "Contrat de partenariat / joint-venture / consortium", honorairesFCFA: 450000, categorie: "complexe" },
  { packCode: "contrats-pacte-associes", acte: "Pacte d'associés / convention d'actionnaires", honorairesFCFA: 500000, categorie: "complexe" },
];

/** C. Audits juridiques de tiers — sur devis personnalisé. */
export const AUDITS_SUR_DEVIS: { packCode: string; acte: string }[] = [
  { packCode: "contrats-audit-pi", acte: "Audit de propriété intellectuelle / actifs immatériels" },
  { packCode: "contrats-audit-ohada", acte: "Audit de conformité OHADA & gouvernance" },
  { packCode: "contrats-audit-social", acte: "Audit social & conformité Code du travail" },
  { packCode: "contrats-audit-portfolio", acte: "Audit contractuel de portefeuille" },
  { packCode: "contrats-audit-dd", acte: "Audit d'acquisition / due diligence juridique" },
];

export const TARIF_CONTRATS = {
  standard: {
    packCode: "contrats-standard",
    prixFCFA: 50000,
    min: 50000,
    max: 150000,
    note: "Forfaits actes standards — de 50 000 à 150 000 FCFA (garantie, mandat, avenant, NDA, contrat de travail, prestation simple, CGV/CGU, bail).",
  },
  complexe: {
    packCode: "contrats-complexe",
    prixFCFA: 150000,
    min: 150000,
    max: 500000,
    note: "Forfaits actes complexes — de 150 000 à 500 000 FCFA (location-gérance, sous-traitance, informatique, distribution/franchise, cession de fonds, joint-venture, pacte d'associés).",
  },
  audit: {
    packCode: "contrats-audit",
    prixFCFA: 0,
    surDevis: true,
    note: "Audits juridiques de tiers — sur devis personnalisé.",
  },
} as const;

/** Forfait d'un acte sélectionné (null si inconnu → sur devis). */
export function forfaitPourActe(acte: string | null | undefined): ForfaitContrat | null {
  if (!acte) return null;
  const norm = (s: string) => s.toLowerCase().replace(/[\s\u00a0]+/g, " ").trim();
  const v = norm(acte);
  return FORFAITS_CONTRATS.find((f) => norm(f.acte) === v) ?? null;
}

/* ==========================================================
   GRILLE PLATE (miroir backend PACKS_SERVER)
   ========================================================== */

export const TARIFS_GRILLE: Record<string, number> = {
  ...PACKS_DOMICILIATION,
  [TARIF_CREATION.packCode]: TARIF_CREATION.prixFCFA,
  [TARIF_CREATION_ETABLISSEMENT.packCode]: TARIF_CREATION_ETABLISSEMENT.prixFCFA,
  [TARIF_FISCALITE.simplifie.packCode]: TARIF_FISCALITE.simplifie.prixFCFA,
  [TARIF_FISCALITE.cls89.packCode]: TARIF_FISCALITE.cls89.prixFCFA,
  [TARIF_FISCALITE.cls10.packCode]: TARIF_FISCALITE.cls10.prixFCFA,
  [TARIF_FISCALITE.reel.packCode]: TARIF_FISCALITE.reel.prixFCFA,
  [TARIF_CONTRATS.standard.packCode]: TARIF_CONTRATS.standard.prixFCFA,
  [TARIF_CONTRATS.complexe.packCode]: TARIF_CONTRATS.complexe.prixFCFA,
  [TARIF_CONTRATS.audit.packCode]: TARIF_CONTRATS.audit.prixFCFA,
  "contrats-autre": 0,
  ...Object.fromEntries(TARIFS_OAPI_TYPES.map((t) => [t.packCode, t.honorairesFCFA ?? 0])),
  ...Object.fromEntries(FORFAITS_CONTRATS.map((f) => [f.packCode, f.honorairesFCFA])),
  ...Object.fromEntries(AUDITS_SUR_DEVIS.map((a) => [a.packCode, 0])),
};

/** Packs à prix 0 = devis personnalisé (jamais de Campay silencieux à 0). */
export const PACKS_SUR_DEVIS: string[] = [
  TARIF_FISCALITE.reel.packCode,
  TARIF_CONTRATS.audit.packCode,
  ...AUDITS_SUR_DEVIS.map((a) => a.packCode),
  "oapi-brevets",
  "creation-devis",
  "contrats-autre",
];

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

  // 4. Options porteuses de prix (OAPI : type d'actif ; contrats : acte).
  for (const step of spec2.steps ?? []) {
    const patchOptions = (opts: any[]) => {
      for (const o of opts ?? []) {
        if (o?.packCode && o.packCode in grille) {
          const prix = grille[o.packCode];
          o.prixFCFA = prix;
          o.surDevis = PACKS_SUR_DEVIS.includes(o.packCode);
        }
      }
    };
    patchOptions(step?.fields?.flatMap((f: any) => f.options ?? []).map((o: any) => (typeof o === "object" ? o : { value: o })) ?? []);
    patchOptions(step?.radios ?? []);
    patchOptions(step?.selects ?? []);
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
