// ============================================================================
// FEDPAWA — Données des tutoriels (/tutoriels), FR + EN.
//
// Mandat 2026-12-30 : documentation pas à pas de la souscription aux 5
// services + création de compte, organisée en MICRO-TUTOS navigables sans
// changement d'URL (panneaux précédent/suivant), avec captures d'écran
// RÉELLES annotées (badges numérotés ①②③ posés aux coordonnées mesurées
// dans le DOM — scripts/capture_tutoriels.py + mesure_annotations.py).
//
// Sources des captures : public/assets/tutoriels/*.jpg (site réel, mock API,
// 1280×1500). Les mêmes captures servent aux deux locales (les libellés des
// formulaires et de l'écran de paiement sont actuellement en français dans
// le produit).
// ============================================================================

export interface Marqueur {
  /** Numéro affiché dans le badge (commence à 1). */
  num: number;
  /** Position du badge en % de la largeur de l'image. */
  x: number;
  /** Position du badge en % de la hauteur de l'image. */
  y: number;
}

export interface Legende {
  num: number;
  texte: string;
}

export interface CaptureDoc {
  src: string;
  alt: string;
  marqueurs?: Marqueur[];
  legendes: Legende[];
}

export interface BlocDoc {
  titre?: string;
  texte?: string;
  capture?: CaptureDoc;
  liste?: string[];
  /** Astuce mise en avant (encadré doré). */
  astuce?: string;
  note?: string;
  noteDoree?: string;
}

export interface MicroTuto {
  id: string;
  titre: string;
  duree: string;
  intro?: string;
  blocs: BlocDoc[];
}

export interface TutorielServiceDoc {
  slug: string;
  titre: string;
  sousTitre: string;
  icone: string;
  /** Formulaire réel en mode guidé (?tuto=1) — absent pour « compte ». */
  interactifHref?: string;
  microTutos: MicroTuto[];
}

const img = (name: string) => `/assets/tutoriels/${name}.jpg`;

/* Positions mesurées des éléments clés de chaque capture de paiement
   (scripts/capture_paiement_services.py → annotations_paiement.json,
   viewport 1280×1600). Format : [x%, y%] du centre de l'élément — les
   badges numérotés de CaptureAnnotee sont posés à ces coordonnées.
   Par service : la facture et les écrans diffèrent (hauteur de facture,
   position du bouton « Procéder au paiement »). */
const POS_PAIEMENT: Record<string, Array<[number, number]>> = {
  "paiement-facture--creation-entreprise": [[50.0, 64.7], [50.0, 94.5]],
  "paiement-facture--domiciliation": [[50.0, 63.2], [50.0, 87.1]],
  "paiement-facture--contrats": [[50.0, 58.9], [50.0, 82.9]],
  "paiement-facture--oapi": [[50.0, 64.7], [50.0, 94.5]],
  "paiement-facture--conseil-fiscal": [[50.0, 64.6], [50.0, 94.3]],

  "paiement-momo-rempli--creation-entreprise": [[50.0, 41.1], [50.0, 54.6]],
  "paiement-momo-rempli--domiciliation": [[50.0, 45.4], [50.0, 58.9]],
  "paiement-momo-rempli--contrats": [[50.0, 41.1], [50.0, 54.6]],
  "paiement-momo-rempli--oapi": [[50.0, 39.5], [50.0, 53.0]],
  "paiement-momo-rempli--conseil-fiscal": [[50.0, 41.1], [50.0, 54.6]],
  "paiement-momo-attente--creation-entreprise": [[50.0, 47.3]],
  "paiement-momo-attente--domiciliation": [[50.0, 51.6]],
  "paiement-momo-attente--contrats": [[50.0, 47.3]],
  "paiement-momo-attente--oapi": [[50.0, 47.3]],
  "paiement-momo-attente--conseil-fiscal": [[50.0, 47.3]],
  "paiement-momo-succes--creation-entreprise": [[50.0, 39.7]],
  "paiement-momo-succes--domiciliation": [[50.0, 44.0]],
  "paiement-momo-succes--contrats": [[50.0, 39.7]],
  "paiement-momo-succes--oapi": [[50.0, 39.7]],
  "paiement-momo-succes--conseil-fiscal": [[50.0, 39.7]],

  "paiement-virement-infos--creation-entreprise": [[62.9, 34.5]],
  "paiement-virement-infos--domiciliation": [[62.9, 38.7]],
  "paiement-virement-infos--contrats": [[62.9, 34.5]],
  "paiement-virement-infos--oapi": [[62.9, 32.9]],
  "paiement-virement-infos--conseil-fiscal": [[62.9, 34.5]],
  "paiement-virement-coordonnees--creation-entreprise": [[50.0, 48.0], [50.0, 70.0]],
  "paiement-virement-coordonnees--domiciliation": [[50.0, 52.3], [50.0, 74.3]],
  "paiement-virement-coordonnees--contrats": [[50.0, 48.0], [50.0, 70.0]],
  "paiement-virement-coordonnees--oapi": [[50.0, 46.4], [50.0, 68.4]],
  "paiement-virement-coordonnees--conseil-fiscal": [[50.0, 48.0], [50.0, 70.0]],
  "paiement-virement-attente--creation-entreprise": [[50.0, 60.1]],
  "paiement-virement-attente--domiciliation": [[50.0, 64.4]],
  "paiement-virement-attente--contrats": [[50.0, 60.1]],
  "paiement-virement-attente--oapi": [[50.0, 58.5]],
  "paiement-virement-attente--conseil-fiscal": [[50.0, 60.1]],

  "paiement-tranzak--creation-entreprise": [[50.0, 48.2]],
  "paiement-tranzak--domiciliation": [[50.0, 52.4]],
  "paiement-tranzak--contrats": [[50.0, 48.2]],
  "paiement-tranzak--oapi": [[50.0, 46.6]],
  "paiement-tranzak--conseil-fiscal": [[50.0, 48.2]],
};

/** Marqueurs d'une capture de paiement : positions mesurées si disponibles,
 * sinon repli sur les positions historiques passées en argument. */
function posPaiement(cle: string, defaut: Marqueur[]): Marqueur[] {
  const pts = POS_PAIEMENT[cle];
  if (!pts || pts.length === 0) return defaut;
  return pts.map(([x, y], i) => ({ num: i + 1, x, y }));
}


/* ------------------------------------------------------------------ */
/* Micro-tutos PAIEMENT (partagés par les 5 services)                 */
/* ------------------------------------------------------------------ */

