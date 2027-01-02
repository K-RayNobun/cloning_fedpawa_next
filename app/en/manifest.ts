// ==========================================================
// FEDPAWA — Web App Manifest EN (KEEN-0085)
// La PWA installée depuis /en démarre en anglais (start_url /en).
// ==========================================================

import type { MetadataRoute } from "next";
import { buildManifest } from "@/lib/manifest";

export default function manifest(): MetadataRoute.Manifest {
  return buildManifest("en");
}
