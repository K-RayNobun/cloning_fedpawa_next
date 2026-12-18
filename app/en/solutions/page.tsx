// Industry Solutions hub — /en/solutions.
import type { Metadata } from "next";
import Link from "next/link";
import { getSectors, getSolutionsI18n } from "@/content/solutions-metiers/index";
import { Icon } from "@/components/site/icons";
import Reveal from "@/components/Reveal";
import { SITE_URL } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Industry Solutions — infrastructure designed for your profession | FEDPAWA",
  description:
    "Mental health, legal, nonprofits, consultants, merchants, startups, tenders, remote work: how FEDPAWA services impact your profession in Douala.",
  alternates: { canonical: SITE_URL + "/en/solutions", languages: { fr: SITE_URL + "/solutions", en: SITE_URL + "/en/solutions" } },
};

export default function SolutionsHubPageEn() {
  const sectors = getSectors("en");
  const i18n = getSolutionsI18n("en");
  return (
    <div className="sector-page">
      <section className="sector-hero">
        <div className="container">
          <span className="section-kicker">FEDPAWA — Industry Solutions</span>
          <h1>Business infrastructure designed for your profession</h1>
          <p className="sector-hero-lead">
            Domiciliation, incorporation, tax, intellectual property, contracts:
            our five services mean something different in every profession. Here is
            how they answer the realities of your sector, in Douala and beyond.
          </p>
        </div>
      </section>
      <Reveal as="section" className="sector-section" variant="up">
        <div className="container">
          <h2 className="sector-h2">{i18n.title}</h2>
          <div className="sector-grid-4">
            {sectors.map((s) => (
              <Link key={s.slug} href={`/en/solutions/${s.slug}`} className="sector-card sector-card-link">
                <span className="sector-card-icon"><Icon name={s.icon} size={18} /></span>
                <h3>{s.label}</h3>
                <p>{s.tagline}</p>
                <span className="sector-card-more">Explore →</span>
              </Link>
            ))}
          </div>
        </div>
      </Reveal>
    </div>
  );
}
