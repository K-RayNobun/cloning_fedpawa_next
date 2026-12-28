// ==========================================================
// FEDPAWA — Scènes animées des pages « Solutions Métiers » (V3).
// Une scène DISTINCTE par secteur : chaque métier a sa propre
// métaphore animée (plan de cabinet parcouru par le client,
// respiration d'un cabinet de soin, réseau de projets, pipeline de
// missions, boutique qui ouvre, courbe de croissance, dossier d'appel
// d'offres, globe distant). Version 3 : dessins plus riches (mobilier,
// personnages, détails), animations synchronisées entre elles, halo
// lumineux sur les traits actifs, et plusieurs éléments en mouvement
// par scène pour que l'œil ait toujours quelque chose à suivre.
//
// Démarrage : les animations CSS sont mises en pause tant que la
// section n'a pas la classe .in-view (ajoutée par SectorSolution via
// IntersectionObserver) ; les animations SMIL sont figées par
// pauseAnimations() puis relancées au moment de l'entrée à l'écran.
// ==========================================================

import type { ReactNode } from "react";

type Locale = "fr" | "en";

interface SceneText {
  kicker: string;
  title: string;
  lead: string;
  bullets: { label: string; value: string }[];
}

/** Défs communes à toutes les scènes : dégradé or, dégradé d'aire, halo. */
function SceneDefs({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={`${id}-gold`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#F5D77A" />
        <stop offset="100%" stopColor="#B8952B" />
      </linearGradient>
      <linearGradient id={`${id}-area`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="rgba(212,175,55,0.32)" />
        <stop offset="100%" stopColor="rgba(212,175,55,0)" />
      </linearGradient>
      <radialGradient id={`${id}-aura`} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="rgba(240,199,94,0.30)" />
        <stop offset="60%" stopColor="rgba(212,175,55,0.08)" />
        <stop offset="100%" stopColor="rgba(212,175,55,0)" />
      </radialGradient>
      <linearGradient id={`${id}-sheen`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="rgba(255,255,255,0)" />
        <stop offset="50%" stopColor="rgba(255,255,255,0.16)" />
        <stop offset="100%" stopColor="rgba(255,255,255,0)" />
      </linearGradient>
      <filter id={`${id}-glow`} x="-40%" y="-40%" width="180%" height="180%">
        <feGaussianBlur stdDeviation="2.2" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
  );
}

/** Quadrillage technique de fond, discret. */
function SceneGrid() {
  return (
    <g className="scene-grid">
      {Array.from({ length: 10 }).map((_, i) => (
        <line key={`v${i}`} x1={i * 30 + 15} y1="8" x2={i * 30 + 15} y2="222" stroke="rgba(168,179,201,0.09)" strokeWidth="0.6" />
      ))}
      {Array.from({ length: 7 }).map((_, i) => (
        <line key={`h${i}`} x1="8" y1={i * 30 + 15} x2="292" y2={i * 30 + 15} stroke="rgba(168,179,201,0.09)" strokeWidth="0.6" />
      ))}
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* 1. JURISTES — plan du cabinet, parcours du client                    */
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
    { x: 24, y: 30, w: 116, h: 78, label: "RÉCEPTION", delay: 0.1 },
    { x: 160, y: 30, w: 116, h: 78, label: "BUREAU", delay: 0.45 },
    { x: 160, y: 142, w: 116, h: 58, label: "SALLE", delay: 0.8 },
    { x: 24, y: 142, w: 116, h: 58, label: "COURRIER", delay: 1.15 },
  ];
  // Parcours continu : porte d'entrée → couloir → réception → bureau →
  // salle → courrier → sortie. Les traversées de cloisons passent par
  // les portes dessinées (arcs en quart de cercle).
  // Rond 2 : le client ne traverse plus les cloisons — il circule dans les
  // couloirs (vertical x=150, horizontal y=125) et s'arrête devant chaque porte.
  const path =
    "M 150 216 V 125 H 82 V 112 V 125 H 218 V 112 V 134 V 125 H 82 V 134 V 125 H 150 V 216";
  return (
    <svg viewBox="0 0 300 230" className="scene-svg" role="img" aria-label="Plan animé du cabinet">
      <SceneDefs id="fp" />
      <SceneGrid />
      {/* Murs extérieurs */}
      <rect x="14" y="14" width="272" height="202" rx="3" fill="none" stroke="rgba(242,239,230,0.35)" strokeWidth="1.6" />
      {/* Porte d'entrée */}
      <line x1="142" y1="216" x2="158" y2="216" stroke="#0b1526" strokeWidth="4" />
      <path d="M 150 216 A 14 14 0 0 1 164 202" fill="none" stroke="rgba(242,239,230,0.6)" strokeWidth="1" />

      {rooms.map((r) => (
        <g key={r.label} className="fp-room" style={{ animationDelay: `${r.delay}s` }}>
          <rect x={r.x} y={r.y} width={r.w} height={r.h} rx="4" fill="rgba(212,175,55,0.05)" stroke="rgba(212,175,55,0.5)" strokeWidth="1.2" />
          <text x={r.x + r.w / 2} y={r.y + 15} textAnchor="middle" fill="#F2EFE6" fontSize="9" letterSpacing="1.6" fontWeight="700">
            {r.label}
          </text>
        </g>
      ))}
      {/* Portes intérieures (arcs d'ouverture) sur les traversées du parcours */}
      {[
        [82, 108, 1],
        [218, 108, 1],
        [218, 142, -1],
        [82, 142, -1],
      ].map(([x, y, dir], i) => (
        <g key={i} className="fp-door" style={{ animationDelay: `${0.9 + i * 0.4}s` }}>
          <line x1={Number(x) - 7} y1={Number(y)} x2={Number(x) + 7} y2={Number(y)} stroke="#0b1526" strokeWidth="3" />
          <path
            d={`M ${Number(x) - 7} ${Number(y)} A 14 14 0 0 ${dir === 1 ? 1 : 0} ${Number(x) + 7} ${Number(y) - 14 * Number(dir)}`}
            fill="none"
            stroke="rgba(240,199,94,0.9)"
            strokeWidth="1.2"
          />
        </g>
      ))}

      {/* Mobilier — réception : accueil, écran, plante */}
      <g className="fp-furniture" style={{ animationDelay: "0.3s" }}>
        <rect x="58" y="62" width="48" height="12" rx="2" fill="rgba(212,175,55,0.22)" stroke="#D4AF37" strokeWidth="1" />
        <rect x="76" y="52" width="12" height="8" rx="1" fill="rgba(242,239,230,0.35)" stroke="rgba(242,239,230,0.6)" strokeWidth="0.8" />
        <circle cx="82" cy="88" r="5" fill="none" stroke="rgba(242,239,230,0.6)" strokeWidth="1.2" />
        <path d="M 36 96 V 86 M 32 88 C 30 82 34 78 36 84 M 40 88 C 42 82 38 78 36 84" fill="none" stroke="rgba(212,175,55,0.8)" strokeWidth="1.2" strokeLinecap="round" />
        <rect x="32" y="96" width="8" height="7" rx="1" fill="rgba(212,175,55,0.3)" />
      </g>
      {/* Bureau : bureau, chaise, étagère */}
      <g className="fp-furniture" style={{ animationDelay: "0.65s" }}>
        <rect x="196" y="62" width="48" height="12" rx="2" fill="rgba(212,175,55,0.22)" stroke="#D4AF37" strokeWidth="1" />
        <rect x="214" y="52" width="12" height="8" rx="1" fill="rgba(242,239,230,0.35)" stroke="rgba(242,239,230,0.6)" strokeWidth="0.8" />
        <circle cx="220" cy="88" r="5" fill="none" stroke="rgba(242,239,230,0.6)" strokeWidth="1.2" />
        {[0, 1, 2].map((i) => (
          <line key={i} x1="252" y1={48 + i * 9} x2="266" y2={48 + i * 9} stroke="rgba(242,239,230,0.45)" strokeWidth="1.4" />
        ))}
      </g>
      {/* Salle : table ovale et 4 chaises */}
      <g className="fp-furniture" style={{ animationDelay: "1.0s" }}>
        <rect x="196" y="166" width="44" height="12" rx="6" fill="rgba(212,175,55,0.22)" stroke="#D4AF37" strokeWidth="1" />
        {[
          [204, 160],
          [232, 160],
          [204, 184],
          [232, 184],
        ].map(([cx, cy], i) => (
          <circle key={i} cx={cx} cy={cy} r="3.4" fill="none" stroke="rgba(242,239,230,0.6)" strokeWidth="1.1" />
        ))}
      </g>
      {/* Courrier : casiers + colis */}
      <g className="fp-furniture" style={{ animationDelay: "1.35s" }}>
        {[0, 1, 2].map((i) => (
          <line key={i} x1="40" y1={154 + i * 10} x2="120" y2={154 + i * 10} stroke="rgba(242,239,230,0.45)" strokeWidth="1.3" />
        ))}
        <rect x="46" y="146" width="10" height="7" rx="1" fill="rgba(212,175,55,0.4)" />
        <rect x="70" y="156" width="12" height="7" rx="1" fill="rgba(212,175,55,0.3)" />
        <rect x="96" y="166" width="9" height="7" rx="1" fill="rgba(212,175,55,0.45)" />
      </g>

      {/* Parcours du client */}
      <path className="fp-path" d={path} fill="none" stroke="url(#fp-gold)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" filter="url(#fp-glow)" />
      {/* Le client (point lumineux) + sa traînée */}
      <circle className="fp-dot" r="5" fill="#F5D77A" filter="url(#fp-glow)">
        <animateMotion dur="10s" repeatCount="indefinite" path={path} />
      </circle>
      <circle className="fp-trail" r="3" fill="#F5D77A" opacity="0.45">
        <animateMotion dur="10s" repeatCount="indefinite" path={path} begin="0s" keyPoints="0;0;1" keyTimes="0;0.08;1" calcMode="linear" />
      </circle>
      {/* Halo de la pièce visitée : s'allume quand le client y entre */}
      {[
        { x: 82, y: 70, delay: 1.3 },
        { x: 218, y: 70, delay: 3.6 },
        { x: 218, y: 172, delay: 5.6 },
        { x: 82, y: 172, delay: 7.6 },
      ].map((h, i) => (
        <circle key={i} className="fp-visit" cx={h.x} cy={h.y} r="10" fill="#F5D77A" style={{ animationDelay: `${h.delay}s` }} />
      ))}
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
  return <Scene t={t} art={<BreathingRoom />} />;
}

function BreathingRoom() {
  return (
    <svg viewBox="0 0 300 230" className="scene-svg" role="img" aria-label="Respiration animée dans un cabinet apaisant">
      <SceneDefs id="mh" />
      <SceneGrid />
      {/* Fenêtre à gauche : lumière qui entre */}
      <g className="mh-window">
        <rect x="20" y="38" width="56" height="74" rx="3" fill="rgba(240,199,94,0.06)" stroke="rgba(242,239,230,0.4)" strokeWidth="1.2" />
        <line x1="48" y1="38" x2="48" y2="112" stroke="rgba(242,239,230,0.28)" strokeWidth="1" />
        <line x1="20" y1="75" x2="76" y2="75" stroke="rgba(242,239,230,0.28)" strokeWidth="1" />
        {[0, 1, 2].map((i) => (
          <line key={i} className="mh-ray" style={{ animationDelay: `${i * 1.4}s` }} x1="80" y1={50 + i * 18} x2="122" y2={66 + i * 18} stroke="rgba(240,199,94,0.45)" strokeWidth="6" strokeLinecap="round" />
        ))}
      </g>
      {/* Aura et ondes de respiration autour du patient */}
      <circle className="mh-aura" cx="162" cy="112" r="72" fill="url(#mh-aura)" />
      {[0, 1, 2].map((i) => (
        <circle key={i} className="mh-ring" style={{ animationDelay: `${i * 2}s` }} cx="162" cy="112" r="26" fill="none" stroke="#D4AF37" strokeWidth="1.2" />
      ))}
      {/* Patient assis dans un fauteuil */}
      <g className="mh-figure">
        <path d="M 136 100 V 150 H 190" fill="none" stroke="rgba(212,175,55,0.75)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="162" cy="82" r="8.5" fill="rgba(242,239,230,0.9)" />
        <path d="M 150 94 Q 162 90 174 94 L 180 134 Q 162 141 144 134 Z" fill="rgba(242,239,230,0.78)" />
        <path d="M 150 134 V 150 M 174 134 V 150" stroke="rgba(242,239,230,0.6)" strokeWidth="3" strokeLinecap="round" />
      </g>
      {/* Plante à droite */}
      <g className="mh-plant" transform="translate(248 150)">
        <path d="M -11 0 H 11 L 8 24 H -8 Z" fill="rgba(212,175,55,0.25)" stroke="#D4AF37" strokeWidth="1.1" />
        <path className="mh-leaf" d="M 0 0 C -16 -16 -26 -30 -10 -44 C -2 -28 0 -14 0 0" fill="rgba(212,175,55,0.35)" stroke="rgba(212,175,55,0.85)" strokeWidth="1" />
        <path className="mh-leaf mh-leaf-2" d="M 0 0 C 16 -16 26 -30 10 -44 C 2 -28 0 -14 0 0" fill="rgba(212,175,55,0.35)" stroke="rgba(212,175,55,0.85)" strokeWidth="1" />
        <path className="mh-leaf mh-leaf-3" d="M 0 0 C -4 -20 -2 -36 0 -50" fill="none" stroke="rgba(212,175,55,0.85)" strokeWidth="1.2" />
      </g>
      {/* Sol et vagues apaisantes */}
      <line x1="20" y1="184" x2="280" y2="184" stroke="rgba(242,239,230,0.2)" strokeWidth="1" />
      <path className="mh-wave" d="M 20 196 Q 60 180 100 196 T 180 196 T 260 196 T 340 196" fill="none" stroke="url(#mh-gold)" strokeWidth="1.6" opacity="0.7" />
      <path className="mh-wave mh-wave-2" d="M 20 208 Q 60 192 100 208 T 180 208 T 260 208 T 340 208" fill="none" stroke="rgba(168,179,201,0.45)" strokeWidth="1.4" />
      {/* Particules qui dérivent */}
      {[
        [110, 60, 0],
        [212, 48, 1.7],
        [236, 92, 3.1],
        [96, 124, 4.4],
      ].map(([cx, cy, d], i) => (
        <circle key={i} className="mh-particle" cx={cx} cy={cy} r="1.6" fill="#F5D77A" style={{ animationDelay: `${d}s` }} />
      ))}
    </svg>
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
  return <Scene t={t} art={<ProjectNetwork />} />;
}

function ProjectNetwork() {
  const nodes = [
    { x: 150, y: 115, r: 14, label: "SIÈGE", glyph: "building" },
    { x: 62, y: 62, r: 10, label: "BAILEUR", glyph: "coins" },
    { x: 238, y: 62, r: 10, label: "PARTENAIRE", glyph: "hands" },
    { x: 62, y: 172, r: 10, label: "TERRAIN", glyph: "pin" },
    { x: 238, y: 172, r: 10, label: "VOLONTAIRES", glyph: "people" },
  ];
  // Boucle continue : le courrier part du siège, visite chaque nœud et revient.
  const loop = "M 150 115 L 62 62 L 150 115 L 238 62 L 150 115 L 238 172 L 150 115 L 62 172 L 150 115";
  const glyph = (g: string) => {
    switch (g) {
      case "building":
        return (
          <g stroke="#F5D77A" strokeWidth="1.3" fill="none">
            <rect x="-6" y="-8" width="12" height="16" rx="1" />
            <path d="M -3 -4 H 3 M -3 0 H 3 M -3 4 H 3" />
          </g>
        );
      case "coins":
        return (
          <g stroke="#F5D77A" strokeWidth="1.3" fill="none">
            <ellipse cx="0" cy="4" rx="6" ry="2.4" />
            <ellipse cx="0" cy="0" rx="6" ry="2.4" />
            <ellipse cx="0" cy="-4" rx="6" ry="2.4" />
          </g>
        );
      case "hands":
        return (
          <g stroke="#F5D77A" strokeWidth="1.3" fill="none">
            <circle cx="-3.5" cy="0" r="4.5" />
            <circle cx="3.5" cy="0" r="4.5" />
          </g>
        );
      case "pin":
        return (
          <g stroke="#F5D77A" strokeWidth="1.3" fill="none">
            <path d="M 0 7 C -6 0 -6 -8 0 -8 C 6 -8 6 0 0 7 Z" />
            <circle cx="0" cy="-3" r="2" />
          </g>
        );
      default:
        return (
          <g stroke="#F5D77A" strokeWidth="1.3" fill="none">
            <circle cx="-5" cy="-2" r="2.6" />
            <circle cx="0" cy="-3" r="2.6" />
            <circle cx="5" cy="-2" r="2.6" />
            <path d="M -9 6 Q -5 1 -1 6 M -1 6 Q 0 0 1 6 M 1 6 Q 5 1 9 6" />
          </g>
        );
    }
  };
  return (
    <svg viewBox="0 0 300 230" className="scene-svg" role="img" aria-label="Réseau de projets animé">
      <SceneDefs id="as" />
      <SceneGrid />
      {/* Liens : flux continu dans les deux sens */}
      {nodes.slice(1).map((n, i) => (
        <line key={n.label} className="as-link" x1="150" y1="115" x2={n.x} y2={n.y} stroke="rgba(212,175,55,0.4)" strokeWidth="1.2" style={{ animationDelay: `${i * 0.35}s` }} />
      ))}
      {/* Halo du siège */}
      <circle className="as-halo" cx="150" cy="115" r="26" fill="url(#as-aura)" />
      {nodes.map((n, i) => (
        <g key={n.label} className="as-node" style={{ animationDelay: `${i * 0.2}s` }}>
          <circle cx={n.x} cy={n.y} r={n.r} fill="rgba(7,14,29,0.95)" stroke="#D4AF37" strokeWidth="1.6" filter="url(#as-glow)" />
          <circle cx={n.x} cy={n.y} r={n.r + 6} fill="none" stroke="rgba(212,175,55,0.35)" strokeWidth="1" className="as-pulse" style={{ animationDelay: `${i * 0.45}s` }} />
          <g transform={`translate(${n.x} ${n.y})`}>{glyph(n.glyph)}</g>
          <text x={n.x} y={n.y + n.r + 16} textAnchor="middle" fill="#A8B3C9" fontSize="8.5" letterSpacing="1.2" fontWeight="600">
            {n.label}
          </text>
        </g>
      ))}
      {/* Deux plis en circulation, décalés d'un demi-tour */}
      <circle className="as-packet" r="3.4" fill="#F5D77A" filter="url(#as-glow)">
        <animateMotion dur="12s" repeatCount="indefinite" path={loop} />
      </circle>
      <rect className="as-packet" style={{ animationDelay: "6s" }} x="-4" y="-2.6" width="8" height="5.2" rx="0.8" fill="#F2EFE6" stroke="#D4AF37" strokeWidth="0.8">
        <animateMotion dur="12s" repeatCount="indefinite" path={loop} begin="6s" />
      </rect>
    </svg>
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
  return <Scene t={t} art={<MissionPipeline />} />;
}

function MissionPipeline() {
  const cols = [
    { x: 20, label: "PROSPECT" },
    { x: 92, label: "PROPOSITION" },
    { x: 164, label: "SIGNÉ" },
    { x: 236, label: "PAYÉ" },
  ];
  const w = 56;
  const rows = [58, 104, 150];
  return (
    <svg viewBox="0 0 300 230" className="scene-svg" role="img" aria-label="Pipeline de missions animé">
      <SceneDefs id="co" />
      <SceneGrid />
      {/* Balayage lumineux qui traverse les colonnes (sens du flux) */}
      <defs>
        <clipPath id="co-clip">
          <rect x="20" y="40" width="272" height="166" rx="8" />
        </clipPath>
      </defs>
      {cols.map((c) => (
        <g key={c.label}>
          <rect className="co-col" x={c.x} y="40" width={w} height="166" rx="6" fill="rgba(242,239,230,0.04)" stroke="rgba(168,179,201,0.3)" />
          <text x={c.x + w / 2} y="30" textAnchor="middle" fill="#A8B3C9" fontSize="8.5" letterSpacing="1.1" fontWeight="600">
            {c.label}
          </text>
        </g>
      ))}
      <rect className="co-scan" x="20" y="40" width="40" height="166" fill="url(#co-sheen)" clipPath="url(#co-clip)" />
      {/* Flèches entre colonnes */}
      {[
        [78, 122],
        [150, 194],
        [222, 266],
      ].map(([x1, x2], i) => (
        <g key={i}>
          <path className="co-arrow" d={`M ${x1} 123 H ${x2}`} stroke="#D4AF37" strokeWidth="1.4" strokeDasharray="4 5" style={{ animationDelay: `${i * 0.4}s` }} />
          <path d={`M ${x2 - 5} 119 L ${x2} 123 L ${x2 - 5} 127`} fill="none" stroke="#D4AF37" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ))}
      {/* Trois missions qui progressent de colonne en colonne */}
      {rows.map((y, i) => {
        const delay = { animationDelay: `${i * 2.4}s` };
        return (
        <g key={y} className="co-mission">
          <g className="co-card" style={delay}>
            <rect x="24" y={y - 13} width="48" height="26" rx="3" fill="rgba(212,175,55,0.22)" stroke="rgba(212,175,55,0.75)" strokeWidth="1.2" />
            <line x1="30" y1={y - 5} x2="62" y2={y - 5} stroke="#F2EFE6" strokeWidth="1.6" opacity="0.7" />
            <line x1="30" y1={y + 2} x2="54" y2={y + 2} stroke="#F2EFE6" strokeWidth="1.2" opacity="0.4" />
            {/* Tampon « signé » visible dans la 3e colonne */}
            <g className="co-signed" style={delay}>
              <circle cx="64" cy={y - 10} r="5.5" fill="#0b1526" stroke="#F5D77A" strokeWidth="1.2" />
              <path d={`M 61 ${y - 10} l 2 2 l 4 -4`} fill="none" stroke="#F5D77A" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
            </g>
            {/* Pièce « payé » visible dans la 4e colonne */}
            <g className="co-paid" style={delay}>
              <circle cx="64" cy={y - 10} r="5.5" fill="#F5D77A" />
              <text x="64" y={y - 7.6} textAnchor="middle" fill="#0b1526" fontSize="7" fontWeight="800">
                ₣
              </text>
            </g>
          </g>
        </g>
        );
      })}
    </svg>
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
  return <Scene t={t} art={<CornerShop />} />;
}

function CornerShop() {
  const coinPath = "M 150 150 C 190 150 222 140 222 112";
  return (
    <svg viewBox="0 0 300 230" className="scene-svg" role="img" aria-label="Boutique animée">
      <SceneDefs id="cm" />
      <SceneGrid />
      <defs>
        <clipPath id="cm-awning">
          <path d="M 52 86 H 248 L 236 58 H 64 Z" />
        </clipPath>
      </defs>
      {/* Facade */}
      <rect x="60" y="86" width="180" height="112" rx="3" fill="rgba(242,239,230,0.05)" stroke="rgba(242,239,230,0.4)" strokeWidth="1.4" />
      {/* Devanture vitrée : étagères et articles, à gauche et à droite de la porte */}
      {[
        [72, 128],
        [72, 158],
      ].map(([x, y], r) => (
        <g key={r}>
          <line x1={x} y1={y + 16} x2={x + 48} y2={y + 16} stroke="rgba(242,239,230,0.5)" strokeWidth="1.2" />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} className="cm-goods" style={{ animationDelay: `${i * 0.6 + r * 1.1}s` }} x={x + 3 + i * 12} y={y + (i % 2) * 3} width="8" height={13 - (i % 2) * 3} rx="1.5" fill="rgba(212,175,55,0.45)" stroke="rgba(212,175,55,0.8)" strokeWidth="0.8" />
          ))}
        </g>
      ))}
      {[0, 1, 2].map((i) => (
        <rect key={i} className="cm-goods" style={{ animationDelay: `${i * 0.7 + 2.2}s` }} x={184 + i * 14} y={134 + (i % 2) * 3} width="9" height={14 - (i % 2) * 3} rx="1.5" fill="rgba(212,175,55,0.45)" stroke="rgba(212,175,55,0.8)" strokeWidth="0.8" />
      ))}
      <line x1="180" y1="152" x2="232" y2="152" stroke="rgba(242,239,230,0.5)" strokeWidth="1.2" />
      {/* Lueur chaude de la vitrine */}
      <rect className="cm-window-glow" x="68" y="122" width="56" height="52" rx="3" fill="rgba(240,199,94,0.08)" />
      <rect className="cm-window-glow" style={{ animationDelay: "-2.2s" }} x="180" y="122" width="56" height="52" rx="3" fill="rgba(240,199,94,0.08)" />
      {/* Porte qui s'ouvre quand un client entre */}
      <g className="cm-door">
        <rect x="128" y="118" width="44" height="80" rx="2" fill="rgba(7,14,29,0.9)" stroke="rgba(242,239,230,0.65)" strokeWidth="1.3" />
        <rect x="134" y="126" width="32" height="40" rx="1.5" fill="rgba(240,199,94,0.08)" stroke="rgba(242,239,230,0.35)" />
        <circle cx="166" cy="168" r="2.2" fill="#F5D77A" />
      </g>
      {/* Client : entre, achète, ressort */}
      <g className="cm-customer">
        <circle cx="0" cy="-9" r="4.2" fill="#F2EFE6" />
        <path d="M -5 -4 Q 0 -7 5 -4 L 4 8 Q 0 10 -4 8 Z" fill="rgba(242,239,230,0.85)" />
        <animateMotion dur="7.2s" repeatCount="indefinite" path="M 150 196 V 168 V 196" keyPoints="0;0;1;1;0.5;0.5" keyTimes="0;0.1;0.3;0.55;0.8;1" calcMode="linear" />
      </g>
      {/* Auvent rayé + reflet qui balaie */}
      <g clipPath="url(#cm-awning)">
        <path d="M 52 86 H 248 L 236 58 H 64 Z" fill="rgba(212,175,55,0.2)" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <path key={i} d={`M ${64 + i * 31} 58 L ${52 + i * 32.7} 86 H ${68 + i * 32.7} L ${80 + i * 31} 58 Z`} fill={i % 2 ? "rgba(212,175,55,0.55)" : "rgba(7,14,29,0.55)"} />
        ))}
        <rect className="cm-sheen" x="40" y="56" width="50" height="32" fill="url(#cm-sheen)" />
      </g>
      <path d="M 52 86 H 248 L 236 58 H 64 Z" fill="none" stroke="#D4AF37" strokeWidth="1.4" strokeLinejoin="round" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <line key={i} x1={64 + i * 31} y1="58" x2={52 + i * 32.7} y2="86" stroke="rgba(212,175,55,0.6)" strokeWidth="0.8" />
      ))}
      {/* Pancarte OUVERT qui balance légèrement (la translation est sur le
          groupe externe : la rotation CSS du groupe interne ne l'écrase pas) */}
      <g transform="translate(96 116)">
        <g className="cm-sign">
          <line x1="17" y1="-10" x2="17" y2="-24" stroke="rgba(242,239,230,0.6)" />
          <rect x="0" y="-10" width="34" height="16" rx="3" fill="#D4AF37" />
          <text x="17" y="1.8" textAnchor="middle" fill="#070E1D" fontSize="7.6" fontWeight="800" letterSpacing="0.6">
            OUVERT
          </text>
        </g>
      </g>
      {/* Caisse : les pièces remontent de la porte vers la caisse */}
      <g className="cm-till">
        <rect x="206" y="96" width="30" height="20" rx="2" fill="rgba(7,14,29,0.95)" stroke="#D4AF37" strokeWidth="1.3" />
        <rect x="210" y="100" width="14" height="6" rx="1" fill="rgba(240,199,94,0.35)" />
        <circle cx="230" cy="103" r="1.6" fill="#F5D77A" />
        <line x1="210" y1="111" x2="232" y2="111" stroke="rgba(242,239,230,0.5)" />
      </g>
      {[0, 1, 2].map((i) => (
        <circle key={i} className="cm-coin" r="3.2" fill="#F5D77A" stroke="#0b1526" strokeWidth="0.6" filter="url(#cm-glow)">
          <animateMotion dur="7.2s" repeatCount="indefinite" path={coinPath} begin={`${3.2 + i * 0.45}s`} />
        </circle>
      ))}
      {/* Compteur de la caisse */}
      <g className="cm-ledger">
        <rect x="206" y="124" width="30" height="10" rx="2" fill="rgba(212,175,55,0.15)" stroke="rgba(212,175,55,0.6)" />
        <rect className="cm-ledger-fill" x="208" y="126.5" width="26" height="5" rx="1" fill="#F5D77A" />
      </g>
      {/* Trottoir */}
      <line x1="40" y1="198" x2="260" y2="198" stroke="rgba(242,239,230,0.3)" strokeWidth="1.4" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <line key={i} x1={56 + i * 38} y1="204" x2={74 + i * 38} y2="204" stroke="rgba(168,179,201,0.3)" strokeWidth="1" strokeDasharray="4 6" />
      ))}
    </svg>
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
          lead: "Immatriculation, siège et régime fiscal réglés en quelques jours pour pitcher, facturer et encaisser.",
          bullets: [
            { label: "Immatriculation", value: "RCCM et NIU remis" },
            { label: "Siège enregistré", value: "Crédible auprès des investisseurs" },
            { label: "Prêt pour les investisseurs", value: "Des documents propres dès le premier jour" },
          ],
        };
  return <Scene t={t} art={<GrowthCurve />} />;
}

