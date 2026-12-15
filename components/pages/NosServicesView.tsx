import { PageHero, SectionHeader, ComparisonTable, CtaBand, Breadcrumb } from "../ui";
import Reveal from "../Reveal";
import ServicesExplorer from "../ServicesExplorer";
import CompareToggle from "../CompareToggle";
import QuoteCalculator from "../QuoteCalculator";
import TableOfContents, { TocMobileBar } from "../TableOfContents";
import { getNosServices, getServices, compareSansAvec, calculator } from "../../content/services";
import { SITE_URL } from "../../lib/seo";

// Page /nos-services : panorama des cinq métiers + « comment ça marche »,
// comparateur Sans/Avec et calculateur d'estimation en direct.
export default function NosServicesView({ locale }) {
  const t = getNosServices(locale);
  const services = getServices(locale);
  const en = locale === "en";
  const p = en ? "/en" : "";
  const compareRows = compareSansAvec[en ? "en" : "fr"];

  const rows = services.map((s) => ({
    service: s.name,
    pourQui: s.pourQui,
    delai: s.delai,
    livrable: s.livrable,
  }));

  const tocItems = [
    { id: "grille", label: t.gridTitle },
    { id: "comparer", label: t.compareTitle },
    { id: "avec-ou-sans", label: t.toggleTitle },
    { id: "calculateur", label: t.calcTitle },
    { id: "parcours", label: t.howTitle },
  ];

  return (
    <>
      <PageHero
        badge={t.hero.badge}
        title={t.hero.h1}
        subtitle={t.hero.subtitle}
        text={t.hero.text}
        cta={t.hero.cta}
        ctaHref={t.hero.ctaHref}
      />

      <div className="section-padding-alt" />
      <TocMobileBar items={tocItems} title={en ? "On this page" : "Sur cette page"} />

      <div className="container">
        <div className="toc-layout">
          <TableOfContents items={tocItems} title={en ? "On this page" : "Sur cette page"} />

          <div>
            {/* B2 + B3 — grille + fiche à onglets */}
            <Reveal as="section" className="section-padding" id="grille" variant="up">
              <div className="container">
                <SectionHeader kicker={t.hero.badge} title={t.gridTitle} text={t.gridText} />
                <ServicesExplorer services={services} labels={t} locale={locale} />
              </div>
            </Reveal>

            {/* B4 — tableau comparatif */}
            <Reveal as="section" className="section-padding" id="comparer" variant="up">
              <div className="container">
                <SectionHeader kicker="Comparer les formules" title={t.compareTitle} text={t.compareText} />
                <ComparisonTable headers={t.compareHeaders} rows={rows} />
              </div>
            </Reveal>

            {/* Comparateur Sans / Avec FEDPAWA */}
            <Reveal as="section" className="section-padding section-alt" id="avec-ou-sans" variant="up">
              <div className="container">
                <SectionHeader kicker={en ? "The difference" : "La différence"} title={t.toggleTitle} text={t.toggleText} />
                <CompareToggle rows={compareRows} locale={locale} />
              </div>
            </Reveal>

            {/* Calculateur d'estimation */}
            <Reveal as="section" className="section-padding" id="calculateur" variant="zoom">
              <div className="container">
                <SectionHeader kicker={en ? "Estimate" : "Estimation"} title={t.calcTitle} text={t.calcText} />
                <QuoteCalculator services={calculator} locale={locale} />
              </div>
            </Reveal>

            {/* B5 — parcours « comment ça marche » (rendu par ServicesExplorer, ancre #parcours) */}
          </div>
        </div>
      </div>

      <CtaBand
        text={t.ctaFinal.text}
        primary={t.ctaFinal.primary}
        secondary={t.ctaFinal.secondary}
        faqLink={t.ctaFinal.faqLink}
        primaryHref={`${p}/contact`}
        secondaryHref={`${p}/contact`}
        faqHref={`${p}/faq`}
      />

      <Breadcrumb
        items={[{ name: t.hero.badge, path: `${p}/nos-services` }]}
        homeLabel={en ? "Home" : "Accueil"}
        siteUrl={SITE_URL}
        pagePath={`${p}/nos-services`}
      />
    </>
  );
}
