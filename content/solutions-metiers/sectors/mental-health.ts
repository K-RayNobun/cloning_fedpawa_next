// ==========================================================
// FEDPAWA — Solutions Métiers : SANTÉ MENTALE & BIEN-ÊTRE
// Page sectorielle (FR + EN).
// ==========================================================

import type { SectorContent } from "./types";

export const mentalHealthFR: SectorContent = {
  slug: "mental-health",
  anim: "carousel",
  hero: {
    kicker: "Solutions Métiers — Santé Mentale & Bien-être",
    title: "Un cabinet discret et rassurant pour vos patients, à Douala",
    lead: "Vos patients méritent un accueil doux dès la première prise de contact et une adresse qui protège leur intimité comme la vôtre. FEDPAWA installe votre cabinet de psychologie ou de thérapie à Logpom, Douala : adresse de siège crédible et discrète, courrier médical confidentiel reçu et scanné le jour même, standard téléphonique qui accueille chaque appel avec bienveillance, et bureau privé pour vos consultations. La discrétion de vos dossiers et la sérénité de votre accueil font partie de la prise en charge. Vous vous consacrez à vos patients, nous tenons l'infrastructure.",
    stats: [
      { value: 48, suffix: " h", label: "pour ouvrir le cabinet" },
      { value: 100, label: "courriers notifiés le jour même" },
      { value: 0, label: "pièce confidentielle égarée" },
    ],
  },
  defis: [
    { titre: "Le courrier médical ne tolère ni perte ni indiscrétion", texte: "Convocations de patients, courriers d'assureurs, résultats et notifications administratives : chaque pli touche à l'intimité de vos patients. Un courrier perdu ou manipulé sans précaution peut rompre une prise en charge et entamer la confiance construite pendant des mois." },
    { titre: "Votre adresse personnelle ne devrait pas figurer sur vos cartes", texte: "Afficher son domicile sur les cartes de visite, les ordonnances ou les pages professionnelles expose votre vie privée et celle de votre famille. Les patients ont besoin de repères professionnels, pas de votre adresse résidentielle." },
    { titre: "Les charges pèsent sur les cabinets qui démarrent", texte: "Un bail commercial à Douala, des aménagements, un accueil à recruter : les charges fixes s'accumulent avant même la première consultation rémunérée. Pour un praticien qui débute ou exerce en cabinet de groupe, c'est une pression inutile." },
    { titre: "La conformité fiscale des professions libérales s'improvise mal", texte: "Régime adapté, déclarations mensuelles, DSF, NIU et RCCM : un cabinet mal structuré s'expose à des redressements et perd un temps précieux qu'il préférerait consacrer à ses patients." },
  ],
  services: [
    { service: "domiciliation", titre: "Un siège discret au nom du cabinet", texte: "Adresse de siège social à Logpom, Douala, crédible et discrète, acceptée par les banques et les administrations. Courrier reçu, scanné, archivé et notifié par e-mail et WhatsApp le jour même, avec une manipulation confidentielle de chaque pli." },
    { service: "creation", titre: "Création du cabinet", texte: "Profession libérale ou SARL d'exercice : statuts conformes aux Actes Uniformes OHADA, dépôt au registre, RCCM et NIU remis dans votre Kit Corporate, pour démarrer votre exercice sur des bases réglementaires solides." },
    { service: "fiscalite", titre: "Régime fiscal adapté aux professions libérales", texte: "Choix du régime adapté à votre activité, déclarations mensuelles et annuelles déposées à temps, assistance en cas de contrôle : votre cabinet reste irréprochable face à la DGI." },
    { service: "oapi", titre: "Le nom de votre pratique protégé", texte: "Dépôt OAPI du nom de votre pratique, de votre méthode d'accompagnement ou de vos supports thérapeutiques, opposable dans 17 pays : votre identité professionnelle ne se copie pas." },
    { service: "contrats", titre: "Contrats de soins, cessions et partenariats", texte: "Conventions de soins, cessions de clientèle, partenariats avec cliniques, entreprises ou écoles : rédaction et audit conformes au Code du travail et à l'OHADA, avec des clauses de confidentialité à la hauteur du secret professionnel." },
  ],
  animSection: {
    titre: "La parole de praticiens domiciliés chez FEDPAWA",
    intro: "Psychologues, thérapeutes et coachs en santé racontent, en quelques lignes, comment une adresse discrète, un courrier bien tenu et un accueil bienveillant ont changé leur exercice quotidien.",
  },
  avantages: [
    { titre: "Une adresse qui rassure sans exposer", texte: "Cartes de visite, ordonnances, pages professionnelles : vos patients voient un cabinet professionnel, jamais votre domicile." },
    { titre: "Confidentialité du courrier garantie", texte: "Chaque pli est reçu en main propre, scanné le jour même et notifié par e-mail et WhatsApp : aucune convocation ne dort dans une boîte vide." },
    { titre: "Un accueil doux pour vos patients", texte: "Réceptionniste bilingue (pack Premium) qui répond au nom du cabinet et prend les messages avec le même soin que vous." },
    { titre: "Bureau privé pour vos consultations", texte: "Recevez vos patients dans un bureau fermé, calme et climatisé, réservable à l'heure : un cadre propice à la parole." },
    { titre: "Fiscalité du cabinet externalisée", texte: "Veille réglementaire permanente et déclarations déposées à temps : votre temps mental reste consacré à vos patients, pas à la paperasse." },
    { titre: "Sans engagement lourd", texte: "Aucun bail commercial : la Convention exclut expressément le statut des baux commerciaux OHADA. Vous réorientez votre exercice quand vous le décidez." },
  ],
  temoignages: [
    { badge: "mental-health", texte: "J'ai installé mon cabinet de psychologie clinique après plusieurs années en institution. L'adresse FEDPAWA figure sur mes cartes et mes courriers : mes patients arrivent dans un cadre professionnel, et mon domicile reste hors du circuit professionnel.", auteur: "Dr A. M. — Douala", contexte: "Psychologue clinicienne, cabinet individuel" },
    { badge: "mental-health", texte: "Mes consultations se tiennent souvent à l'extérieur, en entreprises ou en visioconférence. Le courrier est scanné le jour même et la réceptionniste prend les messages avec beaucoup de tact : mes patients se sentent reçus, même quand je ne suis pas sur place.", auteur: "Dr J. B. — Douala", contexte: "Cabinet de thérapie et coaching en santé" },
  ],
  faq: [
    { q: "Le courrier médical et les documents de mes patients sont-ils traités avec confidentialité ?", a: "Oui. Chaque pli est reçu à l'accueil, manipulé avec discrétion, scanné le jour même et notifié par e-mail et WhatsApp. Aucun document n'est ouvert ni commenté, et vous décidez du retrait, du scan complémentaire ou de la réexpédition." },
    { q: "Mes patients peuvent-ils être reçus à l'adresse du cabinet ?", a: "Oui. Le bureau privé est réservable pour vos consultations en présentiel : un espace fermé, calme et climatisé, où vos patients sont accueillis à l'accueil puis conduits dans le bureau. Avec le pack Premium, des heures de bureau sont incluses chaque mois." },
    { q: "Le standard téléphonique peut-il accueillir mes patients en mon absence ?", a: "Avec le pack Premium, un numéro local dédié est attribué au cabinet : la réceptionniste bilingue répond au nom de votre cabinet, prend les messages avec bienveillance et les transmet instantanément par WhatsApp ou e-mail." },
    { q: "Faut-il créer une structure pour exercer en cabinet ?", a: "C'est fortement recommandé. Nos équipes création d'entreprise vous accompagnent pour choisir entre la profession libérale et la SARL d'exercice, rédiger des statuts conformes à l'OHADA et obtenir RCCM et NIU : votre cabinet démarre sur des bases réglementaires saines." },
  ],
  cta: {
    titre: "Installez votre cabinet là où vos patients se sentent attendus.",
    texte: "Choisissez votre pack, signez la convention en ligne et recevez votre attestation de domiciliation. Vous prenez soin de vos patients, FEDPAWA tient l'infrastructure.",
    bouton: "Souscrire mon pack de domiciliation",
  },
  metaTitle: "Domiciliation pour psychologues et thérapeutes à Douala | FEDPAWA",
  metaDescription: "Siège social discret pour cabinets de santé mentale à Douala : courrier confidentiel scanné, accueil des patients, bureau privé de consultation, création du cabinet et fiscalité adaptée.",
};

