// Tunnel souscription fr — VECTEUR DÉPRÉCIÉ (audit 2026-12-24) :
// l'ancien tunnel 6 étapes n'a AUCUN paiement branché (bouton « Payer » en
// TODO vide). Redirection 307 vers le formulaire générique du service
// demandé ; /tunnel-souscription nu -> domiciliation.
import { redirect } from "next/navigation";

const SERVICE_VERS_FORMULAIRE: Record<string, string> = {
  domiciliation: "/en/souscription/domiciliation",
  creation: "/en/souscription/creation-entreprise",
  "creation-entreprise": "/en/souscription/creation-entreprise",
  fiscalite: "/en/souscription/conseil-fiscal",
  "conseil-fiscal": "/en/souscription/conseil-fiscal",
  oapi: "/en/souscription/oapi",
  contrats: "/en/souscription/contrats",
};

export default function TunnelPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string; pack?: string }>;
}) {
  const sp = typeof searchParams === "object" ? searchParams : ({} as any);
  const cible =
    SERVICE_VERS_FORMULAIRE[String(sp?.service ?? "").toLowerCase()] ??
    "/en/souscription/domiciliation";
  redirect(cible);
}
