"use client";

// ============================================================================
// FEDPAWA — CaptureAnnotee : capture d'écran réelle + badges numérotés
// superposés (①②③) + liste des légendes dans le même ordre.
//
// Les positions des marqueurs sont exprimées en % de l'image (mesurées
// dans le DOM — voir scripts/mesure_annotations.py).
// ============================================================================

import type { CaptureDoc } from "@/lib/tutoriels-data";

export default function CaptureAnnotee({ capture }: { capture: CaptureDoc }) {
  return (
    <figure className="tut-capture-fig" style={{ margin: "12px 0 4px" }}>
      <div className="tut-capture">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={capture.src} alt={capture.alt} loading="lazy" />
        {(capture.marqueurs ?? []).map((m) => (
          <span
            key={m.num}
            className="tut-marker"
            style={{ left: `${m.x}%`, top: `${m.y}%` }}
            aria-hidden="true"
          >
            {m.num}
          </span>
        ))}
      </div>
      {capture.legendes.length > 0 && (
        <ul className="tut-legendes">
          {capture.legendes.map((l) => (
            <li key={l.num}>
              <span className="tut-leg-num">{l.num}</span>
              <span>{l.texte}</span>
            </li>
          ))}
        </ul>
      )}
    </figure>
  );
}
