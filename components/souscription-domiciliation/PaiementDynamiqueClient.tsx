"use client";

// ============================================================================
// FEDPAWA — Page de paiement dynamique (sous-étape 2.b du flux nominal)
// Route : /souscription-nouveau-flux/paiement/[token]
// Le client arrive ici via le lien reçu par e-mail (jeton à usage unique,
// 30 minutes). La page consomme le jeton (sans auth), affiche la facture du
// dossier puis le formulaire de paiement Mobile Money (MTN / Orange Money).
// Après confirmation : message de succès + redirection vers la signature.
// UI alignée sur le thème du site (bleu marine #15294D, doré #C9A227).
// ============================================================================

import { useCallback, useEffect, useRef, useState } from "react";
import {
  PAYMENT_SIMULATION_DELAY_MS,
  formatCountdown,
  isTestPaymentNumber,
  schedulePaymentDetectedEvent,
} from "../../lib/recette-simulation";

interface ConsumeResponse {
  status: string;
  draft_id: number;
  flow_token: string;
  montant: number;
  message: string;
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export default function PaiementDynamiqueClient({ token }: { token: string }) {
  const [state, setState] = useState<
    "loading" | "facture" | "paying" | "success" | "error"
  >("loading");
  const [montant, setMontant] = useState<number | null>(null);
  const [draftId, setDraftId] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [operator, setOperator] = useState<"MTN" | "Orange">("Orange");
  const [phone, setPhone] = useState("");
  // Recette : événement « paiement détecté » lancé automatiquement 45 s
  // après la saisie d'un numéro de test (+237 672039863 / +237 659542937).
  const [testCountdown, setTestCountdown] = useState<number | null>(null);
  const cancelTestEventRef = useRef<(() => void) | null>(null);
  const payFiredRef = useRef(false);
  const startedAtRef = useRef<number | null>(null);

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
      setDraftId(Number(data.draft_id));
      setState("facture");
    } catch (e: unknown) {
      setErrorMsg(e instanceof Error ? e.message : "Lien de paiement invalide.");
      setState("error");
    }
  }, [token]);

  useEffect(() => {
    consommer();
  }, [consommer]);

  const payer = async () => {
    if (!draftId) return;
    setState("paying");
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
      // Redirection vers la signature électronique après 2,5 s
      setTimeout(() => {
        window.location.href = "/souscription/signature-paiement?service=domiciliation";
      }, 2500);
    } catch (e: unknown) {
      setErrorMsg(e instanceof Error ? e.message : "Le paiement a échoué.");
      setState("facture");
    }
  };

  // Recette : événement « paiement détecté » — déclenche la confirmation
  // réelle (POST /pay), identique à l'événement opérateur de production.
  const detecterPaiement = useCallback(async () => {
    if (payFiredRef.current) return;
    payFiredRef.current = true;
    setTestCountdown(null);
    await payer();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draftId, phone, operator]);

  // Planification : la saisie d'un numéro de test programme l'événement à +45 s.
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

  const card: React.CSSProperties = {
    background: "#ffffff",
    border: "1px solid #e2e8f0",
    borderRadius: 10,
    padding: 28,
    marginBottom: 20,
  };
  const btnPrimary: React.CSSProperties = {
    background: "#15294D",
    color: "#fff",
    border: "none",
    padding: "14px 28px",
    borderRadius: 8,
    fontSize: "1rem",
    fontWeight: 700,
    cursor: state === "paying" ? "wait" : "pointer",
    width: "100%",
    opacity: state === "paying" ? 0.7 : 1,
  };

  if (state === "loading") {
    return (
      <div style={{ textAlign: "center", padding: "80px 20px", minHeight: "70vh" }}>
        <p style={{ color: "#64748b" }}>Chargement de votre facture…</p>
      </div>
    );
  }

  if (state === "error") {
    return (
      <div style={{ textAlign: "center", padding: "60px 20px", minHeight: "70vh" }}>
        <div style={{ maxWidth: 480, margin: "0 auto" }}>
          <div
            style={{
              background: "#fef2f2",
              border: "1px solid #fecaca",
              color: "#b91c1c",
              borderRadius: 8,
              padding: 20,
              marginBottom: 16,
            }}
          >
            <strong>Erreur.</strong> {errorMsg}
          </div>
          <p style={{ color: "#6b7280", fontSize: "0.9rem" }}>
            Le lien de paiement est à usage unique et valable 30 minutes.
            Demandez un nouveau lien depuis votre espace client si nécessaire.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: "40px 20px", minHeight: "80vh", background: "#f4f5f7" }}>
      <div style={{ maxWidth: 640, margin: "0 auto" }}>
        <h1
          style={{
            fontFamily: "var(--font-serif, serif)",
            color: "#15294D",
            fontSize: "1.6rem",
            marginBottom: 6,
          }}
        >
          Paiement de votre souscription
        </h1>
        <p style={{ color: "#64748b", marginBottom: 24 }}>
          Domiciliation d&apos;entreprise — FEDPAWA Corporate Solutions
        </p>

        {/* Facture */}
        <div style={card}>
          <h2 style={{ color: "#15294D", fontSize: "1.1rem", marginBottom: 16 }}>
            Facture
          </h2>
          <table style={{ width: "100%", fontSize: "0.95rem", borderCollapse: "collapse" }}>
            <tbody>
              <tr>
                <td style={{ padding: "8px 0", color: "#64748b" }}>Dossier</td>
                <td style={{ padding: "8px 0", textAlign: "right", fontWeight: 600 }}>
                  #{draftId}
                </td>
              </tr>
              <tr>
                <td style={{ padding: "8px 0", color: "#64748b" }}>Service</td>
                <td style={{ padding: "8px 0", textAlign: "right", fontWeight: 600 }}>
                  Domiciliation d&apos;entreprise
                </td>
              </tr>
              <tr>
                <td style={{ padding: "8px 0", color: "#64748b" }}>Statut</td>
                <td style={{ padding: "8px 0", textAlign: "right" }}>
                  <span
                    style={{
                      background: "#fef9c3",
                      color: "#854d0e",
                      borderRadius: 999,
                      padding: "2px 10px",
                      fontSize: "0.8rem",
                    }}
                  >
                    En attente de paiement
                  </span>
                </td>
              </tr>
              <tr>
                <td
                  style={{
                    padding: "12px 0",
                    borderTop: "1px solid #e2e8f0",
                    fontWeight: 700,
                    color: "#15294D",
                  }}
                >
                  Total à payer
                </td>
                <td
                  style={{
                    padding: "12px 0",
                    borderTop: "1px solid #e2e8f0",
                    textAlign: "right",
                    fontWeight: 800,
                    fontSize: "1.2rem",
                    color: "#C9A227",
                  }}
                >
                  {fmt(montant ?? 0)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Message de succès */}
        {state === "success" && (
          <div
            style={{
              background: "#f0fdf4",
              border: "1px solid #bbf7d0",
              color: "#166534",
              borderRadius: 8,
              padding: 20,
              marginBottom: 20,
            }}
          >
            <strong>✅ Paiement confirmé.</strong> {successMsg} Redirection vers la
            signature électronique…
          </div>
        )}

        {/* Formulaire de paiement */}
        {state !== "success" && (
          <div style={card}>
            <h2 style={{ color: "#15294D", fontSize: "1.1rem", marginBottom: 16 }}>
              Paiement Mobile Money
            </h2>
            <div style={{ display: "flex", gap: 12, marginBottom: 16 }}>
              {(["MTN", "Orange"] as const).map((op) => (
                <button
                  key={op}
                  type="button"
                  onClick={() => setOperator(op)}
                  style={{
                    flex: 1,
                    padding: "14px 10px",
                    borderRadius: 8,
                    border:
                      operator === op
                        ? "2px solid #15294D"
                        : "1px solid #cbd5e1",
                    background: operator === op ? "#eef2ff" : "#ffffff",
                    fontWeight: 700,
                    color: "#15294D",
                    cursor: "pointer",
                  }}
                >
                  {op === "MTN" ? "MTN Mobile Money" : "Orange Money"}
                </button>
              ))}
            </div>
            <div style={{ marginBottom: 16 }}>
              <label
                htmlFor="pay-phone"
                style={{ display: "block", fontWeight: 600, marginBottom: 6, color: "#15294D" }}
              >
                Numéro de téléphone <span style={{ color: "#b91c1c" }}>*</span>
              </label>
              <input
                id="pay-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+237 6XX XXX XXX"
                style={{
                  width: "100%",
                  padding: "12px 14px",
                  border: "1px solid #cbd5e1",
                  borderRadius: 6,
                  fontSize: "1rem",
                  boxSizing: "border-box",
                }}
              />
              <small style={{ color: "#64748b", display: "block", marginTop: 4 }}>
                Pour la recette, utilisez le numéro simulé : 659542937
              </small>
            </div>
            {testCountdown !== null && (
              <div
                style={{
                  background: "#fef9c3",
                  border: "1px solid #fde047",
                  color: "#854d0e",
                  borderRadius: 8,
                  padding: 14,
                  marginBottom: 16,
                }}
                data-testid="recette-payment-countdown"
              >
                <strong>Recette — numéro de test détecté.</strong> L&apos;événement
                « paiement détecté » sera lancé automatiquement dans{" "}
                {formatCountdown(testCountdown)}. Inutile de rien faire d&apos;autre.
              </div>
            )}
            {errorMsg && (
              <div
                style={{
                  background: "#fef2f2",
                  border: "1px solid #fecaca",
                  color: "#b91c1c",
                  borderRadius: 8,
                  padding: 14,
                  marginBottom: 16,
                }}
              >
                {errorMsg}
              </div>
            )}
            <button
              type="button"
              onClick={payer}
              disabled={state === "paying" || !phone.trim()}
              style={btnPrimary}
            >
              {state === "paying"
                ? "Paiement en cours…"
                : `Payer ${fmt(montant ?? 0)} — ${operator === "MTN" ? "MTN MoMo" : "Orange Money"}`}
            </button>
            <p style={{ color: "#9ca3af", fontSize: "0.8rem", marginTop: 12 }}>
              Paiement sécurisé. La confirmation peut prendre quelques instants
              selon votre opérateur.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
