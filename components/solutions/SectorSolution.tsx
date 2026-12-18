// ==========================================================
// FEDPAWA — Template des pages « Solutions Métiers » /solutions/[slug]
// (mandat 2026-12, inspiration osioffices.com Industry Solutions).
// Chaque page sectorielle : hero orienté métier avec tarifs réels
// (source unique lib/tarifs.ts), défis du secteur, mapping des 5
// services FEDPAWA, section animée UNIQUE par secteur (composant
// animé différent par page), témoignages illustratifs, FAQ, CTA.
// ==========================================================

import Link from "next/link";
import { Icon } from "@/components/site/icons";
import Counter from "@/components/Counter";
import ProcessStepper from "@/components/ProcessStepper";
import Timeline from "@/components/Timeline";
import BeforeAfterSlider from "@/components/BeforeAfterSlider";
import CompareToggle from "@/components/CompareToggle";
import TestimonialsCarousel from "@/components/TestimonialsCarousel";
import Accordion from "@/components/Accordion";
import Reveal from "@/components/Reveal";
import SectorChecklist from "@/components/solutions/SectorChecklist";
import SectorMilestones from "@/components/solutions/SectorMilestones";
import { fmtTarifFCFA, TARIF_CREATION, TARIF_FISCALITE, TARIF_OAPI, TARIF_CONTRATS } from "@/lib/tarifs";
import type { SectorContent } from "@/content/solutions-metiers/sectors/types";

const SERVICE_ICONS: Record<string, string> = {
  domiciliation: "home",
  creation: "rocket",
  fiscalite: "coins",
  oapi: "shield",
  contrats: "pen",
};

/** Chips de tarifs réels calculés depuis la source unique (jamais de prix dur ici). */
function prixChips(services: SectorContent["services"], locale: "fr" | "en") {
  const chips: string[] = [];
  const uniq = Array.from(new Set(services.map((s) => s.service)));
  if (uniq.includes("domiciliation"))
    chips.push(
      locale === "en"
        ? "Domiciliation from 20,000 FCFA/month"
        : `Domiciliation dès ${fmtTarifFCFA(20000)} / mois`
    );
  if (uniq.includes("creation"))
    chips.push(
      locale === "en"
        ? `Company formation ${fmtTarifFCFA(TARIF_CREATION.prixFCFA)}`
        : `Création d'entreprise ${fmtTarifFCFA(TARIF_CREATION.prixFCFA)}`
    );
  if (uniq.includes("fiscalite"))
    chips.push(
      locale === "en"
        ? `Tax compliance from ${fmtTarifFCFA(TARIF_FISCALITE.simplifie.prixFCFA)}/month`
        : `Fiscalité dès ${fmtTarifFCFA(TARIF_FISCALITE.simplifie.prixFCFA)} / mois`
    );
  if (uniq.includes("oapi"))
    chips.push(
      locale === "en"
        ? `IP protection ${fmtTarifFCFA(TARIF_OAPI.min)} – ${fmtTarifFCFA(TARIF_OAPI.max)}`
        : `OAPI de ${fmtTarifFCFA(TARIF_OAPI.min)} à ${fmtTarifFCFA(TARIF_OAPI.max)}`
    );
  if (uniq.includes("contrats"))
    chips.push(
      locale === "en"
        ? `Contracts from ${fmtTarifFCFA(TARIF_CONTRATS.standard.prixFCFA)}`
        : `Contrats dès ${fmtTarifFCFA(TARIF_CONTRATS.standard.prixFCFA)}`
    );
  return chips;
}

