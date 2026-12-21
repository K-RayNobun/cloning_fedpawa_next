// Contenus de la page /nos-services — panorama des services et parcours.
// Textes FR issus du cahier des specifications (chapitre 4).
// VALEURS DE TEST : prix, délais et parcours réalistes, modifiables ici.

const services = [
  {
    slug: "domiciliation",
    icon: "home",
    fr: {
      name: "Domiciliation",
      card: "Une adresse commerciale crédible et pérenne au cœur de Logpom, Douala : siège social, réception et numérisation du courrier, bureau privé inclus selon le pack. Trois formules au choix (Essential, Business, Premium), sans engagement long.",
      inclus: [
        "Contrat de domiciliation",
        "Attestation d'adresse acceptée par les banques",
        "Réception et numérisation du courrier",
        "Suivi du courrier dans l'espace client",
        "Bureau privé inclus selon le pack (6 à 15 h/mois)",
      ],
      delai: "48 heures",
      prix: "Dès 25 000 FCFA/mois",
      pourQui: "Toute entreprise sans siège stable",
      livrable: "Contrat et attestation de domiciliation",
      parcours: [
        ["Souscription en ligne", "Choix de l'offre et démarrage depuis le tunnel de souscription sécurisé ; vous créez votre accès espace client."],
        ["Signature et documents", "Contrat de domiciliation signé électroniquement, pièces justificatives transmises."],
        ["Installation", "Mise à disposition de l'adresse, activation de la réception du courrier."],
        ["Mise en service", "Courrier numérisé visible dans l'espace client, attestation d'adresse disponible au téléchargement."],
      ],
    },
    en: {
      name: "Domiciliation",
      card: "A credible, durable business address in the heart of Logpom, Douala: registered office, mail receipt and digitisation, private office included depending on the pack. Three plans to choose from (Essential, Business, Premium), without long commitment.",
      inclus: [
        "Domiciliation contract",
        "Address certificate accepted by banks",
        "Mail receipt and digitisation",
        "Mail tracking in the client area",
        "Private office included depending on the pack (6 to 15 h/month)",
      ],
      delai: "48 hours",
      prix: "From 25,000 FCFA/month",
      pourQui: "Any company without a stable registered office",
      livrable: "Contract and domiciliation certificate",
      parcours: [
        ["Online subscription", "Choose your plan and start from the secure subscription tunnel; you create your client area access."],
        ["Signature and documents", "Domiciliation contract signed electronically, supporting documents submitted."],
        ["Set-up", "Address made available, mail reception activated."],
        ["Go-live", "Digitised mail visible in the client area, address certificate available for download."],
      ],
    },
  },
  {
    slug: "creation",
    icon: "rocket",
    fr: {
      name: "Création d'entreprise",
      card: "De la forme juridique à l'immatriculation : diagnostic, préparation des statuts, dépôts au greffe et kit du dirigeant. Conçu pour les entrepreneurs locaux, la diaspora et les investisseurs.",
      inclus: [
        "Diagnostic et recommandation écrite de la forme juridique",
        "Préparation des statuts et des déclarations",
        "Dépôts au greffe et suivi du registre du commerce",
        "Kit du dirigeant",
        "Calendrier fiscal de première année",
      ],
      delai: "7 à 15 jours ouvrés",
      prix: "Dès 100 000 FCFA",
      pourQui: "Porteurs de projet, diaspora, investisseurs",
      livrable: "Documents d'immatriculation",
      parcours: [
        ["Diagnostic", "Appel de cadrage et recommandation écrite de la forme juridique."],
        ["Constitution du dossier", "Statuts, déclarations et pièces préparés par nos équipes et validés avant dépôt."],
        ["Dépôt et immatriculation", "Dépôt au greffe, suivi du registre du commerce, publications requises."],
        ["Remise du kit", "Documents officiels, attestation d'adresse si domicilié, accès espace client et calendrier fiscal de première année."],
      ],
    },
    en: {
      name: "Company formation",
      card: "From the legal form to incorporation: diagnostic, preparation of the articles of association, registry filings and the directors' kit. Designed for local entrepreneurs, the diaspora and investors.",
      inclus: [
        "Diagnostic and written recommendation of the legal form",
        "Preparation of articles of association and declarations",
        "Registry filings and trade register follow-up",
        "Directors' kit",
        "First-year tax calendar",
      ],
      delai: "7 to 15 business days",
      prix: "From 100,000 FCFA",
      pourQui: "Project founders, diaspora, investors",
      livrable: "Incorporation documents",
      parcours: [
        ["Diagnostic", "Scoping call and written recommendation of the legal form."],
        ["Building the file", "Articles of association, declarations and documents prepared and validated by our teams before filing."],
        ["Filing and incorporation", "Filing with the registry, trade register follow-up, required publications."],
        ["Kit handover", "Official documents, address certificate if domiciled, client area access and first-year tax calendar."],
      ],
    },
  },
  {
    slug: "fiscalite",
    icon: "coins",
    fr: {
      name: "Fiscalité",
      card: "Le calendrier fiscal tenu pour vous : déclarations mensuelles et annuelles déposées à temps, rattrapage des situations en retard, assistance en cas de contrôle.",
      inclus: [
        "Déclarations mensuelles et annuelles déposées à temps",
        "Calendrier fiscal remis au démarrage",
        "Rappels d'échéances dans l'espace client",
        "Assistance en cas de contrôle",
        "Rattrapage des situations en retard",
      ],
      delai: "Engagement mensuel",
      prix: "Dès 35 000 FCFA/mois",
      pourQui: "Entreprises en activité",
      livrable: "Déclarations déposées à temps",
      parcours: [
        ["Audit de départ", "État des lieux de vos obligations et de votre régime fiscal."],
        ["Calendrier fiscal", "Toutes vos échéances posées noir sur blanc, rappels activés dans l'espace client."],
        ["Déclarations récurrentes", "Déclarations préparées, validées avec vous et déposées à temps chaque mois."],
        ["Revue annuelle", "Bilan de l'année écoulée et ajustement du régime si nécessaire."],
      ],
    },
    en: {
      name: "Taxation",
      card: "Your tax calendar kept on schedule: monthly and annual declarations filed on time, catch-up of overdue situations, assistance during audits.",
      inclus: [
        "Monthly and annual declarations filed on time",
        "Tax calendar provided at the start",
        "Deadline reminders in the client area",
        "Assistance during audits",
        "Catch-up of overdue situations",
      ],
      delai: "Monthly commitment",
      prix: "From 35,000 FCFA/month",
      pourQui: "Active companies",
      livrable: "Declarations filed on time",
      parcours: [
        ["Opening audit", "A review of your obligations and your tax regime."],
        ["Tax calendar", "All your deadlines set in black and white, reminders activated in the client area."],
        ["Recurring declarations", "Declarations prepared, validated with you and filed on time each month."],
        ["Annual review", "Review of the past year and adjustment of the regime if necessary."],
      ],
    },
  },
  {
    slug: "oapi",
    icon: "shield",
    fr: {
      name: "Propriété intellectuelle OAPI",
      card: "Protection de vos marques, brevets et dessins industriels à l'échelle des 17 États membres de l'OAPI, depuis le dépôt jusqu'au renouvellement.",
      inclus: [
        "Dépôt de marques, brevets et dessins industriels",
        "Suivi des procédures auprès de l'OAPI",
        "Alertes avant chaque renouvellement",
        "Contrats de licence rédigés par nos équipes",
      ],
      delai: "3 à 6 mois (délai OAPI)",
      prix: "Dès 200 000 FCFA",
      pourQui: "Créateurs de marque, innovateurs",
      livrable: "Certificat de dépôt",
      parcours: [
        ["Recherche d'antériorité", "Vérification de la disponibilité de votre marque sur l'espace OAPI."],
        ["Préparation du dépôt", "Constitution du dossier de dépôt et classification des produits et services."],
        ["Dépôt et suivi OAPI", "Dépôt effectué et suivi de la procédure jusqu'à la délivrance du certificat."],
        ["Renouvellements", "Veille sur les échéances décennales et alerte 6 mois avant chaque renouvellement."],
      ],
    },
    en: {
      name: "OAPI intellectual property",
      card: "Protection of your trademarks, patents and industrial designs across the 17 OAPI member states, from filing to renewal.",
      inclus: [
        "Filing of trademarks, patents and industrial designs",
        "Procedure follow-up with the OAPI",
        "Alerts before each renewal",
        "Licence agreements drafted by our teams",
      ],
      delai: "3 to 6 months (OAPI lead time)",
      prix: "From 200,000 FCFA",
      pourQui: "Brand creators, innovators",
      livrable: "Filing certificate",
      parcours: [
        ["Prior-art search", "Verification of your trademark's availability across the OAPI area."],
        ["Filing preparation", "Building the filing file and classification of goods and services."],
        ["Filing and OAPI follow-up", "Filing completed and procedure followed up until the certificate is granted."],
        ["Renewals", "Monitoring of ten-year deadlines and alert 6 months before each renewal."],
      ],
    },
  },
  {
    slug: "contrats",
    icon: "pen",
    fr: {
      name: "Contrats",
      card: "Rédaction et relecture de vos contrats commerciaux, de travail et de partenariat, avec des modèles adaptés au droit OHADA en vigueur.",
      inclus: [
        "Rédaction de contrats commerciaux, de travail et de partenariat",
        "Relecture de vos modèles existants",
        "Modèles adaptés au droit OHADA en vigueur",
        "Deux séries de corrections incluses",
      ],
      delai: "3 à 10 jours ouvrés",
      prix: "Dès 50 000 FCFA",
      pourQui: "Toutes entreprises",
      livrable: "Contrat finalisé prêt à l'emploi",
      parcours: [
        ["Cadrage", "Identification du contrat nécessaire et des clauses à sécuriser."],
        ["Rédaction", "Projet de contrat rédigé par nos équipes juridiques, adapté au droit OHADA."],
        ["Aller-retour de correction", "Une série de retours intégrée, jusqu'à validation."],
        ["Version finale", "Contrat finalisé, archivé dans votre espace client."],
      ],
    },
    en: {
      name: "Contracts",
      card: "Drafting and review of your commercial, employment and partnership contracts, with templates adapted to current OHADA law.",
      inclus: [
        "Drafting of commercial, employment and partnership contracts",
        "Review of your existing templates",
        "Templates adapted to current OHADA law",
        "Two rounds of corrections included",
      ],
      delai: "3 to 10 business days",
      prix: "From 50,000 FCFA",
      pourQui: "All companies",
      livrable: "Finalised contract ready to use",
      parcours: [
        ["Scoping", "Identification of the contract needed and the clauses to secure."],
        ["Drafting", "Draft contract written by our legal teams, adapted to OHADA law."],
        ["Correction round", "One round of feedback included, up to validation."],
        ["Final version", "Finalised contract, archived in your client area."],
      ],
    },
  },
];

