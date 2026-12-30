// ==========================================================
// FEDPAWA — dictionnaires des nouvelles pages (cahier spécifications)
// Textes FR et EN pour : /profils, /profils/[slug], /nos-services,
// /temoignages, /faq et leurs miroirs /en/.
// Enrichis depuis le projet amélioré (contenu détaillé, services,
// témoignages, FAQ, profils).
// ==========================================================

import type { PageDict } from "../../i18n";

// ============================================================
// FR — Textes intégrés du cahier de spécifications + projet amélioré
// ============================================================

export const profilsFr: PageDict = {
  // Hub /profils
  hubTitle: "Profils clients | FEDPAWA Corporate Solutions",
  hubDescription:
    "Diaspora, entrepreneur local, investisseur étranger ou PME : découvrez le parcours FEDPAWA conçu pour votre situation.",
  hubH1: "Quel est votre profil ?",
  hubSubtitle:
    "Choisissez la page qui correspond à votre situation pour découvrir le parcours qui vous est dédié.",
  ctaDiaspora: "Je suis de la diaspora",
  ctaEntrepreneur: "Je suis entrepreneur local",
  ctaInvestisseur: "Je suis investisseur étranger",
  ctaPme: "Je dirige une PME",
};

export const profilsDiasporaFr: PageDict = {
  // B1 Hero
  heroTitle: "Vous êtes de la diaspora. Votre entreprise sera au Cameroun.",
  heroSubtitle:
    "Que vous soyez en Europe, en Amérique, en Afrique ou en Asie… où que vous soyez dans le monde, vous voulez bâtir votre entreprise au Cameroun sans y résider, sans intermédiaires douteux et sans y passer tous vos retours au pays. Nous avons conçu un parcours à distance pour exactement cela : vous transmettez vos documents en ligne, nous instruisons tout au Cameroun, vous suivez chaque étape depuis votre espace client.",
  heroCta: "Planifier mon appel de diagnostic",
  heroCtaSub: "30 minutes, gratuit, en visioconférence.",

  // B3 Votre situation
  situationTitle: "Votre situation",
  situationText:
    "Vous envoyez déjà de l'argent au pays. Vous financez des proches, peut-être même un petit commerce déjà en activité. Mais tout cela reste informel : rien à votre nom, rien à présenter à une banque, rien qui grandit dans votre dossier. Ce que vous cherchez n'est pas « un papier » : c'est une entreprise réelle, immatriculée, domiciliée, qui vous attend au Cameroun et que vous piloterez à distance.",
  situationPuce1: "Vous ne pouvez pas vous déplacer plusieurs semaines pour des formalités administratives.",
  situationPuce2: "Vous avez entendu des histoires de dossiers qui disparaissent avec les fonds.",
  situationPuce3: "Vous voulez des documents officiels vérifiables, pas des promesses.",

  // B4 Obstacles / Réponses
  obstacle1: "Impossibilité de se déplacer et de déposer sur place",
  reponse1:
    "Mandats et procuration préparés par nos équipes ; aucun déplacement n'est requis pour la constitution du dossier.",
  obstacle2: "Peur des intermédiaires malhonnêtes",
  reponse2:
    "Entreprise immatriculée au Registre du commerce, documents officiels remis et vérifiables, paiement par étapes : 40 % au démarrage, 30 % au dépôt, 30 % à la remise des documents.",
  obstacle3: "Formalités méconnues depuis l'étranger",
  reponse3:
    "Dossier instruit par des spécialistes du droit des sociétés camerounais ; vous n'avez à comprendre que votre projet, pas la procédure.",
  obstacle4: "Gestion de l'entreprise après la création",
  reponse4:
    "Domiciliation au siège de Logpom, réception et numérisation du courrier, espace client en ligne et interlocuteur dédié joignable par WhatsApp ou e-mail.",

  // B5 Parcours
  parcoursTitle: "Votre parcours en quatre étapes",
  parcoursEtape1Title: "Diagnostic en visioconférence",
  parcoursEtape1Text:
    "30 minutes pour cadrer le projet : forme juridique, activité, capital, calendrier. Vous repartez avec un plan écrit et un devis détaillé.",
  parcoursEtape2Title: "Préparation à distance",
  parcoursEtape2Text:
    "Vous transmettez vos documents numérisés ; nous préparons les statuts, le mandat et les déclarations, puis nous les déposons pour vous.",
  parcoursEtape3Title: "Formalités au Cameroun",
  parcoursEtape3Text:
    "Nous déposons et suivons le dossier (immatriculation, registre du commerce, déclarations initiales). Vous suivez l'avancement dans votre espace client.",
  parcoursEtape4Title: "Remise des clés",
  parcoursEtape4Text:
    "Vous recevez votre kit complet : documents d'immatriculation, adresse de domiciliation, accès à l'espace client. Votre entreprise peut facturer.",

  // B6 Preuve sociale
  preuveChiffre: "84",
  preuveChiffreLabel: "entreprises créées pour la diaspora",
  preuveTemoignage:
    "« Statuts signés depuis Paris un mardi, société immatriculée en 11 jours ouvrés. J'ai suivi chaque étape depuis mon espace client comme on suit un colis. »",
  preuveTemoignageAuthor: "Emmanuel T. — Paris, conseil en informatique",

  // Étude de cas liée
  caseLink: "Voir l'étude de cas correspondante",

  // B8 CTA final
  ctaText:
    "Votre entreprise camerounaise peut exister avant votre prochain retour au pays. Le premier pas tient en 30 minutes.",
  ctaBtn: "Planifier mon appel de diagnostic",
};

