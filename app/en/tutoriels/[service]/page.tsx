// ============================================================
// FEDPAWA — Tutoriel d'un service (EN)
// Route : /en/tutoriels/[service]
// ============================================================

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import TutorielPage from "@/components/tutoriels/TutorielPage";
import { HUB_EN, tutorielService } from "@/lib/tutoriels-data";
import { SITE_URL } from "@/lib/routes";

const SLUGS = [
  "creation-entreprise",
  "domiciliation",
  "contrats",
  "oapi",
  "conseil-fiscal",
  "compte",
];

export function generateStaticParams() {
  return SLUGS.map((service) => ({ service }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ service: string }>;
}): Promise<Metadata> {
  const { service } = await params;
  const doc = tutorielService(service, "en");
  if (!doc) return {};
  return {
    title: {
      absolute: `Tutorial — ${doc.titre} | FEDPAWA CORPORATE SOLUTIONS`,
    },
    description: `Step-by-step illustrated guide: ${doc.sousTitre}`,
    alternates: {
      canonical: `${SITE_URL}/en/tutoriels/${service}`,
      languages: {
        fr: `${SITE_URL}/tutoriels/${service}`,
        en: `${SITE_URL}/en/tutoriels/${service}`,
        "x-default": `${SITE_URL}/tutoriels/${service}`,
      },
    },
  };
}

export default async function TutorialServicePage({
  params,
}: {
  params: Promise<{ service: string }>;
}) {
  const { service } = await params;
  const doc = tutorielService(service, "en");
  if (!doc) notFound();
  return <TutorielPage service={doc} hub={HUB_EN} hubHref="/en/tutoriels" />;
}
