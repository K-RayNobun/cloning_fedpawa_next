// ==========================================================
// FEDPAWA — Solutions Métiers : CONSULTANTS & INDÉPENDANTS
// Freelances, experts, formateurs et coachs domiciliés à Douala.
// ==========================================================

import type { SectorContent } from "./types";

export const consultantsFR: SectorContent = {
  slug: "consultants",
  anim: "beforeAfter",
  hero: {
    kicker: "Solutions Métiers — Consultants & Indépendants",
    title: "Une adresse professionnelle pour vendre vos missions au prix fort",
    lead: "Votre expertise mérite mieux qu'un devis imprimé avec votre domicile en en-tête. FEDPAWA installe votre activité de consultant à Logpom, Douala : siège social officiel qui rassure les grands donneurs d'ordre, courrier des clients et des administrations reçu et numérisé le jour même, réceptionniste bilingue qui répond pendant que vous êtes en mission, et bureau de direction réservable pour vos séances de coaching, vos formations et vos rendez-vous de conseil. Vous vendez des heures d'expertise ; nous tenons l'infrastructure qui les fait prendre au sérieux dès le premier devis envoyé.",
    stats: [
      { value: 48, suffix: " h", label: "pour lancer votre activité" },
      { value: 100, label: "devis signés avec une adresse pro" },
      { value: 0, label: "loyer à avancer" },
    ],
  },
  defis: [
    { titre: "Votre domicile n'est pas un siège social", texte: "Imprimer son adresse personnelle sur un devis, la donner à un service achetage ou la laisser filer dans une annonce publique : c'est exposer sa vie privée et classer son offre dans la catégorie amateur." },
    { titre: "Les grands clients vérifient tout", texte: "Avant de signer, le donneur d'ordre examine l'attestation d'adresse, l'immatriculation et la régularité fiscale. Une boîte personnelle ou l'adresse d'un ami suffit à faire passer la mission au concurrent suivant." },
    { titre: "La facturation grignote les missions", texte: "Régime fiscal mal choisi, déclarations improvisées entre deux interventions, attestation de régularité absente au moment du paiement : le consultant passe plus de temps sur l'administratif que sur son expertise." },
    { titre: "Des contrats signés trop vite", texte: "Cahiers des charges vagues, clauses de propriété intellectuelle absentes, responsabilité sans plafond : en cas de litige, c'est le patrimoine personnel de l'indépendant qui répond, faute de contrat verrouillé." },
  ],
  services: [
    { service: "domiciliation", titre: "Un siège social à votre nom", texte: "Adresse de siège social à Logpom, Douala, à faire figurer sur vos devis, factures et profils professionnels. Courrier reçu, scanné et notifié par e-mail et WhatsApp le jour même — plus jamais votre domicile sur un contrat." },
    { service: "creation", titre: "Structurez votre activité", texte: "Entreprise individuelle ou SARL : nos équipes immatriculent votre structure au registre du commerce et remettent RCCM et NIU dans votre Kit Corporate, prêts à joindre à vos dossiers d'appels d'offres." },
    { service: "fiscalite", titre: "Le régime simplifié dès le démarrage", texte: "Nous posons votre régime fiscal dès la première mission, déposons déclarations et DSF à temps et sortons votre attestation de régularité quand le client l'exige avant de libérer la facture." },
    { service: "oapi", titre: "Votre méthode devient un actif", texte: "Formations, outils, méthode de coaching : dépôt OAPI de votre nom, de vos supports et de votre logo, opposable dans 17 pays. Votre expertise ne se copie pas impunément." },
    { service: "contrats", titre: "Vos prestations verrouillées", texte: "Contrats de prestation de services, NDAs, cahiers des charges : rédaction et audit conformes à l'OHADA, avec clauses de périmètre, de propriété intellectuelle et de limitation de responsabilité." },
  ],
  animSection: {
    titre: "Avant / Après : le même consultant, deux niveaux de crédibilité",
    intro: "Glissez le curseur : à gauche, l'indépendant qui travaille seul avec son domicile pour seul siège ; à droite, le même expert installé chez FEDPAWA.",
    before: {
      title: "Un consultant seul face aux grands clients",
      items: [
        "Domicile personnel en en-tête des devis et factures",
        "Courrier et contrats reçus à la porte du domicile",
        "Appels manqués pendant les missions terrain",
        "Un donneur d'ordre hésite devant une adresse résidentielle",
      ],
    },
    after: {
      title: "Le même consultant, domicilié FEDPAWA",
      items: [
        "Siège social officiel à Logpom, Douala, sur tous les documents",
        "Courrier scanné et notifié par e-mail et WhatsApp le jour même",
        "Réceptionniste qui répond à chaque appel au nom du cabinet",
        "L'attestation FEDPAWA rassure le donneur d'ordre dès le premier échange",
      ],
    },
  },
  avantages: [
    { titre: "Votre domicile sort de vos documents", texte: "Devis, factures, profils en ligne et signatures d'e-mail portent désormais une adresse professionnelle — votre vie privée reste chez vous." },
    { titre: "Attestation acceptée par les donneurs d'ordre", texte: "Le service achetage exige une adresse vérifiable : l'attestation FEDPAWA et le siège matériel passent l'audit fournisseurs sans discussion." },
    { titre: "Un standard pendant vos missions", texte: "Réceptionniste bilingue (pack Premium) : chaque appel du client est pris au nom de votre activité, même quand vous êtes en intervention." },
    { titre: "Un vrai bureau pour les séances", texte: "Coaching individuel, formation d'équipe, revue de projet : réservez le bureau de direction privé, climatisé et équipé, à l'heure." },
    { titre: "Fiscalité sous contrôle dès le départ", texte: "Régime simplifié posé au lancement, déclarations déposées à temps, attestations de régularité délivrées quand le client les demande." },
    { titre: "Liberté totale, zéro bail", texte: "Pas de bail, pas de caution pluriannuelle : la Convention exclut expressément le statut des baux commerciaux OHADA. Vous changez de cap, l'adresse reste." },
  ],
  temoignages: [
    { badge: "consultants", texte: "Je vendais mes missions avec mon domicile sur les devis et j'avais l'impression de négocier à la baisse à chaque appel d'offres. Avec l'attestation FEDPAWA, un donneur d'ordre pétrolier m'a fait confiance dès le premier échange.", auteur: "C. M. — Douala", contexte: "Consultant indépendant en gestion de projet" },
    { badge: "consultants", texte: "Je dispense des formations trois semaines par mois hors de Douala. Le courrier est scanné le jour même, la réceptionniste transmet les appels sur WhatsApp et je réserve le bureau pour mes séances de coaching au retour.", auteur: "F. E. — Douala", contexte: "Formatrice et coach en leadership" },
  ],
  faq: [
    { q: "Puis-je utiliser l'adresse FEDPAWA sur mes devis et factures ?", a: "Oui. L'adresse de siège social figure sur tous vos documents commerciaux : devis, factures, conditions générales, profils professionnels et signatures d'e-mail. Votre domicile personnel disparaît totalement de votre communication." },
    { q: "L'attestation d'adresse suffit-elle pour répondre à un appel d'offres ?", a: "Elle constitue la pièce d'adresse exigée par la plupart des services achetage. Nos équipes création d'entreprise complètent votre dossier avec RCCM, NIU et attestations fiscales selon les exigences du donneur d'ordre." },
    { q: "Je débute : quel régime fiscal choisir ?", a: "Nos équipes posent votre régime dès l'immatriculation, en privilégiant le régime simplifié adapté aux débuts. Vous démarrez conforme, avec des déclarations déposées à temps et une régularité fiscale présentable aux clients." },
    { q: "Puis-je recevoir mes clients et animer mes formations sur place ?", a: "Oui. Le bureau de direction est réservable à l'heure : avec le pack Premium, 15 heures par mois sont incluses, dans un bureau privé climatisé avec connexion haut débit, idéal pour coachings et revues de projet." },
  ],
  cta: {
    titre: "Vendez votre expertise avec l'adresse qu'elle mérite.",
    texte: "Choisissez votre pack, signez la convention en ligne et recevez votre attestation de domiciliation. Vos devis gagnent en poids, votre vie privée reste privée.",
    bouton: "Souscrire mon pack de domiciliation",
  },
  metaTitle: "Domiciliation pour consultants et freelances à Douala | FEDPAWA",
  metaDescription: "Adresse professionnelle pour consultants et indépendants à Douala : siège social crédible, courrier scanné, standard bilingue, création de structure et fiscalité simplifiée.",
};