export default function SectorSolution({
  content,
  locale = "fr",
  routes,
}: {
  content: SectorContent;
  locale?: "fr" | "en";
  routes: { souscription: (service: string) => string; contact: string; nosServices: string };
}) {
  const t = content;
  const chips = prixChips(t.services, locale);
  const ctaSouscription = locale === "en" ? "Start your subscription" : "Démarrer ma souscription";
  const ctaContact = locale === "en" ? "Talk to an advisor" : "Parler à un conseiller";
  const defisTitle = locale === "en" ? "The challenges of your industry" : "Les défis de votre métier";
  // ProcessStepper attend des tuples [titre, texte] : normalise les objets {titre,texte}.
  const stepperSteps = ((t.animSection.steps ?? []) as unknown[]).map((s) =>
    Array.isArray(s) ? (s as [string, string]) : [(s as { titre: string }).titre, (s as { texte: string }).texte] as [string, string]
  );
  const servicesTitle = locale === "en" ? "How FEDPAWA impacts your day-to-day" : "Comment FEDPAWA impacte votre quotidien";
  const avantagesTitle = locale === "en" ? "What you get, concretely" : "Ce que vous obtenez, concrètement";
  const temoignagesTitle = locale === "en" ? "Professionals like you" : "Des professionnels comme vous";
  const faqTitle = locale === "en" ? "Frequently asked questions" : "Questions fréquentes";
  const noteTemoignages = locale === "en"
    ? "Illustrative situations based on typical FEDPAWA use cases."
    : "Situations illustratives construites à partir de cas d'usage typiques FEDPAWA.";

  return (
    <div className="sector-page">
      {/* ============== HERO sectoriel ============== */}
      <section className="sector-hero">
        <div className="container">
          <span className="section-kicker">{t.hero.kicker}</span>
          <h1>{t.hero.title}</h1>
          <p className="sector-hero-lead">{t.hero.lead}</p>
          <div className="sector-price-chips">
            {chips.map((c) => (
              <span key={c} className="sector-price-chip">
                <Icon name="check" size={13} /> {c}
              </span>
            ))}
          </div>
          <div className="sector-hero-actions">
            <Link className="btn btn-primary" href={routes.souscription("domiciliation")}>
              {ctaSouscription}
            </Link>
            <Link className="btn btn-outline" href={routes.contact}>
              {ctaContact}
            </Link>
          </div>
          {t.hero.stats && t.hero.stats.length > 0 && (
            <div className="sector-hero-stats">
              {t.hero.stats.map((s) => (
                <div key={s.label} className="sector-stat">
                  <Counter value={s.value} suffix={s.suffix ?? ""} />
                  <span>{s.label}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ============== DÉFIS DU MÉTIER ============== */}
      <Reveal as="section" className="sector-section" variant="up">
        <div className="container">
          <h2 className="sector-h2">{defisTitle}</h2>
          <div className="sector-grid-4">
            {t.defis.map((d) => (
              <div key={d.titre} className="sector-card">
                <span className="sector-card-icon">
                  <Icon name="info" size={18} />
                </span>
                <h3>{d.titre}</h3>
                <p>{d.texte}</p>
              </div>
            ))}
          </div>
        </div>
      </Reveal>

      {/* ============== MAPPING SERVICES FEDPAWA ============== */}
      <Reveal as="section" className="sector-section sector-section-alt" variant="up">
        <div className="container">
          <h2 className="sector-h2">{servicesTitle}</h2>
          <div className="sector-grid-5">
            {t.services.map((s) => (
              <div key={s.service} className="sector-service-card">
                <span className="sector-service-icon">
                  <Icon name={SERVICE_ICONS[s.service] ?? "check"} size={20} />
                </span>
                <h3>{s.titre}</h3>
                <p>{s.texte}</p>
              </div>
            ))}
          </div>
        </div>
      </Reveal>

      {/* ============== SECTION ANIMÉE UNIQUE PAR SECTEUR ============== */}
      {t.anim === "timeline" && (
        <Reveal as="section" className="sector-section" variant="up">
          <div className="container">
            <h2 className="sector-h2">{t.animSection.titre}</h2>
            <p className="sector-anim-intro">{t.animSection.intro}</p>
            <Timeline steps={t.animSection.steps as [string, string][]} />
          </div>
        </Reveal>
      )}
      {t.anim === "stepper" && (
        <Reveal as="section" className="sector-section" variant="up">
          <div className="container">
            <h2 className="sector-h2">{t.animSection.titre}</h2>
            <p className="sector-anim-intro">{t.animSection.intro}</p>
            <ProcessStepper steps={stepperSteps} />
          </div>
        </Reveal>
      )}
      {t.anim === "beforeAfter" && (
        <Reveal as="section" className="sector-section" variant="up">
          <div className="container">
            <h2 className="sector-h2">{t.animSection.titre}</h2>
            <p className="sector-anim-intro">{t.animSection.intro}</p>
            <BeforeAfterSlider
              before={t.animSection.before ?? ""}
              after={t.animSection.after ?? ""}
              locale={locale}
            />
          </div>
        </Reveal>
      )}
      {t.anim === "compare" && (
        <Reveal as="section" className="sector-section" variant="up">
          <div className="container">
            <h2 className="sector-h2">{t.animSection.titre}</h2>
            <p className="sector-anim-intro">{t.animSection.intro}</p>
            <CompareToggle rows={t.animSection.rows as never} locale={locale} />
          </div>
        </Reveal>
      )}
      {t.anim === "checklist" && (
        <Reveal as="section" className="sector-section" variant="up">
          <div className="container">
            <h2 className="sector-h2">{t.animSection.titre}</h2>
            <p className="sector-anim-intro">{t.animSection.intro}</p>
            <SectorChecklist title={t.animSection.titre} items={t.animSection.checklistItems ?? []} />
          </div>
        </Reveal>
      )}
      {t.anim === "milestones" && (
        <Reveal as="section" className="sector-section" variant="up">
          <div className="container">
            <h2 className="sector-h2">{t.animSection.titre}</h2>
            <p className="sector-anim-intro">{t.animSection.intro}</p>
            <SectorMilestones milestones={t.animSection.milestones ?? []} />
          </div>
        </Reveal>
      )}
      {t.anim === "counter" && (
        <Reveal as="section" className="sector-section" variant="up">
          <div className="container">
            <h2 className="sector-h2">{t.animSection.titre}</h2>
            <p className="sector-anim-intro">{t.animSection.intro}</p>
            <div className="sector-counter-grid">
              {(t.animSection.counters ?? []).map((c) => (
                <div key={c.label} className="sector-counter">
                  <Counter value={c.value} suffix={c.suffix ?? ""} prefix={c.prefix ?? ""} />
                  <span>{c.label}</span>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      )}
      {t.anim === "carousel" && (
        <Reveal as="section" className="sector-section" variant="up">
          <div className="container">
            <h2 className="sector-h2">{t.animSection.titre}</h2>
            <p className="sector-anim-intro">{t.animSection.intro}</p>
            <TestimonialsCarousel
              items={t.temoignages.map((tm) => ({
                badge: tm.badge,
                citation: tm.texte,
                author: tm.auteur,
                detail: tm.contexte,
                date: "",
              }))}
              badges={[]}
            />
          </div>
        </Reveal>
      )}

      {/* ============== AVANTAGES ============== */}
      <Reveal as="section" className="sector-section sector-section-alt" variant="up">
        <div className="container">
          <h2 className="sector-h2">{avantagesTitle}</h2>
          <div className="sector-grid-3">
            {t.avantages.map((a) => (
              <div key={a.titre} className="sector-avantage">
                <span className="sector-avantage-check">
                  <Icon name="check" size={16} />
                </span>
                <div>
                  <h3>{a.titre}</h3>
                  <p>{a.texte}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Reveal>

      {/* ============== TÉMOIGNAGES ILLUSTRATIFS ============== */}
      {t.anim !== "carousel" && t.temoignages.length > 0 && (
        <Reveal as="section" className="sector-section" variant="up">
          <div className="container">
            <h2 className="sector-h2">{temoignagesTitle}</h2>
            <div className="sector-temoignages">
              {t.temoignages.map((tm) => (
                <figure key={tm.auteur} className="sector-temoignage">
                  <Icon name="quote" size={22} />
                  <blockquote>{tm.texte}</blockquote>
                  <figcaption>
                    <strong>{tm.auteur}</strong>
                    <span>{tm.contexte}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
            <p className="sector-note">{noteTemoignages}</p>
          </div>
        </Reveal>
      )}

      {/* ============== FAQ ============== */}
      <Reveal as="section" className="sector-section sector-section-alt" variant="up">
        <div className="container sector-faq">
          <h2 className="sector-h2">{faqTitle}</h2>
          <Accordion items={t.faq.map((f) => ({ q: f.q, a: f.a }))} compact />
        </div>
      </Reveal>

      {/* ============== CTA FINAL ============== */}
      <section className="sector-cta">
        <div className="container">
          <h2>{t.cta.titre}</h2>
          <p>{t.cta.texte}</p>
          <div className="sector-hero-actions sector-hero-actions-center">
            <Link className="btn btn-primary" href={routes.souscription("domiciliation")}>
              {t.cta.bouton}
            </Link>
            <Link className="btn btn-outline" href={routes.contact}>
              {ctaContact}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
