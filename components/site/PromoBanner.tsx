"use client";

import { useEffect, useState } from "react";
import { getUi } from "@/content/site";
import { Icon } from "./icons";

// Bandeau promotionnel slim, au-dessus du header (façon pages industrie) :
// offre permanente de diagnostic gratuit, fermable (localStorage, session).
export default function PromoBanner() {
  const [visible, setVisible] = useState(false);
  const pathname = typeof window !== "undefined" ? window.location.pathname : "/";
  const locale = pathname.startsWith("/en") ? "en" : "fr";
  const t = getUi(locale);

  useEffect(() => {
    // F25 (audit défaillance 25) : le bandeau n'apparaît plus sur les routes
    // gardées et d'authentification (tunnels de souscription, espace client,
    // connexion) où il concurrence l'action principale ; la fermeture
    // n'est plus un veto définitif — réapparition après 7 jours.
    const EXCLUDED = [
      /^\/authentification/,
      /^\/(fr\/)?authentification/,
      /^\/souscription/,
      /^\/tunnel-souscription/,
      /^\/espace-client/,
      /^\/dashboard/,
      /^\/admin/,
      /^\/mot-de-passe-oublie/,
      /^\/verification-email/,
    ];
    if (EXCLUDED.some((re) => re.test(window.location.pathname))) {
      setVisible(false);
      return;
    }
    const raw = window.localStorage.getItem("fedpawa-promo-closed");
    if (raw !== "1") {
      setVisible(true);
      return;
    }
    // fermeture mémorisée avec date — réapparition après 7 jours
    const closedAt = Number(window.localStorage.getItem("fedpawa-promo-closed-at") || 0);
    if (Date.now() - closedAt > 7 * 24 * 3600 * 1000) {
      setVisible(true);
    }
  }, []);

  if (!visible) return null;

  const dismiss = () => {
    window.localStorage.setItem("fedpawa-promo-closed", "1");
    window.localStorage.setItem("fedpawa-promo-closed-at", String(Date.now()));
    setVisible(false);
  };

  return (
    <div className="promo-banner" role="region" aria-label={t.promo.text}>
      <div className="container promo-banner-inner">
        <p>
          <span className="promo-dot" aria-hidden="true" />
          {t.promo.text}
        </p>
        <div className="promo-actions">
          <button type="button" className="promo-cta" data-open-contact>
            {t.promo.cta}
          </button>
          <button type="button" className="promo-close" onClick={dismiss} aria-label={t.promo.close}>
            ×
          </button>
        </div>
      </div>
    </div>
  );
}
