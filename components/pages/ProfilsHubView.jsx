import Link from "next/link";
import { PageHero, SectionHeader, ProfileSelector, CtaBand } from "../ui";
import Reveal from "../Reveal";
import ProfileQuiz from "../ProfileQuiz";
import { getProfilsHub, profiles } from "../../content/profiles";

// Hub /profils : oriente chaque visiteur vers sa page profil
// (sélecteur de cartes + questionnaire interactif).
export default function ProfilsHubView({ locale }) {
  const t = getProfilsHub(locale);
  const p = locale === "en" ? "/en" : "";
  const en = locale === "en";
  const labels = en
    ? {
        quizKicker: "Not sure?",
        quizTitle: "Find your profile in four questions",
        quizText: "The questionnaire matches your situation with the right FEDPAWA journey and its dedicated page.",
        seeProfiles: "See the four profiles",
        howTitle: "The same reliable journey, whatever your profile",
        howText: "Diagnostic, remote preparation, formalities in Cameroon, handover: the detailed process is on each profile page.",
        links: ["Discover our services", "Read testimonials", "Browse the FAQ"],
      }
    : {
        quizKicker: "Vous hésitez ?",
        quizTitle: "Trouvez votre profil en quatre questions",
        quizText: "Le questionnaire associe votre situation au parcours FEDPAWA adapté et à sa page dédiée.",
        seeProfiles: "Voir les quatre profils",
        howTitle: "Le même parcours fiable, quel que soit votre profil",
        howText: "Diagnostic, préparation à distance, formalités au Cameroun, remise des clés : le déroulé détaillé figure sur chaque page profil.",
        links: ["Découvrir nos services", "Voir les témoignages", "Consulter la FAQ"],
      };

  return (
    <>
      <PageHero
        badge={t.hero.badge}
        title={t.hero.h1}
        subtitle={t.hero.subtitle}
        text={t.hero.text}
        cta={labels.seeProfiles}
        ctaHref="#profils"
      />

      <div className="section-padding-alt" />

      {/* Quiz « Trouvez votre profil » */}
      <section className="section-padding" id="quiz">
        <div className="container">
          <SectionHeader kicker={labels.quizKicker} title={labels.quizTitle} text={labels.quizText} />
          <Reveal variant="zoom">
            <ProfileQuiz
              profiles={profiles.map((pr) => ({ slug: pr.slug, icon: pr.icon, content: pr[en ? "en" : "fr"] }))}
              locale={locale}
            />
          </Reveal>
        </div>
      </section>

      <Reveal variant="up">
        <ProfileSelector
          profiles={profiles.map((pr) => ({ slug: pr.slug, icon: pr.icon, content: pr[en ? "en" : "fr"] }))}
          currentSlug={null}
          locale={locale}
          title={t.selectTitle}
          text={t.selectText}
        />
      </Reveal>

      <section className="section-padding">
        <div className="container">
          <SectionHeader kicker={en ? "How it works" : "Comment ça marche"} title={labels.howTitle} text={labels.howText} />
          <div className="links-row center">
            <ul>
              <li><Link href={`${p}/nos-services`}>{labels.links[0]}</Link></li>
              <li><Link href={`${p}/temoignages`}>{labels.links[1]}</Link></li>
              <li><Link href={`${p}/faq`}>{labels.links[2]}</Link></li>
            </ul>
          </div>
        </div>
      </section>

      <CtaBand text={t.ctaFinal.text} primary={t.ctaFinal.button} primaryHref={`${p}/contact`} />
    </>
  );
}
