"use client";

// NavLinks — réécrit sur le modèle de components/NavLinks.jsx de la
// référence (phase 2) : Accueil, Nos services (dropdown des 5 services,
// ancres de /nos-services), Profils, Témoignages, FAQ, Contact.
// Le dropdown s'ouvre au survol ET au clic (tablettes), se ferme avec
// Escape (A11Y) et à chaque changement de page. État actif déduit du
// pathname (plus de prop `active` obligatoire).

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { getUi } from "@/content/site";
import { getServices } from "@/content/services";
import { profiles } from "@/content/profiles";
import { routesFor, dedicatedServiceRoute, dedicatedServiceRoutes, type RouteMap } from "@/lib/routes";
import { Icon } from "./icons";

export default function NavLinks({ locale = "fr" }: { locale?: "fr" | "en" }) {
  const pathname = usePathname() || "/";
  const t = getUi(locale);
  const routes: RouteMap = routesFor(locale);
  const services = getServices(locale);
  const p = locale === "en" ? "/en" : "";
  const [servicesOpen, setServicesOpen] = useState(false);
  const [profilsOpen, setProfilsOpen] = useState(false);

  // Fermeture du dropdown à chaque changement de page.
  useEffect(() => {
    setServicesOpen(false);
    setProfilsOpen(false);
  }, [pathname]);

  // Escape ferme le dropdown (A11Y, même pattern que le menu profil).
  useEffect(() => {
    if (!servicesOpen) return;
    const onKeydown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setServicesOpen(false);
    };
    document.addEventListener("keydown", onKeydown);
    return () => document.removeEventListener("keydown", onKeydown);
  }, [servicesOpen]);

  // Menu « Profils » déroulant (même pattern que Services).
  useEffect(() => {
    if (!profilsOpen) return;
    const onKeydown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setProfilsOpen(false);
    };
    document.addEventListener("keydown", onKeydown);
    return () => document.removeEventListener("keydown", onKeydown);
  }, [profilsOpen]);

  const isActive = (href: string) => {
    const clean = href.replace(/\/$/, "") || "/";
    const current = pathname.replace(/\/$/, "") || "/";
    return current === clean || (clean !== "/" && current.startsWith(clean));
  };

  const servicesActive =
    isActive(routes.nosServices) ||
    dedicatedServiceRoutes(routes).some((r) => isActive(r));

  return (
    <nav className="main-nav" aria-label={locale === "en" ? "Main navigation" : "Navigation principale"}>
      <ul className="nav-list">
        <li>
          <Link href={`${p}/`} className={`nav-link${isActive(`${p}/`) ? " is-active" : ""}`}>
            {t.nav.home}
          </Link>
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
        <li>
          <Link href={routes.faq} className={`nav-link${isActive(routes.faq) ? " is-active" : ""}`}>
            {t.nav.faq}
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
