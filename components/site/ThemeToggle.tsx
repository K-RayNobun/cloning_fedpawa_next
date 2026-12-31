"use client";

// ==========================================================
// FEDPAWA — ThemeToggle : bouton icône soleil / lune.
// Bascule html[data-mode] entre « light » (thème clair, DÉFAUT du site
// — mandat client) et « dark » (navy), avec persistance localStorage
// « fedpawa-theme-mode-v2 » (clé v2 : les anciens choix « dark »
// persistés sous l'ancienne clé sont ignorés pour que tout le monde
// reparte en clair), synchronisation multi-onglets (event storage) et
// état initial appliqué avant peinture par le script inline des
// layouts (anti-flash). Les tokens clairs sont définis dans le bloc
// html[data-mode="light"] de reference-theme.css.
// ==========================================================

import { useEffect, useState } from "react";
import { Icon } from "./icons";

type Mode = "dark" | "light";

// v2 — reset volontaire : l'ancienne clé « fedpawa-theme-mode »
// contenait souvent « dark » (choix hérité de l'époque où le sombre
// était le défaut) ; la v2 repart sur le défaut clair.
export const THEME_STORAGE_KEY = "fedpawa-theme-mode-v2";

export function applyThemeMode(mode: Mode): void {
  document.documentElement.dataset.mode = mode;
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, mode);
  } catch {
    /* localStorage indisponible : choix non persisté */
  }
}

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
  const [mode, setMode] = useState<Mode>("light");

  // État réel lu après montage (le script inline a déjà posé
  // l'attribut avant la première peinture).
  useEffect(() => {
    setMode(document.documentElement.dataset.mode === "light" ? "light" : "dark");
  }, []);

  // Synchronisation multi-onglets.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === THEME_STORAGE_KEY && (e.newValue === "light" || e.newValue === "dark")) {
        setMode(e.newValue);
        document.documentElement.dataset.mode = e.newValue;
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const toggle = () => {
    const next: Mode = mode === "dark" ? "light" : "dark";
    setMode(next);
    applyThemeMode(next);
  };

  return (
    <button
      type="button"
      id={id}
      className={`mode-toggle ${className}`.trim()}
      aria-label={label || "Basculer le thème sombre / clair"}
      aria-pressed={mode === "light"}
      title={mode === "dark" ? "Thème clair" : "Thème sombre"}
      onClick={toggle}
    >
      {mode === "dark" ? <Icon name="sun" size={size} /> : <Icon name="moon" size={size} />}
    </button>
  );
}
