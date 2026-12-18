// ==========================================================
// FEDPAWA — Solutions Métiers : MARCHÉS PUBLICS & GRANDS COMPTES
// Page sectorielle (FR + EN) du gabarit /solutions/[slug].
// ==========================================================

import type { SectorContent } from "./types";

export const marchesPublicsFR: SectorContent = {
  slug: "marches-publics",
  anim: "milestones",
  hero: {
    kicker: "Solutions Métiers — Marchés Publics & Grands Comptes",
    title: "Soumissionnez avec un siège solide et une situation fiscale impeccable",
    lead: "Pour soumissionner, il faut plus qu'un devis bien calibré : un siège social matériel, exigé dans les dossiers de candidature, une situation fiscale sans le moindre reliquat, des contrats de sous-traitance conformes à l'OHADA. FEDPAWA installe votre siège à Logpom, Douala, tient vos déclarations et obtient votre attestation de non-redevance à chaque échéance. Les cautions de bail ne figent plus votre trésorerie, les notifications des maîtres d'ouvrage arrivent scannées le jour même et vos paiements sont libérés sans blocage. Vous rendez vos offres ; nous sécurisons le socle administratif qui les rend recevables.",
    stats: [
      { value: 48, suffix: " h", label: "pour obtenir votre attestation de domiciliation" },
      { value: 0, label: "reliquat fiscal à traîner au moment de l'ANR" },
      { value: 100, suffix: " %", label: "des notifications scannées le jour même" },
    ],
  },
  defis: [
    { titre: "L'ANR bloque soumission et paiement", texte: "Sans attestation de non-redevance, pas d'offre recevable et pas de décompte libéré. Un seul retard de déclaration ou un reliquat oublié suffit : le dossier tombe au premier contrôle de forme et le paiement reste bloqué jusqu'à régularisation complète." },
    { titre: "Le siège social examiné à la loupe", texte: "Les dossiers de candidature exigent un siège social matériel où les notifications parviennent réellement. Une adresse de complaisance est un motif d'écartement, et une faille devant la commission d'attribution comme devant le juge des contrats en cas de litige." },
    { titre: "Les cautions épuisent la trésorerie", texte: "Cautions de soumission, de bonne exécution, retenues de garantie : chaque marché commence par immobiliser des sommes importantes. Sans discipline administrative, les liquidités destinées au chantier partent en dépôts évitables et en pénalités de retard." },
    { titre: "La sous-traitance et le bail mal cadrés", texte: "Un contrat de sous-traitance flou, un bail professionnel imprécis : autant de failles qu'un maître d'ouvrage ou un cocontractant exploite au premier différend, pendant l'exécution, au moment des avenants ou de la réception." },
  ],
  services: [
    { service: "domiciliation", titre: "Un siège social qui résiste aux contrôles", texte: "Adresse de siège social à Logpom, Douala, mentionnée dans tous vos dossiers de candidature. Courrier des maîtres d'ouvrage et des administrations reçu, scanné, archivé et notifié par e-mail et WhatsApp le jour même — ordres de service compris." },
    { service: "creation", titre: "Une structure taillée pour les appels d'offres", texte: "SARL, SA ou succursale : statuts conformes aux Actes Uniformes OHADA, adaptés aux exigences documentaires des donneurs d'ordre, avec RCCM et NIU remis dans votre Kit Corporate dès l'immatriculation." },
    { service: "fiscalite", titre: "L'ANR obtenue à chaque échéance", texte: "Déclarations mensuelles et DSF déposées à temps, situation fiscale tenue sans reliquat, attestation de non-redevance préparée pour chaque dépôt d'offre et chaque demande de paiement. Assistance complète en cas de contrôle." },
    { service: "oapi", titre: "Marque et références protégées", texte: "Dépôt OAPI de la marque et du logo, opposable dans 17 pays : votre identité commerciale ne peut pas être récupérée par un concurrent pendant l'exécution de vos marchés." },
    { service: "contrats", titre: "Sous-traitance et baux verrouillés", texte: "Contrats de sous-traitance conformes à l'OHADA, baux professionnels, clauses de pénalités, de révision de prix et de garantie : la rédaction et l'audit qui évitent que le contrat se retourne contre vous." },
  ],
  animSection: {
    titre: "Du dépôt d'offre au paiement libéré : le parcours de la soumission",
    intro: "Le rythme d'une entreprise qui soumissionne avec un siège et une fiscalité FEDPAWA, du montage du dossier au déblocage des décomptes.",
    milestones: [
      { titre: "Candidature — Un dossier recevable dès l'ouverture des plis", texte: "Attestation de domiciliation, RCCM, NIU et situation fiscale à jour sont réunis dans le dossier : la conformité de forme est acquise avant même que le maître d'ouvrage n'examine votre offre.", badge: "J+1" },
      { titre: "Soumission — L'ANR calée sur le calendrier", texte: "Vos déclarations sont déposées à temps et l'attestation de non-redevance est préparée pour la date limite : le document est valide au jour du dépôt, pas périmé trois semaines plus tard.", badge: "J+7" },
      { titre: "Exécution — Ordres de service et notifications suivis", texte: "Courriers du maître d'ouvrage, ordres de service, avenants : chaque pli est scanné et notifié par e-mail et WhatsApp le jour même. Vous réagissez aux délais au lieu de les découvrir en retard.", badge: "J+30" },
      { titre: "Paiement — Des décomptes libérés sans régularisation", texte: "À chaque demande de paiement, la situation fiscale reste irréprochable : l'ANR s'obtient sans retard et les paiements suivent le rythme du marché, pas celui de vos corrections administratives.", badge: "En continu" },
    ],
  },
  avantages: [
    { titre: "L'ANR devient une formalité", texte: "Déclarations déposées à temps et veille permanente : l'attestation de non-redevance devient une formalité, pas une course de régularisation la veille du dépôt." },
    { titre: "Une adresse qui passe l'audit", texte: "Les vérifications de conformité et les visites des donneurs d'ordre trouvent un siège réel, staffé, où le courrier parvient réellement." },
    { titre: "Trésorerie préservée des cautions de bail", texte: "La Convention exclut le statut des baux commerciaux OHADA : aucune caution pluriannuelle ne grève les liquidités destinées aux avances de chantier." },
    { titre: "Notifications reçues à l'heure", texte: "Scan systématique et alerte e-mail/WhatsApp : un ordre d'arrêt de chantier ne dort plus une semaine dans une boîte vide." },
    { titre: "Des contrats qui protègent l'exécution", texte: "Sous-traitance, avenants, baux professionnels : chaque clause est calibrée OHADA avant signature, pas après le premier litige." },
    { titre: "Un standard au nom de l'entreprise", texte: "Réceptionniste bilingue (pack Premium) : les appels des maîtres d'ouvrage et des organismes de contrôle sont pris au nom de votre société et transmis sans délai." },
  ],
  temoignages: [
    { badge: "marches-publics", texte: "Nous perdions des marchés sur des erreurs de forme : ANR périmée, courrier de notification découvert trop tard. Aujourd'hui le dossier est complet au jour du dépôt et les décomptes sont libérés sans passage urgent chez le comptable.", auteur: "J.-P. E. — Douala", contexte: "Gérant d'une entreprise de BTP" },
    { badge: "marches-publics", texte: "Nos donneurs d'ordre institutionnels ont visité le siège avant de nous confier le marché : adresse réelle, courrier suivi, standard qui répond au nom de la société. La différence se joue sur ces détails que beaucoup de PME négligent.", auteur: "S. O. — Yaoundé", contexte: "Dirigeante d'une société de services B2B" },
  ],
  faq: [
    { q: "L'attestation de non-redevance (ANR) est-elle vraiment bloquante pour soumissionner ?", a: "Oui : dans la plupart des dossiers de marchés publics, l'ANR est une pièce obligatoire de la candidature et une condition de libération des paiements. Nos équipes fiscalité déposent vos déclarations à temps et préparent l'attestation pour chaque échéance d'appel d'offres." },
    { q: "L'adresse FEDPAWA est-elle acceptée dans les dossiers de candidature ?", a: "Oui. Le siège social est matériel et staffé : l'attestation de domiciliation, la Convention de mise à disposition et le courrier effectivement reçu y sont vérifiables, ce qui est exactement ce qu'exigent les régisseurs et les commissions d'attribution." },
    { q: "Comment libérer la trésorerie malgré les cautions exigées ?", a: "FEDPAWA n'émet pas de cautionnement bancaire ; notre rôle est d'éliminer les immobilisations évitables — la Convention exclut expressément le statut des baux commerciaux, donc aucune caution de bail ne se cumule avec les cautions de marché — et de tenir une fiscalité propre pour éviter pénalités et blocages de paiement." },
    { q: "Recevez-vous les notifications des maîtres d'ouvrage et des administrations ?", a: "Oui. Tous les plis sont reçus à l'accueil, scannés le jour même et notifiés par e-mail et WhatsApp : ordres de service, avenants et mises en demeure vous parviennent immédiatement, où que vous soyez sur le chantier." },
  ],
  cta: {
    titre: "Soumissionnez avec un socle administratif qui tient jusqu'au paiement.",
    texte: "Installez votre siège, confiez la fiscalité et recevez votre ANR au moment où l'appel d'offres l'exige. Vous rendez vos offres, FEDPAWA sécurise l'infrastructure.",
    bouton: "Souscrire mon pack de domiciliation",
  },
  metaTitle: "Domiciliation pour marchés publics et grands comptes à Douala | FEDPAWA",
  metaDescription: "Siège social matériel pour soumissionner à Douala : ANR tenue à chaque échéance, courrier scanné le jour même, contrats de sous-traitance OHADA, trésorerie préservée.",
};