export function getServices(locale) {
  return services.map((s) => ({ slug: s.slug, icon: s.icon, ...s[locale === "en" ? "en" : "fr"] }));
}

/** Données du comparateur « Sans / Avec FEDPAWA » — valeurs de test. */
export const compareSansAvec = {
  fr: [
    { icon: "home", label: "Adresse commerciale", sans: "Boîte postale ou adresse personnelle, refusée par les banques et les grands donneurs d'ordre", avec: "Siège commercial à Logpom, attestation acceptée par les banques et les partenaires" },
    { icon: "file", label: "Création du dossier", sans: "3 à 6 mois d'allers-retours entre les guichets, pièces redemandées", avec: "7 à 15 jours ouvrés, dossier préparé et déposé par nos équipes" },
    { icon: "clock", label: "Suivi des délais", sans: "Échéances fiscales découvertes trop tard, pénalités", avec: "Calendrier fiscal posé dès le départ, rappels automatiques dans l'espace client" },
    { icon: "mail", label: "Courrier officiel", sans: "Courrier administratif perdu ou transmis en retard", avec: "Reçu, numérisé et consultable dans l'espace client chaque semaine" },
    { icon: "user", label: "Interlocuteur", sans: "Un guichet différent à chaque démarche, personne responsable", avec: "Un interlocuteur unique, identifié, joignable par WhatsApp ou e-mail" },
  ],
  en: [
    { icon: "home", label: "Business address", sans: "PO box or personal address, rejected by banks and major clients", avec: "Commercial registered office in Logpom, certificate accepted by banks and partners" },
    { icon: "file", label: "Building the file", sans: "3 to 6 months of trips between counters, documents requested again", avec: "7 to 15 business days, file prepared and filed by our teams" },
    { icon: "clock", label: "Deadline tracking", sans: "Tax deadlines discovered too late, penalties", avec: "Tax calendar set from the start, automatic reminders in the client area" },
    { icon: "mail", label: "Official mail", sans: "Administrative mail lost or forwarded late", avec: "Received, digitised and viewable in the client area every week" },
    { icon: "user", label: "Contact person", sans: "A different counter at every step, nobody accountable", avec: "One single contact, identified, reachable on WhatsApp or email" },
  ],
};

