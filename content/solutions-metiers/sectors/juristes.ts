// ==========================================================
// FEDPAWA — Solutions Métiers : JURISTES & AVOCATS
// Page exemplaire du gabarit sectoriel (FR + EN).
// ==========================================================

import type { SectorContent } from "./types";

export const juristesFR: SectorContent = {
  slug: "juristes",
  anim: "timeline",
  hero: {
    kicker: "Solutions Métiers — Juristes & Avocats",
    title: "Un cabinet d'avocats crédible à Douala, sans bail commercial",
    lead: "Votre lettre de mission mérite une adresse qui inspire confiance dès la première ligne. FEDPAWA installe votre cabinet à Logpom, Douala : siège social officiel, courrier des greffes et des clients reçu et numérisé le jour même, réceptionniste bilingue qui répond au nom de votre cabinet, et bureau de direction pour vos consultations. Vous exercez, nous tenons l'infrastructure.",
    stats: [
      { value: 48, suffix: " h", label: "pour ouvrir votre cabinet" },
      { value: 17, label: "pays OAPI pour protéger votre marque" },
      { value: 0, label: "caution pluriannuelle à immobiliser" },
    ],
  },
  defis: [
    { titre: "L'adresse fait foi", texte: "Le greffe, la banque et vos clients exigent un siège social matériel. Un domicilié à contacter sur une boîte personnelle fragilise chaque courrier officiel, chaque signification, chaque virement de provision." },
    { titre: "Les charges écrasent les jeunes cabinets", texte: "Un bail commercial 3-6-9 à Douala immobilise caution et loyers avant le premier client. Pour un jeune avocat ou un cabinet en croissance, c'est du carburant brûlé avant le décollage." },
    { titre: "Courrier sensible et délais de procédure", texte: "Significations, convocations, notifications de la DGI : un pli perdu ou découvert en retard peut coûter une affaire entière. Il faut un accueil présent, un scan systématique et une alerte immédiate." },
    { titre: "La conformité ne pardonne pas", texte: "Cabinet non déclaré au régime fiscal adapté, contrats de mandat banals, marque du cabinet non déposée : autant de faiblesses qu'un contrôle ou un concurrent peut exploiter." },
  ],
  services: [
    { service: "domiciliation", titre: "Votre siège au nom du cabinet", texte: "Adresse de siège social à Logpom, Douala, acceptée par les greffes et les banques. Courrier reçu, scanné, archivé et notifié par e-mail et WhatsApp à chaque réception — significations comprises." },
    { service: "creation", titre: "Constitution du cabinet", texte: "SEL, SARL d'avocats ou cabinet individuel : statuts conformes aux Actes Uniformes OHADA, dépôt au greffe, RCCM et NIU remis dans votre Kit Corporate." },
    { service: "fiscalite", titre: "Régime fiscal tenu pour vous", texte: "Déclarations mensuelles et DSF déposées à temps, ANR pour soumissionner et libérer vos provisions, assistance en cas de contrôle : votre cabinet reste irréprochable face à la DGI." },
    { service: "oapi", titre: "La marque du cabinet protégée", texte: "Dépôt OAPI du nom et du logo du cabinet, opposable dans 17 pays. Les actifs de vos clients (logiciels juridiques, méthodologies) peuvent aussi être sécurisés." },
    { service: "contrats", titre: "Vos modèles audités et verrouillés", texte: "Lettres de mission, NDAs, conventions d'honoraires : rédaction et audit conformes au Code du travail et à l'OHADA, avec clauses de responsabilité et de confidentialité musclées." },
  ],
  animSection: {
    titre: "Du premier client à l'audience : votre cabinet, étape par étape",
    intro: "Le parcours d'un cabinet domicilié chez FEDPAWA, du jour de la souscription à la première audience tenue depuis votre bureau de direction.",
    steps: [
      ["Jour 1 — Souscription et convention", "Vous choisissez votre pack (Essential, Business ou Premium), signez la Convention de mise à disposition en ligne et recevez votre attestation de domiciliation : elle fait foi auprès du greffe et des banques."],
      ["Semaine 1 — Formalités et immatriculation", "Si le cabinet est en création, nos équipes déposent les statuts et obtiennent RCCM et NIU. L'adresse FEDPAWA figure sur tous les documents officiels dès le premier jour."],
      ["Mois 1 — Courrier et téléphone actifs", "Votre courrier (greffe, clients, administrations) arrive à Logpom, est scanné et notifié par e-mail et WhatsApp. Avec le pack Premium, la réceptionniste bilingue répond au nom du cabinet et transmet chaque appel."],
      ["En continu — Consultations et croissance", "Réservez le bureau de direction pour vos consultations confidentielles, externalisez la fiscalité du cabinet, protégez votre marque OAPI et faites auditer vos modèles de contrats à mesure que la clientèle grandit."],
    ],
  },
  avantages: [
    { titre: "Attestation acceptée partout", texte: "Banques, greffes, client institutionnels : l'attestation FEDPAWA ouvre les portes qui refusent les boîtes postales." },
    { titre: "Zéro pli raté", texte: "Scan systématique + notification e-mail/WhatsApp : une convocation ne dort plus une semaine dans une boîte vide." },
    { titre: "Standard au nom du cabinet", texte: "Réceptionniste bilingue (pack Premium) : vos clients entendent un vrai accueil, pas une boîte vocale." },
    { titre: "Bureau de direction sur réservation", texte: "Recevez un client ou préparez une plaidoirie dans un bureau privé climatisé, café inclus." },
    { titre: "Fiscalité du cabinet externalisée", texte: "Veille réglementaire permanente et déclarations déposées à temps, dès 35 000 FCFA/mois en régime simplifié." },
    { titre: "Sans engagement lourd", texte: "Aucun bail 3-6-9 : la Convention exclut expressément le statut des baux commerciaux OHADA. Vous restez libre." },
  ],
  temoignages: [
    { badge: "juristes", texte: "J'ai ouvert mon cabinet seul après huit ans dans une étude. L'adresse FEDPAWA a suffi pour ouvrir le compte bancaire professionnel du cabinet et recevoir les notifications du greffe dès la première semaine.", auteur: "Maître A. K. — Douala", contexte: "Cabinet individuel en droit des affaires" },
    { badge: "juristes", texte: "Mes clients étrangers veulent un interlocuteur joignable et une adresse matérielle. La réceptionniste répond au nom du cabinet et chaque courrier scanné arrive dans mon e-mail le jour même, même quand je suis en mission hors du pays.", auteur: "Me B. N. — Yaoundé", contexte: "Cabinet de conseil juridique, clients internationaux" },
  ],
  faq: [
    { q: "L'attestation de domiciliation est-elle acceptée pour l'inscription au barreau et l'ouverture du compte du cabinet ?", a: "Oui. La Convention de mise à disposition et l'attestation d'adresse FEDPAWA sont acceptées par les greffes, les banques et la plupart des administrations. Pour les pièces propres à l'ordre (certificats, casier), nos équipes création d'entreprise vous accompagnent séparément." },
    { q: "Puis-je recevoir des significations et courriers judiciaires à l'adresse ?", a: "Oui. Tous les plis sont reçus à l'accueil, scannés le jour même et notifiés par e-mail et WhatsApp. Vous décidez ensuite du retrait, du scan complémentaire ou de la réexpédition." },
    { q: "Comment fonctionne le standard téléphonique du cabinet ?", a: "Avec le pack Premium, un numéro local dédié est attribué au cabinet : la réceptionniste bilingue répond au nom de votre cabinet, prend les messages et les transmet instantanément par WhatsApp ou e-mail." },
    { q: "Puis-je recevoir des clients au cabinet ?", a: "Oui. Le bureau de direction executive est réservable : avec le pack Premium, 15 heures par mois sont incluses, dans un bureau privé climatisé avec connexion haut débit et café pour vos invités." },
  ],
  cta: {
    titre: "Installez votre cabinet là où il sera pris au sérieux.",
    texte: "Choisissez votre pack, signez la convention en ligne et recevez votre attestation de domiciliation. Le cabinet exerce, FEDPAWA tient l'infrastructure.",
    bouton: "Souscrire mon pack de domiciliation",
  },
  metaTitle: "Domiciliation pour avocats et cabinets juridiques à Douala | FEDPAWA",
  metaDescription: "Siège social crédible pour avocats et juristes à Douala : courrier scanné, standard bilingue, bureau de consultation, création du cabinet et fiscalité. Dès 25 000 FCFA/mois.",
};

