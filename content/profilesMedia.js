// Contenus média et « qualification » des pages /profils/[profil] — alignés
// sur l'architecture des pages industrie de référence (intermède émotionnel
// pleine largeur, galerie photo avec légendes spécifiques au profil, section
// « prêt pour » traitant l'exigence administrative n°1 du profil, FAQ
// longue-traîne localisée, ressources éditoriales approfondies).
// FR + EN. Images : public/images/profils/*.jpg (photos réelles).

export const profileMedia = {
  diaspora: {
    fr: {
      interlude: {
        kicker: "Logpom, Douala — Cameroun",
        title: "Vous portez le projet d'ici. Nous le bâtissons là-bas.",
        text: "Chaque retour au pays, vous voyez l'argent parti au fil des années sans rien laisser derrière lui. Une entreprise immatriculée, domiciliée, pilotée depuis votre canapé, change tout : ce que vous envoyez cesse d'être une dépense et devient un capital qui travaille. Vous visiez ce résultat. Le parcours est prêt pour vous.",
        image: "/images/profils/interlude-diaspora.jpg",
        alt: "Un client de la diaspora en visioconférence avec son conseiller FEDPAWA depuis l'étranger",
      },
      gallery: {
        title: "Voyez ce que votre dossier produit",
        text: "Pas des rendus 3D ni des promesses : les lieux et les documents réels de votre parcours.",
        note: "Agence FEDPAWA, Logpom — Douala. Visite possible les jours ouvrés ou en visioconférence.",
        items: [
          { src: "/images/profils/accueil-logpom.jpg", alt: "L'accueil de l'agence FEDPAWA à Logpom, Douala", caption: "Votre siège social", sub: "Une adresse commerciale crédible que votre banque et vos clients visitent sans hésiter." },
          { src: "/images/profils/signature-electronique.jpg", alt: "Préparation des statuts d'entreprise", caption: "Statuts préparés à distance", sub: "Mandats et actes transmis depuis n'importe quel continent, valables devant le greffe." },
          { src: "/images/profils/salle-reunion.jpg", alt: "La salle de réunion de l'agence FEDPAWA", caption: "La salle de réunion", sub: "Réservable à la demande pour vos rendez-vous, les jours où vous êtes au pays." },
        ],
      },
      qualification: {
        kicker: "Banque & financement",
        title: "Un dossier que les banques acceptent",
        text: "Ouvrir un compte professionnel, répondre à une demande de crédit ou justifier un transfert de fonds : tout exige des documents réguliers et vérifiables. Le parcours diaspora produit exactement le dossier attendu :",
        checklist: [
          "Registre du commerce et statuts déposés au greffe",
          "Attestation de domiciliation Logpom acceptée par les banques",
          "NIU et déclarations initiales déjà en règle",
          "Traductions et légalisations préparées sur demande",
          "Originaux conservés à l'agence, copies numérisées dans l'espace client",
        ],
        subsectionTitle: "Vous voulez rapatrier des fonds vers votre entreprise ?",
        subsectionText:
          "La plupart des banques exigent une justification solide avant d'accepter un transfert vers une entreprise : compte professionnel au nom d'une société immatriculée, attestation d'adresse, statuts, registre du commerce. C'est précisément ce que contient votre kit final — vous le présentez à votre banque en France, au Canada ou ailleurs, puis les fonds arrivent sur le compte de votre société camerounaise.",
        note: "Les règles de transfert international dépendent de votre banque et de la réglementation de change applicable — confirmez leurs exigences avant tout virement.",
      },
      faqLocal: [
        {
          q: "Combien coûte la création d'une entreprise au Cameroun depuis l'étranger ?",
          a: "La création d'entreprise est à frais FEDPAWA de 100 000 FCFA (hors frais administratifs : notaire, enregistrement, greffe et débours officiels facturés au coût réel). En ajoutant la domiciliation Essential à 25 000 FCFA par mois, le parcours « Lancement » démarre à 175 000 FCFA pour trois mois. Le devis détaillé, poste par poste, est remis avant tout engagement : il n'existe aucun frais caché, et le paiement se fait par étapes (40 % au démarrage, 30 % au dépôt, 30 % à la remise des documents).",
        },
        {
          q: "Qui crée son entreprise au Cameroun depuis la diaspora ?",
          a: "84 travailleurs de la diaspora — informaticiens, infirmiers, commerçants, enseignants, chauffeurs — ont déjà créé leur SARL ou leur SA avec FEDPAWA depuis l'Europe, l'Amérique, l'Afrique ou l'Asie… et où que vous soyez dans le monde, la même démarche à distance s'applique. La plupart n'ont pas voyagé pendant la procédure : actes préparés par nos équipes, dossier instruit à Douala, suivi dans l'espace client.",
        },
        {
          q: "Comment valider les statuts sans venir au Cameroun ?",
          a: "Sans déplacement. Nos équipes préparent les mandats et les statuts ; vous nous donnez procuration — un acte préparé par nos équipes et conforme au droit OHADA — puis nous déposons le dossier au greffe. Les originaux sont conservés à l'agence ; si votre banque ou une administration les réclame, des copies légalisées vous sont envoyées ou remises lors de votre prochain retour au pays.",
        },
      ],
      resources: [
        { title: "Guide : créer une SARL depuis l'étranger", desc: "Les 8 pièces du dossier, la procuration à distance et le calendrier pas à pas, écrits pour la diaspora.", linkLabel: "Lire le guide", href: "/nos-services#creation" },
        { title: "Domiciliation ou bureau dédié ?", desc: "Comparatif chiffré pour choisir l'adresse adaptée à une activité pilotée à distance.", linkLabel: "Comparer les options", href: "/nos-services#domiciliation" },
        { title: "Rapatrier des fonds vers votre entreprise", desc: "Justificatifs bancaires, réglementation des changes et bonnes pratiques de transfert.", linkLabel: "Lire le guide", href: "/faq" },
        { title: "Étude de cas : une SARL de conseil depuis Lyon", desc: "11 jours ouvrés du premier appel à la première facture émise.", linkLabel: "Lire l'étude de cas", href: "/temoignages#etude-diaspora" },
        { title: "Questions fréquentes", desc: "Des réponses sur nos services, nos formules et le fonctionnement de FEDPAWA.", linkLabel: "Voir la FAQ", href: "/faq" },
        { title: "Témoignages de la diaspora", desc: "Ce que disent les clients de tous les continents — où qu'ils soient dans le monde.", linkLabel: "Lire les témoignages", href: "/temoignages" },
        { title: "Tarifs transparents", desc: "Devis détaillé avant tout engagement, paiement par étapes, sans frais cachés.", linkLabel: "Voir les formules", href: "/nos-services#grille" },
        { title: "Parler à un conseiller", desc: "Un conseiller répond le jour même, par téléphone, WhatsApp ou visioconférence.", linkLabel: "Nous contacter", href: "/contact" },
      ],
    },
    en: {
      interlude: {
        kicker: "Logpom, Douala — Cameroon",
        title: "You carry the project from here. We build it over there.",
        text: "On every trip home, you see the money sent over the years leaving nothing behind. An incorporated, domiciled company you run from your living room changes everything: what you send stops being an expense and becomes capital that works. That is the outcome you wanted. The track is ready for you.",
        image: "/images/profils/interlude-diaspora.jpg",
        alt: "A diaspora client on a video call with their FEDPAWA advisor from abroad",
      },
      gallery: {
        title: "See what your file produces",
        text: "No 3D renders and no promises: the real places and documents of your track.",
        note: "FEDPAWA agency, Logpom — Douala. Visit on business days or by video call.",
        items: [
          { src: "/images/profils/accueil-logpom.jpg", alt: "The reception of the FEDPAWA agency in Logpom, Douala", caption: "Your registered office", sub: "A credible business address your bank and your clients can visit without hesitation." },
          { src: "/images/profils/signature-electronique.jpg", alt: "Preparation of articles of association", caption: "Articles prepared remotely", sub: "Mandates and acts submitted from any continent, valid before the registry." },
          { src: "/images/profils/salle-reunion.jpg", alt: "The meeting room of the FEDPAWA agency", caption: "The meeting room", sub: "Bookable on demand for your appointments, on the days you are back home." },
        ],
      },
      qualification: {
        kicker: "Banking & finance",
        title: "A file banks accept",
        text: "Opening a business account, applying for credit or justifying a funds transfer: all require regular, verifiable documents. The diaspora track produces exactly the expected file:",
        checklist: [
          "Trade register and articles filed with the registry",
          "Logpom domiciliation certificate accepted by banks",
          "Tax ID (NIU) and initial declarations already in order",
          "Translations and legalisations prepared on request",
          "Originals kept at the agency, digitised copies in the client area",
        ],
        subsectionTitle: "Want to send funds to your company?",
        subsectionText:
          "Most banks ask for solid justification before accepting a transfer to a company: a business account in the name of an incorporated company, an address certificate, the articles, the trade register. That is exactly what your final kit contains — you present it to your bank in France, Canada or elsewhere, and the funds land in the account of your Cameroonian company.",
        note: "International transfer rules depend on your bank and the applicable exchange regulations — confirm their requirements before any wire.",
      },
      faqLocal: [
        {
          q: "How much does it cost to start a company in Cameroon from abroad?",
          a: "Company formation is a flat FEDPAWA fee of 100,000 FCFA (administrative costs excluded: notary, registration, registry and official disbursements charged at actual cost). Adding Essential domiciliation at 25,000 FCFA per month, the \"Lancement\" track starts... for three months. The line-by-line detailed quote is provided before any commitment: there are no hidden fees, and payment happens by milestones (40% on commencement, 30% on filing, 30% on handover).",
        },
        {
          q: "Who starts a company in Cameroon from the diaspora?",
          a: "84 diaspora professionals — IT consultants, nurses, traders, teachers, drivers — have already created their SARL or SA with FEDPAWA from Europe, America, Africa or Asia… and wherever you are in the world, the same remote process applies. Most did not travel during the procedure: acts prepared by our teams, file processed in Douala, tracking in the client area.",
        },
        {
          q: "How do I sign the articles without coming to Cameroon?",
          a: "Without travelling. Our teams prepare the mandates and the articles; you grant us a power of attorney — an act prepared by our teams and compliant with OHADA law — then we file the application with the registry. Originals are kept at the agency; if your bank or an administration requests them, legalised copies are sent to you or handed over on your next trip home.",
        },
      ],
      resources: [
        { title: "Guide: incorporate a SARL from abroad", desc: "The 8 documents of the file, the remote power of attorney and the step-by-step timeline, written for the diaspora.", linkLabel: "Read the guide", href: "/nos-services#creation" },
        { title: "Domiciliation or dedicated office?", desc: "A costed comparison to pick the right address for a remotely run business.", linkLabel: "Compare options", href: "/nos-services#domiciliation" },
        { title: "Sending funds to your company", desc: "Bank justifications, exchange regulations and transfer best practices.", linkLabel: "Read the guide", href: "/faq" },
        { title: "Case study: a consulting SARL from Lyon", desc: "11 business days from the first call to the first invoice issued.", linkLabel: "Read the case study", href: "/temoignages#etude-diaspora" },
        { title: "Common questions", desc: "Answers about our services, plans and how FEDPAWA works.", linkLabel: "View FAQ", href: "/faq" },
        { title: "Diaspora testimonials", desc: "What clients from every continent — wherever they are in the world — say about FEDPAWA.", linkLabel: "Read testimonials", href: "/temoignages" },
        { title: "Transparent pricing", desc: "Detailed quote before any commitment, milestone payments, no hidden fees.", linkLabel: "See plans", href: "/nos-services#grille" },
        { title: "Talk to an advisor", desc: "An advisor answers the same day, by phone, WhatsApp or video call.", linkLabel: "Contact us", href: "/contact" },
      ],
    },
  },

  "entrepreneur-local": {
    fr: {
      interlude: {
        kicker: "Logpom, Douala — Cameroun",
        title: "Votre activité mérite mieux que l'informel.",
        text: "Vous vendez, vous produisez, vous servez des clients chaque jour. Mais sans immatriculation, pas de factures conformes, pas de compte professionnel, pas d'appels d'offres, pas de crédit bancaire. Le parcours est court : 30 minutes de diagnostic, un devis écrit, et votre entreprise existe avant la fin du mois.",
        image: "/images/profils/interlude-local.jpg",
        alt: "Une entrepreneure camerounaise prépare ses commandes, son ordinateur portable à côté",
      },
      gallery: {
        title: "Voyez à quoi ressemble la formalisation",
        text: "Votre commerce, vos documents et votre adresse : le quotidien de votre entreprise en règle.",
        note: "Agence FEDPAWA, Logpom — Douala. Venez rencontrer un conseiller les jours ouvrés.",
        items: [
          { src: "/images/profils/commerce-formalise.jpg", alt: "Un commerçant camerounais dans sa boutique désormais formalisée", caption: "Votre commerce, formalisé", sub: "Des factures conformes, un compte professionnel, des marchés jusqu'ici inaccessibles." },
          { src: "/images/profils/dossier-greffe.jpg", alt: "Dépôt du dossier d'immatriculation au greffe", caption: "Votre dossier, déposé au greffe", sub: "Un dossier unique préparé et déposé par FEDPAWA — vous ne faites la queue nulle part." },
          { src: "/images/profils/accueil-clients.jpg", alt: "L'accueil clients de l'agence FEDPAWA", caption: "Un accueil crédible pour vos clients", sub: "Votre attestation d'adresse et votre siège : deux arguments qui rassurent banques et partenaires." },
        ],
      },
      qualification: {
        kicker: "Marchés & appels d'offres",
        title: "Prêt pour les appels d'offres et les marchés",
        text: "La plupart des marchés publics et des grands clients privés n'acceptent que des entreprises en règle, avec des documents vérifiables. Le parcours local produit le dossier de candidature attendu :",
        checklist: [
          "Registre du commerce et statuts à jour",
          "NIU, carte contribuable et régime fiscal installé",
          "Factures conformes avec les mentions obligatoires",
          "Attestation d'adresse acceptée par les banques",
          "Kit du dirigeant avec calendrier fiscal de première année",
        ],
        subsectionTitle: "Vous préparez une réponse à un appel d'offres ?",
        subsectionText:
          "RC, NIU, attestations fiscales à jour, parfois un agrément sectoriel : la partie administrative d'une candidature se prépare avant la date limite. Nous constituons le dossier administratif complet et vous remettons les originaux — vous vous concentrez sur l'offre technique et le prix.",
        note: "Les agréments sectoriels (BTP, transport, import-export) sont délivrés par les administrations spécialisées — nous préparons le dossier de demande, l'autorité compétente délivre l'agrément.",
      },
      faqLocal: [
        {
          q: "Combien coûte la formalisation d'un commerce à Douala ?",
          a: "La création d'entreprise est à frais FEDPAWA de 100 000 FCFA (hors frais administratifs : notaire, enregistrement, greffe et débours officiels facturés au coût réel), avec la recommandation écrite de la forme juridique adaptée. Ajoutez la domiciliation (pack Essential à 25 000 FCFA par mois) pour une adresse commerciale et une attestation acceptée par les banques. Le devis détaillé poste par poste est remis avant tout engagement, sans frais cachés.",
        },
        {
          q: "Qui se fait accompagner par FEDPAWA pour s'immatriculer ?",
          a: "126 entrepreneurs déjà accompagnés vers l'immatriculation : commerçants de Douala et de Yaoundé, restaurateurs, artisans, agences de voyage, prestataires de services. Beaucoup ont perdu des marchés faute de factures conformes ; la plupart sont immatriculés en moins de trois semaines après le diagnostic.",
        },
        {
          q: "Puis-je créer mon entreprise tout en continuant à vendre ?",
          a: "Oui — c'est même le principe. Nous préparons et déposons le dossier pendant que vous continuez à servir vos clients : vous ne fermez pas la boutique pour un rendez-vous administratif. Le diagnostic se fait en 30 minutes à l'agence ou par téléphone, et chaque étape est visible dans votre espace client.",
        },
      ],
      resources: [
        { title: "Guide : choisir sa forme juridique", desc: "Entreprise individuelle, SARL, SA : le comparatif écrit pour choisir avec un argumentaire.", linkLabel: "Lire le guide", href: "/nos-services#creation" },
        { title: "La domiciliation pas à pas", desc: "Adresse, courrier numérisé, attestation bancaire : le fonctionnement exact des deux formules.", linkLabel: "Lire le guide", href: "/nos-services#domiciliation" },
        { title: "Votre première année fiscale", desc: "Le calendrier des obligations : déclarations, échéances, régimes — expliqué simplement.", linkLabel: "Lire le guide", href: "/faq" },
        { title: "Étude de cas : un commerce formalisé à Bonabéri", desc: "Immatriculée en 21 jours, deux appels d'offres remportés le trimestre suivant.", linkLabel: "Lire l'étude de cas", href: "/temoignages#etude-local" },
        { title: "Questions fréquentes", desc: "Des réponses sur nos services, nos formules et le fonctionnement de FEDPAWA.", linkLabel: "Voir la FAQ", href: "/faq" },
        { title: "Témoignages d'entrepreneurs locaux", desc: "Commerçants, artisans et prestataires racontent leur formalisation.", linkLabel: "Lire les témoignages", href: "/temoignages" },
        { title: "Tarifs transparents", desc: "Devis détaillé avant tout engagement, sans frais cachés.", linkLabel: "Voir les formules", href: "/nos-services#grille" },
        { title: "Parler à un conseiller", desc: "Diagnostic gratuit de 30 minutes à l'agence de Logpom ou par téléphone.", linkLabel: "Nous contacter", href: "/contact" },
      ],
    },
    en: {
      interlude: {
        kicker: "Logpom, Douala — Cameroon",
        title: "Your business deserves better than informal.",
        text: "You sell, you produce, you serve customers every day. But without incorporation there are no compliant invoices, no business account, no tenders, no bank credit. The track is short: a 30-minute diagnostic, a written quote, and your company exists before the end of the month.",
        image: "/images/profils/interlude-local.jpg",
        alt: "A Cameroonian entrepreneur prepares her orders, laptop at her side",
      },
      gallery: {
        title: "See what formalisation looks like",
        text: "Your shop, your documents and your address: the day-to-day of a compliant company.",
        note: "FEDPAWA agency, Logpom — Douala. Come and meet an advisor on business days.",
        items: [
          { src: "/images/profils/commerce-formalise.jpg", alt: "A Cameroonian shop owner in his now formalised store", caption: "Your shop, formalised", sub: "Compliant invoices, a business account, markets that were out of reach." },
          { src: "/images/profils/dossier-greffe.jpg", alt: "Filing and signing of the incorporation file at the registry", caption: "Your file, filed with the registry", sub: "A single file prepared and filed by FEDPAWA — you queue nowhere." },
          { src: "/images/profils/accueil-clients.jpg", alt: "The client reception area of the FEDPAWA agency", caption: "A credible welcome for your clients", sub: "Your address certificate and your registered office: two arguments that reassure banks and partners." },
        ],
      },
      qualification: {
        kicker: "Markets & tenders",
        title: "Ready for tenders and contracts",
        text: "Most public tenders and large private clients only accept compliant companies with verifiable documents. The local track produces the expected application file:",
        checklist: [
          "Trade register and articles up to date",
          "Tax ID (NIU), taxpayer card and tax regime installed",
          "Compliant invoices with all mandatory mentions",
          "Address certificate accepted by banks",
          "Directors' kit with the first-year tax calendar",
        ],
        subsectionTitle: "Preparing a tender response?",
        subsectionText:
          "Trade register, tax ID, up-to-date tax certificates, sometimes a sector licence: the administrative half of a bid is prepared before the deadline. We put the complete administrative file together and hand over the originals — you focus on the technical offer and the price.",
        note: "Sector licences (construction, transport, import-export) are issued by the specialised administrations — we prepare the application file, the competent authority grants the licence.",
      },
      faqLocal: [
        {
          q: "How much does it cost to formalise a business in Douala?",
          a: "Company formation is a flat FEDPAWA fee of 100,000 FCFA (administrative costs excluded: notary, registration, registry and official disbursements charged at actual cost), with a written recommendation of the right legal form. Add domiciliation (25,000 FCFA per month on the Essential pack) for a business address and a bank-accepted certificate. The line-by-line detailed quote is provided before any commitment, with no hidden fees.",
        },
        {
          q: "Who gets FEDPAWA support to incorporate?",
          a: "126 entrepreneurs already supported to incorporation: shop owners in Douala and Yaoundé, restaurateurs, craftspeople, travel agencies, service providers. Many had lost tenders for lack of compliant invoices; most are incorporated within three weeks of the diagnostic.",
        },
        {
          q: "Can I create my company while still trading?",
          a: "Yes — that is the whole point. We prepare and file the application while you keep serving your customers: you do not close the shop for an administrative appointment. The diagnostic takes 30 minutes at the agency or by phone, and every step is visible in your client area.",
        },
      ],
      resources: [
        { title: "Guide: choosing your legal form", desc: "Sole proprietorship, SARL, SA: a written comparison to decide with reasons.", linkLabel: "Read the guide", href: "/nos-services#creation" },
        { title: "Domiciliation step by step", desc: "Address, digitised mail, bank certificate: how the two plans actually work.", linkLabel: "Read the guide", href: "/nos-services#domiciliation" },
        { title: "Your first tax year", desc: "The calendar of obligations: filings, deadlines, regimes — explained simply.", linkLabel: "Read the guide", href: "/faq" },
        { title: "Case study: a shop formalised in Bonabéri", desc: "Incorporated in 21 days, two tenders won the following quarter.", linkLabel: "Read the case study", href: "/temoignages#etude-local" },
        { title: "Common questions", desc: "Answers about our services, plans and how FEDPAWA works.", linkLabel: "View FAQ", href: "/faq" },
        { title: "Local entrepreneurs' testimonials", desc: "Shop owners, craftspeople and service providers tell their formalisation story.", linkLabel: "Read testimonials", href: "/temoignages" },
        { title: "Transparent pricing", desc: "Detailed quote before any commitment, no hidden fees.", linkLabel: "See plans", href: "/nos-services#grille" },
        { title: "Talk to an advisor", desc: "Free 30-minute diagnostic at the Logpom agency or by phone.", linkLabel: "Contact us", href: "/contact" },
      ],
    },
  },

  "investisseur-etranger": {
    fr: {
      interlude: {
        kicker: "Douala — porte d'entrée du marché CEMAC",
        title: "Vous entrez sur un nouveau marché. Nous posons le cadre.",
        text: "Filiale, bureau de représentation, dépôt de marque : chaque décision d'implantation engage des capitaux et des délais. Nos équipes juridiques préparent les actes, déposent au greffe et à l'OAPI, et vous remettent un reporting mensuel écrit. Que votre siège soit en Europe, en Amérique, en Afrique ou en Asie… où que vous soyez dans le monde, vous gardez la main.",
        image: "/images/profils/interlude-investisseur.jpg",
        alt: "Poignée de main entre partenaires lors d'une réunion d'affaires",
      },
      gallery: {
        title: "Voyez votre implantation prendre forme",
        text: "Les actes, l'adresse et les espaces de travail de votre filiale, avant même le premier jour d'activité.",
        note: "Agence FEDPAWA, Logpom — Douala. Visites et réunions sur rendez-vous, en français ou en anglais.",
        items: [
          { src: "/images/profils/actes-signes.jpg", alt: "Rédaction des actes constitutifs de la filiale", caption: "Actes constitutifs rédigés", sub: "Statuts et déclarations rédigés par nos équipes juridiques, en français et en anglais." },
          { src: "/images/profils/accueil-logpom.jpg", alt: "L'accueil de l'agence FEDPAWA, siège social des filiales domiciliées", caption: "Votre siège social à Logpom", sub: "Une adresse professionnelle pour votre filiale, avec courrier numérisé et accueil en permanence." },
          { src: "/images/profils/salle-reunion.jpg", alt: "La salle de réunion réservable par les clients investisseurs", caption: "Vos réunions locales", sub: "Pilotez vos rendez-vous locaux sans louer un bureau dès le premier jour." },
        ],
      },
      qualification: {
        kicker: "Conformité d'implantation",
        title: "Conforme aux exigences d'une implantation CEMAC",
        text: "Une filiale qui veut opérer, embaucher et transférer ses résultats doit être régulière dès le premier jour. L'implantation structurée par FEDPAWA couvre :",
        checklist: [
          "Immatriculation au registre du commerce et du crédit mobilier",
          "NIU, attestations fiscales et déclarations initiales dès l'immatriculation",
          "Dépôt de marque OAPI couvrant 17 États membres pour 10 ans",
          "Contrats de travail conformes au code du travail camerounais",
          "Reporting mensuel écrit pour votre siège, en français ou en anglais",
        ],
        subsectionTitle: "Et le rapatriement des dividendes ?",
        subsectionText:
          "Une filiale régulière, déclarée auprès de l'administration fiscale et dotée d'attestations à jour, peut transférer ses dividendes vers la maison mère dans le respect de la réglementation des changes. Nous tenons la conformité documentaire qui conditionne ces transferts — attestations fiscales, comptes annuels, justificatifs d'apports.",
        note: "Les opérations de change et de transfert relèvent de la réglementation BEAC — nous préparons les justificatifs, la décision finale appartient à votre banque et à l'administration.",
      },
      faqLocal: [
        {
          q: "Combien coûte l'implantation d'une filiale au Cameroun ?",
          a: "Le parcours Représentation démarre à 100 000 FCFA de frais FEDPAWA (bureau de représentation ou SARL, domiciliation du siège incluse, hors frais administratifs facturés au coût réel) et le parcours Filiale + OAPI à partir de 300 000 FCFA avec le dépôt de marque couvrant 17 États (frais FEDPAWA, dépôt OAPI dès 200 000 FCFA). L'implantation complète (analyse sectorielle, fiscalité, contrats, reporting) fait l'objet d'un devis sous 24 h. Tout est détaillé poste par poste avant tout engagement.",
        },
        {
          q: "Qui accompagne les investisseurs étrangers chez FEDPAWA ?",
          a: "18 implantations déjà structurées à Douala par des groupes venus d'Europe, d'Afrique de l'Ouest et du Moyen-Orient : import-export, distribution, services professionnels. Chaque implantation dispose d'un interlocuteur unique francophone et anglophone et d'un point de situation mensuel écrit.",
        },
        {
          q: "Faut-il résider au Cameroun pour diriger une filiale ?",
          a: "Non. Un gérant non résident est parfaitement possible : les actes sont passés par procuration — préparée par nos équipes — et la direction reste à l'étranger. Beaucoup de nos clients ne viennent que pour les décisions structurantes ; le quotidien (courrier, déclarations, reporting) est tenu par nos équipes à Douala.",
        },
      ],
      resources: [
        { title: "Guide : filiale ou bureau de représentation ?", desc: "Capital, responsabilités, fiscalité : le comparatif écrit des deux structures.", linkLabel: "Lire le guide", href: "/nos-services#creation" },
        { title: "Le dépôt de marque OAPI en pratique", desc: "17 États, 10 ans de protection : la procédure, les délais et les coûts réels.", linkLabel: "Lire le guide", href: "/nos-services#oapi" },
        { title: "Conformité du travail et contrats locaux", desc: "Code du travail camerounais, contrats types et obligations employeur.", linkLabel: "Lire le guide", href: "/nos-services#contrats" },
        { title: "Étude de cas : un groupe bruxellois s'implante", desc: "Filiale opérationnelle en 6 semaines, marque déposée OAPI, reporting depuis 14 mois.", linkLabel: "Lire l'étude de cas", href: "/temoignages#etude-investisseur" },
        { title: "Questions fréquentes", desc: "Des réponses sur nos services, nos formules et le fonctionnement de FEDPAWA.", linkLabel: "Voir la FAQ", href: "/faq" },
        { title: "Témoignages d'investisseurs", desc: "Ce que disent les dirigeants qui ont structuré leur implantation avec FEDPAWA.", linkLabel: "Lire les témoignages", href: "/temoignages" },
        { title: "Tarifs transparents", desc: "Devis détaillé avant tout engagement, reporting mensuel inclus.", linkLabel: "Voir les formules", href: "/nos-services#grille" },
        { title: "Parler à un conseiller", desc: "Un interlocuteur unique francophone et anglophone, réponse sous 24 h.", linkLabel: "Nous contacter", href: "/contact" },
      ],
    },
    en: {
      interlude: {
        kicker: "Douala — gateway to the CEMAC market",
        title: "You are entering a new market. We set the frame.",
        text: "Subsidiary, representative office, trademark filing: every entry decision commits capital and time. Our legal teams draft the acts, file with the registry and the OAPI, and deliver a written monthly report. Whether your headquarters are in Europe, America, Africa or Asia… wherever you are in the world, you stay in control.",
        image: "/images/profils/interlude-investisseur.jpg",
        alt: "Handshake between partners during a business meeting",
      },
      gallery: {
        title: "See your market entry take shape",
        text: "The acts, the address and the working spaces of your subsidiary, before the first day of operations.",
        note: "FEDPAWA agency, Logpom — Douala. Visits and meetings by appointment, in French or English.",
        items: [
          { src: "/images/profils/actes-signes.jpg", alt: "Signing of the subsidiary's constitutive acts", caption: "Constitutive acts signed", sub: "Articles and declarations drafted by our legal teams, in French and English." },
          { src: "/images/profils/accueil-logpom.jpg", alt: "The FEDPAWA agency reception, registered office of domiciled subsidiaries", caption: "Your registered office in Logpom", sub: "A professional address for your subsidiary, with digitised mail and permanent reception." },
          { src: "/images/profils/salle-reunion.jpg", alt: "The meeting room bookable by investor clients", caption: "Your local meetings", sub: "Run your local appointments without renting an office from day one." },
        ],
      },
      qualification: {
        kicker: "Entry compliance",
        title: "Compliant with CEMAC entry requirements",
        text: "A subsidiary that wants to operate, hire and repatriate profits must be regular from day one. A FEDPAWA-structured entry covers:",
        checklist: [
          "Incorporation in the trade and movable credit register",
          "Tax ID (NIU), tax certificates and initial declarations from incorporation",
          "OAPI trademark filing covering 17 member states for 10 years",
          "Employment contracts compliant with Cameroonian labour law",
          "Written monthly report for your headquarters, in French or English",
        ],
        subsectionTitle: "What about dividend repatriation?",
        subsectionText:
          "A regular subsidiary, registered with the tax administration and holding up-to-date certificates, can transfer its dividends to the parent company in line with exchange regulations. We maintain the documentary compliance those transfers depend on — tax certificates, annual accounts, proof of contributions.",
        note: "Exchange and transfer operations fall under BEAC regulations — we prepare the justifications; the final decision belongs to your bank and the administration.",
      },
      faqLocal: [
        {
          q: "How much does it cost to set up a subsidiary in Cameroon?",
          a: "The Representation track starts at 100,000 FCFA in FEDPAWA fees (representative office or SARL, registered office included, administrative costs charged at actual cost) and the Subsidiary + OAPI track from 300,000 FCFA with the trademark filing covering 17 states (FEDPAWA fees, OAPI filing from 200,000 FCFA). Full market entry (sector analysis, taxation, contracts, reporting) is quoted within 24 h. Everything is detailed line by line before any commitment.",
        },
        {
          q: "Who supports foreign investors at FEDPAWA?",
          a: "18 market entries already structured in Douala by groups from Europe, West Africa and the Middle East: import-export, distribution, professional services. Every entry gets a single French- and English-speaking contact and a written monthly status report.",
        },
        {
          q: "Do I need to live in Cameroon to run a subsidiary?",
          a: "No. A non-resident manager is perfectly possible: acts are signed electronically or by power of attorney, and management stays abroad. Many of our clients only travel for structural decisions; the day-to-day (mail, filings, reporting) is handled by our teams in Douala.",
        },
      ],
      resources: [
        { title: "Guide: subsidiary or representative office?", desc: "Capital, liabilities, taxation: a written comparison of both structures.", linkLabel: "Read the guide", href: "/nos-services#creation" },
        { title: "The OAPI trademark filing in practice", desc: "17 states, 10 years of protection: the procedure, timeframes and real costs.", linkLabel: "Read the guide", href: "/nos-services#oapi" },
        { title: "Labour compliance and local contracts", desc: "Cameroonian labour law, standard contracts and employer obligations.", linkLabel: "Read the guide", href: "/nos-services#contrats" },
        { title: "Case study: a Brussels group enters the market", desc: "Subsidiary operational in 6 weeks, OAPI trademark filed, 14 months of reporting.", linkLabel: "Read the case study", href: "/temoignages#etude-investisseur" },
        { title: "Common questions", desc: "Answers about our services, plans and how FEDPAWA works.", linkLabel: "View FAQ", href: "/faq" },
        { title: "Investor testimonials", desc: "What the managers who structured their entry with FEDPAWA say.", linkLabel: "Read testimonials", href: "/temoignages" },
        { title: "Transparent pricing", desc: "Detailed quote before any commitment, monthly reporting included.", linkLabel: "See plans", href: "/nos-services#grille" },
        { title: "Talk to an advisor", desc: "One single French- and English-speaking contact, reply within 24 h.", linkLabel: "Contact us", href: "/contact" },
      ],
    },
  },

  "pme-existante": {
    fr: {
      interlude: {
        kicker: "Logpom, Douala — Cameroun",
        title: "Vous dirigez. Nous tenons le socle administratif.",
        text: "Chaque déclaration en retard est une amende, chaque contrat improvisé un risque, chaque courrier perdu une occasion manquée. FEDPAWA audite votre socle, remet la fiscalité à plat, sécurise vos contrats et tient le calendrier — vous retrouvez le temps de diriger.",
        image: "/images/profils/interlude-pme.jpg",
        alt: "Un dirigeant de PME anime une réunion avec son équipe",
      },
      gallery: {
        title: "Voyez votre socle administratif en place",
        text: "L'adresse, le téléphone, la formation et les documents : le quotidien d'une PME pilotée avec FEDPAWA.",
        note: "Agence FEDPAWA, Logpom — Douala. L'audit de socle initial est gratuit et sans engagement.",
        items: [
          { src: "/images/profils/formation-equipe.jpg", alt: "Session de formation pour l'équipe d'une PME cliente", caption: "Vos équipes formées", sub: "Obligations fiscales, facturation, contrats : vos collaborateurs savent quoi faire et quand." },
          { src: "/images/profils/poste-travail.jpg", alt: "Le poste de travail téléphonique dédié et le courrier numérisé des PME clientes", caption: "Téléphone dédié et courrier numérisé", sub: "Chaque appel noté, chaque courrier numérisé et visible dans votre espace client le jour même." },
          { src: "/images/profils/salle-reunion.jpg", alt: "La salle de réunion utilisée par les PME clientes pour leurs rendez-vous", caption: "Vos réunions clients à Logpom", sub: "Recevez clients, banques et fournisseurs dans une vraie salle de réunion, 4 h par mois incluses." },
        ],
      },
      qualification: {
        kicker: "Audit & donneurs d'ordre",
        title: "Prêt pour les audits, les banques et les donneurs d'ordre",
        text: "Avant de vous confier un marché, un financement ou une certification, votre conformité est auditée. Le socle piloté par FEDPAWA répond aux exigences les plus courantes :",
        checklist: [
          "Déclarations mensuelles et annuelles à jour, calendrier tenu sans retard",
          "Attestations fiscales délivrées à la demande",
          "Contrats clients et fournisseurs relus ou rédigés par nos équipes",
          "Adresse commerciale avec attestation acceptée par les banques",
          "Espace client : chaque document classé, daté et retrouvable",
        ],
        subsectionTitle: "Un donneur d'ordre exige une conformité documentaire ?",
        subsectionText:
          "Appels d'offres, certifications, financements bancaires : la première étape est un état des lieux exact. L'audit de socle initial, gratuit, dresse la liste de vos écarts de conformité et propose un plan chiffré en trois priorités — la plupart des PME sont remises à niveau en moins de six semaines.",
        note: "Les certifications sectorielles (ISO, agréments techniques) sont délivrées par des organismes certificateurs — nous préparons le dossier documentaire, l'organisme délivre la certification.",
      },
      faqLocal: [
        {
          q: "Combien coûte la domiciliation d'une PME à Douala ?",
          a: "Trois packs nationaux : Essential à 25 000 FCFA par mois (adresse commerciale à Logpom, courrier scanné et notifié, 6 h de bureau privé), Business à 45 000 FCFA par mois (réexpédition physique mensuelle et 10 h de bureau privé) et Premium à 75 000 FCFA par mois (réexpédition instantanée, réceptionniste bilingue dédiée et 15 h de bureau privé). Sans frais d'installation. L'audit de socle initial et le devis détaillé sont gratuits. Tarifs = frais de service FEDPAWA, hors frais administratifs.",
        },
        {
          q: "Qui fait appel à FEDPAWA pour son socle PME ?",
          a: "34 PME pilotent leur socle administratif avec FEDPAWA : BTP, restauration, logistique, distribution, services professionnels. Le point commun : des obligations fiscales et contractuelles qui dépassent la capacité interne. Depuis 18 mois en moyenne, aucune déclaration en retard chez nos clients PME.",
        },
        {
          q: "FEDPAWA remplace-t-elle mon comptable ?",
          a: "Nous travaillons avec lui ou prenons la main. FEDPAWA tient le calendrier déclaratif, prépare les déclarations et remet les justificatifs ; votre comptable garde la comptabilité analytique s'il la maîtrise déjà. Beaucoup de clients PME nous confient la tenue complète : tenue comptable, déclarations et assistance en cas de contrôle.",
        },
      ],
      resources: [
        { title: "Guide : reprendre le contrôle fiscal", desc: "Rattrapage, calendrier déclaratif et relations avec l'administration, expliqués pas à pas.", linkLabel: "Lire le guide", href: "/nos-services#fiscalite" },
        { title: "Contrats types pour PME", desc: "Clients, fournisseurs, salariés : les modèles que nos équipes rédigent et relisent.", linkLabel: "Lire le guide", href: "/nos-services#contrats" },
        { title: "La domiciliation Business en détail", desc: "Téléphone dédié, salle de réunion, attestation bancaire : le fonctionnement complet.", linkLabel: "Lire le guide", href: "/nos-services#domiciliation" },
        { title: "Étude de cas : une PME de BTP remise en conformité", desc: "Régularisée en 5 semaines, zéro pénalité depuis 18 mois, trois contrats gagnés.", linkLabel: "Lire l'étude de cas", href: "/temoignages#etude-pme" },
        { title: "Questions fréquentes", desc: "Des réponses sur nos services, nos formules et le fonctionnement de FEDPAWA.", linkLabel: "Voir la FAQ", href: "/faq" },
        { title: "Témoignages de dirigeants de PME", desc: "Ce que disent les dirigeants qui ont délégué leur socle administratif.", linkLabel: "Lire les témoignages", href: "/temoignages" },
        { title: "Tarifs transparents", desc: "Devis détaillé avant tout engagement, audit initial gratuit.", linkLabel: "Voir les formules", href: "/nos-services#grille" },
        { title: "Parler à un conseiller", desc: "Un interlocuteur unique, un point mensuel écrit, une réponse le jour même.", linkLabel: "Nous contacter", href: "/contact" },
      ],
    },
    en: {
      interlude: {
        kicker: "Logpom, Douala — Cameroon",
        title: "You manage. We hold the administrative foundation.",
        text: "Every late filing is a penalty, every improvised contract a risk, every lost letter a missed opportunity. FEDPAWA audits your foundation, flattens your tax position, secures your contracts and holds the calendar — you get your management time back.",
        image: "/images/profils/interlude-pme.jpg",
        alt: "An SME manager leads a meeting with their team",
      },
      gallery: {
        title: "See your administrative foundation in place",
        text: "The address, the phone line, the training and the documents: the day-to-day of an SME run with FEDPAWA.",
        note: "FEDPAWA agency, Logpom — Douala. The initial foundation audit is free and with no commitment.",
        items: [
          { src: "/images/profils/formation-equipe.jpg", alt: "Training session for a client SME's team", caption: "Your teams trained", sub: "Tax obligations, invoicing, contracts: your staff know what to do and when." },
          { src: "/images/profils/poste-travail.jpg", alt: "The dedicated phone workstation and digitised mail of client SMEs", caption: "Dedicated phone and digitised mail", sub: "Every call logged, every letter digitised and visible in your client area the same day." },
          { src: "/images/profils/salle-reunion.jpg", alt: "The meeting room used by client SMEs for their appointments", caption: "Your client meetings in Logpom", sub: "Welcome clients, banks and suppliers in a real meeting room, 4 h per month included." },
        ],
      },
      qualification: {
        kicker: "Audit & contracting authorities",
        title: "Ready for audits, banks and contracting authorities",
        text: "Before awarding you a contract, a financing or a certification, your compliance gets audited. The FEDPAWA-run foundation answers the most common requirements:",
        checklist: [
          "Monthly and annual filings up to date, calendar held without delay",
          "Tax certificates issued on demand",
          "Customer and supplier contracts reviewed or drafted by our teams",
          "Business address with a bank-accepted certificate",
          "Client area: every document classified, dated and findable",
        ],
        subsectionTitle: "A contracting authority requires documentary compliance?",
        subsectionText:
          "Tenders, certifications, bank financing: the first step is an exact status review. The free initial foundation audit lists your compliance gaps and proposes a costed plan in three priorities — most SMEs are brought up to standard in less than six weeks.",
        note: "Sector certifications (ISO, technical licences) are issued by certification bodies — we prepare the documentary file, the body grants the certification.",
      },
      faqLocal: [
        {
          q: "How much does domiciliation for an SME in Douala cost?",
          a: "Three national packs: Essential at 25,000 FCFA per month (business address in Logpom, scanned and notified mail, 6 h of private office), Business at 45,000 FCFA per month (monthly physical forwarding and 10 h of private office) and Premium at 75,000 FCFA per month (instant forwarding, dedicated bilingual receptionist and 15 h of private office). No setup fee. The initial foundation audit and the detailed quote are free. Rates are FEDPAWA service fees, administrative costs not included.",
        },
        {
          q: "Who relies on FEDPAWA for their SME foundation?",
          a: "34 SMEs run their administrative foundation with FEDPAWA: construction, catering, logistics, distribution, professional services. The common point: tax and contractual obligations beyond internal capacity. For 18 months on average, not a single late filing among our SME clients.",
        },
        {
          q: "Does FEDPAWA replace my accountant?",
          a: "We work with them or take over. FEDPAWA holds the filing calendar, prepares the declarations and provides the justifications; your accountant keeps the management accounting if they already handle it well. Many SME clients hand us the full bookkeeping: accounting, declarations and audit assistance.",
        },
      ],
      resources: [
        { title: "Guide: taking back tax control", desc: "Catch-up, filing calendar and relations with the administration, step by step.", linkLabel: "Read the guide", href: "/nos-services#fiscalite" },
        { title: "Standard contracts for SMEs", desc: "Customers, suppliers, employees: the templates our teams draft and review.", linkLabel: "Read the guide", href: "/nos-services#contrats" },
        { title: "Business domiciliation in detail", desc: "Dedicated phone, meeting room, bank certificate: how it fully works.", linkLabel: "Read the guide", href: "/nos-services#domiciliation" },
        { title: "Case study: a construction SME back in compliance", desc: "Regularised in 5 weeks, zero penalties for 18 months, three contracts won.", linkLabel: "Read the case study", href: "/temoignages#etude-pme" },
        { title: "Common questions", desc: "Answers about our services, plans and how FEDPAWA works.", linkLabel: "View FAQ", href: "/faq" },
        { title: "SME managers' testimonials", desc: "What the managers who delegated their foundation say.", linkLabel: "Read testimonials", href: "/temoignages" },
        { title: "Transparent pricing", desc: "Detailed quote before any commitment, free initial audit.", linkLabel: "See plans", href: "/nos-services#grille" },
        { title: "Talk to an advisor", desc: "One single contact, a written monthly report, same-day answers.", linkLabel: "Contact us", href: "/contact" },
      ],
    },
  },
};

export function getProfileMedia(slug, locale) {
  return profileMedia[slug]?.[locale === "en" ? "en" : "fr"] || null;
}
