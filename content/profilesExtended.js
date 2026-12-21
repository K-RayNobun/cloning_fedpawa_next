// Extensions de contenu pour les pages /profils/[profil] — inspirées de
// l'architecture longue des pages « industrie » professionnelles (hero social
// proof + bullets, bande de stats animées, formules tarifées, simulation
// animée du parcours, FAQ élargie). FR + EN.
// VALEURS DE TEST : cohérentes avec content/services.js et content/faq.js.

export const extendedProfiles = {
  diaspora: {
    fr: {
      heroKicker: "Création d'entreprise à distance, pensée pour la diaspora",
      heroBullets: [
        "Mandats et statuts préparés par nos équipes, sans déplacement",
        "Dossier instruit au Cameroun par des spécialistes du droit OHADA",
        "Suivi étape par étape dans votre espace client, comme un colis",
        "Adresse commerciale de domiciliation à Logpom, Douala",
      ],
      trust: { strong: "11 jours ouvrés", label: "d'immatriculation en moyenne constatée" },
      stats: [
        [84, "entreprises créées pour la diaspora"],
        [11, "jours ouvrés d'immatriculation en moyenne"],
        ["100 %", "du parcours réalisé à distance"],
      ],
      plans: [
        {
          name: "Essentiel",
          price: "100 000 FCFA",
          priceNote: "frais FEDPAWA — hors frais administratifs (notaire, greffe au coût réel)",
          features: [
            "Diagnostic visioconférence et plan écrit",
            "Statuts, mandat et déclarations préparés",
            "Immatriculation au registre du commerce",
            "Kit du dirigeant numérique",
          ],
          cta: "Démarrer",
        },
        {
          name: "Lancement",
          popular: true,
          price: "dès 175 000 FCFA",
          priceNote: "création + domiciliation Essential 3 mois — frais FEDPAWA, hors frais administratifs",
          features: [
            "Tout l'Essentiel, plus :",
            "Attestation de domiciliation à Logpom",
            "Courrier numérisé pendant 3 mois",
            "Interlocuteur dédié sur WhatsApp",
          ],
          cta: "Démarrer",
        },
        {
          name: "Sur mesure",
          price: "Par devis",
          priceNote: "réponse sous 24 h",
          features: [
            "SA, succursale ou structures complexes",
            "Associés multiples résidant à l'étranger",
            "Domiciliation longue durée",
            "Calendrier de paiement par étapes",
          ],
          cta: "Parler à un conseiller",
        },
      ],
      walkthrough: {
        title: "Ce qui se passe quand vous confiez votre dossier",
        text: "Une simulation de votre espace client, étape par étape — exactement le suivi que vous verrez en vrai, sans surprise.",
        chips: ["Documents", "Statuts", "Immatriculation", "Kit final"],
        beats: [
          { title: "Rendez-vous pris", sub: "Créneau de diagnostic de 30 minutes confirmé par e-mail." },
          { title: "Devis détaillé reçu", sub: "Plan écrit et devis poste par poste, sous 24 heures." },
          { title: "Documents transmis", sub: "Vos pièces numérisées sont déposées dans l'espace sécurisé." },
          { title: "Actes constitués", sub: "Statuts et mandats préparés et validés par nos équipes juridiques." },
          { title: "Dépôt au greffe", sub: "Immatriculation engagée ; l'avancement s'affiche en temps réel." },
          { title: "Kit remis", sub: "Documents officiels et attestation d'adresse disponibles au téléchargement." },
        ],
      },
      faqSlugs: ["q7", "q15", "q16", "q6", "q8", "q17"],
    },
    en: {
      heroKicker: "Remote company formation, designed for the diaspora",
      heroBullets: [
        "Mandates and articles prepared and validated by our legal team, no travel required",
        "File handled in Cameroon by OHADA company-law specialists",
        "Step-by-step tracking in your client area, like a parcel",
        "Registered domiciliation address in Logpom, Douala",
      ],
      trust: { strong: "11 business days", label: "average incorporation time observed" },
      stats: [
        [84, "companies created for diaspora clients"],
        [11, "average business days to incorporate"],
        ["100%", "of the track fully remote"],
      ],
      plans: [
        {
          name: "Essential",
          price: "100,000 FCFA",
          priceNote: "FEDPAWA fees — administrative costs (notary, registry) at actual cost",
          features: [
            "Video-call diagnostic and written plan",
            "Articles, mandate and declarations prepared",
            "Incorporation in the trade register",
            "Digital directors' kit",
          ],
          cta: "Get started",
        },
        {
          name: "Lancement",
          popular: true,
          price: "from 175,000 FCFA",
          priceNote: "formation + 3-month Essential domiciliation — FEDPAWA fees, excl. admin costs",
          features: [
            "Everything in Essential, plus:",
            "Domiciliation certificate in Logpom",
            "Digitised mail for 3 months",
            "Dedicated contact on WhatsApp",
          ],
          cta: "Get started",
        },
        {
          name: "Custom",
          price: "On quote",
          priceNote: "reply within 24 h",
          features: [
            "SA, branch office or complex structures",
            "Multiple partners living abroad",
            "Long-term domiciliation",
            "Milestone payment schedule",
          ],
          cta: "Talk to an advisor",
        },
      ],
      walkthrough: {
        title: "What happens when you hand your file over",
        text: "A simulation of your client area, step by step — exactly the tracking you will see for real, with no surprises.",
        chips: ["Documents", "Articles", "Incorporation", "Final kit"],
        beats: [
          { title: "Appointment booked", sub: "30-minute diagnostic slot confirmed by email." },
          { title: "Detailed quote received", sub: "Written plan and line-by-line quote, within 24 hours." },
          { title: "Documents submitted", sub: "Your scanned documents are uploaded to the secure space." },
          { title: "Acts constituted", sub: "Articles and mandates prepared and validated by our legal team." },
          { title: "Filed with the registry", sub: "Incorporation underway; progress shows in real time." },
          { title: "Kit handed over", sub: "Official documents and address certificate available for download." },
        ],
      },
      faqSlugs: ["q7", "q15", "q16", "q6", "q8", "q17"],
    },
  },

  "entrepreneur-local": {
    fr: {
      heroKicker: "De la première demande à l'immatriculation, accompagné pas à pas",
      heroBullets: [
        "Recommandation écrite de la forme juridique adaptée",
        "Dossier unique préparé, déposé et suivi par FEDPAWA",
        "Devis détaillé poste par poste avant tout engagement",
        "Kit du dirigeant avec calendrier fiscal de première année",
      ],
      trust: { strong: "100 000 FCFA", label: "frais FEDPAWA de création — hors frais administratifs" },
      stats: [
        [126, "entrepreneurs accompagnés vers l'immatriculation"],
        [9, "jours d'immatriculation en moyenne (2024)"],
        ["0", "frais cachés : tout est détaillé au devis"],
      ],
      plans: [
        {
          name: "Essentiel",
          price: "100 000 FCFA",
          priceNote: "frais FEDPAWA — hors frais administratifs (notaire, greffe au coût réel)",
          features: [
            "Diagnostic et recommandation écrite",
            "Constitution et vérification du dossier",
            "Dépôt au greffe et immatriculation",
            "Kit du dirigeant numérique",
          ],
          cta: "Démarrer",
        },
        {
          name: "Création + domiciliation",
          popular: true,
          price: "dès 175 000 FCFA",
          priceNote: "création + domiciliation Essential 3 mois — frais FEDPAWA, hors frais administratifs",
          features: [
            "Tout l'Essentiel, plus :",
            "Attestation d'adresse acceptée par les banques",
            "Courrier numérisé pendant 3 mois",
            "Bureau privé inclus (6 h/mois)",
          ],
          cta: "Démarrer",
        },
        {
          name: "Création + fiscalité",
          price: "Par devis",
          priceNote: "réponse sous 24 h",
          features: [
            "Tout l'Essentiel, plus :",
            "Calendrier fiscal de première année",
            "Déclarations mensuelles prises en charge",
            "Assistance en cas de contrôle",
          ],
          cta: "Parler à un conseiller",
        },
      ],
      walkthrough: {
        title: "Ce qui se passe quand vous confiez votre dossier",
        text: "Une simulation de votre espace client, étape par étape — du diagnostic jusqu'au kit du dirigeant.",
        chips: ["Dossier", "Greffe", "Immatriculation", "Kit dirigeant"],
        beats: [
          { title: "Diagnostic réalisé", sub: "Forme juridique recommandée par écrit sous 48 heures." },
          { title: "Devis validé", sub: "Vous validez le devis détaillé poste par poste." },
          { title: "Dossier constitué", sub: "Vos pièces sont vérifiées et le dossier est complet." },
          { title: "Dépôt au greffe", sub: "Le dossier est déposé ; le suivi commence dans l'espace client." },
          { title: "Immatriculation obtenue", sub: "Votre numéro au registre du commerce est enregistré." },
          { title: "Kit du dirigeant remis", sub: "Documents officiels et calendrier fiscal au téléchargement." },
        ],
      },
      faqSlugs: ["q5", "q6", "q8", "q2", "q3", "q17"],
    },
    en: {
      heroKicker: "From first request to incorporation, guided step by step",
      heroBullets: [
        "Written recommendation of the right legal form",
        "A single file prepared, filed and followed up by FEDPAWA",
        "Line-by-line detailed quote before any commitment",
        "Directors' kit with the first-year tax calendar",
      ],
      trust: { strong: "100,000 FCFA", label: "FEDPAWA formation fees — administrative costs not included" },
      stats: [
        [126, "entrepreneurs supported to incorporation"],
        [9, "average incorporation days (2024)"],
        ["0", "hidden fees: everything is detailed in the quote"],
      ],
      plans: [
        {
          name: "Essential",
          price: "100,000 FCFA",
          priceNote: "FEDPAWA fees — administrative costs (notary, registry) at actual cost",
          features: [
            "Diagnostic and written recommendation",
            "File building and verification",
            "Registry filing and incorporation",
            "Digital directors' kit",
          ],
          cta: "Get started",
        },
        {
          name: "Formation + domiciliation",
          popular: true,
          price: "from 175,000 FCFA",
          priceNote: "formation + 3-month Essential domiciliation — FEDPAWA fees, excl. admin costs",
          features: [
            "Everything in Essential, plus:",
            "Address certificate accepted by banks",
            "Digitised mail for 3 months",
            "Private office included (6 h/month)",
          ],
          cta: "Get started",
        },
        {
          name: "Formation + taxation",
          price: "On quote",
          priceNote: "reply within 24 h",
          features: [
            "Everything in Essential, plus:",
            "First-year tax calendar",
            "Monthly filings taken care of",
            "Assistance during audits",
          ],
          cta: "Talk to an advisor",
        },
      ],
      walkthrough: {
        title: "What happens when you hand your file over",
        text: "A simulation of your client area, step by step — from the diagnostic to the directors' kit.",
        chips: ["File", "Registry", "Incorporation", "Directors' kit"],
        beats: [
          { title: "Diagnostic completed", sub: "Legal form recommended in writing within 48 hours." },
          { title: "Quote validated", sub: "You approve the line-by-line detailed quote." },
          { title: "File complete", sub: "Your documents are verified and the file is complete." },
          { title: "Filed with the registry", sub: "The file is submitted; tracking starts in the client area." },
          { title: "Incorporation granted", sub: "Your trade register number is recorded." },
          { title: "Directors' kit handed over", sub: "Official documents and tax calendar available for download." },
        ],
      },
      faqSlugs: ["q5", "q6", "q8", "q2", "q3", "q17"],
    },
  },

  "investisseur-etranger": {
    fr: {
      heroKicker: "Implantation structurée à Douala, du dépôt OAPI au siège social",
      heroBullets: [
        "Filiale, bureau de représentation ou partenariat : structure recommandée par écrit",
        "Dépôts OAPI couvrant 17 États membres en une seule démarche",
        "Interlocuteur unique francophone et anglophone",
        "Point de situation mensuel écrit et reporting à la demande",
      ],
      trust: { strong: "17 États", label: "couverts par un seul dépôt de marque OAPI" },
      stats: [
        [18, "implantations structurées à Douala"],
        [17, "États couverts par un dépôt OAPI"],
        [1, "interlocuteur unique de bout en bout"],
      ],
      plans: [
        {
          name: "Représentation",
          price: "dès 100 000 FCFA",
          priceNote: "bureau de représentation ou SARL — frais FEDPAWA, hors frais administratifs",
          features: [
            "Statuts et actes constitutifs préparés",
            "Immatriculation au greffe",
            "Domiciliation du siège à Logpom",
            "Courrier numérisé pendant 1 mois",
          ],
          cta: "Démarrer",
        },
        {
          name: "Filiale + OAPI",
          popular: true,
          price: "dès 300 000 FCFA",
          priceNote: "création + domiciliation 3 mois + dépôt OAPI — frais FEDPAWA, hors frais administratifs",
          features: [
            "Tout « Représentation », plus :",
            "Dépôt de marque à l'OAPI",
            "Contrat de licence si nécessaire",
            "Courrier numérisé pendant 3 mois",
          ],
          cta: "Démarrer",
        },
        {
          name: "Implantation complète",
          price: "Par devis",
          priceNote: "réponse sous 24 h",
          features: [
            "Analyse sectorielle préalable",
            "Fiscalité et déclarations initiales",
            "Contrats commerciaux et de travail",
            "Point mensuel écrit et reporting",
          ],
          cta: "Parler à un conseiller",
        },
      ],
      walkthrough: {
        title: "Ce qui se passe quand vous confiez votre implantation",
        text: "Une simulation de votre espace client, étape par étape — de l'étude d'implantation au premier point mensuel.",
        chips: ["Structure", "Greffe", "OAPI", "Reporting"],
        beats: [
          { title: "Étude d'implantation", sub: "Structure cible et calendrier validés par écrit." },
          { title: "Actes préparés", sub: "Statuts et déclarations rédigés par nos équipes juridiques." },
          { title: "Dépôts au greffe", sub: "Immatriculation engagée ; le suivi s'affiche dans l'espace client." },
          { title: "Siège domicilié", sub: "Adresse de Logpom activée, courrier numérisé." },
          { title: "Marque déposée", sub: "Dépôt OAPI enregistré pour 17 États, 10 ans de protection." },
          { title: "Mise en service", sub: "Premier point mensuel écrit remis ; vos opérations sont couvertes." },
        ],
      },
      faqSlugs: ["q14", "q12", "q13", "q1", "q4", "q18"],
    },
    en: {
      heroKicker: "Structured market entry in Douala, from OAPI filing to registered office",
      heroBullets: [
        "Subsidiary, representative office or partnership: structure recommended in writing",
        "OAPI filings covering 17 member states in a single step",
        "One single French- and English-speaking contact",
        "Written monthly status report and on-demand reporting",
      ],
      trust: { strong: "17 states", label: "covered by a single OAPI trademark filing" },
      stats: [
        [18, "market entries structured in Douala"],
        [17, "states covered by an OAPI filing"],
        [1, "single contact from start to finish"],
      ],
      plans: [
        {
          name: "Representation",
          price: "from 100,000 FCFA",
          priceNote: "representative office or SARL — FEDPAWA fees, excl. admin costs",
          features: [
            "Articles and constitutive acts prepared",
            "Incorporation with the registry",
            "Registered office in Logpom",
            "Digitised mail for 1 month",
          ],
          cta: "Get started",
        },
        {
          name: "Subsidiary + OAPI",
          popular: true,
          price: "from 300,000 FCFA",
          priceNote: "formation + 3-month domiciliation + OAPI filing — FEDPAWA fees, excl. admin costs",
          features: [
            "Everything in Representation, plus:",
            "Trademark filed with the OAPI",
            "Licence agreement if needed",
            "Digitised mail for 3 months",
          ],
          cta: "Get started",
        },
        {
          name: "Full market entry",
          price: "On quote",
          priceNote: "reply within 24 h",
          features: [
            "Prior sector analysis",
            "Taxation and initial declarations",
            "Commercial and employment contracts",
            "Written monthly report and reporting",
          ],
          cta: "Talk to an advisor",
        },
      ],
      walkthrough: {
        title: "What happens when you hand your market entry over",
        text: "A simulation of your client area, step by step — from the entry study to the first monthly report.",
        chips: ["Structure", "Registry", "OAPI", "Reporting"],
        beats: [
          { title: "Entry study", sub: "Target structure and timeline validated in writing." },
          { title: "Acts prepared", sub: "Articles and declarations drafted by our legal teams." },
          { title: "Registry filings", sub: "Incorporation underway; tracking shows in the client area." },
          { title: "Office domiciled", sub: "Logpom address activated, mail digitised." },
          { title: "Trademark filed", sub: "OAPI filing recorded for 17 states, 10 years of protection." },
          { title: "Go-live", sub: "First written monthly report delivered; your operations are covered." },
        ],
      },
      faqSlugs: ["q14", "q12", "q13", "q1", "q4", "q18"],
    },
  },

  "pme-existante": {
    fr: {
      heroKicker: "Votre socle administratif piloté au quotidien par FEDPAWA",
      heroBullets: [
        "Déclarations mensuelles et annuelles prises en charge",
        "Contrats commerciaux et de travail rédigés ou relus",
        "Domiciliation commerciale avec attestation acceptée par les banques",
        "Un interlocuteur unique, tout visible dans l'espace client",
      ],
      trust: { strong: "18 mois", label: "sans déclaration en retard chez nos clients PME" },
      stats: [
        [34, "PME accompagnées au quotidien"],
        [18, "mois sans retard constaté (moyenne)"],
        [3, "piliers : fiscalité, contrats, domiciliation"],
      ],
      plans: [
        {
          name: "Domiciliation Essential",
          price: "25 000 FCFA/mois",
          priceNote: "sans frais d'installation",
          features: [
            "Adresse commerciale à Logpom",
            "Courrier reçu et numérisé",
            "Attestation d'adresse pour les banques",
            "Suivi du courrier dans l'espace client",
          ],
          cta: "Souscrire",
        },
        {
          name: "Domiciliation Business",
          popular: true,
          price: "45 000 FCFA/mois",
          priceNote: "sans frais d'installation",
          features: [
            "Tout l'Essentiel, plus :",
            "Réexpédition physique mensuelle du courrier",
            "Bureau privé 10 h/mois (Wifi haute performance)",
            "Téléphone dédié avec messagerie",
            "Attestation et documents officiels",
          ],
          cta: "Souscrire",
        },
        {
          name: "Socle complet PME",
          price: "Par devis",
          priceNote: "audit initial gratuit",
          features: [
            "Audit de socle initial offert",
            "Fiscalité et calendrier déclaratif",
            "Contrats rédigés par nos équipes",
            "Interlocuteur unique et point mensuel",
          ],
          cta: "Parler à un conseiller",
        },
      ],
      walkthrough: {
        title: "Ce qui se passe quand vous nous confiez votre socle",
        text: "Une simulation de votre espace client, étape par étape — de l'audit initial au suivi mensuel.",
        chips: ["Audit", "Fiscalité", "Contrats", "Suivi"],
        beats: [
          { title: "Audit de socle réalisé", sub: "État des lieux fiscal, contractuel et de l'adresse." },
          { title: "Plan de conformité validé", sub: "Plan chiffré, organisé par priorité, validé avec vous." },
          { title: "Déclarations remises à jour", sub: "Rattrapage effectué, calendrier fiscal installé." },
          { title: "Contrats sécurisés", sub: "Vos contrats clients et fournisseurs sont relus ou rédigés." },
          { title: "Adresse domiciliée", sub: "Attestation d'adresse disponible dans l'espace client." },
          { title: "Suivi mensuel lancé", sub: "Chaque échéance rappelée ; un interlocuteur unique pour tout." },
        ],
      },
      faqSlugs: ["q9", "q10", "q11", "q2", "q4", "q18"],
    },
    en: {
      heroKicker: "34 SMEs run their administrative foundation with FEDPAWA",
      heroBullets: [
        "Monthly and annual filings taken care of",
        "Commercial and employment contracts drafted or reviewed",
        "Commercial domiciliation with a bank-accepted address certificate",
        "One single contact, everything visible in the client area",
      ],
      trust: { strong: "18 months", label: "without a single late filing among our SME clients" },
      stats: [
        [34, "SMEs supported day to day"],
        [18, "months without a late filing (average)"],
        [3, "pillars: tax, contracts, domiciliation"],
      ],
      plans: [
        {
          name: "Domiciliation Essential",
          price: "25,000 FCFA/month",
          priceNote: "no setup fee",
          features: [
            "Business address in Logpom",
            "Mail received and digitised",
            "Address certificate for banks",
            "Mail tracking in the client area",
          ],
          cta: "Subscribe",
        },
        {
          name: "Business Domiciliation",
          popular: true,
          price: "45,000 FCFA/month",
          priceNote: "no setup fee",
          features: [
            "Everything in Essential, plus:",
            "Monthly physical mail forwarding",
            "10 h/month private office (high-performance Wi-Fi)",
            "Dedicated phone line with voicemail",
            "Certificate and official documents",
          ],
          cta: "Subscribe",
        },
        {
          name: "Full SME foundation",
          price: "On quote",
          priceNote: "free initial audit",
          features: [
            "Initial foundation audit included",
            "Taxation and filing calendar",
            "Contracts drafted by our teams",
            "Single contact and monthly report",
          ],
          cta: "Talk to an advisor",
        },
      ],
      walkthrough: {
        title: "What happens when you hand your foundation over",
        text: "A simulation of your client area, step by step — from the initial audit to the monthly follow-up.",
        chips: ["Audit", "Tax", "Contracts", "Follow-up"],
        beats: [
          { title: "Foundation audit completed", sub: "A review of your tax, contractual and address situation." },
          { title: "Compliance plan validated", sub: "A costed plan, organised by priority, validated with you." },
          { title: "Filings brought up to date", sub: "Catch-up completed, tax calendar installed." },
          { title: "Contracts secured", sub: "Your customer and supplier contracts are reviewed or drafted." },
          { title: "Address domiciled", sub: "Address certificate available in the client area." },
          { title: "Monthly follow-up launched", sub: "Every deadline reminded; one single contact for everything." },
        ],
      },
      faqSlugs: ["q9", "q10", "q11", "q2", "q4", "q18"],
    },
  },
};

export function getExtended(slug, locale) {
  return extendedProfiles[slug]?.[locale === "en" ? "en" : "fr"] || null;
}