export const profilsEntrepreneurLocalFr: PageDict = {
  heroTitle: "Vous êtes au Cameroun. Donnez à votre activité un cadre légal solide.",
  heroSubtitle:
    "Votre activité tourne, ou votre projet est prêt : il ne lui manque que la structure qui le rendra crédible - immatriculation, compte bancaire professionnel, factures au nom de l'entreprise. Nous vous conseillons la forme juridique adaptée, puis nous gérons toutes les formalités pendant que vous continuez à travailler.",
  heroCta: "Démarrer ma création d'entreprise.",
  heroCtaSub: "",

  situationTitle: "Votre situation",
  situationText:
    "Vous exercez peut-être aujourd'hui de façon informelle, avec des clients qui vous demandent une facture que vous ne pouvez pas émettre. Ou bien vous avez un projet prêt, mais aucune idée de la marche à suivre. Dans les deux cas, chaque semaine sans structure légale est une semaine d'opportunités perdues et de risques acceptés sans nécessité.",
  situationPuce1: "Vous perdez des marchés faute d'entreprise immatriculée et de documents commerciaux.",
  situationPuce2: "Vous hésitez entre plusieurs formes juridiques sans savoir laquelle vous protège.",
  situationPuce3: "Vous redoutez le coût et la durée des démarches.",

  obstacle1: "Ne pas savoir quelle forme juridique choisir",
  reponse1:
    "Entretien de cadrage puis recommandation écrite argumentée : SARL, SA, GIE ou entreprise individuelle, selon votre activité et vos objectifs.",
  obstacle2: "Démarches multiples et obscures",
  reponse2:
    "Dossier unique préparé par nos équipes, dépôts et suivis réalisés par FEDPAWA ; vous ne vous déplacez que pour ce qui est strictement nécessaire.",
  obstacle3: "Coût final opaque",
  reponse3: "Devis détaillé poste par poste avant tout engagement.",
  obstacle4: "Ne pas savoir quoi faire après la création",
  reponse4:
    "Le kit du dirigeant inclut le calendrier fiscal de première année et l'accès à l'espace client pour suivre vos obligations.",

  parcoursTitle: "Votre parcours",
  parcoursEtape1Title: "Diagnostic et choix de la forme juridique",
  parcoursEtape1Text: "Entretien de cadrage et recommandation écrite.",
  parcoursEtape2Title: "Constitution du dossier",
  parcoursEtape2Text: "À distance ou en agence, par nos équipes.",
  parcoursEtape3Title: "Dépôt et immatriculation",
  parcoursEtape3Text: "Au greffe, suivi du registre du commerce.",
  parcoursEtape4Title: "Remise du kit du dirigeant",
  parcoursEtape4Text: "Accès à l'espace client et calendrier fiscal de première année.",

  preuveChiffre: "126",
  preuveChiffreLabel: "entrepreneurs accompagnés vers l'immatriculation",
  preuveTemoignage:
    "« Trois semaines entre le diagnostic gratuit et mon registre du commerce. Mes clients ont enfin leurs factures, et j'ai décroché deux marchés publics. »",
  preuveTemoignageAuthor: "Michèle N. — Douala, resto-bar à Bonabéri",

  caseLink: "Voir l'étude de cas correspondante",

  ctaText:
    "Votre activité mérite d'exister au registre du commerce. Le diagnostic est gratuit et sans engagement.",
  ctaBtn: "Démarrer ma création d'entreprise.",
};

export const profilsInvestisseurEtrangerFr: PageDict = {
  heroTitle: "Vous investissez depuis l'étranger. Formalisez votre présence au Cameroun.",
  heroSubtitle:
    "Filiale, bureau de représentation ou simple marque à protéger : nous structurons votre implantation locale - immatriculation, domiciliation, fiscalité et dépôts OAPI - avec un interlocuteur unique francophone et anglophone. Vous gardez la main sur la stratégie, nous couvrons l'administratif.",
  heroCta: "Parler à un conseiller en implantation.",
  heroCtaSub: "",

  situationTitle: "Votre situation",
  situationText:
    "Vous voulez investir au Cameroun mais vous ne connaissez pas les formalités locales. Vous avez besoin d'un partenaire de confiance, d'une structure propre et d'un suivi rigoureux à distance.",
  situationPuce1: "Vous craignez la réglementation sectorielle et les seuils d'investissement.",
  situationPuce2: "Vous cherchez un partenaire local de confiance avec références vérifiables.",
  situationPuce3: "Vous voulez protéger votre propriété intellectuelle dans l'espace OAPI.",

  obstacle1: "Réglementation sectorielle et seuils d'investissement",
  reponse1:
    "Analyse préalable de votre secteur d'activité et des formalités applicables avant tout engagement.",
  obstacle2: "Besoin d'un partenaire local de confiance",
  reponse2:
    "Société de services établie à Douala, références vérifiables, contrat de service écrit et opposable.",
  obstacle3: "Protection de la propriété intellectuelle",
  reponse3:
    "Dépôts OAPI de marques et contrats de licence rédigés par nos équipes pour sécuriser vos droits sur l'ensemble de l'espace OAPI.",
  obstacle4: "Administration à distance",
  reponse4:
    "Domiciliation au siège de Logpom, numérisation du courrier, espace client et reporting régulier.",

  parcoursTitle: "Votre parcours",
  parcoursEtape1Title: "Étude d'implantation",
  parcoursEtape1Text: "Structure cible, secteur, calendrier.",
  parcoursEtape2Title: "Constitution des actes constitutifs",
  parcoursEtape2Text: "Préparation et rédaction des documents juridiques.",
  parcoursEtape3Title: "Immatriculation, domiciliation et déclarations",
  parcoursEtape3Text: "Au greffe, siège de Logpom, déclarations fiscales.",
  parcoursEtape4Title: "Mise en service opérationnelle et suivi continu",
  parcoursEtape4Text: "Votre structure est opérationnelle, suivie dans l'espace client.",

  preuveChiffre: "18",
  preuveChiffreLabel: "implantations structurées à Douala",
  preuveTemoignage:
    "« Filiale immatriculée et marque déposée à l'OAPI, un seul interlocuteur du début à la fin. Le point mensuel m'a évité deux allers-retours depuis Bruxelles. »",
  preuveTemoignageAuthor: "Sophie D. — Bruxelles, import-export Europe–Afrique",

  caseLink: "Voir l'étude de cas correspondante",

  ctaText:
    "Le Cameroun se conquiert avec une structure propre. Le premier entretien se planifie en deux minutes.",
  ctaBtn: "Parler à un conseiller en implantation.",
};

