// ==========================================================
// FEDPAWA — ÉVALUATION DES FRAIS ADMINISTRATIFS & DEVIS
//
// Grille Tarifaire Officielle FEDPAWA (GRILLE FEDPAWA.pdf) :
// chaque souscription distingue :
//   1. les HONORAIRES FEDPAWA (frais de service — payés en ligne) ;
//   2. les FRAIS ADMINISTRATIFS officiels — « Frais administratifs &
//      timbres » (création), « Tarif IGS annuel » (fiscalité) ou
//      « Frais administratifs OAPI » (propriété intellectuelle),
//      facturés au coût réel / payés à l'administration.
//
// Ce module est la source unique FRONTEND : il est utilisé
//   - dans le formulaire générique (récapitulatif de la dernière étape) ;
//   - dans l'écran de paiement (facture détaillée) ;
//   - pour décider du renvoi vers la page « Devis personnalisé »
//     quand la configuration demande un acte notarié / Réel /
//     brevet / audit (SUR DEVIS PERSONNALISÉ dans la grille).
// Miroir backend : app/Services/FraisAdminService.php (API).
// ==========================================================

import {
  AUDITS_SUR_DEVIS,
  CREATION_SUR_DEVIS,
  FORFAITS_CONTRATS,
  FRAIS_ADMIN_CREATION,
  GRILLE_IGS,
  TARIF_CREATION,
  TARIF_CREATION_ETABLISSEMENT,
  TARIF_FISCALITE,
  TARIFS_OAPI_TYPES,
  forfaitPourActe,
  tarifOapiPourType,
} from "./tarifs";

export interface LigneFraisAdmin {
  /** Intitulé officiel (ex: « Frais administratifs & timbres »). */
  label: string;
  /** Détail lisible (ex: « 110 000 FCFA + timbres (min. 20 000 FCFA) »). */
  detail?: string;
  /** Montant connu en FCFA, ou null si variable / au coût réel. */
  montantFCFA: number | null;
}

export interface ResultatFraisAdmin {
  /** true = la configuration relève du SUR DEVIS PERSONNALISÉ. */
  surDevis: boolean;
  /** Critères humains qui ont conduit au devis personnalisé. */
  criteresDevis: string[];
  /** Lignes de frais administratifs officiels à afficher sur la facture. */
  lignesAdmin: LigneFraisAdmin[];
  /** Honoraires FEDPAWA connus (null = sur devis). */
  honoraireFCFA: number | null;
  /** Libellé des honoraires. */
  honoraireLibelle: string;
  /** Pack backend à envoyer (null = laisser le spec décider). */
  packCode: string | null;
}

export const NOTE_FRAIS_ADMIN_OFFICIELS =
  "Les frais administratifs sont des frais officiels (CFCE, enregistrement, timbres, DGI, OAPI) facturés au coût réel : ils figurent en ligne séparément des honoraires FEDPAWA, mais sont encaissés ensemble avec eux via CamPay. Aucun règlement complémentaire à faire ailleurs.";

const Vide: ResultatFraisAdmin = {
  surDevis: false,
  criteresDevis: [],
  lignesAdmin: [],
  honoraireFCFA: null,
  honoraireLibelle: "Honoraires FEDPAWA",
  packCode: null,
};

/** Index packCode -> forfait contrats (radio du formulaire). */
const FORFAITS_PAR_CODE = new Map(FORFAITS_CONTRATS.map((f) => [f.packCode, f]));
const AUDITS_PAR_CODE = new Map(AUDITS_SUR_DEVIS.map((a) => [a.packCode, a]));

/** Option « Autre » de la combobox types de contrat (mandat 2027-01).
 *  Sélection → modale d'orientation vers le support (mode « Type de
 *  contrat ») + devis personnalisé. */
export const CONTRATS_AUTRE = "contrats-autre";

