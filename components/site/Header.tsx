// Header FEDPAWA — réécrit sur le modèle de components/Header.jsx de la
// référence (phase 2) : top-bar avec e-mail cliquable, état .scrolled au
// scroll (compact + ombre), marque dorée (brand-mark), tiroir mobile plein
// écran avec accordéons localisés et aria-expanded, toggles groupés,
// profil réactif (token Sanctum + rôle /api/v1/auth/me), déconnexion.
// Différences assumées vs référence :
//  - toggle sombre/clair retiré : le thème navy est gelé depuis la phase 1 ;
//  - intégrations réelles conservées : lib/auth (Sanctum), lib/routes,
//    lien Notifications (mobile), textes via content/site.js porté.
// Aucun style inline : tout passe par reference-theme.css (fix du tiroir
// transform diagonal, du max-height 90vh et des toggles absolus).

"use client";

import Link from "next/link";
import NavLinks from "./NavLinks";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { getUi } from "@/content/site";
import { getServices } from "@/content/services";
import { getSectors, getSolutionsI18n, solutionHref } from "@/content/solutions-metiers/index";
import { mirrorHref, routesFor, dedicatedServiceRoute, type RouteMap } from "@/lib/routes";
import { getToken, logout, fetchMe, type UserRole } from "@/lib/auth";
import { Icon } from "./icons";
import ThemeToggle from "./ThemeToggle";

export interface HeaderProps {
  locale?: "fr" | "en";
}