export const profilsPmeExistanteFr: PageDict = {
  heroTitle: "Votre PME tourne. Sécurisez sa base, accélérez sa croissance.",
  heroSubtitle:
    "Une PME en croissance n'a pas le temps de la conformité, mais ne peut plus se permettre de la négliger : déclarations fiscales, contrats clients et fournisseurs, adresse commerciale pérenne. Nous prenons en charge le socle administratif pendant que vous pilotez l'activité.",
  heroCta: "Faire le point sur ma conformité.",
  heroCtaSub: "",

  situationTitle: "Votre situation",
  situationText:
    "Votre PME est en activité, mais le poids administratif augmente : déclarations fiscales, contrats à réviser, adresse à formaliser. Chaque heure passée sur la paperasse est une heure volée à votre croissance.",
  situationPuce1: "La charge fiscale et déclarative déborde.",
  situationPuce2: "Les contrats sont improvisés ou anciens.",
  situationPuce3: "L'adresse commerciale est instable ou domestique.",
  situationPuce4: "Le suivi est dispersé entre plusieurs prestataires.",

  obstacle1: "Charge fiscale et déclarative qui déborde",
  reponse1:
    "Prise en charge de la routine déclarative et du calendrier fiscal : déclarations mensuelles et annuelles, rattrapage, assistance en cas de contrôle.",
  obstacle2: "Contrats improvisés ou anciens",
  reponse2:
    "Rédaction et relecture de vos contrats commerciaux et de travail par nos équipes juridiques.",
  obstacle3: "Adresse commerciale instable ou domestique",
  reponse3:
    "Domiciliation commerciale à Logpom avec gestion du courrier et attestation d'adresse utilisable auprès des banques et partenaires.",
  obstacle4: "Suivi dispersé entre plusieurs prestataires",
  reponse4:
    "Un interlocuteur unique pour fiscalité, contrats et domiciliation, tout visible dans l'espace client.",

  parcoursTitle: "Votre parcours",
  parcoursEtape1Title: "Audit de socle",
  parcoursEtape1Text: "État des lieux fiscal, contractuel et de l'adresse commerciale de votre entreprise.",
  parcoursEtape2Title: "Plan de mise en conformité chiffré",
  parcoursEtape2Text: "Un plan chiffré, organisé par priorité, validé avec vous avant toute exécution.",
  parcoursEtape3Title: "Exécution par étapes convenues",
  parcoursEtape3Text: "Déclarations, contrats et domiciliation traités selon les étapes convenues.",
  parcoursEtape4Title: "Suivi mensuel via l'espace client",
  parcoursEtape4Text: "Tableau de bord, alertes d'échéances, accès aux documents.",

  preuveChiffre: "34",
  preuveChiffreLabel: "PME accompagnées au quotidien",
  preuveTemoignage:
    "« Dix-huit mois sans une seule déclaration en retard. Mon interlocuteur unique connaît mon dossier mieux que moi, et mon comptable interne souffle enfin. »",
  preuveTemoignageAuthor: "Jean-Paul K. — Douala, BTP, 14 salariés",

  caseLink: "Voir l'étude de cas correspondante",

  ctaText:
    "Votre croissance mérite un socle administratif solide. L'audit initial est gratuit.",
  ctaBtn: "Faire le point sur ma conformité.",
};

// ============================================================
// /nos-services
// ============================================================

export const nosServicesFr: PageDict = {
  heroTitle: "Tout ce que FEDPAWA fait pour votre entreprise - et comment.",
  heroSubtitle:
    "Domicilier, créer, déclarer, protéger, contractualiser : cinq métiers, une seule équipe, à Douala Logpom. Choisissez un service pour voir ce qu'il comprend et comment se déroule votre dossier, étape par étape.",
  heroCta: "Trouver le service qu'il me faut",

  serviceDomiciliationTitle: "Domiciliation",
  serviceDomiciliationText:
    "Une adresse commerciale crédible et pérenne au cœur de Logpom, Douala : siège social, réception et numérisation du courrier, salle de réunion sur rendez-vous. Inclus : contrat de domiciliation, attestation d'adresse, suivi du courrier dans l'espace client.",
  serviceCreationTitle: "Création d'entreprise",
  serviceCreationText:
    "De la forme juridique à l'immatriculation : diagnostic, préparation des statuts, dépôts au greffe et kit du dirigeant. Conçu pour les entrepreneurs locaux, la diaspora et les investisseurs.",
  serviceFiscaliteTitle: "Fiscalité",
  serviceFiscaliteText:
    "Le calendrier fiscal tenu pour vous : déclarations périodiques déposées à temps, assistance en cas de contrôle, rattrapage de situations en retard.",
  serviceOapiTitle: "OAPI",
  serviceOapiText:
    "Protection de vos marques, brevets et dessins industriels à l'échelle des 17 États membres de l'OAPI, depuis le dépôt jusqu'au renouvellement.",
  serviceContratsTitle: "Contrats",
  serviceContratsText:
    "Rédaction et relecture de vos contrats commerciaux, de travail et de partenariat, avec des modèles adaptés au droit OHADA en vigueur.",

  // Prix / délai détaillés (projet amélioré)
  serviceDomiciliationPrix: "Dès 25 000 FCFA/mois",
  serviceDomiciliationDelai: "48 heures",
  serviceCreationPrix: "Dès 100 000 FCFA",
  serviceCreationDelai: "7 à 15 jours ouvrés",
  serviceFiscalitePrix: "Dès 35 000 FCFA/mois",
  serviceFiscaliteDelai: "Engagement mensuel",
  serviceOapiPrix: "Dès 200 000 FCFA",
  serviceOapiDelai: "3 à 6 mois (délai OAPI)",
  serviceContratsPrix: "Dès 50 000 FCFA",
  serviceContratsDelai: "3 à 10 jours ouvrés",

  // B4 Tableau comparatif
  tabService1: "Domiciliation",
  tabPourQui1: "Toute entreprise sans siège stable",
  tabDelai1: "48 heures à 1 semaine",
  tabLivrable1: "Contrat et attestation de domiciliation",
  tabService2: "Création d'entreprise",
  tabPourQui2: "Porteurs de projet, diaspora, investisseurs",
  tabDelai2: "Variable selon le dossier",
  tabLivrable2: "Documents d'immatriculation",
  tabService3: "Fiscalité",
  tabPourQui3: "Entreprises en activité",
  tabDelai3: "Engagement mensuel",
  tabLivrable3: "Déclarations déposées à temps",
  tabService4: "OAPI",
  tabPourQui4: "Créateurs de marque, innovateurs",
  tabDelai4: "Variable selon le dépôt",
  tabLivrable4: "Certificat de dépôt",
  tabService5: "Contrats",
  tabPourQui5: "Toutes entreprises",
  tabDelai5: "3 à 10 jours",
  tabLivrable5: "Contrat prêt à signer",

  // B5 Parcours
  parcoursTitle: "Comment ça marche",
  parcoursSousTitre:
    "Parcours en quatre étapes adapté à la catégorie de service sélectionnée.",

  // Domiciliation parcours
  domEtape1: "Souscription en ligne",
  domEtape1Text:
    "Choix de l'offre et démarrage depuis le tunnel de souscription sécurisé ; vous créez votre accès espace client.",
  domEtape2: "Signature et documents",
  domEtape2Text:
    "Contrat de domiciliation signé électroniquement, pièces justificatives transmises.",
  domEtape3: "Installation",
  domEtape3Text:
    "Mise à disposition de l'adresse, activation de la réception du courrier.",
  domEtape4: "Mise en service",
  domEtape4Text:
    "Courrier numérisé visible dans l'espace client, attestation d'adresse disponible au téléchargement.",

  // Création parcours
  creEtape1: "Diagnostic",
  creEtape1Text: "Appel de cadrage et recommandation écrite de la forme juridique.",
  creEtape2: "Constitution du dossier",
  creEtape2Text:
    "Statuts, déclarations et pièces préparés puis validés par nos équipes avant dépôt.",
  creEtape3: "Dépôt et immatriculation",
  creEtape3Text:
    "Dépôt au greffe, suivi du registre du commerce, publications requises.",
  creEtape4: "Remise du kit",
  creEtape4Text:
    "Documents officiels, attestation d'adresse si domicilié, accès espace client et calendrier fiscal de première année.",

  // B6 CTA
  ctaText1: "Créer mon dossier",
  ctaText2: "Parler à un conseiller",
  ctaLienFaq: "Voir la FAQ",
};

