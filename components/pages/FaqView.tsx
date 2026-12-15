import { PageHero, SectionHeader, Breadcrumb, LinksRow } from "../ui";
import FaqExplorer from "../FaqExplorer";
import { getFaq, getFaqPage, getFaqFlat } from "../../content/faq";
import { getServices } from "../../content/services";
import { getUi } from "../../content/site";
import { SITE_URL, pageUrl } from "../../lib/seo";

// Page /faq : recherche, accordéons, formulaire de relance + JSON-LD FAQPage.
export default function FaqView({ locale }) {
  const t = getFaqPage(locale);
  const themes = getFaq(locale);
  const flat = getFaqFlat(locale);
  const services = getServices(locale);
  const ui = getUi(locale);
  const p = locale === "en" ? "/en" : "";

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: flat.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  const serviceLinks = services.map((s) => ({ href: `${p}/nos-services#${s.slug}`, label: s.name }));
  const profileLinks = [
    { href: `${p}/profils/diaspora`, label: locale === "en" ? "Diaspora profile" : "Profil diaspora" },
    { href: `${p}/profils/entrepreneur-local`, label: locale === "en" ? "Local entrepreneur profile" : "Profil entrepreneur local" },
    { href: `${p}/profils/investisseur-etranger`, label: locale === "en" ? "Foreign investor profile" : "Profil investisseur étranger" },
    { href: `${p}/profils/pme-existante`, label: locale === "en" ? "Existing SME profile" : "Profil PME existante" },
  ];

  return (
    <>
      <PageHero badge={t.hero.badge} title={t.hero.h1} subtitle={t.hero.subtitle} text={t.hero.text} />

      <section className="section-padding">
        <div className="container">
          <SectionHeader kicker="Trouvez votre réponse" title={t.themesTitle} />
          <FaqExplorer themes={themes} page={t} ui={ui} />
        </div>
      </section>

      <section className="section-padding section-alt">
        <div className="container">
          <LinksRow title={t.linksTitle} links={serviceLinks} />
          <LinksRow title={locale === "en" ? "Your profile, your page" : "Votre profil, votre page"} links={profileLinks} />
        </div>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c") }}
      />

      <Breadcrumb
        items={[{ name: t.hero.badge, path: `${p}/faq` }]}
        homeLabel={locale === "en" ? "Home" : "Accueil"}
        siteUrl={SITE_URL}
        pagePath={`${p}/faq`}
      />
    </>
  );
}
