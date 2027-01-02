// ==========================================================
// FEDPAWA — Grille tarifaire officielle (données internes)
// Source : « GRILLE FEDPAWA.pdf » (document officiel du cabinet).
// Ces tableaux ne sont PAS affichés par défaut sur les pages
// services : l'administrateur peut décider de les montrer via
// le paramètre « show_fees_tables » (dashboard admin → Paramètres).
// Les honoraires FEDPAWA restent quant à eux toujours visibles
// sur les pages vitrines (cartes de prix).
// ==========================================================

export type GrilleRow = Record<string, string>;

export type GrilleTable = {
  /** Titre du tableau (ex. « Frais administratifs de création »). */
  title: string;
  columns: string[];
  rows: string[][];
};

export type GrilleOfficielle = {
  /** Introduction affichée au-dessus des tableaux. */
  intro: string;
  tables: GrilleTable[];
};

/**
 * KEEN-0076 : date de mise à jour du barème — toute page portant des
 * valeurs à péremption expose un repère de fraîcheur vérifiable.
 * À incrémenter à CHAQUE révision du barème (DGI/OAPI/honoraires).
 */
export const GRILLE_DATE_MISE_A_JOUR = "2027-01-03";
export const GRILLE_SOURCE = "GRILLE FEDPAWA (document officiel du cabinet)";

