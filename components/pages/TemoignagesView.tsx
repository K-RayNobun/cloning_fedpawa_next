import { PageHero, SectionHeader, CtaBand, Breadcrumb, LinksRow } from "../ui";
import Reveal from "../Reveal";
import TestimonialsExplorer from "../TestimonialsExplorer";
import TestimonialsCarousel from "../TestimonialsCarousel";
import BeforeAfterSlider from "../BeforeAfterSlider";
import { getTemoignages, getCaseStudies, testimonialSkeletons } from "../../content/testimonials";
import { profiles } from "../../content/profiles";
import { SITE_URL } from "../../lib/seo";
import { Icon } from "../icons";

// Page /temoignages : chiffres clés animés, carrousel, témoignages filtrables,
// slider avant/après et études de cas.
export default function TemoignagesView({ locale }) {
  const t = getTemoignages(locale);
  const cases = getCaseStudies(locale);
  const en = locale === "en";
  const p = en ? "/en" : "";

  const badges = en
    ? { diaspora: "Diaspora", local: "Local", investor: "Investor", pme: "SME" }
    : { diaspora: "Diaspora", local: "Local", investor: "Investisseur", pme: "PME" };

  const profileLinks = profiles.map((pr) => ({
    href: `${p}/profils/${pr.slug}`,
    label: pr[en ? "en" : "fr"].label,
  }));

  const ba = en
    ? {
        title: "One dossier, two situations",
        before: {
          title: "Your administrative life on your own",
          items: [
            "Address refused by banks",
            "3 to 6 months between the counters",
            "Deadlines discovered too late",
            "Official mail lost",
            "Nobody accountable",
          ],
        },
        after: {
          title: "The same dossier with FEDPAWA",
          items: [
            "Registered office accepted by banks",
            "7 to 15 business days, file handled for you",
            "Tax calendar with automatic reminders",
            "Mail digitised in the client area",
            "One identified contact",
          ],
        },
      }
    : {
        title: "Un dossier, deux situations",
        before: {
          title: "Votre vie administrative, seul",
          items: [
            "Adresse refusée par les banques",
            "3 à 6 mois entre les guichets",
            "Échéances découvertes trop tard",
            "Courrier officiel perdu",
            "Aucun interlocuteur responsable",
          ],
        },
        after: {
          title: "Le même dossier avec FEDPAWA",
          items: [
            "Siège accepté par les banques",
            "7 à 15 jours ouvrés, dossier géré pour vous",
            "Calendrier fiscal avec rappels automatiques",
            "Courrier numérisé dans l'espace client",
            "Un interlocuteur identifié",
          ],
        },
      };

  return (
    <>
      <PageHero badge={t.hero.badge} title={t.hero.h1} subtitle={t.hero.subtitle} text={t.hero.text} />

      <div className="section-padding-alt" />

      {/* Carrousel de témoignages */}
      <Reveal as="section" className="section-padding" variant="zoom">
        <div className="container">
          <TestimonialsCarousel items={testimonialSkeletons} badges={badges} />
        </div>
      </Reveal>

      {/* B1 — chiffres clés + B2 — grille filtrable */}
      <Reveal as="section" className="section-padding section-alt" variant="up">
        <div className="container">
          <SectionHeader kicker="Chiffres et avis" title={t.statsTitle} />
          <TestimonialsExplorer stats={t.stats} skeletons={testimonialSkeletons} labels={{ filterAll: t.filterAll, filterLabel: t.testimonialsTitle }} badges={badges} />
        </div>
      </Reveal>

      {/* Slider avant / après */}
      <Reveal as="section" className="section-padding" variant="up">
        <div className="container">
          <SectionHeader kicker={en ? "Before / after" : "Avant / après"} title={ba.title} />
          <BeforeAfterSlider before={ba.before} after={ba.after} locale={locale} />
        </div>
      </Reveal>

      {/* B3 — études de cas */}
      <Reveal as="section" className="section-padding section-alt" id="etudes-de-cas" variant="up">
        <div className="container">
          <SectionHeader kicker="Études de cas" title={t.casesTitle} text={t.casesText} />
          <div className="case-list">
            {cases.map((c) => (
              <article className="case-card" id={c.anchor} key={c.anchor}>
                <div className="case-story">
                  <span className={`profile-pill profile-pill-${c.badge}`}>{badges[c.badge]}</span>
                  <h3>{c.title}</h3>
                  <dl>
                    <dt>{t.caseLabels.contexte}</dt>
                    <dd>{c.contexte}</dd>
                    <dt>{t.caseLabels.besoin}</dt>
                    <dd>{c.besoin}</dd>
                    <dt>{t.caseLabels.reponse}</dt>
                    <dd>{c.reponse}</dd>
                  </dl>
                </div>
                <div className="case-results">
                  <h4>{t.caseLabels.resultat}</h4>
                  <p>{c.resultat}</p>
                  <p className="case-result-note">{t.caseResultNote}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </Reveal>

      <Reveal as="section" className="section-padding" variant="up">
        <div className="container">
          <div className="rules-card">
            <h3>
              <Icon name="shield" size={18} /> {t.editorialRules.title}
            </h3>
            <ul>
              {t.editorialRules.items.map((r, i) => (
                <li key={i}>
                  <Icon name="check" size={14} /> {r}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Reveal>

      <CtaBand text={t.ctaFinal.text} primary={t.ctaFinal.button} primaryHref={`${p}/contact`} />

      <Reveal as="section" className="section-padding section-alt" variant="up">
        <div className="container">
          <LinksRow title={t.linksTitle} links={profileLinks} />
          <div className="links-row">
            <ul>
              <li><a href={`${p}/nos-services`}>{en ? "Our services" : "Nos services"}</a></li>
            </ul>
          </div>
        </div>
      </Reveal>

      <Breadcrumb
        items={[{ name: t.hero.badge, path: `${p}/temoignages` }]}
        homeLabel={en ? "Home" : "Accueil"}
        siteUrl={SITE_URL}
        pagePath={`${p}/temoignages`}
      />
    </>
  );
}
