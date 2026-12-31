"use client";

// ============================================================
// FEDPAWA — Onglet Paramètres du site (mandat 2026-12, étendu 2026-12-24)
//
// Section « Paramètres » du dashboard admin : sélection d'éléments
// du site à paramétrer, persistés côté API (table settings clé/valeur).
//
// 1. VÉRIFICATION E-MAIL (tout le site)
//    - Activée : tout le processus de vérification s'applique
//      (e-mail à l'inscription, gate 403, bannière/modal côté client).
//    - Désactivée (DÉFAUT) : plus aucun gating sur tout le site, aucun
//      e-mail de vérification envoyé — pour les expériences rapides
//      avec des clients pressés.
//
// 2. LIEN DE PAIEMENT PAR E-MAIL (mandat 2026-12-24)
//    - Activé : après le formulaire, le client reçoit un lien de paiement
//      à usage unique par e-mail (page dynamique /paiement/[token]).
//    - Désactivé (DÉFAUT) : après le formulaire, le client accède
//      DIRECTEMENT à la facture et au formulaire de paiement (Mobile
//      Money / Virement) sur la page de la phase 2 — pas d'e-mail,
//      pas d'URL dynamique.
//
// Les DEUX réglages sont réversibles à tout moment : l'administrateur
// réactive les barrières de sécurité quand il le souhaite.
// ============================================================

import type React from "react";
import { useCallback, useEffect, useState } from "react";
import { apiAuthGet, apiAuthPost } from "@/lib/auth";
import { getFriendlyErrorMessage } from "@/lib/errors";
import { useToast } from "@/components/dashboard/UI";
import ButtonLoader from "@/components/ui/ButtonLoader";

interface ApiSettings {
  email_verification_enabled: boolean;
  payment_link_email_enabled: boolean;
  /** Afficher les tableaux des frais administratifs sur les pages services. */
  show_fees_tables: boolean;
  /** Mode de collecte du virement bancaire : API Tranzak ou virement manuel + preuve. */
  bank_transfer_mode: "manual" | "tranzak";
}

function SettingToggle({
  title,
  descriptionOn,
  descriptionOff,
  enabled,
  saving,
  onToggle,
}: {
  title: string;
  descriptionOn: string;
  descriptionOff: string;
  enabled: boolean;
  saving: boolean;
  onToggle: (next: boolean) => void;
}) {
  return (
    <div className="setting-item">
      <div className="setting-info">
        <h4>{title}</h4>
        <p>{enabled ? descriptionOn : descriptionOff}</p>
      </div>
      <div
        className={`status-toggle${enabled ? " active" : ""}`}
        role="button"
        tabIndex={0}
        aria-pressed={enabled}
        aria-disabled={saving}
        onClick={() => {
          if (saving) return;
          onToggle(!enabled);
        }}
        onKeyDown={(e) => {
          if ((e.key === "Enter" || e.key === " ") && !saving) onToggle(!enabled);
        }}
      />
    </div>
  );
}