export const juristesEN: SectorContent = {
  slug: "juristes",
  anim: "timeline",
  hero: {
    kicker: "Industry Solutions — Legal Professionals",
    title: "A credible law practice in Douala, without a commercial lease",
    lead: "Your engagement letters deserve an address that inspires trust from the first line. FEDPAWA sets up your practice in Logpom, Douala: official registered office, court and client mail received and scanned the same day, a bilingual receptionist answering in your firm's name, and an executive office for client consultations. You practise law; we run the infrastructure.",
    stats: [
      { value: 48, suffix: " h", label: "to open your practice" },
      { value: 17, label: "OAPI countries to protect your brand" },
      { value: 0, label: "multi-year deposit to freeze" },
    ],
  },
  defis: [
    { titre: "The address carries weight", texte: "Court registries, banks and clients expect a physical registered office. Operating from a personal mailbox weakens every official letter, every service of process, every retainer transfer." },
    { titre: "Overheads crush young practices", texte: "A commercial lease in Douala locks deposits and rents before the first client. For a young attorney or a growing firm, that is fuel burnt before take-off." },
    { titre: "Sensitive mail and procedural deadlines", texte: "Services of process, summonses, tax notifications: a lost letter or a late discovery can cost an entire case. You need a staffed front desk, systematic scanning and instant alerts." },
    { titre: "Compliance forgives nothing", texte: "A practice on the wrong tax regime, loosely drafted engagement letters, an unregistered firm brand: weaknesses a tax audit or a competitor can exploit." },
  ],
  services: [
    { service: "domiciliation", titre: "Your firm's registered office", texte: "Registered office address in Logpom, Douala, accepted by courts and banks. Mail received, scanned, archived and notified by email and WhatsApp on every receipt — including court process." },
    { service: "creation", titre: "Incorporating the practice", texte: "Professional LLC or sole practice: OHADA-compliant articles, registry filings, and the RCCM and NIU delivered in your Corporate Kit." },
    { service: "fiscalite", titre: "Tax compliance handled", texte: "Monthly filings and annual returns on time, tax clearance certificates for tenders and payments, audit assistance: your practice stays impeccable before the tax authority." },
    { service: "oapi", titre: "Your firm's brand protected", texte: "OAPI registration of the firm's name and logo, enforceable across 17 countries. Client assets (legal software, methodologies) can be secured too." },
    { service: "contrats", titre: "Your templates audited and locked", texte: "Engagement letters, NDAs, fee agreements: drafting and auditing under Cameroonian labour law and OHADA, with strong liability and confidentiality clauses." },
  ],
  animSection: {
    titre: "From the first client to the hearing: your practice, step by step",
    intro: "The journey of a FEDPAWA-domiciled practice, from subscription day to the first hearing prepared from your executive office.",
    steps: [
      ["Day 1 — Subscription and agreement", "Choose your pack (Essential, Business or Premium), sign the Provision Agreement online and receive your address certificate: it stands up before registries and banks."],
      ["Week 1 — Formalities and registration", "If the practice is new, our teams file the articles and obtain the RCCM and NIU. The FEDPAWA address appears on every official document from day one."],
      ["Month 1 — Mail and phone live", "Your mail (courts, clients, administrations) arrives in Logpom, is scanned and notified by email and WhatsApp. With the Premium pack, the bilingual receptionist answers in the firm's name and forwards every call."],
      ["Ongoing — Consultations and growth", "Book the executive office for confidential consultations, outsource the firm's tax filings, protect your brand with OAPI and have your contract templates audited as the client base grows."],
    ],
  },
  avantages: [
    { titre: "A certificate accepted everywhere", texte: "Banks, courts, institutional clients: the FEDPAWA certificate opens doors that reject PO boxes." },
    { titre: "Zero missed letter", texte: "Systematic scanning + email/WhatsApp alerts: a summons no longer sleeps for a week in an empty mailbox." },
    { titre: "A switchboard in the firm's name", texte: "Bilingual receptionist (Premium pack): your clients hear a real greeting, not a voicemail." },
    { titre: "Executive office on booking", texte: "Meet a client or prepare a plea in a private, air-conditioned office, coffee included." },
    { titre: "The firm's tax filings outsourced", texte: "Permanent regulatory watch and filings on time, from 35,000 FCFA/month on the simplified regime." },
    { titre: "No heavy commitment", texte: "No 3-6-9 lease: the Agreement expressly excludes commercial lease status under OHADA. You stay free." },
  ],
  temoignages: [
    { badge: "juristes", texte: "I opened my own practice after eight years in a firm. The FEDPAWA address was enough to open the firm's business bank account and receive court notifications from the very first week.", auteur: "A. K. Esq. — Douala", contexte: "Sole practitioner, business law" },
    { badge: "juristes", texte: "My international clients want a reachable contact and a physical address. The receptionist answers in the firm's name and every scanned letter lands in my inbox the same day, even when I am on assignment abroad.", auteur: "B. N. Esq. — Yaoundé", contexte: "Legal consultancy, international clients" },
  ],
  faq: [
    { q: "Is the address certificate accepted for bar registration and opening the firm's account?", a: "Yes. The FEDPAWA Provision Agreement and address certificate are accepted by courts, banks and most administrations. For order-specific documents (certificates, background checks), our company formation team assists you separately." },
    { q: "Can I receive court process and judicial mail at the address?", a: "Yes. Every item is received at the front desk, scanned the same day and notified by email and WhatsApp. You then decide on pickup, extra scans or forwarding." },
    { q: "How does the firm's phone line work?", a: "With the Premium pack, a dedicated local number is allocated to the firm: the bilingual receptionist answers in your firm's name, takes messages and forwards them instantly by WhatsApp or email." },
    { q: "Can I meet clients at the office?", a: "Yes. The executive office is bookable: with the Premium pack, 15 hours per month are included in a private, air-conditioned office with high-speed internet and coffee for your guests." },
  ],
  cta: {
    titre: "Set up your practice where it will be taken seriously.",
    texte: "Choose your pack, sign the agreement online and receive your address certificate. You practise law; FEDPAWA runs the infrastructure.",
    bouton: "Subscribe to my domiciliation pack",
  },
  metaTitle: "Domiciliation for lawyers and law firms in Douala | FEDPAWA",
  metaDescription: "A credible registered office for lawyers in Douala: scanned mail, bilingual switchboard, consultation office, firm incorporation and tax compliance. From 25,000 FCFA/month.",
};
