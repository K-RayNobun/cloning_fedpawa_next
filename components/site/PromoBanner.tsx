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
    setVisible(window.localStorage.getItem("fedpawa-promo-closed") !== "1");
  }, []);

  if (!visible) return null;

  const dismiss = () => {
    window.localStorage.setItem("fedpawa-promo-closed", "1");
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