export const consultantsEN: SectorContent = {
  slug: "consultants",
  anim: "beforeAfter",
  hero: {
    kicker: "Industry Solutions — Consultants & Independent Professionals",
    title: "A professional address that sells your assignments at full value",
    lead: "Your expertise deserves better than a quote printed with your home address in the header. FEDPAWA sets up your consulting business in Logpom, Douala: an official registered office that reassures major clients, client and administration mail received and scanned the same day, a bilingual receptionist answering while you are on assignment, and a bookable executive office for your coaching sessions, training days and advisory meetings. You sell hours of expertise; we run the infrastructure that makes them taken seriously from the very first quote sent.",
    stats: [
      { value: 48, suffix: " h", label: "to launch your business" },
      { value: 100, label: "quotes signed with a professional address" },
      { value: 0, label: "rent to pay upfront" },
    ],
  },
  defis: [
    { titre: "Your home is not a registered office", texte: "Printing your personal address on a quote, handing it to a procurement team or leaving it in a public listing means exposing your privacy and ranking your offer as amateur." },
    { titre: "Major clients verify everything", texte: "Before signing, the client examines the address certificate, the registration and the tax standing. A personal mailbox or a friend's address is enough to pass the assignment to the next bidder." },
    { titre: "Invoicing eats into the assignments", texte: "The wrong tax regime, filings improvised between two interventions, a tax clearance certificate missing when the client releases payment: the consultant spends more time on paperwork than on expertise." },
    { titre: "Contracts signed too quickly", texte: "Vague statements of work, no intellectual property clauses, unlimited liability: in a dispute, it is the freelancer's personal assets that answer, for lack of a locked-down contract." },
  ],
  services: [
    { service: "domiciliation", titre: "A registered office in your name", texte: "Registered office address in Logpom, Douala, for your quotes, invoices and professional profiles. Mail received, scanned and notified by email and WhatsApp the same day — your home never appears on a contract again." },
    { service: "creation", titre: "Structure your business", texte: "Sole proprietorship or LLC: our teams register your structure with the trade register and deliver the RCCM and NIU in your Corporate Kit, ready to attach to your tender files." },
    { service: "fiscalite", titre: "The simplified regime from day one", texte: "We set your tax regime from the very first assignment, file returns and annual statements on time and produce your tax clearance certificate when the client demands it before releasing payment." },
    { service: "oapi", titre: "Your method becomes an asset", texte: "Training material, tools, coaching methodology: OAPI registration of your name, your materials and your logo, enforceable across 17 countries. Your expertise is not copied with impunity." },
    { service: "contrats", titre: "Your assignments locked down", texte: "Service agreements, NDAs, statements of work: drafting and auditing under OHADA, with scope clauses, intellectual property clauses and limitation of liability." },
  ],
  animSection: {
    titre: "Before / After: the same consultant, two levels of credibility",
    intro: "Drag the slider: on the left, the freelancer working alone with a home address as sole office; on the right, the same expert installed at FEDPAWA.",
    before: {
      title: "A freelancer alone in front of major clients",
      items: [
        "Home address on every quote and invoice",
        "Mail and contracts received at your front door",
        "Missed calls while on field assignments",
        "A major client hesitates at a residential address",
      ],
    },
    after: {
      title: "The same freelancer, domiciled with FEDPAWA",
      items: [
        "Official registered office in Logpom, Douala, on every document",
        "Mail scanned and notified by email and WhatsApp the same day",
        "A receptionist answering every call in your business name",
        "The FEDPAWA certificate reassures the client from the first contact",
      ],
    },
  },
  avantages: [
    { titre: "Your home leaves your documents", texte: "Quotes, invoices, online profiles and email signatures now carry a professional address — your privacy stays at home." },
    { titre: "A certificate procurement teams accept", texte: "Procurement requires a verifiable address: the FEDPAWA certificate and physical office pass supplier audits without debate." },
    { titre: "A switchboard while you are on site", texte: "Bilingual receptionist (Premium pack): every client call is answered in your business name, even during an intervention." },
    { titre: "A real office for your sessions", texte: "One-on-one coaching, team training, project review: book the private, air-conditioned executive office by the hour." },
    { titre: "Tax under control from the start", texte: "Simplified regime set at launch, returns filed on time, clearance certificates issued whenever a client asks." },
    { titre: "Total freedom, zero lease", texte: "No lease, no multi-year deposit: the Agreement expressly excludes commercial lease status under OHADA. You change direction, the address remains." },
  ],
  temoignages: [
    { badge: "consultants", texte: "I used to sell assignments with my home address on quotes, and every tender felt like a negotiation downward. With the FEDPAWA certificate, an oil-sector client trusted me from the very first exchange.", auteur: "C. M. — Douala", contexte: "Independent project management consultant" },
    { badge: "consultants", texte: "I deliver training three weeks a month outside Douala. Mail is scanned the same day, the receptionist forwards calls on WhatsApp, and I book the office for my coaching sessions when I return.", auteur: "F. E. — Douala", contexte: "Trainer and leadership coach" },
  ],
  faq: [
    { q: "Can I use the FEDPAWA address on my quotes and invoices?", a: "Yes. The registered office address appears on all your commercial documents: quotes, invoices, terms and conditions, professional profiles and email signatures. Your personal home disappears entirely from your business communication." },
    { q: "Is the address certificate enough to answer a tender?", a: "It is the address document required by most procurement teams. Our company formation team completes your file with the RCCM, NIU and tax certificates according to the client's requirements." },
    { q: "I am just starting: which tax regime should I choose?", a: "Our teams set your regime at registration, favouring the simplified regime suited to new businesses. You start compliant, with filings on time and a tax standing you can show clients." },
    { q: "Can I host clients and run training sessions on site?", a: "Yes. The executive office is bookable by the hour: with the Premium pack, 15 hours per month are included in a private, air-conditioned office with high-speed internet, ideal for coaching and project reviews." },
  ],
  cta: {
    titre: "Sell your expertise with the address it deserves.",
    texte: "Choose your pack, sign the agreement online and receive your address certificate. Your quotes gain weight, your privacy stays private.",
    bouton: "Subscribe to my domiciliation pack",
  },
  metaTitle: "Domiciliation for consultants and freelancers in Douala | FEDPAWA",
  metaDescription: "A professional address for consultants and freelancers in Douala: credible registered office, scanned mail, bilingual switchboard, business setup and simplified tax compliance.",
};
