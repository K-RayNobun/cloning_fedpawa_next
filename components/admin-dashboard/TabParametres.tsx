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
import { fmtDate } from "@/lib/dashboard-format";

interface ApiSettings {
  email_verification_enabled: boolean;
  payment_link_email_enabled: boolean;
  /** Afficher les tableaux des frais administratifs sur les pages services. */
  show_fees_tables: boolean;
  /** Mode de collecte du virement bancaire : API Tranzak ou virement manuel + preuve. */
  bank_transfer_mode: "manual" | "tranzak";
  /** Permissions du compte partenaire (mandat 2027-01-01). */
  partenaire?: PartenairePermissionItem[];
}

/** Permission partenaire telle que servie par /admin/settings. */
interface PartenairePermissionItem {
  cle: string;
  label: string;
  description: string;
  groupe: string;
  defaut: boolean;
  actif: boolean;
}

/** Compte partenaire (GET /admin/partenaires). */
interface PartenaireCompte {
  id: number;
  nom: string;
  email: string;
  statut?: string | null;
  date_inscription?: string | null;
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

  // ---- Mandat partenaire 2027-01-01 : permissions + comptes ----
  const [permissions, setPermissions] = useState<PartenairePermissionItem[]>([]);
  const [savingPermission, setSavingPermission] = useState<string | null>(null);
  const [partenaires, setPartenaires] = useState<PartenaireCompte[]>([]);
  const [partenairesLoading, setPartenairesLoading] = useState(true);
  const [nouveauNom, setNouveauNom] = useState("");
  const [nouveauEmail, setNouveauEmail] = useState("");
  const [nouveauMdp, setNouveauMdp] = useState("");
  const [creationEnCours, setCreationEnCours] = useState(false);

  const loadPartenaires = useCallback(async () => {
    setPartenairesLoading(true);
    try {
      const data = await apiAuthGet<{ partenaires: PartenaireCompte[] }>("/api/v1/admin/partenaires");
      setPartenaires(data.partenaires ?? []);
    } catch {
      setPartenaires([]);
    } finally {
      setPartenairesLoading(false);
    }
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiAuthGet<ApiSettings>("/api/v1/admin/settings");
      setEmailVerification(!!data.email_verification_enabled);
      setPaymentLinkEmail(!!data.payment_link_email_enabled);
      setShowFeesTables(!!data.show_fees_tables);
      setBankTransferMode(data.bank_transfer_mode === "tranzak" ? "tranzak" : "manual");
      setPermissions(data.partenaire ?? []);
      setLoaded(true);
    } catch (e) {
      toast(getFriendlyErrorMessage(e), "error");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    load();
    loadPartenaires();
  }, [load, loadPartenaires]);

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

  // Enregistre UNE permission partenaire (POST /admin/settings {partenaire:{cle}}).
  const savePermission = useCallback(
    async (cle: string, actif: boolean) => {
      setSavingPermission(cle);
      try {
        await apiAuthPost("/api/v1/admin/settings", { partenaire: { [cle]: actif } });
        setPermissions((prev) => prev.map((p) => (p.cle === cle ? { ...p, actif } : p)));
        toast("Accès partenaire mis à jour.", "success");
      } catch (e) {
        toast(getFriendlyErrorMessage(e), "error");
      } finally {
        setSavingPermission(null);
      }
    },
    [toast],
  );

  // Crée un compte partenaire (SPEC §2 : l'admin définit e-mail + mot de
  // passe, puis transmet les identifiants de façon externe au site).
  const creerPartenaire = useCallback(async () => {
    if (!nouveauNom.trim() || !nouveauEmail.trim() || nouveauMdp.length < 8) {
      toast("Nom, e-mail et mot de passe (8 caractères min.) sont requis.", "error");
      return;
    }
    setCreationEnCours(true);
    try {
      await apiAuthPost("/api/v1/admin/partenaires", {
        nom: nouveauNom.trim(),
        email: nouveauEmail.trim(),
        mot_de_passe: nouveauMdp,
      });
      toast("Compte partenaire créé. Transmettez les identifiants au partenaire de façon externe (hors site).", "success");
      setNouveauNom("");
      setNouveauEmail("");
      setNouveauMdp("");
      loadPartenaires();
    } catch (e) {
      toast(getFriendlyErrorMessage(e), "error");
    } finally {
      setCreationEnCours(false);
    }
  }, [nouveauNom, nouveauEmail, nouveauMdp, toast, loadPartenaires]);

  const togglePartenaire = useCallback(
    async (p: PartenaireCompte) => {
      try {
        await apiAuthPost(`/api/v1/admin/partenaires/${p.id}/toggle`);
        loadPartenaires();
      } catch (e) {
        toast(getFriendlyErrorMessage(e), "error");
      }
    },
    [toast, loadPartenaires],
  );