function microTutosPaiementFR(serviceId: string, avecSignature: boolean): MicroTuto[] {
  const base: MicroTuto[] = [
    {
      id: "paiement-mobile-money",
      titre: "Payer par Mobile Money (MTN / Orange)",
      duree: "~3 min",
      intro:
        "Le mode de paiement par défaut. Vous recevez une demande de retrait sur votre téléphone, à valider avec votre code secret Mobile Money.",
      blocs: [
        {
          texte:
            "Après la validation du formulaire, l'écran de paiement s'ouvre : vérifiez d'abord la facture (montant, pack, détail tarifaire honoraires / frais administratifs), puis cliquez sur « Procéder au paiement ».",
          capture: {
            src: img(`paiement-facture--${serviceId}`),
            alt: "Facture détaillée avant paiement",
            marqueurs: posPaiement(`paiement-facture--${serviceId}`, [{ num: 1, x: 50, y: 42 }, { num: 2, x: 50, y: 88 }, ]),
            legendes: [
              { num: 1, texte: "La facture détaille le montant, le pack et la répartition honoraires FEDPAWA / frais administratifs officiels." },
              { num: 2, texte: "« Procéder au paiement » ouvre le choix du mode de règlement." },
            ],
          },
        },
        {
          titre: "Choisir Mobile Money et saisir votre numéro",
          texte:
            "Mobile Money est le mode par défaut. Saisissez le numéro qui servira à payer (MTN MoMo ou Orange Money — l'opérateur est détecté automatiquement), puis cliquez sur « Payer ».",
          capture: {
            src: img(`paiement-momo-rempli--${serviceId}`),
            alt: "Saisie du numéro Mobile Money",
            marqueurs: posPaiement(`paiement-momo-rempli--${serviceId}`, [{ num: 1, x: 50, y: 45 }, { num: 2, x: 50, y: 78 }, ]),
            legendes: [
              { num: 1, texte: "Le numéro Mobile Money (formats acceptés : +237 6 XX XX XX XX, 6 XX XX XX XX, 06 XX XX XX XX…). L'opérateur MTN ou Orange est détecté automatiquement." },
              { num: 2, texte: "Le bouton « Payer » envoie la demande de retrait au numéro saisi." },
            ],
          },
        },
        {
          titre: "Valider sur votre téléphone",
          texte:
            "Une demande de retrait arrive sur votre téléphone : validez-la avec votre code secret. La page suit automatiquement la confirmation (vérification toutes les 3 secondes) — c'est seulement APRÈS votre validation que le paiement est confirmé.",
          capture: {
            src: img(`paiement-momo-attente--${serviceId}`),
            alt: "Écran d'attente de confirmation Mobile Money",
            marqueurs: posPaiement(`paiement-momo-attente--${serviceId}`, [{ num: 1, x: 50, y: 45 }]),
            legendes: [
              { num: 1, texte: "Écran d'attente : « Paiement initié — en attente de confirmation ». Validez la demande sur votre téléphone ; si vous ne validez pas, le paiement reste en attente et vous pouvez revenir en arrière pour relancer." },
            ],
          },
        },
        {
          titre: "Paiement confirmé",
          texte:
            "Dès la confirmation, l'écran de réussite s'affiche" +
            (avecSignature
              ? ", puis l'étape de signature électronique s'ouvre pour la domiciliation."
              : ", puis votre service est activé : facture, contrat et suivi vous attendent dans votre Espace Client.") ,
          capture: {
            src: img(`paiement-momo-succes--${serviceId}`),
            alt: "Écran de paiement confirmé",
            marqueurs: posPaiement(`paiement-momo-succes--${serviceId}`, [{ num: 1, x: 50, y: 50 }]),
            legendes: [
              { num: 1, texte: "« Paiement effectué et vérifié » : le montant réglé est rappelé et la suite s'ouvre automatiquement." },
            ],
          },
        },
      ],
    },
    {
      id: "paiement-virement-manuel",
      titre: "Payer par virement bancaire (compte + preuve)",
      duree: "1 à 2 jours ouvrés",
      intro:
        "Le virement manuel : vous effectuez un virement vers le compte bancaire FEDPAWA, puis vous téléversez la preuve. Notre équipe la vérifie (quelques heures ouvrées) avant d'activer le service.",
      blocs: [
        {
          texte:
            "Sur l'écran de paiement, activez l'onglet « Virement bancaire », puis cliquez sur « Afficher les coordonnées bancaires ».",
          capture: {
            src: img(`paiement-virement-infos--${serviceId}`),
            alt: "Onglet virement bancaire",
            marqueurs: posPaiement(`paiement-virement-infos--${serviceId}`, [{ num: 1, x: 58, y: 42 }]),
            legendes: [
              { num: 1, texte: "Onglet « Virement bancaire », à droite de « Mobile Money »." },
            ],
          },
        },
        {
          titre: "Virement vers le compte FEDPAWA",
          texte:
            "Effectuez le virement du montant exact indiqué, en conservant la référence. Les coordonnées bancaires complètes (banque, titulaire, IBAN) s'affichent à l'étape suivante.",
          capture: {
            src: img(`paiement-virement-coordonnees--${serviceId}`),
            alt: "Coordonnées bancaires et formulaire de preuve",
            marqueurs: posPaiement(`paiement-virement-coordonnees--${serviceId}`, [{ num: 1, x: 50, y: 40 }, { num: 2, x: 50, y: 70 }, ]),
            legendes: [
              { num: 1, texte: "Coordonnées bancaires du bénéficiaire (copiez-les exactement lors du virement)." },
              { num: 2, texte: "Formulaire de preuve : titulaire du compte émetteur, banque d'origine, 4 derniers chiffres et référence du virement." },
            ],
          },
        },
        {
          titre: "Téléverser la preuve de virement",
          texte:
            "Joignez le reçu du virement (capture, avis de virement ou PDF) et envoyez. La page se met à jour automatiquement toutes les 10 secondes pendant la vérification.",
          capture: {
            src: img(`paiement-virement-attente--${serviceId}`),
            alt: "Preuve reçue, vérification en cours",
            marqueurs: posPaiement(`paiement-virement-attente--${serviceId}`, [{ num: 1, x: 50, y: 50 }]),
            legendes: [
              { num: 1, texte: "« Preuve reçue — vérification en cours » : le service est activé dès la validation par notre équipe (suivi automatique sur cette même page)." },
            ],
          },
          note: "En cas de preuve illisible ou de montant erroné, notre équipe rejette la preuve avec un motif : vous pouvez alors en déposer une nouvelle depuis le même écran.",
        },
      ],
    },
    {
      id: "paiement-virement-tranzak",
      titre: "Payer par virement bancaire en ligne (Tranzak)",
      duree: "immédiat",
      intro:
        "Le paiement bancaire en ligne via la plateforme sécurisée Tranzak : redirection vers la page de paiement, puis retour automatique une fois le règlement effectué.",
      blocs: [
        {
          texte:
            "Quand l'administrateur a activé le paiement bancaire en ligne, l'onglet « Virement bancaire » présente un bouton de règlement direct.",
          capture: {
            src: img(`paiement-tranzak--${serviceId}`),
            alt: "Bloc de paiement bancaire en ligne Tranzak",
            marqueurs: posPaiement(`paiement-tranzak--${serviceId}`, [{ num: 1, x: 50, y: 55 }]),
            legendes: [
              { num: 1, texte: "« Régler [montant] par virement bancaire ment bancaire » : vous êtes redirigé vers la page de paiement sécurisée Tranzak (carte bancaire ou virement), puis ramené automatiquement sur votre dossier." },
            ],
          },
          noteDoree:
            "Note : le paiement bancaire en ligne (Tranzak) peut être activé ou désactivé par FEDPAWA selon les périodes — dans ce cas, l'onglet Virement revient au mode « compte + preuve » ci-dessus.",
        },
      ],
    },
  ];
  return base;
}

