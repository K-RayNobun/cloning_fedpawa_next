"use client";

// ============================================================================
// FEDPAWA — TutorielPage : page de documentation d'un service.
//
// Mandat 2026-12-30 : les MICRO-TUTOS se naviguent SANS changement d'URL —
// un sommaire latéral (ou en ligne sur mobile) bascule le panneau visible,
// et les boutons « Précédent / Suivant » en bas de panneau enchaînent
// d'un micro-tuto à l'autre. Barre d'ancrage : la position est rappelée
// (« Micro-tuto 2 sur 6 ») et le panneau défile en haut de page.
// ============================================================================

import { useState } from "react";
import type { TutorielServiceDoc, TutorielsHubCopy } from "@/lib/tutoriels-data";
import CaptureAnnotee from "./CaptureAnnotee";

export default function TutorielPage({
  service,
  hub,
  hubHref,
}: {
  service: TutorielServiceDoc;
  hub: TutorielsHubCopy;
  hubHref: string;
}) {
  const [index, setIndex] = useState(0);
  const total = service.microTutos.length;
  const courant = service.microTutos[index];

  const aller = (i: number) => {
    const cible = Math.max(0, Math.min(i, total - 1));
    setIndex(cible);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <div className="tut-page">
      <div className="container">
        <a href={hubHref} className="tut-back">{hub.retourHub}</a>

        <div className="tut-layout">
          {/* ------------------ Sommaire (sans changement d'URL) ---------- */}
          <aside className="tut-summary" aria-label={hub.resumeTitre}>
            <h2>{hub.resumeTitre}</h2>
            <ol className="tut-summary-list">
              {service.microTutos.map((mt, i) => (
                <li
                  key={mt.id}
                  className={i === index ? "is-active" : i < index ? "is-done" : ""}
                >
                  <button type="button" onClick={() => aller(i)}>
                    <span className="tut-summary-num">{i + 1}</span>
                    <span>{mt.titre}</span>
                  </button>
                </li>
              ))}
            </ol>
          </aside>

          {/* ------------------ Panneau courant ---------------------------- */}
          <article className="tut-panel" aria-live="polite">
            <div className="tut-panel-header">
              <span className="tut-panel-num">{index + 1}</span>
              <h2>{courant.titre}</h2>
            </div>
            {courant.duree && (
              <p className="tut-panel-intro" style={{ marginTop: 0 }}>
                {courant.duree}
                {courant.intro ? ` — ${courant.intro}` : ""}
              </p>
            )}

            {courant.blocs.map((b, i) => (
              <div className="tut-bloc" key={i}>
                {b.titre && <h3>{b.titre}</h3>}
                {b.texte && <p>{b.texte}</p>}
                {b.capture && <CaptureAnnotee capture={b.capture} />}
                {b.liste && (
                  <ul style={{ margin: "6px 0 0 20px", color: "#33415c", fontSize: "0.9rem", lineHeight: 1.6 }}>
                    {b.liste.map((li, j) => (
                      <li key={j}>{li}</li>
                    ))}
                  </ul>
                )}
                {b.astuce && (
                  <p className="tut-note tut-note-gold">
                    <strong>{hub.etapes === "Steps" ? "Tip: " : "Astuce : "}</strong>
                    {b.astuce}
                  </p>
                )}
                {b.note && <p className="tut-note">{b.note}</p>}
                {b.noteDoree && (
                  <p className="tut-note tut-note-gold">{b.noteDoree}</p>
                )}
              </div>
            ))}

            {/* ------------------ Navigation bas de panneau ---------------- */}
            <div className="tut-panel-nav">
              <button
                type="button"
                className="tut-panel-nav-btn tut-panel-nav-prev"
                onClick={() => aller(index - 1)}
                disabled={index === 0}
                style={{ opacity: index === 0 ? 0.4 : 1, cursor: index === 0 ? "default" : "pointer" }}
              >
                {hub.prev}
              </button>
              <span className="tut-panel-nav-position">
                {hub.positionPattern
                  .replace("{c}", String(index + 1))
                  .replace("{t}", String(total))}
              </span>
              <button
                type="button"
                className={
                  "tut-panel-nav-btn tut-panel-nav-next" +
                  (index === total - 1 ? " tut-is-final" : "")
                }
                onClick={() => (index === total - 1 ? undefined : aller(index + 1))}
                disabled={index === total - 1}
                style={{ opacity: index === total - 1 ? 0.4 : 1, cursor: index === total - 1 ? "default" : "pointer" }}
              >
                {index === total - 1 ? hub.finish : hub.next}
              </button>
            </div>
          </article>
        </div>
      </div>
    </div>
  );
}
