"use client";

import { useState } from "react";
import { Icon } from "./icons";

// Composant 3 — Comparateur interactif « Sans / Avec FEDPAWA » :
// bascule animée, chaque rangée révèle la situation inverse.
export default function CompareToggle({ rows, locale = "fr" }) {
  const [mode, setMode] = useState("avec"); // "sans" | "avec"
  const t =
    locale === "en"
      ? { without: "On my own", with: "With FEDPAWA", hint: "Switch to compare both situations." }
      : { without: "Seul", with: "Avec FEDPAWA", hint: "Basculez pour comparer les deux situations." };

  return (
    <>
      <div className="compare-switch">
        <div className="switch-group" role="group" aria-label={t.hint}>
          <button
            type="button"
            className={`switch-btn ${mode === "sans" ? "active-sans" : ""}`}
            aria-pressed={mode === "sans"}
            onClick={() => setMode("sans")}
          >
            <Icon name="user" size={15} /> {t.without}
          </button>
          <button
            type="button"
            className={`switch-btn ${mode === "avec" ? "active-avec" : ""}`}
            aria-pressed={mode === "avec"}
            onClick={() => setMode("avec")}
          >
            <Icon name="shield" size={15} /> {t.with}
          </button>
        </div>
      </div>

      <div className="compare-rows">
        {rows.map((r, i) => (
          <div className={`compare-row ${mode === "avec" ? "is-avec" : ""}`} key={i}>
            <span className="compare-row-label">
              <Icon name={r.icon} size={17} /> {r.label}
            </span>
            <div className="compare-row-values">
              <p className={`compare-val sans ${mode === "sans" ? "shown" : "hidden-val"}`}>{r.sans}</p>
              <p className={`compare-val avec ${mode === "avec" ? "shown" : "hidden-val"}`}>{r.avec}</p>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
