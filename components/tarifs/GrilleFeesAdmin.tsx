"use client";

/**
 * FEDPAWA — Tableaux des frais administratifs (affichage piloté par l'admin).
 *
 * Ces tableaux reprennent la grille tarifaire officielle. Ils sont AFFICHÉS
 * PAR DÉFAUT (mandat client) : l'administrateur peut les masquer à tout
 * moment depuis le dashboard admin → Statistiques & Paramètres (toggle
 * « Afficher les tableaux des frais administratifs »), persisté côté API
 * (GET /api/v1/settings → show_fees_tables). Le réglage n'est suivi que
 * s'il est explicitement à false (ou si l'API répond false) ; API
 * indisponible / réglage absent → tableaux affichés.
 *
 * MANDAT 2027-01 : chaque LIGNE est cliquable — le clic ouvre directement
 * le formulaire de souscription du service correspondant avec les valeurs
 * pré-remplies de la ligne (pack / régime / forfait), pour entamer la
 * souscription sans avoir à ressaisir la configuration.
 */

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { GRILLE_DATE_MISE_A_JOUR, GRILLE_LIENS, GRILLE_OFFICIELLE } from "@/lib/grille-officielle";

export type GrilleService = keyof typeof GRILLE_OFFICIELLE;

interface PublicSettings {
  show_fees_tables?: boolean;
  bank_transfer_mode?: string;
}

