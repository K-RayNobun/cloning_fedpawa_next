"use client";

// ==========================================================
// FEDPAWA — Tableau de jalons horizontal animé (solutions métiers).
// Un « board » de jalons qui s'encastrent au défilement, ligne de
// progression dorée — une section animée DISTINCTE par page
// sectorielle (utilisée par « Marchés Publics & Grands Comptes »).
// ==========================================================

import { useEffect, useRef, useState } from "react";

export default function SectorMilestones({
  milestones,
}: {
  milestones: { titre: string; texte: string; badge: string }[];
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [progress, setProgress] = useState(0);
  const [reached, setReached] = useState(1);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf: number | null = null;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = null;
        const rect = el.getBoundingClientRect();
        const vh = window.innerHeight;
        const done = Math.min(1, Math.max(0, (vh * 0.9 - rect.top) / (rect.height + vh * 0.3)));
        setProgress(done);
        setReached(Math.max(1, Math.min(milestones.length, Math.ceil(done * milestones.length) || 1)));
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
  }, [milestones.length]);

  return (
    <div className="smile-wrap" ref={ref}>
      <div className="smile-rail" aria-hidden="true">
        <div className="smile-rail-fill" style={{ width: `${progress * 100}%` }} />
      </div>
      <ol className="smile-steps">
        {milestones.map((m, i) => (
          <li
            key={m.titre}
            className={`smile-step${i < reached ? " reached" : ""}`}
            style={{ transitionDelay: `${i * 90}ms` }}
          >
            <span className="smile-badge">{m.badge}</span>
            <strong>{m.titre}</strong>
            <p>{m.texte}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