export const GRILLE_OFFICIELLE: Record<"creation" | "fiscalite" | "oapi" | "contrats", GrilleOfficielle> = {
  creation: {
    intro:
      "Barème officiel — création, transformation, restructuration et légalisation des entreprises. Les frais administratifs et les honoraires FEDPAWA sont systématiquement distingués.",
    tables: [
      {
        title: "Création d'entreprise — formes et seuils (Loi n° 2016/014)",
        columns: ["Forme / Seuil de capital social", "Modalité juridique (Notaire)", "Frais administratifs & timbres", "Honoraires FEDPAWA"],
        rows: [
          ["Établissement (Nom propre)", "Acte sous seing privé (CFCE)", "Inclus dans le forfait", "90 000 FCFA (tout inclus)"],
          ["SARL pluripersonnelle — capital de 100 000 à 1 000 000 FCFA", "Acte sous seing privé (notaire facultatif ; CFCE)", "110 000 FCFA + timbres (min. 20 000 F)", "100 000 FCFA"],
          ["SARL Unipersonnelle (SARLU) — quel que soit le capital", "Acte sous seing privé (notaire facultatif)", "110 000 FCFA + timbres (min. 20 000 F)", "100 000 FCFA"],
          ["SARL pluripersonnelle — capital strictement supérieur à 1 000 000 FCFA", "Acte notarié obligatoire (passage direct chez le notaire)", "Selon barème notarial & enregistrement", "SUR DEVIS PERSONNALISÉ"],
          ["SA, SAS ou création volontaire chez le notaire", "Acte notarié (obligatoire ou sur choix du client)", "Selon barème notorial & enregistrement", "SUR DEVIS PERSONNALISÉ"],
          ["Restructuration et transformations (changement de forme, capital, fusion, scission)", "Acte sous seing privé ou notarié (selon l'opération)", "Selon la nature de l'opération & enregistrement", "SUR DEVIS PERSONNALISÉ"],
        ],
      },
    ],
  },
  fiscalite: {
    intro:
      "Barème officiel — conseil juridique et suivi fiscal. Classement selon le barème de l'Impôt Général Synthétique (IGS) en 10 classes (art. C40 LPF). À partir de 50 000 000 FCFA, l'entreprise relève du Régime du Réel.",
    tables: [
      {
        title: "Suivi fiscal — classes IGS et honoraires mensuels",
        columns: ["Classe", "Chiffre d'affaires annuel HT (FCFA)", "Tarif IGS annuel (FCFA)", "Honoraires FEDPAWA / mois"],
        rows: [
          ["Classe 1", "Inférieur à 500 000", "20 000", "35 000 FCFA"],
          ["Classe 2", "500 000 – 999 999", "30 000", "35 000 FCFA"],
          ["Classe 3", "1 000 000 – 1 499 999", "40 000", "35 000 FCFA"],
          ["Classe 4", "1 500 000 – 1 999 999", "50 000", "35 000 FCFA"],
          ["Classe 5", "2 000 000 – 2 499 999", "60 000", "35 000 FCFA"],
          ["Classe 6", "2 500 000 – 4 999 999", "150 000", "35 000 FCFA"],
          ["Classe 7", "5 000 000 – 9 999 999", "300 000", "35 000 FCFA"],
          ["Classe 8", "10 000 000 – 19 999 999", "500 000", "50 000 FCFA"],
          ["Classe 9", "20 000 000 – 29 999 999", "1 000 000", "50 000 FCFA"],
          ["Classe 10", "30 000 000 – 49 999 999", "2 000 000", "75 000 FCFA"],
          ["Régime du Réel", "50 000 000 et plus", "IS / TVA / Patente", "SUR DEVIS PERSONNALISÉ"],
        ],
      },
    ],
  },
  oapi: {
    intro:
      "Barème officiel — enregistrement des marques, logos, applications, logiciels et autres droits de propriété intellectuelle auprès de l'OAPI. Les taxes officielles dues à l'OAPI sont strictement séparées des honoraires de préparation et de suivi de dossier.",
    tables: [
      {
        title: "Dépôts OAPI — taxes officielles et honoraires",
        columns: ["Titre / Prestation OAPI", "Frais administratifs OAPI", "Honoraires FEDPAWA"],
        rows: [
          ["Inventions (brevets)", "SUR DEVIS", "SUR DEVIS PERSONNALISÉ"],
          ["Modèles d'utilité", "115 000 FCFA", "200 000 FCFA"],
          ["Marques (1re classe)", "350 000 FCFA (+ 75 000 F / classe supplémentaire)", "350 000 FCFA"],
          ["Nom commercial", "60 000 FCFA", "200 000 FCFA"],
          ["Droits d'auteur (logiciels & applications)", "50 000 FCFA", "360 000 FCFA"],
          ["Dessins et modèles esthétiques", "30 000 FCFA", "200 000 FCFA"],
          ["Indications géographiques", "150 000 FCFA", "300 000 FCFA"],
          ["Obtentions végétales", "250 000 FCFA", "500 000 FCFA"],
        ],
      },
    ],
  },
  contrats: {
    intro:
      "Barème officiel — rédaction de tous types de contrats (sociaux, commerciaux, de travail, de prestation, de confidentialité, etc.) et audit juridique. Les honoraires sont fixes sur les actes forfaitaires ; les audits de tiers sont facturés sur devis personnalisé.",
    tables: [
      {
        title: "A. Forfaits actes standards (50 000 – 150 000 FCFA)",
        columns: ["Type de contrat / acte", "Honoraires fixes"],
        rows: [
          ["Engagement de garantie / cautionnement simple", "50 000 FCFA"],
          ["Contrat de mandat / procuration", "50 000 FCFA"],
          ["Avenant simple à un contrat existant", "60 000 FCFA"],
          ["Accord de confidentialité (NDA)", "65 000 FCFA"],
          ["Contrat de travail (CDD / CDI / essai)", "85 000 FCFA"],
          ["Contrat de prestation de services simple", "100 000 FCFA"],
          ["Conditions Générales de Vente / d'Utilisation (CGV / CGU)", "135 000 FCFA"],
          ["Bail commercial ou d'habitation standard", "150 000 FCFA"],
        ],
      },
      {
        title: "B. Forfaits actes complexes (150 000 – 500 000 FCFA)",
        columns: ["Type de contrat / acte", "Honoraires fixes"],
        rows: [
          ["Contrat de location-gérance / mise à disposition de flotte", "220 000 FCFA"],
          ["Contrat de sous-traitance / marché de travaux", "250 000 FCFA"],
          ["Contrat informatique / licence logicielle / SLA", "300 000 FCFA"],
          ["Contrat de distribution, franchise ou agence commerciale", "350 000 FCFA"],
          ["Cession de fonds de commerce / parts sociales (hors notaire)", "420 000 FCFA"],
          ["Contrat de partenariat / joint-venture / consortium", "450 000 FCFA"],
          ["Pacte d'associés / convention d'actionnaires", "500 000 FCFA"],
        ],
      },
      {
        title: "C. Audits juridiques de tiers",
        columns: ["Type d'audit", "Tarification"],
        rows: [
          ["Audit de propriété intellectuelle / actifs immatériels", "SUR DEVIS PERSONNALISÉ"],
          ["Audit de conformité OHADA & gouvernance", "SUR DEVIS PERSONNALISÉ"],
          ["Audit social & conformité Code du travail", "SUR DEVIS PERSONNALISÉ"],
          ["Audit contractuel de portefeuille", "SUR DEVIS PERSONNALISÉ"],
          ["Audit d'acquisition / due diligence juridique", "SUR DEVIS PERSONNALISÉ"],
        ],
      },
    ],
  },
};

