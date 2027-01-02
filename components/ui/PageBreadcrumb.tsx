"use client";

// ============================================================
// FEDPAWA — Fil d'Ariane automatique (KEEN-0072)
// Composant client (usePathname) rendu par PageHero — toute
// route à profondeur >= 2 expose un repère hiérarchique cliquable
// racine -> page courante (nav > ol, aria-label).
// ============================================================

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function PageBreadcrumb() {
  const pathname = usePathname();
  const segments = (typeof pathname === "string" ? pathname.replace(/\/+$/, "") : "")
    .split("/")
    .filter(Boolean);
  if (segments.length === 0) return null;

  const isEn = segments[0] === "en";
  const crumbs = segments.filter((seg) => seg !== "en");
  // Racine ou profondeur 1 : aucun fil d'Ariane nécessaire.
  if (crumbs.length < 2) return null;

  return (
    <nav aria-label={isEn ? "Breadcrumb" : "Fil d'Ariane"} className="hero-breadcrumb">
      <ol
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "6px",
          listStyle: "none",
          margin: 0,
          padding: 0,
          fontSize: "13px",
          color: "inherit",
          opacity: 0.85,
        }}
      >
        <li>
          <Link href={isEn ? "/en" : "/"}>{isEn ? "Home" : "Accueil"}</Link>
        </li>
        {crumbs.map((seg, i) => {
          const href = (isEn ? "/en/" : "/") + crumbs.slice(0, i + 1).join("/");
          const label = decodeURIComponent(seg)
            .replace(/-/g, " ")
            .replace(/^./, (c) => c.toUpperCase());
          const isLast = i === crumbs.length - 1;
          return (
            <li key={href}>
              {isLast ? (
                <span aria-current="page">{label}</span>
              ) : (
                <Link href={href}>{label}</Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
