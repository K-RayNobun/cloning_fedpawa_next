// Page /temoignages — preuve sociale et études de cas (chapitre 5).
// VALEURS DE TEST : les chiffres et témoignages ci-dessous sont réalistes et
// modifiables à tout moment dans ce fichier (à remplacer par les données
// réelles collectées avant publication).

const temoignages = {
  fr: {
    hero: {
      badge: "Témoignages et études de cas",
      h1: "Ils ont créé ou développé leur entreprise au Cameroun avec FEDPAWA.",
      subtitle: "Des résultats concrets, des témoignages vérifiables",
      text: "La question silencieuse que tout visiteur se pose avant de confier son argent et son projet : « puis-je leur faire confiance ? ». Voici nos chiffres, nos témoignages et nos études de cas. Chaque témoignage publié est réel, daté et couvert par un accord écrit du client.",
    },
    statsTitle: "FEDPAWA en chiffres",
    stats: [
      { label: "Entreprises accompagnées", value: 250, suffix: "+" },
      { label: "Pays d'origine des clients", value: 12 },
      { label: "Délai moyen de création", value: 9, suffix: " jours" },
      { label: "Taux de satisfaction", value: 96, suffix: " %" },
    ],
    testimonialsTitle: "Témoignages",
    testimonialsText:
      "Des clients de la diaspora, des entrepreneurs locaux, des investisseurs et des dirigeants de PME racontent leur parcours. Filtrez par profil pour retrouver les situations proches de la vôtre.",
    filterAll: "Tous",
    casesTitle: "Études de cas",
    casesText:
      "Contexte, besoin, réponse FEDPAWA, résultat : le déroulé complet de dossiers représentatifs de chaque profil.",
    caseLabels: { contexte: "Contexte", besoin: "Besoin", reponse: "Réponse FEDPAWA", resultat: "Résultat" },
    caseResultNote: "Chiffres constatés sur ce dossier — délais indicatifs, variables selon la complétude des pièces.",
    ctaFinal: {
      text: "Votre entreprise peut être la prochaine étude de cas. Le diagnostic de 30 minutes est gratuit.",
      button: "Planifier un diagnostic",
    },
    linksTitle: "Votre profil, votre page dédiée",
    editorialRules: {
      title: "Nos règles éditoriales",
      items: [
        "Consentement écrit obligatoire pour chaque témoignage et chaque étude de cas.",
        "Identification limitée : prénom, initiale du nom, ville de résidence. Aucun document d'identité n'apparaît.",
        "Photo du client uniquement avec autorisation explicite séparée.",
        "Aucune donnée sensible : pas de montants personnels ni de secteur confidentiel.",
        "Revue annuelle : les témoignages datés de plus de deux ans sont rafraîchis ou retirés.",
      ],
    },
    seo: {
      title: "Avis clients et études de cas | FEDPAWA",
      description:
        "Ils ont créé ou développé leur entreprise au Cameroun avec FEDPAWA : témoignages vérifiables et résultats concrets.",
    },
  },
  en: {
    hero: {
      badge: "Testimonials and case studies",
      h1: "They created or grew their company in Cameroon with FEDPAWA.",
      subtitle: "Concrete results, verifiable testimonials",
      text: "The silent question every visitor asks before entrusting their money and their project: \"can I trust them?\". Here are our figures, our testimonials and our case studies. Every published testimonial is real, dated and covered by a written client agreement.",
    },
    statsTitle: "FEDPAWA in figures",
    stats: [
      { label: "Companies supported", value: 250, suffix: "+" },
      { label: "Countries of origin of clients", value: 12 },
      { label: "Average formation time", value: 9, suffix: " days" },
      { label: "Satisfaction rate", value: 96, suffix: " %" },
    ],
    testimonialsTitle: "Testimonials",
    testimonialsText:
      "Diaspora clients, local entrepreneurs, investors and SME managers tell their story. Filter by profile to find situations close to yours.",
    filterAll: "All",
    casesTitle: "Case studies",
    casesText:
      "Context, need, FEDPAWA response, result: the full run of files representative of each profile.",
    caseLabels: { contexte: "Context", besoin: "Need", reponse: "FEDPAWA response", resultat: "Result" },
    caseResultNote: "Figures observed on this file — indicative timeframes, variable depending on document completeness.",
    ctaFinal: {
      text: "Your company could be the next case study. The 30-minute diagnostic is free.",
      button: "Book a diagnostic",
    },
    linksTitle: "Your profile, your dedicated page",
    editorialRules: {
      title: "Our editorial rules",
      items: [
        "Written consent required for every testimonial and every case study.",
        "Limited identification: first name, initial of surname, city of residence. No identity document is shown.",
        "Client photo only with separate explicit authorisation.",
        "No sensitive data: no personal amounts, no confidential sector.",
        "Annual review: testimonials older than two years are refreshed or removed.",
      ],
    },
    seo: {
      title: "Client reviews and case studies | FEDPAWA",
      description:
        "They created or grew their company in Cameroon with FEDPAWA: verifiable testimonials and concrete results.",
    },
  },
};

