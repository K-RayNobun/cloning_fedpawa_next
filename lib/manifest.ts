// ==========================================================
// FEDPAWA — Web App Manifest par locale (KEEN-0085)
// Builder partagé entre /manifest.webmanifest (fr) et
// /en/manifest.webmanifest (en) — la PWA installée depuis /en
// démarre en anglais. Icônes générées par ImageMagick depuis
// public/assets/images/logo.jpg.
// ==========================================================

import type { MetadataRoute } from "next";

export function buildManifest(locale: "fr" | "en"): MetadataRoute.Manifest {
  const en = locale === "en";
  return {
    name: "FEDPAWA Corporate Solutions",
    short_name: "FEDPAWA",
    description: en
      ? "Company domiciliation, company incorporation, tax advisory, OAPI protection and contract drafting in Douala, Logpom (Cameroon)."
      : "Domiciliation d'entreprises, création d'entreprise, conseil fiscal, protection OAPI et rédaction de contrats à Douala, Logpom (Cameroun).",
    start_url: en ? "/en" : "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait-primary",
    lang: locale,
    dir: "auto",
    background_color: "#FAF9F6",
    theme_color: "#15294D",
    categories: ["business", "productivity", "finance"],
    icons: [
      { src: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512x512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-icon-192x192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/icons/maskable-icon-512x512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
