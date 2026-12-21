// Page sectorielle Solutions Métiers — /en/solutions/[slug]
// Contenu long-form orienté métier (inspiration OSI), tarifs issus de
// la source unique lib/tarifs.ts, composant animé unique par secteur.

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SectorSolution from "@/components/solutions/SectorSolution";
import { getSectors, getSectorContent } from "@/content/solutions-metiers/index";
import { routesFor, type RouteMap } from "@/lib/routes";
import { stripBrandSuffix } from "@/lib/seo";
import { SITE_URL } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return getSectors("en").map((s) => ({ slug: s.slug }));
}

type Params = { slug: string };

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const content = getSectorContent(slug, "en");
  if (!content) return {};
  return {
    title: stripBrandSuffix(content.metaTitle),
    description: content.metaDescription,
    alternates: {
      canonical: `${SITE_URL}/en/solutions/${slug}`,
      languages: {
        fr: `${SITE_URL}/en/solutions/${slug}`,
        en: `${SITE_URL}/en/en/solutions/${slug}`,
      },
    },
    openGraph: {
      title: stripBrandSuffix(content.metaTitle),
      description: content.metaDescription,
      url: `${SITE_URL}/en/solutions/${slug}`,
      type: "website",
    },
  };
}

export default async function SolutionSectorPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const content = getSectorContent(slug, "en");
  if (!content) notFound();
  const routes: RouteMap = routesFor("en");

  // JSON-LD Service sectoriel (SEO local).
  const jsonld = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: content.metaTitle,
    description: content.metaDescription,
    url: `${SITE_URL}/en/solutions/${slug}`,
    provider: {
      "@type": "Organization",
      name: "FEDPAWA CORPORATE SOLUTIONS SARL",
      url: SITE_URL,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Douala",
        addressCountry: "CM",
      },
    },
    areaServed: "CM",
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonld) }}
      />
      <SectorSolution
        content={content}
        locale="en"
        slug={slug}
        routes={{
          souscriptionDomiciliation: routes.souscription,
          souscriptionAutre: routes.tunnel,
          contact: routes.contact,
          nosServices: routes.nosServices,
        }}
      />
    </>
  );
}
