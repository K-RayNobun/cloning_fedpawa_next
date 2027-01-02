// robots.txt (audit SEO) — parité robots.txt source : pages
// privées (espace client, admin, auth, tunnel, souscription)
// exclues, sitemap déclaré. FR racine + miroir /en.

import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/routes";

/** Chemins privés (KEEN-0070 : alignés sur l'arborescence RÉELLE — les
 * anciens chemins sont conservés pour compat, les routes renommées/
 * ajoutées sont couvertes). FR + miroir /en. */
const privatePaths = [
  "/espace-client",
  "/espace-admin",
  "/admin-dashboard",
  "/admin",
  "/admin-document",
  "/authentification",
  "/mot-de-passe-oublie",
  "/tunnel-souscription",
  "/souscription-domiciliation",
  "/souscription",
  "/souscription-nouveau-flux",
  "/client",
  "/notifications",
  "/contrat-a-signer",
  "/verification-email",
];

export default function robots(): MetadataRoute.Robots {
  const disallow = [...privatePaths, ...privatePaths.map((p) => "/en" + p)];

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow,
    },
    sitemap: SITE_URL + "/sitemap.xml",
  };
}