export const marchesPublicsEN: SectorContent = {
  slug: "marches-publics",
  anim: "milestones",
  hero: {
    kicker: "Industry Solutions — Public Tenders & Key Accounts",
    title: "Bid with a solid registered office and a spotless tax standing",
    lead: "To bid, you need more than a well-calibrated quote: a physical registered office, required in application dossiers, a tax standing with no arrears whatsoever, subcontracting contracts compliant with OHADA. FEDPAWA installs your office in Logpom, Douala, keeps your filings on time and obtains your tax clearance certificate at every deadline. Lease deposits no longer freeze your cash, notifications from contracting authorities arrive scanned the same day and your payments are released without blocking. You submit your bids; we secure the administrative foundation that makes them admissible.",
    stats: [
      { value: 48, suffix: " h", label: "to obtain your address certificate" },
      { value: 0, label: "tax arrears hanging over your clearance certificate" },
      { value: 100, suffix: " %", label: "of notifications scanned the same day" },
    ],
  },
  defis: [
    { titre: "The clearance certificate blocks bids and payments", texte: "Without a tax clearance certificate, no admissible bid and no released instalment. A single late filing or one forgotten arrears is enough: the dossier falls at the first formal check and the payment stays blocked until full regularisation." },
    { titre: "The registered office examined under a magnifying glass", texte: "Application dossiers require a physical registered office where notifications actually arrive. A convenience address is grounds for exclusion, and a weakness before the award committee as well as before the contract judge in case of dispute." },
    { titre: "Guarantees drain the cash flow", texte: "Bid bonds, performance bonds, retention money: every contract starts by locking up significant sums. Without administrative discipline, the cash meant for the site goes into avoidable deposits and late penalties." },
    { titre: "Poorly framed subcontracting and leases", texte: "A vague subcontracting contract, an imprecise professional lease: so many weaknesses a contracting authority or a counterparty exploits at the first dispute, during execution, at amendment time or at handover." },
  ],
  services: [
    { service: "domiciliation", titre: "A registered office that stands up to audits", texte: "Registered office address in Logpom, Douala, stated in all your application dossiers. Mail from contracting authorities and administrations received, scanned, archived and notified by email and WhatsApp the same day — service orders included." },
    { service: "creation", titre: "A structure built for tenders", texte: "LLC, corporation or branch: articles compliant with OHADA Uniform Acts, adapted to the documentary requirements of institutional buyers, with the RCCM and NIU delivered in your Corporate Kit upon incorporation." },
    { service: "fiscalite", titre: "The clearance certificate obtained at every deadline", texte: "Monthly filings and annual returns submitted on time, tax standing kept free of arrears, tax clearance certificate prepared for every bid submission and every payment request. Full assistance in case of audit." },
    { service: "oapi", titre: "Brand and track record protected", texte: "OAPI registration of the brand and logo, enforceable across 17 countries: your commercial identity cannot be reclaimed by a competitor while your contracts are being executed." },
    { service: "contrats", titre: "Subcontracting and leases locked down", texte: "OHADA-compliant subcontracting contracts, professional leases, penalty, price-revision and warranty clauses: the drafting and auditing that prevent the contract from turning against you." },
  ],
  animSection: {
    titre: "From bid submission to released payment: the tender journey",
    intro: "The rhythm of a company bidding with a FEDPAWA office and tax standing, from assembling the dossier to unlocking instalments.",
    milestones: [
      { titre: "Application — An admissible dossier from envelope opening", texte: "Address certificate, RCCM, NIU and an up-to-date tax standing are gathered in the dossier: formal compliance is secured before the contracting authority even reviews your offer.", badge: "Day 1" },
      { titre: "Submission — The clearance certificate timed to the calendar", texte: "Your filings are submitted on time and the tax clearance certificate is prepared for the deadline: the document is valid on submission day, not expired three weeks later.", badge: "Week 1" },
      { titre: "Execution — Service orders and notifications tracked", texte: "Letters from the contracting authority, service orders, amendments: every item is scanned and notified by email and WhatsApp the same day. You react to deadlines instead of discovering them late.", badge: "Day 30" },
      { titre: "Payment — Instalments released without regularisation", texte: "At every payment request, the tax standing remains impeccable: the clearance certificate is obtained without delay and payments follow the contract's rhythm, not that of your administrative corrections.", badge: "Ongoing" },
    ],
  },
  avantages: [
    { titre: "The clearance certificate becomes routine", texte: "Filings submitted on time and permanent watch: the tax clearance certificate becomes a formality, not a regularisation sprint the day before submission." },
    { titre: "An address that passes the audit", texte: "Compliance checks and visits from contracting authorities find a real, staffed office where mail actually arrives." },
    { titre: "Cash flow freed from lease deposits", texte: "The Agreement expressly excludes commercial lease status under OHADA: no multi-year deposit weighs on the liquidity meant for site advances." },
    { titre: "Notifications received on time", texte: "Systematic scanning with email/WhatsApp alerts: a site stop-order no longer sleeps for a week in an empty mailbox." },
    { titre: "Contracts that protect execution", texte: "Subcontracting, amendments, professional leases: every clause is calibrated under OHADA before signature, not after the first dispute." },
    { titre: "A switchboard in the company's name", texte: "Bilingual receptionist (Premium pack): calls from contracting authorities and control bodies are answered in your company's name and forwarded without delay." },
  ],
  temoignages: [
    { badge: "marches-publics", texte: "We used to lose contracts on formal errors: expired clearance certificates, notification mail discovered too late. Today the dossier is complete on submission day and instalments are released without an urgent dash to the accountant.", auteur: "J.-P. E. — Douala", contexte: "Manager of a construction (BTP) company" },
    { badge: "marches-publics", texte: "Our institutional buyers visited the office before awarding us the contract: a real address, tracked mail, a switchboard answering in the company's name. The difference lies in those details many SMEs neglect.", auteur: "S. O. — Yaoundé", contexte: "Head of a B2B services company" },
  ],
  faq: [
    { q: "Is the tax clearance certificate (ANR) really blocking for bidding?", a: "Yes: in most public procurement dossiers, the ANR is a mandatory application document and a condition for releasing payments. Our tax team submits your filings on time and prepares the certificate for every tender deadline." },
    { q: "Is the FEDPAWA address accepted in application dossiers?", a: "Yes. The registered office is physical and staffed: the address certificate, the Provision Agreement and the mail actually received there can all be verified — exactly what registry officers and award committees require." },
    { q: "How can cash flow be freed despite the required guarantees?", a: "FEDPAWA does not issue bank guarantees; our role is to remove the avoidable locks — the Agreement expressly excludes commercial lease status, so no lease deposit adds up to the contract bonds — and to keep a clean tax standing to avoid penalties and payment blocks." },
    { q: "Do you receive notifications from contracting authorities and administrations?", a: "Yes. Every item is received at the front desk, scanned the same day and notified by email and WhatsApp: service orders, amendments and formal notices reach you immediately, wherever you are on the site." },
  ],
  cta: {
    titre: "Bid with an administrative foundation that holds until payment.",
    texte: "Set up your office, entrust the tax filings and receive your clearance certificate when the tender demands it. You submit your bids; FEDPAWA secures the infrastructure.",
    bouton: "Subscribe to my domiciliation pack",
  },
  metaTitle: "Domiciliation for public tenders and key accounts in Douala | FEDPAWA",
  metaDescription: "A physical registered office to bid in Douala: clearance certificate kept current at every deadline, mail scanned the same day, OHADA subcontracting contracts, preserved cash flow.",
};
