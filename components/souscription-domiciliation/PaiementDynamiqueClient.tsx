"use client";

// ============================================================================
// FEDPAWA — Page de paiement dynamique (sous-étape 2.b du flux nominal)
// Route : /souscription-nouveau-flux/paiement/[token]
//
// Le client arrive ici via le lien reçu par e-mail (jeton à usage unique,
// 24 heures). Parcours de la page :
//
//   Étape 0 — GATE D'AUTHENTIFICATION (mandat 2026-12-21, sécurité)
//   Le lien peut être ouvert sur un AUTRE appareil que celui d'où la
//   souscription a démarrée. Avant toute chose :
//     1. on détecte si le visiteur est authentifié (GET /auth/me) ;
//     2. s'il ne l'est pas -> écran « Connexion requise » avec retour
//        automatique ici après login (?next=) — le jeton du lien est
//        conservé, la reprise est AUTOMATIQUE vers la facture ;
//     3. s'il l'est, on consomme le lien puis on vérifie que le COMPTE
//        connecté est bien le compte attendu du dossier (client_email) ;
//        un autre compte -> écran explicite (mesure anti-tiers).
//
//   Étape 1+2 — DÉLÉGUÉES à PaiementEcran (mandat 2026-12-24) :
//   facture + formulaire de paiement (Mobile Money / Virement) + succès,
//   partagés avec le mode direct de la phase 2 (SouscriptionNouveauFlux)
//   quand l'administrateur désactive l'envoi du lien par e-mail.
//   Après paiement : les services SANS contrat (création, fiscalité, OAPI,
//   contrats) sont redirigés DIRECTEMENT vers l'espace client ; la
//   domiciliation revient à l'étape signature de son tunnel.
// ============================================================================

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import PaiementEcran, { serviceSansContrat } from "@/components/souscription-domiciliation/PaiementEcran";
import { fetchMe } from "@/lib/auth";

