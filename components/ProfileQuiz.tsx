"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Icon } from "./icons";

// Composant 1 — Quiz « Trouvez votre profil » : 4 questions, score par profil,
// écran de résultat animé avec lien direct vers la page profil recommandée.
const QUESTIONS = {
  fr: [
    {
      q: "Où se trouve votre entreprise (ou votre projet) ?",
      options: [
        { label: "À l'étranger, je n'y suis pas au Cameroun", icon: "globe", scores: { diaspora: 2, "investisseur-etranger": 1 } },
        { label: "Au Cameroun, autour de moi", icon: "pin", scores: { "entrepreneur-local": 2 } },
        { label: "Partout : je vise plusieurs pays de la zone", icon: "globe", scores: { "investisseur-etranger": 2, diaspora: 1 } },
        { label: "Elle existe déjà et emploie du monde", icon: "building", scores: { "pme-existante": 2 } },
      ],
    },
    {
      q: "Quelle est votre priorité aujourd'hui ?",
      options: [
        { label: "Créer mon entreprise sans voyager", icon: "plane", scores: { diaspora: 2 } },
        { label: "Formaliser une activité qui tourne déjà", icon: "rocket", scores: { "entrepreneur-local": 2, "pme-existante": 1 } },
        { label: "Structurer une implantation et protéger ma marque", icon: "shield", scores: { "investisseur-etranger": 2 } },
        { label: "Reprendre le contrôle fiscal, social et contractuel", icon: "coins", scores: { "pme-existante": 2 } },
      ],
    },
    {
      q: "Ce qui vous inquiète le plus ?",
      options: [
        { label: "Confier mon argent à un intermédiaire inconnu", icon: "user", scores: { diaspora: 2 } },
        { label: "Choisir la mauvaise forme juridique", icon: "file", scores: { "entrepreneur-local": 2 } },
        { label: "Perdre mes droits sur ma marque dans la zone OAPI", icon: "shield", scores: { "investisseur-etranger": 2 } },
        { label: "Rater une échéance et payer des pénalités", icon: "clock", scores: { "pme-existante": 2 } },
      ],
    },
    {
      q: "Comment préférez-vous être accompagné ?",
      options: [
        { label: "À 100 % à distance, avec suivi en ligne", icon: "globe", scores: { diaspora: 2, "investisseur-etranger": 1 } },
        { label: "En rendez-vous en agence à Douala", icon: "pin", scores: { "entrepreneur-local": 2, "pme-existante": 1 } },
        { label: "Avec un interlocuteur unique et un reporting régulier", icon: "chart", scores: { "investisseur-etranger": 2, "pme-existante": 2 } },
        { label: "Au rythme de mon entreprise, sans engagement long", icon: "clock", scores: { "pme-existante": 1, "entrepreneur-local": 1 } },
      ],
    },
  ],
  en: [
    {
      q: "Where is your company (or your project) based?",
      options: [
        { label: "Abroad — I am not in Cameroon", icon: "globe", scores: { diaspora: 2, "investisseur-etranger": 1 } },
        { label: "In Cameroon, around me", icon: "pin", scores: { "entrepreneur-local": 2 } },
        { label: "Everywhere: I target several countries in the region", icon: "globe", scores: { "investisseur-etranger": 2, diaspora: 1 } },
        { label: "It already exists and employs people", icon: "building", scores: { "pme-existante": 2 } },
      ],
    },
    {
      q: "What is your priority today?",
      options: [
        { label: "Create my company without travelling", icon: "plane", scores: { diaspora: 2 } },
        { label: "Formalise an activity that is already running", icon: "rocket", scores: { "entrepreneur-local": 2, "pme-existante": 1 } },
        { label: "Structure a market entry and protect my brand", icon: "shield", scores: { "investisseur-etranger": 2 } },
        { label: "Regain control of tax, social and contractual matters", icon: "coins", scores: { "pme-existante": 2 } },
      ],
    },
    {
      q: "What worries you most?",
      options: [
        { label: "Entrusting my money to an unknown middleman", icon: "user", scores: { diaspora: 2 } },
        { label: "Choosing the wrong legal form", icon: "file", scores: { "entrepreneur-local": 2 } },
        { label: "Losing my brand rights across the OAPI area", icon: "shield", scores: { "investisseur-etranger": 2 } },
        { label: "Missing a deadline and paying penalties", icon: "clock", scores: { "pme-existante": 2 } },
      ],
    },
    {
      q: "How do you prefer to be supported?",
      options: [
        { label: "100% remotely, with online tracking", icon: "globe", scores: { diaspora: 2, "investisseur-etranger": 1 } },
        { label: "With appointments at the Douala office", icon: "pin", scores: { "entrepreneur-local": 2, "pme-existante": 1 } },
        { label: "With one single contact and regular reporting", icon: "chart", scores: { "investisseur-etranger": 2, "pme-existante": 2 } },
        { label: "At my company's pace, no long commitment", icon: "clock", scores: { "pme-existante": 1, "entrepreneur-local": 1 } },
      ],
    },
  ],
};