export default function GrilleFeesAdmin({
  service,
  locale = "fr",
}: {
  service: GrilleService;
  locale?: "fr" | "en";
}) {
  // Défaut : AFFICHÉ (mandat client). On ne masque que sur un false
  // explicite renvoyé par l'API — jamais sur une absence de réponse.
  const [visible, setVisible] = useState(true);
  const [hover, setHover] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    let cancelled = false;
    apiFetch<PublicSettings>("/api/v1/settings")
      .then((s) => {
        if (cancelled) return;
        setVisible(s?.show_fees_tables !== false);
      })
      .catch(() => {
        /* API indisponible : tableaux maintenus (défaut = affichés) */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!visible) return null;

  const grille = GRILLE_OFFICIELLE[service];
  const liens = GRILLE_LIENS[service];

  /** Lien de souscription d'une ligne (préfixe /en sur les pages miroir). */
  const hrefDe = (ti: number, ri: number): string | null => {
    const href = liens?.[ti]?.[ri] ?? null;
    if (!href) return null;
    return locale === "en" ? "/en" + href : href;
  };

  const hint = locale === "en"
    ? "Click any row to open the matching subscription form, pre-filled with that plan / regime / quote."
    : "Cliquez sur une ligne pour entamer directement la souscription du service correspondant, pré-remplie selon ce pack / régime / forfait.";

  return (
    <div
      className="grille-officielle"
      id={"grille-officielle-" + service}
      style={{
        marginTop: 24,
        padding: 20,
        background: "var(--color-bg-alt, #f8fafc)",
        border: "1px solid var(--color-border, #e2e8f0)",
        borderRadius: 12,
      }}
    >
      <h3
        style={{
          fontSize: "1rem",
          color: "var(--color-heading, #15294D)",
          marginBottom: 6,
        }}
      >
        Grille tarifaire officielle — frais administratifs
      </h3>
      <p style={{ fontSize: "0.85rem", color: "var(--color-text-muted)", marginBottom: 8, lineHeight: 1.55 }}>
        {grille.intro}
      </p>
      <p style={{ fontSize: "0.78rem", color: "var(--color-text-muted)", marginBottom: 10 }}>
        {locale === "en"
          ? `Updated ${GRILLE_DATE_MISE_A_JOUR} — official fee schedule (source: cabinet's official grid).`
          : `Mis à jour le ${GRILLE_DATE_MISE_A_JOUR} — barème officiel (source : grille officielle du cabinet).`}
      </p>
      <p
        style={{
          fontSize: "0.8rem",
          color: "var(--color-primary, #15294D)",
          marginBottom: 16,
          lineHeight: 1.5,
          fontWeight: 600,
          display: "flex",
          gap: 6,
          alignItems: "center",
        }}
      >
        <svg viewBox="0 0 24 24" width={14} height={14} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <path d="M5 12h14M12 5l7 7-7 7" />
        </svg>
        {hint}
      </p>
      {grille.tables.map((table, ti) => (
        <div key={table.title} style={{ marginBottom: 20 }}>
          <h4 style={{ fontSize: "0.9rem", color: "var(--color-heading, #15294D)", margin: "0 0 8px" }}>
            {table.title}
          </h4>
          <div style={{ overflowX: "auto" }}>
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                fontSize: "0.82rem",
                background: "var(--color-bg-main, #fff)",
              }}
            >
              <thead>
                <tr>
                  {table.columns.map((c) => (
                    <th
                      key={c}
                      style={{
                        textAlign: "left",
                        padding: "10px 10px",
                        borderBottom: "2px solid var(--color-border, #e2e8f0)",
                        whiteSpace: "nowrap",
                        color: "var(--color-heading, #15294D)",
                      }}
                    >
                      {c}
                    </th>
                  ))}
                  <th
                    aria-label={locale === "en" ? "Subscription" : "Souscription"}
                    style={{
                      width: 34,
                      borderBottom: "2px solid var(--color-border, #e2e8f0)",
                    }}
                  />
                </tr>
              </thead>
              <tbody>
                {table.rows.map((row, ri) => {
                  const href = hrefDe(ti, ri);
                  const key = `${ti}-${ri}`;
                  const clickable = Boolean(href);
                  return (
                    <tr
                      key={ri}
                      onClick={clickable ? () => router.push(href as string) : undefined}
                      onMouseEnter={clickable ? () => setHover(key) : undefined}
                      onMouseLeave={clickable ? () => setHover(null) : undefined}
                      style={{
                        cursor: clickable ? "pointer" : "default",
                        background: hover === key ? "rgba(21,41,77,0.06)" : "transparent",
                        transition: "background 120ms ease",
                      }}
                      title={clickable ? (locale === "en" ? "Open the pre-filled subscription form" : "Ouvrir la souscription pré-remplie") : undefined}
                    >
                      {row.map((cell, j) => (
                        <td
                          key={j}
                          style={{
                            padding: "9px 10px",
                            borderBottom: "1px solid var(--color-border, #e2e8f0)",
                            verticalAlign: "top",
                            whiteSpace: j === 0 ? "normal" : "nowrap",
                            fontWeight: String(cell).startsWith("SUR DEVIS") ? 700 : 400,
                            color: String(cell).startsWith("SUR DEVIS") ? "#8a6d1a" : undefined,
                          }}
                        >
                          {cell}
                        </td>
                      ))}
                      <td
                        style={{
                          padding: "9px 6px",
                          borderBottom: "1px solid var(--color-border, #e2e8f0)",
                          verticalAlign: "middle",
                          textAlign: "center",
                        }}
                      >
                        {clickable && (
                          <span
                            aria-hidden
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              justifyContent: "center",
                              width: 26,
                              height: 26,
                              borderRadius: 999,
                              background: "var(--color-primary, #15294D)",
                              color: "#fff",
                            }}
                          >
                            <svg viewBox="0 0 24 24" width={13} height={13} fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M5 12h14M12 5l7 7-7 7" />
                            </svg>
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ))}
      <p style={{ fontSize: "0.75rem", color: "var(--color-text-muted)", margin: 0 }}>
        Références : Loi n° 2016/014 du 14 décembre 2016 (capital social minimum et recours au notaire pour la SARL) ;
        DGI Cameroun, Livre des Procédures Fiscales — art. C40 (barème IGS en 10 classes) et Code Général des Impôts (Régime du Réel).
      </p>
    </div>
  );
}
