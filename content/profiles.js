// Contenus du gabarit /profils/[profil] — 4 profils, FR + EN.
// Textes FR issus du cahier des specifications (chapitre 3), prêts à intégrer.
// VALEURS DE TEST : chiffres et témoignages réalistes, modifiables ici.

export const profiles = [
  {
    slug: "diaspora",
    icon: "globe",
    badge: "diaspora",
    caseAnchor: "etude-diaspora",
    faqSlugs: ["q7", "q15", "q16"],
    fr: {
      label: "Travailleur de la diaspora",
      tagline: "Créer au Cameroun depuis l'étranger",
      hero: {
        badge: "Profil diaspora",
        h1: "Vous êtes de la diaspora. Votre entreprise sera au Cameroun.",
        subtitle: "Créer, immatriculer et piloter votre entreprise à distance",
        text: "Que vous soyez en Europe, en Amérique, en Afrique ou en Asie… où que vous soyez dans le monde, vous voulez bâtir votre entreprise au Cameroun sans y résider, sans intermédiaires douteux et sans y passer tous vos retours au pays. Nous avons conçu un parcours à distance pour exactement cela : vous transmettez vos documents en ligne, nous instruisons tout au Cameroun, vous suivez chaque étape depuis votre espace client.",
        cta: "Planifier mon appel de diagnostic",
        ctaNote: "30 minutes, gratuit, en visioconférence.",
      },
      situation: {
        text: "Vous envoyez déjà de l'argent au pays. Vous financez des proches, peut-être même un petit commerce déjà en activité. Mais tout cela reste informel : rien à votre nom, rien à présenter à une banque, rien qui grandit dans votre dossier. Ce que vous cherchez n'est pas « un papier » : c'est une entreprise réelle, immatriculée, domiciliée, qui vous attend au Cameroun et que vous piloterez à distance.",
        bullets: [
          "Vous ne pouvez pas vous déplacer plusieurs semaines pour des formalités administratives.",
          "Vous avez entendu des histoires de dossiers qui disparaissent avec les fonds.",
          "Vous voulez des documents officiels vérifiables, pas des promesses.",
        ],
      },
      obstacles: [
        ["Impossibilité de se déplacer et de déposer sur place", "Mandats et procuration préparés par nos équipes ; aucun déplacement n'est requis pour la constitution du dossier."],
        ["Peur des intermédiaires malhonnêtes", "Entreprise immatriculée au Registre du commerce, documents officiels remis et vérifiables, paiement par étapes : 40 % au démarrage, 30 % au dépôt, 30 % à la remise des documents."],
        ["Formalités méconnues depuis l'étranger", "Dossier instruit par des spécialistes du droit des sociétés camerounais ; vous n'avez à comprendre que votre projet, pas la procédure."],
        ["Gestion de l'entreprise après la création", "Domiciliation au siège de Logpom, réception et numérisation du courrier, espace client en ligne et interlocuteur dédié joignable par WhatsApp ou e-mail."],
      ],
      steps: [
        ["Diagnostic en visioconférence", "30 minutes pour cadrer le projet : forme juridique, activité, capital, calendrier. Vous repartez avec un plan écrit et un devis détaillé."],
        ["Préparation à distance", "Vous transmettez vos documents numérisés ; nous préparons les statuts, le mandat et les déclarations, puis nous les déposons pour vous."],
        ["Formalités au Cameroun", "Nous déposons et suivons le dossier (immatriculation, registre du commerce, déclarations initiales). Vous suivez l'avancement dans votre espace client."],
        ["Remise des clés", "Vous recevez votre kit complet : documents d'immatriculation, adresse de domiciliation, accès à l'espace client. Votre entreprise peut facturer."],
      ],
      proof: {
        statLabel: "entreprises créées pour des clients de la diaspora",
        statValue: 84,
        testimonial:
          "Statuts préparés depuis Paris un mardi, société immatriculée en 11 jours ouvrés. J'ai suivi chaque étape depuis mon espace client comme on suit un colis.",
        testimonialAuthor: "Emmanuel T. — Paris, conseil en informatique",
      },
      ctaFinal: {
        text: "Votre entreprise camerounaise peut exister avant votre prochain retour au pays. Le premier pas tient en 30 minutes.",
        button: "Planifier mon appel de diagnostic",
      },
      seo: {
        title: "Créer une entreprise au Cameroun depuis l'étranger | FEDPAWA",
        description:
          "Vous vivez à l'étranger et voulez créer votre entreprise au Cameroun : domiciliation, immatriculation et gestion à distance, 100 % en ligne.",
      },
    },
    en: {
      label: "Diaspora worker",
      tagline: "Build a business in Cameroon from abroad",
      hero: {
        badge: "Diaspora profile",
        h1: "You are part of the diaspora. Your company will be in Cameroon.",
        subtitle: "Incorporate, register and run your company from a distance",
        text: "Whether you are in Europe, America, Africa or Asia… wherever you are in the world, you want to build your business in Cameroon without living there, without shady middlemen and without spending every trip back home on paperwork. We designed a fully remote track for exactly this: you send your documents online, we handle everything in Cameroon, and you follow each step from your client area.",
        cta: "Book my diagnostic call",
        ctaNote: "30 minutes, free, by video conference.",
      },
      situation: {
        text: "You already send money back home. You support relatives, maybe even a small business that is already trading. But it all remains informal: nothing in your name, nothing to show a bank, nothing that grows in your record. What you are looking for is not just a piece of paper: it is a real company, registered, domiciled, waiting for you in Cameroon and that you will run from a distance.",
        bullets: [
          "You cannot travel for weeks to handle administrative formalities.",
          "You have heard stories of files disappearing along with the funds.",
          "You want official, verifiable documents, not promises.",
        ],
      },
      obstacles: [
        ["Unable to sign and file on site", "Mandates signed electronically and a power of attorney prepared by our teams; no travel is required to put the file together."],
        ["Fear of dishonest middlemen", "Company registered in the Trade Register, official documents handed over and verifiable, payment as milestones are reached: 40% on commencement, 30% on filing, 30% on handover."],
        ["Procedures poorly understood from abroad", "Your file is handled by specialists in Cameroonian company law; you only need to understand your project, not the procedure."],
        ["Running the company after incorporation", "Domiciliation at the Logpom head office, mail receipt and digitisation, online client area and a dedicated contact reachable on WhatsApp or email."],
      ],
      steps: [
        ["Diagnostic by video call", "30 minutes to frame the project: legal form, activity, capital, timeline. You leave with a written plan and a detailed quote."],
        ["Remote preparation", "You send your scanned documents; we prepare the articles of association, the mandate and the declarations, and we file them on your behalf."],
        ["Formalities in Cameroon", "We file and follow up the application (incorporation, trade register, initial declarations). You track progress in your client area."],
        ["Handover", "You receive your full kit: incorporation documents, domiciliation address, client area access. Your company can start invoicing."],
      ],
      proof: {
        statLabel: "companies created for diaspora clients",
        statValue: 84,
        testimonial:
          "Articles signed from Paris on a Tuesday, company incorporated within 11 business days. I tracked every step from my client area like a parcel.",
        testimonialAuthor: "Emmanuel T. — Paris, IT consulting",
      },
      ctaFinal: {
        text: "Your Cameroonian company can exist before your next trip home. The first step takes 30 minutes.",
        button: "Book my diagnostic call",
      },
      seo: {
        title: "Start a company in Cameroon from abroad | FEDPAWA",
        description:
          "You live abroad and want to create your company in Cameroon: domiciliation, incorporation and remote management, 100% online.",
      },
    },
  },
  {
    slug: "entrepreneur-local",
    icon: "rocket",
    badge: "local",
    caseAnchor: "etude-local",
    faqSlugs: ["q5", "q6", "q8"],
    fr: {
      label: "Entrepreneur local",
      tagline: "Formaliser son activité au Cameroun",
      hero: {
        badge: "Profil entrepreneur local",
        h1: "Vous êtes au Cameroun. Donnez à votre activité un cadre légal solide.",
        subtitle: "De l'activité informelle à l'entreprise immatriculée",
        text: "Votre activité tourne, ou votre projet est prêt : il ne lui manque que la structure qui le rendra crédible — immatriculation, compte bancaire professionnel, factures au nom de l'entreprise. Nous vous conseillons la forme juridique adaptée, puis nous gérons toutes les formalités pendant que vous continuez à travailler.",
        cta: "Démarrer ma création d'entreprise",
        ctaNote: "Diagnostic gratuit, sans engagement.",
      },
      situation: {
        text: "Vous exercez peut-être aujourd'hui de façon informelle, avec des clients qui vous demandent une facture que vous ne pouvez pas émettre. Ou bien vous avez un projet prêt, mais aucune idée de la marche à suivre. Dans les deux cas, chaque semaine sans structure légale est une semaine d'opportunités perdues et de risques acceptés sans nécessité.",
        bullets: [
          "Vous perdez des marchés faute d'entreprise immatriculée et de documents commerciaux.",
          "Vous hésitez entre plusieurs formes juridiques sans savoir laquelle vous protège.",
          "Vous redoutez le coût et la durée des démarches.",
        ],
      },
      obstacles: [
        ["Ne pas savoir quelle forme juridique choisir", "Entretien de cadrage puis recommandation écrite argumentée : SARL, SA, GIE ou entreprise individuelle, selon votre activité et vos objectifs."],
        ["Démarches multiples et obscures", "Dossier unique préparé par nos équipes, dépôts et suivis réalisés par FEDPAWA ; vous ne vous déplacez que pour ce qui est strictement nécessaire."],
        ["Coût final opaque", "Devis détaillé poste par poste avant tout engagement : création à frais FEDPAWA de 100 000 FCFA, hors frais administratifs facturés au coût réel."],
        ["Ne pas savoir quoi faire après la création", "Le kit du dirigeant inclut le calendrier fiscal de première année et l'accès à l'espace client pour suivre vos obligations."],
      ],
      steps: [
        ["Diagnostic et choix de la forme juridique", "Un entretien de cadrage, puis une recommandation écrite argumentée : SARL, SA, GIE ou entreprise individuelle, selon votre activité et vos objectifs."],
        ["Constitution du dossier", "À distance ou en agence, vos pièces justificatives et vos statuts sont préparés et vérifiés par nos équipes."],
        ["Dépôt et immatriculation", "Dépôt au greffe et suivi de l'immatriculation jusqu'au registre du commerce."],
        ["Remise du kit du dirigeant", "Documents officiels, calendrier fiscal de première année et accès à l'espace client pour suivre vos obligations."],
      ],
      proof: {
        statLabel: "entrepreneurs accompagnés vers l'immatriculation",
        statValue: 126,
        testimonial:
          "Trois semaines entre le diagnostic gratuit et mon registre du commerce. Mes clients ont enfin leurs factures, et j'ai décroché deux marchés publics.",
        testimonialAuthor: "Michèle N. — Douala, resto-bar à Bonabéri",
      },
      ctaFinal: {
        text: "Votre activité mérite d'exister au registre du commerce. Le diagnostic est gratuit et sans engagement.",
        button: "Démarrer ma création d'entreprise",
      },
      seo: {
        title: "Créer son entreprise au Cameroun | FEDPAWA",
        description:
          "Forme juridique, immatriculation, domiciliation : nous vous conseillons et gérons toutes les formalités de votre création au Cameroun.",
      },
    },
    en: {
      label: "Local entrepreneur",
      tagline: "Formalise your activity in Cameroon",
      hero: {
        badge: "Local entrepreneur profile",
        h1: "You are in Cameroon. Give your activity a solid legal framework.",
        subtitle: "From informal activity to a registered company",
        text: "Your business is running, or your project is ready: all it lacks is the structure that will make it credible — incorporation, a professional bank account, invoices in the company's name. We advise you on the right legal form, then we handle every formality while you keep working.",
        cta: "Start my company formation",
        ctaNote: "Free diagnostic, no commitment.",
      },
      situation: {
        text: "You may be operating informally today, with customers asking for an invoice you cannot issue. Or your project is ready, but you have no idea where to start. In both cases, every week without a legal structure is a week of lost opportunities and risks accepted for no reason.",
        bullets: [
          "You are losing contracts for lack of a registered company and commercial documents.",
          "You hesitate between several legal forms without knowing which one protects you.",
          "You worry about the cost and duration of the procedures.",
        ],
      },
      obstacles: [
        ["Not knowing which legal form to choose", "A scoping interview followed by a written, reasoned recommendation: SARL, SA, GIE or sole proprietorship, depending on your activity and goals."],
        ["Multiple, opaque procedures", "A single file prepared by our teams, filings and follow-ups handled by FEDPAWA; you only travel for what is strictly necessary."],
        ["Opaque final cost", "A detailed, line-by-line quote before any commitment: formation at a flat FEDPAWA fee of 100,000 FCFA, administrative costs charged at actual cost."],
        ["Not knowing what to do after incorporation", "The directors' kit includes the first-year tax calendar and access to the client area to track your obligations."],
      ],
      steps: [
        ["Diagnostic and choice of legal form", "A scoping interview, then a written, reasoned recommendation: SARL, SA, GIE or sole proprietorship, depending on your activity and goals."],
        ["Building the file", "Remotely or at the agency, your supporting documents and articles of association are prepared and checked by our teams."],
        ["Filing and incorporation", "Filing with the registry and follow-up of the incorporation through to the trade register."],
        ["Handover of the directors' kit", "Official documents, first-year tax calendar and access to the client area to track your obligations."],
      ],
      proof: {
        statLabel: "entrepreneurs supported to incorporation",
        statValue: 126,
        testimonial:
          "Three weeks between the free diagnostic and my trade register. My customers finally have their invoices, and I won two public contracts.",
        testimonialAuthor: "Michèle N. — Douala, restaurant-bar in Bonabéri",
      },
      ctaFinal: {
        text: "Your activity deserves to exist in the trade register. The diagnostic is free and with no commitment.",
        button: "Start my company formation",
      },
      seo: {
        title: "Start your company in Cameroon | FEDPAWA",
        description:
          "Legal form, incorporation, domiciliation: we advise you and handle all the formalities of your company formation in Cameroon.",
      },
    },
  },
  {
    slug: "investisseur-etranger",
    icon: "building",
    badge: "investor",
    caseAnchor: "etude-investisseur",
    faqSlugs: ["q14", "q12", "q13"],
    fr: {
      label: "Investisseur étranger",
      tagline: "Structurer son implantation au Cameroun",
      hero: {
        badge: "Profil investisseur étranger",
        h1: "Vous investissez depuis l'étranger. Formalisez votre présence au Cameroun.",
        subtitle: "Filiale, bureau de représentation, dépôts OAPI",
        text: "Filiale, bureau de représentation ou simple marque à protéger : nous structurons votre implantation locale — immatriculation, domiciliation, fiscalité et dépôts OAPI — avec un interlocuteur unique francophone et anglophone. Vous gardez la main sur la stratégie, nous couvrons l'administratif.",
        cta: "Parler à un conseiller en implantation",
        ctaNote: "Premier entretien sans engagement.",
      },
      situation: {
        text: "Vous connaissez votre marché et votre stratégie d'entrée : il vous manque un partenaire local qui transforme ce plan en entités immatriculées, déclarées et protégées. Nous jouons ce rôle : un interlocuteur unique qui parle votre langue, couvre les formalités et vous rend compte dans votre espace client.",
        bullets: [
          "Vous devez choisir entre filiale, bureau de représentation ou partenariat, sans connaissance fine du droit OHADA.",
          "Vous cherchez un partenaire local fiable, avec des références vérifiables.",
          "Vous voulez sécuriser vos marques et vos contrats dès l'entrée sur le marché.",
        ],
      },
      obstacles: [
        ["Réglementation sectorielle et seuils d'investissement", "Analyse préalable de votre secteur d'activité et des formalités applicables avant tout engagement."],
        ["Besoin d'un partenaire local de confiance", "Société de services établie à Douala, références vérifiables, contrat de service écrit et opposable."],
        ["Protection de la propriété intellectuelle", "Dépôts OAPI de marques et contrats de licence rédigés par nos équipes pour sécuriser vos droits sur l'ensemble de l'espace OAPI."],
        ["Administration à distance", "Domiciliation au siège de Logpom, numérisation du courrier, espace client et point de situation mensuel par écrit."],
      ],
      steps: [
        ["Étude d'implantation", "Structure cible, secteur d'activité, calendrier : nous analysons votre situation avant tout engagement."],
        ["Constitution des actes", "Statuts, déclarations et actes constitutifs préparés par nos équipes juridiques."],
        ["Immatriculation et domiciliation", "Dépôts au greffe, adresse de siège et déclarations initiales prises en charge."],
        ["Mise en service et suivi", "Opérations lancées, courrier numérisé, point mensuel écrit et reporting sur demande."],
      ],
      proof: {
        statLabel: "implantations structurées à Douala",
        statValue: 18,
        testimonial:
          "Filiale immatriculée et marque déposée à l'OAPI, un seul interlocuteur du début à la fin. Le point mensuel m'a évité deux allers-retours depuis Bruxelles.",
        testimonialAuthor: "Sophie D. — Bruxelles, import-export Europe–Afrique",
      },
      ctaFinal: {
        text: "Le Cameroun se conquiert avec une structure propre. Le premier entretien se planifie en deux minutes.",
        button: "Parler à un conseiller en implantation",
      },
      seo: {
        title: "S'implanter au Cameroun depuis l'étranger | FEDPAWA",
        description:
          "Filiale, bureau de représentation ou marque à protéger : structurez votre implantation au Cameroun avec un interlocuteur unique.",
      },
    },
    en: {
      label: "Foreign investor",
      tagline: "Structure your entry into Cameroon",
      hero: {
        badge: "Foreign investor profile",
        h1: "You invest from abroad. Formalise your presence in Cameroon.",
        subtitle: "Subsidiary, representative office, OAPI filings",
        text: "A subsidiary, a representative office or simply a brand to protect: we structure your local presence — incorporation, domiciliation, taxation and OAPI filings — with a single French- and English-speaking contact. You keep control of the strategy, we cover the administrative side.",
        cta: "Talk to a market-entry advisor",
        ctaNote: "First meeting with no commitment.",
      },
      situation: {
        text: "You know your market and your entry strategy: what you are missing is a local partner who turns that plan into registered, declared and protected entities. We play that role: a single contact who speaks your language, covers the formalities and reports to you through your client area.",
        bullets: [
          "You must choose between a subsidiary, a representative office or a partnership, without detailed knowledge of OHADA law.",
          "You are looking for a reliable local partner with verifiable references.",
          "You want your brands and contracts secured from day one on the market.",
        ],
      },
      obstacles: [
        ["Sector regulation and investment thresholds", "Prior analysis of your sector of activity and the applicable formalities before any commitment."],
        ["The need for a trustworthy local partner", "A service company established in Douala, verifiable references, a written and enforceable service contract."],
        ["Intellectual property protection", "OAPI trademark filings and licence agreements drafted by our teams to secure your rights across the whole OAPI area."],
        ["Remote administration", "Domiciliation at the Logpom head office, mail digitisation, client area and a written monthly status report."],
      ],
      steps: [
        ["Entry study", "Target structure, sector of activity, timeline: we analyse your situation before any commitment."],
        ["Drafting of constitutive acts", "Articles of association, declarations and constitutive acts prepared by our legal teams."],
        ["Incorporation and domiciliation", "Registry filings, registered address and initial declarations handled for you."],
        ["Go-live and follow-up", "Operations launched, mail digitised, written monthly report and reporting on demand."],
      ],
      proof: {
        statLabel: "presences structured in Douala",
        statValue: 18,
        testimonial:
          "Subsidiary incorporated and brand filed with the OAPI, one single contact from start to finish. The monthly report saved me two round trips from Brussels.",
        testimonialAuthor: "Sophie D. — Brussels, Europe–Africa import-export",
      },
      ctaFinal: {
        text: "Cameroon is won over with a clean structure. The first meeting can be booked in two minutes.",
        button: "Talk to a market-entry advisor",
      },
      seo: {
        title: "Set up in Cameroon from abroad | FEDPAWA",
        description:
          "Subsidiary, representative office or brand to protect: structure your entry into Cameroon with a single dedicated contact.",
      },
    },
  },
  {
    slug: "pme-existante",
    icon: "chart",
    badge: "pme",
    caseAnchor: "etude-pme",
    faqSlugs: ["q9", "q10", "q11"],
    fr: {
      label: "PME existante",
      tagline: "Fiscalité, contrats, domiciliation",
      hero: {
        badge: "Profil PME existante",
        h1: "Votre PME tourne. Sécurisez sa base, accélérez sa croissance.",
        subtitle: "Le socle administratif pris en charge, vous pilotez l'activité",
        text: "Une PME en croissance n'a pas le temps de la conformité, mais ne peut plus se permettre de la négliger : déclarations fiscales, contrats clients et fournisseurs, adresse commerciale pérenne. Nous prenons en charge le socle administratif pendant que vous pilotez l'activité.",
        cta: "Faire le point sur ma conformité",
        ctaNote: "Audit initial gratuit.",
      },
      situation: {
        text: "Votre entreprise emploie, facture, grandit — et le quotidien administratif s'accumule aussi vite que le chiffre d'affaires. Déclarations qui traînent, contrats improvisés, adresse professionnelle instable : chacun de ces points devient un risque au moment où vous en avez le moins besoin. Notre rôle est de sécuriser ce socle, avec un interlocuteur unique et une visibilité totale dans l'espace client.",
        bullets: [
          "Votre charge fiscale et déclarative déborde sur votre temps de dirigeant.",
          "Vos contrats clients et fournisseurs datent ou sont improvisés.",
          "Votre adresse commerciale est domestique ou instable.",
        ],
      },
      obstacles: [
        ["Charge fiscale et déclarative qui déborde", "Prise en charge de la routine déclarative et du calendrier fiscal : déclarations mensuelles et annuelles, rattrapage, assistance en cas de contrôle."],
        ["Contrats improvisés ou anciens", "Rédaction et relecture de vos contrats commerciaux et de travail par nos équipes juridiques."],
        ["Adresse commerciale instable ou domestique", "Domiciliation commerciale à Logpom avec gestion du courrier et attestation d'adresse utilisable auprès des banques et partenaires."],
        ["Suivi dispersé entre plusieurs prestataires", "Un interlocuteur unique pour fiscalité, contrats et domiciliation, tout visible dans l'espace client."],
      ],
      steps: [
        ["Audit de socle", "État des lieux fiscal, contractuel et de l'adresse commerciale de votre entreprise."],
        ["Plan de mise en conformité", "Un plan chiffré, organisé par priorité, validé avec vous avant toute exécution."],
        ["Exécution par étapes", "Déclarations, contrats et domiciliation traités selon les étapes convenues."],
        ["Suivi mensuel", "Tout est visible dans l'espace client, avec un interlocuteur unique pour fiscalité, contrats et domiciliation."],
      ],
      proof: {
        statLabel: "PME accompagnées au quotidien",
        statValue: 34,
        testimonial:
          "Dix-huit mois sans une seule déclaration en retard. Mon interlocuteur unique connaît mon dossier mieux que moi, et mon comptable interne souffle enfin.",
        testimonialAuthor: "Jean-Paul K. — Douala, BTP, 14 salariés",
      },
      ctaFinal: {
        text: "Votre croissance mérite un socle administratif solide. L'audit initial est gratuit.",
        button: "Faire le point sur ma conformité",
      },
      seo: {
        title: "Services pour PME au Cameroun | FEDPAWA",
        description:
          "Fiscalité, contrats, domiciliation commerciale : sécurisez le socle administratif de votre PME et pilotez votre croissance.",
      },
    },
    en: {
      label: "Existing SME",
      tagline: "Tax, contracts, domiciliation",
      hero: {
        badge: "Existing SME profile",
        h1: "Your SME is running. Secure its base, speed up its growth.",
        subtitle: "The administrative foundation handled, you run the business",
        text: "A growing SME has no time for compliance, but can no longer afford to neglect it: tax declarations, customer and supplier contracts, a durable business address. We take care of the administrative foundation while you drive the business.",
        cta: "Review my compliance",
        ctaNote: "Free initial audit.",
      },
      situation: {
        text: "Your company hires, invoices, grows — and the daily paperwork piles up as fast as revenue. Overdue declarations, improvised contracts, an unstable business address: each of these becomes a risk exactly when you need it least. Our role is to secure that foundation, with a single contact and full visibility in the client area.",
        bullets: [
          "Your tax and filing workload is eating into your time as a manager.",
          "Your customer and supplier contracts are outdated or improvised.",
          "Your business address is residential or unstable.",
        ],
      },
      obstacles: [
        ["Tax and filing workload that overflows", "We take over routine filings and the tax calendar: monthly and annual declarations, catch-up, assistance during audits."],
        ["Improvised or outdated contracts", "Drafting and review of your commercial and employment contracts by our legal teams."],
        ["Unstable or residential business address", "Commercial domiciliation in Logpom with mail management and an address certificate accepted by banks and partners."],
        ["Follow-up scattered across several providers", "One single contact for tax, contracts and domiciliation, all visible in the client area."],
      ],
      steps: [
        ["Foundation audit", "A review of your company's tax, contractual and business-address situation."],
        ["Compliance plan", "A costed plan, organised by priority, validated with you before any execution."],
        ["Step-by-step execution", "Declarations, contracts and domiciliation handled according to the agreed milestones."],
        ["Monthly follow-up", "Everything is visible in the client area, with one single contact for tax, contracts and domiciliation."],
      ],
      proof: {
        statLabel: "SMEs supported day to day",
        statValue: 34,
        testimonial:
          "Eighteen months without a single late declaration. My single contact knows my file better than I do, and my in-house accountant can finally breathe.",
        testimonialAuthor: "Jean-Paul K. — Douala, construction, 14 employees",
      },
      ctaFinal: {
        text: "Your growth deserves a solid administrative foundation. The initial audit is free.",
        button: "Review my compliance",
      },
      seo: {
        title: "Services for SMEs in Cameroon | FEDPAWA",
        description:
          "Tax, contracts, commercial domiciliation: secure your SME's administrative foundation and steer your growth.",
      },
    },
  },
];

