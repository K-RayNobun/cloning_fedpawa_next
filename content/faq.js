// Page /faq — 18 questions-réponses rédigées (chapitre 6 du cahier des
// specifications), regroupées en 6 thèmes. FR + EN.

const faqThemes = [
  {
    slug: "domiciliation",
    fr: { title: "Domiciliation", items: [
      { slug: "q1", q: "Qu'est-ce que la domiciliation d'entreprise ?", a: "Elle permet d'installer le siège social de votre entreprise à une adresse commerciale établie - ici, au cœur de Logpom à Douala - sans louer un bureau dédié. Vous disposez d'une adresse crédible pour vos documents, vos clients et l'administration, avec réception et numérisation du courrier." },
      { slug: "q2", q: "Combien coûte une domiciliation chez FEDPAWA ?", a: "Trois formules nationales au choix : Essential à 25 000 FCFA par mois (adresse de siège à Logpom, courrier reçu, scanné et notifié par e-mail et WhatsApp, archivage numérique, 6 h de bureau privé par mois), Business à 45 000 FCFA par mois (réexpédition physique mensuelle du courrier et 10 h de bureau privé) et Premium à 75 000 FCFA par mois (réexpédition instantanée, réceptionniste bilingue dédiée, numéro de téléphone local et 15 h de bureau privé). Une gamme internationale & diaspora existe également (Essential Digital 50 000, Business Virtual 110 000, Premium Executive 175 000 FCFA par mois). Les tarifs indiqués sont les frais de service FEDPAWA ; le devis détaillé est remis avant tout engagement." },
      { slug: "q3", q: "Puis-je créer mon entreprise en étant domicilié chez vous ?", a: "Oui. L'attestation de domiciliation est précisément l'un des documents exigés à l'immatriculation. Nous enchaînons domiciliation et création dans un seul parcours, avec un seul devis." },
      { slug: "q4", q: "Que devient mon courrier professionnel ?", a: "Il est reçu à l'adresse du siège, scanné systématiquement puis notifié par e-mail et WhatsApp. Selon votre pack, il est archivé numériquement (1 mois), réexpédié physiquement chaque mois ou instantanément. Les originaux sont conservés puis remis sur demande ou lors de votre venue en agence." },
    ]},
    en: { title: "Domiciliation", items: [
      { slug: "q1", q: "What is company domiciliation?", a: "It allows you to set up your company's registered office at an established commercial address - here, in the heart of Logpom in Douala - without renting a dedicated office. You get a credible address for your documents, your customers and the administration, with mail receipt and digitisation." },
      { slug: "q2", q: "How much does domiciliation with FEDPAWA cost?", a: "Three national plans to choose from: Essential at 25,000 FCFA per month (registered office in Logpom, mail received, scanned and notified by email and WhatsApp, digital archiving, 6 h of private office per month), Business at 45,000 FCFA per month (monthly physical mail forwarding and 10 h of private office) and Premium at 75,000 FCFA per month (instant forwarding, dedicated bilingual receptionist, local phone number and 15 h of private office). An international & diaspora range also exists (Essential Digital 50,000, Business Virtual 110,000, Premium Executive 175,000 FCFA per month). The stated rates are FEDPAWA service fees; the detailed quote is provided before any commitment." },
      { slug: "q3", q: "Can I create my company while domiciled with you?", a: "Yes. The domiciliation certificate is precisely one of the documents required for incorporation. We run domiciliation and formation in a single journey, with a single quote." },
      { slug: "q4", q: "What happens to my business mail?", a: "It is received at the registered address, systematically scanned, then notified by email and WhatsApp. Depending on your pack, it is digitally archived (1 month), forwarded physically every month or instantly. Originals are kept and handed over on request or when you visit the agency." },
    ]},
  },
  {
    slug: "creation",
    fr: { title: "Création d'entreprise", items: [
      { slug: "q5", q: "Quelle forme juridique choisir : SARL, SA ou autre ?", a: "Le choix dépend du nombre d'associés, du capital, de la fiscalité visée et du niveau de responsabilité souhaité. Lors du diagnostic, nous recommandons une forme argumentée par écrit, en tenant compte de l'acte uniforme OHADA relatif au droit des sociétés commerciales." },
      { slug: "q6", q: "Combien de temps faut-il pour créer mon entreprise ?", a: "Le délai cible est de 7 à 15 jours ouvrés selon le service, après réception de votre dossier complet. Le délai dépend du greffe et de la complétude de vos pièces ; l'espace client affiche l'avancement en temps réel." },
      { slug: "q7", q: "Peut-on créer son entreprise sans venir au Cameroun ?", a: "Oui : mandats et actes préparés puis validés par nos équipes, dossier instruit à distance, suivi dans l'espace client. La plupart de nos clients de la diaspora n'ont pas voyagé pendant la procédure." },
      { slug: "q8", q: "Quels documents dois-je fournir ?", a: "Une pièce d'identité en cours de validité, un justificatif adapté à votre situation, et les informations sur l'activité et les associés. La liste type exacte (8 pièces pour une SARL) vous est remise après le diagnostic et suit chaque étape dans votre espace client." },
    ]},
    en: { title: "Company formation", items: [
      { slug: "q5", q: "Which legal form to choose: SARL, SA or other?", a: "The choice depends on the number of partners, the capital, the tax regime you aim for and the level of liability you want. During the diagnostic, we provide a written, reasoned recommendation, in line with the OHADA uniform act on commercial companies law." },
      { slug: "q6", q: "How long does it take to create my company?", a: "On average 7 to 15 business days after receipt of your complete file (9-day average observed in 2024). The timeframe depends on the registry and the completeness of your documents; the client area shows progress in real time." },
      { slug: "q7", q: "Can I create my company without coming to Cameroon?", a: "Yes: mandates and legal acts are prepared and validated by our teams, the file is processed remotely, and you follow up in the client area. Most of our diaspora clients did not travel during the procedure." },
      { slug: "q8", q: "Which documents do I need to provide?", a: "A valid ID, a document suited to your situation, and information about the activity and the partners. The exact standard list (8 documents for a SARL) is given to you after the diagnostic and follows each step in your client area." },
    ]},
  },
  {
    slug: "fiscalite",
    fr: { title: "Fiscalité", items: [
      { slug: "q9", q: "FEDPAWA peut-elle tenir ma comptabilité et mes déclarations ?", a: "Oui : tenue comptable, déclarations mensuelles et annuelles, rattrapage des situations en retard et assistance en cas de contrôle. Un calendrier fiscal complet vous est remis dès le démarrage du contrat." },
      { slug: "q10", q: "Que se passe-t-il si mes déclarations sont en retard ?", a: "Nous établissons d'abord l'état exact de votre situation, puis un plan de régularisation chiffré, poste par poste, avec l'administration. L'objectif est de reprendre le contrôle du calendrier le plus vite possible." },
      { slug: "q11", q: "Quelles sont mes obligations fiscales après la création ?", a: "Elles dépendent de votre régime et de votre activité. Nous posons votre calendrier fiscal dès la remise du kit du dirigeant, et chaque échéance est rappelée dans l'espace client." },
    ]},
    en: { title: "Taxation", items: [
      { slug: "q9", q: "Can FEDPAWA keep my accounting and my declarations?", a: "Yes: bookkeeping, monthly and annual declarations, catch-up of overdue situations and assistance during audits. A full tax calendar is handed over as soon as the contract starts." },
      { slug: "q10", q: "What happens if my declarations are late?", a: "We first establish the exact state of your situation, then a costed regularisation plan, line by line, with the administration. The goal is to regain control of the calendar as quickly as possible." },
      { slug: "q11", q: "What are my tax obligations after incorporation?", a: "They depend on your regime and your activity. We set your tax calendar as soon as the directors' kit is handed over, and each deadline is reminded in the client area." },
    ]},
  },
  {
    slug: "oapi",
    fr: { title: "OAPI", items: [
      { slug: "q12", q: "Pourquoi passer par l'OAPI plutôt qu'un dépôt national ?", a: "L'OAPI regroupe 17 États membres dont le Cameroun : un seul dépôt protège votre droit sur l'ensemble de cet espace, ce qui est bien plus efficace que des dépôts pays par pays." },
      { slug: "q13", q: "Combien de temps dure la protection d'une marque ?", a: "Un dépôt auprès de l'OAPI protège votre marque 10 ans à compter de la date de dépôt, renouvelable indéfiniment par périodes de 10 ans. Nous suivons les échéances pour vous et vous alertons avant chaque renouvellement." },
    ]},
    en: { title: "OAPI", items: [
      { slug: "q12", q: "Why go through the OAPI rather than a national filing?", a: "The OAPI groups 17 member states including Cameroon: a single filing protects your right across the entire area, which is far more efficient than country-by-country filings." },
      { slug: "q13", q: "How long does trademark protection last?", a: "An OAPI filing protects your trademark for 10 years from the filing date, renewable indefinitely for further 10-year periods. We track the deadlines for you and alert you before each renewal." },
    ]},
  },
  {
    slug: "diaspora",
    fr: { title: "Diaspora", items: [
      { slug: "q14", q: "Dois-je obligatoirement avoir un associé local au Cameroun ?", a: "Non, pas obligatoirement : un associé étranger peut détenir la totalité d'une SARL au Cameroun dans la plupart des secteurs. Certaines activités restent réservées ou encadrées ; le point est tranché dès le diagnostic, avec la recommandation écrite de la structure adaptée à votre cas." },
      { slug: "q15", q: "Comment vérifier que mon entreprise existe réellement ?", a: "Vous recevez vos documents d'immatriculation officiels, vérifiables auprès des registres compétents. Nous vous accompagnons dans cette vérification - c'est votre garantie, pas la nôtre." },
      { slug: "q16", q: "Comment être sûr de ne pas me faire arnaquer ?", a: "Paiement par étapes : 40 % au démarrage, 30 % au dépôt, 30 % à la remise des documents. Chaque action est tracée dans l'espace client, les documents officiels vous sont remis et l'interlocuteur est identifié. La confiance se vérifie, elle ne se promet pas." },
    ]},
    en: { title: "Diaspora", items: [
      { slug: "q14", q: "Do I necessarily need a local partner in Cameroon?", a: "No, not necessarily: a foreign partner can own 100% of a SARL in Cameroon in most sectors. Some activities remain reserved or regulated; the point is settled at the diagnostic stage, with a written recommendation of the structure suited to your case." },
      { slug: "q15", q: "How can I verify that my company really exists?", a: "You receive your official incorporation documents, verifiable with the competent registries. We help you with this verification - it is your guarantee, not ours." },
      { slug: "q16", q: "How can I be sure I will not be scammed?", a: "Payment as milestones are reached: 40% on commencement, 30% on filing, 30% on handover. Every action is traced in the client area, official documents are handed over and the contact is identified. Trust is verified, not promised." },
    ]},
  },
  {
    slug: "espace-client",
    fr: { title: "Espace client", items: [
      { slug: "q17", q: "Comment suivre mon dossier en ligne ?", a: "Chaque étape franchie est enregistrée dans votre espace client : statut du dossier, documents à transmettre, courrier reçu, attestations disponibles au téléchargement." },
      { slug: "q18", q: "Mes documents sont-ils en sécurité ?", a: "Accès personnel protégé par authentification, transmission chiffrée (TLS), hébergement sécurisé avec sauvegardes quotidiennes et journalisation des accès." },
    ]},
    en: { title: "Client area", items: [
      { slug: "q17", q: "How do I follow my file online?", a: "Each completed step is recorded in your client area: file status, documents to submit, mail received, certificates available for download." },
      { slug: "q18", q: "Are my documents secure?", a: "Personal access protected by authentication, encrypted transmission (TLS), secure hosting with daily backups and access logging." },
    ]},
  },
];

