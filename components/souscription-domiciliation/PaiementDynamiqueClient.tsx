"use client";

// ============================================================================
// FEDPAWA — Page de paiement dynamique (sous-étape 2.b du flux nominal)
// Route : /souscription-nouveau-flux/paiement/[token]
// Le client arrive ici via le lien reçu par e-mail (jeton à usage unique,
// 24 heures). Design fidèle à /paiement-conseil-fiscal (référence validée) :
// facture (FactureDisplay) → formulaire Mobile Money → écran de statut.
//
// États gérés (couleurs de statut) :
//  - loading    : chargement de la facture
//  - invalid    : lien invalide/expiré (message d'échec + conduite à tenir)
//  - facture    : facture + bouton « Procéder au paiement »
//  - paying     : formulaire Mobile Money (MTN / Orange)
//  - success    : paiement vient d'être confirmé → redirection auto signature
//  - paid       : dossier DÉJÀ payé → message final SEUL (ni facture ni
//                 formulaire : aucune modification d'intégrité possible)
// ============================================================================

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { FactureDisplay } from "@/components/souscription-domiciliation/FactureDisplay";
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
  deja_paye?: boolean;
  message: string;
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
const REDIRECT_SIGNATURE = "/souscription/signature-paiement";

/**
 * Déduit le service depuis le préfixe du pack du dossier (source unique
 * lib/tarifs.ts) — le tunnel /souscription/signature-paiement adapte son
 * flux (contrat + signature pour la domiciliation, paiement seul pour les
 * 4 autres services) au service passé en ?service=.
 */
function serviceDepuisPack(pack?: string | null): string {
  if (!pack) return "domiciliation";
  if (pack.startsWith("fiscalite-")) return "conseil-fiscal";
  if (pack.startsWith("creation-")) return "creation-entreprise";
  if (pack.startsWith("oapi-")) return "oapi";
  if (pack.startsWith("contrats-")) return "contrats";
  return "domiciliation";
}