export const profileSlugs = profiles.map((p) => p.slug);

export function getProfile(slug, locale) {
  const profile = profiles.find((p) => p.slug === slug);
  if (!profile) return null;
  return { ...profile, content: profile[locale === "en" ? "en" : "fr"] };
}

/** Données du hub /profils */
export const profilsHub = {
  fr: {
    hero: {
      badge: "Profils clients",
      h1: "Et vous, quel est votre profil ?",
      subtitle: "Une page entière dédiée à votre situation",
      text: "Que proposez-vous à quelqu'un comme moi, et comment cela se passe-t-il ? Chaque profil ci-dessous ouvre une page dédiée : votre situation reconnue, vos obstacles réels levés, le parcours en quatre étapes, la preuve que ça marche, et une action claire pour démarrer.",
    },
    selectTitle: "Quatre profils, quatre parcours",
    selectText:
      "Choisissez la situation la plus proche de la vôtre. Une page entière vous attend, avec les réponses à vos questions et le déroulé de votre dossier.",
    ctaFinal: {
      text: "Vous hésitez entre deux profils ? Un appel de diagnostic de 30 minutes permet de trancher, gratuitement.",
      button: "Planifier mon appel de diagnostic",
    },
    seo: {
      title: "Profils clients | FEDPAWA Corporate Solutions",
      description:
        "Diaspora, entrepreneur local, investisseur étranger ou PME : découvrez le parcours FEDPAWA conçu pour votre situation.",
    },
  },
  en: {
    hero: {
      badge: "Client profiles",
      h1: "And you, which profile is yours?",
      subtitle: "A full page dedicated to your situation",
      text: "What do you offer someone like me, and how does it work? Each profile below opens a dedicated page: your situation acknowledged, your real obstacles removed, the four-step process, proof that it works, and one clear action to get started.",
    },
    selectTitle: "Four profiles, four journeys",
    selectText:
      "Pick the situation closest to yours. A full page is waiting for you, with answers to your questions and the step-by-step process.",
    ctaFinal: {
      text: "Torn between two profiles? A 30-minute diagnostic call settles it, free of charge.",
      button: "Book my diagnostic call",
    },
    seo: {
      title: "Client profiles | FEDPAWA Corporate Solutions",
      description:
        "Diaspora, local entrepreneur, foreign investor or SME: discover the FEDPAWA journey designed for your situation.",
    },
  },
};

export function getProfilsHub(locale) {
  return profilsHub[locale === "en" ? "en" : "fr"];
}
