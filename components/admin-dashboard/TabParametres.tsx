"use client";

// ============================================================
// FEDPAWA — Onglet Paramètres du site (mandat 2026-12)
//
// Section « Paramètres » du dashboard admin : sélection d'éléments
// du site à paramétrer, persistés côté API (table settings clé/valeur).
//
// Paramètre principal : le toggle global de la VÉRIFICATION E-MAIL.
//   - Activé (défaut) : tout le processus de vérification s'applique
//     (e-mail à l'inscription, gate 403, bannière/modal côté client).
//   - Désactivé : plus aucun gating sur tout le site, aucun e-mail de
//     vérification envoyé — pour les expériences rapides des clients
//     pressés. Le réglage est global (tout le site).
// ============================================================

import type React from "react";
import { useCallback, useEffect, useState } from "react";
import { apiAuthGet, apiAuthPost } from "@/lib/auth";
import { getFriendlyErrorMessage } from "@/lib/errors";
import { useToast } from "@/components/dashboard/UI";
import ButtonLoader from "@/components/ui/ButtonLoader";

interface ApiSettings {
  email_verification_enabled: boolean;
}

export default function TabParametres() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [emailVerification, setEmailVerification] = useState(true);
  const [loaded, setLoaded] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiAuthGet<ApiSettings>("/api/v1/admin/settings");
      setEmailVerification(!!data.email_verification_enabled);
      setLoaded(true);
    } catch (e) {
      toast(getFriendlyErrorMessage(e), "error");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  const save = useCallback(
    async (enabled: boolean) => {
      setSaving(true);
      try {
        await apiAuthPost("/api/v1/admin/settings", {
          email_verification_enabled: enabled,
        });
        setEmailVerification(enabled);
        toast("Paramètres enregistrés.", "success");
      } catch (e) {
        toast(getFriendlyErrorMessage(e), "error");
      } finally {
        setSaving(false);
      }
    },
    [toast],
  );

  return (
    <div className="db-tab-content active" id="tab-parametres">
      <div className="db-welcome">
        <div>
          <h1>Paramètres du site</h1>
          <p>Sélectionnez les éléments du site à paramétrer. Les réglages s&apos;appliquent à tout le site, immédiatement.</p>
        </div>
      </div>

      <div className="db-section">
        <div className="db-section-header"><h2>Vérification de l&apos;e-mail</h2></div>
        <div className="settings-list">
          {loading ? (
            <div className="text-center py-20 text-gray-600">Chargement des paramètres…</div>
          ) : (
            <>
              <div className="setting-item">
                <div className="setting-info">
                  <h4>Vérification de l&apos;e-mail (tout le site)</h4>
                  <p>
                    {emailVerification
                      ? "Activée : à l'inscription, un e-mail de vérification est envoyé et certaines actions exigent une adresse vérifiée. Recommandé pour la sécurité des dossiers."
                      : "Désactivée : plus aucune vérification d'e-mail sur tout le site — aucune demande, aucun e-mail envoyé, aucun blocage. Idéal pour les expériences rapides avec des clients pressés."}
                  </p>
                </div>
                <div
                  className={`status-toggle${emailVerification ? " active" : ""}`}
                  role="button"
                  tabIndex={0}
                  aria-pressed={emailVerification}
                  aria-disabled={saving}
                  onClick={() => {
                    if (saving) return;
                    save(!emailVerification);
                  }}
                  onKeyDown={(e) => {
                    if ((e.key === "Enter" || e.key === " ") && !saving) save(!emailVerification);
                  }}
                />
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 8 }}>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  disabled={saving}
                  onClick={() => save(emailVerification)}
                >
                  {saving && <ButtonLoader />}
                  {saving ? "Enregistrement…" : "Enregistrer"}
                </button>
                {loaded && !saving && (
                  <span style={{ fontSize: "0.8rem", color: "var(--color-text-muted)" }}>
                    État actuel : {emailVerification ? "activée" : "désactivée"} — appliqué à tout le site.
                  </span>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