// ============================================================
// /temoignages
// ============================================================

export const temoignagesFr: PageDict = {
  heroTitle: "Avis clients et études de cas | FEDPAWA",
  heroSubtitle:
    "Ils ont créé ou développé leur entreprise au Cameroun avec FEDPAWA : témoignages vérifiables et résultats concrets.",
  heroCta: "Planifier un diagnostic",

  // B1 Chiffres clés
  chiffre1: "250",
  chiffre1Label: "entreprises accompagnées",
  chiffre2: "12",
  chiffre2Label: "pays d'origine des clients",
  chiffre3: "9",
  chiffre3Label: "délai moyen de création (jours)",
  chiffre4: "96",
  chiffre4Label: "taux de satisfaction",

  // B2 Témoignages
  temoignagesTitle: "Témoignages",
  temoignagesFiltreDiaspora: "Diaspora",
  temoignagesFiltreLocal: "Local",
  temoignagesFiltreInvestisseur: "Investisseur",
  temoignagesFiltrePme: "PME",

  // B3 Études de cas
  etudesTitle: "Études de cas",

  // B4 CTA
  ctaText: "Votre entreprise peut être la prochaine étude de cas. Le diagnostic de 30 minutes est gratuit.",
  ctaBtn: "Planifier un diagnostic",

  // B5 Maillage
  maillageTitle: "En savoir plus",

  // Règles éditoriales
  editorialRulesTitle: "Nos règles éditoriales",
  editorialRulesItem1: "Consentement écrit obligatoire pour chaque témoignage et chaque étude de cas.",
  editorialRulesItem2: "Identification limitée : prénom, initiale du nom, ville de résidence. Aucun document d'identité n'apparaît.",
  editorialRulesItem3: "Photo du client uniquement avec autorisation explicite séparée.",
  editorialRulesItem4: "Aucune donnée sensible : pas de montants personnels ni de secteur confidentiel.",
  editorialRulesItem5: "Revue annuelle : les témoignages datés de plus de deux ans sont rafraîchis ou retirés.",

  // Liens vers profils
  liensTitle: "Votre profil, votre page dédiée",
  lienDiaspora: "Profil Diaspora",
  lienLocal: "Profil Entrepreneur local",
  lienInvestisseur: "Profil Investisseur étranger",
  lienPme: "Profil PME existante",
};

// ============================================================
// /faq
// ============================================================