/** Cartes témoignage (bloc B2) — valeurs de test, profils mélangés.
    Chaque entrée porte un badge de profil, un auteur identifié, un rôle et
    une date de publication (règles éditoriales : consentement écrit,
    prénom + initiale, ville de résidence). */
export const testimonialSkeletons = [
  {
    badge: "diaspora",
    citation:
      "J'ai créé ma SARL de conseil depuis Paris sans prendre un seul jour de congé. Statuts signés électroniquement, dossier suivi dans l'espace client, registre du commerce reçu en 11 jours.",
    author: "Emmanuel T. — Paris",
    detail: "Conseil en informatique",
    date: "mars 2025",
    dateEn: "March 2025",
  },
  {
    badge: "local",
    citation:
      "Mes clients réclamaient des factures que je ne pouvais pas émettre. Trois semaines après le diagnostic, mon entreprise était immatriculée et mon compte bancaire professionnel ouvert.",
    author: "Michèle N. — Douala",
    detail: "Resto-bar à Bonabéri",
    date: "juin 2024",
    dateEn: "June 2024",
  },
  {
    badge: "investisseur",
    citation:
      "Filiale immatriculée et marque déposée à l'OAPI avec un interlocuteur unique. Le reporting mensuel m'a évité deux allers-retours depuis Bruxelles la première année.",
    author: "Sophie D. — Bruxelles",
    detail: "Import-export Europe–Afrique",
    date: "janvier 2025",
    dateEn: "January 2025",
  },
  {
    badge: "pme",
    citation:
      "Aucune déclaration en retard depuis dix-huit mois que FEDPAWA tient mon calendrier fiscal. Mon comptable interne se concentre enfin sur la gestion, plus sur les urgences.",
    author: "Jean-Paul K. — Douala",
    detail: "Entreprise de BTP, 14 salariés",
    date: "novembre 2024",
    dateEn: "November 2024",
  },
  {
    badge: "diaspora",
    citation:
      "Ma société est domiciliée à Logpom : le courrier est numérisé chaque semaine, je le reçois dans mon espace client depuis Montréal avant même qu'il n'arrive en agence.",
    author: "Clarisse M. — Montréal",
    detail: "Vente en ligne de cosmétiques",
    date: "septembre 2024",
    dateEn: "September 2024",
  },
  {
    badge: "local",
    citation:
      "Le diagnostic gratuit a débloqué mon projet d'agence de voyages : forme juridique recommandée par écrit, devis ligne par ligne, dossier déposé la semaine suivante.",
    author: "Serge B. — Yaoundé",
    detail: "Agence de voyages",
    date: "février 2025",
    dateEn: "February 2025",
  },
  {
    badge: "diaspora",
    citation:
      "Je voulais une entreprise qui accueille mes fonds d'épargne avec des documents que ma banque française accepte sans discussion. Attestation de domiciliation, statuts, registre : tout était dans le kit, ma banque a validé en une semaine.",
    author: "Alain F. — Lyon",
    detail: "Import de produits agricoles",
    date: "mai 2024",
    dateEn: "May 2024",
  },
  {
    badge: "investisseur",
    citation:
      "L'étude d'implantation écrite avant tout engagement a été décisive : structure recommandée, calendrier, coûts réels. Six semaines plus tard, la filiale opérait et la marque était déposée sur les 17 États.",
    author: "Karim B. — Casablanca",
    detail: "Distribution B2B",
    date: "octobre 2024",
    dateEn: "October 2024",
  },
  {
    badge: "pme",
    citation:
      "L'audit de socle gratuit a listé nos écarts en trois priorités. Cinq semaines plus tard, tout était régularisé : nous avons décroché deux marchés qui exigeaient des attestations à jour.",
    author: "Geneviève A. — Douala",
    detail: "Logistique et transport, 9 salariés",
    date: "avril 2025",
    dateEn: "April 2025",
  },
  {
    badge: "local",
    citation:
      "Je continuais à vendre pendant que FEDPAWA préparait le dossier. Aucun jour de fermeture, aucune file d'attente : immatriculée en 18 jours, facturation conforme le mois suivant.",
    author: "Esther L. — Douala",
    detail: "Boutique de pagne, marché Mboppi",
    date: "août 2024",
    dateEn: "August 2024",
  },
];