/** Données du calculateur d'estimation — valeurs de test. */
export const calculator = {
  profiles: [
    { slug: "diaspora", label: "Diaspora", icon: "globe" },
    { slug: "entrepreneur-local", label: "Entrepreneur local", icon: "rocket" },
    { slug: "investisseur-etranger", label: "Investisseur", icon: "building" },
    { slug: "pme-existante", label: "PME", icon: "chart" },
  ],
  list: [
    { slug: "domiciliation", name: "Domiciliation", meta: "Pack Essential, sans engagement", price: 25000, days: 2 },
    { slug: "creation", name: "Création d'entreprise", meta: "SARL, dossier complet (frais FEDPAWA)", price: 100000, days: 10 },
    { slug: "fiscalite", name: "Fiscalité", meta: "Déclarations mensuelles (régime simplifié)", price: 35000, days: 5 },
    { slug: "oapi", name: "Dépôt de marque OAPI", meta: "Protection sur 17 États (à partir de)", price: 200000, days: 90 },
    { slug: "contrats", name: "Contrat sur mesure", meta: "Commercial, travail ou partenariat (à partir de)", price: 50000, days: 5 },
  ],
  i18n: {
    fr: {
      profileLabel: "Votre profil",
      servicesLabel: "Services souhaités",
      totalLabel: "Estimation totale",
      delay: "Délai indicatif : environ {n} jours",
      noService: "Cochez au moins un service",
      note: "Estimation indicative — devis détaillé gratuit sous 24 h. Le prix des services mensuels est ramené au mois. Tarifs = frais de service FEDPAWA, hors frais administratifs.",
      cta: "Recevoir mon devis gratuit",
      profilesHint: "Parcours optimisé pour le profil : {p}",
    },
    en: {
      profileLabel: "Your profile",
      servicesLabel: "Services needed",
      totalLabel: "Total estimate",
      delay: "Indicative lead time: about {n} days",
      noService: "Tick at least one service",
      note: "Indicative estimate — free detailed quote within 24 h. Monthly services are shown per month. Rates = FEDPAWA service fees, administrative costs not included.",
      cta: "Get my free quote",
      profilesHint: "Journey optimised for the profile: {p}",
    },
  },
};

