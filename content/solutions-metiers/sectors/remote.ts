// ==========================================================
// FEDPAWA — Solutions Métiers : TÉLÉTRAVAIL & NOMADES NUMÉRIQUES
// Page sectorielle (FR + EN) du gabarit /solutions/[slug].
// ==========================================================

import type { SectorContent } from "./types";

export const remoteFR: SectorContent = {
  slug: "remote",
  anim: "checklist",
  hero: {
    kicker: "Solutions Métiers — Télétravail & Nomades Numériques",
    title: "Votre société est enregistrée au Cameroun, votre adresse vous suit partout",
    lead: "Que vous soyez en Europe, en Amérique, en Afrique ou en Asie… où que vous soyez dans le monde, votre société, elle, est solidement enregistrée au Cameroun. FEDPAWA installe son siège social à Logpom, Douala et gère tout à distance — souscription en ligne depuis l'étranger, immatriculation sans retour au pays, courrier physique scanné et envoyé par e-mail ou WhatsApp le jour même, colis réexpédiés au frais réel de port. Une gamme pensée pour les nomades — Essential Digital, Business Virtual, Premium Executive — et une fiscalité des revenus internationaux tenue à jour. L'adresse est partout ; la société est en règle.",
    stats: [
      { value: 100, suffix: " %", label: "à distance, de la souscription à l'immatriculation" },
      { value: 0, label: "retour au pays à prévoir" },
      { value: 15, suffix: " h", label: "de bureau incluses par mois (Premium Executive)" },
    ],
  },
  defis: [
    { titre: "La société sans adresse recevable", texte: "Un freelance international ne peut pas domicilier sa société chez lui, à l'étranger : il faut un siège social matériel au Cameroun, recevable auprès du greffe, des banques et des plateformes qui vérifient l'identité commerciale avant de verser les paiements." },
    { titre: "Le courrier reste bloqué à Douala", texte: "Banque, impôts, clients : les plis arrivent au siège pendant que le fondateur change de pays. Sans scan systématique ni réexpédition organisée, un document critique dort des semaines dans une boîte vide à des milliers de kilomètres." },
    { titre: "L'immatriculation vue de loin", texte: "Préparer et déposer les statuts, obtenir RCCM et NIU depuis un autre fuseau horaire : sans accompagnement, les allers-retours administratifs coûtent des semaines de délai et des billets d'avion." },
    { titre: "La fiscalité des revenus internationaux", texte: "Facturer des clients sur plusieurs continents depuis une société camerounaise exige un régime tenu au cordeau : déclarations à temps, traçabilité des flux entrants, position claire sur les revenus de source étrangère." },
  ],
  services: [
    { service: "domiciliation", titre: "Le siège qui vous suit partout", texte: "Adresse de siège social à Logpom, Douala, pilotée à distance : courrier physique reçu, scanné et envoyé par e-mail ou WhatsApp le jour même, colis réexpédiés où que vous soyez, au frais réel de port." },
    { service: "creation", titre: "Immatriculation à distance, diaspora comprise", texte: "Souscription en ligne depuis l'étranger, procuration préparée par nos équipes, dépôt au greffe mené par nos équipes : RCCM et NIU remis sans un seul aller-retour au Cameroun." },
    { service: "fiscalite", titre: "Les revenus internationaux déclarés à temps", texte: "Régime adapté à une activité facturée à l'international, déclarations mensuelles et DSF déposées à temps, suivi des flux entrants : la société reste en règle pendant que vous changez de fuseau horaire." },
    { service: "oapi", titre: "Marque et actifs protégés dans 17 pays", texte: "Dépôt OAPI du nom, du logo ou des actifs de votre activité indépendante, opposable dans tout l'espace OAPI : votre nom professionnel n'est pas reprenable pendant que vous vous développez." },
    { service: "contrats", titre: "Des contrats calibrés pour des clients lointains", texte: "Contrats de prestation multi-clients, NDA, conditions générales : rédaction conforme à l'OHADA avec clauses de confidentialité, de paiement international et de résolution des litiges à distance." },
  ],
  animSection: {
    titre: "De l'étranger à une société camerounaise opérationnelle",
    intro: "Le parcours d'un nomade digital ou d'un freelance international qui installe sa société au Cameroun sans quitter son bureau — où qu'il soit dans le monde.",
    checklistItems: [
      { titre: "Depuis l'étranger — Souscription en ligne", texte: "Vous choisissez votre pack (Essential Digital, Business Virtual ou Premium Executive), signez la Convention de mise à disposition en ligne et recevez votre attestation de domiciliation : tout se règle depuis votre ordinateur, quel que soit le fuseau horaire." },
      { titre: "À distance — Immatriculation de la société", texte: "Nos équipes déposent les statuts et obtiennent RCCM et NIU sans que vous quittiez l'étranger : procuration préparée par nos équipes et suivi du dossier par e-mail. La société existe au Cameroun avant votre prochain vol vers Douala." },
      { titre: "En continu — Courrier numérisé et notifié", texte: "Banque, impôts, clients : chaque pli reçu à Logpom est scanné et envoyé par e-mail ou WhatsApp le jour même. L'original reste archivé au siège, consultable sur demande ou réexpédié partout dans le monde." },
      { titre: "Partout — Réexpédition physique des colis", texte: "Cartes bancaires professionnelles, originaux de contrats, matériel de travail : les colis sont préparés et réexpédiés vers votre pays de résidence au frais réel de port, avec suivi jusqu'à la remise." },
    ],
  },
  avantages: [
    { titre: "Le siège vit sans vous", texte: "Accueil staffé, courrier scanné le jour même, notifications par e-mail et WhatsApp : votre société paraît active et joignable pendant que vous traversez les fuseaux horaires." },
    { titre: "Zéro aller-retour administratif", texte: "Souscription, convention, immatriculation, déclarations : tout se pilote en ligne depuis l'étranger. Le Cameroun ne vous coûte plus un billet d'avion par formalité." },
    { titre: "Une gamme pensée pour les nomades", texte: "Essential Digital pour l'essentiel, Business Virtual pour l'activité établie, Premium Executive pour les entrepreneurs qui reçoivent : trois packs internationaux, un seul siège social." },
    { titre: "Colis réexpédiés au frais réel", texte: "Aucun forfait opaque : la réexpédition physique des colis est au coût réel de port, avec suivi jusqu'à destination, dans le monde entier." },
    { titre: "Fiscalité internationale sans mauvaise surprise", texte: "Déclarations déposées à temps et traçabilité des revenus facturés à l'étranger : la conformité suit votre clientèle, pas votre fuseau horaire." },
    { titre: "Liberté totale de mouvement", texte: "La Convention exclut le statut des baux commerciaux OHADA : changez de pays de résidence, la société camerounaise reste en place, en règle et joignable." },
  ],
  temoignages: [
    { badge: "remote", texte: "J'ai souscrit depuis Lisbonne un mardi et ma société était immatriculée sans que je retourne au Cameroun. Les courriers de la banque arrivent scannés dans ma boîte le jour même : la société avance même en télétravail complet.", auteur: "D. N. — Lisbonne", contexte: "Développeur freelance, clientèle européenne" },
    { badge: "remote", texte: "Mes clients américains demandaient une adresse d'entreprise vérifiable. Le pack Premium Executive me donne le siège, le standard et un bureau quand je repasse par Douala : tout le reste se gère depuis mon ordinateur.", auteur: "M. F. — Montréal", contexte: "Nomade numérique, consultante produit" },
  ],
  faq: [
    { q: "Peut-on créer sa société au Cameroun sans y résider ?", a: "Oui. La souscription se fait en ligne depuis l'étranger, la Convention de domiciliation se signe en ligne et nos équipes mènent l'immatriculation complète — actes préparés par procuration : RCCM et NIU sont remis sans retour au pays, la diaspora comprise." },
    { q: "Comment reçois-je mon courrier quand je vis à l'étranger ?", a: "Chaque pli reçu au siège est scanné et envoyé par e-mail ou WhatsApp le jour même. L'original est archivé à Logpom et vous pouvez demander une réexpédition physique — colis compris — au frais réel de port, avec suivi jusqu'à la remise." },
    { q: "Quelle est la différence entre Essential Digital, Business Virtual et Premium Executive ?", a: "Essential Digital couvre l'essentiel : adresse de siège et courrier scanné. Business Virtual ajoute le pilotage du courrier physique et de la réexpédition. Premium Executive y ajoute le standard bilingue au nom de votre société et 15 heures de bureau de direction par mois." },
    { q: "Comment est traitée la fiscalité de mes revenus facturés à l'étranger ?", a: "Nos équipes fiscalité calent le régime sur votre activité réelle, déposent déclarations mensuelles et DSF à temps et assurent la traçabilité des flux entrants : vous facturez depuis n'importe quel continent, la société reste en règle face à la DGI." },
  ],
  cta: {
    titre: "Enregistrez votre société au Cameroun, travaillez depuis n'importe où.",
    texte: "Souscrivez en ligne depuis l'étranger, recevez votre attestation et laissez le courrier arriver scanné dans votre boîte, où que vous soyez. Vous voyagez, la société reste en règle.",
    bouton: "Souscrire mon pack de domiciliation",
  },
  metaTitle: "Domiciliation pour nomades digitaux et freelances à Douala | FEDPAWA",
  metaDescription: "Société camerounaise pilotée à distance : souscription en ligne depuis l'étranger, immatriculation diaspora, courrier scanné par e-mail et WhatsApp, colis réexpédiés, fiscalité internationale.",
};

