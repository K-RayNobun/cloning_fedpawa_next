import { PageHero, SectionHeader, ProfileSelector, ObstaclePairs, ProofBand, CtaBand, Breadcrumb, StatBand, PlanCards, ResourceCards, EmotionalBreak, GalleryBand, QualificationBand } from "../ui";
import Reveal from "../Reveal";
import ProcessStepper from "../ProcessStepper";
import TableOfContents, { TocMobileBar } from "../TableOfContents";
import TestimonialsCarousel from "../TestimonialsCarousel";
import Accordion from "../Accordion";
import JourneyPlayer from "../JourneyPlayer";
import QuoteCalculator from "../QuoteCalculator";
import { getProfile, profiles } from "../../content/profiles";
import { getExtended } from "../../content/profilesExtended";
import { getProfileMedia } from "../../content/profilesMedia";
import { getFaqFlat } from "../../content/faq";
import { calculator } from "../../content/services";
import { testimonialSkeletons } from "../../content/testimonials";
import { SITE_URL } from "../../lib/seo";

// Gabarit /profils/[profil] : architecture longue inspirée des pages
// « industrie » professionnelles — hero avec preuve sociale et points clés,
// bande de stats animées, sélecteur de profils, intermède émotionnel photo,
// situation, obstacles/réponses, parcours scroll-driven, simulation animée
// de l'espace client, formules tarifées, estimateur interactif, galerie
// photo « ce que votre dossier produit », bande « prêt pour » (exigence
// administrative n°1 du profil), preuve sociale + carrousel daté, CTA
// intermédiaire, FAQ élargie avec questions longue-traîne locales,
// ressources éditoriales, CTA final.
export default function ProfilView({ slug, locale }) {
  const profile = getProfile(slug, locale) ?? getProfile("diaspora", locale)!;
  const x = getExtended(slug, locale);
  const m = getProfileMedia(slug, locale);
  const c = profile.content;
  const en = locale === "en";
  const p = en ? "/en" : "";
  const allFaq = getFaqFlat(locale);
  const faqSlugs = x?.faqSlugs || profile.faqSlugs;
  const expressFaq = faqSlugs.map((s) => allFaq.find((f) => f.slug === s)).filter(Boolean);
  const faqLocal = (m?.faqLocal || []).map((f, i) => ({ slug: `local-${i}`, q: f.q, a: f.a }));
  const expressAll = [...expressFaq, ...faqLocal];

  // Ressources : 8 cartes éditoriales spécifiques au profil (prefixed EN).
  const resources = (m?.resources || []).map((r) => ({ ...r, href: `${p}${r.href}` }));

  // Carrousel : les témoignages du profil d'abord, puis les autres ; la
  // date est localisée (FR/EN) via dateEn.
  const badges = { diaspora: "Diaspora", local: en ? "Local" : "Local", investisseur: en ? "Investor" : "Investisseur", pme: en ? "SME" : "PME" };
  const withDate = (s) => ({ ...s, date: en ? s.dateEn || s.date : s.date });
  const mine = testimonialSkeletons.filter((s) => s.badge === profile.badge).map(withDate);
  const others = testimonialSkeletons.filter((s) => s.badge !== profile.badge).map(withDate);
  const carouselItems = [...mine, ...others].slice(0, 5);

  const labels = en
    ? {
        tocTitle: "On this page",
        situation: "Your situation",
        obstacles: "Obstacles and answers",
        obstacle: "Typical obstacle",
        reponse: "FEDPAWA answer",
        parcours: "Your journey in four steps",
        simulation: "What handing your file over looks like",
        gallery: "What your file produces",
        qualification: "Ready for what comes next",
        formules: "Plans built around your project",
        estimateur: "Estimate your budget live",
        proof: "Proof it works",
        midCta: "Ready to talk about your project?",
        midCtaText: "A 30-minute conversation is enough to frame it: legal form, timeline and a written, detailed quote. No pressure — just clarity.",
        carouselTitle: "What our clients say",
        faqTitle: "Common questions",
        faqMore: "See all 18 questions in the FAQ",
        caseLink: "Read the matching case study",
        ressources: "Explore more from FEDPAWA",
        plansNote: "Detailed quote before any commitment · Milestone payments · No hidden fees · Rates = FEDPAWA service fees, administrative costs not included",
        journey: {
          step: "Step {n} of {total}",
          prev: "Previous step",
          next: "Next step",
          pause: "Pause the simulation",
          play: "Play the simulation",
          textTitle: "The same steps in words",
        },
        folderLabel: "File n° 2417 — in progress",
        calc: {
          title: "Estimate your budget live",
          text: "Tick the services you need: the FCFA estimate and indicative lead time are computed in real time. You receive the free detailed quote within 24 h.",
        },
        resourcesFallback: [
          { title: "Common questions", desc: "Answers about our services, plans and how FEDPAWA works.", linkLabel: "View FAQ", href: `${p}/faq` },
          { title: "Client testimonials", desc: "See what entrepreneurs, investors and SMEs say about FEDPAWA.", linkLabel: "Read testimonials", href: `${p}/temoignages` },
          { title: "Services & pricing", desc: "Domiciliation, formation, taxation, OAPI: the full service panorama.", linkLabel: "See services", href: `${p}/nos-services` },
          { title: "Talk to a person", desc: "An advisor answers the same business day, by phone, WhatsApp or video call.", linkLabel: "Contact us", href: `${p}/contact` },
        ],
      }
    : {
        tocTitle: "Sur cette page",
        situation: "Votre situation",
        obstacles: "Obstacles et réponses",
        obstacle: "Obstacle typique",
        reponse: "Réponse FEDPAWA",
        parcours: "Votre parcours en quatre étapes",
        simulation: "À quoi ressemble la remise de votre dossier",
        gallery: "Ce que votre dossier produit",
        qualification: "Prêt pour la suite",
        formules: "Des formules adaptées à votre projet",
        estimateur: "Estimez votre budget en direct",
        proof: "La preuve que ça marche",
        midCta: "Prêt à parler de votre projet ?",
        midCtaText: "Un échange de 30 minutes suffit pour le cadrer : forme juridique, calendrier et devis écrit détaillé. Sans pression — juste des réponses claires.",
        carouselTitle: "Ce que disent nos clients",
        faqTitle: "Questions fréquentes",
        faqMore: "Voir les 18 questions dans la FAQ",
        caseLink: "Voir l'étude de cas correspondante",
        ressources: "Explorer davantage chez FEDPAWA",
        plansNote: "Devis détaillé avant tout engagement · Paiement par étapes · Sans frais cachés · Tarifs = frais de service FEDPAWA, hors frais administratifs (notaire, enregistrement, taxes et débours officiels facturés au coût réel)",
        journey: {
          step: "Étape {n} sur {total}",
          prev: "Étape précédente",
          next: "Étape suivante",
          pause: "Mettre la simulation en pause",
          play: "Reprendre la simulation",
          textTitle: "Le même déroulé en mots",
        },
        folderLabel: "Dossier n° 2417 — en cours",
        calc: {
          title: "Estimez votre budget en direct",
          text: "Cochez les services dont vous avez besoin : l'estimation en FCFA et le délai indicatif sont calculés en temps réel. Vous recevez le devis détaillé gratuit sous 24 h.",
        },
        resourcesFallback: [
          { title: "Questions fréquentes", desc: "Des réponses sur nos services, nos formules et le fonctionnement de FEDPAWA.", linkLabel: "Voir la FAQ", href: `${p}/faq` },
          { title: "Témoignages clients", desc: "Ce que disent entrepreneurs, investisseurs et PME de leur accompagnement.", linkLabel: "Lire les témoignages", href: `${p}/temoignages` },
          { title: "Services & tarifs", desc: "Domiciliation, création, fiscalité, OAPI : le panorama complet de nos offres.", linkLabel: "Voir les services", href: `${p}/nos-services` },
          { title: "Parler à un humain", desc: "Un conseiller répond le jour même, par téléphone, WhatsApp ou visioconférence.", linkLabel: "Nous contacter", href: `${p}/contact` },
        ],
      };

  const resourceCards = resources.length ? resources : labels.resourcesFallback;

  const tocItems = [
    { id: "situation", label: labels.situation },
    { id: "obstacles", label: labels.obstacles },
    { id: "parcours", label: labels.parcours },
    { id: "simulation", label: labels.simulation },
    { id: "formules", label: labels.formules },
    { id: "estimateur", label: labels.estimateur },
    { id: "galerie", label: labels.gallery },
    { id: "qualification", label: labels.qualification },
    { id: "preuve", label: labels.proof },
    { id: "faq-express", label: labels.faqTitle },
    { id: "ressources", label: labels.ressources },
  ];

  return (
    <>
      {/* B1 — Hero enrichi : preuve sociale, points clés, CTA et badge de
             confiance (la CTA ouvre la modale de contact, pré-remplie avec
             le profil consulté) */}
      <PageHero
        badge={c.hero.badge}
        kicker={x?.heroKicker}
        title={c.hero.h1}
        subtitle={c.hero.subtitle}
        text={c.hero.text}
        bullets={x?.heroBullets}
        cta={c.hero.cta}
        ctaModal
        contactProfile={slug}
        ctaNote={c.hero.ctaNote}
        trust={x?.trust}
      />

      {/* Bande de statistiques animées */}
      {x?.stats ? <StatBand stats={x.stats} /> : null}

      {/* B2 — Sélecteur de profils */}
      <div className="section-gap" />
      <ProfileSelector
        profiles={profiles.map((pr) => ({ slug: pr.slug, icon: pr.icon, content: pr[en ? "en" : "fr"] }))}
        currentSlug={slug}
        locale={locale}
      />

      {/* Intermède émotionnel — respiration photo pleine largeur */}
      {m?.interlude ? (
        <EmotionalBreak
          kicker={m.interlude.kicker}
          title={m.interlude.title}
          text={m.interlude.text}
          image={m.interlude.image}
          alt={m.interlude.alt}
        />
      ) : null}

      <TocMobileBar items={tocItems} title={labels.tocTitle} />

      <div className="container">
        <div className="toc-layout">
          <TableOfContents items={tocItems} title={labels.tocTitle} />

          <div>
            {/* B3 — Votre situation */}
            <Reveal as="section" className="section-padding" id="situation" variant="up">
              <div className="container">
                <SectionHeader kicker="Votre situation" title={labels.situation} />
                <div className="situation-layout">
                  <p className="situation-text">{c.situation.text}</p>
                  <ul className="check-list situation-bullets">
                    {c.situation.bullets.map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </Reveal>

            {/* B4 — Obstacles et réponses */}
            <Reveal as="section" className="section-padding section-alt" id="obstacles" variant="up">
              <div className="container">
                <SectionHeader kicker="Obstacles et réponses" title={labels.obstacles} />
                <ObstaclePairs pairs={c.obstacles} labels={{ obstacle: labels.obstacle, reponse: labels.reponse }} />
              </div>
            </Reveal>

            {/* B5 — Parcours en quatre étapes (stepper scroll-driven) */}
            <Reveal as="section" className="section-padding" id="parcours" variant="up">
              <div className="container">
                <SectionHeader kicker="Le parcours" title={labels.parcours} />
                <ProcessStepper steps={c.steps} />
              </div>
            </Reveal>

            {/* Simulation animée — lecteur « espace client » pas à pas */}
            {x?.walkthrough ? (
              <Reveal as="section" className="section-padding section-alt" id="simulation" variant="up">
                <div className="container">
                  <SectionHeader kicker={en ? "Watch" : "En pratique"} title={x.walkthrough.title} text={x.walkthrough.text} />
                  <JourneyPlayer
                    beats={x.walkthrough.beats}
                    chips={x.walkthrough.chips}
                    labels={labels.journey}
                    folderLabel={labels.folderLabel}
                  />
                </div>
              </Reveal>
            ) : null}

            {/* Formules tarifées — 3 cartes, une mise en avant */}
            {x?.plans ? (
              <Reveal as="section" className="section-padding" id="formules" variant="up">
                <div className="container">
                  <SectionHeader kicker={en ? "Transparent pricing" : "Tarifs transparents"} title={labels.formules} />
                  <PlanCards plans={x.plans} note={labels.plansNote} />
                </div>
              </Reveal>
            ) : null}

            {/* Estimateur de budget interactif */}
            <Reveal as="section" className="section-padding section-alt" id="estimateur" variant="up">
              <div className="container">
                <SectionHeader kicker={en ? "Calculator" : "Simulateur"} title={labels.calc.title} text={labels.calc.text} />
                <QuoteCalculator services={calculator} locale={locale} />
              </div>
            </Reveal>

            {/* Galerie photo — ce que votre dossier produit */}
            {m?.gallery ? (
              <Reveal as="section" className="section-padding" id="galerie" variant="up">
                <div className="container">
                  <GalleryBand title={labels.gallery} text={m.gallery.text} items={m.gallery.items} note={m.gallery.note} />
                </div>
              </Reveal>
            ) : null}

            {/* Bande « prêt pour » — exigence administrative n°1 du profil */}
            {m?.qualification ? (
              <Reveal as="section" className="section-padding section-alt" id="qualification" variant="up">
                <div className="container">
                  <QualificationBand
                    kicker={m.qualification.kicker}
                    title={m.qualification.title}
                    text={m.qualification.text}
                    checklist={m.qualification.checklist}
                    subsectionTitle={m.qualification.subsectionTitle}
                    subsectionText={m.qualification.subsectionText}
                    note={m.qualification.note}
                  />
                </div>
              </Reveal>
            ) : null}

            {/* B6 — Preuve sociale + carrousel de témoignages datés */}
            <Reveal as="section" className="section-padding" id="preuve" variant="up">
              <div className="container">
                <SectionHeader kicker="Preuves et résultats" title={labels.proof} />
                <ProofBand
                  statLabel={c.proof.statLabel}
                  statValue={c.proof.statValue}
                  testimonial={c.proof.testimonial}
                  testimonialAuthor={c.proof.testimonialAuthor}
                />
                <p className="proof-case-link">
                  <a href={`${p}/temoignages#${profile.caseAnchor}`} className="text-link">{labels.caseLink}</a>
                </p>
                <div style={{ marginTop: 60 }}>
                  <SectionHeader title={labels.carouselTitle} />
                  <TestimonialsCarousel items={carouselItems} badges={badges} />
                </div>
              </div>
            </Reveal>

            {/* CTA intermédiaire */}
            <CtaBand
              text={labels.midCtaText}
              primary={c.hero.cta}
              primaryHref={`${p}/contact`}
              faqLink={labels.faqMore}
              faqHref={`${p}/faq`}
            />

            {/* B7 — Questions fréquentes (FAQ globale + questions longue-traîne du profil) */}
            <Reveal as="section" className="section-padding" id="faq-express" variant="up">
              <div className="container">
                <SectionHeader kicker="Questions fréquentes" title={labels.faqTitle} />
                <Accordion items={expressAll} compact />
                <p className="faq-more-link">
                  <a href={`${p}/faq`} className="text-link">{labels.faqMore}</a>
                </p>
              </div>
            </Reveal>

            {/* Ressources liées — maillage interne (8 guides profil) */}
            <Reveal as="section" className="section-padding section-alt" id="ressources" variant="up">
              <div className="container">
                <SectionHeader kicker={en ? "Related resources" : "Ressources liées"} title={labels.ressources} />
                <ResourceCards cards={resourceCards} />
              </div>
            </Reveal>
          </div>
        </div>
      </div>

      {/* B8 — CTA final (ouvre la modale) */}
      <CtaBand text={c.ctaFinal.text} primary={c.ctaFinal.button} primaryHref={`${p}/contact`} />

      {/* Maillage + JSON-LD breadcrumb */}
      <Breadcrumb
        items={[{ name: en ? "Client profiles" : "Profils", path: `${p}/profils` }, { name: c.label, path: `${p}/profils/${slug}` }]}
        homeLabel={en ? "Home" : "Accueil"}
        siteUrl={SITE_URL}
        pagePath={`${p}/profils/${slug}`}
      />
    </>
  );
}