export default function PaiementDynamiqueClient({ token }: { token: string }) {
  const [state, setState] = useState<
    "loading" | "invalid" | "facture" | "paying" | "success" | "paid"
  >("loading");
  const [montant, setMontant] = useState<number | null>(null);
  const [pack, setPack] = useState<string>("");
  const [clientNom, setClientNom] = useState<string>("");
  const [entreprise, setEntreprise] = useState<string>("");
  const [draftId, setDraftId] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [operator, setOperator] = useState<"MTN" | "Orange">("Orange");
  const [phone, setPhone] = useState("");
  const [paying, setPaying] = useState(false);
  const [testCountdown, setTestCountdown] = useState<number | null>(null);
  const startedAtRef = useRef<number | null>(null);
  const cancelTestEventRef = useRef<(() => void) | null>(null);
  const payFiredRef = useRef(false);

  const consommer = useCallback(async () => {
    setState("loading");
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
      setMontant(Number(data.montant) || 0);
      setPack(String(data.pack || ""));
      setClientNom(String(data.client_nom || ""));
      setEntreprise(String(data.entreprise || ""));
      setDraftId(Number(data.draft_id));
      // Persiste le draftId : au retour après paiement, le tunnel le relit
      // (mécanisme fedpawa_redirect_draft_id) même si la clé posée par le
      // formulaire générique a disparu (autre onglet, rechargement).
      try {
        if (data.draft_id) {
          localStorage.setItem("fedpawa_redirect_draft_id", String(data.draft_id));
        }
      } catch { /* localStorage indisponible */ }
      // Dossier déjà payé : message final SEUL (integrité du dossier protégée).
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
    consommer();
  }, [consommer]);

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
        body: JSON.stringify({ telephone: phone, operateur: operator }),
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
      // Redirection vers la page 1 du tunnel (2.A) après 2,5 s — service
      // déduit du pack pour que les 4 services sans contrat retombent sur
      // leur tunnel « paiement seul » avec les félicitations.
      const service = serviceDepuisPack(pack);
      setTimeout(() => {
        window.location.href = `${REDIRECT_SIGNATURE}?service=${service}`;
      }, 2500);
    } catch (e: unknown) {
      setErrorMsg(e instanceof Error ? e.message : "Le paiement a échoué.");
      setPaying(false);
    }
  };

  // ----- Événement de recette simulé : numéro de test → paiement détecté à +45 s
  const detecterPaiement = useCallback(async () => {
    if (payFiredRef.current) return;
    payFiredRef.current = true;
    setTestCountdown(null);
    await payer();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draftId, phone, operator]);

  useEffect(() => {
    cancelTestEventRef.current?.();
    cancelTestEventRef.current = null;
    if (!isTestPaymentNumber(phone) || state !== "facture") {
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
  }, [phone, state, detecterPaiement]);

  const fmt = (n: number) => n.toLocaleString("fr-FR") + " FCFA";

  const packLabel = pack
    ? pack.replace("national-", "Nationale — ").replace("international-", "Internationale — ").replace("-", " ")
    : "Domiciliation d'entreprise";

  return (
    <div className="paiement-page">
      <div className="paiement-container" style={{ maxWidth: 760 }}>

        <div className="paiement-section-header">
          <div className="paiement-section-eyebrow">Souscription · Paiement</div>
          <h1 className="paiement-section-title">Paiement — <em>Domiciliation d&apos;Entreprise</em></h1>
          <p className="paiement-section-sub">
            {entreprise || "Votre dossier de domiciliation"} — lien de paiement sécurisé valable 24 heures.
          </p>
        </div>

        {state === "loading" && (
          <div className="paiement-invoice-card" style={{ textAlign: "center", padding: 40 }}>
            <span className="btn-spinner" style={{ marginRight: 10 }} />
            Chargement de votre facture…
          </div>
        )}

        {/* Lien invalide ou expiré : échec explicite + conduite à tenir */}
        {state === "invalid" && (
          <div className="paiement-invoice-card">
            <div className="st-banner st-error" role="alert">
              <svg className="st-icon" viewBox="0 0 24 24" width={18} height={18} fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <path d="M15 9l-6 6M9 9l6 6" />
              </svg>
              <div>
                <strong>Lien de paiement invalide ou expiré.</strong>
                {/* Détail technique affiché seulement s'il est actionnable
                    (message métier du serveur) — jamais d'erreur réseau brute. */}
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

        {/* Dossier DÉJÀ payé : message final SEUL — aucune facture, aucun formulaire */}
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
              Revenez à votre page de souscription : l&apos;étape de signature
              électronique est prête.
            </p>
            <Link href={REDIRECT_SIGNATURE} className="paiement-btn-reset" style={{ marginTop: 16, display: "inline-block", textDecoration: "none" }}>
              Poursuivre vers la signature
            </Link>
          </div>
        )}

        {/* Facture — étape 1 */}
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
              <div style={{ marginTop: 24, textAlign: "right" }}>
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

        {/* Formulaire de paiement — étape 2 */}
        {state === "paying" && (
          <>
            <p className="paiement-intro amount-line">
              Paiement de <strong>{fmt(montant ?? 0)}</strong> pour le pack <strong>{packLabel}</strong>.
            </p>
            <p className="paiement-intro">
              Sélectionnez votre opérateur, entrez votre numéro et validez.
            </p>
            <div className="paiement-payment-card">
              <div className="paiement-operators">
                {(["MTN", "Orange"] as const).map((op) => (
                  <button
                    key={op}
                    type="button"
                    onClick={() => setOperator(op)}
                    className={`paiement-operator-btn ${operator === op ? "active" : ""}`}
                    data-op={op === "MTN" ? "mtn" : "orange"}
                  >
                    <span className="op-logo">
                      <img
                        src={`/images/operators/${op === "MTN" ? "mtn" : "orange"}.svg`}
                        alt={op === "MTN" ? "MTN MoMo" : "Orange Money"}
                        width={32}
                        height={32}
                        onError={(e) => {
                          const img = e.target as HTMLImageElement;
                          if (img) img.style.display = "none";
                        }}
                      />
                    </span>
                    <span className="op-name">{op === "MTN" ? "MTN Mobile Money" : "Orange Money"}</span>
                    <span className="op-check">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    </span>
                  </button>
                ))}
              </div>

              <form onSubmit={(e) => { e.preventDefault(); payer(); }} noValidate>
                <div className="paiement-form-group">
                  <label className="paiement-form-label" htmlFor="pay-phone">
                    Numéro de téléphone <span className="req">*</span>
                  </label>
                  <div className="paiement-input-wrap">
                    <input
                      id="pay-phone"
                      type="tel"
                      className="paiement-form-control"
                      placeholder="+237 6XX XXX XXX"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                  <small style={{ color: "var(--color-text-muted)", display: "block", marginTop: 6 }}>
                    Pour la recette, utilisez le numéro simulé : 659542937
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

              <div style={{ marginTop: 18, textAlign: "left" }}>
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

        {/* Paiement confirmé à l'instant : écran final + redirection auto */}
        {state === "success" && (
          <div className="paiement-success-card" id="succes-container">
            <div className="paiement-success-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <h2 className="paiement-success-title">Paiement effectué et vérifié</h2>
            <p className="paiement-success-text">
              {successMsg || "Votre paiement a bien été reçu."} Vous allez être
              redirigé automatiquement vers l&apos;étape de signature électronique…
            </p>
            <div className="paiement-transaction-id" style={{ marginTop: 12 }}>
              <span className="label">Montant réglé</span>
              <span className="value">{fmt(montant ?? 0)}</span>
            </div>
            <Link href={REDIRECT_SIGNATURE} className="paiement-btn-reset" style={{ marginTop: 16, display: "inline-block", textDecoration: "none" }}>
              Continuer maintenant
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
