// ==========================================================
// FEDPAWA — Scènes animées des pages « Solutions Métiers ».
// Une scène DISTINCTE par secteur (mandat 2026-12) : chaque métier a sa
// propre métaphore animée, dessinée en SVG + motion design CSS (tracés qui
// se dessinent, paquets qui circulent, pièces qui s'allument, courbe qui
// monte). Le texte d'accompagnement est court : un titre, une phrase,
// trois repères — le reste de la page porte le détail.
// ==========================================================

import type { ReactNode } from "react";

type Locale = "fr" | "en";

interface SceneText {
  kicker: string;
  title: string;
  lead: string;
  bullets: { label: string; value: string }[];
}

/* ------------------------------------------------------------------ */
/* 1. JURISTES — plan du cabinet, parcours du client (inspiration OSI)  */
/* ------------------------------------------------------------------ */
function JuristesScene({ locale }: { locale: Locale }) {
  const t: SceneText =
    locale === "en"
      ? {
          kicker: "The client experience",
          title: "Ready when the client arrives. Private when the work begins.",
          lead: "A reception in your firm's name, a closed-door meeting room and a secure mail room — for a fraction of a city-centre lease.",
          bullets: [
            { label: "Staffed reception", value: "Bilingual, in your firm's name" },
            { label: "Closed-door rooms", value: "Consultations that stay confidential" },
            { label: "Secure mail", value: "Court mail scanned the same day" },
          ],
        }
      : {
          kicker: "L'expérience client",
          title: "Prêt dès que le client arrive. Discret dès que le travail commence.",
          lead: "Une réception au nom de votre cabinet, une salle de réunion à porte fermée et un courrier sécurisé — pour une fraction d'un bail du centre-ville.",
          bullets: [
            { label: "Réception dédiée", value: "Bilingue, au nom du cabinet" },
            { label: "Salles à porte fermée", value: "Des consultations qui restent confidentielles" },
            { label: "Courrier sécurisé", value: "Les plis du greffe scannés le jour même" },
          ],
        };
  return <Scene t={t} art={<FloorPlan />} />;
}