function microTutosPaiementEN(serviceId: string): MicroTuto[] {
  return [
    {
      id: "paiement-mobile-money",
      titre: "Paying by Mobile Money (MTN / Orange)",
      duree: "~3 min",
      intro:
        "The default payment method. You receive a withdrawal request on your phone, to approve with your Mobile Money secret code.",
      blocs: [
        {
          texte:
            "After validating the form, the payment screen opens: first check the invoice (amount, pack, breakdown of FEDPAWA fees / official administrative costs), then click “Proceed to payment”.",
          capture: {
            src: img(`paiement-facture--${serviceId}`),
            alt: "Detailed invoice before payment",
            marqueurs: posPaiement(`paiement-facture--${serviceId}`, [{ num: 1, x: 50, y: 42 }, { num: 2, x: 50, y: 88 }, ]),
            legendes: [
              { num: 1, texte: "The invoice details the amount, the pack and the FEDPAWA fees / official administrative costs breakdown." },
              { num: 2, texte: "“Proceed to payment” opens the payment method selection." },
            ],
          },
        },
        {
          titre: "Choose Mobile Money and enter your number",
          texte:
            "Mobile Money is the default method. Enter the number that will pay (MTN MoMo or Orange Money — the operator is detected automatically), then click “Pay”.",
          capture: {
            src: img(`paiement-momo-rempli--${serviceId}`),
            alt: "Entering the Mobile Money number",
            marqueurs: posPaiement(`paiement-momo-rempli--${serviceId}`, [{ num: 1, x: 50, y: 45 }, { num: 2, x: 50, y: 78 }, ]),
            legendes: [
              { num: 1, texte: "The Mobile Money number (accepted formats: +237 6 XX XX XX XX, 6 XX XX XX XX…). MTN or Orange is detected automatically." },
              { num: 2, texte: "The “Pay” button sends the withdrawal request to the entered number." },
            ],
          },
        },
        {
          titre: "Approve on your phone",
          texte:
            "A withdrawal request arrives on your phone: approve it with your secret code. The page follows the confirmation automatically (checked every 3 seconds) — the payment is confirmed only AFTER your approval.",
          capture: {
            src: img(`paiement-momo-attente--${serviceId}`),
            alt: "Mobile Money confirmation pending screen",
            marqueurs: posPaiement(`paiement-momo-attente--${serviceId}`, [{ num: 1, x: 50, y: 45 }]),
            legendes: [
              { num: 1, texte: "Pending screen: “Payment initiated — awaiting confirmation”. Approve the request on your phone; until then you can go back and retry." },
            ],
          },
        },
        {
          titre: "Payment confirmed",
          texte:
            "Upon confirmation, the success screen appears, then your service is activated: invoice, contract and follow-up await you in your Client Area.",
          capture: {
            src: img(`paiement-momo-succes--${serviceId}`),
            alt: "Payment confirmed screen",
            marqueurs: posPaiement(`paiement-momo-succes--${serviceId}`, [{ num: 1, x: 50, y: 50 }]),
            legendes: [
              { num: 1, texte: "“Payment made and verified”: the paid amount is recalled and the next step opens automatically." },
            ],
          },
        },
      ],
    },
    {
      id: "paiement-virement-manuel",
      titre: "Paying by bank transfer (account + proof)",
      duree: "1–2 business days",
      intro:
        "Manual transfer: send the transfer to the FEDPAWA bank account, then upload the proof. Our team verifies it (within business hours) before activating the service.",
      blocs: [
        {
          texte:
            "On the payment screen, switch to the “Bank transfer” tab, then click “Show bank details”.",
          capture: {
            src: img(`paiement-virement-infos--${serviceId}`),
            alt: "Bank transfer tab",
            marqueurs: posPaiement(`paiement-virement-infos--${serviceId}`, [{ num: 1, x: 58, y: 42 }]),
            legendes: [
              { num: 1, texte: "The “Bank transfer” tab, to the right of “Mobile Money”." },
            ],
          },
        },
        {
          titre: "Transfer to the FEDPAWA account",
          texte:
            "Send the exact displayed amount, keeping the reference. The full bank details (bank, account holder, IBAN) are shown on the next step.",
          capture: {
            src: img(`paiement-virement-coordonnees--${serviceId}`),
            alt: "Bank details and proof form",
            marqueurs: posPaiement(`paiement-virement-coordonnees--${serviceId}`, [{ num: 1, x: 50, y: 40 }, { num: 2, x: 50, y: 70 }, ]),
            legendes: [
              { num: 1, texte: "Beneficiary bank details (copy them exactly for the transfer)." },
              { num: 2, texte: "Proof form: sender account holder, originating bank, last 4 digits and transfer reference." },
            ],
          },
        },
        {
          titre: "Upload the transfer proof",
          texte:
            "Attach the transfer receipt (screenshot, transfer advice or PDF) and send. The page refreshes automatically every 10 seconds during verification.",
          capture: {
            src: img(`paiement-virement-attente--${serviceId}`),
            alt: "Proof received, verification in progress",
            marqueurs: posPaiement(`paiement-virement-attente--${serviceId}`, [{ num: 1, x: 50, y: 50 }]),
            legendes: [
              { num: 1, texte: "“Proof received — verification in progress”: the service is activated as soon as our team validates it." },
            ],
          },
          note: "If the proof is unreadable or the amount is wrong, our team rejects it with a reason: you can then upload a new one from the same screen.",
        },
      ],
    },
    {
      id: "paiement-virement-tranzak",
      titre: "Paying by online bank transfer (Tranzak)",
      duree: "immediate",
      intro:
        "Online bank payment via the secure Tranzak platform: you are redirected to the payment page, then brought back automatically once the transfer is done.",
      blocs: [
        {
          texte:
            "When the administrator has enabled online bank payment, the “Bank transfer” tab offers a direct payment button.",
          capture: {
            src: img(`paiement-tranzak--${serviceId}`),
            alt: "Tranzak online bank payment block",
            marqueurs: posPaiement(`paiement-tranzak--${serviceId}`, [{ num: 1, x: 50, y: 55 }]),
            legendes: [
              { num: 1, texte: "“Pay [amount] by bank transfer”: you are redirected to the secure Tranzak payment page (bank card or transfer), then brought back automatically to your file." },
            ],
          },
          noteDoree:
            "Note: online bank payment (Tranzak) can be enabled or disabled by FEDPAWA depending on the period — in that case the Transfer tab reverts to the “account + proof” mode above.",
        },
      ],
    },
  ];
}

/* ------------------------------------------------------------------ */
/* Micro-tuto commun « accès au formulaire »                          */
/* ------------------------------------------------------------------ */

function microTutoAccesFR(slug: string, titreService: string, souscriptionPath: string): MicroTuto {
  return {
    id: "acces",
    titre: "De la page d'accueil au formulaire",
    duree: "~1 min",
    intro: `Comment atteindre le formulaire de souscription du service « ${titreService} » en trois clics.`,
    blocs: [
      {
        texte:
          "Depuis la page d'accueil, ouvrez le menu « Nos services » dans la barre de navigation : les cinq services FEDPAWA y sont listés. Vous pouvez aussi descendre sur la page « Nos services ».",
        capture: {
          src: img("accueil"),
          alt: "Page d'accueil et menu Nos services",
          marqueurs: [
            { num: 1, x: 31, y: 13 },
            { num: 2, x: 17, y: 56 },
          ],
          legendes: [
            { num: 1, texte: "Menu « Nos services » : les cinq services (domiciliation, création d'entreprise, fiscalité, OAPI, contrats) mènent chacun à sa page dédiée." },
            { num: 2, texte: "Depuis l'accueil, le bouton principal propose aussi le service phare ; la page « Nos services » liste tout." },
          ],
        },
      },
      {
        titre: "Choisir le service",
        texte: `Sur la page « Nos services », cliquez sur la carte du service ${titreService} pour ouvrir sa page dédiée (présentation, tarifs, conditions).`,
        capture: {
          src: img("nos-services"),
          alt: "Page Nos services avec les cartes",
          marqueurs: [{ num: 1, x: 50, y: 45 }],
          legendes: [
            { num: 1, texte: "Chaque carte de service ouvre la page dédiée : présentation détaillée, grille tarifaire et bouton de souscription." },
          ],
        },
      },
      {
        titre: "Lancer la souscription",
        texte:
          `Sur la page du service ${titreService}, cliquez sur le bouton « Souscrire maintenant » : le formulaire sécurisé s'ouvre. ` +
          "Un compte avec e-mail vérifié est nécessaire — si vous n'en avez pas encore, suivez d'abord le tutoriel « Créer son compte ».",
        capture: {
          src: img(`page-${slug}`),
          alt: `Page du service ${titreService}`,
          marqueurs: [{ num: 1, x: 50, y: 62 }],
          legendes: [
            { num: 1, texte: "Bouton « Souscrire maintenant » : il ouvre le formulaire en ligne (" + souscriptionPath + ")." },
          ],
        },
      },
    ],
  };
}

