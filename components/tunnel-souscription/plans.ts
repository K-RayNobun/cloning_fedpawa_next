// ==========================================================
// FEDPAWA — Tunnel de souscription : catalogue PLANS
// (exposé aussi via window.FP_PLANS).
// PRIX : SOURCE UNIQUE lib/tarifs.ts — ne pas ressaisir ici.
// price = 0 => « Sur devis » (pas de total numérique).
// ==========================================================

import {
  TARIFS_DOMICILIATION,
  TARIF_CREATION,
  TARIF_FISCALITE,
  TARIF_OAPI,
  TARIF_CONTRATS,
} from "@/lib/tarifs";

export type ServiceId =
  | "creation"
  | "oapi"
  | "fiscalite"
  | "contrats"
  | "domiciliation"
  | "recouvrement";

export interface Plan {
  labelKey: string;
  labelFr: string;
  labelEn: string;
  price: number;
  unit?: string;
  range?: string;
}

export const PLANS: Record<ServiceId, Record<string, Plan>> = {
  creation: {
    standard: {
      labelKey: "planCreationStandard",
      labelFr: "Formule Totale OHADA — Création & Légalisation",
      labelEn: "OHADA Full Package — Formation & Legalization",
      price: TARIF_CREATION.prixFCFA,
    },
  },
  oapi: {
    protect_brand: {
      labelKey: "planOapiBrand",
      labelFr: "Forfait Protect Brand & Tech",
      labelEn: "Protect Brand & Tech Package",
      price: TARIF_OAPI.min,
      range: `${TARIF_OAPI.min.toLocaleString("fr-FR").replace(/\u202f|\u00a0/g, " ")} – ${TARIF_OAPI.max.toLocaleString("fr-FR").replace(/\u202f|\u00a0/g, " ")} FCFA`,
    },
    anteriorite: {
      labelKey: "planOapiAnteriorite",
      labelFr: "Recherche d'Antériorité",
      labelEn: "Prior-Art Search",
      price: 0,
      range: "Au coût réel (sur devis)",
    },
    brevets: {
      labelKey: "planOapiBrevets",
      labelFr: "Brevets d'Invention",
      labelEn: "Invention Patents",
      price: 0,
      range: "Sur devis",
    },
  },
  fiscalite: {
    simplifie: {
      labelKey: "planFiscaliteSimplifie",
      labelFr: "Forfait Régime Simplifié",
      labelEn: "Simplified Regime Package",
      price: TARIF_FISCALITE.simplifie.prixFCFA,
      unit: "/ mois",
    },
    reel: {
      labelKey: "planFiscaliteReel",
      labelFr: "Régime du Réel / Corporate",
      labelEn: "Real Regime / Corporate",
      price: 0,
      range: "Sur devis",
    },
  },
  contrats: {
    standard: {
      labelKey: "planContratsStandard",
      labelFr: "Forfait Acte Standard",
      labelEn: "Standard Deed Package",
      price: TARIF_CONTRATS.standard.prixFCFA,
      range: `${TARIF_CONTRATS.standard.min.toLocaleString("fr-FR").replace(/\u202f|\u00a0/g, " ")} – ${TARIF_CONTRATS.standard.max.toLocaleString("fr-FR").replace(/\u202f|\u00a0/g, " ")} FCFA`,
    },
    complexe: {
      labelKey: "planContratsComplexe",
      labelFr: "Forfait Acte Complexe",
      labelEn: "Complex Deed Package",
      price: TARIF_CONTRATS.complexe.prixFCFA,
      range: `${TARIF_CONTRATS.complexe.min.toLocaleString("fr-FR").replace(/\u202f|\u00a0/g, " ")} – ${TARIF_CONTRATS.complexe.max.toLocaleString("fr-FR").replace(/\u202f|\u00a0/g, " ")} FCFA`,
    },
    audit: {
      labelKey: "planContratsAudit",
      labelFr: "Audit Juridique Tiers",
      labelEn: "Third-Party Legal Audit",
      price: 0,
      range: "Sur devis",
    },
  },
  domiciliation: Object.fromEntries(
    TARIFS_DOMICILIATION.map((p) => [
      p.id,
      {
        labelKey: "",
        labelFr: `${p.label} (${p.id.startsWith("national") ? "Nationale" : "Internationale"})`,
        labelEn: `${p.label} (${p.id.startsWith("national") ? "National" : "International"})`,
        price: p.prixFCFA,
        unit: "/ mois",
      },
    ])
  ) as Record<ServiceId, Record<string, Plan>>["domiciliation"],
  recouvrement: {
    succes: {
      labelKey: "planRecouvrementSucces",
      labelFr: "Commission sur créances recouvrées",
      labelEn: "Commission on recovered receivables",
      price: 0,
      range: "Sur devis",
    },
  },
};

/** Noms de services (SERVICE_NAMES). */
export const SERVICE_NAME_KEYS: Record<ServiceId, string> = {
  creation: "snCreation",
  oapi: "snOapi",
  fiscalite: "snFiscalite",
  contrats: "snContrats",
  domiciliation: "sumTitle",
  recouvrement: "snRecouvrement",
};

/** Options complémentaires étape 2 (data-name / data-price 0). */
export const OPTION_CARDS = [
  { nameFr: "Heures de bureau privé supplémentaires", nameEn: "Additional private office hours", titleKey: "optBureauT", descKey: "optBureauD" },
  { nameFr: "Attribution de ligne téléphonique / Standard dédié", nameEn: "Phone line allocation / Dedicated switchboard", titleKey: "optLigneT", descKey: "optLigneD" },
  { nameFr: "Réservation de salle de réunion / Conférence", nameEn: "Meeting / conference room booking", titleKey: "optSalleT", descKey: "optSalleD" },
  { nameFr: "Assistance à la création / Immatriculation d'entreprise", nameEn: "Company formation / registration assistance", titleKey: "optAssistanceT", descKey: "optAssistanceD" },
];
