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
//   TRACE : chaque transition de la machine à états est nommée et
//   commentée ci-dessous (gate → auth_required / wrong_account →
//   facture → paying → success) pour garder l'expérience lisible.
//
//   Étape 1 — Facture (FactureDisplay) + « Procéder au paiement »
//   Étape 2 — Grand toggle de MODE de paiement (mandat) :
//     • Mobile Money (MODE PAR DÉFAUT) : saisie du numéro, l'opérateur
//       (MTN/Orange) est déduit du numéro — PAS de sous-toggle MTN/Orange ;
//     • Virement bancaire : coordonnées FEDPAWA + dépôt de preuve,
//       validation par un administrateur (statut rafraîchi toutes les 10 s).
//
// Après paiement : les services SANS contrat (création, fiscalité, OAPI,
// contrats) sont redirigés DIRECTEMENT vers l'espace client (félicitations) ;
// la domiciliation revient à l'étape signature de son tunnel.
// ============================================================================

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { FactureDisplay } from "@/components/souscription-domiciliation/FactureDisplay";
import { fetchMe, apiAuthPost, apiAuthPostForm, apiAuthGet } from "@/lib/auth";
import {
  isTestPaymentNumber,
  schedulePaymentDetectedEvent,
  PAYMENT_SIMULATION_DELAY_MS,
} from "@/lib/recette-simulation";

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

/** Services SANS contrat (règle métier phase 2) : paiement seul + félicitations. */
function serviceDepuisPack(pack?: string | null): string {
  if (!pack) return "domiciliation";
  if (pack.startsWith("fiscalite-")) return "conseil-fiscal";
  if (pack.startsWith("creation-")) return "creation-entreprise";
  if (pack.startsWith("oapi-")) return "oapi";
  if (pack.startsWith("contrats-")) return "contrats";
  return "domiciliation";
}

/** Libellé lisible du service depuis le pack (facture + redirections). */
function serviceSansContrat(pack?: string | null): boolean {
  const s = serviceDepuisPack(pack);
  return s !== "domiciliation";
}

/** Détecte l'opérateur camerounais depuis le préfixe (MTN 67x/68x/650-654,
 *  Orange 69x/655-659). Information déduite, jamais demandée : plus de
 *  sous-toggle MTN/Orange (mandat 2026-12-21). */
function operateurDepuisNumero(phone: string): "MTN" | "Orange" | null {
  const digits = phone.replace(/[^0-9]/g, "");
  const local = digits.startsWith("237")
    ? digits.slice(3)
    : digits.startsWith("0")
      ? digits.slice(1)
      : digits;
  if (local.length < 3 || !local.startsWith("6")) return null;
  const d1 = local[1];
  const d2 = local[2];
  if (d1 === "7" || d1 === "8") return "MTN";
  if (d1 === "9") return "Orange";
  if (d1 === "5") return d2 && Number(d2) >= 5 ? "Orange" : "MTN";
  return null;
}

interface InfosBancaires {
  nom_titulaire: string;
  numero_compte: string;
  iban: string | null;
  bic_swift: string | null;
  nom_banque: string;
  devise: string;
}