function microTutoAccesEN(slug: string, titreService: string, souscriptionPath: string): MicroTuto {
  return {
    id: "acces",
    titre: "From the homepage to the form",
    duree: "~1 min",
    intro: `How to reach the “${titreService}” subscription form in three clicks.`,
    blocs: [
      {
        texte:
          "From the homepage, open the “Our services” menu in the navigation bar: the five FEDPAWA services are listed. You can also browse the “Our services” page.",
        capture: {
          src: img("accueil"),
          alt: "Homepage and Our services menu",
          marqueurs: [
            { num: 1, x: 31, y: 13 },
            { num: 2, x: 17, y: 56 },
          ],
          legendes: [
            { num: 1, texte: "“Our services” menu: the five services (business address, incorporation, tax, OAPI, contracts) each lead to their dedicated page." },
            { num: 2, texte: "From the homepage, the main button also highlights the flagship service; the “Our services” page lists everything." },
          ],
        },
      },
      {
        titre: "Choose the service",
        texte: `On the “Our services” page, click the ${titreService} card to open its dedicated page (presentation, pricing, terms).`,
        capture: {
          src: img("nos-services"),
          alt: "Our services page with cards",
          marqueurs: [{ num: 1, x: 50, y: 45 }],
          legendes: [
            { num: 1, texte: "Each service card opens the dedicated page: full presentation, price grid and subscription button." },
          ],
        },
      },
      {
        titre: "Start the subscription",
        texte:
          `On the ${titreService} page, click “Subscribe now”: the secure form opens. ` +
          "A verified account is required — if you don't have one yet, follow the “Create your account” tutorial first.",
        capture: {
          src: img(`page-${slug}`),
          alt: `${titreService} service page`,
          marqueurs: [{ num: 1, x: 50, y: 62 }],
          legendes: [
            { num: 1, texte: "“Subscribe now” button: it opens the online form (" + souscriptionPath + ")." },
          ],
        },
      },
    ],
  };
}

/* ------------------------------------------------------------------ */
/* Micro-tuto « formulaire » (par service, coordonnées mesurées)       */
/* ------------------------------------------------------------------ */

interface EtapeDoc {
  titre: string;
  texte: string;
  astuce?: string;
}

function microTutoFormulaireFR(slug: string, etapes: EtapeDoc[]): MicroTuto {
  return {
    id: "formulaire",
    titre: "Le formulaire, étape par étape (phase 1)",
    duree: `${etapes.length} étapes · ~10 min`,
    intro:
      "Le formulaire guide la constitution de votre dossier. Renseignez chaque étape puis cliquez sur « Suivant → » ; vos réponses sont sauvegardées automatiquement (reprise possible à tout moment).",
    blocs: etapes.map((e, i) => ({
      titre: `Étape ${i + 1} — ${e.titre}`,
      texte: e.texte,
      astuce: e.astuce,
      capture: {
        src: img(`form-${slug}-etape${i + 1}`),
        alt: `Étape ${i + 1} du formulaire ${slug}`,
        marqueurs: [
          { num: 1, x: 50, y: 14 },
          { num: 2, x: 50, y: 42 },
          { num: 3, x: 38, y: 78 },
        ],
        legendes: [
          { num: 1, texte: "Le fil d'étapes indique votre progression : l'étape active est mise en avant." },
          { num: 2, texte: `« ${e.titre} » : la section active à remplir.` },
          { num: 3, texte: "« Suivant → » valide l'étape (les champs obligatoires sont vérifiés au passage)." },
        ],
      },
    })),
  };
}

function microTutoFormulaireEN(slug: string, etapes: EtapeDoc[]): MicroTuto {
  return {
    id: "formulaire",
    titre: "The form, step by step (phase 1)",
    duree: `${etapes.length} steps · ~10 min`,
    intro:
      "The form guides you through building your file. Fill in each step then click “Next →”; your answers are saved automatically (you can resume at any time).",
    blocs: etapes.map((e, i) => ({
      titre: `Step ${i + 1} — ${e.titre}`,
      texte: e.texte,
      astuce: e.astuce,
      capture: {
        src: img(`form-${slug}-etape${i + 1}`),
        alt: `Step ${i + 1} of the ${slug} form`,
        marqueurs: [
          { num: 1, x: 50, y: 14 },
          { num: 2, x: 50, y: 42 },
          { num: 3, x: 38, y: 78 },
        ],
        legendes: [
          { num: 1, texte: "The step tracker shows your progress: the active step is highlighted." },
          { num: 2, texte: `“${e.titre}”: the active section to fill in.` },
          { num: 3, texte: "“Next →” validates the step (required fields are checked as you go)." },
        ],
      },
    })),
  };
}

/* ------------------------------------------------------------------ */
/* Micro-tutos phase 2 spécifiques                                    */
/* ------------------------------------------------------------------ */

function microTutoApercuFR(): MicroTuto {
  return {
    id: "apercu-contrat",
    titre: "L'aperçu du contrat (lecture obligatoire 30 s)",
    duree: "30 s minimum",
    intro:
      "Pour la domiciliation, votre contrat est généré : le lire attentivement est obligatoire. Un délai minimum de 30 secondes accompagne cette lecture avant de pouvoir continuer.",
    blocs: [
      {
        texte:
          "L'aperçu du contrat s'affiche : dénomination, pack, prix, coordonnées. Vous pouvez le télécharger pour l'étudier hors ligne.",
        capture: {
          src: img("apercu-contrat"),
          alt: "Aperçu du contrat de domiciliation",
          marqueurs: [
            { num: 1, x: 50, y: 40 },
            { num: 2, x: 50, y: 90 },
          ],
          legendes: [
            { num: 1, texte: "Le contrat de domiciliation : vérifiez la dénomination, le pack, la périodicité et le prix." },
            { num: 2, texte: "Le décompte de 30 secondes : le bouton « Poursuivre vers le paiement » s'active à son terme — prenez le temps de tout vérifier." },
          ],
        },
      },
      {
        texte:
          "À la fin du décompte, cliquez sur « Poursuivre vers le paiement » : l'étape de paiement s'ouvre (voir les micro-tutos de paiement).",
      },
    ],
  };
}

