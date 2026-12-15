"use client";

import { useEffect, useRef, useState } from "react";

// Timeline verticale (B5) : apparition progressive au défilement,
// désactivée si prefers-reduced-motion (géré en CSS), jamais rejouée au retour.
export default function Timeline({ steps, title, text }: { steps: [string, string][]; title?: string; text?: string }) {
  const refs = useRef<(HTMLLIElement | null)[]>([]);
  const [visible, setVisible] = useState(() => new Set<number>());

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        setVisible((prev) => {
          let changed = false;
          const next = new Set(prev);
          entries.forEach((e) => {
            const idx = Number((e.target as HTMLElement).dataset?.index);
            if (e.isIntersecting && !next.has(idx)) {
              next.add(idx);
              changed = true;
            }
          });
          return changed ? next : prev;
        });
      },
      { threshold: 0.3 }
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div className="timeline-wrap">
      {title ? <h3 className="timeline-title">{title}</h3> : null}
      {text ? <p className="timeline-text">{text}</p> : null}
      <ol className="timeline">
        {steps.map(([stepTitle, stepText], i) => (
          <li
            key={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            data-index={i}
            className={`timeline-item ${visible.has(i) ? "in-view" : ""}`}
          >
            <span className="timeline-dot" aria-hidden="true">{i + 1}</span>
            <div className="timeline-copy">
              <strong>{stepTitle}</strong>
              <p>{stepText}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}