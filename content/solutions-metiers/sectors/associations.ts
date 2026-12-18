// ==========================================================
// FEDPAWA — Solutions Métiers : ONG & ASSOCIATIONS
// Page sectorielle (FR + EN).
// ==========================================================

import type { SectorContent } from "./types";

export const associationsFR: SectorContent = {
  slug: "associations",
  anim: "stepper",
  hero: {
    kicker: "Solutions Métiers — ONG & Associations",
    title: "Un siège social solide pour votre ONG ou votre association à Douala",
    lead: "Vos agréments exigent un siège social matériel et vos bailleurs un partenaire joignable et organisé. FEDPAWA installe votre ONG, votre association ou votre projet de coopération à Logpom, Douala, hub logistique de l'Afrique centrale : adresse officielle pour vos déclarations et vos demandes de financement, courrier des bailleurs et des donateurs reçu et numérisé le jour même, bureaux et salle de réunion pour les sessions du conseil, et une conformité fiscale associative tenue à distance des contrôles. Votre équipe se concentre sur la mission, nous tenons l'infrastructure.",
    stats: [
      { value: 48, suffix: " h", label: "pour déclarer votre siège social" },
      { value: 100, label: "courriers partenaires notifiés le jour même" },
      { value: 0, label: "pièce d'agrément égarée" },
    ],
  },
  defis: [
    { titre: "Les agréments exigent un siège social matériel", texte: "Reconnaissance d'utilité publique, agrément ministériel, enregistrement des projets : les autorités et les bailleurs de fonds attendent une adresse officielle, stable et vérifiable. Une boîte postale ou un domicile personnel fragilise chaque demande de financement." },
    { titre: "Le courrier des partenaires ne peut se perdre", texte: "Conventions de subvention, correspondances des donateurs, notifications des administrations, demandes d'audit : un pli manqué peut retarder un décaissement ou faire douter un partenaire de votre rigueur." },
    { titre: "La fiscalité associative est un terrain délicat", texte: "Exonérations, TVA, obligations déclaratives, règles propres aux projets financés : une gestion approximative attire les contrôles et compromet la confiance des bailleurs comme le renouvellement des agréments." },
    { titre: "Les équipes ont besoin d'un lieu pour se réunir", texte: "Conseils d'administration, réunions de coordination, séances de formation, visites des partenaires : recevoir tout le monde dans un café ou un domicile ne reflète ni le sérieux ni la stabilité de votre organisation." },
  ],
  services: [
    { service: "domiciliation", titre: "Le siège social exigé par vos agréments", texte: "Adresse officielle à Logpom, Douala, acceptée par les administrations et les bailleurs de fonds. Courrier des partenaires reçu, scanné, archivé et notifié par e-mail et WhatsApp le jour même, avec un suivi rapproché des plis sensibles." },
    { service: "creation", titre: "Constitution de l'association ou du projet", texte: "Association à déclarer, SARL de portage de projet ou succursale d'ONG internationale : statuts et formalités conformes aux Actes Uniformes OHADA, RCCM et NIU remis dans votre Kit Corporate, avec accompagnement dans vos démarches de déclaration." },
    { service: "fiscalite", titre: "Conformité fiscale associative", texte: "Déclarations mensuelles et annuelles déposées à temps, traitement des exonérations liées aux projets financés, ANR pour vos partenaires, assistance en cas de contrôle : votre organisation reste crédible devant la DGI et les auditeurs." },
    { service: "oapi", titre: "Votre identité et vos marques protégées", texte: "Dépôt OAPI du nom, du logo et des supports de campagne de votre organisation, opposable dans 17 pays : votre image et vos programmes ne se recyclent pas chez d'autres." },
    { service: "contrats", titre: "Conventions de partenariat et de subvention", texte: "Conventions de partenariat, contrats de subvention, protocoles avec les collectivités et les entreprises : rédaction et audit conformes à l'OHADA, avec des clauses de reporting et de responsabilité calibrées pour vos bailleurs." },
  ],
  animSection: {
    titre: "De la convention à la réunion du conseil : votre ONG, étape par étape",
    intro: "Le parcours d'une organisation domiciliée chez FEDPAWA, de la signature de la convention à la première réunion du conseil tenue dans vos propres bureaux.",
    steps: [
      { titre: "Convention signée", texte: "Vous choisissez votre pack (Essential, Business ou Premium) et signez la Convention de mise à disposition en ligne : elle officialise la mise à disposition du siège et de ses services au nom de votre organisation." },
      { titre: "Siège officiel déclaré", texte: "L'attestation de domiciliation FEDPAWA figure sur vos déclarations administratives, vos dossiers d'agrément et vos demandes de financement : votre siège social est matériel, stable et vérifiable." },
      { titre: "Courrier bailleurs et donateurs numérisé", texte: "Conventions, correspondances des partenaires, notifications : chaque pli arrive à Logpom, est scanné le jour même et notifié par e-mail et WhatsApp à votre coordination, où qu'elle soit." },
      { titre: "Bureaux et salle de réunion actifs", texte: "Réservez la salle de réunion pour les sessions du conseil et les réunions de coordination, et accueillez vos partenaires dans un cadre professionnel, au cœur du hub logistique de Douala." },
    ],
  },
  avantages: [
    { titre: "Une adresse qui tient devant les bailleurs", texte: "Attestation de domiciliation acceptée par les administrations et les partenaires financiers : vos dossiers d'agrément et de subvention passent l'épreuve de la vérification." },
    { titre: "Zéro courrier partenaire raté", texte: "Scan systématique + notification e-mail/WhatsApp : une convention de subvention n'attend plus une semaine dans une boîte vide." },
    { titre: "Un lieu digne de vos missions", texte: "Bureaux et salle de réunion réservables : conseils d'administration, coordinations et visites de partenaires se tiennent dans un cadre professionnel." },
    { titre: "Fiscalité associative tenue à distance", texte: "Veille réglementaire, déclarations déposées à temps et suivi des exonérations : votre organisation reste irréprochable devant les auditeurs comme devant la DGI." },
    { titre: "Identité de l'organisation protégée", texte: "Nom, logo et supports de campagne déposés à l'OAPI : votre image est opposable aux copies dans 17 pays." },
    { titre: "Sans engagement lourd", texte: "Aucun bail 3-6-9 : la Convention exclut expressément le statut des baux commerciaux OHADA. Votre organisation ajuste son espace à ses moyens, projet après projet." },
  ],
  temoignages: [
    { badge: "associations", texte: "Notre ONG devait justifier d'un siège stable pour un financement régional. L'attestation FEDPAWA a suffi, et chaque correspondance du bailleur arrive scannée dans la boîte de la coordination le jour même.", auteur: "S. M. — Douala", contexte: "Coordinateur national, ONG de développement" },
    { badge: "associations", texte: "Nous recevons les missions d'audit et les réunions du conseil dans la salle de réunion réservée. Nos partenaires trouvent enfin un lieu à la hauteur de nos rapports, et notre secrétariat ne perd plus un seul courrier.", auteur: "G. T. — Yaoundé", contexte: "Responsable administrative, projet de coopération" },
  ],
  faq: [
    { q: "L'attestation de domiciliation est-elle acceptée dans les dossiers d'agrément et de subvention ?", a: "Oui. La Convention de mise à disposition et l'attestation d'adresse FEDPAWA sont acceptées par les administrations, les ambassades et la plupart des bailleurs de fonds. Pour les pièces propres à chaque agrément, nos équipes vous accompagnent séparément." },
    { q: "Pouvons-nous tenir nos conseils d'administration et recevoir nos partenaires sur place ?", a: "Oui. La salle de réunion est réservable, et les bureaux équipés accueillent vos équipes et vos visiteurs. Avec le pack Premium, des heures incluses chaque mois facilitent les réunions récurrentes." },
    { q: "Comment le courrier des bailleurs et des donateurs est-il traité ?", a: "Chaque pli est reçu à l'accueil, scanné le jour même et notifié par e-mail et WhatsApp. Vous décidez ensuite du retrait, du scan complémentaire ou de la réexpédition vers vos bureaux de terrain." },
    { q: "La fiscalité associative peut-elle vraiment être externalisée ?", a: "Oui. Notre équipe prend en charge les déclarations mensuelles et annuelles, le suivi des exonérations liées aux projets financés et l'assistance en cas de contrôle : votre trésorerie et vos auditeurs retrouvent des dossiers à jour." },
  ],
  cta: {
    titre: "Installez votre organisation là où les partenaires la prennent au sérieux.",
    texte: "Choisissez votre pack, signez la convention en ligne et recevez l'attestation de domiciliation qui officialise votre siège. Votre équipe porte la mission, FEDPAWA tient l'infrastructure.",
    bouton: "Souscrire mon pack de domiciliation",
  },
  metaTitle: "Domiciliation pour ONG et associations à Douala | FEDPAWA",
  metaDescription: "Siège social officiel pour ONG, associations et projets de coopération à Douala : courrier des bailleurs numérisé, salle de réunion, conformité fiscale associative et partenariats sécurisés.",
};