export default function Header({ locale: localeProp }: HeaderProps) {
  // Locale déduite du pathname si non fournie.
  const pathnameFromRouter = usePathname() || "/";
  const locale = localeProp || (pathnameFromRouter.startsWith("/en") ? "en" : "fr");
  const t = getUi(locale);
  const routes: RouteMap = routesFor(locale);
  const services = getServices(locale);
  const sectors = getSectors(locale);
  const solutionsI18n = getSolutionsI18n(locale);

  // État collant du header (compact + ombre au scroll — fix du rapport :
  // .scrolled n'était jamais activé faute de JS).
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [desktopProfileOpen, setDesktopProfileOpen] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
  // Accordéon « Solutions Métiers » ouvert PAR DÉFAUT dans le tiroir mobile
  // (mandat 2026-12 : premier onglet, toujours déplié à l'ouverture).
  const [mobileSolutionsOpen, setMobileSolutionsOpen] = useState(true);
  const [mobileProfileOpen, setMobileProfileOpen] = useState(false);
  const [connected, setConnected] = useState(false);
  // --- LOGIQUE PROFIL ---
  const [profileType, setProfileType] = useState<UserRole>("client");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // État de connexion (client-only, après montage pour éviter tout
  // mismatch d'hydratation). Déclencheur réactif : re-exécute quand le
  // token change (localStorage), afin que le bouton « Se Connecter »
  // disparaisse dès que l'utilisateur est authentifié.
  useEffect(() => {
    setConnected(Boolean(getToken()));
  }, [getToken()]);

  // Rôle utilisateur (client/admin) depuis /api/v1/auth/me — décide de la
  // cible du lien « Mon compte ». Dégradation : reste sur « client ».
  useEffect(() => {
    let mounted = true;
    (async () => {
      if (!getToken()) return;
      try {
        const me = await fetchMe();
        if (mounted && me.authenticated && me.role) {
          setProfileType(me.role);
        }
      } catch {
        /* dégradation : reste sur « client » par défaut */
      }
    })();
    return () => {
      mounted = false;
    };
  }, [getToken()]);

  // Menu profil desktop : fermeture clic-extérieur + Escape.
  const profileRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!desktopProfileOpen) return;
    const onKeydown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDesktopProfileOpen(false);
    };
    const onClickOutside = (e: MouseEvent) => {
      if (!profileRef.current?.contains(e.target as Node)) {
        setDesktopProfileOpen(false);
      }
    };
    document.addEventListener("keydown", onKeydown);
    document.addEventListener("click", onClickOutside);
    return () => {
      document.removeEventListener("keydown", onKeydown);
      document.removeEventListener("click", onClickOutside);
    };
  }, [desktopProfileOpen]);

  // Fermeture du menu mobile au resize >= desktop.
  useEffect(() => {
    if (!mobileOpen) return;
    const onResize = () => {
      if (window.innerWidth >= 993) setMobileOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [mobileOpen]);

  // .open sur .mobile-nav + body.nav-open (classes attendues par la CSS).
  // Clic-extérieur + Escape ferment le menu.
  useEffect(() => {
    document.body.classList.toggle("nav-open", mobileOpen);
    if (!mobileOpen) return;
    const onKeydown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    const onClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest?.(".mobile-nav") && !target.closest?.(".menu-toggle")) {
        setMobileOpen(false);
      }
    };
    document.addEventListener("keydown", onKeydown);
    // Délai micro-task : exclure le clic d'ouverture lui-même.
    const timer = setTimeout(() => {
      document.addEventListener("click", onClickOutside);
    }, 0);
    return () => {
      document.removeEventListener("keydown", onKeydown);
      document.removeEventListener("click", onClickOutside);
      document.body.classList.remove("nav-open");
      clearTimeout(timer);
    };
  }, [mobileOpen]);

  const handleLogout = () => {
    setMobileOpen(false);
    setDesktopProfileOpen(false);
    void logout(routes.auth);
  };

  // Page jumelle FR↔EN depuis la route courante (la page est conservée :
  // /nos-services ↔ /en/nos-services, / ↔ /en).
  const langHref = mirrorHref(pathnameFromRouter, locale === "en" ? "fr" : "en");

  const mainLinks = [
    { href: routes.tutoriels, label: t.nav.tutoriels },
    { href: routes.profils, label: t.nav.profils },
    { href: routes.temoignages, label: t.nav.temoignages },
    // Publications : visible connecté ou non (mandat 2026-12).
    { href: routes.publications, label: t.nav.publications },
    { href: routes.faq, label: t.nav.faq },
    // Qui sommes-nous ? ajouté à la navigation (mandat 2026-12).
    { href: routes.aboutUs, label: t.nav.aboutUs },
    { href: routes.contact, label: t.nav.contact },
  ];

  return (
    <>
      {/* ============== TOP BAR ============== */}
      <div className="top-bar">
        <div className="container">
          <div className="top-bar-info">
            <span>
              <Icon name="pin" size={14} /> {t.topBar.address}
            </span>
            <span>
              <Icon name="clock" size={14} /> {t.topBar.hours}
            </span>
            <a href={`mailto:${t.topBar.email}`}>
              <Icon name="mail" size={14} /> {t.topBar.email}
            </a>
          </div>
          <div className="top-bar-actions">
            <a href="tel:+237691704802" className="top-bar-phone">
              <Icon name="phone" size={14} /> {t.topBar.phone}
            </a>
          </div>
        </div>
      </div>

      {/* ============== HEADER ============== */}
      <header className={`site-header${scrolled ? " scrolled" : ""}`} id="siteHeader">
        {/* ---- NIVEAU 1 : marque + actions ---- */}
        <div className="container header-inner">
          <Link
            className="brand"
            href={routes.home}
            aria-label="FEDPAWA CORPORATE SOLUTIONS"
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- <Image> interdit: dimensions source inconnues */}
            <img
              className="brand-logo"
              src="/assets/images/logo.jpg"
              alt="Logo FEDPAWA Corporate Solutions"
            />
            <span className="brand-copy">
              <strong>FEDPAWA</strong>
              <small>Corporate Solutions</small>
            </span>
          </Link>
          <button
            className={`menu-toggle${mobileOpen ? " open" : ""}`}
            id="menuToggle"
            aria-label={t.account.openMenu}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
          {/* nav-actions : état de connexion — token Sanctum (localStorage). */}
          <div className="nav-actions" id="navActions">
            {/* Toggle de thème — toujours disponible (mandat 2026-12). */}
            <ThemeToggle id="desktopThemeToggle" label={t.account.darkModeLabel} size={17} />
            {connected && (
              <div className="profile-dropdown" ref={profileRef}>
                <button
                  type="button"
                  className="nav-profile-btn"
                  aria-label={t.account.menuLabel}
                  aria-haspopup="true"
                  aria-expanded={desktopProfileOpen}
                  onClick={() => setDesktopProfileOpen((v) => !v)}
                >
                  <Icon name="userCircle" size={22} />
                </button>
                {desktopProfileOpen && (
                  <div className="profile-menu" role="menu">
                    <div className="profile-menu-head">
                      <Icon name="userCircle" size={20} />
                      <span>{t.account.monCompte}</span>
                    </div>
                    <ul className="profile-menu-list">
                      <li>
                        <Link
                          role="menuitem"
                          // Mandat partenaire 2027-01-01 (SPEC §6.2) : le
                          // partenaire n'a PAS d'espace client — son espace
                          // est le dashboard support (?tab=tickets).
                          href={
                            profileType === "admin"
                              ? routes.adminDashboard
                              : profileType === "partenaire"
                                ? `${routes.adminDashboard}?tab=tickets`
                                : routes.espaceClient
                          }
                          onClick={() => setDesktopProfileOpen(false)}
                        >
                          <Icon name="user" size={17} />
                          <span>
                            {profileType === "admin"
                              ? t.account.dashboardAdmin
                              : profileType === "partenaire"
                                ? t.account.espacePartenaire
                                : t.account.espaceClient}
                          </span>
                        </Link>
                      </li>
                      {profileType !== "partenaire" && (
                      <li>
                        <Link
                          role="menuitem"
                          // m1 (audit 2026-12-27) : lien localisé via routesFor
                          // — l'href codé en dur renvoyait vers la page FR
                          // depuis le miroir /en.
                          href={`${routes.espaceClient}/parametres`}
                          onClick={() => setDesktopProfileOpen(false)}
                        >
                          <Icon name="steps" size={17} />
                          <span>{t.account.parametres}</span>
                        </Link>
                      </li>
                      )}
                      <li>
                        <Link
                          role="menuitem"
                          href={routes.notifications}
                          onClick={() => setDesktopProfileOpen(false)}
                        >
                          <Icon name="bell" size={17} />
                          <span>{t.account.notifications}</span>
                        </Link>
                      </li>
                    </ul>
                    <button
                      type="button"
                      role="menuitem"
                      className="profile-menu-logout"
                      onClick={handleLogout}
                    >
                      <span>{t.account.signOut}</span>
                      <Icon name="plane" size={16} />
                    </button>
                  </div>
                )}
              </div>
            )}
            {!connected && (
              <Link className="nav-login" href={routes.auth}>
                {t.account.signIn}
              </Link>
            )}
            <Link
              className="lang-toggle"
              id="langToggle"
              href={langHref}
              aria-label={t.account.langLabel}
              title="FR / EN"
            >
              {locale === "en" ? "FR" : "EN"}
            </Link>
          </div>
        </div>

        {/* ---- NIVEAU 2 : rangée de menus principaux (desktop) ---- */}
        <div className="header-nav-row">
          <div className="container header-nav-inner">
            <NavLinks locale={locale} />
          </div>
        </div>
      </header>

      {/* ============== MOBILE NAVIGATION ============== */}
      {/* F24 : rideau cliquable derrière le tiroir (fermeture + assombrissement). */}
      <div
        className={`nav-backdrop${mobileOpen ? " show" : ""}`}
        onClick={() => setMobileOpen(false)}
        aria-hidden="true"
      />
      <div className={`mobile-nav${mobileOpen ? " open" : ""}`} id="mobileNav">
        {/* En-tête OSI : logo à gauche ; à droite le groupe thème + langue,
            espacé d'environ 20 px du bouton fermer (mandat 2026-12). */}
        <div className="mobile-nav-head">
          <Link className="mobile-nav-brand" href={routes.home} onClick={() => setMobileOpen(false)}>
            {/* eslint-disable-next-line @next/next/no-img-element -- dimensions source inconnues */}
            <img className="brand-logo" src="/assets/images/logo.jpg" alt="Logo FEDPAWA Corporate Solutions" />
            <span className="brand-copy">
              <strong>FEDPAWA</strong>
              <small>Corporate Solutions</small>
            </span>
          </Link>
          <div className="mobile-head-actions">
            <div className="mobile-head-toggles">
              <ThemeToggle id="mobileThemeToggle" label={t.account.darkModeLabel} size={18} />
              <button
                type="button"
                className="mobile-icon-btn"
                id="mobileLangToggle"
                aria-label={t.account.langLabel}
                title="FR / EN"
                onClick={() => {
                  window.location.href = langHref;
                }}
              >
                {locale === "en" ? "FR" : "EN"}
              </button>
            </div>
            <button
              type="button"
              className="mobile-close-btn"
              aria-label={t.account.closeMenu}
              title={t.account.closeMenu}
              onClick={() => setMobileOpen(false)}
            >
              ×
            </button>
          </div>
        </div>
        <nav>
          {/* Accordéon « Solutions Métiers » — 8 secteurs, comme OSI. */}
          <div className={`mobile-accordion${mobileSolutionsOpen ? " open" : ""}`}>
            <button
              type="button"
              onClick={() => setMobileSolutionsOpen(!mobileSolutionsOpen)}
              aria-expanded={mobileSolutionsOpen}
            >
              {solutionsI18n.menu}
              <Icon name="chevron" size={14} />
            </button>
            {mobileSolutionsOpen && (
              <ul>
                {sectors.map((s) => (
                  <li key={s.slug}>
                    <Link href={solutionHref(locale, s.slug)} onClick={() => setMobileOpen(false)}>
                      {s.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link className="mobile-accordion-all" href={`${locale === "en" ? "/en" : ""}/solutions`} onClick={() => setMobileOpen(false)}>
                    {solutionsI18n.all}
                  </Link>
                </li>
              </ul>
            )}
          </div>

          <div className={`mobile-accordion${mobileServicesOpen ? " open" : ""}`}>
            <button
              type="button"
              onClick={() => setMobileServicesOpen(!mobileServicesOpen)}
              aria-expanded={mobileServicesOpen}
            >
              {t.nav.services}
              <Icon name="chevron" size={14} />
            </button>
            {mobileServicesOpen && (
              <ul>
                {services.map((s) => {
                  // Parité desktop (NavLinks) : chaque service pointe vers sa
                  // page dédiée (présentation + tarifs) ; fallback ancre
                  // nos-services pour les slugs sans page dédiée (profils).
                  const href =
                    dedicatedServiceRoute(routes, s.slug) ??
                    `${routes.nosServices}#${s.slug}`;
                  return (
                    <li key={s.slug}>
                      <Link href={href} onClick={() => setMobileOpen(false)}>
                        {s.name}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Profils retiré d'ici : déjà présent dans mainLinks (correction
              doublon constaté en recette vague 3). */}
          {mainLinks.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setMobileOpen(false)}>
              {l.label}
            </Link>
          ))}

          {connected && (
            <div className={`mobile-accordion${mobileProfileOpen ? " open" : ""}`}>
              <button
                type="button"
                onClick={() => setMobileProfileOpen(!mobileProfileOpen)}
                aria-expanded={mobileProfileOpen}
              >
                {t.account.monCompte}
                <Icon name="chevron" size={14} />
              </button>
              {mobileProfileOpen && (
                <ul>
                  <li>
                    <Link
                      // Mandat partenaire 2027-01-01 : le partenaire est
                      // renvoyé vers son espace de travail (?tab=tickets).
                      href={
                        profileType === "admin"
                          ? routes.adminDashboard
                          : profileType === "partenaire"
                            ? `${routes.adminDashboard}?tab=tickets`
                            : routes.espaceClient
                      }
                      onClick={() => setMobileOpen(false)}
                    >
                      {profileType === "admin"
                        ? t.account.dashboardAdmin
                        : profileType === "partenaire"
                          ? t.account.espacePartenaire
                          : t.account.espaceClient}
                    </Link>
                  </li>
                  {profileType !== "partenaire" && (
                  <li>
                    <Link href={`${routes.espaceClient}/parametres`} onClick={() => setMobileOpen(false)}>
                      {t.account.parametres}
                    </Link>
                  </li>
                  )}
                  <li>
                    <button type="button" onClick={handleLogout}>
                      {t.account.deconnexion}
                    </button>
                  </li>
                </ul>
              )}
            </div>
          )}

          {/* Notifications mobile : item texte — l'accès DESKTOP se fait
              via le menu profil (icône cloche « Notifications »), le tiroir
              mobile liste la page comme un lien direct. */}
          {connected && (
            <Link className="mobile-notif-link" href={routes.notifications} onClick={() => setMobileOpen(false)}>
              <Icon name="bell" size={15} /> {t.account.notifications}
            </Link>
          )}

          {/* CTA mobile : login si déconnecté, déconnexion sinon.
              Déconnexion = grande zone rouge large (>= 85 %), pas un texte lié. */}
          {connected ? (
            <button type="button" className="logout-button" onClick={handleLogout}>
              {t.account.signOut}
            </button>
          ) : (
            <Link className="mobile-cta" href={routes.auth} onClick={() => setMobileOpen(false)}>
              {t.account.signIn}
            </Link>
          )}

        </nav>
      </div>
    </>
  );
}