function GrowthCurve() {
  const curve = "M 30 186 C 90 178 120 150 150 128 S 220 70 268 44";
  return (
    <svg viewBox="0 0 300 230" className="scene-svg" role="img" aria-label="Croissance animée">
      <SceneDefs id="st" />
      <g stroke="rgba(168,179,201,0.16)" strokeWidth="0.8">
        {[0, 1, 2, 3].map((i) => (
          <line key={i} x1="30" y1={190 - i * 40} x2="272" y2={190 - i * 40} />
        ))}
      </g>
      <line x1="30" y1="44" x2="30" y2="190" stroke="rgba(168,179,201,0.3)" />
      <line x1="30" y1="190" x2="272" y2="190" stroke="rgba(168,179,201,0.3)" />
      {/* Repères : jalons reliés à l'axe par un guide pointillé */}
      {[
        { x: 150, y: 128, label: "RCCM", delay: 1.3 },
        { x: 212, y: 84, label: "1er client", delay: 2.2 },
        { x: 268, y: 44, label: "Croissance", delay: 3.0 },
      ].map((m) => (
        <g key={m.label} className="st-milestone" style={{ animationDelay: `${m.delay}s` }}>
          <line x1={m.x} y1={m.y} x2={m.x} y2="190" stroke="rgba(212,175,55,0.3)" strokeDasharray="2 4" />
          <circle cx={m.x} cy={m.y} r="3.2" fill="#F2EFE6" filter="url(#st-glow)" />
          <text x={m.x + (m.x > 240 ? 6 : 0)} y={m.y - 9} textAnchor={m.x > 240 ? "end" : "middle"} fill="#A8B3C9" fontSize="8.5" fontWeight="600">
            {m.label}
          </text>
        </g>
      ))}
      <path className="st-area" d="M 30 186 C 90 178 120 150 150 128 S 220 70 268 44 V 190 H 30 Z" fill="url(#st-area)" />
      <path className="st-curve" d={curve} fill="none" stroke="url(#st-gold)" strokeWidth="2.8" strokeLinecap="round" filter="url(#st-glow)" />
      {/* Fusée qui suit la courbe, puis reste en apesanteur au sommet */}
      <g className="st-rocket">
        <path className="st-trail" d="M0 10 L3 22 L0 19 L-3 22 Z" fill="rgba(240,199,94,0.55)" />
        <path d="M0 -15 L8 7 L0 3 L-8 7 Z" fill="#F5D77A" filter="url(#st-glow)" />
        <circle cx="0" cy="-3" r="2.2" fill="#070E1D" opacity="0.7" />
        <circle className="st-flame" cy="11" r="4" fill="rgba(240,199,94,0.85)" />
        <animateMotion dur="9s" repeatCount="indefinite" path={curve} rotate="auto" keyPoints="0;1;1" keyTimes="0;0.33;1" calcMode="linear" />
      </g>
      {/* Étincelles au sommet */}
      {[
        [262, 38, 0],
        [274, 48, 0.6],
        [258, 52, 1.2],
      ].map(([cx, cy, d], i) => (
        <circle key={i} className="st-spark" cx={cx} cy={cy} r="1.6" fill="#F5D77A" style={{ animationDelay: `${d}s` }} />
      ))}
    </svg>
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
  return <Scene t={t} art={<TenderFile />} />;
}

function TenderFile() {
  const steps = ["AVIS", "DÉPÔT", "ANR", "ATTRIBUTION"];
  return (
    <svg viewBox="0 0 300 230" className="scene-svg" role="img" aria-label="Dossier d'appel d'offres animé">
      <SceneDefs id="mp" />
      <SceneGrid />
      {/* Dossier */}
      <rect x="36" y="46" width="228" height="140" rx="6" fill="rgba(242,239,230,0.04)" stroke="rgba(242,239,230,0.32)" strokeWidth="1.3" />
      <rect x="36" y="46" width="228" height="22" rx="6" fill="rgba(212,175,55,0.12)" />
      <rect className="mp-title" x="50" y="54" width="70" height="6" rx="2" fill="rgba(240,199,94,0.8)" />
      {/* Progression du dossier (4 pièces sur 4) */}
      <g className="mp-progress">
        <text x="258" y="61.5" textAnchor="end" fill="#A8B3C9" fontSize="7" fontWeight="700" letterSpacing="1">
          DOSSIER 4/4
        </text>
        <rect x="150" y="57" width="62" height="4" rx="2" fill="rgba(168,179,201,0.25)" />
        <rect className="mp-progress-fill" x="150" y="57" width="62" height="4" rx="2" fill="#F5D77A" />
      </g>
      {/* Lignes : le texte se tape, puis la case se coche */}
      {steps.map((s, i) => {
        const y = 88 + i * 24;
        const d = 0.3 + i * 0.6;
        return (
          <g key={s} className="mp-row">
            <rect x="50" y={y - 9} width="14" height="14" rx="2" fill="rgba(212,175,55,0.18)" stroke="#D4AF37" strokeWidth="1.4" />
            <path className="mp-check" style={{ animationDelay: `${d}s` }} d={`M 52 ${y - 2} l 4 4 l 7 -8`} fill="none" stroke="#F5D77A" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
            <text x="74" y={y + 2} fill="#F2EFE6" fontSize="9" letterSpacing="1.3" fontWeight="700">
              {s}
            </text>
            <rect x="140" y={y - 3} width="108" height="5" rx="2.5" fill="rgba(168,179,201,0.12)" />
            <rect className="mp-text" style={{ animationDelay: `${Math.max(0, d - 0.42)}s` }} x="140" y={y - 3} width="108" height="5" rx="2.5" fill="rgba(168,179,201,0.55)" />
          </g>
        );
      })}
      {/* Tampon CONFORME + onde de choc */}
      <circle className="mp-shock" cx="236" cy="172" r="18" fill="none" stroke="#F5D77A" strokeWidth="1.6" />
      <g transform="translate(236 172)">
        <g className="mp-stamp">
          <circle r="18" fill="rgba(7,14,29,0.92)" stroke="#D4AF37" strokeWidth="2" filter="url(#mp-glow)" />
          <circle r="14.5" fill="none" stroke="rgba(212,175,55,0.5)" strokeWidth="0.8" strokeDasharray="2 2" />
          <text y="2.4" textAnchor="middle" fill="#D4AF37" fontSize="6.2" letterSpacing="0.6" fontWeight="800">
            CONFORME
          </text>
        </g>
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* 8. TÉLÉTRAVAIL — globe en rotation, arcs, enveloppe                  */
/* ------------------------------------------------------------------ */
function RemoteScene({ locale }: { locale: Locale }) {
  const t: SceneText =
    locale === "en"
      ? {
          kicker: "Your address, anywhere",
          title: "A Douala address that follows you wherever you work.",
          lead: "Mail received, scanned and forwarded; contracts drafted online; your company stays registered while you travel.",
          bullets: [
            { label: "Mail scanned", value: "Read it from any timezone" },
            { label: "Contracts", value: "Drafted and sent remotely" },
            { label: "Registered company", value: "Compliant while you travel" },
          ],
        }
      : {
          kicker: "Votre adresse, où que vous soyez",
          title: "Une adresse à Douala qui vous suit partout.",
          lead: "Courrier reçu, scanné et réexpédié ; contrats rédigés et négociés en ligne ; votre société reste en règle pendant vos déplacements.",
          bullets: [
            { label: "Courrier scanné", value: "Lisible depuis n'importe quel fuseau" },
            { label: "Contrats", value: "Rédigés et négociés à distance" },
            { label: "Société enregistrée", value: "Conforme pendant vos voyages" },
          ],
        };
  return <Scene t={t} art={<SpinningGlobe />} />;
}

function SpinningGlobe() {
  const arcs = [
    "M 150 134 Q 100 40 62 62",
    "M 150 134 Q 200 40 238 62",
    "M 150 134 Q 70 160 62 172",
    "M 150 134 Q 230 160 238 172",
  ];
  return (
    <svg viewBox="0 0 300 230" className="scene-svg" role="img" aria-label="Globe animé">
      <SceneDefs id="rm" />
      <SceneGrid />
      <defs>
        <clipPath id="rm-globe-clip">
          <circle cx="150" cy="118" r="72" />
        </clipPath>
      </defs>
      {/* Halo du globe */}
      <circle cx="150" cy="118" r="86" fill="url(#rm-aura)" />
      <circle cx="150" cy="118" r="72" fill="rgba(7,14,29,0.6)" stroke="rgba(168,179,201,0.55)" strokeWidth="1.3" />
      {/* Continents stylisés qui défilent + modelé de la sphère */}
      <g clipPath="url(#rm-globe-clip)">
        <g className="rm-land" fill="rgba(212,175,55,0.13)" stroke="rgba(212,175,55,0.4)" strokeWidth="0.7">
          <path d="M 60 90 C 70 82 86 86 92 94 C 98 102 88 110 78 108 C 66 106 52 98 60 90 Z" />
          <path d="M 170 120 C 182 113 198 118 202 130 C 206 142 190 150 178 145 C 166 140 160 127 170 120 Z" />
          <path d="M 120 150 C 130 145 142 150 142 158 C 142 166 128 170 119 165 C 110 160 112 154 120 150 Z" />
          <path d="M 220 70 C 230 65 242 70 242 78 C 242 86 228 88 221 83 C 214 78 214 74 220 70 Z" />
        </g>
        <circle cx="128" cy="94" r="60" fill="url(#rm-aura)" opacity="0.7" />
      </g>
      {/* Méridiens en rotation (illusion de sphère) */}
      <g clipPath="url(#rm-globe-clip)" stroke="rgba(168,179,201,0.35)" strokeWidth="1" fill="none">
        {[0, 1, 2, 3].map((i) => (
          <ellipse key={i} cx="150" cy="118" rx="72" ry="72">
            <animate attributeName="rx" values="72;4;72" dur="10s" begin={`${i * 2.5}s`} repeatCount="indefinite" />
            <animate attributeName="opacity" values="1;0.35;1" dur="10s" begin={`${i * 2.5}s`} repeatCount="indefinite" />
          </ellipse>
        ))}
        <ellipse cx="150" cy="118" rx="72" ry="26" />
        <ellipse cx="150" cy="118" rx="72" ry="52" opacity="0.6" />
        <ellipse cx="150" cy="118" rx="72" ry="4" />
      </g>
      <circle cx="150" cy="118" r="72" fill="none" stroke="rgba(168,179,201,0.55)" strokeWidth="1.3" />
      {/* Douala : le siège, qui pulse */}
      <circle className="rm-hq-pulse" cx="150" cy="134" r="6" fill="none" stroke="#F5D77A" strokeWidth="1.4" />
      <circle cx="150" cy="134" r="4.2" fill="#F5D77A" filter="url(#rm-glow)" />
      <text x="150" y="152" textAnchor="middle" fill="#A8B3C9" fontSize="9" letterSpacing="1.4" fontWeight="600">
        DOUALA
      </text>
      {/* Arcs vers l'extérieur + plis en transit */}
      {arcs.map((d, i) => (
        <g key={i}>
          <path className="rm-arc" d={d} fill="none" stroke="rgba(212,175,55,0.65)" strokeWidth="1.5" strokeDasharray="4 6" style={{ animationDelay: `${i * 0.5}s` }} />
          <circle className="rm-end" cx={i % 2 === 0 ? 62 : 238} cy={i < 2 ? 62 : 172} r="2.4" fill="#F5D77A" style={{ animationDelay: `${i * 0.8}s` }} />
          <circle className="rm-packet" style={{ animationDelay: `${i * 1}s` }} r="2.6" fill="#F5D77A" filter="url(#rm-glow)">
            <animateMotion dur="4s" repeatCount="indefinite" path={d} begin={`${i * 1}s`} keyPoints="0;1;1" keyTimes="0;0.45;1" calcMode="linear" />
          </circle>
        </g>
      ))}
      {/* Enveloppe : un aller-retour sur l'arc supérieur droit */}
      <g className="rm-mail">
        <rect x="-14" y="-9" width="28" height="18" rx="2.5" fill="rgba(7,14,29,0.95)" stroke="#F5D77A" strokeWidth="1.4" />
        <path d="M -14 -7 L 0 3 L 14 -7" fill="none" stroke="#F5D77A" strokeWidth="1.4" strokeLinejoin="round" />
        <animateMotion dur="6s" repeatCount="indefinite" path="M 150 134 Q 200 40 238 62 Q 200 40 150 134" rotate="auto" />
      </g>
      {/* Étoiles */}
      {[
        [40, 40, 0],
        [262, 30, 1.3],
        [28, 150, 2.6],
        [272, 140, 3.8],
      ].map(([cx, cy, d], i) => (
        <circle key={i} className="rm-star" cx={cx} cy={cy} r="1.3" fill="#F2EFE6" style={{ animationDelay: `${d}s` }} />
      ))}
    </svg>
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
      <div className="sector-scene-art">
        <div className="scene-layer scene-layer-back" aria-hidden="true" />
        <div className="scene-layer scene-layer-main">{art}</div>
      </div>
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