function microTutoApercuEN(): MicroTuto {
  return {
    id: "apercu-contrat",
    titre: "The contract preview (30 s mandatory reading)",
    duree: "30 s minimum",
    intro:
      "For the business address service, your contract is generated: reading it carefully is mandatory. A 30-second minimum accompanies this reading before continuing.",
    blocs: [
      {
        texte:
          "The contract preview is displayed: name, pack, price, contact details. You can download it to study offline.",
        capture: {
          src: img("apercu-contrat"),
          alt: "Business address contract preview",
          marqueurs: [
            { num: 1, x: 50, y: 40 },
            { num: 2, x: 50, y: 90 },
          ],
          legendes: [
            { num: 1, texte: "The business address contract: check the name, pack, periodicity and price." },
            { num: 2, texte: "The 30-second countdown: the “Proceed to payment” button activates at its end — take time to check everything." },
          ],
        },
      },
      {
        texte:
          "At the end of the countdown, click “Proceed to payment”: the payment step opens (see the payment micro-tutorials).",
      },
    ],
  };
}

function microTutoSignatureFR(): MicroTuto {
  return {
    id: "signature",
    titre: "La signature électronique du contrat",
    duree: "~2 min",
    intro:
      "Après confirmation du paiement, signez votre contrat directement en ligne : dessinez votre signature, validez, et le contrat scellé vous est envoyé par e-mail.",
    blocs: [
      {
        texte:
          "Le bouton « Procéder à la signature » s'affiche dès que le paiement est confirmé. La zone de signature s'ouvre : dessinez votre signature à la souris ou au doigt.",
        capture: {
          src: img("signature-canvas"),
          alt: "Zone de signature électronique",
          marqueurs: [{ num: 1, x: 50, y: 55 }],
          legendes: [
            { num: 1, texte: "Le canevas de signature : dessinez votre signature comme sur un documents papier (un trait suffit pour activer les boutons)." },
          ],
        },
      },
      {
        titre: "Valider en deux temps",
        texte:
          "Cliquez d'abord sur « Valider la signature » (canevas) — la signature est capturée — puis sur « Valider ma signature » (formulaire) pour sceller le contrat.",
        capture: {
          src: img("signature-capturee"),
          alt: "Signature capturée, prête à être validée",
          marqueurs: [{ num: 1, x: 50, y: 75 }],
          legendes: [
            { num: 1, texte: "« ✓ Signature capturée. Vous pouvez valider votre signature. » puis le bouton « Valider ma signature » scelle définitivement le contrat." },
          ],
        },
      },
      {
        titre: "Contrat scellé",
        texte:
          "Le contrat signé vous est envoyé par e-mail et disponible dans votre Espace Client (onglet Contrats), avec votre facture et votre service activé.",
        capture: {
          src: img("signature-felicitations"),
          alt: "Signature enregistrée, ouverture de l'espace client",
          marqueurs: [{ num: 1, x: 50, y: 50 }],
          legendes: [
            { num: 1, texte: "« Signature enregistrée — ouverture de votre espace client… » : contrat signé, facture et service vous y attendent." },
          ],
        },
      },
    ],
  };
}

function microTutoSignatureEN(): MicroTuto {
  return {
    id: "signature",
    titre: "The electronic contract signature",
    duree: "~2 min",
    intro:
      "After payment confirmation, sign your contract directly online: draw your signature, validate, and the sealed contract is sent to you by e-mail.",
    blocs: [
      {
        texte:
          "The “Proceed to signature” button appears as soon as payment is confirmed. The signature area opens: draw your signature with the mouse or your finger.",
        capture: {
          src: img("signature-canvas"),
          alt: "Electronic signature area",
          marqueurs: [{ num: 1, x: 50, y: 55 }],
          legendes: [
            { num: 1, texte: "The signature canvas: draw your signature as on paper (a single stroke activates the buttons)." },
          ],
        },
      },
      {
        titre: "Validate in two steps",
        texte:
          "First click “Validate the signature” (canvas) — the signature is captured — then “Validate my signature” (form) to seal the contract.",
        capture: {
          src: img("signature-capturee"),
          alt: "Signature captured, ready to validate",
          marqueurs: [{ num: 1, x: 50, y: 75 }],
          legendes: [
            { num: 1, texte: "“✓ Signature captured. You can validate your signature.” then the “Validate my signature” button seals the contract." },
          ],
        },
      },
      {
        titre: "Contract sealed",
        texte:
          "The signed contract is sent to you by e-mail and available in your Client Area (Contracts tab), along with your invoice and activated service.",
        capture: {
          src: img("signature-felicitations"),
          alt: "Signature recorded, opening the client area",
          marqueurs: [{ num: 1, x: 50, y: 50 }],
          legendes: [
            { num: 1, texte: "“Signature recorded — opening your client area…”: signed contract, invoice and service await you." },
          ],
        },
      },
    ],
  };
}

/* ------------------------------------------------------------------ */
/* Étapes des formulaires, par service                                 */
/* ------------------------------------------------------------------ */

const ETAPES_FR: Record<string, EtapeDoc[]> = {
  "creation-entreprise": [
    { titre: "Situation de l'entreprise", texte: "Dénomination sociale, forme juridique (SARL, SARLU, SAS, SA…), secteur d'activité et description.", astuce: "SARL / SARLU = acte sous seing privé (forfait) ; SA / SAS = acte notarié : le dossier passera sur devis personnalisé." },
    { titre: "Capital et apports", texte: "Capital social (minimum légal SARL : 100 000 FCFA), apports en numéraire et en nature.", astuce: "Le montant exact du capital est librement choisi par les associés dès 100 000 FCFA." },
    { titre: "Représentant légal", texte: "Civilité, nom complet, fonction, nationalité et pièce d'identité du futur gérant — exactement comme sur la pièce.", astuce: "Ces informations servent à rédiger les statuts : toute erreur retarde le dépôt." },
    { titre: "Coordonnées & notification", texte: "E-mail professionnel, téléphone WhatsApp, adresse, ville et pays pour les notifications et la facture." },
    { titre: "Documents KYC & Validation", texte: "Pièce d'identité du représentant légal, lecture du récapitulatif, puis cases d'acceptation (CGV, cadre contractuel, exactitude) avant le paiement.", astuce: "Formats acceptés : JPG, PNG ou PDF — un fichier lisible accélère la validation." },
  ],
  domiciliation: [
    { titre: "Situation de l'entreprise", texte: "Dénomination, forme juridique, RCCM / NIU (si déjà immatriculée), secteur et description.", astuce: "Pas encore immatriculée ? Cochez simplement la case prévue : la domiciliation peut précéder l'immatriculation." },
    { titre: "Représentant légal", texte: "Identité du représentant de la structure à domicilier." },
    { titre: "Coordonnées & notification", texte: "E-mail, téléphone WhatsApp, adresse actuelle et ville pour les notifications." },
    { titre: "Formule & Pack", texte: "Gamme (nationale ou internationale), pack mensuel (Essential, Business, Premium…) et périodicité.", astuce: "Le prix affiché est mensuel : la facture reprend le pack × la périodicité choisie." },
    { titre: "Documents KYC & Validation", texte: "Pièce d'identité du représentant, statuts (si immatriculée), justificatif de domicile, cases d'acceptation.", astuce: "Déposez des fichiers lisibles : la vérification est faite par notre équipe juridique." },
  ],
  contrats: [
    { titre: "Type de contrat", texte: "Tapez le type recherché (« nda », « bail », « travail »…) : la liste se filtre instantanément, puis sélectionnez-le.", astuce: "Les types « Sur devis personnalisé » (audits, actes complexes) orientent le dossier vers une demande de devis via votre Espace Client." },
    { titre: "Questionnaire détaillé", texte: "Entreprise concernée, objet social, forme juridique, RCCM et NIU." },
    { titre: "Options et personnalisation", texte: "Options et clauses souhaitées pour adapter l'acte à votre situation." },
    { titre: "Représentant légal", texte: "Identité du signataire du contrat côté entreprise." },
    { titre: "Coordonnées & notification", texte: "E-mail et téléphone pour l'envoi des projets d'acte et des validations." },
    { titre: "Documents & Validation", texte: "Pièces utiles (modèle, courriers), récapitulatif et cases d'acceptation avant le paiement." },
  ],
  oapi: [
    { titre: "Type d'actif", texte: "Type de titre (marque, logiciel, dessin et modèle…), nom de l'actif et classes de Nice pour une marque.", astuce: "Chaque classe de Nice supplémentaire ajoute 75 000 FCFA de taxes officielles OAPI." },
    { titre: "Détails de l'actif", texte: "Date de première utilisation et description des produits / services couverts." },
    { titre: "Représentant légal", texte: "Identité du déposant (représentant de l'entreprise titulaire)." },
    { titre: "Coordonnées & notification", texte: "E-mail et téléphone pour le suivi du dépôt auprès de l'OAPI." },
    { titre: "Choix de la formule", texte: "Formule de préparation et de suivi du dossier OAPI par FEDPAWA." },
    { titre: "Documents & Validation", texte: "Logo, descriptions et pièces utiles, récapitulatif et cases d'acceptation." },
  ],
  "conseil-fiscal": [
    { titre: "Situation de l'entreprise", texte: "Régime fiscal, chiffre d'affaires estimé, secteur et description.", astuce: "Le chiffre d'affaires détermine automatiquement votre classe IGS (1 à 10) et donc le forfait : Starter 35 000, Pro 50 000 ou Premium 75 000 FCFA / mois." },
    { titre: "Activité", texte: "Nombre de salariés et volume de déclarations mensuelles." },
    { titre: "Représentant légal", texte: "Identité du dirigeant ou du contact fiscal." },
    { titre: "Coordonnées & notification", texte: "E-mail et téléphone pour les échanges avec votre conseiller." },
    { titre: "Gamme et pack", texte: "Gamme (Simplifiée / Régime du Réel), périodicité puis forfait IGS (Starter, Pro, Premium).", astuce: "CA ≥ 50 000 000 FCFA (Régime du Réel) : le dossier passe sur devis personnalisé." },
    { titre: "Documents & Validation", texte: "Justificatifs, récapitulatif et cases d'acceptation avant le paiement." },
  ],
};

