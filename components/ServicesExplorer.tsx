"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Icon } from "./icons";
import { routesFor, dedicatedServiceRoute, souscriptionHref } from "../lib/routes";
import { fetchMe, type UserRole } from "@/lib/auth";

// B2 + B3 + B5 de /nos-services : grille de services cliquables, onglets de la
// carte active (transition 200 ms, sans rechargement), parcours « comment ça
// marche » variable selon le service choisi. Chaque fiche offre un appel à
// l'action vers la page dédiée du service (présentation complète + tarifs).
//
// Mandat partenaire 2027-01-01 (SPEC §6.3) : le bouton « Souscrire » est
// masqué pour un compte partenaire (il ne peut pas souscrire — les pages
// de souscription lui répondent par ailleurs un message d'erreur explicite).
export default function ServicesExplorer({ services, labels, locale = "fr" }) {
  const routes = routesFor(locale);
  const [active, setActive] = useState(services[0].slug);
  const [tab, setTab] = useState("presentation");
  const [role, setRole] = useState<UserRole | null>(null);
  const service = services.find((s) => s.slug === active);
  const t = labels.tabs;

  useEffect(() => {
    let cancelled = false;
    fetchMe()
      .then((me) => {
        if (!cancelled) setRole(me.authenticated ? me.role ?? "client" : null);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const select = (slug) => {
    setActive(slug);
    setTab("presentation");
  };

  const tabs = ["presentation", "inclus", "delai", "prix"];

  return (
    <>
      {/* B2 — grille de services */}
      <div className="services-grid" id="services-grid-explorer">
        {services.map((s) => (
          <button
            key={s.slug}
            type="button"
            id={s.slug}
            className={`service-card ${s.slug === active ? "active" : ""}`}
            onClick={() => select(s.slug)}
            aria-pressed={s.slug === active}
          >
            <span className="service-card-icon">
              <Icon name={s.icon} size={26} />
            </span>
            <span className="service-card-name">{s.name}</span>
            <span className="service-card-go" aria-hidden="true">→</span>
          </button>
        ))}
      </div>

      {/* B3 — fiche du service actif avec onglets */}
      <div className="service-detail" aria-live="polite">
        <div className="service-detail-head">
          <span className="service-detail-icon">
            <Icon name={service.icon} size={30} />
          </span>
          <h3>{service.name}</h3>
          <ul className="service-tabs" role="tablist" aria-label={labels.detailTitle}>
            {tabs.map((key) => (
              <li key={key} role="presentation">
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === key}
                  aria-controls="service-tab-panel"
                  className={`tab-btn ${tab === key ? "active" : ""}`}
                  onClick={() => setTab(key)}
                >
                  {t[key]}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="service-tab-panel" id="service-tab-panel" role="tabpanel" key={tab}>
          {tab === "presentation" && <p className="service-tab-text">{service.card}</p>}
          {tab === "inclus" && (
            <ul className="check-list">
              {service.inclus.map((item, i) => (
                <li key={i}>
                  <Icon name="check" size={15} /> {item}
                </li>
              ))}
            </ul>
          )}
          {tab === "delai" && <p className="service-tab-value">{service.delai}</p>}
          {tab === "prix" && (
            <>
              <p className="service-tab-value">{service.prix}</p>
              {/* Mandat 2026-12 : précision tarifaire sous chaque prix présenté. */}
              <p className="prix-note">
                {locale === "fr"
                  ? "Tarif = frais de service FEDPAWA — hors frais administratifs (notaire, enregistrement, taxes et débours officiels facturés au coût réel)."
                  : "Rate = FEDPAWA service fee — administrative costs not included."}
              </p>
            </>
          )}
          {dedicatedServiceRoute(routes, service.slug) && (
            <div className="service-detail-cta">
              <Link
                className="btn btn-outline"
                href={dedicatedServiceRoute(routes, service.slug)}
              >
                {locale === "en" ? "Open the dedicated page" : "Voir la page dédiée"} <span aria-hidden="true">→</span>
              </Link>
              {/* Interconnexion directe : souscription depuis /nos-services
                  sans devoir passer par la page dédiée (recette utilisateur).
                  Mandat partenaire 2027-01-01 : CTA masqué pour un partenaire. */}
              {role !== "partenaire" &&
                dedicatedServiceRoute(routes, service.slug) &&
                ["domiciliation", "creation", "fiscalite", "oapi", "contrats"].includes(service.slug) && (
                <Link
                  className="btn btn-primary"
                  href={souscriptionHref(locale, service.slug)}
                >
                  {locale === "en" ? "Subscribe now" : "Souscrire à ce service"} <span aria-hidden="true">→</span>
                </Link>
              )}
            </div>
          )}
        </div>
      </div>

      {/* B5 — parcours « comment ça marche » */}
      <div className="parcours-section" id="parcours">
        <div className="section-header">
          <span className="section-kicker">Comment ça marche</span>
          <h2>{labels.howTitle}</h2>
          <p>{labels.howText}</p>
        </div>
        <div className="parcours-box">
          <h4 className="parcours-title">
            <Icon name="steps" size={18} /> {labels.howFor} « {service.name} »
          </h4>
          {service.parcours ? (
            <ol className="stepper">
              {service.parcours.map(([stepTitle, stepText], i) => (
                <li key={i}>
                  <span className="stepper-dot" aria-hidden="true">{i + 1}</span>
                  <div>
                    <strong>{stepTitle}</strong>
                    <p>{stepText}</p>
                  </div>
                </li>
              ))}
            </ol>
          ) : null}
        </div>
      </div>
    </>
  );
}
