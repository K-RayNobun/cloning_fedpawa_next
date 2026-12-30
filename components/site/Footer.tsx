// Footer FEDPAWA — réécrit sur le modèle de components/Footer.jsx de la
// référence (phase 2) : 4 colonnes (marque, navigation, services, contact),
// bande de badges de confiance, barre inférieure. Données réelles conservées
// (adresse Logpom, +237 691 70 48 02, WhatsApp wa.me/237691704802) et liens
// CGU / confidentialité du site actuel. Publications et Qui sommes-nous
// restent accessibles ici (la navigation référence ne les liste pas).
// Server component (aucune interactivité) ; l'année reste hydratée par
// CurrentYear.

import Link from "next/link";
import { getUi } from "@/content/site";
import { getServices } from "@/content/services";
import { routesFor, dedicatedServiceRoute, type Locale } from "@/lib/routes";
import { Icon } from "./icons";
import CurrentYear from "./CurrentYear";
import NewsletterForm from "./NewsletterForm";

export interface FooterProps {
  locale?: Locale;
}

export default function Footer({ locale = "fr" }: FooterProps) {
  const t = getUi(locale);
  const routes = routesFor(locale);
  const services = getServices(locale);
  const f = t.footer;

  const navLinks = [
    { href: routes.home, label: t.nav.home },
    { href: routes.tutoriels, label: t.nav.tutoriels },
    { href: routes.profils, label: t.nav.profils },
    { href: routes.nosServices, label: t.nav.services },
    { href: routes.temoignages, label: t.nav.temoignages },
    { href: routes.faq, label: t.nav.faq },
    { href: routes.aboutUs, label: locale === "en" ? "About us" : "Qui sommes-nous" },
    { href: routes.publications, label: locale === "en" ? "Publications" : "Publications" },
  ];

  // Chaque service pointe vers sa page dédiée (présentation + tarifs) —
  // l'agrégat /nos-services reste accessible via la colonne Navigation.
  const serviceLinks = services.map((s) => ({
    href: dedicatedServiceRoute(routes, s.slug) ?? `${routes.nosServices}#${s.slug}`,
    label: s.name,
  }));

  return (
    <>
      {/* ============== FOOTER ============== */}
      <footer className="site-footer">
        <div className="container">
          <div className="footer-grid">
            <div className="footer-brand">
              <div className="brand">
                <img
                  className="brand-logo"
                  src="/assets/images/logo.jpg"
                  alt="Logo FEDPAWA Corporate Solutions"
                />
                <span className="brand-copy">
                  <strong>FEDPAWA</strong>
                  <small>Corporate Solutions</small>
                </span>
              </div>
              <p>{f.about}</p>
            </div>

            <div>
              <h3 className="footer-col-title">{f.navTitle}</h3>
              <div className="footer-links">
                {navLinks.map((l) => (
                  <Link key={l.href} href={l.href}>
                    {l.label}
                  </Link>
                ))}
              </div>
            </div>

            <div>
              <h3 className="footer-col-title">{f.servicesTitle}</h3>
              <div className="footer-links">
                {serviceLinks.map((l) => (
                  <Link key={l.href} href={l.href}>
                    {l.label}
                  </Link>
                ))}
                <Link href={routes.cgu}>
                  {locale === "en" ? "Terms of service" : "Conditions générales"}
                </Link>
                <Link href={routes.privacy}>
                  {locale === "en" ? "Privacy policy" : "Politique de confidentialité"}
                </Link>
              </div>
            </div>

            <div>
              <h3 className="footer-col-title">{f.contactTitle}</h3>
              <div className="footer-contact">
                <p>
                  <Icon name="pin" size={14} />{" "}
                  {locale === "en"
                    ? "Immeuble Pharmacie de Logpom, Douala — Cameroon"
                    : "Immeuble Pharmacie de Logpom, Douala — Cameroun"}
                </p>
                <p>
                  <Icon name="mail" size={14} />{" "}
                  <a href="mailto:contact@fedpawa.com">contact@fedpawa.com</a>
                </p>
                <p>
                  <Icon name="phone" size={14} />{" "}
                  <a href="tel:+237691704802">+237 691 70 48 02</a>
                </p>
                <p>
                  <Icon name="whatsapp" size={14} />{" "}
                  <a href="https://wa.me/237691704802" target="_blank" rel="noopener">
                    WhatsApp : +237 691 70 48 02
                  </a>
                </p>
                <Link href={routes.contact}>{t.nav.contact}</Link>
              </div>
            </div>

            {/* Capture e-mail newsletter (audit #30) — 5e colonne. */}
            <NewsletterForm locale={locale} />
          </div>
        </div>

        {/* Bandeau défilant de confiance — pleine largeur, faible hauteur,
            façon bande d'annonce TV : les 4 engagements défilent en boucle.
            Piste dupliquée (aria-hidden) pour une boucle sans saut visuel. */}
        <div className="footer-trust" role="presentation">
          <div className="footer-ticker" aria-label={f.trustTitle}>
            <div className="footer-ticker-track">
              {[0, 1].map((copy) => (
                <div
                  className="footer-ticker-group"
                  key={copy}
                  aria-hidden={copy === 1 || undefined}
                >
                  {t.footerTrust.map((b, i) => (
                    <span className="footer-ticker-item" key={i}>
                      <strong>{b.value}</strong>
                      <span>{b.label}</span>
                      <span className="footer-ticker-sep" aria-hidden="true">
                        ◆
                      </span>
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <div className="container">
            <span>
              © <CurrentYear /> {f.rights}
            </span>
            <span>
              <Link href={routes.cgu} style={{ color: "inherit" }}>
                {locale === "en" ? "Terms" : "CGU"}
              </Link>{" "}
              ·{" "}
              <Link href={routes.privacy} style={{ color: "inherit" }}>
                {locale === "en" ? "Privacy" : "Confidentialité"}
              </Link>
            </span>
            <span>Douala · Logpom · {locale === "en" ? "Cameroon" : "Cameroun"}</span>
          </div>
        </div>
      </footer>

      {/* ============== WHATSAPP FLOAT ============== */}
      <a
        className="whatsapp-float"
        href="https://wa.me/237691704802"
        aria-label={t.common.whatsapp}
        target="_blank"
        rel="noopener"
      >
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.149-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51l-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.71.306 1.263.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.247-.694.247-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
        </svg>
      </a>
    </>
  );
}
