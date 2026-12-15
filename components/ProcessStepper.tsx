"use client";

import { useEffect, useRef, useState } from "react";

// Composant 5 — Stepper de processus scroll-driven : la ligne de progression
// se remplit au défilement, chaque étape passée s'allume en or, étapes cliquables.
export default function ProcessStepper({ steps }) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [progress, setProgress] = useState(0); // 0 → 1
  const [reached, setReached] = useState(1); // nombre d'étapes franchies

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    let raf = null;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = null;
        const rect = el.getBoundingClientRect();
        const vh = window.innerHeight;
        // Progression : démarre quand le haut du bloc atteint 80 % du viewport,
        // se termine quand le bas du bloc atteint 40 % du viewport.
        const start = vh * 0.85;
        const end = vh * 0.35;
        const top = rect.top;
        const bottom = rect.bottom;
        const total = bottom - top + (start - end);
        const done = Math.min(1, Math.max(0, (start - top) / Math.max(1, total)));
        setProgress(done);
        setReached(Math.max(1, Math.min(steps.length, Math.ceil(done * steps.length) || 1)));
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [steps.length]);

  return (
    <div className="process-wrap" ref={wrapRef}>
      <div className="process-rail" aria-hidden="true">
        <div className="process-rail-fill" style={{ height: `${progress * 100}%` }} />
      </div>
      <ol className="process-steps">
        {steps.map(([title, text], i) => (
          <li
            key={i}
            className={`process-step ${i < reached ? "reached" : ""}`}
            onClick={() =>
              document.getElementById(`process-step-${i}`)?.scrollIntoView({ block: "center" })
            }
            id={`process-step-${i}`}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                document.getElementById(`process-step-${i}`)?.scrollIntoView({ block: "center" });
              }
            }}
          >
            <span className="process-step-dot" aria-hidden="true">{i + 1}</span>
            <div>
              <strong>{title}</strong>
              <p>{text}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