/** Contrats : forfait connu → prix fixe ; sinon audit / acte non catalogué → devis. */
function forfaitOuDevis(
  f: { packCode: string; acte: string; honorairesFCFA?: number | null } | null,
  acteChoisi?: string,
): ResultatFraisAdmin {
  if (f && f.honorairesFCFA != null) {
    return {
      surDevis: false,
      criteresDevis: [],
      lignesAdmin: [],
      honoraireFCFA: f.honorairesFCFA,
      honoraireLibelle: `Honoraires FEDPAWA — ${f.acte}`,
      packCode: f.packCode,
    };
  }
  const code = f?.packCode ?? "contrats-audit";
  return {
    surDevis: true,
    criteresDevis: [`prestation « ${f?.acte ?? acteChoisi ?? "audit juridique"} » (audit de tiers — sur devis personnalisé)`],
    lignesAdmin: [],
    honoraireFCFA: null,
    honoraireLibelle: "Honoraires FEDPAWA (sur devis personnalisé)",
    packCode: code,
  };
}

function nombre(v: unknown): number | null {
  if (v == null || v === "") return null;
  // « 1 500 000 » (séparateurs) ou 1500000 — retourne null si non numérique.
  const s = String(v).replace(/[\s\u00a0\u202f.]/g, "").replace(/,/g, ".").match(/^-?\d+(\.\d+)?$/);
  return s ? parseFloat(s[0]) : null;
}

/* ------------------------------------------------------------------ */
/* 1. CRÉATION D'ENTREPRISE                                            */
/* ------------------------------------------------------------------ */
function evalueCreation(form: Record<string, any>): ResultatFraisAdmin {
  const forme = String(form.formeJuridique ?? "").trim();
  const capital = nombre(form.capital);

  // SA / SAS / acte notarié volontaire → SUR DEVIS PERSONNALISÉ.
  const critereNotarial = CREATION_SUR_DEVIS.find((c) => c.valeurFormeJuridique.test(forme));
  // SARL pluripersonnelle avec capital strictement > 1 000 000 FCFA → acte
  // notarié obligatoire → SUR DEVIS PERSONNALISÉ.
  const capitalEleve = /^SARL$/i.test(forme) && capital != null && capital > 1_000_000;
  // Établissement (Nom propre) : forfait TOUT INCLUS 90 000 FCFA (mandat
  // 2027-01) — honoraires FEDPAWA ET frais administratifs couverts.
  const etablissement =
    /^\s*Etablissement/i.test(forme.normalize("NFD").replace(/[\u0300-\u036f]/g, "")) ||
    /^Établissement/i.test(forme);
  // Autres formes non forfaitisées par la grille officielle (GIE,
  // succursale, autre, restructuration) → SUR DEVIS PERSONNALISÉ.
  const horsForfait =
    forme !== "" &&
    !/^SARL$/i.test(forme) &&
    !/^SARLU$/i.test(forme) &&
    !etablissement &&
    !critereNotarial;

  if (critereNotarial || capitalEleve || horsForfait) {
    const criteres: string[] = [];
    if (critereNotarial) criteres.push(critereNotarial.criteres);
    if (capitalEleve) criteres.push("capital social strictement supérieur à 1 000 000 FCFA (acte notarié obligatoire)");
    if (horsForfait) criteres.push(`forme juridique « ${forme} » hors forfait de la grille officielle`);
    return {
      surDevis: true,
      criteresDevis: criteres,
      lignesAdmin: [
        {
          label: "Frais administratifs (notaire & enregistrement)",
          detail: "Selon barème notarial — établis sur devis",
          montantFCFA: null,
        },
      ],
      honoraireFCFA: null,
      honoraireLibelle: "Honoraires FEDPAWA (sur devis personnalisé)",
      packCode: "creation-devis",
    };
  }

  // Forfait Établissement (Nom propre) : 90 000 FCFA tout inclus.
  if (etablissement) {
    return {
      surDevis: false,
      criteresDevis: [],
      lignesAdmin: [],
      honoraireFCFA: TARIF_CREATION_ETABLISSEMENT.prixFCFA,
      honoraireLibelle: "Honoraires FEDPAWA — Établissement (frais administratifs inclus)",
      packCode: TARIF_CREATION_ETABLISSEMENT.packCode,
    };
  }

  // Forfait (SARL ≤ 1 000 000, SARLU, et autres formes sous seing privé).
  return {
    surDevis: false,
    criteresDevis: [],
    lignesAdmin: [
      {
        label: FRAIS_ADMIN_CREATION.libelle,
        detail: FRAIS_ADMIN_CREATION.detail,
        montantFCFA: FRAIS_ADMIN_CREATION.fraisAdministratifsFCFA,
      },
    ],
    honoraireFCFA: TARIF_CREATION.prixFCFA,
    honoraireLibelle: "Honoraires FEDPAWA — Création d'entreprise (forfait)",
    packCode: TARIF_CREATION.packCode,
  };
}