export const faqFr: PageDict = {
  heroTitle: "Questions fréquentes | FEDPAWA Corporate Solutions",
  heroSubtitle:
    "Réponses claires aux questions les plus fréquentes sur la domiciliation, la création d'entreprise, la fiscalité et l'OAPI au Cameroun.",
  heroCta: "Nous contacter",

  recherchePlaceholder: "Rechercher une question...",
  aucunResultat: "Aucun résultat",
  aucunResultatHelp: "Posez votre question avec le formulaire ci-dessous : un conseiller vous répond directement.",
  relanceTitre: "Une question sans réponse ?",
  relanceText:
    "Prénom, e-mail, question - nous vous recontactons rapidement.",
  relanceBtn: "Envoyer ma question",

  // Thèmes
  themeDomiciliation: "Domiciliation",
  themeCreation: "Création d'entreprise",
  themeFiscalite: "Fiscalité",
  themeOapi: "OAPI",
  themeDiaspora: "Diaspora",
  themeEspaceClient: "Espace client",

  // Thèmes Title
  themesTitle: "Les 6 thèmes de la FAQ",
  formTitle: "Une question qui n'apparaît pas ici ?",
  formText: "Trois champs, une question, une réponse d'un conseiller FEDPAWA.",
  linksTitle: "Pour aller plus loin",

  // Q1
  q1: "Qu'est-ce que la domiciliation d'entreprise ?",
  a1:
    "Elle permet d'installer le siège social de votre entreprise à une adresse commerciale établie - ici, au cœur de Logpom à Douala - sans louer un bureau dédié. Vous disposez d'une adresse crédible pour vos documents, vos clients et l'administration, avec réception et numérisation du courrier.",
  // Q2
  q2: "Combien coûte une domiciliation chez FEDPAWA ?",
  a2:
    "Trois packs au choix : Essential à 25 000 FCFA par mois (adresse, courrier scanné et notifié, 6 h de bureau privé), Business à 45 000 FCFA par mois (réexpédition mensuelle, 10 h de bureau privé) et Premium à 75 000 FCFA par mois (réexpédition instantanée, réceptionniste dédiée, 15 h de bureau privé). Le devis détaillé est remis avant tout engagement, sans frais cachés.",
  // Q3
  q3: "Puis-je créer mon entreprise en étant domicilié chez vous ?",
  a3:
    "Oui. L'attestation de domiciliation est précisément l'un des documents exigés à l'immatriculation. Nous enchaînons domiciliation et création dans un seul parcours, avec un seul devis.",
  // Q4
  q4: "Que devient mon courrier professionnel ?",
  a4:
    "Il est reçu à l'adresse du siège, numérisé et rendu consultable dans votre espace client. Les originaux sont conservés puis remis sur demande ou lors de votre venue en agence.",
  // Q5
  q5: "Quelle forme juridique choisir : SARL, SA ou autre ?",
  a5:
    "Le choix dépend du nombre d'associés, du capital, de la fiscalité visée et du niveau de responsabilité souhaité. Lors du diagnostic, nous recommandons une forme argumentée par écrit, en tenant compte de l'acte uniforme OHADA relatif au droit des sociétés commerciales.",
  // Q6
  q6: "Combien de temps faut-il pour créer mon entreprise ?",
  a6:
    "En moyenne 7 à 15 jours ouvrés après réception de votre dossier complet (9 jours en moyenne constatée en 2024). Le délai dépend du greffe et de la complétude de vos pièces ; l'espace client affiche l'avancement en temps réel.",
  // Q7
  q7: "Peut-on créer son entreprise sans venir au Cameroun ?",
  a7:
    "Oui : mandats et actes préparés puis validés par nos équipes, dossier instruit à distance, suivi dans l'espace client. La plupart de nos clients de la diaspora n'ont pas voyagé pendant la procédure.",
  // Q8
  q8: "Quels documents dois-je fournir ?",
  a8:
    "Une pièce d'identité en cours de validité, un justificatif adapté à votre situation, et les informations sur l'activité et les associés. La liste type exacte (8 pièces pour une SARL) vous est remise après le diagnostic et suit chaque étape dans votre espace client.",
  // Q9
  q9: "FEDPAWA peut-elle tenir ma comptabilité et mes déclarations ?",
  a9:
    "Oui : tenue comptable, déclarations mensuelles et annuelles, rattrapage des situations en retard et assistance en cas de contrôle. Un calendrier fiscal complet vous est remis dès le démarrage du contrat.",
  // Q10
  q10: "Que se passe-t-il si mes déclarations sont en retard ?",
  a10:
    "Nous établissons d'abord l'état exact de votre situation, puis un plan de régularisation chiffré, poste par poste, avec l'administration. L'objectif est de reprendre le contrôle du calendrier le plus vite possible.",
  // Q11
  q11: "Quelles sont mes obligations fiscales après la création ?",
  a11:
    "Elles dépendent de votre régime et de votre activité. Nous posons votre calendrier fiscal dès la remise du kit du dirigeant, et chaque échéance est rappelée dans l'espace client.",
  // Q12
  q12: "Pourquoi passer par l'OAPI plutôt qu'un dépôt national ?",
  a12:
    "L'OAPI regroupe 17 États membres dont le Cameroun : un seul dépôt protège votre droit sur l'ensemble de cet espace, ce qui est bien plus efficace que des dépôts pays par pays.",
  // Q13
  q13: "Combien de temps dure la protection d'une marque ?",
  a13:
    "Un dépôt auprès de l'OAPI protège votre marque 10 ans à compter de la date de dépôt, renouvelable indéfiniment par périodes de 10 ans. Nous suivons les échéances pour vous et vous alertons avant chaque renouvellement.",
  // Q14
  q14: "Dois-je obligatoirement avoir un associé local au Cameroun ?",
  a14:
    "Non, pas obligatoirement : un associé étranger peut détenir la totalité d'une SARL au Cameroun dans la plupart des secteurs. Certaines activités restent réservées ou encadrées ; le point est tranché dès le diagnostic, avec la recommandation écrite de la structure adaptée à votre cas.",
  // Q15
  q15: "Comment vérifier que mon entreprise existe réellement ?",
  a15:
    "Vous recevez vos documents d'immatriculation officiels, vérifiables auprès des registres compétents. Nous vous accompagnons dans cette vérification - c'est votre garantie, pas la nôtre.",
  // Q16
  q16: "Comment être sûr de ne pas me faire arnaquer ?",
  a16:
    "Paiement par étapes franchies : 40 % au démarrage, 30 % au dépôt, 30 % à la remise des documents. Chaque action est tracée dans l'espace client, les documents officiels vous sont remis et l'interlocuteur est identifié. La confiance se vérifie, elle ne se promet pas.",
  // Q17
  q17: "Comment suivre mon dossier en ligne ?",
  a17:
    "Chaque étape franchie est enregistrée dans votre espace client : statut du dossier, documents à transmettre, courrier reçu, attestations disponibles au téléchargement.",
  // Q18
  q18: "Mes documents sont-ils en sécurité ?",
  a18:
    "Accès personnel protégé par authentification, transmission chiffrée (TLS), hébergement sécurisé avec sauvegardes quotidiennes et journalisation des accès.",
};

// ============================================================
// EN — Traductions directes
// ============================================================

export const profilsEn: PageDict = {
  hubTitle: "Client profiles | FEDPAWA Corporate Solutions",
  hubDescription:
    "Diaspora, local entrepreneur, foreign investor or SME: discover the FEDPAWA journey designed for your situation.",
  hubH1: "What is your profile?",
  hubSubtitle:
    "Choose the page that matches your situation to discover the journey dedicated to you.",
  ctaDiaspora: "I am from the diaspora",
  ctaEntrepreneur: "I am a local entrepreneur",
  ctaInvestisseur: "I am a foreign investor",
  ctaPme: "I manage an SME",
};

export const profilsDiasporaEn: PageDict = {
  heroTitle: "You are from the diaspora. Your company will be in Cameroon.",
  heroSubtitle:
    "Whether you are in Europe, America, Africa or Asia… wherever you are in the world, you want to build your company in Cameroon without residing there, without dubious intermediaries and without spending all your home visits on paperwork. We have designed a remote journey for exactly this: you submit your documents online, we handle everything in Cameroon, you follow every step from your client area.",
  heroCta: "Schedule my diagnostic call",
  heroCtaSub: "30 minutes, free, by videoconference.",

  situationTitle: "Your situation",
  situationText:
    "You already send money back home. You finance loved ones, perhaps even a small business already in operation. But it all remains informal: nothing in your name, nothing to show a bank, nothing that grows in your file. What you are looking for is not just a piece of paper: it is a real company, registered, domiciled, waiting for you in Cameroon and that you will run from a distance.",
  situationPuce1: "You cannot travel for weeks to handle administrative formalities.",
  situationPuce2: "You have heard stories of files disappearing along with the funds.",
  situationPuce3: "You want official, verifiable documents, not promises.",

  obstacle1: "Inability to travel and deposit in person",
  reponse1:
    "Mandates and a power of attorney prepared by our teams; no travel is required to put the file together.",
  obstacle2: "Fear of dishonest middlemen",
  reponse2:
    "Company registered in the Trade Register, official documents handed over and verifiable, payment as milestones are reached: 40% on commencement, 30% on filing, 30% on handover.",
  obstacle3: "Procedures poorly understood from abroad",
  reponse3:
    "Your file is handled by specialists in Cameroonian company law; you only need to understand your project, not the procedure.",
  obstacle4: "Running the company after incorporation",
  reponse4:
    "Domiciliation at the Logpom head office, mail receipt and digitisation, online client area and a dedicated contact reachable on WhatsApp or email.",

  parcoursTitle: "Your journey in four steps",
  parcoursEtape1Title: "Diagnostic by videoconference",
  parcoursEtape1Text:
    "30 minutes to frame the project: legal form, activity, capital, timeline. You leave with a written plan and a detailed quote.",
  parcoursEtape2Title: "Remote preparation",
  parcoursEtape2Text:
    "You send your scanned documents; we prepare the articles of association, the mandate and the declarations, and we file them on your behalf.",
  parcoursEtape3Title: "Formalities in Cameroon",
  parcoursEtape3Text:
    "We file and follow up the application (incorporation, trade register, initial declarations). You track progress in your client area.",
  parcoursEtape4Title: "Handover",
  parcoursEtape4Text:
    "You receive your full kit: incorporation documents, domiciliation address, client area access. Your company can start invoicing.",

  preuveChiffre: "84",
  preuveChiffreLabel: "companies created for diaspora clients",
  preuveTemoignage:
    "« Articles signed from Paris on a Tuesday, company incorporated within 11 business days. I tracked every step from my client area like a parcel. »",
  preuveTemoignageAuthor: "Emmanuel T. — Paris, IT consulting",

  caseLink: "Read the matching case study",

  ctaText:
    "Your Cameroonian company can exist before your next trip home. The first step takes 30 minutes.",
  ctaBtn: "Book my diagnostic call",
};