export default function PaiementDynamiqueClient({ token }: { token: string }) {
  // ---- Machine à états de la page (TRACE du parcours) ----------------------
  // auth          → vérification de la session (gate d'authentification)
  // auth_required → visiteur non connecté : connexion demandée, reprise auto
  // wrong_account → connecté mais sur un AUTRE compte que le dossier
  // loading       → session OK, consommation du lien en cours
  // invalid       → lien invalide/expiré
  // facture       → facture affichée (« Procéder au paiement »)
  // paying        → formulaire de paiement (toggle Mobile Money / Virement)
  // success       → paiement confirmé → redirection
  // paid          → dossier déjà réglé (intégrité protégée)
  const [state, setState] = useState<
    | "auth"
    | "auth_required"
    | "wrong_account"
    | "loading"
    | "invalid"
    | "facture"
    | "paying"
    | "success"
    | "paid"
  >("auth");
  const [montant, setMontant] = useState<number | null>(null);
  const [pack, setPack] = useState<string>("");
  const [clientNom, setClientNom] = useState<string>("");
  const [entreprise, setEntreprise] = useState<string>("");
  const [draftId, setDraftId] = useState<number | null>(null);
  const [compteAttendu, setCompteAttendu] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // ---- Mode de paiement : grand toggle (Mobile Money par défaut) -----------
  const [mode, setMode] = useState<"momo" | "virement">("momo");

  // ---- Mobile Money -------------------------------------------------------
  const [phone, setPhone] = useState("");
  const [paying, setPaying] = useState(false);
  const [testCountdown, setTestCountdown] = useState<number | null>(null);
  const startedAtRef = useRef<number | null>(null);
  const cancelTestEventRef = useRef<(() => void) | null>(null);
  const payFiredRef = useRef(false);

  // ---- Virement bancaire --------------------------------------------------
  const [virementStep, setVirementStep] = useState<"infos" | "preuve" | "confirmer">("infos");
  const [infosBancaires, setInfosBancaires] = useState<InfosBancaires | null>(null);
  const [virementForm, setVirementForm] = useState({
    titulaire_compte: "",
    banque_origine: "",
    derniers_chiffres_compte: "",
    reference_transaction: "",
    preuve_file: null as File | null,
  });
  const [virementLoading, setVirementLoading] = useState(false);
  const [virementError, setVirementError] = useState<string | null>(null);
  const [virementStatut, setVirementStatut] = useState<{ statut: string; motif_rejet?: string | null } | null>(null);

  const operateur = useMemo(() => operateurDepuisNumero(phone), [phone]);
  const fmt = (n: number) => n.toLocaleString("fr-FR") + " FCFA";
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

  // ==========================================================================
  // Paiement Mobile Money (mode par défaut).
  // ==========================================================================
  const payer = async () => {
    if (!draftId) return;
    setPaying(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`${API_BASE}/api/v1/souscription/${draftId}/pay`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          ...(localStorage.getItem("fedpawa_token")
            ? { Authorization: `Bearer ${localStorage.getItem("fedpawa_token")}` }
            : {}),
        },
        credentials: "include",
        body: JSON.stringify({
          telephone: phone,
          operateur: operateur ?? undefined,
        }),
      });
      const body = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(
          (body && (body.error || body.message)) ||
            `Erreur ${res.status} : paiement impossible.`,
        );
      }
      setSuccessMsg(
        (body && body.message) ||
          "Paiement confirmé. Votre dossier attend désormais votre signature.",
      );
      setState("success");
    } catch (e: unknown) {
      setErrorMsg(e instanceof Error ? e.message : "Le paiement a échoué.");
      setPaying(false);
    }
  };

  // Redirection après succès MoMo : domiciliation → tunnel (étape signature) ;
  // services sans contrat → DIRECTEMENT l'espace client + félicitations.
  const redirigerApresSucces = useCallback(() => {
    const service = serviceDepuisPack(pack);
    if (serviceSansContrat(pack)) {
      try {
        localStorage.setItem("fedpawa_celebration", "1");
        localStorage.setItem("fedpawa_celebration_service", service);
      } catch { /* localStorage indisponible */ }
      window.location.href = "/espace-client";
      return;
    }
    window.location.href = `${REDIRECT_SIGNATURE}?service=${service}`;
  }, [pack]);

  // Succès → redirection automatique après 4 s (le bouton « Continuer
  // maintenant » permet de ne pas attendre). TRACE : c'est la dernière
  // transition du parcours (paiement → signature OU espace client).
  useEffect(() => {
    if (state !== "success") return;
    const timer = setTimeout(redirigerApresSucces, 4000);
    return () => clearTimeout(timer);
  }, [state, redirigerApresSucces]);

  // Recette : numéro de test → paiement détecté automatiquement à +45 s.
  const detecterPaiement = useCallback(async () => {
    if (payFiredRef.current) return;
    payFiredRef.current = true;
    setTestCountdown(null);
    await payer();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draftId, phone, operateur]);

  useEffect(() => {
    cancelTestEventRef.current?.();
    cancelTestEventRef.current = null;
    if (!isTestPaymentNumber(phone) || state !== "paying" || mode !== "momo") {
      if (state === "success") startedAtRef.current = null;
      return;
    }
    startedAtRef.current = Date.now();
    payFiredRef.current = false;
    setTestCountdown(PAYMENT_SIMULATION_DELAY_MS);
    cancelTestEventRef.current = schedulePaymentDetectedEvent(() => {
      detecterPaiement();
    });
    const tick = setInterval(() => {
      if (startedAtRef.current === null) return;
      const elapsed = Date.now() - startedAtRef.current;
      setTestCountdown(Math.max(0, PAYMENT_SIMULATION_DELAY_MS - elapsed));
    }, 1000);
    return () => {
      clearInterval(tick);
      cancelTestEventRef.current?.();
    };
  }, [phone, state, mode, detecterPaiement]);

  // ==========================================================================
  // Paiement par virement bancaire (2e position du toggle).
  // ==========================================================================
  const initPaiementVirement = async () => {
    if (!draftId) return;
    setVirementLoading(true);
    setVirementError(null);
    try {
      const res = await apiAuthPost<{
        status: string;
        paiement_id: number;
        infos_bancaires: InfosBancaires;
        montant: number | null;
        message: string;
      }>(`/api/v1/souscription/${draftId}/paiement-virement/init`, {
        montant: montant ?? 0,
        devise: "XAF",
      });
      setInfosBancaires(res.infos_bancaires);
      setVirementStep("preuve");
    } catch (err) {
      setVirementError(
        err instanceof Error ? err.message : "Erreur lors de l'initialisation du virement bancaire.",
      );
    } finally {
      setVirementLoading(false);
    }
  };

  const uploadPreuveVirement = async () => {
    if (!draftId || !virementForm.preuve_file) return;
    setVirementLoading(true);
    setVirementError(null);
    try {
      const formData = new FormData();
      formData.append("preuve", virementForm.preuve_file);
      formData.append("titulaire_compte", virementForm.titulaire_compte);
      formData.append("banque_origine", virementForm.banque_origine);
      formData.append("derniers_chiffres_compte", virementForm.derniers_chiffres_compte);
      formData.append("reference_transaction", virementForm.reference_transaction);
      await apiAuthPostForm<{ status: string }>(
        `/api/v1/souscription/${draftId}/paiement-virement/preuve`,
        formData,
      );
      setVirementStep("confirmer");
    } catch (err) {
      setVirementError(
        err instanceof Error ? err.message : "Erreur lors de l'envoi de la preuve de virement.",
      );
    } finally {
      setVirementLoading(false);
    }
  };

  const fetchVirementStatut = useCallback(async () => {
    if (!draftId) return;
    try {
      const res = await apiAuthGet<{ statut: string; motif_rejet?: string | null }>(
        `/api/v1/souscription/${draftId}/paiement-virement/status`,
      );
      setVirementStatut(res);
    } catch {
      // statut 'aucun' ou erreur réseau : la preuve reste « en attente » à l'écran
    }
  }, [draftId]);

  useEffect(() => {
    if (virementStep !== "confirmer") return;
    fetchVirementStatut();
    const interval = setInterval(fetchVirementStatut, 10_000);
    return () => clearInterval(interval);
  }, [virementStep, fetchVirementStatut]);

  // Virement validé par l'admin → même finalité que le succès MoMo.
  useEffect(() => {
    if (virementStatut?.statut === "valide") {
      setSuccessMsg("Votre virement a été vérifié et validé par notre équipe.");
      setState("success");
    }
  }, [virementStatut]);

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

        {/* ---- Étape 1 : facture -------------------------------------------- */}
        {state === "facture" && (
          <>
            <p className="paiement-intro amount-line">
              Paiement de <strong id="montant-affiche">{fmt(montant ?? 0)}</strong> pour le pack <strong>{packLabel}</strong>.
            </p>
            <p className="paiement-intro">
              Vérifiez votre facture ci-dessous, puis passez au paiement.
            </p>
            <div className="paiement-invoice-card">
              <FactureDisplay
                numero={`FAC-DOS-${draftId ?? "—"}`}
                dateStr={new Date().toLocaleDateString("fr-FR")}
                service="Domiciliation d'Entreprise"
                gamme={packLabel}
                periodicite="Mensuel"
                montant={montant ?? 0}
                clientNom={clientNom || undefined}
                entreprise="FEDPAWA CORPORATE SOLUTIONS SARL"
              />
              <div className="paiement-invoice-cta">
                <button
                  type="button"
                  className="paiement-btn-pay"
                  onClick={() => setState("paying")}
                >
                  Procéder au paiement
                </button>
              </div>
            </div>
          </>
        )}

        {/* ---- Étape 2 : paiement (grand toggle Mobile Money / Virement) ----- */}
        {state === "paying" && (
          <>
            <p className="paiement-intro amount-line">
              Paiement de <strong>{fmt(montant ?? 0)}</strong> pour le pack <strong>{packLabel}</strong>.
            </p>

            <div className="paiement-payment-card">
              {/* GRAND TOGGLE DE MODE — Mobile Money (défaut) / Virement.
                  L'opérateur MoMo est DÉDUIT du numéro : plus de sous-toggle
                  MTN/Orange (mandat 2026-12-21). */}
              <div className="paiement-mode-toggle" role="tablist" aria-label="Mode de paiement">
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === "momo"}
                  className={`paiement-mode-btn ${mode === "momo" ? "active" : ""}`}
                  onClick={() => setMode("momo")}
                >
                  <svg className="mode-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="7" y="2" width="10" height="20" rx="2" />
                    <path d="M11 18h2" />
                  </svg>
                  Mobile Money
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === "virement"}
                  className={`paiement-mode-btn ${mode === "virement" ? "active" : ""}`}
                  onClick={() => setMode("virement")}
                >
                  <svg className="mode-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M3 10l9-6 9 6" />
                    <path d="M5 10v9M9.5 10v9M14.5 10v9M19 10v9" />
                    <path d="M3 21h18" />
                  </svg>
                  Virement bancaire
                </button>
              </div>

              {/* ---------- Panneau Mobile Money (défaut) ------------------- */}
              {mode === "momo" && (
                <form onSubmit={(e) => { e.preventDefault(); payer(); }} noValidate>
                  <div className="paiement-form-group">
                    <label className="paiement-form-label" htmlFor="pay-phone">
                      Numéro Mobile Money <span className="req">*</span>
                    </label>
                    <div className="paiement-input-wrap">
                      <span className="paiement-input-ico" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
                        </svg>
                      </span>
                      <input
                        id="pay-phone"
                        type="tel"
                        className="paiement-form-control"
                        placeholder="+237 6XX XXX XXX"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                      />
                    </div>
                    <small className="paiement-form-help">
                      {operateur
                        ? `Opérateur détecté : ${operateur === "MTN" ? "MTN Mobile Money" : "Orange Money"} — vous recevrez une demande de retrait à valider sur ce numéro.`
                        : "MTN MoMo ou Orange Money : l'opérateur est détecté automatiquement depuis votre numéro."}
                    </small>
                  </div>

                  <div className="paiement-amount-row">
                    <span className="paiement-amount-row-label">Montant</span>
                    <span className="paiement-amount-row-value">{fmt(montant ?? 0)}</span>
                  </div>

                  {testCountdown !== null && (
                    <div className="st-banner st-pending" style={{ marginBottom: 16 }}>
                      <svg className="st-icon" viewBox="0 0 24 24" width={18} height={18} fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="10" />
                        <path d="M12 6v6l4 2" />
                      </svg>
                      <div>
                        <strong>Événement de paiement simulé en attente.</strong>
                        Confirmation automatique dans {Math.ceil(testCountdown / 1000)} s…
                      </div>
                    </div>
                  )}

                  {errorMsg && (
                    <div className="st-banner st-error" role="alert" style={{ marginBottom: 16 }}>
                      <svg className="st-icon" viewBox="0 0 24 24" width={18} height={18} fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="10" />
                        <path d="M15 9l-6 6M9 9l6 6" />
                      </svg>
                      <div>
                        <strong>Paiement non abouti.</strong>
                        {` ${errorMsg}`}
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    className={"paiement-btn-pay" + (paying ? " is-loading" : "")}
                    disabled={paying}
                  >
                    {paying && <span className="btn-spinner" />}
                    {paying ? "Paiement en cours…" : `Payer ${fmt(montant ?? 0)}`}
                  </button>

                  <p className="paiement-demande-retrait">
                    Vous recevez une <strong>demande de retrait</strong> sur ce numéro à valider.
                    Si vous ne confirmez pas, le paiement reste <strong>en attente</strong> et le
                    dossier n&apos;avance pas.
                  </p>

                  <div className="paiement-secure-line">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="3" y="11" width="18" height="11" rx="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                    Paiement chiffré · SSL/TLS
                  </div>
                </form>
              )}

              {/* ---------- Panneau Virement bancaire ----------------------- */}
              {mode === "virement" && (
                <div className="paiement-virement">
                  <p className="paiement-virement-intro">
                    Effectuez un virement vers nos coordonnées bancaires, puis
                    téléversez votre preuve : notre équipe la vérifie pour
                    activer votre souscription.
                  </p>

                  {virementError && (
                    <div className="st-banner st-error" role="alert" style={{ marginBottom: 16 }}>
                      <svg className="st-icon" viewBox="0 0 24 24" width={18} height={18} fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="10" />
                        <path d="M15 9l-6 6M9 9l6 6" />
                      </svg>
                      <div><strong>Envoi impossible.</strong>{` ${virementError}`}</div>
                    </div>
                  )}

                  {virementStep === "infos" && (
                    <>
                      <div className="paiement-amount-row">
                        <span className="paiement-amount-row-label">Montant à virer</span>
                        <span className="paiement-amount-row-value">{fmt(montant ?? 0)}</span>
                      </div>
                      <button
                        type="button"
                        className={"paiement-btn-pay" + (virementLoading ? " is-loading" : "")}
                        onClick={initPaiementVirement}
                        disabled={virementLoading}
                      >
                        {virementLoading && <span className="btn-spinner" />}
                        Afficher les coordonnées bancaires
                      </button>
                    </>
                  )}

                  {infosBancaires && (
                    <div className="paiement-bank-details">
                      <h4>Coordonnées bancaires FEDPAWA</h4>
                      <dl>
                        <div><dt>Titulaire</dt><dd>{infosBancaires.nom_titulaire || "—"}</dd></div>
                        <div><dt>Compte</dt><dd>{infosBancaires.numero_compte || "—"}</dd></div>
                        <div><dt>IBAN</dt><dd>{infosBancaires.iban || "—"}</dd></div>
                        <div><dt>BIC / SWIFT</dt><dd>{infosBancaires.bic_swift || "—"}</dd></div>
                        <div><dt>Banque</dt><dd>{infosBancaires.nom_banque || "—"}</dd></div>
                        <div><dt>Devise</dt><dd>{infosBancaires.devise || "XAF"}</dd></div>
                      </dl>
                    </div>
                  )}

                  {virementStep === "preuve" && (
                    <div className="paiement-virement-form">
                      <div className="paiement-form-group">
                        <label className="paiement-form-label">
                          Nom complet du titulaire émetteur <span className="req">*</span>
                        </label>
                        <input
                          type="text"
                          className="paiement-form-control paiement-form-control--text"
                          value={virementForm.titulaire_compte}
                          onChange={(e) => setVirementForm({ ...virementForm, titulaire_compte: e.target.value })}
                          placeholder="Nom complet du titulaire"
                        />
                      </div>
                      <div className="paiement-form-group">
                        <label className="paiement-form-label">
                          Banque d&apos;origine <span className="req">*</span>
                        </label>
                        <input
                          type="text"
                          className="paiement-form-control paiement-form-control--text"
                          value={virementForm.banque_origine}
                          onChange={(e) => setVirementForm({ ...virementForm, banque_origine: e.target.value })}
                          placeholder="Nom de votre banque"
                        />
                      </div>
                      <div className="paiement-form-row">
                        <div className="paiement-form-group">
                          <label className="paiement-form-label">
                            4 derniers chiffres du compte <span className="req">*</span>
                          </label>
                          <input
                            type="text"
                            className="paiement-form-control paiement-form-control--text"
                            value={virementForm.derniers_chiffres_compte}
                            onChange={(e) => setVirementForm({ ...virementForm, derniers_chiffres_compte: e.target.value })}
                            placeholder="1234 ou IBAN"
                          />
                        </div>
                        <div className="paiement-form-group">
                          <label className="paiement-form-label">
                            Référence / Trace ID <span className="req">*</span>
                          </label>
                          <input
                            type="text"
                            className="paiement-form-control paiement-form-control--text"
                            value={virementForm.reference_transaction}
                            onChange={(e) => setVirementForm({ ...virementForm, reference_transaction: e.target.value })}
                            placeholder="Référence du virement"
                          />
                        </div>
                      </div>
                      <div className="paiement-form-group">
                        <label className="paiement-form-label">
                          Pièce jointe (reçu, capture) <span className="req">*</span>
                        </label>
                        <input
                          type="file"
                          accept="image/*,application/pdf"
                          className="paiement-file-input"
                          onChange={(e) => {
                            if (e.target.files?.[0]) {
                              setVirementForm((prev) => ({ ...prev, preuve_file: e.target.files![0] }));
                            }
                          }}
                        />
                      </div>
                      <button
                        type="button"
                        className={"paiement-btn-pay" + (virementLoading ? " is-loading" : "")}
                        onClick={uploadPreuveVirement}
                        disabled={
                          virementLoading ||
                          !virementForm.titulaire_compte ||
                          !virementForm.banque_origine ||
                          !virementForm.derniers_chiffres_compte ||
                          !virementForm.reference_transaction ||
                          !virementForm.preuve_file
                        }
                      >
                        {virementLoading && <span className="btn-spinner" />}
                        Envoyer ma preuve de virement
                      </button>
                    </div>
                  )}

                  {virementStep === "confirmer" && (
                    <div className="paiement-virement-statut">
                      {virementStatut?.statut === "rejete" ? (
                        <>
                          <div className="st-banner st-error" role="alert">
                            <svg className="st-icon" viewBox="0 0 24 24" width={18} height={18} fill="none" stroke="currentColor" strokeWidth="2">
                              <circle cx="12" cy="12" r="10" />
                              <path d="M15 9l-6 6M9 9l6 6" />
                            </svg>
                            <div>
                              <strong>Preuve de virement rejetée.</strong>
                              {virementStatut.motif_rejet ? ` Motif : ${virementStatut.motif_rejet}` : ""}
                            </div>
                          </div>
                          <button
                            type="button"
                            className="paiement-btn-back"
                            onClick={() => {
                              setVirementStep("preuve");
                              setVirementForm({
                                titulaire_compte: "",
                                banque_origine: "",
                                derniers_chiffres_compte: "",
                                reference_transaction: "",
                                preuve_file: null,
                              });
                              setVirementStatut(null);
                            }}
                          >
                            Déposer une nouvelle preuve
                          </button>
                        </>
                      ) : (
                        <div className="st-banner st-pending">
                          <svg className="st-icon" viewBox="0 0 24 24" width={18} height={18} fill="none" stroke="currentColor" strokeWidth="2">
                            <circle cx="12" cy="12" r="10" />
                            <path d="M12 6v6l4 2" />
                          </svg>
                          <div>
                            <strong>Preuve reçue — vérification en cours.</strong>
                            Notre équipe contrôle votre virement (quelques heures
                            ouvrées). Cette page se met à jour automatiquement
                            toutes les 10 secondes.
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              <div className="paiement-back-row">
                <button
                  type="button"
                  className="paiement-btn-back"
                  onClick={() => { setState("facture"); setErrorMsg(null); }}
                >
                  ◀ Retour à la facture
                </button>
              </div>
            </div>
          </>
        )}

        {/* ---- Paiement confirmé : écran final + redirection ---------------- */}
        {state === "success" && (
          <div className="paiement-success-card" id="succes-container">
            <div className="paiement-success-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <h2 className="paiement-success-title">Paiement effectué et vérifié</h2>
            <p className="paiement-success-text">
              {successMsg || "Votre paiement a bien été reçu."}{" "}
              {serviceSansContrat(pack)
                ? "Vous allez être redirigé automatiquement vers votre espace client…"
                : "Vous allez être redirigé automatiquement vers l'étape de signature électronique…"}
            </p>
            <div className="paiement-transaction-id" style={{ marginTop: 12 }}>
              <span className="label">Montant réglé</span>
              <span className="value">{fmt(montant ?? 0)}</span>
            </div>
            <button
              type="button"
              className="paiement-btn-reset"
              style={{ marginTop: 16 }}
              onClick={redirigerApresSucces}
            >
              Continuer maintenant
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
