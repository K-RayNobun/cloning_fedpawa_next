// ============================================================================
// FEDPAWA — Textes d'accompagnement du tutoriel guidé (mode interactif).
//
// Le formulaire générique (?tuto=1) affiche, à chaque étape de la phase 1,
// une carte d'accompagnement : titre de l'étape + consigne concrète.
// Ce module fournit les consignes spécifiques par service et par étape ;
// à défaut, une consigne générique est construite depuis la description de
// l'étape et la liste des champs (voir consigneGenerique).
// ============================================================================

export interface ConsignedEtape {
  /** Consigne métier courte (une à deux phrases). */
  texte: string;
  /** Astuce facultative affichée en encadré doré. */
  astuce?: string;
}

const CONSIGNES: Record<string, Record<string, Record<string, ConsignedEtape>>> = {
  fr: {
    "creation-entreprise": {
      "1": {
        texte: "Indiquez le nom de votre future entreprise, sa forme juridique et son secteur d'activité.",
        astuce: "SARL / SARLU = acte sous seing privé (forfait 100 000 FCFA). SA / SAS = acte notarié : le dossier basculera sur devis personnalisé.",
      },
      "2": {
        texte: "Précisez le capital social et les apports prévus. Le montant minimal légal d'une SARL est 100 000 FCFA.",
      },
      "3": {
        texte: "Renseignez l'identité du représentant légal (futur gérant) tel qu'elle figure sur sa pièce d'identité.",
        astuce: "Les informations doivent être EXACTES : elles servent à rédiger les statuts.",
      },
      "4": {
        texte: "Vos coordonnées de contact : e-mail professionnel, téléphone WhatsApp, adresse et ville.",
        astuce: "C'est sur cet e-mail que vous recevrez factures et notifications — utilisez une adresse que vous consultez.",
      },
      "5": {
        texte: "Déposez la pièce d'identité du représentant légal, lisez le récapitulatif puis cochez les cases d'acceptation.",
        astuce: "Formats acceptés : images (JPG, PNG) ou PDF. Un fichier lisible accélère la validation du dossier.",
      },
    },
    domiciliation: {
      "1": {
        texte: "Décrivez votre structure : dénomination, forme juridique, RCCM/NIU si elle existe déjà, secteur d'activité.",
        astuce: "Structure pas encore immatriculée ? C'est normal : cochez simplement la case prévue, la domiciliation précède souvent l'immatriculation.",
      },
      "2": { texte: "Identité du représentant légal de la structure à domicilier." },
      "3": {
        texte: "Coordonnées de contact et adresse actuelle (même temporaire) pour les notifications.",
      },
      "4": {
        texte: "Choisissez la gamme (nationale ou internationale) puis le pack mensuel adapté, et la périodicité.",
        astuce: "Le prix affiché est mensuel : la facture reprendra le pack × la périodicité choisie.",
      },
      "5": {
        texte: "Déposez les justificatifs demandés, vérifiez le récapitulatif et validez les conditions.",
      },
    },
    contrats: {
      "1": {
        texte: "Tapez le type de contrat recherché (ex. « NDA », « bail », « audit ») : la liste se filtre au fur et à mesure, puis sélectionnez-le.",
        astuce: "Les types « Sur devis personnalisé » (audits, actes complexes) orienteront le dossier vers une demande de devis.",
      },
      "2": {
        texte: "Renseignez l'entreprise concernée, son objet social et ses identifiants RCCM / NIU.",
      },
      "3": { texte: "Ajoutez les options souhaitées (clauses, délais, spécificités) pour personnaliser l'acte." },
      "4": { texte: "Identité du signataire du contrat côté entreprise." },
      "5": { texte: "Coordonnées de contact pour l'envoi des projets d'acte et des validations." },
      "6": { texte: "Déposez les pièces utiles (modèle, courriers), vérifiez le récapitulatif et validez." },
    },
    oapi: {
      "1": {
        texte: "Choisissez le type de titre à protéger (marque, logiciel, dessin…), puis nommez l'actif.",
        astuce: "Pour une marque, vous pourrez ajouter des classes de Nice supplémentaires à l'étape suivante.",
      },
      "2": { texte: "Date de première utilisation et, pour une marque, les classes de produits/services." },
      "3": { texte: "Identité du déposant (représentant légal de l'entreprise titulaire du titre)." },
      "4": { texte: "Coordonnées de contact pour le suivi du dépôt auprès de l'OAPI." },
      "5": { texte: "Confirmez la formule de préparation et de suivi du dossier OAPI." },
      "6": { texte: "Déposez les pièces (logo, description…), vérifiez le récapitulatif et validez." },
    },
    "conseil-fiscal": {
      "1": {
        texte: "Situation fiscale de l'entreprise : régime, chiffre d'affaires estimé et secteur.",
        astuce: "Le chiffre d'affaires détermine automatiquement votre classe IGS (1 à 10) et donc le forfait adapté : Starter 35 000, Pro 50 000 ou Premium 75 000 FCFA / mois.",
      },
      "2": { texte: "Effectif et volume de déclarations mensuelles à prendre en charge." },
      "3": { texte: "Identité du dirigeant ou du contact fiscal de l'entreprise." },
      "4": { texte: "Coordonnées de contact pour les échanges avec votre conseiller." },
      "5": {
        texte: "Choisissez la gamme (simplifiée ou Régime du Réel), la périodicité puis le forfait IGS.",
        astuce: "CA ≥ 50 000 000 FCFA (Régime du Réel) : le dossier passe sur devis personnalisé.",
      },
      "6": { texte: "Déposez les justificatifs, vérifiez le récapitulatif et validez les conditions." },
    },
  },
  en: {
    "creation-entreprise": {
      "1": {
        texte: "Enter your future company name, its legal form and its business sector.",
        astuce: "SARL / SARLU = private deed (flat fee 100,000 FCFA). SA / SAS = notarised deed: the file switches to a custom quote.",
      },
      "2": {
        texte: "State the share capital and planned contributions. The legal minimum for an SARL is 100,000 FCFA.",
      },
      "3": {
        texte: "Enter the legal representative's identity exactly as shown on their ID document.",
        astuce: "Details must be EXACT: they are used to draft the articles of incorporation.",
      },
      "4": {
        texte: "Your contact details: professional e-mail, WhatsApp phone, address and city.",
        astuce: "Invoices and notifications are sent to this e-mail — use one you check regularly.",
      },
      "5": {
        texte: "Upload the legal representative's ID, review the summary and tick the acceptance boxes.",
        astuce: "Accepted formats: images (JPG, PNG) or PDF. A readable file speeds up validation.",
      },
    },
    domiciliation: {
      "1": {
        texte: "Describe your structure: name, legal form, RCCM/NIU if already registered, business sector.",
        astuce: "Structure not yet registered? That's normal: just tick the provided box — business address often comes before registration.",
      },
      "2": { texte: "Identity of the legal representative of the structure to be domiciled." },
      "3": { texte: "Contact details and current address (even temporary) for notifications." },
      "4": {
        texte: "Choose the range (national or international), then the suitable monthly pack and the periodicity.",
        astuce: "The displayed price is monthly: the invoice will show the pack × the chosen periodicity.",
      },
      "5": { texte: "Upload the requested supporting documents, review the summary and accept the terms." },
    },
    contrats: {
      "1": {
        texte: "Type the contract you need (e.g. “NDA”, “lease”, “audit”): the list filters as you type, then select it.",
        astuce: "“Custom quote” types (audits, complex deeds) will route the file to a quote request.",
      },
      "2": { texte: "Enter the company concerned, its corporate purpose and its RCCM / NIU identifiers." },
      "3": { texte: "Add the desired options (clauses, deadlines, specifics) to tailor the deed." },
      "4": { texte: "Identity of the contract signatory on the company side." },
      "5": { texte: "Contact details for sending draft deeds and validations." },
      "6": { texte: "Upload useful documents (template, letters), review the summary and confirm." },
    },
    oapi: {
      "1": {
        texte: "Choose the type of title to protect (trademark, software, design…), then name the asset.",
        astuce: "For a trademark, you will be able to add extra Nice classes at the next step.",
      },
      "2": { texte: "First-use date and, for a trademark, the classes of goods/services." },
      "3": { texte: "Identity of the applicant (legal representative of the title-holding company)." },
      "4": { texte: "Contact details for tracking the OAPI filing." },
      "5": { texte: "Confirm the OAPI filing preparation and follow-up formula." },
      "6": { texte: "Upload the documents (logo, description…), review the summary and confirm." },
    },
    "conseil-fiscal": {
      "1": {
        texte: "Company tax situation: regime, estimated turnover and sector.",
        astuce: "The turnover automatically determines your IGS class (1 to 10) and the matching plan: Starter 35,000, Pro 50,000 or Premium 75,000 FCFA / month.",
      },
      "2": { texte: "Headcount and monthly declaration volume to handle." },
      "3": { texte: "Identity of the manager or the company's tax contact." },
      "4": { texte: "Contact details for exchanges with your advisor." },
      "5": {
        texte: "Choose the range (simplified or Real Regime), the periodicity then the IGS plan.",
        astuce: "Turnover ≥ 50,000,000 FCFA (Real Regime): the file switches to a custom quote.",
      },
      "6": { texte: "Upload supporting documents, review the summary and accept the terms." },
    },
  },
};

/** Consigne spécifique d'une étape, si elle existe. */
export function consigneEtape(
  serviceId: string,
  stepId: number | string,
  locale: "fr" | "en",
): ConsignedEtape | null {
  return CONSIGNES[locale]?.[serviceId]?.[String(stepId)] ?? null;
}

/** Consigne générique construite depuis la spec (repli). */
export function consigneGenerique(
  description: string | undefined,
  labelsChamps: string[],
  locale: "fr" | "en",
): ConsignedEtape {
  const champs = labelsChamps.slice(0, 6).join(", ");
  if (locale === "en") {
    return {
      texte:
        (description ? description + " " : "") +
        (champs ? `Fields to complete: ${champs}.` : "Complete this step, then click “Next →”."),
    };
  }
  return {
    texte:
      (description ? description + " " : "") +
      (champs ? `Champs à renseigner : ${champs}.` : "Remplissez cette étape puis cliquez sur « Suivant → »."),
  };
}
