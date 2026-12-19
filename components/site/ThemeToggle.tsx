"use client";

// ============================================================
// FEDPAWA — ThemeToggle : bouton icône soleil / lune.
// Bascule html[data-mode] entre « dark » (navy, défaut du site)
// et « light », avec persistance localStorage « fedpawa-mode ».
// Les deux thèmes sont définis dans styles/complex.css
// (html[data-mode="dark"] et :root).
// ============================================================

import { useEffect, useState } from "react";
import { Icon } from "./icons";

type Mode = "dark" | "light";

export default function ThemeToggle({
  id,
  className = "",
  size = 18,
  label,
}: {
  id?: string;
  className?: string;
  size?: number;
  label?: string;
}) {
  const [mode, setMode] = useState<Mode>("dark");

  // Application au montage uniquement (client) : pas de mismatch
  // d'hydratation — le HTML serveur reste sur le défaut dark.
  useEffect(() => {
    let stored: string | null = null;
    try {
      stored = window.localStorage.getItem("fedpawa-mode");
    } catch {
      /* localStorage indisponible */
    }
    const initial: Mode = stored === "light" ? "light" : "dark";
    setMode(initial);
    document.documentElement.dataset.mode = initial;
  }, []);

  const toggle = () => {
    const next: Mode = mode === "dark" ? "light" : "dark";
    setMode(next);
    document.documentElement.dataset.mode = next;
    try {
      window.localStorage.setItem("fedpawa-mode", next);
    } catch {
      /* persistance indisponible */
    }
  };

  return (
    <button
      type="button"
      id={id}
      className={`mode-toggle${className ? ` ${className}` : ""}`}
      aria-label={label || "Basculer le thème sombre / clair"}
      title={mode === "dark" ? "Thème clair" : "Thème sombre"}
      onClick={toggle}
    >
      {mode === "dark" ? <Icon name="sun" size={size} /> : <Icon name="moon" size={size} />}
    </button>
  );
}