const ETAPES_EN: Record<string, EtapeDoc[]> = {
  "creation-entreprise": [
    { titre: "Company situation", texte: "Company name, legal form (SARL, SARLU, SAS, SA…), business sector and description.", astuce: "SARL / SARLU = private deed (flat fee); SA / SAS = notarised deed: the file switches to a custom quote." },
    { titre: "Capital and contributions", texte: "Share capital (SARL legal minimum: 100,000 FCFA), cash and in-kind contributions.", astuce: "The exact capital is freely chosen by the partners from 100,000 FCFA." },
    { titre: "Legal representative", texte: "Title, full name, role, nationality and ID document of the future manager — exactly as on the document.", astuce: "These details are used to draft the articles: any error delays the filing." },
    { titre: "Contact details & notification", texte: "Professional e-mail, WhatsApp phone, address, city and country for notifications and invoicing." },
    { titre: "KYC documents & validation", texte: "Legal representative's ID, summary review, then acceptance boxes (T&Cs, contractual framework, accuracy) before payment.", astuce: "Accepted formats: JPG, PNG or PDF — a readable file speeds up validation." },
  ],
  domiciliation: [
    { titre: "Company situation", texte: "Name, legal form, RCCM / NIU (if already registered), sector and description.", astuce: "Not yet registered? Just tick the box: the business address can come before registration." },
    { titre: "Legal representative", texte: "Identity of the representative of the structure to be domiciled." },
    { titre: "Contact details & notification", texte: "E-mail, WhatsApp phone, current address and city for notifications." },
    { titre: "Plan & pack", texte: "Range (national or international), monthly pack (Essential, Business, Premium…) and periodicity.", astuce: "The displayed price is monthly: the invoice shows the pack × the chosen periodicity." },
    { titre: "KYC documents & validation", texte: "Representative's ID, articles (if registered), proof of residence, acceptance boxes.", astuce: "Upload readable files: verification is done by our legal team." },
  ],
  contrats: [
    { titre: "Contract type", texte: "Type the contract you need (“nda”, “lease”, “employment”…): the list filters instantly, then select it.", astuce: "“Custom quote” types (audits, complex deeds) route the file to a quote request via your Client Area." },
    { titre: "Detailed questionnaire", texte: "Company concerned, corporate purpose, legal form, RCCM and NIU." },
    { titre: "Options and customisation", texte: "Options and clauses to tailor the deed to your situation." },
    { titre: "Legal representative", texte: "Identity of the contract signatory on the company side." },
    { titre: "Contact details & notification", texte: "E-mail and phone for sending draft deeds and validations." },
    { titre: "Documents & validation", texte: "Useful documents (template, letters), summary and acceptance boxes before payment." },
  ],
  oapi: [
    { titre: "Asset type", texte: "Title type (trademark, software, design…), asset name and Nice classes for a trademark.", astuce: "Each additional Nice class adds 75,000 FCFA of official OAPI fees." },
    { titre: "Asset details", texte: "First-use date and description of the covered products / services." },
    { titre: "Legal representative", texte: "Identity of the applicant (representative of the holding company)." },
    { titre: "Contact details & notification", texte: "E-mail and phone for tracking the OAPI filing." },
    { titre: "Formula choice", texte: "FEDPAWA filing preparation and follow-up formula." },
    { titre: "Documents & validation", texte: "Logo, descriptions and useful documents, summary and acceptance boxes." },
  ],
  "conseil-fiscal": [
    { titre: "Company situation", texte: "Tax regime, estimated turnover, sector and description.", astuce: "The turnover automatically determines your IGS class (1 to 10) and the matching plan: Starter 35,000, Pro 50,000 or Premium 75,000 FCFA / month." },
    { titre: "Activity", texte: "Headcount and monthly declaration volume." },
    { titre: "Legal representative", texte: "Identity of the manager or tax contact." },
    { titre: "Contact details & notification", texte: "E-mail and phone for exchanges with your advisor." },
    { titre: "Range and plan", texte: "Range (Simplified / Real Regime), periodicity then the IGS plan (Starter, Pro, Premium).", astuce: "Turnover ≥ 50,000,000 FCFA (Real Regime): the file switches to a custom quote." },
    { titre: "Documents & validation", texte: "Supporting documents, summary and acceptance boxes before payment." },
  ],
};

/* ------------------------------------------------------------------ */
/* Tutoriel « compte »                                                 */
/* ------------------------------------------------------------------ */

