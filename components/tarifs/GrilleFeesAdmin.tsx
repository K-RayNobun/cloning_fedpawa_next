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
 */

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { GRILLE_OFFICIELLE } from "@/lib/grille-officielle";

export type GrilleService = keyof typeof GRILLE_OFFICIELLE;

interface PublicSettings {
  show_fees_tables?: boolean;
  bank_transfer_mode?: string;
}

export default function GrilleFeesAdmin({ service }: { service: GrilleService }) {
  // Défaut : AFFICHÉ (mandat client). On ne masque que sur un false
  // explicite renvoyé par l'API — jamais sur une absence de réponse.
  const [visible, setVisible] = useState(true);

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
      <p style={{ fontSize: "0.85rem", color: "var(--color-text-muted)", marginBottom: 16, lineHeight: 1.55 }}>
        {grille.intro}
      </p>
      {grille.tables.map((table) => (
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
                </tr>
              </thead>
              <tbody>
                {table.rows.map((row, i) => (
                  <tr key={i}>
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
                  </tr>
                ))}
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