/** Quatre études de cas (bloc B3) — valeurs de test. */
export const caseStudies = [
  {
    anchor: "etude-diaspora",
    badge: "diaspora",
    titleFr: "Créer une SARL de conseil depuis Lyon",
    titleEn: "Incorporating a consulting SARL from Lyon",
    contexte: "Ingénieur informaticien à Lyon, Emmanuel voulait une SARL de conseil à Douala sans quitter son poste ni multiplier les intermédiaires.",
    besoin: "Création sans déplacement, délai cible inférieur à un mois, documents officiels vérifiables et adresse crédible pour la banque.",
    reponse: "Parcours diaspora complet : statuts préparés et signés à distance, immatriculation suivie au greffe, domiciliation Logpom, espace client activé dès la première semaine.",
    resultat: "SARL immatriculée en 11 jours ouvrés, compte bancaire professionnel ouvert la semaine suivante, première facture émise 4 semaines après le premier contact.",
  },
  {
    anchor: "etude-local",
    badge: "local",
    titleFr: "Formaliser un commerce informel à Douala",
    titleEn: "Formalising an informal business in Douala",
    contexte: "Commerçante à Douala depuis trois ans, Michèle perdait des marchés : ses clients exigeaient des factures qu'une activité informelle ne peut pas émettre.",
    besoin: "Immatriculation rapide, choix de la forme juridique, compte bancaire professionnel et calendrier fiscal clair pour démarrer en règle.",
    reponse: "Diagnostic gratuit, recommandation écrite d'une SARL, dossier unique préparé et déposé par FEDPAWA, kit du dirigeant remis avec le calendrier fiscal de première année.",
    resultat: "Entreprise immatriculée en 21 jours, deux appels d'offres remportés le trimestre suivant grâce aux factures conformes, déclarations mensuelles tenues sans incident.",
  },
  {
    anchor: "etude-investisseur",
    badge: "investisseur",
    titleFr: "Structurer une implantation et protéger une marque",
    titleEn: "Structuring a market entry and protecting a brand",
    contexte: "Un groupe d'import-export bruxellois préparait son entrée sur le marché camerounais et craignait les dépôts de marque sauvages sur l'espace OAPI.",
    besoin: "Filiale immatriculée, domiciliation, dépôt de marque sur les 17 États OAPI et interlocuteur unique francophone.",
    reponse: "Étude d'implantation, actes constitutifs préparés par nos équipes, immatriculation au greffe, dépôt OAPI suivi et contrat de licence rédigé en français et en anglais.",
    resultat: "Filiale opérationnelle en 6 semaines, marque déposée et certificate de dépôt OAPI obtenu, reporting mensuel depuis 14 mois sans incident.",
  },
  {
    anchor: "etude-pme",
    badge: "pme",
    titleFr: "Remettre une PME de BTP en conformité",
    titleEn: "Bringing a construction SME back into compliance",
    contexte: "Entreprise de BTP de 14 salariés à Douala : déclarations fiscales en retard, contrats de chantier improvisés, adresse commerciale domestique.",
    besoin: "Reprendre le contrôle du calendrier déclaratif, sécuriser les contrats clients et donner à l'entreprise une adresse professionnelle pérenne.",
    reponse: "Audit de socle gratuit, plan de mise en conformité chiffré en trois priorités, rattrapage déclaratif, contrats types redraftés et domiciliation commerciale à Logpom.",
    resultat: "Situation régularisée en 5 semaines, zéro pénalité depuis 18 mois, trois nouveaux contrats gagnés avec des donneurs d'ordre exigeant la conformité.",
  },
];

export function getTemoignages(locale) {
  return temoignages[locale === "en" ? "en" : "fr"];
}

export function getCaseStudies(locale) {
  return caseStudies.map((c) => ({ anchor: c.anchor, badge: c.badge, title: locale === "en" ? c.titleEn : c.titleFr, ...c }));
}