export const remoteEN: SectorContent = {
  slug: "remote",
  anim: "checklist",
  hero: {
    kicker: "Industry Solutions — Remote Work & Digital Nomads",
    title: "Your company is registered in Cameroon, your address follows you everywhere",
    lead: "Whether you are in Europe, America, Africa or Asia… wherever you are in the world, your company, meanwhile, is solidly registered in Cameroon. FEDPAWA sets up its registered office in Logpom, Douala and manages everything remotely — online subscription from abroad, incorporation without returning home, physical mail scanned and sent by email or WhatsApp the same day, parcels forwarded at actual shipping cost. A range built for nomads — Essential Digital, Business Virtual, Premium Executive — and tax compliance for international revenues kept up to date. The address is everywhere; the company stays compliant.",
    stats: [
      { value: 100, suffix: " %", label: "remote, from subscription to incorporation" },
      { value: 0, label: "return trips home required" },
      { value: 15, suffix: " h", label: "of office time included per month (Premium Executive)" },
    ],
  },
  defis: [
    { titre: "A company without an acceptable address", texte: "An international freelancer cannot domicile the company at home, abroad: a physical registered office in Cameroon is required, acceptable to the court registry, the banks and the platforms that verify business identity before releasing payments." },
    { titre: "Mail stays stuck in Douala", texte: "Banks, tax authority, clients: letters arrive at the office while the founder moves between countries. Without systematic scanning or organised forwarding, a critical document sleeps for weeks in an empty box thousands of kilometres away." },
    { titre: "Incorporation seen from far away", texte: "Signing the articles, filing with the registry, obtaining the RCCM and NIU from another time zone: without support, administrative back-and-forths cost weeks of delay and plane tickets." },
    { titre: "The taxation of international revenues", texte: "Invoicing clients across several continents from a Cameroonian company demands a tightly managed regime: filings on time, traceability of incoming flows, a clear position on foreign-source income." },
  ],
  services: [
    { service: "domiciliation", titre: "The office that follows you everywhere", texte: "Registered office address in Logpom, Douala, managed remotely: physical mail received, scanned and sent by email or WhatsApp the same day, parcels forwarded wherever you are, at actual shipping cost." },
    { service: "creation", titre: "Remote incorporation, diaspora included", texte: "Online subscription from abroad, power of attorney prepared by our teams, registry filing handled by our teams: RCCM and NIU delivered without a single round trip to Cameroon." },
    { service: "fiscalite", titre: "International revenues declared on time", texte: "A regime fitted to activity invoiced internationally, monthly filings and annual returns submitted on time, tracking of incoming flows: the company stays compliant while you change time zones." },
    { service: "oapi", titre: "Brand and assets protected in 17 countries", texte: "OAPI registration of the name, logo or assets of your independent activity, enforceable across the whole OAPI area: your professional name cannot be taken over while you grow." },
    { service: "contrats", titre: "Contracts built for distant clients", texte: "Multi-client service agreements, NDAs, general terms: drafting compliant with OHADA, with confidentiality, international payment and remote dispute-resolution clauses." },
  ],
  animSection: {
    titre: "From abroad to a fully operating Cameroonian company",
    intro: "The journey of a digital nomad or an international freelancer setting up a company in Cameroon without leaving their desk — wherever it is in the world.",
    checklistItems: [
      { titre: "From abroad — Online subscription", texte: "You choose your pack (Essential Digital, Business Virtual or Premium Executive), sign the Provision Agreement online and receive your address certificate: everything is settled from your computer, whatever the time zone." },
      { titre: "Remotely — Incorporating the company", texte: "Our teams file the articles and obtain the RCCM and NIU without you leaving abroad: power of attorney prepared by our teams and case tracking by email. The company exists in Cameroon before your next flight to Douala." },
      { titre: "Ongoing — Mail digitised and notified", texte: "Banks, tax authority, clients: every letter received in Logpom is scanned and sent by email or WhatsApp the same day. The original stays archived at the office, available on request or forwarded anywhere in the world." },
      { titre: "Everywhere — Physical parcel forwarding", texte: "Business bank cards, contract originals, work equipment: parcels are prepared and forwarded to your country of residence at actual shipping cost, with tracking until delivery." },
    ],
  },
  avantages: [
    { titre: "The office lives without you", texte: "Staffed front desk, mail scanned the same day, email and WhatsApp alerts: your company looks active and reachable while you cross time zones." },
    { titre: "Zero administrative round trips", texte: "Subscription, agreement, incorporation, filings: everything is managed online from abroad. Cameroon no longer costs you a plane ticket per formality." },
    { titre: "A range built for nomads", texte: "Essential Digital for the basics, Business Virtual for an established activity, Premium Executive for entrepreneurs who host meetings: three international packs, one registered office." },
    { titre: "Parcels forwarded at actual cost", texte: "No opaque flat fees: physical parcel forwarding is charged at the actual shipping cost, with tracking to destination, anywhere in the world." },
    { titre: "International taxation with no nasty surprises", texte: "Filings submitted on time and traceability of revenues invoiced abroad: compliance follows your client base, not your time zone." },
    { titre: "Total freedom of movement", texte: "The Agreement expressly excludes commercial lease status under OHADA: change your country of residence, the Cameroonian company stays in place, compliant and reachable." },
  ],
  temoignages: [
    { badge: "remote", texte: "I subscribed from Lisbon on a Tuesday and my company was incorporated without me returning to Cameroon. Bank letters arrive scanned in my inbox the same day: the company moves forward even in full remote work.", auteur: "D. N. — Lisbon", contexte: "Freelance developer, European clients" },
    { badge: "remote", texte: "My American clients asked for a verifiable business address. The Premium Executive pack gives me the office, the switchboard and a desk when I pass through Douala: everything else is managed from my laptop.", auteur: "M. F. — Montreal", contexte: "Digital nomad, product consultant" },
  ],
  faq: [
    { q: "Can I incorporate a company in Cameroon without living there?", a: "Yes. Subscription is done online from abroad, the Provision Agreement is signed online and our teams handle the complete incorporation — acts prepared by power of attorney: RCCM and NIU are delivered without a trip home, diaspora included." },
    { q: "How do I receive my mail when I live abroad?", a: "Every letter received at the office is scanned and sent by email or WhatsApp the same day. The original is archived in Logpom and you can request physical forwarding — parcels included — at actual shipping cost, with tracking until delivery." },
    { q: "What is the difference between Essential Digital, Business Virtual and Premium Executive?", a: "Essential Digital covers the basics: registered office address and scanned mail. Business Virtual adds physical mail handling and forwarding. Premium Executive adds the bilingual switchboard in your company's name and 15 hours of executive office per month." },
    { q: "How is the taxation of revenues invoiced abroad handled?", a: "Our tax team fits the regime to your actual activity, submits monthly filings and annual returns on time and ensures the traceability of incoming flows: you invoice from any continent and the company stays compliant before the tax authority." },
  ],
  cta: {
    titre: "Register your company in Cameroon, work from anywhere.",
    texte: "Subscribe online from abroad, receive your certificate and let the mail arrive scanned in your inbox, wherever you are. You travel; the company stays compliant.",
    bouton: "Subscribe to my domiciliation pack",
  },
  metaTitle: "Domiciliation for digital nomads and freelancers in Douala | FEDPAWA",
  metaDescription: "A Cameroonian company managed remotely: online subscription from abroad, diaspora incorporation, mail scanned by email and WhatsApp, parcels forwarded, international taxation.",
};
