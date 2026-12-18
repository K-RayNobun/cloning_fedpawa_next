// ==========================================================
// FEDPAWA — Solutions Métiers : STARTUPS & ENTREPRENEURS
// Page sectorielle (FR + EN) du gabarit /solutions/[slug].
// ==========================================================

import type { SectorContent } from "./types";

export const startupsFR: SectorContent = {
  slug: "startups",
  anim: "counter",
  hero: {
    kicker: "Solutions Métiers — Startups & Entrepreneurs",
    title: "Incorporez vite et domiciliez votre startup à l'adresse qui crédibilise le pitch",
    lead: "Votre produit est prêt : il reste à l'incarner dans une société qui inspire confiance. FEDPAWA incorpore votre SARL ou votre SAS OHADA en 48 heures et installe son siège social à Logpom, Douala — l'adresse matérielle que les investisseurs, les incubateurs et les banques réclament avant tout engagement. Courrier des administrations et des fonds reçu, scanné et notifié le jour même, logiciel et marque déposés à l'OAPI avant votre pitch, pactes d'associés et accords de confidentialité verrouillés, régime fiscal calé dès la première facture. Vous construisez le produit ; nous tenons toute l'infrastructure administrative.",
    stats: [
      { value: 48, suffix: " h", label: "pour immatriculer votre société" },
      { value: 0, label: "caution de bail à immobiliser" },
      { value: 17, label: "pays OAPI pour votre marque" },
    ],
  },
  defis: [
    { titre: "Le tempo de l'incorporation se perd en formalités", texte: "Les semaines consacrées aux statuts, aux apports et aux dépôts au greffe sont des semaines sans produit. Pire, une table de capitalisation improvisée ou des apports mal calibrés resurfacent au premier term sheet et forcent une restructuration en pleine croissance." },
    { titre: "L'adresse fait douter les investisseurs", texte: "Lors de la due diligence, un siège social sur une boîte personnelle déclenche des réserves immédiates : fonds, incubateurs et banques vérifient que la société existe matériellement. Une adresse fragile peut coûter un tour de table avant même l'ouverture de la data room." },
    { titre: "La propriété intellectuelle reste à découvert", texte: "Code, marque, nom commercial : tant que rien n'est déposé à l'OAPI, un tiers peut enregistrer à votre place dans 17 pays. Les concurrents ne vous attendent pas d'avoir bouclé votre levée pour déposer leur dossier." },
    { titre: "Les accords entre fondateurs restent verbaux", texte: "Pacte d'associés, répartition des rôles, confidentialité : sans écrit, chaque départ, chaque pivot ou chaque recrutement clé devient un contentieux potentiel. Ces documents se négocient toujours mieux avant les premiers revenus, et une clause de vesting bien rédigée vaut mieux qu'un procès après coup." },
  ],
  services: [
    { service: "domiciliation", titre: "Un siège social qui crédibilise le deck", texte: "Adresse de siège social à Logpom, Douala, acceptée par les greffes, les banques, les incubateurs et les data rooms des investisseurs. Courrier reçu, scanné, archivé et notifié par e-mail et WhatsApp à chaque réception : la convocation d'associé ou le courrier d'un fonds ne dort jamais dans une boîte vide." },
    { service: "creation", titre: "SARL ou SAS OHADA, immatriculée en 48 heures", texte: "Statuts conformes aux Actes Uniformes OHADA, table de capitalisation propre, apports répartis correctement, dépôt au greffe, RCCM et NIU remis dans votre Kit Corporate. Vous construisez le produit, nous menons la formalité." },
    { service: "fiscalite", titre: "La fiscalité calée dès les premières factures", texte: "Choix du régime adapté à un modèle encore léger, déclarations déposées à temps, facturation conforme dès le premier client payant. La due diligence fiscale d'un investisseur ne trouvera ni retard ni reliquat à signaler." },
    { service: "oapi", titre: "Code et marque protégés avant le pitch", texte: "Dépôt OAPI de la marque et du nom commercial, opposable dans 17 pays, et sécurisation des actifs logiciels de la société. Déposez avant de pitcher : une marque récupérée par un tiers est une levée qui s'effondre." },
    { service: "contrats", titre: "Pactes d'associés et NDA verrouillés", texte: "Pactes d'associés, clauses d'inaliénabilité et de sortie, accords de confidentialité avec employés et prestataires : rédaction et audit conformes à l'OHADA et au Code du travail, calibrés pour survivre au premier conflit." },
  ],
  animSection: {
    titre: "Les chiffres d'un lancement bien installé",
    intro: "Quatre repères pour mesurer ce qu'une domiciliation FEDPAWA change au démarrage d'une startup qui doit aller vite sans dilapider son capital.",
    counters: [
      { value: 48, suffix: " h", label: "pour immatriculer" },
      { value: 17, label: "pays OAPI dès la première ligne de code" },
      { value: 100, label: "du capital préservé, sans caution de bail" },
      { value: 15, label: "heures de bureau incluses/mois (pack Premium)" },
    ],
  },
  avantages: [
    { titre: "Due diligence sans accroc", texte: "Attestation de domiciliation, RCCM, NIU, déclarations à jour : la data room des investisseurs se remplit sans improvisation et sans dette administrative cachée — chaque pièce s'y trouve le jour où elle est demandée." },
    { titre: "Rien ne se perd dans le courrier", texte: "Scan systématique et notification e-mail/WhatsApp : convocation d'assemblée, courrier d'un fonds ou d'un incubateur, chaque pli vous atteint le jour même." },
    { titre: "Le capital reste dans le produit", texte: "Aucun bail commercial, aucune caution pluriannuelle : la trésorerie de la société sert le développement, pas un dépôt de garantie restitué dans trois ans. Chaque trésorerie non immobilisée finance les prochaines itérations du produit." },
    { titre: "Un bureau pour les démos et les comités", texte: "Réservez le bureau de direction pour les démos produit, les comités d'incubateur ou l'entretien d'un futur CTO : 15 heures incluses chaque mois avec le pack Premium." },
    { titre: "Une marque opposable dans 17 pays", texte: "Le dépôt OAPI couvre tout l'espace OAPI : votre nom ne peut pas être repris par un concurrent pendant que vous accélérez." },
    { titre: "Libre de pivoter", texte: "La Convention exclut expressément le statut des baux commerciaux OHADA : si le modèle change ou que l'équipe se relocalise, vous changez d'adresse en quelques jours." },
  ],
  temoignages: [
    { badge: "startups", texte: "Nous avons bouclé la SARL un jeudi et signé avec l'incubateur le lundi suivant. L'attestation de domiciliation et le RCCM ont suffi à ouvrir le compte professionnel et à rassurer le fonds qui nous accompagnait.", auteur: "K. M. — Douala", contexte: "Cofondateur d'une startup fintech" },
    { badge: "startups", texte: "Nos investisseurs étrangers exigeaient une adresse matérielle et un interlocuteur joignable. Chaque courrier scanné arrive dans notre espace le jour même et le bureau de direction accueille les comités, même quand l'équipe technique est en télétravail.", auteur: "A. T. — Yaoundé", contexte: "Fondatrice d'une startup e-commerce" },
  ],
  faq: [
    { q: "SARL ou SAS : quelle forme choisir pour une startup ?", a: "Tout dépend de votre gouvernance : la SARL rassure les banques et les structures classiques, la SAS laisse plus de liberté statutaire aux investisseurs. Nos équipes création d'entreprise comparent les deux formes à partir de votre table de capitalisation et rédigent les statuts conformes aux Actes Uniformes OHADA." },
    { q: "L'adresse FEDPAWA est-elle acceptée dans les dossiers d'incubation et de levée de fonds ?", a: "Oui. La Convention de mise à disposition et l'attestation d'adresse sont recevables auprès des greffes, des banques, des incubateurs et des fonds : le siège social est matériel, staffé, et le courrier y arrive réellement — exactement ce que vérifie une due diligence." },
    { q: "Peut-on protéger la marque et le logiciel avant l'immatriculation de la société ?", a: "Le dépôt OAPI peut être préparé en amont puis déposé au nom de la société dès son immatriculation, ou au nom du fondateur avec cession ultérieure. L'essentiel est d'anticiper : l'antériorité court à partir du dépôt, pas à partir du pitch." },
    { q: "Que se passe-t-il si un associé quitte la structure ?", a: "Le pacte d'associés que nous rédigeons encadre la sortie : clauses d'agrément, d'inaliénabilité, de préemption et de promesse de vente croisées. La société continue de fonctionner sans blocage, et le courrier officiel reste sécurisé à l'adresse." },
  ],
  cta: {
    titre: "Incorporez proprement, domiciliez malin, pitchez crédible.",
    texte: "Choisissez votre pack, signez la convention en ligne et lancez l'immatriculation de votre SARL ou SAS sous 48 heures. La startup construit, FEDPAWA tient l'infrastructure.",
    bouton: "Souscrire mon pack de domiciliation",
  },
  metaTitle: "Domiciliation pour startups et entrepreneurs à Douala | FEDPAWA",
  metaDescription: "Siège social crédible pour startups à Douala : incorporation SARL/SAS OHADA en 48 h, courrier scanné, protection OAPI, pactes d'associés, fiscalité dès les premières factures.",
};