export const profilsEntrepreneurLocalEn: PageDict = {
  heroTitle: "You are in Cameroon. Give your activity a solid legal framework.",
  heroSubtitle:
    "Your business is running, or your project is ready: all it lacks is the structure that will make it credible — incorporation, a professional bank account, invoices in the company's name. We advise you on the right legal form, then we handle every formality while you keep working.",
  heroCta: "Start my company formation.",
  heroCtaSub: "",

  situationTitle: "Your situation",
  situationText:
    "You may be operating informally today, with customers asking for an invoice you cannot issue. Or your project is ready, but you have no idea where to start. In both cases, every week without a legal structure is a week of lost opportunities and risks accepted for no reason.",
  situationPuce1: "You are losing contracts for lack of a registered company and commercial documents.",
  situationPuce2: "You hesitate between several legal forms without knowing which one protects you.",
  situationPuce3: "You worry about the cost and duration of the procedures.",

  obstacle1: "Not knowing which legal form to choose",
  reponse1:
    "A scoping interview followed by a written, reasoned recommendation: SARL, SA, GIE or sole proprietorship, depending on your activity and goals.",
  obstacle2: "Multiple, opaque procedures",
  reponse2:
    "A single file prepared by our teams, filings and follow-ups handled by FEDPAWA; you only travel for what is strictly necessary.",
  obstacle3: "Opaque final cost",
  reponse3: "A detailed, line-by-line quote before any commitment: SARL from 100,000 FCFA, all legal forms included.",
  obstacle4: "Not knowing what to do after incorporation",
  reponse4:
    "The directors' kit includes the first-year tax calendar and access to the client area to track your obligations.",

  parcoursTitle: "Your journey",
  parcoursEtape1Title: "Diagnostic and choice of legal form",
  parcoursEtape1Text: "A scoping interview, then a written, reasoned recommendation: SARL, SA, GIE or sole proprietorship, depending on your activity and goals.",
  parcoursEtape2Title: "Building the file",
  parcoursEtape2Text: "Remotely or at the agency, your supporting documents and articles of association are prepared and checked by our teams.",
  parcoursEtape3Title: "Filing and incorporation",
  parcoursEtape3Text: "Filing with the registry and follow-up of the incorporation through to the trade register.",
  parcoursEtape4Title: "Handover of the directors' kit",
  parcoursEtape4Text: "Official documents, first-year tax calendar and access to the client area to track your obligations.",

  preuveChiffre: "126",
  preuveChiffreLabel: "entrepreneurs supported to incorporation",
  preuveTemoignage:
    "« Three weeks between the free diagnostic and my trade register. My customers finally have their invoices, and I won two public contracts. »",
  preuveTemoignageAuthor: "Michèle N. — Douala, restaurant-bar in Bonabéri",

  caseLink: "Read the matching case study",

  ctaText:
    "Your activity deserves to exist in the trade register. The diagnostic is free and with no commitment.",
  ctaBtn: "Start my company formation.",
};

export const profilsInvestisseurEtrangerEn: PageDict = {
  heroTitle: "You invest from abroad. Formalise your presence in Cameroon.",
  heroSubtitle:
    "A subsidiary, a representative office or simply a brand to protect: we structure your local presence — incorporation, domiciliation, taxation and OAPI filings — with a single French- and English-speaking contact. You keep control of the strategy, we cover the administrative side.",
  heroCta: "Talk to a market-entry advisor.",
  heroCtaSub: "",

  situationTitle: "Your situation",
  situationText:
    "You know your market and your entry strategy: what you are missing is a local partner who turns that plan into registered, declared and protected entities. We play that role: a single contact who speaks your language, covers the formalities and reports to you through your client area.",
  situationPuce1: "You must choose between a subsidiary, a representative office or a partnership, without detailed knowledge of OHADA law.",
  situationPuce2: "You are looking for a reliable local partner with verifiable references.",
  situationPuce3: "You want your brands and contracts secured from day one on the market.",

  obstacle1: "Sector regulation and investment thresholds",
  reponse1:
    "Prior analysis of your sector of activity and the applicable formalities before any commitment.",
  obstacle2: "The need for a trustworthy local partner",
  reponse2:
    "A service company established in Douala, verifiable references, a written and enforceable service contract.",
  obstacle3: "Intellectual property protection",
  reponse3:
    "OAPI trademark filings and licence agreements drafted by our teams to secure your rights across the whole OAPI area.",
  obstacle4: "Remote administration",
  reponse4:
    "Domiciliation at the Logpom head office, mail digitisation, client area and a written monthly status report.",

  parcoursTitle: "Your journey",
  parcoursEtape1Title: "Entry study",
  parcoursEtape1Text: "Target structure, sector of activity, timeline: we analyse your situation before any commitment.",
  parcoursEtape2Title: "Drafting of constitutive acts",
  parcoursEtape2Text: "Articles of association, declarations and constitutive acts prepared by our legal teams.",
  parcoursEtape3Title: "Incorporation and domiciliation",
  parcoursEtape3Text: "Registry filings, registered address and initial declarations handled for you.",
  parcoursEtape4Title: "Go-live and follow-up",
  parcoursEtape4Text: "Operations launched, mail digitised, written monthly report and reporting on demand.",

  preuveChiffre: "18",
  preuveChiffreLabel: "presences structured in Douala",
  preuveTemoignage:
    "« Subsidiary incorporated and brand filed with the OAPI, one single contact from start to finish. The monthly report saved me two round trips from Brussels. »",
  preuveTemoignageAuthor: "Sophie D. — Brussels, Europe–Africa import-export",

  caseLink: "Read the matching case study",

  ctaText:
    "Cameroon is won over with a clean structure. The first meeting can be booked in two minutes.",
  ctaBtn: "Talk to a market-entry advisor.",
};