export default function ProfileQuiz({ profiles, locale = "fr" }) {
  const t = locale === "en";
  const [step, setStep] = useState(0); // index de question, questions.length = résultat
  const [scores, setScores] = useState({});
  const questions = t ? QUESTIONS.en : QUESTIONS.fr;
  const done = step >= questions.length;

  const result = useMemo(() => {
    if (!done) return null;
    const sorted = (Object.entries(scores) as [string, number][]).sort((a, b) => b[1] - a[1]);
    return profiles.find((p) => p.slug === sorted[0]?.[0]) || profiles[0];
  }, [done, scores, profiles]);

  const pick = (optScores) => {
    setScores((prev) => {
      const next = { ...prev };
      Object.entries(optScores).forEach(([slug, pts]) => {
        next[slug] = (next[slug] || 0) + pts;
      });
      return next;
    });
    setStep((s) => s + 1);
  };

  const restart = () => {
    setScores({});
    setStep(0);
  };

  const pct = Math.round((Math.min(step, questions.length) / questions.length) * 100);
  const p = locale === "en" ? "/en" : "";

  const uiTxt = t
    ? { title: "Find your profile", result: "Your profile", cta: "Open my profile page", restart: "Start over", question: "Question" }
    : { title: "Trouvez votre profil", result: "Votre profil", cta: "Ouvrir ma page profil", restart: "Recommencer", question: "Question" };

  return (
    <div className="quiz" id="quiz">
      {!done ? (
        <>
          <div className="quiz-progress">
            <span className="quiz-progress-count">
              {uiTxt.question} {step + 1}/{questions.length}
            </span>
            <div className="quiz-progress-track">
              <div className="quiz-progress-fill" style={{ width: `${pct}%` }} />
            </div>
          </div>
          <h3 className="quiz-question">{questions[step].q}</h3>
          <div className="quiz-options">
            {questions[step].options.map((opt, i) => (
              <button type="button" key={i} className="quiz-option" onClick={() => pick(opt.scores)}>
                <span className="quiz-option-icon" aria-hidden="true">
                  <Icon name={opt.icon} size={20} />
                </span>
                {opt.label}
              </button>
            ))}
          </div>
        </>
      ) : (
        <div className="quiz-result">
          <span className="quiz-result-badge">{uiTxt.result}</span>
          <div className="quiz-result-icon" aria-hidden="true">
            <Icon name={result.icon} size={38} />
          </div>
          <h3>{result.content.label}</h3>
          <p>{result.content.tagline}</p>
          <div className="quiz-result-actions">
            <Link href={`${p}/profils/${result.slug}`} className="btn btn-primary">
              {uiTxt.cta}
            </Link>
            <button type="button" className="btn btn-ghost" onClick={restart}>
              {uiTxt.restart}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
