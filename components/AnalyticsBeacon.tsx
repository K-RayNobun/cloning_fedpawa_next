"use client";

import Script from "next/script";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

/**
 * Mesure d'audience côté navigateur — interrupteur de mise en service.
 *
 * KEEN-0094 : l'interrupteur est lu À L'EXÉCUTION (endpoint public
 * /api/v1/settings, champ « analytics_enabled ») et non plus gravé au
 * build — un arrêt d'urgence RGPD de la collecte devient une bascule de
 * réglage côté serveur, sans rebuild ni redéploiement du front.
 *
 * Défaut : désactivé tant que l'API ne confirme pas l'activation
 * (fail-closed, même sémantique que l'ancien interrupteur de build).
 * Réglage associé côté API : setting « analytics_enabled » ('1'/'0').
 */
export default function AnalyticsBeacon() {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    let cancelled = false;
    apiFetch<{ analytics_enabled?: boolean; show_fees_tables?: boolean }>(
      "/api/v1/settings"
    )
      .then((settings) => {
        if (!cancelled && settings?.analytics_enabled === true) {
          setEnabled(true);
        }
      })
      .catch(() => {
        // API injoignable : pas de mesure (fail-closed).
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!enabled) return null;
  return <Script src="/analytics-collect.js" strategy="afterInteractive" />;
}