  const resetMdpPartenaire = useCallback(
    async (p: PartenaireCompte) => {
      const mdp = window.prompt(`Nouveau mot de passe pour ${p.email} (8 caractères min.) :`);
      if (!mdp) return;
      if (mdp.length < 8) {
        toast("Mot de passe trop court (8 caractères min.).", "error");
        return;
      }
      try {
        await apiAuthPost(`/api/v1/admin/partenaires/${p.id}/password`, { mot_de_passe: mdp });
        toast("Mot de passe réinitialisé. Transmettez-le de façon externe au site.", "success");
      } catch (e) {
        toast(getFriendlyErrorMessage(e), "error");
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

      {/* =====================================================
        Mandat partenaire 2027-01-01 (SPEC §4.2 + demande client) :
        l'admin active/désactive individuellement chaque capacité du
        compte partenaire — chaque toggle masque l'onglet ET verrouille
        la route API correspondante (403 côté serveur).
        ===================================================== */}
      <div className="db-section">
        <div className="db-section-header">
          <h2>Accès des partenaires</h2>
          <p className="db-hint">
            Définissez ce que le compte partenaire peut voir et faire. Les changements s&apos;appliquent immédiatement (connexion suivante du partenaire).
          </p>
        </div>
        <div className="settings-list">
          {loading ? (
            <div className="text-center py-20 text-gray-600">Chargement des accès partenaire…</div>
          ) : permissions.length === 0 ? (
            <div className="text-center py-12 text-gray-600">
              Aucune permission partenaire disponible (API non déployée).
            </div>
          ) : (
            ["Onglets", "Boîte Mail", "Publications"].map((groupe) => {
              const items = permissions.filter((p) => p.groupe === groupe);
              if (items.length === 0) return null;
              return (
                <div key={groupe} style={{ marginBottom: 8 }}>
                  <h3 style={{ fontSize: "0.95rem", margin: "14px 0 4px", color: "var(--color-heading)" }}>
                    {groupe}
                  </h3>
                  {items.map((p) => (
                    <SettingToggle
                      key={p.cle}
                      title={p.label}
                      descriptionOn={`${p.description} (Actif)`}
                      descriptionOff={`${p.description} (Désactivé)`}
                      enabled={p.actif}
                      saving={savingPermission === p.cle}
                      onToggle={(next) => savePermission(p.cle, next)}
                    />
                  ))}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* =====================================================
        Comptes partenaires (SPEC §2) : création par l'admin
        (e-mail + mot de passe), activation/désactivation,
        réinitialisation du mot de passe.
        ===================================================== */}
      <div className="db-section">
        <div className="db-section-header">
          <h2>Comptes partenaires</h2>
          <p className="db-hint">
            Créez les comptes et transmettez les identifiants de façon externe au site. Un compte désactivé ne peut plus se connecter.
          </p>
        </div>
        <div className="setting-item" style={{ display: "block" }}>
          <div className="setting-info" style={{ marginBottom: 10 }}>
            <h4>Créer un compte partenaire</h4>
            <p>L&apos;adresse e-mail ne doit pas déjà être utilisée (client, admin ou partenaire).</p>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
            <input
              type="text"
              className="input"
              placeholder="Nom du partenaire"
              value={nouveauNom}
              onChange={(e) => setNouveauNom(e.target.value)}
              style={{ minWidth: 180 }}
            />
            <input
              type="email"
              className="input"
              placeholder="Adresse e-mail"
              value={nouveauEmail}
              onChange={(e) => setNouveauEmail(e.target.value)}
              style={{ minWidth: 200 }}
            />
            <input
              type="text"
              className="input"
              placeholder="Mot de passe (8 car. min.)"
              value={nouveauMdp}
              onChange={(e) => setNouveauMdp(e.target.value)}
              style={{ minWidth: 180 }}
            />
            <button
              type="button"
              className="btn btn-gold btn-sm"
              disabled={creationEnCours}
              onClick={creerPartenaire}
            >
              <ButtonLoader isLoading={creationEnCours}>
                {creationEnCours ? "Création…" : "Créer le partenaire"}
              </ButtonLoader>
            </button>
          </div>
        </div>
        <div className="table-wrap" style={{ marginTop: 14 }}>
          <table className="db-table">
            <thead>
              <tr>
                <th>Nom</th>
                <th>E-mail</th>
                <th>Créé le</th>
                <th>Statut</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {partenairesLoading ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: "center", padding: 24, color: "var(--color-text-muted)" }}>
                    Chargement…
                  </td>
                </tr>
              ) : partenaires.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: "center", padding: 24, color: "var(--color-text-muted)" }}>
                    Aucun compte partenaire. Créez-en un ci-dessus.
                  </td>
                </tr>
              ) : (
                partenaires.map((p) => (
                  <tr key={p.id}>
                    <td>{p.nom}</td>
                    <td>{p.email}</td>
                    <td>{p.date_inscription ? fmtDate(p.date_inscription) : "—"}</td>
                    <td>
                      <span className={`badge badge-${p.statut === "inactif" ? "danger" : "success"}`}>
                        {p.statut === "inactif" ? "désactivé" : "actif"}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: 8 }}>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          disabled={savingPermission !== null}
                          onClick={() => togglePartenaire(p)}
                        >
                          {p.statut === "inactif" ? "Activer" : "Désactiver"}
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => resetMdpPartenaire(p)}
                        >
                          Mot de passe
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
