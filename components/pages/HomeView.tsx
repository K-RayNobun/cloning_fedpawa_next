import Link from "next/link";
import { PageHero, SectionHeader } from "../ui";
import { Icon } from "../icons";
import Reveal from "../Reveal";
import StatRings from "../StatRings";
import { getHome } from "../../content/home";

// Accueil du projet de démonstration : index des 8 nouvelles URLs,
// compteurs animés (anneaux), bandeau quiz et cartes avec tilt 3D.
export default function HomeView({ locale }) {
  const t = getHome(locale);
  const p = locale === "en" ? "/en" : "";
  const quizHref = `${p}/profils#quiz`;

  return (
    <>
      <PageHero badge={t.hero.badge} title={t.hero.h1} subtitle={t.hero.subtitle} text={t.hero.text} cta={t.hero.cta} ctaHref={t.hero.ctaHref} />

      {/* Compteurs animés + anneaux de progression */}
      <Reveal as="section" className="section-padding" variant="up">
        <div className="container">
          <SectionHeader kicker={locale === "en" ? "Chiffres clés" : "Chiffres clés"} title={t.statsTitle} />
          <StatRings stats={t.stats} />
        </div>
      </Reveal>

      {/* Index des nouvelles pages (cartes tilt 3D) */}
      <Reveal as="section" className="section-padding section-alt" variant="up">
        <div className="container">
          <SectionHeader kicker="Next.js + design system FEDPAWA" title={t.pagesTitle} />
          <div className="home-grid">
            {t.pages.map((pg, i) => (
              <Link key={pg.href} href={pg.href} className="home-card">
                <span className="home-card-path">{pg.href}</span>
                <strong>{pg.title}</strong>
                <p>{pg.desc}</p>
                <span className="home-card-go">
                  <Icon name="arrow" size={16} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </Reveal>

      {/* Bandeau quiz */}
      <Reveal as="section" className="section-padding" variant="zoom">
        <div className="container">
          <div className="quiz-teaser">
            <div>
              <span className="section-kicker">{t.quizTeaser.kicker}</span>
              <h3>{t.quizTeaser.title}</h3>
              <p>{t.quizTeaser.text}</p>
            </div>
            <div className="quiz-teaser-actions">
              <Link href={quizHref} className="btn btn-primary">
                {t.quizTeaser.cta}
              </Link>
              <Link href={`${p}/profils`} className="btn btn-ghost">
                {t.quizTeaser.secondary}
              </Link>
            </div>
          </div>
        </div>
      </Reveal>

      <Reveal as="section" className="section-padding section-alt" variant="up">
        <div className="container section-header">
          <h2>{t.stackTitle}</h2>
          <p>{t.stackText}</p>
        </div>
      </Reveal>
    </>
  );
}
