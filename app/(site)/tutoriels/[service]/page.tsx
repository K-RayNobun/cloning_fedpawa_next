// ============================================================
// FEDPAWA — Tutoriel d'un service (FR)
// Route : /tutoriels/[service]
// Micro-tutos navigables sans changement d'URL (panneaux + sommaire).
// ============================================================

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import TutorielPage from "@/components/tutoriels/TutorielPage";
import { HUB_FR, tutorielService } from "@/lib/tutoriels-data";
import { SITE_URL } from "@/lib/routes";

const TITRES: Record<string, string> = {
  "creation-entreprise": "Création d'Entreprise",
  domiciliation: "Domiciliation d'Entreprise",
  contrats: "Rédaction de Contrats",
  oapi: "Protection OAPI",
  "conseil-fiscal": "Conseil Juridique & Fiscal",
  compte: "Créer son compte",
};

export function generateStaticParams() {
  return Object.keys(TITRES).map((service) => ({ service }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ service: string }>;
}): Promise<Metadata> {
  const { service } = await params;
  const doc = tutorielService(service, "fr");
  if (!doc) return {};
  return {
    title: {
      absolute: `Tutoriel — ${doc.titre} | FEDPAWA CORPORATE SOLUTIONS`,
    },
    description: `Guide pas à pas illustré : ${doc.sousTitre}`,
    alternates: {
      canonical: `${SITE_URL}/tutoriels/${service}`,
      languages: {
        fr: `${SITE_URL}/tutoriels/${service}`,
        en: `${SITE_URL}/en/tutoriels/${service}`,
        "x-default": `${SITE_URL}/tutoriels/${service}`,
      },
    },
  };
}

export default async function TutorielServicePage({
  params,
}: {
  params: Promise<{ service: string }>;
}) {
  const { service } = await params;
  const doc = tutorielService(service, "fr");
  if (!doc) notFound();
  return <TutorielPage service={doc} hub={HUB_FR} hubHref="/tutoriels" />;
}