export const profilsPmeExistanteEn: PageDict = {
  heroTitle: "Your SME is running. Secure its base, speed up its growth.",
  heroSubtitle:
    "A growing SME has no time for compliance, but can no longer afford to neglect it: tax declarations, customer and supplier contracts, a durable business address. We take care of the administrative foundation while you drive the business.",
  heroCta: "Review my compliance.",
  heroCtaSub: "",

  situationTitle: "Your situation",
  situationText:
    "Your company hires, invoices, grows — and the daily paperwork piles up as fast as revenue. Overdue declarations, improvised contracts, an unstable business address: each of these becomes a risk exactly when you need it least. Our role is to secure that foundation, with a single contact and full visibility in the client area.",
  situationPuce1: "Your tax and filing workload is eating into your time as a manager.",
  situationPuce2: "Your customer and supplier contracts are outdated or improvised.",
  situationPuce3: "Your business address is residential or unstable.",
  situationPuce4: "Follow-up is scattered among several providers.",

  obstacle1: "Tax and filing workload that overflows",
  reponse1:
    "We take over routine filings and the tax calendar: monthly and annual declarations, catch-up, assistance during audits.",
  obstacle2: "Improvised or outdated contracts",
  reponse2:
    "Drafting and review of your commercial and employment contracts by our legal teams.",
  obstacle3: "Unstable or residential business address",
  reponse3:
    "Commercial domiciliation in Logpom with mail management and an address certificate accepted by banks and partners.",
  obstacle4: "Follow-up scattered across several providers",
  reponse4:
    "One single contact for tax, contracts and domiciliation, all visible in the client area.",

  parcoursTitle: "Your journey",
  parcoursEtape1Title: "Foundation audit",
  parcoursEtape1Text: "A review of your company's tax, contractual and business-address situation.",
  parcoursEtape2Title: "Compliance plan",
  parcoursEtape2Text: "A costed plan, organised by priority, validated with you before any execution.",
  parcoursEtape3Title: "Step-by-step execution",
  parcoursEtape3Text: "Declarations, contracts and domiciliation handled according to the agreed milestones.",
  parcoursEtape4Title: "Monthly follow-up",
  parcoursEtape4Text: "Everything is visible in the client area, with one single contact for tax, contracts and domiciliation.",

  preuveChiffre: "34",
  preuveChiffreLabel: "SMEs supported day to day",
  preuveTemoignage:
    "« Eighteen months without a single late declaration. My single contact knows my file better than I do, and my in-house accountant can finally breathe. »",
  preuveTemoignageAuthor: "Jean-Paul K. — Douala, construction, 14 employees",

  caseLink: "Read the matching case study",

  ctaText:
    "Your growth deserves a solid administrative foundation. The initial audit is free.",
  ctaBtn: "Review my compliance.",
};

export const nosServicesEn: PageDict = {
  heroTitle: "Everything FEDPAWA does for your company - and how.",
  heroSubtitle:
    "Domicile, create, declare, protect, contractualize: five professions, one team, in Douala Logpom. Choose a service to see what it includes and how your file proceeds, step by step.",
  heroCta: "Find the service I need",

  serviceDomiciliationTitle: "Domiciliation",
  serviceDomiciliationText:
    "A credible and permanent business address in the heart of Logpom, Douala: registered office, receipt and digitization of mail, meeting room by appointment. Includes: domiciliation contract, address certificate, mail tracking in the client area.",
  serviceCreationTitle: "Company Formation",
  serviceCreationText:
    "From legal form to registration: diagnostic, preparation of articles of association, filings at the registry and manager's kit. Designed for local entrepreneurs, the diaspora and investors.",
  serviceFiscaliteTitle: "Tax Advisory",
  serviceFiscaliteText:
    "The tax calendar handled for you: periodic declarations filed on time, assistance in case of audit, catch-up of late situations.",
  serviceOapiTitle: "OAPI",
  serviceOapiText:
    "Protection of your trademarks, patents and industrial designs across the 17 OAPI member countries, from filing to renewal.",
  serviceContratsTitle: "Contracts",
  serviceContratsText:
    "Drafting and review of your commercial, employment and partnership contracts, with models adapted to OHADA law in force.",

  serviceDomiciliationPrix: "From 25,000 FCFA/month",
  serviceDomiciliationDelai: "48 hours",
  serviceCreationPrix: "From 100,000 FCFA",
  serviceCreationDelai: "7 to 15 business days",
  serviceFiscalitePrix: "From 35,000 FCFA/month",
  serviceFiscaliteDelai: "Monthly commitment",
  serviceOapiPrix: "From 200,000 FCFA",
  serviceOapiDelai: "3 to 6 months (OAPI lead time)",
  serviceContratsPrix: "From 50,000 FCFA",
  serviceContratsDelai: "3 to 10 business days",

  tabService1: "Domiciliation",
  tabPourQui1: "Any company without a stable address",
  tabDelai1: "48 hours to 1 week",
  tabLivrable1: "Contract and domiciliation certificate",
  tabService2: "Company Formation",
  tabPourQui2: "Project leaders, diaspora, investors",
  tabDelai2: "Variable depending on file",
  tabLivrable2: "Registration documents",
  tabService3: "Tax Advisory",
  tabPourQui3: "Companies in activity",
  tabDelai3: "Monthly commitment",
  tabLivrable3: "Declarations filed on time",
  tabService4: "OAPI",
  tabPourQui4: "Trademark creators, innovators",
  tabDelai4: "Variable depending on filing",
  tabLivrable4: "Filing certificate",
  tabService5: "Contracts",
  tabPourQui5: "All companies",
  tabDelai5: "3 to 10 days",
  tabLivrable5: "Contract ready to sign",

  parcoursTitle: "How it works",
  parcoursSousTitre:
    "Four-step journey adapted to the selected service category.",

  domEtape1: "Online subscription",
  domEtape1Text:
    "Choice of offer and start from the secure subscription tunnel; you create your client area access.",
  domEtape2: "Signature and documents",
  domEtape2Text:
    "Domiciliation contract signed electronically, supporting documents transmitted.",
  domEtape3: "Installation",
  domEtape3Text: "Provision of the address, activation of mail receipt.",
  domEtape4: "Commissioning",
  domEtape4Text:
    "Digitized mail visible in the client area, address certificate available for download.",

  creEtape1: "Diagnostic",
  creEtape1Text: "Framing call and written recommendation of the legal form.",
  creEtape2: "File constitution",
  creEtape2Text:
    "Articles of association, declarations and documents prepared and validated by our teams before filing.",
  creEtape3: "Filing and registration",
  creEtape3Text:
    "Filing at the registry, trade registry follow-up, required publications.",
  creEtape4: "Kit handover",
  creEtape4Text:
    "Official documents, address certificate if domiciled, client area access and first year tax calendar.",

  ctaText1: "Create my file",
  ctaText2: "Talk to an advisor",
  ctaLienFaq: "See FAQ",
};

