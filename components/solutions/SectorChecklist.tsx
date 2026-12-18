"use client";

// ==========================================================
// FEDPAWA — Checklist animée sectorielle (solutions métiers).
// Les vérifications apparaissent en cascade au défilement avec
// coche animée — une section animée DISTINCTE par page sectorielle
// (utilisée par « Télétravail & Nomades Numériques »).
// Réduit au silence si prefers-reduced-motion.
// ==========================================================

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/site/icons";

export default function SectorChecklist({
  title,
  items,
}: {
  title: string;
  items: { titre: string; texte: string }[];
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div className="schk-wrap" ref={ref}>
      <h3 className="schk-title">{title}</h3>
      <ul className="schk-list">
        {items.map((item, i) => (
          <li
            key={item.titre}
            className={`schk-item${visible ? " visible" : ""}`}
            style={{ transitionDelay: `${i * 160}ms` }}
          >
            <span className={`schk-check${visible ? " drawn" : ""}`} aria-hidden="true">
              <Icon name="check" size={15} />
            </span>
            <div>
              <strong>{item.titre}</strong>
              <p>{item.texte}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
