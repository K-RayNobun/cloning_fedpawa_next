"use client";

// ============================================================================
// FEDPAWA — Écran de paiement partagé (facture + formulaire de paiement)
//
// Utilisé dans DEUX contextes (mandat 2026-12-24) :
//   1. PaiementDynamiqueClient (/souscription-nouveau-flux/paiement/[token]) :
//      après consommation du lien reçu par e-mail — comportement historique ;
//   2. SouscriptionNouveauFlux (étape Paiement de la phase 2, MÊME URL) :
//      quand l'administrateur a DÉSACTIVÉ l'envoi du lien de paiement par
//      e-mail (Paramètres du dashboard), le client voit DIRECTEMENT cet
//      écran après le formulaire — pas d'e-mail, pas d'URL dynamique.
//
// Parcours interne :
//   facture → FactureDisplay + « Procéder au paiement »
//   paying  → grand toggle Mobile Money (défaut) / Virement bancaire
//   success → paiement confirmé : redirection auto (ou callback onPaid en
//             mode direct intégré au tunnel).
//
// Le montant fait autorité côté serveur (draft) : aucun prix n'est recalculé
// ici (bug « 0 FCFA » corrigé par ailleurs).
// ============================================================================

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FactureDisplay } from "@/components/souscription-domiciliation/FactureDisplay";
import { apiAuthPost, apiAuthPostForm, apiAuthGet } from "@/lib/auth";
import { apiFetch } from "@/lib/api";
import {
  isTestPaymentNumber,
  schedulePaymentDetectedEvent,
  PAYMENT_SIMULATION_DELAY_MS,
} from "@/lib/recette-simulation";
import {
  CAMEROON_PHONE_PATTERN,
  PHONE_FORMAT_HINT,
  PHONE_INVALID_MESSAGE,
  isValidCameroonPhone,
  normalizeCameroonPhone,
} from "@/lib/phone";
import {
  evalueFraisAdmin,
  NOTE_FRAIS_ADMIN_OFFICIELS,
  type LigneFraisAdmin,
} from "@/lib/frais-admin";

/** Services SANS contrat (règle métier phase 2) : paiement seul + félicitations. */
export function serviceDepuisPack(pack?: string | null): string {
  if (!pack) return "domiciliation";
  if (pack.startsWith("fiscalite-")) return "conseil-fiscal";
  if (pack.startsWith("creation-")) return "creation-entreprise";
  if (pack.startsWith("oapi-")) return "oapi";
  if (pack.startsWith("contrats-")) return "contrats";
  return "domiciliation";
}

export function serviceSansContrat(pack?: string | null): boolean {
  return serviceDepuisPack(pack) !== "domiciliation";
}

/** Libellé lisible du service pour la facture. */
export const SERVICE_LABELS: Record<string, string> = {
  domiciliation: "Domiciliation d'Entreprise",
  contrats: "Rédaction de Contrats",
  "creation-entreprise": "Création d'Entreprise",
  oapi: "Protection de la Propriété Intellectuelle (OAPI)",
  "conseil-fiscal": "Conseil & Suivi Juridique et Fiscal",
};

/** Détecte l'opérateur camerounais depuis le préfixe (MTN 67x/68x/650-654,
 * Orange 69x/655-659). Information déduite, jamais demandée. */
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

export interface PaiementEcranProps {
  draftId: number | null;
  montant: number | null;
  pack: string;
  packLabel: string;
  clientNom?: string;
  entrepriseClient?: string;
  /** Libellé du service pour la facture (défaut : déduit du pack). */
  serviceLabel?: string;
  /** Libellé de périodicité pour la facture (défaut : « Mensuel »). */
  periodiciteLabel?: string;
  /** Mode direct (tunnel phase 2) : appelé à la place de la redirection. */
  onPaid?: () => void;
  /** Texte d'accroche sous le titre (contexte dynamique vs direct). */
  contexte?: string;
}

const REDIRECT_SIGNATURE = "/souscription/signature-paiement";

