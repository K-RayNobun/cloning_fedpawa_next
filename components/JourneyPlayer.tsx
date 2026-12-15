"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "./icons";

// Lecteur animé « espace client » : simulation pas à pas du déroulé d'un
// dossier, dans l'esprit des visite guidées animées des pages industrie
// professionnelles. Lecture automatique (4 s / étape), pause au survol et au
// focus, contrôles précédent / pause / suivant, désactivé si
// prefers-reduced-motion. La version texte figure sous le lecteur.
export default function JourneyPlayer({ beats, chips, labels, folderLabel }) {
  const count = beats.length;
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const go = useCallback((i) => setIndex(((i % count) + count) % count), [count]);

  // Lecture automatique, suspendue au survol / focus ou si l'utilisateur
  // a mis en pause manuellement, et désactivée en prefers-reduced-motion.
  const hoverPause = useRef(false);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPlaying(false);
      return;
    }
    const tick = () => {
      if (!playing || hoverPause.current) return;
      setIndex((i) => (i + 1) % count);
    };
    timer.current = setInterval(tick, 4000);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [playing, count]);

  const stepLabel = labels.step.replace("{n}", index + 1).replace("{total}", count);
  const beat = beats[index];

  return (
    <div className="journey">
      <div
        className="journey-player"
        onMouseEnter={() => (hoverPause.current = true)}
        onMouseLeave={() => (hoverPause.current = false)}
        onFocus={() => (hoverPause.current = true)}
        onBlur={() => (hoverPause.current = false)}
      >
        {/* Écran simulé de l'espace client */}
        <div className="journey-screen" aria-live="polite">
          <div className="journey-screen-bar" aria-hidden="true">
            <span className="journey-dot" />
            <span className="journey-dot" />
            <span className="journey-dot" />
            <span className="journey-screen-title">Espace client FEDPAWA</span>
          </div>
          <div className="journey-screen-body">
            <span className="journey-folder">
              <Icon name="file" size={14} /> {folderLabel}
            </span>
            <strong className="journey-status">{beat.title}</strong>
            <p className="journey-sub">{beat.sub}</p>
            <div className="journey-progress" aria-hidden="true">
              <div className="journey-progress-fill" style={{ width: `${((index + 1) / count) * 100}%` }} />
            </div>
            <div className="journey-chips" aria-hidden="true">
              {chips.map((chip, i) => (
                <span key={chip} className={`journey-chip ${index >= Math.round((i * count) / chips.length) ? "on" : ""}`}>
                  <Icon name="check" size={12} /> {chip}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Contrôles du lecteur */}
        <div className="journey-controls">
          <button
            type="button"
            className="journey-btn"
            onClick={() => go(index - 1)}
            aria-label={labels.prev}
          >
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M15 5l-7 7 7 7" />
            </svg>
          </button>
          <button
            type="button"
            className="journey-btn"
            onClick={() => setPlaying((pl) => !pl)}
            aria-label={playing ? labels.pause : labels.play}
          >
            {playing ? (
              <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
                <rect x="7" y="5" width="3.4" height="14" rx="1" />
                <rect x="13.6" y="5" width="3.4" height="14" rx="1" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
                <path d="M8 5.5v13l11-6.5z" />
              </svg>
            )}
          </button>
          <button
            type="button"
            className="journey-btn"
            onClick={() => go(index + 1)}
            aria-label={labels.next}
          >
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M9 5l7 7-7 7" />
            </svg>
          </button>
          <span className="journey-count">{stepLabel}</span>
          <div className="journey-dots" role="tablist" aria-label={stepLabel}>
            {beats.map((b, i) => (
              <button
                key={i}
                type="button"
                role="tab"
                aria-selected={index === i}
                aria-label={`${i + 1}. ${b.title}`}
                className={`journey-dot-btn ${index === i ? "active" : ""}`}
                onClick={() => go(i)}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Le même déroulé en mots */}
      <div className="journey-text">
        <h3>{labels.textTitle}</h3>
        <ol>
          {beats.map((b, i) => (
            <li key={i} className={index === i ? "current" : ""}>
              <strong>{b.title}.</strong> {b.sub}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