function tutorielCompteFR(): TutorielServiceDoc {
  return {
    slug: "compte",
    titre: "Créer son compte et se connecter",
    sousTitre: "Inscription, vérification de l'e-mail et connexion — le prérequis de toute souscription.",
    icone: "👤",
    microTutos: [
      {
        id: "inscription",
        titre: "Créer votre compte",
        duree: "~2 min",
        intro:
          "Toute souscription exige un compte avec e-mail vérifié : c'est ce qui protège votre dossier, vos factures et vos contrats.",
        blocs: [
          {
            texte:
              "Cliquez sur « Se connecter » en haut à droite du site, puis sur l'onglet « S'inscrire ». Renseignez votre nom, votre e-mail et un mot de passe, puis validez.",
            capture: {
              src: img("compte-inscription"),
              alt: "Formulaire d'inscription",
              marqueurs: [{ num: 1, x: 50, y: 55 }],
              legendes: [
                { num: 1, texte: "Le formulaire d'inscription : nom complet, adresse e-mail (valide — c'est elle qui reçoit la vérification) et mot de passe." },
              ],
            },
          },
          {
            titre: "Vérifier votre e-mail",
            texte:
              "Un code de vérification est envoyé à votre adresse e-mail : ouvrez la page de vérification, saisissiez le code reçu, et votre compte est actif.",
            capture: {
              src: img("compte-verification"),
              alt: "Page de vérification de l'e-mail",
              marqueurs: [{ num: 1, x: 50, y: 50 }],
              legendes: [
                { num: 1, texte: "La page de vérification : saisissez le code reçu par e-mail pour activer définitivement votre compte." },
              ],
            },
            astuce: "Le code est valable 24 heures ; en cas de non-réception, vérifiez le dossier « indésirables » ou demandez un nouveau code.",
          },
          {
            titre: "Se connecter",
            texte:
              "Une fois le compte vérifié, connectez-vous avec votre e-mail et votre mot de passe : le bouton « Se connecter » devient l'accès direct à votre Espace Client.",
            capture: {
              src: img("compte-connexion"),
              alt: "Formulaire de connexion",
              marqueurs: [{ num: 1, x: 50, y: 52 }],
              legendes: [
                { num: 1, texte: "Le formulaire de connexion : e-mail et mot de passe du compte vérifié." },
              ],
            },
          },
          {
            titre: "Votre Espace Client",
            texte:
              "Une fois connecté, votre Espace Client centralise tout : tableau de bord, dossiers, factures, contrats, courriers et support. C'est de là que vous suivez chaque étape de vos services.",
            capture: {
              src: img("espace-client"),
              alt: "Tableau de bord de l'Espace Client",
              marqueurs: [{ num: 1, x: 50, y: 50 }],
              legendes: [
                { num: 1, texte: "Le tableau de bord de l'Espace Client : vos services actifs, vos factures, vos contrats et le support, au même endroit." },
              ],
            },
          },
        ],
      },
    ],
  };
}

function tutorielCompteEN(): TutorielServiceDoc {
  return {
    slug: "compte",
    titre: "Create your account and sign in",
    sousTitre: "Sign-up, e-mail verification and sign-in — the prerequisite for any subscription.",
    icone: "👤",
    microTutos: [
      {
        id: "inscription",
        titre: "Create your account",
        duree: "~2 min",
        intro:
          "Every subscription requires an account with a verified e-mail: that is what protects your file, invoices and contracts.",
        blocs: [
          {
            texte:
              "Click “Sign in” at the top right of the site, then the “Sign up” tab. Enter your name, e-mail and a password, then submit.",
            capture: {
              src: img("compte-inscription"),
              alt: "Sign-up form",
              marqueurs: [{ num: 1, x: 50, y: 55 }],
              legendes: [
                { num: 1, texte: "The sign-up form: full name, e-mail address (valid — it receives the verification) and password." },
              ],
            },
          },
          {
            titre: "Verify your e-mail",
            texte:
              "A verification code is sent to your address: open the verification page, enter the received code, and your account is active.",
            capture: {
              src: img("compte-verification"),
              alt: "E-mail verification page",
              marqueurs: [{ num: 1, x: 50, y: 50 }],
              legendes: [
                { num: 1, texte: "The verification page: enter the code received by e-mail to permanently activate your account." },
              ],
            },
            astuce: "The code is valid for 24 hours; if it doesn't arrive, check the junk folder or request a new code.",
          },
          {
            titre: "Sign in",
            texte:
              "Once the account is verified, sign in with your e-mail and password: the “Sign in” button becomes the direct access to your Client Area.",
            capture: {
              src: img("compte-connexion"),
              alt: "Sign-in form",
              marqueurs: [{ num: 1, x: 50, y: 52 }],
              legendes: [
                { num: 1, texte: "The sign-in form: e-mail and password of the verified account." },
              ],
            },
          },
          {
            titre: "Your Client Area",
            texte:
              "Once signed in, your Client Area gathers everything: dashboard, files, invoices, contracts, mail and support. From there you follow every step of your services.",
            capture: {
              src: img("espace-client"),
              alt: "Client Area dashboard",
              marqueurs: [{ num: 1, x: 50, y: 50 }],
              legendes: [
                { num: 1, texte: "The Client Area dashboard: your active services, invoices, contracts and support, all in one place." },
              ],
            },
          },
        ],
      },
    ],
  };
}

/* ------------------------------------------------------------------ */
/* Assemblage par service                                             */
/* ------------------------------------------------------------------ */

interface ServiceMeta {
  slug: string;
  titre: string;
  sousTitre: string;
  icone: string;
  formPath: string;
  hasSignature: boolean;
}

const SERVICES_META: ServiceMeta[] = [
  {
    slug: "creation-entreprise",
    titre: "Création d'Entreprise",
    sousTitre: "SARL, SARLU, SAS, SA — de la situation de l'entreprise au dépôt du dossier.",
    icone: "🏢",
    formPath: "/souscription/creation-entreprise",
    hasSignature: false,
  },
  {
    slug: "domiciliation",
    titre: "Domiciliation d'Entreprise",
    sousTitre: "Adresse commerciale + services associés, avec contrat et signature électronique.",
    icone: "📍",
    formPath: "/souscription/domiciliation",
    hasSignature: true,
  },
  {
    slug: "contrats",
    titre: "Rédaction de Contrats",
    sousTitre: "20 types de contrats et d'audits, du NDA au pacte d'associés.",
    icone: "📝",
    formPath: "/souscription/contrats",
    hasSignature: false,
  },
  {
    slug: "oapi",
    titre: "Protection OAPI",
    sousTitre: "Marques, logiciels, dessins et modèles — dépôt et suivi auprès de l'OAPI.",
    icone: "🛡️",
    formPath: "/souscription/oapi",
    hasSignature: false,
  },
  {
    slug: "conseil-fiscal",
    titre: "Conseil Juridique & Fiscal",
    sousTitre: "Forfaits IGS Starter / Pro / Premium selon votre classe (1 à 10).",
    icone: "📊",
    formPath: "/souscription/conseil-fiscal",
    hasSignature: false,
  },
];

const SERVICES_META_EN: ServiceMeta[] = [
  {
    slug: "creation-entreprise",
    titre: "Company Incorporation",
    sousTitre: "SARL, SARLU, SAS, SA — from company situation to file submission.",
    icone: "🏢",
    formPath: "/en/souscription/creation-entreprise",
    hasSignature: false,
  },
  {
    slug: "domiciliation",
    titre: "Business Address",
    sousTitre: "Commercial address + associated services, with contract and e-signature.",
    icone: "📍",
    formPath: "/en/souscription/domiciliation",
    hasSignature: true,
  },
  {
    slug: "contrats",
    titre: "Contract Drafting",
    sousTitre: "20 contract and audit types, from NDA to shareholders' agreement.",
    icone: "📝",
    formPath: "/en/souscription/contrats",
    hasSignature: false,
  },
  {
    slug: "oapi",
    titre: "OAPI Protection",
    sousTitre: "Trademarks, software, designs — filing and follow-up with OAPI.",
    icone: "🛡️",
    formPath: "/en/souscription/oapi",
    hasSignature: false,
  },
  {
    slug: "conseil-fiscal",
    titre: "Legal & Tax Advisory",
    sousTitre: "IGS plans Starter / Pro / Premium according to your class (1 to 10).",
    icone: "📊",
    formPath: "/en/souscription/conseil-fiscal",
    hasSignature: false,
  },
];

