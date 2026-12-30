"use client";

// ============================================================================
// FEDPAWA — CoachTour : moteur générique de visite guidée (spotlight).
//
// Mandat tutoriels (2026-12-30) : utilisé par le tour de première visite
// (WelcomeTour) et par tout parcours guidé à épingles. Chaque étape cible un
// sélecteur CSS : l'élément est mis en avant (encadré doré + assombrissement
// du reste de la page) et une infobulle explique quoi faire. Sans sélecteur,
// l'étape s'affiche centrée (introduction / conclusion).
//
// Accessibilité : boutons réels, focus sur l'infobulle à chaque étape,
// Escape passe le tour, le scroll suit la cible.
// ============================================================================

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

export interface CoachStep {
  /** Sélecteur CSS de la cible. undefined = étape centrée (intro/fin). */
  selector?: string;
  title: string;
  text: string;
}

export interface CoachTourLabels {
  next: string;
  prev: string;
  finish: string;
  skip: string;
  step: string;
}

interface Rect {
  top: number;
  left: number;
  width: number;
  height: number;
}

export default function CoachTour({
  steps,
  onFinish,
  onSkip,
  labels,
}: {
  steps: CoachStep[];
  onFinish?: () => void;
  onSkip?: () => void;
  labels: CoachTourLabels;
}) {
  const [index, setIndex] = useState(0);
  const [rect, setRect] = useState<Rect | null>(null);
  const [found, setFound] = useState(true);
  const tipRef = useRef<HTMLDivElement | null>(null);

  const total = steps.length;
  const step = steps[Math.min(index, total - 1)];

  const measure = useCallback(() => {
    if (!step?.selector) {
      setRect(null);
      return;
    }
    const el = document.querySelector(step.selector);
    if (!el) {
      setFound(false);
      setRect(null);
      return;
    }
    setFound(true);
    const r = el.getBoundingClientRect();
    // Marge autour de la cible pour l'encadré doré.
    setRect({
      top: r.top - 6,
      left: r.left - 6,
      width: r.width + 12,
      height: r.height + 12,
    });
  }, [step]);

  // Mesure initiale + suivi scroll/resize (rAF pour rester fluide).
  useLayoutEffect(() => {
    measure();
    let raf = 0;
    const onMove = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(measure);
    };
    window.addEventListener("scroll", onMove, { passive: true });
    window.addEventListener("resize", onMove);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onMove);
      window.removeEventListener("resize", onMove);
    };
  }, [measure]);

  // Amener la cible dans le viewport + focus infobulle.
  useEffect(() => {
    if (step?.selector) {
      const el = document.querySelector(step.selector);
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    const t = setTimeout(() => tipRef.current?.focus(), 380);
    return () => clearTimeout(t);
  }, [index, step]);

  // Escape = passer le tour ; flèches = naviguer.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onSkip?.();
      }
      if (e.key === "ArrowRight") {
        setIndex((i) => Math.min(i + 1, total - 1));
      }
      if (e.key === "ArrowLeft") {
        setIndex((i) => Math.max(i - 1, 0));
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [total, onSkip]);

  if (total === 0 || !step) return null;

  const next = () => {
    if (index >= total - 1) {
      onFinish?.();
    } else {
      setIndex(index + 1);
    }
  };
  const prev = () => setIndex(Math.max(index - 1, 0));

  // Position de l'infobulle : sous la cible si la place le permet, sinon au-dessus.
  let tipStyle: React.CSSProperties = {};
  if (rect && found) {
    const below = rect.top + rect.height + 16;
    const fitsBelow = below + 220 < window.innerHeight;
    tipStyle = fitsBelow
      ? { top: below, left: Math.max(16, Math.min(rect.left, window.innerWidth - 416)) }
      : { top: Math.max(16, rect.top - 236), left: Math.max(16, Math.min(rect.left, window.innerWidth - 416)) };
  }

  return (
    <div className="coach-tour" role="dialog" aria-modal="true" aria-label={step.title}>
      {/* Voile assombri — les clics y sont bloqués (seule l'infobulle est active) */}
      <div className="coach-tour-overlay" onClick={() => onSkip?.()} />

      {/* Spotlight : encadré doré + « trou » autour de la cible */}
      {rect && found && (
        <div
          className="coach-tour-spot"
          style={{ top: rect.top, left: rect.left, width: rect.width, height: rect.height }}
          aria-hidden="true"
        />
      )}

      {/* Infobulle */}
      <div
        ref={tipRef}
        className={"coach-tour-tip" + (rect && found ? "" : " coach-tour-tip-center")}
        style={rect && found ? tipStyle : undefined}
        tabIndex={-1}
      >
        <span className="coach-tour-badge">
          {labels.step} {index + 1}/{total}
        </span>
        <h3 className="coach-tour-title">{step.title}</h3>
        <p className="coach-tour-text">{step.text}</p>
        <div className="coach-tour-actions">
          <button type="button" className="coach-tour-skip" onClick={() => onSkip?.()}>
            {labels.skip}
          </button>
          <span className="coach-tour-nav">
            {index > 0 && (
              <button type="button" className="coach-tour-btn coach-tour-btn-ghost" onClick={prev}>
                {labels.prev}
              </button>
            )}
            <button type="button" className="coach-tour-btn" onClick={next}>
              {index >= total - 1 ? labels.finish : labels.next}
            </button>
          </span>
        </div>
      </div>
    </div>
  );
}
