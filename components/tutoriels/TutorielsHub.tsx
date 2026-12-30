// ============================================================================
// FEDPAWA — Hub des tutoriels (section hero + catalogue + mode guidé).
// Composant serveur (statique) : aucune donnée client n'y est nécessaire.
// ============================================================================

import Link from "next/link";
import { HUB_FR, HUB_EN, tutorielsServices } from "@/lib/tutoriels-data";

export default function TutorielsHub({ locale = "fr" }: { locale?: "fr" | "en" }) {
  const hub = locale === "en" ? HUB_EN : HUB_FR;
  const services = tutorielsServices(locale);
  const p = locale === "en" ? "/en" : "";
  const interactifs = services.filter((s) => s.interactifHref);

  return (
    <>
      {/* ---------------- HERO ---------------- */}
      <section className="tut-hero">
        <div className="container">
          <span className="tut-hero-kicker">{hub.kicker}</span>
          <h1>{hub.titre}</h1>
          <p>{hub.intro}</p>
          <div className="tut-hero-actions">
            <a className="btn btn-primary" href="#essayer">
              {hub.essayerTitre} <span aria-hidden="true">→</span>
            </a>
            <a className="btn btn-outline" href="#documentation">
              {locale === "en" ? "Browse the documentation" : "Parcourir la documentation"}{" "}
              <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>
      </section>

      {/* ---------------- CATALOGUE ---------------- */}
      <section className="tut-catalog" id="documentation">
        <div className="container">
          <h2 className="tut-section-title">{hub.docsTitre}</h2>
          <p className="tut-section-sub">{hub.docsSousTitre}</p>
          <div className="tut-grid">
            {services.map((s) => (
              <Link
                key={s.slug}
                href={`${p}/tutoriels/${s.slug}`}
                className="tut-card"
              >
                <span className="tut-card-icon" aria-hidden="true">
                  {s.icone}
                </span>
                <h3>{s.titre}</h3>
                <p>{s.sousTitre}</p>
                <span className="tut-card-meta">
                  <span className="tut-chip">
                    {s.microTutos.length}{" "}
                    {locale === "en" ? "micro-tutorials" : "micro-tutos"}
                  </span>
                  <span className="tut-chip tut-chip-gold">
                    {locale === "en" ? "Annotated captures" : "Captures annotées"}
                  </span>
                </span>
                <span className="tut-card-cta">
                  {locale === "en" ? "Open the tutorial →" : "Ouvrir le tutoriel →"}
                </span>
              </Link>
            ))}
          </div>

          {/* ---------------- MODE GUIDÉ ---------------- */}
          <div className="tut-try" id="essayer">
            <div className="tut-try-body">
              <h3>{hub.essayerTitre}</h3>
              <p>{hub.essayerTexte}</p>
              <p style={{ fontSize: "0.8rem", opacity: 0.75 }}>{hub.essayerNote}</p>
            </div>
            <div className="tut-try-buttons">
              {interactifs.map((s) => (
                <a key={s.slug} className="tut-try-btn" href={s.interactifHref}>
                  {s.icone} {s.titre}
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