function serviceDocFR(meta: ServiceMeta): TutorielServiceDoc {
  const microTutos: MicroTuto[] = [
    microTutoAccesFR(meta.slug, meta.titre, meta.formPath),
    microTutoFormulaireFR(meta.slug, ETAPES_FR[meta.slug]),
  ];
  if (meta.hasSignature) {
    microTutos.push(microTutoApercuFR());
  }
  microTutos.push(...microTutosPaiementFR(meta.slug, meta.hasSignature));
  if (meta.hasSignature) {
    microTutos.push(microTutoSignatureFR());
  } else {
    microTutos.push({
      id: "service-active",
      titre: "Et après le paiement ?",
      duree: "immédiat",
      intro: "Dès la confirmation du paiement, votre service est activé.",
      blocs: [
        {
          texte:
            "L'écran de félicitations vous confirme l'activation : votre facture est disponible, un e-mail de confirmation vous est envoyé et votre service apparaît dans votre Espace Client (suivi, documents, support).",
          capture: {
            src: img("felicitations"),
            alt: "Écran de félicitations après paiement",
            marqueurs: [{ num: 1, x: 50, y: 50 }],
            legendes: [
              { num: 1, texte: "« Votre paiement a été confirmé… » : le service est actif et l'Espace Client vous attend pour le suivi." },
            ],
          },
        },
      ],
    });
  }
  return {
    slug: meta.slug,
    titre: meta.titre,
    sousTitre: meta.sousTitre,
    icone: meta.icone,
    interactifHref: `${meta.formPath}?tuto=1`,
    microTutos,
  };
}

function serviceDocEN(meta: ServiceMeta): TutorielServiceDoc {
  const microTutos: MicroTuto[] = [
    microTutoAccesEN(meta.slug, meta.titre, meta.formPath),
    microTutoFormulaireEN(meta.slug, ETAPES_EN[meta.slug]),
  ];
  if (meta.hasSignature) {
    microTutos.push(microTutoApercuEN());
  }
  microTutos.push(...microTutosPaiementEN(meta.slug));
  if (meta.hasSignature) {
    microTutos.push(microTutoSignatureEN());
  } else {
    microTutos.push({
      id: "service-active",
      titre: "What happens after payment?",
      duree: "immediate",
      intro: "As soon as the payment is confirmed, your service is activated.",
      blocs: [
        {
          texte:
            "The congratulations screen confirms the activation: your invoice is available, a confirmation e-mail is sent and your service appears in your Client Area (follow-up, documents, support).",
          capture: {
            src: img("felicitations"),
            alt: "Congratulations screen after payment",
            marqueurs: [{ num: 1, x: 50, y: 50 }],
            legendes: [
              { num: 1, texte: "“Your payment has been confirmed…”: the service is active and the Client Area awaits you for follow-up." },
            ],
          },
        },
      ],
    });
  }
  return {
    slug: meta.slug,
    titre: meta.titre,
    sousTitre: meta.sousTitre,
    icone: meta.icone,
    interactifHref: `${meta.formPath}?tuto=1`,
    microTutos,
  };
}

/* ------------------------------------------------------------------ */
/* API du module                                                      */
/* ------------------------------------------------------------------ */

export interface TutorielsHubCopy {
  kicker: string;
  titre: string;
  intro: string;
  essayerTitre: string;
  essayerTexte: string;
  essayerNote: string;
  essayerBtn: string;
  docsTitre: string;
  docsSousTitre: string;
  resumeTitre: string;
  prev: string;
  next: string;
  finish: string;
  /** Motif « Micro-tuto {c} sur {t} » — formaté côté client. */
  positionPattern: string;
  retourHub: string;
  etapes: string;
}

export const HUB_FR: TutorielsHubCopy = {
  kicker: "Guides pas à pas",
  titre: "Tutoriels de souscription",
  intro:
    "Comment souscrire à chacun de nos cinq services, du premier clic jusqu'au paiement et à la signature : la documentation illustrée ci-dessous vous accompagne écran par écran, avec captures annotées. Envie d'apprendre en faisant ? Le mode guidé vous emmène dans le vrai formulaire, sans risque.",
  essayerTitre: "Essayer en mode guidé",
  essayerTexte:
    "Le mode guidé ouvre le VRAI formulaire du service choisi, avec un accompagnement étape par étape. Il s'arrête à la fin du formulaire — avant tout paiement : rien n'est envoyé, rien n'est débité. Parfait pour découvrir sereinement.",
  essayerNote:
    "Un compte connecté est nécessaire (le formulaire réel est protégé) : suivez d'abord le tutoriel « Créer son compte » si besoin.",
  essayerBtn: "Essayer en mode guidé :",
  docsTitre: "La documentation, service par service",
  docsSousTitre:
    "Choisissez un service : chaque page contient les micro-tutos (accès, formulaire, phase 2, paiement, signature), navigables sans quitter la page.",
  resumeTitre: "Micro-tutoriels de cette page",
  prev: "← Précédent",
  next: "Suivant →",
  finish: "Terminer le tutoriel ✓",
  positionPattern: "Micro-tuto {c} sur {t}",
  retourHub: "← Tous les tutoriels",
  etapes: "Étapes",
};

export const HUB_EN: TutorielsHubCopy = {
  kicker: "Step-by-step guides",
  titre: "Subscription tutorials",
  intro:
    "How to subscribe to each of our five services, from the first click to payment and signature: the illustrated documentation below walks you through screen by screen, with annotated captures. Want to learn by doing? Guided mode takes you into the real form, risk-free.",
  essayerTitre: "Try guided mode",
  essayerTexte:
    "Guided mode opens the REAL form of the chosen service, with step-by-step coaching. It stops at the end of the form — before any payment: nothing is sent, nothing is charged. Perfect for a stress-free discovery.",
  essayerNote:
    "A signed-in account is required (the real form is protected): follow the “Create your account” tutorial first if needed.",
  essayerBtn: "Try guided mode:",
  docsTitre: "The documentation, service by service",
  docsSousTitre:
    "Pick a service: each page holds the micro-tutorials (access, form, phase 2, payment, signature), navigable without leaving the page.",
  resumeTitre: "Micro-tutorials on this page",
  prev: "← Back",
  next: "Next →",
  finish: "Finish the tutorial ✓",
  positionPattern: "Micro-tutorial {c} of {t}",
  retourHub: "← All tutorials",
  etapes: "Steps",
};

export function tutorielsServices(locale: "fr" | "en"): TutorielServiceDoc[] {
  return locale === "en"
    ? [...SERVICES_META_EN.map(serviceDocEN), tutorielCompteEN()]
    : [...SERVICES_META.map(serviceDocFR), tutorielCompteFR()];
}

export function tutorielService(
  slug: string,
  locale: "fr" | "en",
): TutorielServiceDoc | null {
  return tutorielsServices(locale).find((s) => s.slug === slug) ?? null;
}

export const SLUGS_SERVICES = SERVICES_META.map((s) => s.slug);
