// ==========================================================
// FEDPAWA — Solutions Métiers : COMMERÇANTS & PME
// Négoce, distribution, import-export et retail domiciliés à Douala.
// ==========================================================

import type { SectorContent } from "./types";

export const commerantsFR: SectorContent = {
  slug: "commercants",
  anim: "compare",
  hero: {
    kicker: "Solutions Métiers — Commerçants & PME",
    title: "Une société officielle pour négocier avec les fournisseurs du monde entier",
    lead: "Votre fournisseur étranger exige un RCCM, votre transitaire réclame une adresse matérielle pour les avis d'arrivée, et la banque veut une société immatriculée avant d'ouvrir le compte professionnel et de financer vos commandes. FEDPAWA installe votre négoce à Logpom, Douala : siège commercial officiel, courrier douane et transitaires reçu et numérisé le jour même, immatriculation au registre du commerce prise en charge, fiscalité du commerce déposée à temps et enseigne protégée dans 17 pays. Vous achetez et revendez ; nous tenons l'infrastructure qui fait de vous un partenaire officiel.",
    stats: [
      { value: 48, suffix: " h", label: "pour immatriculer votre négoce" },
      { value: 17, label: "pays OAPI pour protéger votre enseigne" },
      { value: 0, label: "loyer à avancer avant d'ouvrir" },
    ],
  },
  defis: [
    { titre: "Sans société, pas de fournisseur sérieux", texte: "Les usines et les grossistes étrangers vérifient le RCCM et le NIU avant d'accorder une première ligne de crédit. Un négoce non immatriculé négocie au comptant, sans historique, sans conditions." },
    { titre: "Le courrier douane n'attend pas", texte: "Avis d'arrivée, factures de transit, autorisations de dédouanement : un pli perdu peut laisser un conteneur bloqué au port, avec des surestads et des pénalités qui grignotent la marge du négoce." },
    { titre: "La TVA pénalise les improvisations", texte: "Achats en gros, ventes au détail, déclarations mensuelles : un commerçant qui gère la fiscalité entre deux livraisons accumule retards et pénalités, et perd l'accès aux marchés exigeants." },
    { titre: "Enseigne et contrats sans protection", texte: "Le nom de la boutique copié par un concurrent voisin, un contrat de distribution sans clauses d'exclusivité : autant d'actifs et de droits qui se perdent faute de formalisation." },
  ],
  services: [
    { service: "domiciliation", titre: "Le siège de votre négoce à Logpom", texte: "Adresse de siège social acceptée par les banques, la douane et les transitaires. Courrier reçu, scanné et notifié par e-mail et WhatsApp le jour même — vos avis d'arrivée ne dorment plus dans une boîte vide." },
    { service: "creation", titre: "Immatriculation clé en main", texte: "SARL ou entreprise individuelle : statuts conformes aux Actes Uniformes OHADA, dépôt au registre du commerce, RCCM et NIU remis dans votre Kit Corporate pour vos fournisseurs et votre banque." },
    { service: "fiscalite", titre: "La fiscalité du commerce tenue", texte: "TVA, acomptes mensuels et DSF déposés à temps, attestations de régularité pour vos dossiers de financement, assistance en cas de contrôle : la marge reste dans le négoce." },
    { service: "oapi", titre: "Votre enseigne devient une marque", texte: "Dépôt OAPI du nom, du logo et de l'enseigne, opposable dans 17 pays. Vos marques distribuées et vos gammes propres se protègent avant l'expansion." },
    { service: "contrats", titre: "Fournisseurs et distributeurs verrouillés", texte: "Contrats d'achat, conventions de distribution, conditions générales de vente : rédaction et audit conformes à l'OHADA, avec clauses d'exclusivité, de garanties et de paiement sécurisé." },
  ],
  animSection: {
    titre: "Sans / Avec FEDPAWA : le même négoce, deux trajectoires",
    intro: "Basculez entre les deux situations : chaque rangée compare un commerce qui improvise et un commerce installé chez FEDPAWA.",
    rows: [
      { icon: "building", label: "Société officielle", sans: "Le fournisseur étranger exige un RCCM et un NIU ; sans société immatriculée, la commande repart vers un concurrent mieux structuré", avec: "SARL immatriculée au registre du commerce en quelques jours, RCCM et NIU transmis au fournisseur et à la banque" },
      { icon: "mail", label: "Courrier douane et transitaires", sans: "Les avis d'arrivée et factures de transit suivent vos déménagements et se découvrent en retard, conteneurs bloqués et surestads", avec: "Chaque pli de la douane ou du transitaire est scanné le jour même et notifié par e-mail et WhatsApp" },
      { icon: "coins", label: "Fiscalité du commerce", sans: "TVA et acomptes improvisés entre deux livraisons, pénalités et bloquages bancaires qui grignotent la marge", avec: "Déclarations déposées à temps, TVA maîtrisée dès le premier exercice, attestations de régularité sous la main" },
      { icon: "shield", label: "Enseigne et contrats", sans: "Le nom de l'enseigne copié par n'importe quel concurrent, contrats de distribution signés sur des modèles vagues", avec: "Marque déposée OAPI dans 17 pays et contrats fournisseurs audités, avec clauses d'exclusivité solides" },
    ],
  },
  avantages: [
    { titre: "Société crédible aux yeux des fournisseurs", texte: "RCCM, NIU et attestation d'adresse remis dès l'immatriculation : vos commandes se négocient en partenaire officiel, pas au comptant." },
    { titre: "Plus aucun pli douane raté", texte: "Scan systématique + notification e-mail/WhatsApp : un avis d'arrivée ne dort plus une semaine dans une boîte vide." },
    { titre: "Banques et donneurs d'ordre rassurés", texte: "Siège matériel à Logpom, courrier présenté aux vérifications : l'ouverture du compte professionnel et les financements passent." },
    { titre: "Un bureau pour recevoir vos partenaires", texte: "Négocier avec un fournisseur ou signer un distributeur dans un bureau privé climatisé, café inclus." },
    { titre: "TVA et déclarations sous contrôle", texte: "Veille réglementaire permanente, déclarations déposées à temps : la fiscalité ne grignote plus la marge du négoce." },
    { titre: "Sans bail ni caution immobilisée", texte: "Aucun bail 3-6-9 : la Convention exclut expressément le statut des baux commerciaux OHADA. Votre trésorerie reste dans les commandes." },
  ],
  temoignages: [
    { badge: "commercants", texte: "Mon fournisseur turc refusait toute commande sans RCCM et NIU. Après l'immatriculation avec l'adresse FEDPAWA, il m'a accordé une première ligne de crédit et le compte professionnel a ouvert la même semaine.", auteur: "J. T. — Douala", contexte: "Gérant de négoce d'import-distribution" },
    { badge: "commercants", texte: "Les avis de la douane arrivent scannés sur mon WhatsApp le jour même, même quand je suis sur le port. Ma marque déposée OAPI m'a permis d'ouvrir deux points de vente sans conflit d'enseigne.", auteur: "S. B. — Douala", contexte: "Import-export et retail, deux boutiques" },
  ],
  faq: [
    { q: "L'attestation de domiciliation suffit-elle pour immatriculer un négoce au registre du commerce ?", a: "Oui. La Convention de mise à disposition et l'attestation d'adresse FEDPAWA sont acceptées par les guichets du registre du commerce, les banques et la plupart des administrations. Nos équipes préparent le dossier complet." },
    { q: "Puis-je recevoir le courrier de la douane et de mes transitaires à l'adresse ?", a: "Oui. Tous les plis sont reçus à l'accueil, scannés le jour même et notifiés par e-mail et WhatsApp. Vous décidez ensuite du retrait, du scan complémentaire ou de la réexpédition vers votre boutique ou entrepôt." },
    { q: "Comment sécuriser le nom de mon enseigne face aux copies ?", a: "Le dépôt OAPI du nom, du logo et de l'enseigne rend votre marque opposable dans 17 pays. En cas de copie, vous pouvez faire cesser l'usage par un concurrent, y compris devant le tribunal de commerce." },
    { q: "Qui gère la TVA et les déclarations de mon commerce ?", a: "Notre équipe fiscalité dépose vos déclarations mensuelles et votre DSF à temps, suit vos crédits de TVA et vous accompagne en cas de contrôle. Vous restez concentré sur les achats et les ventes." },
  ],
  cta: {
    titre: "Ouvrez votre négoce là où les partenaires officiels se trouvent.",
    texte: "Choisissez votre pack, signez la convention en ligne et recevez votre attestation de domiciliation. Le commerce achète et vend, FEDPAWA tient l'infrastructure.",
    bouton: "Souscrire mon pack de domiciliation",
  },
  metaTitle: "Domiciliation pour commerçants et PME à Douala | FEDPAWA",
  metaDescription: "Siège social officiel pour commerçants et import-export à Douala : immatriculation RCCM et NIU, courrier douane scanné, TVA maîtrisée, marque OAPI pour votre enseigne.",
};