function FloorPlan() {
  const rooms = [
    { x: 20, y: 26, w: 120, h: 88, label: "RÉCEPTION", delay: 0.1 },
    { x: 158, y: 26, w: 120, h: 88, label: "BUREAU", delay: 0.55 },
    { x: 158, y: 132, w: 120, h: 74, label: "SALLE", delay: 0.95 },
    { x: 20, y: 132, w: 120, h: 74, label: "COURRIER", delay: 1.35 },
  ];
  const path = "M 8 70 H 70 V 96 H 150 V 70 H 220 V 120 H 190 V 168 H 90 V 168 H 40 V 120 H 70";
  return (
    <svg viewBox="0 0 300 230" className="scene-svg" role="img" aria-label="Plan animé du cabinet">
      <defs>
        <linearGradient id="fpGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F0C75E" />
          <stop offset="100%" stopColor="#B8952B" />
        </linearGradient>
      </defs>
      {Array.from({ length: 11 }).map((_, i) => (
        <line key={`v${i}`} x1={i * 30} y1="0" x2={i * 30} y2="230" stroke="rgba(168,179,201,0.10)" strokeWidth="0.6" />
      ))}
      {Array.from({ length: 8 }).map((_, i) => (
        <line key={`h${i}`} x1="0" y1={i * 30} x2="300" y2={i * 30} stroke="rgba(168,179,201,0.10)" strokeWidth="0.6" />
      ))}
      {rooms.map((r) => (
        <g key={r.label} className="fp-room" style={{ animationDelay: `${r.delay}s` }}>
          <rect x={r.x} y={r.y} width={r.w} height={r.h} rx="4" fill="rgba(212,175,55,0.06)" stroke="rgba(212,175,55,0.45)" strokeWidth="1.2" />
          <text x={r.x + r.w / 2} y={r.y + 16} textAnchor="middle" fill="#F2EFE6" fontSize="9" letterSpacing="1.4" fontWeight="700">
            {r.label}
          </text>
        </g>
      ))}
      <path
        className="fp-path"
        d={path}
        fill="none"
        stroke="url(#fpGold)"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle className="fp-dot" r="5" fill="#F0C75E">
        <animateMotion dur="6s" repeatCount="indefinite" path={path} />
      </circle>
      <circle cx="70" cy="70" r="3" fill="#F2EFE6" opacity="0.7" />
      <circle cx="220" cy="70" r="3" fill="#F2EFE6" opacity="0.7" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* 2. SANTÉ MENTALE — respiration, cadre apaisant                       */
/* ------------------------------------------------------------------ */
function MentalHealthScene({ locale }: { locale: Locale }) {
  const t: SceneText =
    locale === "en"
      ? {
          kicker: "A calming setting",
          title: "A practice your clients can enter without fear.",
          lead: "A sober address, a discreet reception and a private office: the frame is calm before the first word.",
          bullets: [
            { label: "Discreet reception", value: "No crowded waiting room" },
            { label: "Private office", value: "Sessions behind a closed door" },
            { label: "Administrative relief", value: "Your practice stays compliant" },
          ],
        }
      : {
          kicker: "Un cadre apaisant",
          title: "Un cabinet dans lequel vos patients entrent sans crainte.",
          lead: "Une adresse sobre, une réception discrète et un bureau privé : le cadre est posé avant le premier mot.",
          bullets: [
            { label: "Réception discrète", value: "Pas de salle d'attente bondée" },
            { label: "Bureau privé", value: "Des séances à porte fermée" },
            { label: "Sérénité administrative", value: "Votre cabinet reste en règle" },
          ],
        };
  return (
    <Scene
      t={t}
      art={
        <svg viewBox="0 0 300 230" className="scene-svg" role="img" aria-label="Respiration animée">
          <g className="mh-breath">
            {[46, 74, 104].map((r, i) => (
              <circle key={r} cx="150" cy="112" r={r} fill="none" stroke={`rgba(212,175,55,${0.5 - i * 0.14})`} strokeWidth="1.4" />
            ))}
            <circle cx="150" cy="112" r="26" fill="rgba(212,175,55,0.18)" stroke="#D4AF37" strokeWidth="1.6" />
          </g>
          <path className="mh-wave" d="M 20 180 Q 60 160 100 180 T 180 180 T 260 180" fill="none" stroke="rgba(168,179,201,0.55)" strokeWidth="1.6" />
          <path className="mh-wave mh-wave-2" d="M 20 196 Q 60 176 100 196 T 180 196 T 260 196" fill="none" stroke="rgba(168,179,201,0.30)" strokeWidth="1.4" />
          <g className="mh-chair" transform="translate(52 132)">
            <rect width="34" height="30" rx="6" fill="rgba(242,239,230,0.10)" stroke="rgba(242,239,230,0.55)" />
          </g>
          <g className="mh-chair mh-chair-2" transform="translate(214 132)">
            <rect width="34" height="30" rx="6" fill="rgba(242,239,230,0.10)" stroke="rgba(242,239,230,0.55)" />
          </g>
        </svg>
      }
    />
  );
}

/* ------------------------------------------------------------------ */
/* 3. ASSOCIATIONS — réseau de projets, partenaires, terrain            */
/* ------------------------------------------------------------------ */
function AssociationsScene({ locale }: { locale: Locale }) {
  const t: SceneText =
    locale === "en"
      ? {
          kicker: "Your mission, our logistics",
          title: "Headquarters in Douala, projects across the region.",
          lead: "One registered address for your NGO, your partners and your donors — with mail and compliance handled.",
          bullets: [
            { label: "Registered office", value: "Accepted by banks and donors" },
            { label: "Partner mail", value: "Sorted, scanned, forwarded" },
            { label: "Compliance", value: "Declarations filed on time" },
          ],
        }
      : {
          kicker: "Votre mission, notre logistique",
          title: "Un siège à Douala, des projets dans toute la région.",
          lead: "Une seule adresse enregistrée pour votre ONG, vos partenaires et vos bailleurs — le courrier et la conformité sont gérés.",
          bullets: [
            { label: "Siège enregistré", value: "Accepté par les banques et les bailleurs" },
            { label: "Courrier partenaires", value: "Trié, scanné, réexpédié" },
            { label: "Conformité", value: "Déclarations déposées à temps" },
          ],
        };
  const nodes = [
    { x: 150, y: 115, r: 12, label: "SIÈGE" },
    { x: 62, y: 62, r: 7, label: "BAILEUR" },
    { x: 238, y: 62, r: 7, label: "PARTENAIRE" },
    { x: 62, y: 172, r: 7, label: "TERRAIN" },
    { x: 238, y: 172, r: 7, label: "VOLONTAIRES" },
  ];
  return (
    <Scene
      t={t}
      art={
        <svg viewBox="0 0 300 230" className="scene-svg" role="img" aria-label="Réseau de projets animé">
          {nodes.slice(1).map((n, i) => (
            <line key={n.label} className="as-link" x1="150" y1="115" x2={n.x} y2={n.y} stroke="rgba(212,175,55,0.35)" strokeWidth="1.2" style={{ animationDelay: `${i * 0.35}s` }} />
          ))}
          {nodes.map((n, i) => (
            <g key={n.label} className="as-node" style={{ animationDelay: `${i * 0.2}s` }}>
              <circle cx={n.x} cy={n.y} r={n.r} fill="rgba(7,14,29,0.9)" stroke="#D4AF37" strokeWidth="1.6" />
              <circle cx={n.x} cy={n.y} r={n.r + 6} fill="none" stroke="rgba(212,175,55,0.35)" strokeWidth="1" className="as-pulse" />
              <text x={n.x} y={n.y + n.r + 16} textAnchor="middle" fill="#A8B3C9" fontSize="7.5" letterSpacing="1">
                {n.label}
              </text>
            </g>
          ))}
          <circle className="as-packet" r="3.2" fill="#F0C75E">
            <animateMotion dur="5s" repeatCount="indefinite" path="M 62 62 L 150 115 L 238 62 M 150 115 L 62 172 M 150 115 L 238 172" />
          </circle>
        </svg>
      }
    />
  );
}

/* ------------------------------------------------------------------ */
/* 4. CONSULTANTS — pipeline de missions                                 */
/* ------------------------------------------------------------------ */
function ConsultantsScene({ locale }: { locale: Locale }) {
  const t: SceneText =
    locale === "en"
      ? {
          kicker: "Your pipeline, without the paperwork",
          title: "From prospect to invoiced — one address, one flow.",
          lead: "A professional address for your proposals, a registered entity for your contracts and invoices that get paid.",
          bullets: [
            { label: "Professional address", value: "On every proposal you send" },
            { label: "Contract-ready", value: "Your legal entity in order" },
            { label: "Invoicing", value: "Billed from a compliant structure" },
          ],
        }
      : {
          kicker: "Votre pipeline, sans la paperasse",
          title: "Du prospect à la facture — une adresse, un seul flux.",
          lead: "Une adresse professionnelle sur vos propositions, une entité en règle pour vos contrats et des factures payées.",
          bullets: [
            { label: "Adresse professionnelle", value: "Sur chaque proposition envoyée" },
            { label: "Contrats", value: "Votre structure juridique en ordre" },
            { label: "Facturation", value: "Facturé depuis une entité conforme" },
          ],
        };
  const cols = [
    { x: 24, label: "PROSPECT" },
    { x: 96, label: "PROPOSITION" },
    { x: 168, label: "SIGNÉ" },
    { x: 240, label: "PAYÉ" },
  ];
  return (
    <Scene
      t={t}
      art={
        <svg viewBox="0 0 300 230" className="scene-svg" role="img" aria-label="Pipeline de missions animé">
          {cols.map((c) => (
            <g key={c.label}>
              <rect x={c.x} y="40" width="56" height="150" rx="6" fill="rgba(242,239,230,0.04)" stroke="rgba(168,179,201,0.25)" />
              <text x={c.x + 28} y="30" textAnchor="middle" fill="#A8B3C9" fontSize="7.5" letterSpacing="1">
                {c.label}
              </text>
            </g>
          ))}
          {[0, 1, 2, 3].map((i) => (
            <g key={i} className="co-card" style={{ animationDelay: `${i * 1.1}s` }}>
              <rect x="28" y={52 + i * 8} width="48" height="26" rx="3" fill="rgba(212,175,55,0.22)" stroke="rgba(212,175,55,0.65)" />
              <line x1="34" y1={60 + i * 8} x2="66" y2={60 + i * 8} stroke="#F2EFE6" strokeWidth="1.6" opacity="0.65" />
              <line x1="34" y1={67 + i * 8} x2="58" y2={67 + i * 8} stroke="#F2EFE6" strokeWidth="1.2" opacity="0.35" />
            </g>
          ))}
          <path className="co-arrow" d="M 84 118 H 160" stroke="#D4AF37" strokeWidth="1.6" strokeDasharray="4 5" />
          <path className="co-arrow co-arrow-2" d="M 156 118 H 232" stroke="#D4AF37" strokeWidth="1.6" strokeDasharray="4 5" />
        </svg>
      }
    />
  );
}

/* ------------------------------------------------------------------ */
/* 5. COMMERÇANTS — boutique qui ouvre, caisse qui tourne               */
/* ------------------------------------------------------------------ */
function CommercantsScene({ locale }: { locale: Locale }) {
  const t: SceneText =
    locale === "en"
      ? {
          kicker: "Open for business",
          title: "A storefront that opens, a back office that holds.",
          lead: "Your shop runs, we hold the registered address, the compliance and the paperwork that keeps it open.",
          bullets: [
            { label: "Registered address", value: "On your invoices and receipts" },
            { label: "Compliance", value: "Licences and declarations current" },
            { label: "Growth", value: "Ready for your second location" },
          ],
        }
      : {
          kicker: "Ouvert pour vendre",
          title: "Une boutique qui ouvre, un back-office qui tient.",
          lead: "Votre commerce tourne ; nous tenons l'adresse enregistrée, la conformité et les papiers qui le gardent ouvert.",
          bullets: [
            { label: "Adresse enregistrée", value: "Sur vos factures et reçus" },
            { label: "Conformité", value: "Licences et déclarations à jour" },
            { label: "Croissance", value: "Prêt pour votre deuxième point de vente" },
          ],
        };
  return (
    <Scene
      t={t}
      art={
        <svg viewBox="0 0 300 230" className="scene-svg" role="img" aria-label="Boutique animée">
          <rect x="60" y="86" width="180" height="112" rx="3" fill="rgba(242,239,230,0.05)" stroke="rgba(242,239,230,0.35)" />
          <path d="M 52 86 H 248 L 236 58 H 64 Z" fill="rgba(212,175,55,0.18)" stroke="#D4AF37" strokeWidth="1.4" />
          {[0, 1, 2, 3, 4].map((i) => (
            <line key={i} x1={64 + i * 37} y1="58" x2={68 + i * 37} y2="86" stroke="rgba(212,175,55,0.55)" strokeWidth="1" />
          ))}
          <rect x="126" y="120" width="48" height="78" rx="2" fill="rgba(7,14,29,0.85)" stroke="rgba(242,239,230,0.6)" />
          <circle cx="164" cy="160" r="2.6" fill="#F0C75E" />
          <g className="cm-sign" transform="translate(96 104)">
            <rect width="36" height="14" rx="3" fill="#D4AF37" />
            <text x="18" y="10" textAnchor="middle" fill="#070E1D" fontSize="7" fontWeight="800" letterSpacing="0.6">
              OUVERT
            </text>
          </g>
          <g className="cm-coins">
            {[0, 1, 2].map((i) => (
              <circle key={i} cx={210} cy={150 - i * 12} r="6" fill="none" stroke="#F0C75E" strokeWidth="1.6" style={{ animationDelay: `${i * 0.5}s` }} />
            ))}
          </g>
        </svg>
      }
    />
  );
}

/* ------------------------------------------------------------------ */
/* 6. STARTUPS — courbe de croissance, fusée                            */
/* ------------------------------------------------------------------ */
function StartupsScene({ locale }: { locale: Locale }) {
  const t: SceneText =
    locale === "en"
      ? {
          kicker: "From idea to first customer",
          title: "A registered company before your first invoice.",
          lead: "Incorporation, registered address and tax setup done in days, so you can pitch, sign and get paid.",
          bullets: [
            { label: "Incorporation", value: "RCCM and NIU delivered" },
            { label: "Registered address", value: "Credible with investors" },
            { label: "Investor-ready", value: "Clean documents from day one" },
          ],
        }
      : {
          kicker: "De l'idée au premier client",
          title: "Une société enregistrée avant votre première facture.",
          lead: "Immatriculation, siège et régime fiscal réglés en quelques jours pour pitcher, signer et encaisser.",
          bullets: [
            { label: "Immatriculation", value: "RCCM et NIU remis" },
            { label: "Siège enregistré", value: "Crédible auprès des investisseurs" },
            { label: "Prêt pour les investisseurs", value: "Des documents propres dès le premier jour" },
          ],
        };
  return (
    <Scene
      t={t}
      art={
        <svg viewBox="0 0 300 230" className="scene-svg" role="img" aria-label="Croissance animée">
          <g stroke="rgba(168,179,201,0.16)" strokeWidth="0.8">
            {[0, 1, 2, 3].map((i) => (
              <line key={i} x1="30" y1={190 - i * 40} x2="272" y2={190 - i * 40} />
            ))}
          </g>
          <path className="st-curve" d="M 30 186 C 90 178 120 150 150 128 S 220 70 268 44" fill="none" stroke="#D4AF37" strokeWidth="2.6" strokeLinecap="round" />
          <path className="st-area" d="M 30 186 C 90 178 120 150 150 128 S 220 70 268 44 V 190 H 30 Z" fill="rgba(212,175,55,0.10)" />
          <g className="st-rocket" transform="translate(268 44)">
            <path d="M0 -12 L7 6 L0 2 L-7 6 Z" fill="#F0C75E" />
            <circle className="st-flame" cy="10" r="3.5" fill="rgba(240,199,94,0.75)" />
          </g>
          <circle cx="150" cy="128" r="3" fill="#F2EFE6" opacity="0.8" />
          <text x="150" y="118" textAnchor="middle" fill="#A8B3C9" fontSize="7.5">
            RCCM
          </text>
          <circle cx="212" cy="84" r="3" fill="#F2EFE6" opacity="0.8" />
          <text x="212" y="74" textAnchor="middle" fill="#A8B3C9" fontSize="7.5">
            1er client
          </text>
        </svg>
      }
    />
  );
}

/* ------------------------------------------------------------------ */
/* 7. MARCHÉS PUBLICS — dossier d'appel d'offres                        */
/* ------------------------------------------------------------------ */
function MarchesPublicsScene({ locale }: { locale: Locale }) {
  const t: SceneText =
    locale === "en"
      ? {
          kicker: "Tender ready",
          title: "From the notice to the award, nothing is missing.",
          lead: "A compliant file, up-to-date tax documents and a registered address: your bid clears the administrative check.",
          bullets: [
            { label: "Tender file", value: "Administrative pieces ready" },
            { label: "Tax compliance", value: "Attestations current" },
            { label: "Registered address", value: "Verifiable by the buyer" },
          ],
        }
      : {
          kicker: "Prêt à soumissionner",
          title: "De l'avis à la notification, rien ne manque.",
          lead: "Un dossier conforme, des attestations fiscales à jour et une adresse enregistrée : votre offre passe le filtre administratif.",
          bullets: [
            { label: "Dossier de soumission", value: "Pièces administratives prêtes" },
            { label: "Conformité fiscale", value: "Attestations à jour" },
            { label: "Adresse enregistrée", value: "Vérifiable par l'acheteur" },
          ],
        };
  const steps = ["AVIS", "DÉPÔT", "ANR", "ATTRIBUTION"];
  return (
    <Scene
      t={t}
      art={
        <svg viewBox="0 0 300 230" className="scene-svg" role="img" aria-label="Dossier d'appel d'offres animé">
          <rect x="36" y="46" width="228" height="140" rx="6" fill="rgba(242,239,230,0.04)" stroke="rgba(242,239,230,0.28)" />
          {[0, 1, 2, 3, 4].map((i) => (
            <line key={i} x1="56" y1={72 + i * 20} x2="244" y2={72 + i * 20} stroke="rgba(168,179,201,0.22)" strokeWidth="1.2" />
          ))}
          {steps.map((s, i) => (
            <g key={s} className="mp-step" style={{ animationDelay: `${i * 0.55}s` }}>
              <rect x="52" y={62 + i * 26} width="14" height="14" rx="2" fill="rgba(212,175,55,0.18)" stroke="#D4AF37" strokeWidth="1.4" />
              <path d={`M ${54} ${69 + i * 26} l 4 4 l 7 -8`} fill="none" stroke="#F0C75E" strokeWidth="1.8" />
              <text x="76" y={72 + i * 26} fill="#F2EFE6" fontSize="8" letterSpacing="1.2" fontWeight="700">
                {s}
              </text>
            </g>
          ))}
          <g className="mp-stamp" transform="translate(196 150)">
            <circle r="20" fill="none" stroke="#D4AF37" strokeWidth="2" />
            <text y="3" textAnchor="middle" fill="#D4AF37" fontSize="7" letterSpacing="1" fontWeight="800">
              CONFORME
            </text>
          </g>
        </svg>
      }
    />
  );
}

/* ------------------------------------------------------------------ */
/* 8. TÉLÉTRAVAIL — globe, arcs, enveloppe                              */
/* ------------------------------------------------------------------ */
function RemoteScene({ locale }: { locale: Locale }) {
  const t: SceneText =
    locale === "en"
      ? {
          kicker: "Your address, anywhere",
          title: "A Douala address that follows you wherever you work.",
          lead: "Mail received, scanned and forwarded; contracts signed online; your company stays registered while you travel.",
          bullets: [
            { label: "Mail scanned", value: "Read it from any timezone" },
            { label: "Online signature", value: "Contracts signed remotely" },
            { label: "Registered company", value: "Compliant while you travel" },
          ],
        }
      : {
          kicker: "Votre adresse, où que vous soyez",
          title: "Une adresse à Douala qui vous suit partout.",
          lead: "Courrier reçu, scanné et réexpédié ; contrats signés en ligne ; votre société reste en règle pendant vos déplacements.",
          bullets: [
            { label: "Courrier scanné", value: "Lisible depuis n'importe quel fuseau" },
            { label: "Signature en ligne", value: "Des contrats signés à distance" },
            { label: "Société enregistrée", value: "Conforme pendant vos voyages" },
          ],
        };
  return (
    <Scene
      t={t}
      art={
        <svg viewBox="0 0 300 230" className="scene-svg" role="img" aria-label="Globe animé">
          <g className="rm-globe">
            <circle cx="150" cy="118" r="72" fill="none" stroke="rgba(168,179,201,0.45)" strokeWidth="1.2" />
            <ellipse cx="150" cy="118" rx="72" ry="28" fill="none" stroke="rgba(168,179,201,0.25)" />
            <ellipse cx="150" cy="118" rx="28" ry="72" fill="none" stroke="rgba(168,179,201,0.25)" />
            <line x1="78" y1="118" x2="222" y2="118" stroke="rgba(168,179,201,0.25)" />
          </g>
          <path className="rm-arc" d="M 96 74 Q 150 40 204 74" fill="none" stroke="#D4AF37" strokeWidth="1.8" strokeDasharray="5 6" />
          <path className="rm-arc rm-arc-2" d="M 104 160 Q 150 196 196 160" fill="none" stroke="rgba(212,175,55,0.6)" strokeWidth="1.5" strokeDasharray="4 6" />
          <circle cx="150" cy="118" r="5" fill="#F0C75E" />
          <text x="150" y="140" textAnchor="middle" fill="#A8B3C9" fontSize="8" letterSpacing="1.2">
            DOUALA
          </text>
          <g className="rm-mail">
            <rect x="132" y="86" width="36" height="24" rx="3" fill="rgba(7,14,29,0.95)" stroke="#F0C75E" strokeWidth="1.4" />
            <path d="M 132 88 L 150 100 L 168 88" fill="none" stroke="#F0C75E" strokeWidth="1.4" />
          </g>
        </svg>
      }
    />
  );
}

/* ------------------------------------------------------------------ */
/* Gabarit commun de scène : texte à gauche, animation à droite         */
/* ------------------------------------------------------------------ */
function Scene({ t, art }: { t: SceneText; art: ReactNode }) {
  const parts = t.title.split(". ");
  const head = parts[0] + (parts.length > 1 ? "." : "");
  const tail = parts.length > 1 ? parts.slice(1).join(". ") : "";
  return (
    <div className="sector-scene-grid">
      <div className="sector-scene-copy">
        <span className="sector-scene-kicker">{t.kicker}</span>
        <h3 className="sector-scene-title">
          {head}
          {tail && <em> {tail}</em>}
        </h3>
        <p className="sector-scene-lead">{t.lead}</p>
        <ul className="sector-scene-bullets">
          {t.bullets.map((b) => (
            <li key={b.label}>
              <span>{b.label}</span>
              <small>{b.value}</small>
            </li>
          ))}
        </ul>
      </div>
      <div className="sector-scene-art">{art}</div>
    </div>
  );
}

export const SECTOR_SCENES: Record<string, (p: { locale: Locale }) => ReactNode> = {
  juristes: JuristesScene,
  "mental-health": MentalHealthScene,
  associations: AssociationsScene,
  consultants: ConsultantsScene,
  commercants: CommercantsScene,
  startups: StartupsScene,
  "marches-publics": MarchesPublicsScene,
  remote: RemoteScene,
};