export default function TabParametres() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [emailVerification, setEmailVerification] = useState(false);
  const [paymentLinkEmail, setPaymentLinkEmail] = useState(false);
  const [showFeesTables, setShowFeesTables] = useState(false);
  const [bankTransferMode, setBankTransferMode] = useState<"manual" | "tranzak">("manual");
  const [loaded, setLoaded] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiAuthGet<ApiSettings>("/api/v1/admin/settings");
      setEmailVerification(!!data.email_verification_enabled);
      setPaymentLinkEmail(!!data.payment_link_email_enabled);
      setShowFeesTables(!!data.show_fees_tables);
      setBankTransferMode(data.bank_transfer_mode === "tranzak" ? "tranzak" : "manual");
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
    async (patch: Partial<ApiSettings>) => {
      setSaving(true);
      try {
        await apiAuthPost("/api/v1/admin/settings", patch);
        if (typeof patch.email_verification_enabled === "boolean") {
          setEmailVerification(patch.email_verification_enabled);
        }
        if (typeof patch.payment_link_email_enabled === "boolean") {
          setPaymentLinkEmail(patch.payment_link_email_enabled);
        }
        if (typeof patch.show_fees_tables === "boolean") {
          setShowFeesTables(patch.show_fees_tables);
        }
        if (patch.bank_transfer_mode === "manual" || patch.bank_transfer_mode === "tranzak") {
          setBankTransferMode(patch.bank_transfer_mode);
        }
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
              <SettingToggle
                title="Vérification de l'e-mail (tout le site)"
                descriptionOn="Activée : à l'inscription, un e-mail de vérification est envoyé et certaines actions exigent une adresse vérifiée. Recommandé pour la sécurité des dossiers."
                descriptionOff="Désactivée : plus aucune vérification d'e-mail sur tout le site — aucune demande, aucun e-mail envoyé, aucun blocage. Idéal pour les expériences rapides avec des clients pressés."
                enabled={emailVerification}
                saving={saving}
                onToggle={(next) => save({ email_verification_enabled: next })}
              />
              <SettingToggle
                title="Lien de paiement par e-mail"
                descriptionOn="Activé : après le formulaire, le client reçoit un lien de paiement sécurisé à usage unique par e-mail et paie sur la page dédiée."
                descriptionOff="Désactivé : après le formulaire, le client voit directement la facture et le formulaire de paiement (Mobile Money ou virement) sur la page de souscription — aucun e-mail à ouvrir, aucune étape supplémentaire."
                enabled={paymentLinkEmail}
                saving={saving}
                onToggle={(next) => save({ payment_link_email_enabled: next })}
              />
              <SettingToggle
                title="Afficher les tableaux des frais administratifs"
                descriptionOn="Activé : la grille tarifaire officielle (frais administratifs, timbres, barème IGS, taxes OAPI, honoraires) est affichée sur les pages services — création d'entreprise, fiscalité, OAPI et rédaction de contrats."
                descriptionOff="Désactivé : les tableaux de frais administratifs sont masqués — le client découvre ces frais uniquement lors de la facturation. (Défaut : activé — les tableaux sont affichés tant que ce réglage n'a pas été désactivé.)"
                enabled={showFeesTables}
                saving={saving}
                onToggle={(next) => save({ show_fees_tables: next })}
              />
              <div className="setting-item">
                <div className="setting-info">
                  <h4>Paiement par virement bancaire</h4>
                  <p>
                    {bankTransferMode === "tranzak"
                      ? "API Tranzak : le client paie par virement ou carte bancaire sur la plateforme sécurisée Tranzak (redirection, confirmation automatique). Requiert les clés TRANZAK_* côté API."
                      : "Virement manuel + preuve (défaut) : le client vire vers le compte FEDPAWA et téléverse une preuve validée par l'équipe."}
                  </p>
                  <div style={{ display: "flex", gap: 8, marginTop: 10 }} role="group" aria-label="Mode de paiement par virement">
                    <button
                      type="button"
                      className={`btn btn-sm ${bankTransferMode === "tranzak" ? "btn-primary" : "btn-outline"}`}
                      onClick={() => save({ bank_transfer_mode: "tranzak" })}
                      disabled={saving}
                    >
                      API Tranzak
                    </button>
                    <button
                      type="button"
                      className={`btn btn-sm ${bankTransferMode === "manual" ? "btn-primary" : "btn-outline"}`}
                      onClick={() => save({ bank_transfer_mode: "manual" })}
                      disabled={saving}
                    >
                      Virement manuel + preuve
                    </button>
                  </div>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 8 }}>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  disabled={saving}
                  onClick={() =>
                    save({
                      email_verification_enabled: emailVerification,
                      payment_link_email_enabled: paymentLinkEmail,
                      show_fees_tables: showFeesTables,
                      bank_transfer_mode: bankTransferMode,
                    })
                  }
                >
                  <ButtonLoader isLoading={saving}>{saving ? "Enregistrement…" : "Enregistrer"}</ButtonLoader>
                </button>
                {loaded && !saving && (
                  <span style={{ fontSize: "0.8rem", color: "var(--color-text-muted)" }}>
                    État actuel : vérification e-mail {emailVerification ? "activée" : "désactivée"} · lien de paiement par e-mail {paymentLinkEmail ? "activé" : "désactivé"} · tableaux de frais {showFeesTables ? "affichés" : "masqués"} · virement {bankTransferMode === "tranzak" ? "API Tranzak" : "manuel"} — appliqué à tout le site.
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