/* ------------------------------------------------------------------ */
/* 2. CONSEIL JURIDIQUE & SUIVI FISCAL (barème IGS en 10 classes)       */
/* ------------------------------------------------------------------ */
function evalueFiscalite(form: Record<string, any>): ResultatFraisAdmin {
  const regime = String(form.regimeFiscal ?? form.gamme ?? "").toLowerCase();
  const packChoisi = String(form.pack ?? "").trim();
  const ca = nombre(form.caEstime);

  // Régime du Réel : signalé par le régime fiscal, par la gamme choisie ou
  // par le pack (auto-attribué depuis le CA — mandat 2026-12-31).
  const estReel =
    regime.includes("réel") || regime.includes("reel") || packChoisi === "fiscalite-reel";
  if (estReel || (ca != null && ca >= 50_000_000)) {
    const criteres: string[] = [];
    if (estReel) criteres.push("Régime du Réel (IS / TVA / Patente)");
    if (ca != null && ca >= 50_000_000) criteres.push(`chiffre d'affaires annuel estimé ≥ 50 000 000 FCFA (${ca.toLocaleString("fr-FR")} FCFA)`);
    return {
      surDevis: true,
      criteresDevis: criteres,
      lignesAdmin: [
        { label: "Impôts officiels (IS / TVA / Patente)", detail: "Selon avis d'imposition DGI", montantFCFA: null },
      ],
      honoraireFCFA: null,
      honoraireLibelle: "Honoraires FEDPAWA (sur devis personnalisé)",
      packCode: TARIF_FISCALITE.reel.packCode,
    };
  }

  // Classe IGS d'après le CA estimé (barème C40 LPF en 10 classes).
  if (ca == null) {
    return {
      surDevis: false,
      criteresDevis: [],
      lignesAdmin: [],
      honoraireFCFA: TARIF_FISCALITE.simplifie.prixFCFA,
      honoraireLibelle: "Honoraires FEDPAWA — suivi fiscal (à partir de)",
      packCode: TARIF_FISCALITE.simplifie.packCode,
    };
  }

  const classe =
    GRILLE_IGS.find((c) => ca >= (c.caMin ?? 0) && (c.caMax == null || ca <= c.caMax)) ?? null;
  if (!classe) return { ...Vide, packCode: TARIF_FISCALITE.simplifie.packCode };

  return {
    surDevis: false,
    criteresDevis: [],
    lignesAdmin: [
      {
        label: `Tarif IGS annuel — ${classe.classe} (DGI)`,
        detail: `CA annuel HT de ${(classe.caMin ?? 0).toLocaleString("fr-FR")} à ${(classe.caMax ?? 0).toLocaleString("fr-FR")} FCFA · montant exact confirmé sur l'avis d'imposition`,
        montantFCFA: classe.tarifIgsAnnuelFCFA,
      },
    ],
    honoraireFCFA: classe.honorairesMoisFCFA,
    honoraireLibelle: `Honoraires FEDPAWA / mois — ${classe.classe}`,
    // Pack d'après les bornes de la classe (plus robuste que la comparaison
    // de prix : les bornes sont la définition, les prix une conséquence).
    packCode: classe.caMin === 10_000_000
      ? "fiscalite-cls8-9"
      : classe.caMin === 30_000_000
        ? "fiscalite-cls10"
        : TARIF_FISCALITE.simplifie.packCode,
  };
}