export const associationsEN: SectorContent = {
  slug: "associations",
  anim: "stepper",
  hero: {
    kicker: "Industry Solutions — NGOs & Associations",
    title: "A solid registered office for your NGO or association in Douala",
    lead: "Your permits require a physical registered office and your funders a partner that is reachable and organised. FEDPAWA sets up your NGO, association or cooperation project in Logpom, Douala, central Africa's logistics hub: an official address for your filings and funding applications, funder and donor mail received and digitised the same day, offices and a meeting room for board sessions, and association tax compliance kept clear of trouble. Your team focuses on the mission; we run the infrastructure.",
    stats: [
      { value: 48, suffix: " h", label: "to declare your registered office" },
      { value: 100, label: "same-day partner mail alerts" },
      { value: 0, label: "permit document lost" },
    ],
  },
  defis: [
    { titre: "Permits demand a physical registered office", texte: "Public-interest recognition, ministerial permits, project registrations: authorities and funders expect an official, stable, verifiable address. A PO box or a personal residence weakens every funding application." },
    { titre: "Partner mail must never go missing", texte: "Grant agreements, donor correspondence, administration notifications, audit requests: a missed letter can delay a disbursement or make a partner doubt your rigour." },
    { titre: "Association tax matters are delicate ground", texte: "Exemptions, VAT, filing obligations, rules specific to funded projects: loose management attracts audits and undermines funders' confidence as well as permit renewals." },
    { titre: "Teams need a place to meet", texte: "Board meetings, coordination sessions, training days, partner visits: gathering everyone in a café or a home reflects neither your organisation's seriousness nor its stability." },
  ],
  services: [
    { service: "domiciliation", titre: "The registered office your permits require", texte: "Official address in Logpom, Douala, accepted by administrations and funders. Partner mail received, scanned, archived and notified by email and WhatsApp the same day, with close tracking of sensitive items." },
    { service: "creation", titre: "Incorporating the association or project", texte: "Association to register, project-holding LLC or branch of an international NGO: compliant articles and formalities under the OHADA Uniform Acts, RCCM and NIU delivered in your Corporate Kit, with support through your registration steps." },
    { service: "fiscalite", titre: "Association tax compliance", texte: "Monthly and annual filings on time, handling of exemptions tied to funded projects, tax clearance certificates for your partners, audit assistance: your organisation stays credible before the tax authority and auditors." },
    { service: "oapi", titre: "Your identity and marks protected", texte: "OAPI registration of your organisation's name, logo and campaign materials, enforceable across 17 countries: your image and programmes are not for others to recycle." },
    { service: "contrats", titre: "Partnership and grant agreements", texte: "Partnership conventions, grant contracts, protocols with local authorities and companies: drafting and auditing under OHADA, with reporting and liability clauses calibrated for your funders." },
  ],
  animSection: {
    titre: "From the signed agreement to the board meeting: your NGO, step by step",
    intro: "The journey of an organisation domiciled at FEDPAWA, from signing the agreement to the first board meeting held in your own offices.",
    steps: [
      { titre: "Agreement signed", texte: "Choose your pack (Essential, Business or Premium) and sign the Provision Agreement online: it formalises the provision of the registered office and its services in your organisation's name." },
      { titre: "Official office declared", texte: "The FEDPAWA address certificate appears on your administrative filings, permit applications and funding requests: your registered office is physical, stable and verifiable." },
      { titre: "Funder and donor mail digitised", texte: "Agreements, partner correspondence, notifications: every item arrives in Logpom, is scanned the same day and notified by email and WhatsApp to your coordination team, wherever it sits." },
      { titre: "Offices and meeting room live", texte: "Book the meeting room for board sessions and coordination meetings, and welcome your partners in a professional setting at the heart of Douala's logistics hub." },
    ],
  },
  avantages: [
    { titre: "An address that stands before funders", texte: "Address certificate accepted by administrations and financial partners: your permit and grant files pass the verification test." },
    { titre: "Zero missed partner letter", texte: "Systematic scanning + email/WhatsApp alerts: a grant agreement no longer waits a week in an empty mailbox." },
    { titre: "A setting worthy of your missions", texte: "Bookable offices and meeting room: board meetings, coordinations and partner visits take place in professional surroundings." },
    { titre: "Association tax kept in order", texte: "Regulatory watch, filings on time and exemption tracking: your organisation stays impeccable before auditors as before the tax authority." },
    { titre: "The organisation's identity protected", texte: "Name, logo and campaign materials filed with OAPI: your image is enforceable against copies across 17 countries." },
    { titre: "No heavy commitment", texte: "No 3-6-9 lease: the Agreement expressly excludes commercial lease status under OHADA. Your organisation sizes its space to its means, project after project." },
  ],
  temoignages: [
    { badge: "associations", texte: "Our NGO had to justify a stable office for a regional grant. The FEDPAWA certificate was enough, and every funder letter arrives scanned in the coordination team's inbox the same day.", auteur: "S. M. — Douala", contexte: "National coordinator, development NGO" },
    { badge: "associations", texte: "We host audit missions and board meetings in the bookable meeting room. Our partners finally find a setting that matches our reports, and our secretariat no longer loses a single letter.", auteur: "G. T. — Yaoundé", contexte: "Administrative manager, cooperation project" },
  ],
  faq: [
    { q: "Is the address certificate accepted in permit and grant applications?", a: "Yes. The FEDPAWA Provision Agreement and address certificate are accepted by administrations, embassies and most funders. For documents specific to each permit, our teams assist you separately." },
    { q: "Can we hold board meetings and receive partners on site?", a: "Yes. The meeting room is bookable, and equipped offices welcome your teams and visitors. With the Premium pack, hours included every month make recurring meetings easy." },
    { q: "How is funder and donor mail handled?", a: "Every item is received at the front desk, scanned the same day and notified by email and WhatsApp. You then decide on pickup, extra scans or forwarding to your field offices." },
    { q: "Can association tax compliance really be outsourced?", a: "Yes. Our team handles monthly and annual filings, tracks exemptions tied to funded projects and assists you during audits: your treasury and your auditors find up-to-date records." },
  ],
  cta: {
    titre: "Set up your organisation where partners take it seriously.",
    texte: "Choose your pack, sign the agreement online and receive the address certificate that makes your registered office official. Your team carries the mission; FEDPAWA runs the infrastructure.",
    bouton: "Subscribe to my domiciliation pack",
  },
  metaTitle: "Domiciliation for NGOs and associations in Douala | FEDPAWA",
  metaDescription: "An official registered office for NGOs, associations and cooperation projects in Douala: digitised funder mail, meeting room, association tax compliance and secured partnerships.",
};