export function getFaq(locale) {
  return faqThemes.map((t) => ({ slug: t.slug, ...t[locale === "en" ? "en" : "fr"] }));
}

export function getFaqFlat(locale) {
  return getFaq(locale).flatMap((t) => t.items.map((item) => ({ ...item, theme: t.slug })));
}

const faqPage = {
  fr: {
    hero: {
      badge: "Questions fréquentes",
      h1: "Vos questions, nos réponses les plus claires.",
      subtitle: "Domiciliation, création, fiscalité, OAPI et espace client",
      text: "Réponses claires aux questions les plus fréquentes sur la domiciliation, la création d'entreprise, la fiscalité et l'OAPI au Cameroun. Votre question n'y figure pas ? Le formulaire en bas de page la transmet directement à un conseiller.",
    },
    searchPlaceholder: "Rechercher une question… (ex. « délai », « marque », « courrier »)",
    searchLabel: "Rechercher dans la FAQ",
    noResult: "Aucun résultat pour cette recherche.",
    noResultHelp: "Posez votre question avec le formulaire ci-dessous : un conseiller vous répond directement.",
    themesTitle: "Les 6 thèmes de la FAQ",
    formTitle: "Une question qui n'apparaît pas ici ?",
    formText: "Trois champs, une question, une réponse d'un conseiller FEDPAWA.",
    linksTitle: "Pour aller plus loin",
    seo: {
      title: "Questions fréquentes | FEDPAWA Corporate Solutions",
      description:
        "Réponses claires aux questions les plus fréquentes sur la domiciliation, la création d'entreprise, la fiscalité et l'OAPI au Cameroun.",
    },
  },
  en: {
    hero: {
      badge: "Frequently asked questions",
      h1: "Your questions, our clearest answers.",
      subtitle: "Domiciliation, formation, taxation, OAPI and client area",
      text: "Clear answers to the most frequent questions about domiciliation, company formation, taxation and the OAPI in Cameroon. Your question is not covered? The form at the bottom of the page sends it straight to an advisor.",
    },
    searchPlaceholder: "Search a question… (e.g. « timeframe », « trademark », « mail »)",
    searchLabel: "Search the FAQ",
    noResult: "No result for this search.",
    noResultHelp: "Ask your question with the form below: an advisor will answer you directly.",
    themesTitle: "The 6 FAQ themes",
    formTitle: "A question that is not covered here?",
    formText: "Three fields, one question, one answer from a FEDPAWA advisor.",
    linksTitle: "To go further",
    seo: {
      title: "Frequently asked questions | FEDPAWA Corporate Solutions",
      description:
        "Clear answers to the most frequent questions about domiciliation, company formation, taxation and the OAPI in Cameroon.",
    },
  },
};

export function getFaqPage(locale) {
  return faqPage[locale === "en" ? "en" : "fr"];
}