export const commerantsEN: SectorContent = {
  slug: "commercants",
  anim: "compare",
  hero: {
    kicker: "Industry Solutions — Traders & SMEs",
    title: "A registered company to negotiate with suppliers worldwide",
    lead: "Your foreign supplier asks for an RCCM, your freight forwarder requires a physical address for arrival notices, and the bank wants a registered company before opening the business account and financing your orders. FEDPAWA sets up your trading business in Logpom, Douala: an official commercial registered office, customs and forwarder mail received and scanned the same day, trade register incorporation handled for you, retail tax filed on time and your store brand protected across 17 countries. You buy and resell; we run the infrastructure that makes you an official partner.",
    stats: [
      { value: 48, suffix: " h", label: "to register your trading business" },
      { value: 17, label: "OAPI countries to protect your store brand" },
      { value: 0, label: "rent to pay before opening" },
    ],
  },
  defis: [
    { titre: "No company, no serious supplier", texte: "Foreign factories and wholesalers check the RCCM and NIU before granting a first credit line. An unregistered trader negotiates cash-only, without track record, without terms." },
    { titre: "Customs mail does not wait", texte: "Arrival notices, forwarder invoices, clearance authorisations: a lost letter can leave a container stuck at the port, with demurrage and penalties eating into the trading margin." },
    { titre: "VAT punishes improvisation", texte: "Bulk purchases, retail sales, monthly filings: a merchant managing tax between two deliveries accumulates delays and penalties, and loses access to demanding markets." },
    { titre: "Unprotected brand and contracts", texte: "The store name copied by a nearby competitor, a distribution contract without exclusivity clauses: assets and rights are lost for lack of formalisation." },
  ],
  services: [
    { service: "domiciliation", titre: "Your trading office in Logpom", texte: "Registered office address accepted by banks, customs and freight forwarders. Mail received, scanned and notified by email and WhatsApp the same day — arrival notices no longer sleep in an empty mailbox." },
    { service: "creation", titre: "Turnkey incorporation", texte: "LLC or sole proprietorship: OHADA-compliant articles, trade register filings, and the RCCM and NIU delivered in your Corporate Kit for your suppliers and your bank." },
    { service: "fiscalite", titre: "Retail tax handled", texte: "VAT, monthly instalments and annual statements filed on time, tax clearance certificates for your financing files, audit assistance: the margin stays in the business." },
    { service: "oapi", titre: "Your store becomes a brand", texte: "OAPI registration of the name, logo and store brand, enforceable across 17 countries. Distributed brands and own product lines are protected before expansion." },
    { service: "contrats", titre: "Suppliers and distributors locked in", texte: "Purchase agreements, distribution conventions, general terms of sale: drafting and auditing under OHADA, with exclusivity, warranty and secured payment clauses." },
  ],
  animSection: {
    titre: "Without / With FEDPAWA: the same trading business, two trajectories",
    intro: "Switch between both situations: each row compares a business that improvises with a business installed at FEDPAWA.",
    rows: [
      { icon: "building", label: "Official company", sans: "The foreign supplier demands an RCCM and NIU; without a registered company, the order goes to a better-structured competitor", avec: "LLC registered with the trade register within days, RCCM and NIU sent to the supplier and the bank" },
      { icon: "mail", label: "Customs and forwarder mail", sans: "Arrival notices and forwarder invoices follow your moves and surface late, with containers stuck and demurrage building up", avec: "Every customs or forwarder letter is scanned the same day and notified by email and WhatsApp" },
      { icon: "coins", label: "Retail taxation", sans: "VAT and instalments improvised between two deliveries, penalties and bank blocks that eat the margin", avec: "Returns filed on time, VAT mastered from the first financial year, clearance certificates at hand" },
      { icon: "shield", label: "Brand and contracts", sans: "The store name copied by any competitor, distribution contracts signed on vague templates", avec: "Trademark registered with OAPI in 17 countries and supplier contracts audited, with strong exclusivity clauses" },
    ],
  },
  avantages: [
    { titre: "A company suppliers trust", texte: "RCCM, NIU and address certificate delivered at registration: your orders are negotiated as an official partner, not cash-only." },
    { titre: "No customs letter missed again", texte: "Systematic scanning + email/WhatsApp alerts: an arrival notice no longer sleeps for a week in an empty mailbox." },
    { titre: "Banks and buyers reassured", texte: "Physical office in Logpom, mail available for verification: the business account and the financing go through." },
    { titre: "An office to host your partners", texte: "Negotiate with a supplier or sign a distributor in a private, air-conditioned office, coffee included." },
    { titre: "VAT and filings under control", texte: "Permanent regulatory watch, returns filed on time: taxation no longer eats into the trading margin." },
    { titre: "No lease, no frozen deposit", texte: "No 3-6-9 lease: the Agreement expressly excludes commercial lease status under OHADA. Your cash stays in the orders." },
  ],
  temoignages: [
    { badge: "commercants", texte: "My Turkish supplier refused any order without an RCCM and NIU. After incorporation with the FEDPAWA address, he granted me a first credit line and the business account opened the same week.", auteur: "J. T. — Douala", contexte: "Manager of an import-distribution company" },
    { badge: "commercants", texte: "Customs notices arrive scanned on my WhatsApp the same day, even when I am at the port. My OAPI-registered brand let me open two retail outlets without any brand conflict.", auteur: "S. B. — Douala", contexte: "Import-export and retail, two stores" },
  ],
  faq: [
    { q: "Is the address certificate enough to register a trading business with the trade register?", a: "Yes. The FEDPAWA Provision Agreement and address certificate are accepted by trade register counters, banks and most administrations. Our teams prepare the complete file." },
    { q: "Can I receive customs and forwarder mail at the address?", a: "Yes. Every item is received at the front desk, scanned the same day and notified by email and WhatsApp. You then decide on pickup, extra scans or forwarding to your shop or warehouse." },
    { q: "How do I secure my store name against copies?", a: "OAPI registration of the name, logo and store brand makes your trademark enforceable across 17 countries. In case of copying, you can have a competitor stop the use, including before the commercial court." },
    { q: "Who manages VAT and filings for my business?", a: "Our tax team files your monthly returns and your annual statement on time, tracks your VAT credits and assists you in case of an audit. You stay focused on buying and selling." },
  ],
  cta: {
    titre: "Open your trading business where official partners are found.",
    texte: "Choose your pack, sign the agreement online and receive your address certificate. The business buys and sells; FEDPAWA runs the infrastructure.",
    bouton: "Subscribe to my domiciliation pack",
  },
  metaTitle: "Domiciliation for traders and SMEs in Douala | FEDPAWA",
  metaDescription: "An official registered office for traders and import-export businesses in Douala: RCCM and NIU incorporation, scanned customs mail, VAT under control, OAPI brand for your store.",
};
