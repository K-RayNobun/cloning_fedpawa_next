// ==========================================================
// FEDPAWA — Web App Manifest FR (KEEN-0085)
// Doc Next 16 : fichier spécial app/manifest.ts rendu sur
// /manifest.webmanifest. Le miroir EN est app/en/manifest.ts.
// ==========================================================

import type { MetadataRoute } from "next";
import { buildManifest } from "@/lib/manifest";

export default function manifest(): MetadataRoute.Manifest {
  return buildManifest("fr");
}
