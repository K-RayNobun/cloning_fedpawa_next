"use client";

// NavLinks — réécrit sur le modèle de components/NavLinks.jsx de la
// référence (phase 2) : Accueil, Nos services (dropdown des 5 services,
// ancres de /nos-services), Profils, Témoignages, FAQ, Contact.
// Le dropdown s'ouvre au survol ET au clic (tablettes), se ferme avec
// Escape (A11Y) et à chaque changement de page. État actif déduit du
// pathname (plus de prop `active` obligatoire).

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { getUi } from "@/content/site";
import { getServices } from "@/content/services";
import { profiles } from "@/content/profiles";
import { getSectors, getSolutionsI18n, solutionHref } from "@/content/solutions-metiers/index";
import { routesFor, dedicatedServiceRoute, dedicatedServiceRoutes, type RouteMap } from "@/lib/routes";
import { Icon } from "./icons";

export default function NavLinks({ locale = "fr" }: { locale?: "fr" | "en" }) {
  const pathname = usePathname() || "/";
  const t = getUi(locale);
  const routes: RouteMap = routesFor(locale);
  const services = getServices(locale);
  const sectors = getSectors(locale);
  const solutionsI18n = getSolutionsI18n(locale);
  const p = locale === "en" ? "/en" : "";
  const [servicesOpen, setServicesOpen] = useState(false);
  const [profilsOpen, setProfilsOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  // Méga-menu STABLE (mandat 2026-12) : fermeture différée de 180 ms au
  // mouseleave — annulée si le pointeur revient (diagonale bouton → panneau).
  // Combinée au pont invisible ::after (CSS), la zone reste survolable.
  const megaTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clearMegaTimer = () => {
    if (megaTimer.current) {
      clearTimeout(megaTimer.current);
      megaTimer.current = null;
    }
  };
  const openMegaNow = () => {
    clearMegaTimer();
    setMegaOpen(true);
  };
  const scheduleMegaClose = () => {
    clearMegaTimer();
    megaTimer.current = setTimeout(() => setMegaOpen(false), 180);
  };
  useEffect(() => clearMegaTimer, []);

  // Fermeture du dropdown à chaque changement de page.
  useEffect(() => {
    setServicesOpen(false);
    setProfilsOpen(false);
    setMegaOpen(false);
  }, [pathname]);

  // Escape ferme le méga-menu et les dropdowns (A11Y).
  useEffect(() => {
    if (!megaOpen && !servicesOpen && !profilsOpen) return;
    const onKeydown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMegaOpen(false);
        setServicesOpen(false);
        setProfilsOpen(false);
      }
    };
    document.addEventListener("keydown", onKeydown);
    return () => document.removeEventListener("keydown", onKeydown);
  }, [megaOpen, servicesOpen, profilsOpen]);

  const isActive = (href: string) => {
    const clean = href.replace(/\/$/, "") || "/";
    const current = pathname.replace(/\/$/, "") || "/";
    return current === clean || (clean !== "/" && current.startsWith(clean));
  };

  const servicesActive =
    isActive(routes.nosServices) ||
    dedicatedServiceRoutes(routes).some((r) => isActive(r));
  const solutionsActive = sectors.some((s) => isActive(`${p}/solutions/${s.slug}`));

  return (
    <nav className="main-nav" aria-label={locale === "en" ? "Main navigation" : "Navigation principale"}>
      <ul className="nav-list">
        <li>
          <Link href={`${p}/`} className={`nav-link${isActive(`${p}/`) ? " is-active" : ""}`}>
            {t.nav.home}
          </Link>
        </li>

        {/* ===== MÉGA-MENU « Solutions Métiers » — panneau pleine largeur
            inspiré d'OSI Offices (mandat 2026-12) : 8 secteurs avec tagline.
            Mandat 2026-12 (retours) : style aligné sur l'onglet Nos services
            (panneau bleu nuit translucide, items dorés) ; la colonne
            « services » est retirée (doublon de l'onglet Nos services) ;
            survol stable via pont + fermeture différée. ===== */}
        <li
          className={`nav-drop nav-mega${megaOpen ? " open" : ""}`}
          onMouseEnter={openMegaNow}
          onMouseLeave={scheduleMegaClose}
          onFocus={openMegaNow}
        >
          <button
            type="button"
            className={`nav-link nav-drop-btn${solutionsActive ? " is-active" : ""}`}
            aria-haspopup="true"
            aria-expanded={megaOpen}
            aria-controls="nav-mega-panel"
            aria-label={solutionsI18n.menu}
            onClick={() => {
              clearMegaTimer();
              setMegaOpen((v) => !v);
            }}
            onBlur={(e) => {
              // fermeture quand le focus quitte tout le méga-menu (onglet + panneau)
              if (!e.currentTarget.parentElement?.contains(e.relatedTarget as Node)) {
                clearMegaTimer();
                setMegaOpen(false);
              }
            }}
          >
            {solutionsI18n.menu}
            <Icon name="chevron" size={12} />
          </button>
          {/* KEEN-0065 : navigation = liste de liens, pas un pattern menu ARIA (le pattern menu exige la navigation aux flèches). */}
          <div className="nav-mega-panel" id="nav-mega-panel">
            <div className="nav-mega-inner">
              <div className="nav-mega-col nav-mega-col-main">
                <p className="nav-mega-title">{solutionsI18n.title}</p>
                <div className="nav-mega-grid">
                  {sectors.map((s) => (
                    <Link
                      key={s.slug}
                      href={solutionHref(locale, s.slug)}
                      className="nav-mega-item"
                      
                    >
                      <span className="nav-mega-item-icon">
                        <Icon name={s.icon} size={20} />
                      </span>
                      <span>
                        <strong>{s.label}</strong>
                        <small>{s.tagline}</small>
                      </span>
                    </Link>
                  ))}
                </div>
                <Link href={`${p}/solutions`} className="nav-mega-all nav-mega-all-primary">
                  {solutionsI18n.all}
                </Link>
              </div>
            </div>
          </div>
        </li>

        {/* Dropdown « Nos services » — 5 services réels (ancres de la page) */}
        <li
          className={`nav-drop${servicesOpen ? " open" : ""}`}
          onMouseEnter={() => setServicesOpen(true)}
          onMouseLeave={() => setServicesOpen(false)}
        >
          <button
            type="button"
            className={`nav-link nav-drop-btn${servicesActive ? " is-active" : ""}`}
            aria-haspopup="true"
            aria-expanded={servicesOpen}
            aria-label={t.nav.services}
            data-tuto="services"
            onClick={() => setServicesOpen((v) => !v)}
          >
            {t.nav.services}
            <Icon name="chevron" size={12} />
          </button>
          <div className="nav-drop-panel">
            {services.map((s) => (
              <Link
                key={s.slug}
                href={dedicatedServiceRoute(routes, s.slug) ?? `${routes.nosServices}#${s.slug}`}
                className="nav-drop-item"
              >
                <Icon name={s.icon} size={18} />
                <span>{s.name}</span>
              </Link>
            ))}
            <div className="nav-drop-footer">
              <Link href={routes.nosServices}>
                {locale === "en" ? "All services →" : "Tous les services →"}
              </Link>
            </div>
          </div>
        </li>

        {/* Tutoriels (mandat 2026-12-30) : documentation pas à pas avec
            captures annotées + accès au tutoriel interactif « Essayer en
            mode guidé » (vrai formulaire, arrêt avant tout paiement). */}
        <li>
          <Link
            href={routes.tutoriels}
            className={`nav-link${isActive(routes.tutoriels) ? " is-active" : ""}`}
            data-tuto="tutoriels"
          >
            {t.nav.tutoriels}
          </Link>
        </li>

        {/* Dropdown « Profils » — les différents profils (même pattern que Services). */}
        <li
          className={`nav-drop${profilsOpen ? " open" : ""}`}
          onMouseEnter={() => setProfilsOpen(true)}
          onMouseLeave={() => setProfilsOpen(false)}
        >
          <button
            type="button"
            className={`nav-link nav-drop-btn${isActive(routes.profils) ? " is-active" : ""}`}
            aria-haspopup="true"
            aria-expanded={profilsOpen}
            aria-label={t.nav.profils}
            onClick={() => setProfilsOpen((v) => !v)}
          >
            {t.nav.profils}
            <Icon name="chevron" size={12} />
          </button>
          <div className="nav-drop-panel">
            {profiles.map((pr) => (
              <Link
                key={pr.slug}
                href={`${routes.profils}/${pr.slug}`}
                className="nav-drop-item"
              >
                <Icon name={pr.icon} size={18} />
                <span>{locale === "en" ? pr.en.label : pr.fr.label}</span>
              </Link>
            ))}
            <div className="nav-drop-footer">
              <Link href={routes.profils}>
                {locale === "en" ? "All profiles →" : "Tous les profils →"}
              </Link>
            </div>
          </div>
        </li>
        <li>
          <Link href={routes.temoignages} className={`nav-link${isActive(routes.temoignages) ? " is-active" : ""}`}>
            {t.nav.temoignages}
          </Link>
        </li>
        {/* Publications : visible connecté ou non (mandat 2026-12). */}
        <li>
          <Link href={routes.publications} className={`nav-link${isActive(routes.publications) ? " is-active" : ""}`}>
            {t.nav.publications}
          </Link>
        </li>
        <li>
          <Link href={routes.faq} className={`nav-link${isActive(routes.faq) ? " is-active" : ""}`}>
            {t.nav.faq}
          </Link>
        </li>
        {/* Qui sommes-nous ? — libellé long rendu sur deux lignes (mandat
            2026-12) : une ligne au-dessus, une en dessous, pour ne pas
            élargir la barre de navigation outre mesure. */}
        <li>
          <Link
            href={routes.aboutUs}
            className={`nav-link nav-link-stack${isActive(routes.aboutUs) ? " is-active" : ""}`}
          >
            {locale === "en" ? (
              t.nav.aboutUs
            ) : (
              <>
                <span className="nav-link-stack-line">Qui</span>
                <span className="nav-link-stack-line">sommes-nous&nbsp;?</span>
              </>
            )}
          </Link>
        </li>
        <li>
          <Link href={routes.contact} className={`nav-link${isActive(routes.contact) ? " is-active" : ""}`}>
            {t.nav.contact}
          </Link>
        </li>
      </ul>
    </nav>
  );
}
