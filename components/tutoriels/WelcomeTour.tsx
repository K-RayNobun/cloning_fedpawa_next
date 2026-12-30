"use client";

// ============================================================================
// FEDPAWA — WelcomeTour : tour de découverte auto-lancé à la PREMIÈRE visite
// du site (mandat tutoriels 2026-12-30).
//
// Comportement (décision client) :
//  - dès la première arrivée sur le site, un court tour guidé présente la
//    navigation, les services et les tutoriels ;
//  - il se termine en indiquant comment le RETROUVER : bouton
//    « Essayer en mode guidé » de la page /tutoriels ;
//  - drapeau localStorage `fedpawa_welcome_tour_done` (ne se relance qu'une
//    fois par navigateur) ; relance possible depuis /tutoriels.
// ============================================================================

import { useEffect, useState } from "react";
import CoachTour, { type CoachStep, type CoachTourLabels } from "./CoachTour";

export const WELCOME_TOUR_DONE_KEY = "fedpawa_welcome_tour_done";

const STEPS_FR: CoachStep[] = [
  {
    title: "Bienvenue chez FEDPAWA Corporate Solutions !",
    text:
      "Découvrons en moins d'une minute comment souscrire à nos services juridiques et fiscaux. " +
      "Suivez le guide — vous pouvez passer ce tour à tout moment.",
  },
  {
    selector: '[data-tuto="services"]',
    title: "Nos cinq services",
    text:
      "Création d'entreprise, domiciliation, rédaction de contrats, protection de la propriété intellectuelle (OAPI) et " +
      "conseil juridique et fiscal : chaque service dispose de sa page dédiée avec ses tarifs et son bouton de souscription.",
  },
  {
    selector: ".hero-actions .btn-primary",
    title: "Souscrire en ligne",
    text:
      "Depuis la page d'un service, le bouton de souscription ouvre un formulaire guidé en plusieurs étapes. " +
      "Un compte avec e-mail vérifié est nécessaire (c'est rapide, et il y a un tutoriel pour ça).",
  },
  {
    selector: '[data-tuto="tutoriels"]',
    title: "Les Tutoriels",
    text:
      "La page Tutoriels contient la documentation illustrée pour chacun des cinq services — navigation, formulaire, " +
      "paiement (Mobile Money, virement bancaire) et signature. C'est aussi là que se trouve le bouton « Essayer en mode guidé ».",
  },
  {
    title: "Pour retrouver ce tutoriel",
    text:
      "Cliquez sur « Tutoriels » dans le menu, puis sur « Essayer en mode guidé » : vous serez emmené dans le vrai formulaire, " +
      "avec un accompagnement pas à pas, sans risque — le tutoriel s'arrête avant tout paiement. Bonne souscription !",
  },
];

const STEPS_EN: CoachStep[] = [
  {
    title: "Welcome to FEDPAWA Corporate Solutions!",
    text:
      "Let's discover in under a minute how to subscribe to our legal and tax services. " +
      "Follow the guide — you can skip this tour at any time.",
  },
  {
    selector: '[data-tuto="services"]',
    title: "Our five services",
    text:
      "Company incorporation, business address, contract drafting, intellectual property protection (OAPI) and " +
      "legal & tax advisory: each service has its own page with pricing and a subscription button.",
  },
  {
    selector: ".hero-actions .btn-primary",
    title: "Subscribe online",
    text:
      "From a service page, the subscription button opens a guided multi-step form. A verified account is required " +
      "(it's quick — and there's a tutorial for it).",
  },
  {
    selector: '[data-tuto="tutoriels"]',
    title: "The Tutorials",
    text:
      "The Tutorials page holds the illustrated documentation for each of the five services — navigation, form, " +
      "payment (Mobile Money, bank transfer) and signature. It's also where the “Try guided mode” button lives.",
  },
  {
    title: "How to find this tour again",
    text:
      "Click “Tutorials” in the menu, then “Try guided mode”: you'll be taken through the real form, step by step, " +
      "risk-free — the tutorial stops before any payment. Happy subscribing!",
  },
];

const LABELS_FR: CoachTourLabels = {
  next: "Suivant",
  prev: "Précédent",
  finish: "Terminer",
  skip: "Passer le tour",
  step: "Étape",
};

const LABELS_EN: CoachTourLabels = {
  next: "Next",
  prev: "Back",
  finish: "Done",
  skip: "Skip tour",
  step: "Step",
};

export default function WelcomeTour({ locale = "fr" }: { locale?: "fr" | "en" }) {
  const [active, setActive] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        if (window.localStorage.getItem(WELCOME_TOUR_DONE_KEY) === "1") return;
        // Ne pas se lancer en même temps qu'un tutoriel de formulaire.
        if (new URLSearchParams(window.location.search).get("tuto") === "1") return;
        // Laisser la page se peindre avant le tour.
        await new Promise((r) => setTimeout(r, 1400));
        if (!cancelled) setActive(true);
      } catch {
        /* localStorage indisponible : pas de tour */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const done = () => {
    try {
      window.localStorage.setItem(WELCOME_TOUR_DONE_KEY, "1");
    } catch {
      /* ignoré */
    }
    setActive(false);
  };

  if (!active) return null;

  return (
    <CoachTour
      steps={locale === "en" ? STEPS_EN : STEPS_FR}
      labels={locale === "en" ? LABELS_EN : LABELS_FR}
      onFinish={done}
      onSkip={done}
    />
  );
}

/** Relance manuelle du tour (bouton de la page /tutoriels). */
export function relancerWelcomeTour() {
  try {
    window.localStorage.removeItem(WELCOME_TOUR_DONE_KEY);
  } catch {
    /* ignoré */
  }
  window.location.reload();
}
