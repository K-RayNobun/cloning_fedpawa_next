"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "./icons";

// Composant 4 — Calculateur d'estimation : services cochés + profil,
// total FCFA et délai indicatif calculés en direct. Valeurs de test.
export default function QuoteCalculator({ services, locale = "fr" }) {
  const [profile, setProfile] = useState(services.profiles[0].slug);
  const [picked, setPicked] = useState(() => new Set([services.list[1].slug]));
  const totalRef = useRef(null);
  const [displayTotal, setDisplayTotal] = useState(0);

  const t = locale === "en" ? services.i18n.en : services.i18n.fr;

  const { total, delayDays } = useMemo(() => {
    let sum = 0;
    let maxDays = 0;
    services.list.forEach((s) => {
      if (picked.has(s.slug)) {
        sum += s.price;
        maxDays = Math.max(maxDays, s.days);
      }
    });
    return { total: sum, delayDays: maxDays };
  }, [picked, services.list]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDisplayTotal(total);
      return;
    }
    const start = displayTotal;
    const delta = total - start;
    if (delta === 0) return;
    const t0 = performance.now();
    const dur = 550;
    let raf;
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      setDisplayTotal(Math.round(start + delta * p));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [total]);

  const toggle = (slug) =>
    setPicked((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });

  const activeProfile = services.profiles.find((p) => p.slug === profile);

  return (
    <div className="calc">
      <div className="calc-grid">
        <div>
          <div className="calc-profiles" role="group" aria-label={t.profileLabel}>
            {services.profiles.map((p) => (
              <button
                key={p.slug}
                type="button"
                className={`calc-profile ${p.slug === profile ? "active" : ""}`}
                aria-pressed={p.slug === profile}
                onClick={() => setProfile(p.slug)}
              >
                <Icon name={p.icon} size={16} /> {p.label}
              </button>
            ))}
          </div>

          <div className="calc-services" role="group" aria-label={t.servicesLabel}>
            {services.list.map((s) => {
              const checked = picked.has(s.slug);
              return (
                <label key={s.slug} className="calc-service">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggle(s.slug)}
                    aria-label={s.name}
                  />
                  <span className="calc-service-body">
                    <span className="calc-service-name">{s.name}</span>
                    <span className="calc-service-meta">{s.meta}</span>
                  </span>
                  <span className="calc-service-price">
                    {s.price.toLocaleString("fr-FR")} F
                  </span>
                </label>
              );
            })}
          </div>
        </div>

        <div className="calc-summary">
          <span className="calc-total-label">{t.totalLabel}</span>
          <strong className="calc-total" ref={totalRef} aria-live="polite">
            {displayTotal.toLocaleString("fr-FR")} <small>FCFA</small>
          </strong>
          <p className="calc-delay">
            <Icon name="clock" size={16} />
            {delayDays > 0 ? t.delay.replace("{n}", delayDays) : t.noService}
          </p>
          <p className="calc-note">{t.note}</p>
          <button type="button" className="btn btn-primary calc-cta" data-open-contact>
            {t.cta}
          </button>
        </div>
      </div>
      <p className="calc-note" style={{ marginTop: 14 }}>
        {t.profilesHint.replace("{p}", activeProfile?.label || "")}
      </p>
    </div>
  );
}