const nosServices = {
  fr: {
    hero: {
      badge: "Nos services",
      h1: "Tout ce que FEDPAWA fait pour votre entreprise — et comment.",
      subtitle: "Cinq métiers, une seule équipe, à Douala Logpom",
      text: "Domicilier, créer, déclarer, protéger, contractualiser : cinq métiers, une seule équipe, à Douala Logpom. Choisissez un service pour voir ce qu'il comprend et comment se déroule votre dossier, étape par étape.",
      cta: "Trouver le service qu'il me faut",
      ctaHref: "#grille",
    },
    gridTitle: "Les cinq services",
    gridText:
      "Cliquez sur un service : sa fiche détaillée s'affiche en dessous, avec ce qui est inclus, le délai indicatif et le prix à partir de.",
    detailTitle: "Fiche du service sélectionné",
    tabs: { presentation: "Présentation", inclus: "Inclus", delai: "Délai indicatif", prix: "Prix à partir de" },
    compareTitle: "Quel service pour quel besoin ?",
    compareText:
      "Le tableau ci-dessous résume, service par service, à qui il s'adresse, son délai indicatif et son livrable principal.",
    compareHeaders: { service: "Service", pourQui: "Pour qui", delai: "Délai indicatif", livrable: "Livrable principal" },
    toggleTitle: "Seul ou avec FEDPAWA ?",
    toggleText:
      "Basculez entre les deux situations pour voir ce qui change concrètement sur cinq points clés de la vie d'une entreprise au Cameroun.",
    calcTitle: "Estimez votre budget en direct",
    calcText:
      "Cochez les services dont vous avez besoin : l'estimation en FCFA et le délai indicatif se calculent en temps réel. Vous recevez le devis détaillé gratuit sous 24 h.",
    howTitle: "Comment ça marche",
    howText:
      "Le parcours en quatre étapes dépend du service choisi ci-dessus : les cinq parcours sont détaillés.",
    howFor: "Parcours affiché pour",
    ctaFinal: {
      text: "Vous ne savez pas par où commencer ? Un conseiller vous oriente vers le bon service en quelques minutes.",
      primary: "Créer mon dossier",
      secondary: "Parler à un conseiller",
      faqLink: "Voir aussi la FAQ pour les réponses rapides",
    },
    seo: {
      title: "Nos services et notre méthode | FEDPAWA",
      description:
        "Domiciliation, création d'entreprise, fiscalité, OAPI et contrats : découvrez ce que nous faisons et le déroulé de chaque parcours.",
    },
  },
  en: {
    hero: {
      badge: "Our services",
      h1: "Everything FEDPAWA does for your company — and how.",
      subtitle: "Five trades, one single team, in Douala Logpom",
      text: "Domicile, incorporate, file, protect, contract: five trades, one single team, in Douala Logpom. Pick a service to see what it includes and how your file will run, step by step.",
      cta: "Find the service I need",
      ctaHref: "#grille",
    },
    gridTitle: "The five services",
    gridText:
      "Click a service: its detailed sheet appears below, with what is included, the indicative timeframe and the starting price.",
    detailTitle: "Selected service sheet",
    tabs: { presentation: "Overview", inclus: "Included", delai: "Indicative timeframe", prix: "Starting price" },
    compareTitle: "Which service for which need?",
    compareText:
      "The table below summarises, service by service, who it is for, its indicative timeframe and its main deliverable.",
    compareHeaders: { service: "Service", pourQui: "For whom", delai: "Indicative timeframe", livrable: "Main deliverable" },
    toggleTitle: "On your own or with FEDPAWA?",
    toggleText:
      "Switch between the two situations to see what concretely changes on five key points of a company's life in Cameroon.",
    calcTitle: "Estimate your budget live",
    calcText:
      "Tick the services you need: the FCFA estimate and indicative lead time are computed in real time. You receive the free detailed quote within 24 h.",
    howTitle: "How it works",
    howText:
      "The four-step process depends on the service selected above: all five journeys are detailed.",
    howFor: "Journey shown for",
    ctaFinal: {
      text: "Not sure where to start? An advisor points you to the right service in a few minutes.",
      primary: "Create my file",
      secondary: "Talk to an advisor",
      faqLink: "Also see the FAQ for quick answers",
    },
    seo: {
      title: "Our services and our method | FEDPAWA",
      description:
        "Domiciliation, company formation, taxation, OAPI and contracts: discover what we do and how each journey runs.",
    },
  },
};

export function getNosServices(locale) {
  return nosServices[locale === "en" ? "en" : "fr"];
}