export const mentalHealthEN: SectorContent = {
  slug: "mental-health",
  anim: "carousel",
  hero: {
    kicker: "Industry Solutions — Mental Health Practitioners",
    title: "A discreet, reassuring practice for your patients, in Douala",
    lead: "Your patients deserve a gentle welcome from the very first contact, and an address that protects their privacy as much as yours. FEDPAWA sets up your psychology or therapy practice in Logpom, Douala: a credible and discreet registered office, confidential medical mail received and scanned the same day, a phone line that greets every caller with care, and a private office for your consultations. The discretion of your records and the calm of your welcome are part of the care. You devote yourself to your patients; we run the infrastructure.",
    stats: [
      { value: 48, suffix: " h", label: "to open the practice" },
      { value: 100, label: "same-day mail alerts" },
      { value: 0, label: "confidential item lost" },
    ],
  },
  defis: [
    { titre: "Medical mail tolerates neither loss nor indiscretion", texte: "Patient appointments, insurer letters, results and administrative notifications: every item touches your patients' private lives. A lost letter or one handled carelessly can disrupt a course of care and erode trust built over months." },
    { titre: "Your home address does not belong on your cards", texte: "Displaying your home address on business cards, prescriptions or professional pages exposes your private life and your family's. Patients need professional landmarks, not your residential address." },
    { titre: "Overheads weigh on practices at start-up", texte: "A commercial lease in Douala, fit-outs, a receptionist to hire: fixed costs pile up before the first paid consultation. For a practitioner starting out or sharing a practice, that is needless pressure." },
    { titre: "Liberal-profession tax compliance is no improvisation", texte: "Right regime, monthly filings, annual returns, NIU and RCCM: a poorly structured practice invites tax assessments and loses precious time it would rather devote to patients." },
  ],
  services: [
    { service: "domiciliation", titre: "A discreet registered office in the practice's name", texte: "Registered office address in Logpom, Douala, credible and discreet, accepted by banks and administrations. Mail received, scanned, archived and notified by email and WhatsApp the same day, with confidential handling of every item." },
    { service: "creation", titre: "Setting up the practice", texte: "Sole professional practice or professional LLC: OHADA-compliant articles, registry filings, and the RCCM and NIU delivered in your Corporate Kit, so you start on sound regulatory ground." },
    { service: "fiscalite", titre: "A tax regime suited to liberal professions", texte: "The right regime for your activity, monthly and annual filings on time, audit assistance: your practice stays impeccable before the tax authority." },
    { service: "oapi", titre: "Your practice's name protected", texte: "OAPI registration of your practice's name, your coaching method or your therapeutic materials, enforceable across 17 countries: your professional identity is not for the copying." },
    { service: "contrats", titre: "Care, assignment and partnership contracts", texte: "Care agreements, practice transfers, partnerships with clinics, companies or schools: drafting and auditing under Cameroonian labour law and OHADA, with confidentiality clauses up to professional secrecy." },
  ],
  animSection: {
    titre: "Practitioners domiciled at FEDPAWA speak",
    intro: "Psychologists, therapists and health coaches tell, in a few lines, how a discreet address, well-managed mail and a caring welcome changed their daily practice.",
  },
  avantages: [
    { titre: "An address that reassures without exposing", texte: "Business cards, prescriptions, professional pages: your patients see a professional practice, never your home." },
    { titre: "Confidential mail, guaranteed", texte: "Every item is received in person, scanned the same day and notified by email and WhatsApp: no appointment letter sleeps in an empty mailbox." },
    { titre: "A gentle welcome for your patients", texte: "Bilingual receptionist (Premium pack) answering in the practice's name and taking messages with the same care you do." },
    { titre: "A private office for consultations", texte: "See your patients in a closed, calm, air-conditioned office bookable by the hour: a setting that favours speech." },
    { titre: "The practice's tax filings outsourced", texte: "Permanent regulatory watch and filings on time: your mental energy stays with your patients, not the paperwork." },
    { titre: "No heavy commitment", texte: "No commercial lease: the Agreement expressly excludes commercial lease status under OHADA. You reshape your practice whenever you decide." },
  ],
  temoignages: [
    { badge: "mental-health", texte: "I set up my clinical psychology practice after several years in an institution. The FEDPAWA address appears on my cards and letters: my patients arrive in a professional setting, and my home stays out of the professional circuit.", auteur: "Dr A. M. — Douala", contexte: "Clinical psychologist, sole practice" },
    { badge: "mental-health", texte: "My sessions often take place off-site, in companies or by video call. Mail is scanned the same day and the receptionist takes messages with real tact: my patients feel looked after, even when I am not on site.", auteur: "Dr J. B. — Douala", contexte: "Therapy and health coaching practice" },
  ],
  faq: [
    { q: "Are medical mail and patient documents handled confidentially?", a: "Yes. Every item is received at the front desk, handled discreetly, scanned the same day and notified by email and WhatsApp. No document is opened or commented on, and you decide on pickup, extra scans or forwarding." },
    { q: "Can my patients be received at the practice's address?", a: "Yes. The private office is bookable for in-person consultations: a closed, calm, air-conditioned space where patients are welcomed at reception and shown into the office. With the Premium pack, office hours are included every month." },
    { q: "Can the phone line greet my patients when I am away?", a: "With the Premium pack, a dedicated local number is allocated to the practice: the bilingual receptionist answers in your practice's name, takes messages with care and forwards them instantly by WhatsApp or email." },
    { q: "Do I need to create a structure to run a practice?", a: "It is strongly recommended. Our company formation team helps you choose between a sole professional practice and a professional LLC, drafts OHADA-compliant articles and obtains the RCCM and NIU: your practice starts on sound regulatory ground." },
  ],
  cta: {
    titre: "Set up your practice where your patients feel expected.",
    texte: "Choose your pack, sign the agreement online and receive your address certificate. You care for your patients; FEDPAWA runs the infrastructure.",
    bouton: "Subscribe to my domiciliation pack",
  },
  metaTitle: "Domiciliation for psychologists and therapists in Douala | FEDPAWA",
  metaDescription: "A discreet registered office for mental health practices in Douala: confidential scanned mail, patient reception, private consultation office, practice incorporation and tailored tax compliance.",
};
