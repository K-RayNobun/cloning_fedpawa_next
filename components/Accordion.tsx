"use client";

import { useState } from "react";

// Accordéon accessible : aria-expanded / aria-controls, un seul panneau
// ouvert à la fois, navigation clavier native (éléments <button>).
export default function Accordion({ items, compact = false }) {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <div className={`accordion ${compact ? "compact" : ""}`}>
      {items.map((item, i) => {
        const open = openIndex === i;
        const panelId = `acc-panel-${i}-${item.q.slice(0, 8).replace(/\W/g, "")}`;
        return (
          <div className={`acc-item ${open ? "open" : ""}`} key={i}>
            <button
              type="button"
              className="acc-trigger"
              aria-expanded={open}
              aria-controls={panelId}
              onClick={() => setOpenIndex(open ? -1 : i)}
            >
              <span>{item.q}</span>
              <span className="acc-chevron" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </span>
            </button>
            <div id={panelId} className="acc-panel" role="region" hidden={!open}>
              <p>{item.a}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