export const temoignagesEn: PageDict = {
  heroTitle: "Client reviews and case studies | FEDPAWA",
  heroSubtitle:
    "They created or developed their company in Cameroon with FEDPAWA: verifiable testimonials and concrete results.",
  heroCta: "Schedule a diagnostic",

  chiffre1: "250",
  chiffre1Label: "companies supported",
  chiffre2: "12",
  chiffre2Label: "countries of origin of clients",
  chiffre3: "9",
  chiffre3Label: "average creation time (days)",
  chiffre4: "96",
  chiffre4Label: "satisfaction rate",

  temoignagesTitle: "Testimonials",
  temoignagesFiltreDiaspora: "Diaspora",
  temoignagesFiltreLocal: "Local",
  temoignagesFiltreInvestisseur: "Investor",
  temoignagesFiltrePme: "SME",

  etudesTitle: "Case studies",

  ctaText: "Your company could be the next case study. The 30-minute diagnostic is free.",
  ctaBtn: "Book a diagnostic",

  maillageTitle: "Learn more",

  editorialRulesTitle: "Our editorial rules",
  editorialRulesItem1: "Written consent required for every testimonial and every case study.",
  editorialRulesItem2: "Limited identification: first name, initial of surname, city of residence. No identity document is shown.",
  editorialRulesItem3: "Client photo only with separate explicit authorisation.",
  editorialRulesItem4: "No sensitive data: no personal amounts, no confidential sector.",
  editorialRulesItem5: "Annual review: testimonials older than two years are refreshed or removed.",

  liensTitle: "Your profile, your dedicated page",
  lienDiaspora: "Diaspora profile",
  lienLocal: "Local entrepreneur profile",
  lienInvestisseur: "Foreign investor profile",
  lienPme: "Existing SME profile",
};

export const faqEn: PageDict = {
  heroTitle: "Frequently asked questions | FEDPAWA Corporate Solutions",
  heroSubtitle:
    "Clear answers to the most frequent questions about domiciliation, company formation, taxation and OAPI in Cameroon.",
  heroCta: "Contact us",

  recherchePlaceholder: "Search for a question...",
  aucunResultat: "No results",
  aucunResultatHelp: "Ask your question with the form below: an advisor will answer you directly.",
  relanceTitre: "A question without an answer?",
  relanceText:
    "First name, email, question - we will contact you quickly.",
  relanceBtn: "Send my question",

  themesTitle: "The 6 FAQ themes",
  formTitle: "A question that is not covered here?",
  formText: "Three fields, one question, one answer from a FEDPAWA advisor.",
  linksTitle: "To go further",

  themeDomiciliation: "Domiciliation",
  themeCreation: "Company Formation",
  themeFiscalite: "Taxation",
  themeOapi: "OAPI",
  themeDiaspora: "Diaspora",
  themeEspaceClient: "Client area",

  q1: "What is company domiciliation?",
  a1:
    "It allows you to set up your company's registered office at an established business address - here, in the heart of Logpom in Douala - without renting a dedicated office. You have a credible address for your documents, your clients and the administration, with mail receipt and digitization.",
  q2: "How much does domiciliation cost at FEDPAWA?",
  a2:
    "Our grid includes several formulas adapted to your needs. The detailed quote is provided before any commitment, without hidden fees.",
  q3: "Can I create my company while domiciled with you?",
  a3:
    "Yes. The domiciliation certificate is precisely one of the documents required for registration. We combine domiciliation and formation in a single journey, with a single quote.",
  q4: "What happens to my professional mail?",
  a4:
    "It is received at the head office address, digitized and made available in your client area. Originals are kept and handed over on request or during your visit to the agency.",
  q5: "Which legal form to choose: SARL, SA or other?",
  a5:
    "The choice depends on the number of partners, the capital, the targeted taxation and the desired level of liability. During the diagnostic, we recommend a form with a written justification.",
  q6: "How long does it take to create my company?",
  a6:
    "The time depends on the registry and the completeness of your documents; the client area shows progress in real time.",
  q7: "Can I create my company without coming to Cameroon?",
  a7:
    "Yes: mandates and legal acts are prepared and validated by our teams, the file is handled remotely, and you follow up in the client area. Most of our diaspora clients did not travel during the procedure.",
  q8: "What documents do I need to provide?",
  a8:
    "A valid ID, an ID document adapted to your situation, and information on activity and partners. The exact list is given to you after the diagnostic.",
  q9: "Can FEDPAWA handle my accounting and declarations?",
  a9:
    "The tax offer covers bookkeeping, periodic declarations and assistance in case of audit, with a calendar given to you from the start.",
  q10: "What happens if my declarations are late?",
  a10:
    "We first establish the exact state of your situation, then a catch-up plan with a quote. The goal is to regain control of the calendar as soon as possible.",
  q11: "What are my tax obligations after creation?",
  a11:
    "They depend on your regime and your activity. We set your tax calendar from the delivery of the manager's kit, and each deadline is reminded in the client area.",
  q12: "Why go through OAPI rather than a national filing?",
  a12:
    "OAPI groups 17 member countries including Cameroon: a single filing protects your right across the entire area, which is much more effective than country-by-country filings.",
  q13: "How long does trademark protection last?",
  a13:
    "Trademark protection under OAPI lasts 10 years, renewable. We follow the deadlines for you and alert you before each renewal.",
  q14: "Do I absolutely need a local partner in Cameroon?",
  a14:
    "Depending on the legal form and sector of activity, a local partner may be required. The point is settled during the diagnostic, with the written recommendation of the structure adapted to your case.",
  q15: "How to verify that my company really exists?",
  a15:
    "You receive your official registration documents, verifiable with the competent registries. We accompany you in this verification - it is your guarantee, not ours.",
  q16: "How to be sure I won't be scammed?",
  a16:
    "Payment in completed steps, official documents delivered, client area that tracks every action, identified contact. Trust is verified, not promised.",
  q17: "How to track my file online?",
  a17:
    "Every completed step is recorded in your client area: file status, documents to send, mail received, certificates available for download.",
  q18: "Are my documents secure?",
  a18:
    "Personal access protected by authentication, encrypted transmission, secure hosting. Your documents are protected according to current security standards.",
};
