// Hub des Solutions Métiers — /solutions : les 8 pages sectorielles.
import type { Metadata } from "next";
import Link from "next/link";
import { getSectors, getSolutionsI18n } from "@/content/solutions-metiers/index";
import { Icon } from "@/components/site/icons";
import Reveal from "@/components/Reveal";
import { SITE_URL } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Solutions Métiers — une infrastructure pensée pour votre profession | FEDPAWA",
  description:
    "Santé mentale, juristes, associations, consultants, commerçants, startups, marchés publics, télétravail : découvrez comment FEDPAWA impacte votre métier à Douala.",
  alternates: { canonical: SITE_URL + "/solutions", languages: { fr: SITE_URL + "/solutions", en: SITE_URL + "/en/solutions" } },
};

export default function SolutionsHubPage() {
  const sectors = getSectors("fr");
  const i18n = getSolutionsI18n("fr");
  return (
    <div className="sector-page">
      <section className="sector-hero">
        <div className="container">
          <span className="section-kicker">FEDPAWA — Solutions Métiers</span>
          <h1>Une infrastructure d&apos;affaires pensée pour votre profession</h1>
          <p className="sector-hero-lead">
            Domiciliation, création, fiscalité, propriété intellectuelle, contrats :
            nos cinq services prennent un sens différent selon votre métier. Voici
            comment ils répondent aux réalités de votre secteur, à Douala comme à l&apos;international.
          </p>
        </div>
      </section>
      <Reveal as="section" className="sector-section" variant="up">
        <div className="container">
          <h2 className="sector-h2">{i18n.title}</h2>
          <div className="sector-grid-4">
            {sectors.map((s) => (
              <Link key={s.slug} href={`/solutions/${s.slug}`} className="sector-card sector-card-link">
                <span className="sector-card-icon"><Icon name={s.icon} size={18} /></span>
                <h3>{s.label}</h3>
                <p>{s.tagline}</p>
                <span className="sector-card-more">Découvrir →</span>
              </Link>
            ))}
          </div>
        </div>
      </Reveal>
    </div>
  );
}