/* ==========================================================
   LIENS DE SOUSCRIPTION PRÉ-REMPLIE (mandat 2027-01)
   Chaque ligne des tableaux ci-dessus est CLIQUABLE : le lien
   ouvre le formulaire de souscription du service correspondant
   avec les valeurs pré-remplies de la ligne (forme, capital,
   régime, CA, type d'actif, code pack).
   Structure : service → [tableaux] → [lignes] (aligné sur les
   index de GRILLE_OFFICIELLE ; null = ligne non cliquable).
   ========================================================== */

export const GRILLE_LIENS: Record<
  "creation" | "fiscalite" | "oapi" | "contrats",
  (string | null)[][]
> = {
  creation: [
    [
      // Établissement (Nom propre) — forfait tout inclus.
      "/souscription/creation-entreprise?formeJuridique=%C3%89tablissement%20(Nom%20propre)",
      // SARL pluripersonnelle — capital 100 000 à 1 000 000.
      "/souscription/creation-entreprise?formeJuridique=SARL&capital=1000000",
      // SARLU — quel que soit le capital.
      "/souscription/creation-entreprise?formeJuridique=SARLU&capital=1000000",
      // SARL pluripersonnelle — capital > 1 000 000 (acte notarié → devis).
      "/souscription/creation-entreprise?formeJuridique=SARL&capital=1500000",
      // SA, SAS ou création volontaire chez le notaire (→ devis).
      "/souscription/creation-entreprise?formeJuridique=SAS",
      // Restructuration et transformations (→ devis).
      "/souscription/creation-entreprise?formeJuridique=Autre",
    ],
  ],
  fiscalite: [
    [
      "/souscription/conseil-fiscal?caEstime=300000",
      "/souscription/conseil-fiscal?caEstime=750000",
      "/souscription/conseil-fiscal?caEstime=1200000",
      "/souscription/conseil-fiscal?caEstime=1700000",
      "/souscription/conseil-fiscal?caEstime=2200000",
      "/souscription/conseil-fiscal?caEstime=3500000",
      "/souscription/conseil-fiscal?caEstime=7000000",
      "/souscription/conseil-fiscal?caEstime=15000000",
      "/souscription/conseil-fiscal?caEstime=25000000",
      "/souscription/conseil-fiscal?caEstime=40000000",
      // Régime du Réel (CA ≥ 50 M).
      "/souscription/conseil-fiscal?caEstime=60000000",
    ],
  ],
  oapi: [
    [
      "/souscription/oapi?typeActif=Invention%20(brevet)",
      "/souscription/oapi?typeActif=Mod%C3%A8le%20d'utilit%C3%A9",
      "/souscription/oapi?typeActif=Marque",
      "/souscription/oapi?typeActif=Nom%20commercial",
      "/souscription/oapi?typeActif=Droit%20d'auteur%20(logiciel%20%26%20application)",
      "/souscription/oapi?typeActif=Dessin%20et%20mod%C3%A8le%20esth%C3%A9tique",
      "/souscription/oapi?typeActif=Indication%20g%C3%A9ographique",
      "/souscription/oapi?typeActif=Obtention%20v%C3%A9g%C3%A9tale",
    ],
  ],
  contrats: [
    // Table A — forfaits actes standards.
    [
      "/souscription/contrats?typeContrat=contrats-garantie-cautionnement",
      "/souscription/contrats?typeContrat=contrats-mandat-procuration",
      "/souscription/contrats?typeContrat=contrats-avenant",
      "/souscription/contrats?typeContrat=contrats-nda",
      "/souscription/contrats?typeContrat=contrats-travail",
      "/souscription/contrats?typeContrat=contrats-prestation-simple",
      "/souscription/contrats?typeContrat=contrats-cgv-cgu",
      "/souscription/contrats?typeContrat=contrats-bail",
    ],
    // Table B — forfaits actes complexes.
    [
      "/souscription/contrats?typeContrat=contrats-location-gerance",
      "/souscription/contrats?typeContrat=contrats-sous-traitance",
      "/souscription/contrats?typeContrat=contrats-informatique",
      "/souscription/contrats?typeContrat=contrats-distribution-franchise",
      "/souscription/contrats?typeContrat=contrats-cession-fonds",
      "/souscription/contrats?typeContrat=contrats-partenariat-jv",
      "/souscription/contrats?typeContrat=contrats-pacte-associes",
    ],
    // Table C — audits de tiers (devis personnalisé).
    [
      "/souscription/contrats?typeContrat=contrats-audit-pi",
      "/souscription/contrats?typeContrat=contrats-audit-ohada",
      "/souscription/contrats?typeContrat=contrats-audit-social",
      "/souscription/contrats?typeContrat=contrats-audit-portfolio",
      "/souscription/contrats?typeContrat=contrats-audit-dd",
    ],
  ],
};