export const startupsEN: SectorContent = {
  slug: "startups",
  anim: "counter",
  hero: {
    kicker: "Industry Solutions — Startups & Entrepreneurs",
    title: "Incorporate fast and house your startup at the address that makes the pitch credible",
    lead: "Your product is ready; it now needs to live inside a company that inspires trust. FEDPAWA incorporates your OHADA SARL or SAS within 48 hours and installs its registered office in Logpom, Douala — the physical address investors, incubators and banks demand before any commitment. Administration and investor mail received, scanned and notified the same day, software and brand registered with OAPI before your pitch, founders' agreements and NDAs locked down, tax regime set from the very first invoice. You build the product; we run the entire administrative infrastructure.",
    stats: [
      { value: 48, suffix: " h", label: "to incorporate your company" },
      { value: 0, label: "lease deposit to freeze" },
      { value: 17, label: "OAPI countries for your brand" },
    ],
  },
  defis: [
    { titre: "Incorporation tempo lost in paperwork", texte: "Weeks spent on articles, contributions and registry filings are weeks without a product. Worse, an improvised cap table or poorly calibrated contributions resurface at the first term sheet and force a restructuring mid-growth." },
    { titre: "The address that makes investors hesitate", texte: "During due diligence, a registered office on a personal mailbox triggers immediate reservations: funds, incubators and banks check that the company physically exists. A fragile address can cost a funding round before the data room even opens." },
    { titre: "Intellectual property left exposed", texte: "Code, brand, trade name: until anything is filed with OAPI, a third party can register it in your place across 17 countries. Competitors will not wait for your round to close before filing theirs." },
    { titre: "Founder agreements left verbal", texte: "Shareholders' agreement, role split, confidentiality: without written terms, every departure, pivot or key hire becomes a potential dispute. These documents always negotiate better before the first revenue, and a well-drafted vesting clause beats a lawsuit after the fact." },
  ],
  services: [
    { service: "domiciliation", titre: "A registered office that backs the deck", texte: "Registered office address in Logpom, Douala, accepted by courts, banks, incubators and investor data rooms. Mail received, scanned, archived and notified by email and WhatsApp on every receipt: a shareholders' summons or an investor letter never sleeps in an empty box." },
    { service: "creation", titre: "OHADA SARL or SAS, incorporated in 48 hours", texte: "Articles compliant with OHADA Uniform Acts, a clean cap table, properly allocated contributions, registry filing, and the RCCM and NIU delivered in your Corporate Kit. You build the product; we run the paperwork." },
    { service: "fiscalite", titre: "Tax set up from the first invoices", texte: "The right regime for a still-light model, filings submitted on time, compliant invoicing from the first paying customer. An investor's tax due diligence will find neither delay nor arrears to flag." },
    { service: "oapi", titre: "Code and brand protected before the pitch", texte: "OAPI registration of the brand and trade name, enforceable across 17 countries, plus securing of the company's software assets. File before you pitch: a brand reclaimed by a third party is a funding round that collapses." },
    { service: "contrats", titre: "Founders' agreements and NDAs locked down", texte: "Shareholders' agreements, inalienability and exit clauses, confidentiality agreements with employees and contractors: drafting and auditing under OHADA and labour law, built to survive the first conflict." },
  ],
  animSection: {
    titre: "The numbers behind a well-launched startup",
    intro: "Four benchmarks to measure what a FEDPAWA domiciliation changes for a young company that must move fast without burning its capital.",
    counters: [
      { value: 48, suffix: " h", label: "to incorporate" },
      { value: 17, label: "OAPI countries from the first line of code" },
      { value: 100, label: "of your capital preserved, no lease deposit" },
      { value: 15, label: "office hours included per month (Premium pack)" },
    ],
  },
  avantages: [
    { titre: "Flawless due diligence", texte: "Address certificate, RCCM, NIU, filings up to date: the investors' data room fills in without improvisation and without hidden administrative debt — every document is there on the day it is requested." },
    { titre: "Nothing lost in the mail", texte: "Systematic scanning with email/WhatsApp alerts: general meeting summons, letters from funds or incubators, every item reaches you the same day." },
    { titre: "Capital stays in the product", texte: "No commercial lease, no multi-year deposit: the company's cash serves development, not a security deposit returned in three years. Cash that is not frozen funds the next product iterations." },
    { titre: "An office for demos and board reviews", texte: "Book the executive office for product demos, incubator reviews or a future CTO interview: 15 hours included every month with the Premium pack." },
    { titre: "A brand enforceable in 17 countries", texte: "The OAPI filing covers the whole OAPI area: your name cannot be taken over by a competitor while you scale." },
    { titre: "Free to pivot", texte: "The Agreement expressly excludes commercial lease status under OHADA: if the model changes or the team relocates, you change address within days." },
  ],
  temoignages: [
    { badge: "startups", texte: "We closed the SARL on a Thursday and signed with the incubator the following Monday. The address certificate and the RCCM were enough to open the business account and reassure the fund backing us.", auteur: "K. M. — Douala", contexte: "Cofounder of a fintech startup" },
    { badge: "startups", texte: "Our foreign investors required a physical address and a reachable contact. Every scanned letter lands in our space the same day and the executive office hosts review meetings, even when the engineering team works remotely.", auteur: "A. T. — Yaoundé", contexte: "Founder of an e-commerce startup" },
  ],
  faq: [
    { q: "SARL or SAS: which legal form for a startup?", a: "It depends on your governance: the SARL reassures banks and classical structures, the SAS gives investors more statutory freedom. Our formation team compares both forms against your cap table and drafts articles compliant with OHADA Uniform Acts." },
    { q: "Is the FEDPAWA address accepted in incubation and fundraising dossiers?", a: "Yes. The Provision Agreement and the address certificate are accepted by courts, banks, incubators and funds: the registered office is physical, staffed, and mail actually arrives there — exactly what due diligence checks." },
    { q: "Can the brand and the software be protected before the company is incorporated?", a: "The OAPI filing can be prepared upfront then filed in the company's name once incorporated, or in the founder's name with a later assignment. The key is to anticipate: priority runs from the filing date, not from the pitch." },
    { q: "What happens if a co-founder leaves the company?", a: "The shareholders' agreement we draft frames the exit: approval, inalienability, pre-emption and cross-purchase clauses. The company keeps operating without deadlock, and official mail stays secure at the address." },
  ],
  cta: {
    titre: "Incorporate cleanly, domicile smartly, pitch credibly.",
    texte: "Choose your pack, sign the agreement online and launch your SARL or SAS incorporation within 48 hours. The startup builds; FEDPAWA runs the infrastructure.",
    bouton: "Subscribe to my domiciliation pack",
  },
  metaTitle: "Domiciliation for startups and entrepreneurs in Douala | FEDPAWA",
  metaDescription: "A credible registered office for startups in Douala: OHADA SARL/SAS incorporation in 48 h, scanned mail, OAPI protection, founders' agreements, tax from the first invoices.",
};