/* ------------------------------------------------------------------ */
/* 3. PROPRIÉTÉ INTELLECTUELLE OAPI                                     */
/* ------------------------------------------------------------------ */
function evalueOapi(form: Record<string, any>): ResultatFraisAdmin {
  const typeActif = String(form.typeActif ?? "").trim();
  if (!typeActif) return { ...Vide };
  const tarif = tarifOapiPourType(typeActif);

  if (!tarif || tarif.honorairesFCFA == null || tarif.fraisAdminOapiFCFA == null) {
    // Inventions (brevets) : frais et honoraires SUR DEVIS.
    return {
      surDevis: true,
      criteresDevis: [`type d'actif « ${typeActif || "invention / brevet"} » (frais OAPI et honoraires sur devis)`],
      lignesAdmin: [
        { label: "Frais administratifs OAPI", detail: "Selon le type de titre — SUR DEVIS", montantFCFA: null },
      ],
      honoraireFCFA: null,
      honoraireLibelle: "Honoraires FEDPAWA (sur devis personnalisé)",
      packCode: "oapi-brevets",
    };
  }

  const lignes: LigneFraisAdmin[] = [
    {
      label: `Frais administratifs OAPI — ${tarif.typeActif}`,
      detail:
        tarif.supplementParClasseFCFA != null
          ? `+ ${tarif.supplementParClasseFCFA.toLocaleString("fr-FR")} FCFA par classe de Nice supplémentaire`
          : undefined,
      montantFCFA: tarif.fraisAdminOapiFCFA,
    },
  ];

  return {
    surDevis: false,
    criteresDevis: [],
    lignesAdmin: lignes,
    honoraireFCFA: tarif.honorairesFCFA,
    honoraireLibelle: `Honoraires FEDPAWA — ${tarif.typeActif}`,
    packCode: tarif.packCode,
  };
}

/* ------------------------------------------------------------------ */
/* 4. RÉDACTION DE CONTRATS & AUDITS                                    */
/* ------------------------------------------------------------------ */
function evalueContrats(form: Record<string, any>): ResultatFraisAdmin {
  // Le formulaire contrats stocke l'acte choisi dans un radio par étape
  // (valeur = packCode) ou dans un champ typeContrat/acte (libellé).
  const candidats = [
    String(form.typeContrat ?? "").trim(),
    String(form.acte ?? "").trim(),
    ...Object.entries(form)
      .filter(([k]) => k.startsWith("_radio_"))
      .map(([, v]) => String(v ?? "").trim()),
  ].filter(Boolean);
  if (candidats.length === 0) return { ...Vide };

  // 0) Option « Autre » (mandat 2027-01) : type de contrat hors catalogue →
  //    devis personnalisé, critère lisible (pas le code brut).
  if (candidats[0] === CONTRATS_AUTRE) {
    return {
      surDevis: true,
      criteresDevis: [
        "type de contrat « Autre » non catalogué dans la grille officielle (à préciser avec notre équipe)",
      ],
      lignesAdmin: [],
      honoraireFCFA: null,
      honoraireLibelle: "Honoraires FEDPAWA (sur devis personnalisé)",
      packCode: CONTRATS_AUTRE,
    };
  }

  // 1) Correspondance directe par packCode (radio du formulaire générique).
  const parCode = FORFAITS_PAR_CODE.get(candidats[0])
    ?? AUDITS_PAR_CODE.get(candidats[0]);
  if (parCode) return forfaitOuDevis(parCode);

  // 2) Correspondance par libellé d'acte.
  for (const c of candidats) {
    const forfait = forfaitPourActe(c);
    if (forfait) return forfaitOuDevis(forfait);
  }
  return forfaitOuDevis(null, candidats[0]);
}

/* ------------------------------------------------------------------ */
/* Point d'entrée                                                       */
/* ------------------------------------------------------------------ */
export function evalueFraisAdmin(
  serviceId: string,
  form: Record<string, any>,
): ResultatFraisAdmin {
  switch (serviceId) {
    case "creation-entreprise":
      return evalueCreation(form);
    case "conseil-fiscal":
      return evalueFiscalite(form);
    case "oapi":
      return evalueOapi(form);
    case "contrats":
      return evalueContrats(form);
    default:
      // Domiciliation : pas de frais administratifs dans la grille.
      return { ...Vide };
  }
}

/** Texte professionnel de demande de devis prérempli (onglet Support). */
export function texteDemandeDevis(
  nomService: string,
  criteres: string[],
): string {
  return (
    `Je sollicite un devis personnalisé pour le service de ${nomService}` +
    (criteres.length ? ` avec les critères suivants : ${criteres.join(" ; ")}.` : ".") +
    " Merci de me transmettre une proposition détaillée (honoraires et frais administratifs estimés)."
  );
}

/** Liste des types OAPI pour affichage / selects (ordre de la grille). */
export { TARIFS_OAPI_TYPES };