export default function PaiementEcran({
  draftId,
  montant,
  pack,
  packLabel,
  clientNom,
  serviceLabel,
  periodiciteLabel,
  onPaid,
  contexte,
}: PaiementEcranProps) {
  const [state, setState] = useState<"facture" | "paying" | "pending" | "success">("facture");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // ---- Confirmation Mobile Money (bug phase 2 2026-12-30) ------------------
  // Un paiement « initié » (200 payment_initiated du terminal /pay) n'est PAS
  // un paiement « confirmé » : le client doit valider la demande de retrait
  // sur son téléphone, puis Campay confirme via webhook. Avant ce correctif,
  // TOUTE réponse 2xx était affichée comme un succès — d'où un faux « Paiement
  // confirmé », un 403 « signature non autorisée » pour la domiciliation et
  // aucune possibilité de relancer le paiement.
  const [pendingMsg, setPendingMsg] = useState<string | null>(null);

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

  // ---- Virement bancaire EN LIGNE (Tranzak) — mandat v3 ---------------
  // Mode de collecte piloté par l'administrateur (Paramètres →
  // « Paiement par virement bancaire ») : 'tranzak' = paiement bancaire en
  // ligne (redirection sécurisée, confirmation automatique) ;
  // 'manual' (défaut) = virement vers le compte + preuve à valider.
  const [bankTransferMode, setBankTransferMode] = useState<"manual" | "tranzak">("manual");
  const [bankModeLoaded, setBankModeLoaded] = useState(false);
  const [tranzakUrl, setTranzakUrl] = useState<string | null>(null);
  const [tranzakPending, setTranzakPending] = useState(false);
  const [tranzakLoading, setTranzakLoading] = useState(false);
  const [tranzakError, setTranzakError] = useState<string | null>(null);

  const operateur = useMemo(() => operateurDepuisNumero(phone), [phone]);
  const fmt = (n: number) => n.toLocaleString("fr-FR") + " FCFA";
  const service = serviceDepuisPack(pack);
  const factureServiceLabel = serviceLabel || SERVICE_LABELS[service] || "Domiciliation d'Entreprise";

  // ---- Grille officielle : détail tarifaire du dossier --------------------
  // Le formulaire de phase 1 enregistre le détail (honoraires + frais
  // administratifs) dans contrat_data.frais_admin du draft ; sinon on
  // l'évalue depuis les données du dossier (source unique lib/frais-admin).
  const [detailTarifaire, setDetailTarifaire] = useState<{
    lignes: LigneFraisAdmin[];
    honoraireLibelle: string;
    note: string;
    honoraireFCFA: number | null;
    totalFCFA: number | null;
  } | null>(null);

  useEffect(() => {
    if (!draftId) return;
    let cancelled = false;
    apiAuthGet<any>(`/api/v1/souscription/${draftId}`)
      .then((d) => {
        if (cancelled || !d || d.status !== "ok") return;
        const cd: Record<string, any> = (d as any).contrat_data ?? {};
        const fa = cd.frais_admin;
        if (fa && Array.isArray(fa.lignes) && fa.lignes.length > 0) {
          setDetailTarifaire({
            lignes: fa.lignes as LigneFraisAdmin[],
            honoraireLibelle: String(fa.honoraireLibelle || "Honoraires FEDPAWA"),
            note: String(fa.note || NOTE_FRAIS_ADMIN_OFFICIELS),
            honoraireFCFA: fa.honoraireFCFA != null ? Number(fa.honoraireFCFA) : null,
            totalFCFA: fa.totalFCFA != null ? Number(fa.totalFCFA) : null,
          });
        } else {
          const r = evalueFraisAdmin(serviceDepuisPack(String(d.pack ?? pack)), cd);
          if (r.lignesAdmin.length > 0) {
            setDetailTarifaire({
              lignes: r.lignesAdmin,
              honoraireLibelle: r.honoraireLibelle,
              note: NOTE_FRAIS_ADMIN_OFFICIELS,
              // Repli sans détail embarqué : pas de preuve d'inclusion —
              // la facture garde l'affichage historique (dossier antérieur).
              honoraireFCFA: null,
              totalFCFA: null,
            });
          }
        }
      })
      .catch(() => { /* facture sans détail : dégradation silencieuse */ });
    return () => {
      cancelled = true;
    };
  }, [draftId, pack]);

  // ==========================================================================
  // Paiement Mobile Money (mode par défaut). Le montant est celui du dossier
  // côté serveur : le terminal /pay fait autorité.
  // ==========================================================================
  const payer = async () => {
    if (!draftId) return;
    // Validation client du numéro (formats variés acceptés, cf. lib/phone).
    if (!isValidCameroonPhone(phone)) {
      setErrorMsg(PHONE_INVALID_MESSAGE);
      return;
    }
    setPaying(true);
    setErrorMsg(null);
    try {
      const res = await apiAuthPost<{
        status: string;
        statut?: string;
        transaction_id?: string | null;
        message?: string;
        // Correction prod 2026-12-31 (#5-C4) : repli USSD — CamPay renvoie
        // ussd_code + operator ; si l'invite push n'arrive pas, le client
        // peut composer le code manuellement.
        ussd_code?: string | null;
        operateur?: string | null;
      }>(`/api/v1/souscription/${draftId}/pay`, {
        // Normalisé en +2376XXXXXXXX avant envoi (Campay exige l'indicatif).
        phone: normalizeCameroonPhone(phone),
        telephone: normalizeCameroonPhone(phone), // compat : les deux variantes sont acceptées
        operator: operateur ?? undefined,
        operateur: operateur ?? undefined,
      });
      const statut = String(res?.status ?? res?.statut ?? "");
      if (statut === "payment_initiated" || statut === "pending" || statut === "") {
        // Paiement INITIÉ seulement : demande de retrait envoyée au numéro.
        // On bascule sur l'écran d'attente de confirmation (polling ci-dessous)
        // au lieu d'un succès anticipé.
        setPaying(false);
        const ussd = (res?.ussd_code ?? "").trim();
        const operateurDetecte = (res?.operateur ?? "").trim();
        const suffixeUssd = ussd
          ? ` Invite non reçue ? Composez ${ussd}${operateurDetecte ? ` (${operateurDetecte})` : ""} depuis le ${phone} pour valider le paiement.`
          : "";
        setPendingMsg(
          (res?.message ||
            `Une demande de retrait a été envoyée au ${phone}. Validez-la sur votre téléphone : cette page passera automatiquement à la suite dès la confirmation du paiement.`) + suffixeUssd,
        );
        setState("pending");
        return;
      }
      setSuccessMsg(
        res?.message ||
          (serviceSansContrat(pack)
            ? "Paiement confirmé. Votre service est activé."
            : "Paiement confirmé. Votre dossier attend désormais votre signature."),
      );
      setState("success");
    } catch (e: unknown) {
      setErrorMsg(e instanceof Error ? e.message : "Le paiement a échoué.");
      setPaying(false);
    }
  };

  // Polling de confirmation Mobile Money : le terminal GET /souscription/{id}
  // fait autorité (il déclenche aussi le filet de sécurité serveur). On ne
  // montre le succès QUE lorsque le statut du dossier est un statut payé.
  // Fenêtre d'attente : 20 MINUTES (mandat client) — à tout moment avant la
  // fin de la fenêtre, le client peut relancer une nouvelle demande de
  // paiement (bouton dédié de l'écran d'attente) sans perdre le suivi.
  useEffect(() => {
    if (state !== "pending" || !draftId) return;
    let cancelled = false;
    const POLL_MS = 3000;
    const MAX_ATTEMPTS = 400; // 400 × 3 s = 20 minutes
    let attempts = 0;
    const check = async () => {
      if (cancelled) return;
      attempts += 1;
      try {
        const d = await apiAuthGet<{ status?: string; statut?: string }>(
          `/api/v1/souscription/${draftId}`,
        );
        if (cancelled) return;
        const s = String(d?.statut ?? d?.status ?? "");
        if (["paid_awaiting_signature", "completed", "paid", "payment_completed"].includes(s)) {
          setSuccessMsg(
            serviceSansContrat(pack)
              ? "Paiement confirmé. Votre service est activé."
              : "Paiement confirmé. Votre dossier attend désormais votre signature.",
          );
          setState("success");
          return;
        }
      } catch {
        /* réseau : on retente au prochain tick */
      }
      if (attempts >= MAX_ATTEMPTS) {
        setErrorMsg(
          "La confirmation du paiement n'a pas été reçue sous 20 minutes. Vérifiez que vous avez " +
            "bien validé la demande sur votre téléphone ; vous pouvez relancer une nouvelle demande " +
            "de paiement ou contacter le support avec votre référence.",
        );
        setState("paying");
      }
    };
    void check();
    const interval = setInterval(() => {
      void check();
    }, POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [state, draftId, pack]);

  // Succès → redirection automatique (contexte dynamique) OU callback du
  // tunnel (mode direct : la phase 2 affiche elle-même la suite).
  const finaliser = useCallback(() => {
    if (onPaid) {
      onPaid();
      return;
    }
    if (serviceSansContrat(pack)) {
      try {
        localStorage.setItem("fedpawa_celebration", "1");
        localStorage.setItem("fedpawa_celebration_service", service);
      } catch { /* localStorage indisponible */ }
      window.location.href = "/espace-client";
      return;
    }
    window.location.href = `${REDIRECT_SIGNATURE}?service=${service}`;
  }, [onPaid, pack, service]);

  useEffect(() => {
    if (state !== "success") return;
    const timer = setTimeout(finaliser, 4000);
    return () => clearTimeout(timer);
  }, [state, finaliser]);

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
  // Mode de collecte du virement (paramètre administrateur).
  useEffect(() => {
    let cancelled = false;
    apiFetch<{ bank_transfer_mode?: string }>("/api/v1/settings")
      .then((d) => {
        if (cancelled) return;
        setBankTransferMode(d?.bank_transfer_mode === "tranzak" ? "tranzak" : "manual");
      })
      .catch(() => {
        /* API indisponible : virement manuel par défaut */
      })
      .finally(() => {
        if (!cancelled) setBankModeLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Statut Tranzak : au retour de la redirection de paiement (returnUrl) ou
  // pendant l'attente, on interroge le backend (qui interroge Tranzak).
  useEffect(() => {
    if (mode !== "virement" || bankTransferMode !== "tranzak" || !draftId) return;
    let cancelled = false;
    const poll = async () => {
      if (cancelled) return;
      try {
        const res = await apiAuthGet<{ statut?: string; url?: string }>(
          `/api/v1/souscription/${draftId}/paiement-tranzak/status`
        );
        if (cancelled) return;
        if (res.statut === "paye") {
          setTranzakPending(false);
          setSuccessMsg("Paiement bancaire confirmé.");
          setState("success");
          return;
        }
        if (res.statut === "en_attente") {
          setTranzakPending(true);
          if (res.url) setTranzakUrl(res.url);
        }
      } catch {
        /* aucun paiement Tranzak initié : écran initial */
      }
    };
    poll();
    const interval = setInterval(poll, 6000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [mode, bankTransferMode, draftId]);

  // Initialisation du paiement bancaire Tranzak : le backend crée la requête
  // de paiement et renvoie l'URL d'autorisation (paymentAuthUrl).
  const initPaiementTranzak = async () => {
    if (!draftId) return;
    setTranzakLoading(true);
    setTranzakError(null);
    try {
      const res = await apiAuthPost<{ status: string; url: string; request_id: string }>(
        `/api/v1/souscription/${draftId}/paiement-tranzak/init`,
        {}
      );
      if (res.url) {
        setTranzakUrl(res.url);
        setTranzakPending(true);
        window.location.href = res.url;
      }
    } catch (err) {
      setTranzakError(
        err instanceof Error
          ? err.message
          : "Erreur lors de l'initialisation du paiement bancaire."
      );
    } finally {
      setTranzakLoading(false);
    }
  };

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

  // ==========================================================================
  // RENDU
  // ==========================================================================
  return (
    <>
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
              service={factureServiceLabel}
              gamme={packLabel}
              periodicite={periodiciteLabel || "Mensuel"}
              montant={montant ?? 0}
              clientNom={clientNom || undefined}
              entreprise="FEDPAWA CORPORATE SOLUTIONS SARL"
              lignesAdmin={detailTarifaire?.lignes}
              honoraireLibelle={detailTarifaire?.honoraireLibelle}
              noteAdmin={detailTarifaire?.note}
              honoraireFCFA={detailTarifaire?.honoraireFCFA ?? null}
              totalFCFA={detailTarifaire?.totalFCFA ?? null}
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
            {contexte ? <span className="paiement-intro-contexte"> {contexte}</span> : null}
          </p>

          <div className="paiement-payment-card">
            {/* GRAND TOGGLE DE MODE — Mobile Money (défaut) / Virement.
                L'opérateur MoMo est DÉDUIT du numéro : pas de sous-toggle
                MTN/Orange. */}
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
                  <label className="paiement-form-label" htmlFor="pay-phone-ecran">
                    Numéro Mobile Money <span className="req">*</span>
                  </label>
                  <div className="paiement-input-wrap">
                    <span className="paiement-input-ico" aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
                      </svg>
                    </span>
                    <input
                      id="pay-phone-ecran"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel-national"
                      pattern={CAMEROON_PHONE_PATTERN}
                      title="Format attendu : +237 6 XX XX XX XX (ex : +237 6 99 00 11 22)"
                      className="paiement-form-control"
                      placeholder="+237 6 XX XX XX XX"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                  <small className="paiement-form-help">
                    {PHONE_FORMAT_HINT}
                  </small>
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
            {mode === "virement" && bankTransferMode === "tranzak" && (
              <div className="paiement-virement">
                <p className="paiement-virement-intro">
                  Réglez par virement bancaire ou carte bancaire via la
                  plateforme sécurisée Tranzak. Vous serez redirigé vers la
                  page de paiement, puis ramené ici automatiquement une fois le
                  paiement effectué.
                </p>

                {tranzakError && (
                  <div className="st-banner st-error" role="alert" style={{ marginBottom: 16 }}>
                    <svg className="st-icon" viewBox="0 0 24 24" width={18} height={18} fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="10" />
                      <path d="M15 9l-6 6M9 9l6 6" />
                    </svg>
                    <div><strong>Envoi impossible.</strong>{` ${tranzakError}`}</div>
                  </div>
                )}

                {tranzakPending ? (
                  <>
                    <div className="paiement-amount-row">
                      <span className="paiement-amount-row-label">Montant à payer</span>
                      <span className="paiement-amount-row-value">{fmt(montant ?? 0)}</span>
                    </div>
                    <p className="paiement-virement-intro">
                      Paiement en cours de confirmation. Si vous n'avez pas terminé,
                      vous pouvez reprendre là où vous en étiez :
                    </p>
                    {tranzakUrl && (
                      <button
                        type="button"
                        className="paiement-btn-pay"
                        onClick={() => {
                          window.location.href = tranzakUrl;
                        }}
                      >
                        Reprendre mon paiement bancaire
                      </button>
                    )}
                  </>
                ) : (
                  <>
                    <div className="paiement-amount-row">
                      <span className="paiement-amount-row-label">Montant à payer</span>
                      <span className="paiement-amount-row-value">{fmt(montant ?? 0)}</span>
                    </div>
                    <button
                      type="button"
                      className={"paiement-btn-pay" + (tranzakLoading ? " is-loading" : "")}
                      onClick={initPaiementTranzak}
                      disabled={tranzakLoading || !bankModeLoaded}
                    >
                      {tranzakLoading && <span className="btn-spinner" />}
                      {`Régler ${fmt(montant ?? 0)} par virement bancaire`}
                    </button>
                  </>
                )}
              </div>
            )}

            {mode === "virement" && bankTransferMode === "manual" && (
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

      {/* ---- Paiement Mobile Money initié : attente de confirmation ------ */}
      {state === "pending" && (
        <div className="paiement-success-card" id="pending-container">
          <div className="st-banner st-pending" role="status" style={{ width: "100%" }}>
            <span className="btn-spinner" aria-hidden="true" style={{ marginRight: 10 }} />
            <div>
              <strong>Paiement initié — en attente de confirmation.</strong>
              <p style={{ margin: "8px 0 0" }}>
                {pendingMsg ||
                  `Une demande de retrait a été envoyée au ${phone}. Validez-la sur votre téléphone.`}{" "}
                Cette page passe automatiquement à la suite dès la confirmation du paiement
                (vérification toutes les 3 secondes).
              </p>
              <p style={{ margin: "8px 0 0" }}>
                Si vous ne validez pas la demande sur votre téléphone, le paiement restera en
                attente et votre dossier n&apos;avancera pas. Délai d&apos;attente : 20 minutes.
              </p>
              <p style={{ margin: "8px 0 0" }}>
                Vous n&apos;avez rien reçu ou la demande a expiré ? Vous pouvez relancer une
                nouvelle demande de paiement à tout moment, même avant la fin du délai.
              </p>
            </div>
          </div>
          <div className="paiement-transaction-id" style={{ marginTop: 12 }}>
            <span className="label">Montant à régler</span>
            <span className="value">{fmt(montant ?? 0)}</span>
          </div>
          <button
            type="button"
            className="paiement-btn-pay"
            style={{ marginTop: 16 }}
            onClick={() => { void payer(); }}
          >
            Relancer la demande de paiement
          </button>
          <button
            type="button"
            className="paiement-btn-back"
            style={{ marginTop: 8 }}
            onClick={() => {
              setPendingMsg(null);
              setErrorMsg(null);
              setState("paying");
            }}
          >
            ◀ Revenir au paiement
          </button>
        </div>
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
            {onPaid
              ? "Poursuivez votre dossier ci-dessous."
              : serviceSansContrat(pack)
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
            onClick={finaliser}
          >
            {onPaid ? "Poursuivre mon dossier" : "Continuer maintenant"}
          </button>
        </div>
      )}
    </>
  );
}