interface ConsumeResponse {
  status: string;
  draft_id: number;
  flow_token: string;
  montant: number;
  pack?: string;
  client_nom?: string;
  entreprise?: string;
  client_id?: number;
  client_email?: string;
  deja_paye?: boolean;
  message: string;
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
const REDIRECT_SIGNATURE = "/souscription/signature-paiement";

export default function PaiementDynamiqueClient({ token }: { token: string }) {
  // ---- Machine à états de la page (TRACE du parcours) ----------------------
  // auth          → vérification de la session (gate d'authentification)
  // auth_required → visiteur non connecté : connexion demandée, reprise auto
  // wrong_account → connecté mais sur un AUTRE compte que le dossier
  // loading       → session OK, consommation du lien en cours
  // invalid       → lien invalide/expiré
  // facture       → PaiementEcran (facture + paiement + succès)
  // paid          → dossier déjà réglé (intégrité protégée)
  const [state, setState] = useState<
    "auth" | "auth_required" | "wrong_account" | "loading" | "invalid" | "facture" | "paid"
  >("auth");
  const [montant, setMontant] = useState<number | null>(null);
  const [pack, setPack] = useState<string>("");
  const [clientNom, setClientNom] = useState<string>("");
  const [entreprise, setEntreprise] = useState<string>("");
  const [draftId, setDraftId] = useState<number | null>(null);
  const [compteAttendu, setCompteAttendu] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const packLabel = pack
    ? pack.replace("national-", "Nationale — ").replace("international-", "Internationale — ").replace("-", " ")
    : "Domiciliation d'entreprise";

  // ==========================================================================
  // ÉTAPE 0 — GATE D'AUTHENTIFICATION
  // Détecte la session AVANT de consommer le lien : le lien peut avoir été
  // ouvert depuis un autre appareil (téléphone) que celui de la souscription.
  // ==========================================================================
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const me = await fetchMe();
        if (cancelled) return;
        if (!me?.authenticated) {
          // Non authentifié → écran « Connexion requise ». Le login revient
          // ici via ?next= et la reprise vers la facture est AUTOMATIQUE.
          setState("auth_required");
          return;
        }
        // Session OK → consommation du lien (puis confrontation des comptes).
        setState("loading");
      } catch {
        if (!cancelled) setState("loading");
      }
    })();
    return () => { cancelled = true; };
  }, []);

  // ==========================================================================
  // Consommation du lien + vérification du COMPTE attendu (sécurité).
  // ==========================================================================
  const consommer = useCallback(async () => {
    setErrorMsg(null);
    try {
      const res = await fetch(`${API_BASE}/api/v1/souscription/payment-link/consume`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ token }),
      });
      const body = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(
          (body && (body.error || body.message)) ||
            `Erreur ${res.status} : lien invalide ou expiré.`,
        );
      }
      const data = body as ConsumeResponse;
      // Confrontation compte session vs compte du dossier : mesure anti-tiers.
      let sessionEmail = "";
      try {
        const me = await fetchMe();
        sessionEmail = (me?.email ?? "").toLowerCase();
      } catch { /* la session a été validée juste avant : non bloquant */ }
      const attendu = (data.client_email ?? "").toLowerCase();
      if (sessionEmail && attendu && sessionEmail !== attendu) {
        setCompteAttendu(attendu);
        setState("wrong_account");
        return;
      }
      setMontant(Number(data.montant) || 0);
      setPack(String(data.pack || ""));
      setClientNom(String(data.client_nom || ""));
      setEntreprise(String(data.entreprise || ""));
      setDraftId(Number(data.draft_id));
      try {
        if (data.draft_id) {
          localStorage.setItem("fedpawa_redirect_draft_id", String(data.draft_id));
        }
      } catch { /* localStorage indisponible */ }
      // Dossier déjà payé : message final SEUL (intégrité protégée).
      if (data.deja_paye) {
        setState("paid");
      } else {
        setState("facture");
      }
    } catch (e: unknown) {
      setErrorMsg(e instanceof Error ? e.message : "Lien de paiement invalide.");
      setState("invalid");
    }
  }, [token]);

  useEffect(() => {
    if (state === "loading") consommer();
  }, [state, consommer]);

  const loginHref = typeof window !== "undefined"
    ? `/authentification?next=${encodeURIComponent(window.location.pathname + window.location.search)}`
    : "/authentification";

  // ==========================================================================
  // RENDU
  // ==========================================================================
  return (
    <div className="paiement-page" data-page-state={state}>
      <div className="paiement-container" style={{ maxWidth: 760 }}>

        <div className="paiement-section-header">
          <div className="paiement-section-eyebrow">Souscription · Paiement</div>
          <h1 className="paiement-section-title">Paiement — <em>{packLabel}</em></h1>
          <p className="paiement-section-sub">
            {entreprise || clientNom || "Votre dossier"} — lien de paiement sécurisé valable 24 heures.
          </p>
        </div>

        {/* ---- Étape 0a : session en cours de vérification ------------------ */}
        {state === "auth" && (
          <div className="paiement-invoice-card" style={{ textAlign: "center", padding: 40 }}>
            <span className="btn-spinner" style={{ marginRight: 10 }} />
            Vérification de votre session…
          </div>
        )}

        {/* ---- Étape 0b : connexion requise (reprise automatique) ---------- */}
        {state === "auth_required" && (
          <div className="paiement-invoice-card paiement-gate-card">
            <div className="paiement-gate-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <rect x="5" y="10" width="14" height="10" rx="2" />
                <path d="M8 10V7a4 4 0 0 1 8 0v3" />
              </svg>
            </div>
            <h2 className="paiement-gate-title">Connexion requise</h2>
            <p className="paiement-gate-text">
              Pour des raisons de sécurité, ce lien de paiement doit être ouvert
              avec le compte qui a initié la souscription. Connectez-vous :
              vous serez <strong>ramené automatiquement à cette facture</strong>,
              sans avoir à reprendre la procédure depuis le début.
            </p>
            <Link href={loginHref} className="paiement-btn-pay" style={{ maxWidth: 340, margin: "18px auto 0" }}>
              Se connecter et continuer
            </Link>
          </div>
        )}

        {/* ---- Étape 0c : mauvais compte connecté (mesure anti-tiers) ------- */}
        {state === "wrong_account" && (
          <div className="paiement-invoice-card paiement-gate-card">
            <div className="st-banner st-error" role="alert">
              <svg className="st-icon" viewBox="0 0 24 24" width={18} height={18} fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <path d="M15 9l-6 6M9 9l6 6" />
              </svg>
              <div>
                <strong>Ce lien appartient à un autre compte.</strong>
                Le dossier de paiement est rattaché à l&apos;adresse{' '}
                <strong>{compteAttendu}</strong> alors que la session active
                utilise un compte différent.
              </div>
            </div>
            <p className="paiement-gate-text">
              Déconnectez-vous puis reconnectez-vous avec le bon compte pour
              poursuivre le paiement de votre dossier en toute sécurité.
            </p>
            <Link href="/authentification?logout=1" className="paiement-btn-back" style={{ maxWidth: 340, margin: "18px auto 0" }}>
              Changer de compte
            </Link>
          </div>
        )}

        {state === "loading" && (
          <div className="paiement-invoice-card" style={{ textAlign: "center", padding: 40 }}>
            <span className="btn-spinner" style={{ marginRight: 10 }} />
            Chargement de votre facture…
          </div>
        )}

        {/* ---- Lien invalide ou expiré -------------------------------------- */}
        {state === "invalid" && (
          <div className="paiement-invoice-card">
            <div className="st-banner st-error" role="alert">
              <svg className="st-icon" viewBox="0 0 24 24" width={18} height={18} fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <path d="M15 9l-6 6M9 9l6 6" />
              </svg>
              <div>
                <strong>Lien de paiement invalide ou expiré.</strong>
                {errorMsg && !/fetch|network|connexion/i.test(errorMsg) ? ` ${errorMsg}` : null}
              </div>
            </div>
            <p style={{ color: "var(--color-text-muted)", fontSize: "0.92rem", lineHeight: 1.6 }}>
              Ce lien est valable 24 heures. Pour continuer :
              revenez sur votre page de souscription à l&apos;étape « Paiement »,
              saisissez à nouveau votre e-mail privé, puis ouvrez le nouveau lien
              reçu. Si le problème persiste, contactez notre support.
            </p>
          </div>
        )}

        {/* ---- Dossier DÉJÀ payé -------------------------------------------- */}
        {state === "paid" && (
          <div className="paiement-success-card" id="succes-container">
            <div className="paiement-success-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <h2 className="paiement-success-title">Paiement effectué et vérifié</h2>
            <p className="paiement-success-text">
              Ce dossier a déjà été réglé. Aucun nouveau paiement n&apos;est
              nécessaire ni possible sur ce lien : l&apos;intégrité de votre
              dossier est garantie.
            </p>
            <p className="paiement-success-text" style={{ marginTop: 8 }}>
              {serviceSansContrat(pack)
                ? "Revenez à votre espace client : votre service y est déjà actif."
                : "Revenez à votre page de souscription : l'étape de signature électronique est prête."}
            </p>
            <Link
              href={serviceSansContrat(pack) ? "/espace-client" : REDIRECT_SIGNATURE}
              className="paiement-btn-reset"
              style={{ marginTop: 16, display: "inline-block", textDecoration: "none" }}
            >
              {serviceSansContrat(pack) ? "Ouvrir mon espace client" : "Poursuivre vers la signature"}
            </Link>
          </div>
        )}

        {/* ---- Étapes 1+2 : facture puis paiement (écran partagé) ----------- */}
        {state === "facture" && draftId !== null && (
          <PaiementEcran
            draftId={draftId}
            montant={montant}
            pack={pack}
            packLabel={packLabel}
            clientNom={clientNom || undefined}
            contexte="Lien sécurisé valable 24 heures."
          />
        )}
      </div>
    </div>
  );
}
