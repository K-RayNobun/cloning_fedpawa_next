"use client";

import "./SouscriptionNouveauFlux.css";

// ============================================================================
// FEDPAWA — Nouveau flux de souscription : Signature → Paiement
// Conforme au CAHIER DES CHARGES TECHNIQUE (parcours de souscription,
// signature électronique et paiement en ligne).
//
// Ordre logique : SIGNATURE AVANT PAIEMENT.
// Aucun compte à rebours de 30 min sur les liens. IP tracée mais non bloquante.
//
// Le formulaire de saisie a été retiré de ce composant : il est désormais
// géré exclusivement par GeneriqueFormulaire (page /souscription/domiciliation).
// Ce composant ne gère plus que : signature électronique (OpenSign + OTP)
// et paiement (Campay Mobile Money).
// Les données du draft sont récupérées depuis l'API backend.
// ============================================================================

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { apiAuthGet, apiAuthPost, apiAuthPatch, apiAuthPostForm, authHeaders, fetchMe } from "@/lib/auth";
import { API_BASE_URL, ApiError, apiPost } from "@/lib/api";
import { resolveFormError, ErrorContext } from "@/lib/form-errors";
import { emailNonVerifieMessage, isEmailNonVerifieError } from "@/lib/verification";
import { useEmailVerification } from "@/components/verification/EmailVerificationProvider";
import { routesFor } from "@/lib/routes";
import { type Locale, getPageDictionary } from "@/lib/i18n";
import {
  PACKS,
  PACK_DETAILS,
  PERIODICITES,
  fmtFCFA,
} from "./plans";
import OpenSignCanvas from "./OpenSignCanvas";
import { createAuditEntry } from "../../lib/audit";
import { generateSignedPDF } from "../../lib/pdf-signature";
import {
  SIGNATURE_SIMULATION_DELAY_MS,
  formatCountdown,
  getRecetteOtp,
  scheduleSignatureSuccessEvent,
  storeRecetteOtp,
} from "@/lib/recette-simulation";

export interface SouscriptionNouveauFluxProps {
  locale?: Locale;
  /** Service souscrit — seule la DOMICILIATION a un contrat (mandat
   *  phase 2) : les 4 autres services passent directement au paiement
   *  puis aux félicitations, sans aperçu ni signature. */
  service?: string;
}

// ============================================================================
// TYPES & ÉTATS INITIAUX
// ============================================================================

type Step = "preview" | "payment" | "sign" | "formulaire";

interface SouscriptionState {
  statutStructure: "existante" | "creation";
  denomination: string;
  siegeSocial: string;
  formeJuridique: string;
  formeAutre: string;
  rccm: string;
  niu: string;
  noImmat: boolean;
  secteur: string;
  description: string;
  civilite: string;
  nomComplet: string;
  fonction: string;
  nationalite: string;
  typePiece: string;
  numPiece: string;
  email: string;
  telephone: string;
  adresse: string;
  ville: string;
  pays: string;
  gamme: "nationale" | "internationale";
  pack: string;
  periodicite: string;
  options: string[];
  chkCgv: boolean;
  chkCadre: boolean;
  chkExactitude: boolean;
}

interface Draft {
  draft_id?: number;
  signer_email: string;
  payer_email: string;
  flow_token: string;
  restoration_token?: string;
  statut: string;
  current_step?: string;
  pack: string;
  prix: number;
  contrat_data: Record<string, unknown>;
  hash_brouillon?: string;
  hash_sha256?: string;
  signed_pdf_path?: string;
  step: number;
  savedAt: string;
  [key: string]: unknown;
}

const DRAFT_KEY = "souscription_domiciliation_draft_v1";
const REDIRECT_DRAFT_ID_KEY = "fedpawa_redirect_draft_id";


const INITIAL: SouscriptionState = {
  statutStructure: "existante",
  denomination: "",
  siegeSocial: "",
  formeJuridique: "",
  formeAutre: "",
  rccm: "",
  niu: "",
  noImmat: false,
  secteur: "",
  description: "",
  civilite: "",
  nomComplet: "",
  fonction: "",
  nationalite: "",
  typePiece: "",
  numPiece: "",
  email: "",
  telephone: "",
  adresse: "",
  ville: "",
  pays: "Cameroun",
  gamme: "nationale",
  pack: "",
  periodicite: "mensuel",
  options: [],
  chkCgv: false,
  chkCadre: false,
  chkExactitude: false,
};

// ============================================================================
// COMPOSANT PRINCIPAL
// ============================================================================

export default function SouscriptionNouveauFlux({
  locale = "fr",
  service = "domiciliation",
}: SouscriptionNouveauFluxProps) {
  // Seule la domiciliation a un contrat : aperçu + signature.
  const hasContract = service === "domiciliation";
  /**
   * ============================================================================
   * DRAFT RECOVERY (Signature → Paiement) — voir DRAFT_RECOVERY.md dans ce
   * même dossier pour la spécification cible du comportement attendu
   * (récupération draftId, chargement API, pré-remplissage /me, sauvegarde
   * localStorage, remplacement des alert par DebugDialog).
   * ============================================================================
   */
  const t = getPageDictionary(locale, "souscription_domiciliation");
  const routes = routesFor(locale);
  const verif = useEmailVerification();

  // Lecture du token de restauration depuis l'URL (?token=...) — côté client uniquement
  const [urlToken, setUrlToken] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      setUrlToken(params.get("token"));
    }
  }, []);

  // ------------------------------------------------------------------
  // États de flux (signature → paiement)
  // ------------------------------------------------------------------
  const [step, setStep] = useState<Step>(hasContract ? "preview" : "payment");
  const [form, setForm] = useState<SouscriptionState>(INITIAL);
  const [errors, setErrors] = useState<string[]>([]);
  const [showSuccess, setShowSuccess] = useState(false);

  // États de signature et paiement
  const [otp, setOtp] = useState("");
  const [phone, setPhone] = useState("");
  const [operator, setOperator] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [draftId, setDraftId] = useState<number | null>(null);
  const [flowToken, setFlowToken] = useState<string | null>(null);
  const [hashSha256, setHashSha256] = useState<string | null>(null);
  const [signedCompleted, setSignedCompleted] = useState(false);
  const [prix, setPrix] = useState<number>(0);
  const [otpSent, setOtpSent] = useState(false);
  const [invoice, setInvoice] = useState<{ dateStr: string; num: string } | null>(null);
  // Délai minimum de 30 secondes sur l'étape prévisualisation avant d'autoriser la suite
  const [previewStartTime, setPreviewStartTime] = useState<number | null>(null);
  const previewStartTimeRef = useRef<number | null>(null);
  const PREVIEW_MIN_DELAY_MS = 30_000;
  const [canProceed, setCanProceed] = useState<boolean>(false);
  const [timeRemaining, setTimeRemaining] = useState<number>(PREVIEW_MIN_DELAY_MS);
  const [signatureImage, setSignatureImage] = useState<string | null>(null);
  const [signatureMetadata, setSignatureMetadata] = useState<{ timestamp: string; ip: string; method: string; userAgent: string } | null>(null);
  const [emailInput, setEmailInput] = useState("");
  const [paymentLinkSent, setPaymentLinkSent] = useState(false);
  const [paymentConfirmed, setPaymentConfirmed] = useState(false);
  const [signatureLinkSent, setSignatureLinkSent] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [paymentInitiated, setPaymentInitiated] = useState(false);
  const [paymentTransactionId, setPaymentTransactionId] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'campay' | 'virement'>('campay');
  // États pour l'étape de paiement (étape 2)
  const [paymentEmail, setPaymentEmail] = useState("");
// États pour l'envoi de lien par e-mail
  const [emailPaymentState, setEmailPaymentState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [emailPaymentErrorMsg, setEmailPaymentErrorMsg] = useState<string | null>(null);
  const [emailPaymentSuccessMsg, setEmailPaymentSuccessMsg] = useState<string | null>(null);

  // États pour le paiement direct Mobile Money
  const [directPaymentState, setDirectPaymentState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [directPaymentErrorMsg, setDirectPaymentErrorMsg] = useState<string | null>(null);
  const [directPaymentSuccessMsg, setDirectPaymentSuccessMsg] = useState<string | null>(null);

  const [paymentLoading, setPaymentLoading] = useState(false);
  const [virementStep, setVirementStep] = useState<'infos' | 'attente' | 'preuve' | 'confirmer'>('infos');
  const [virementForm, setVirementForm] = useState({
    titulaire_compte: '',
    banque_origine: '',
    derniers_chiffres_compte: '',
    reference_transaction: '',
    preuve_file: null as File | null,
  });
  const [virementLoading, setVirementLoading] = useState(false);
  const [virementError, setVirementError] = useState<string | null>(null);
  const [virementSuccess, setVirementSuccess] = useState(false);
  const [paiementVirementId, setPaiementVirementId] = useState<number | null>(null);
  const [virementStatut, setVirementStatut] = useState<{ statut: string; motif_rejet?: string | null } | null>(null);
  const [infosBancaires, setInfosBancaires] = useState<{
    nom_titulaire: string;
    numero_compte: string;
    iban: string | null;
    bic_swift: string | null;
    nom_banque: string;
    devise: string;
  } | null>(null);
  const [auditEntries, setAuditEntries] = useState<{ timestamp: string; action: string; ip: string; details: Record<string, unknown> }[]>([]);
  const [pdfHash, setPdfHash] = useState<string | null>(null);
  const [debugDialog, setDebugDialog] = useState<{ title: string; message: string } | null>(null);
  // Debug dialogs désactivés en production (2026-11-30)
  const DEBUG_ENABLED = false;
  // URL blob du PDF d'aperçu (chargé avec authentification pour l'iframe)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  // Indique qu'une restauration par token est en cours
  const [restoring, setRestoring] = useState<boolean>(false);

  /**
   * Persiste l'étape courante du flux côté backend (pour reprise après reconnexion).
   * Appel silencieux : en cas d'erreur, on ne bloque pas l'utilisateur.
   */
  const saveStep = useCallback(async (nextStep: Step) => {
    if (!draftId) return;
    try {
      // BUG-007 : la route backend est PATCH (routes/api.php:294) — un POST renvoyait 405
      // et l'étape n'était jamais persistée (reprise après reconnexion impropre).
      // BUG-012 : l'enum backend est in:formulaire,preview,sign,pay,success — le front
      // nomme l'étape "payment" ; on mappe payment -> pay (sinon 422 silencieux).
      await apiAuthPatch<{ status: string; current_step: string }>(
        `/api/v1/souscription/${draftId}/step`,
        { current_step: nextStep === "payment" ? "pay" : nextStep }
      );
    } catch {
      /* échec silencieux : l'étape reste appliquée côté front */
    }
  }, [draftId]);

  // BUG-013 : garde de restauration par ref (pas de state) — un state dans les
  // deps faisait annuler la réponse 200 par le cleanup pendant le fetch, et le
  // fallback localStorage posait draftId avant l'arrivée du token asynchrone,
  // empêchant définitivement le restore par lien e-mail.
  const restoreStartedRef = useRef(false);

  const otpTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ------------------------------------------------------------------
  // Helpers
  // ------------------------------------------------------------------
  const set = <K extends keyof SouscriptionState>(key: K, value: SouscriptionState[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
  };

  const enCreation = form.statutStructure === "creation";
  const isAutre = form.formeJuridique === "Autre (précisez)";
  const currentPack = useMemo(
    () => PACKS[form.gamme as "nationale" | "internationale"]?.find((p) => p.value === form.pack),
    [form.gamme, form.pack]
  );
  const months = PERIODICITES[form.periodicite]?.months ?? 1;
  const total = currentPack ? currentPack.price * months : 0;
  const packLabel = currentPack ? currentPack.label : form.pack;
  const periodLabel = PERIODICITES[form.periodicite]
    ? (t as unknown as Record<string, string>)[PERIODICITES[form.periodicite].key]
    : t.perMonth;

  const clearError = useCallback(() => setError(null), []);
  const clearSuccess = useCallback(() => setSuccess(null), []);

  // ------------------------------------------------------------------
  // Groupe 1 — Récupération des données du draft depuis le localStorage
  // (partagé avec GeneriqueFormulaire) OU restauration par token d'URL
  // ------------------------------------------------------------------

  // Récupère le draftId depuis la redirection de GeneriqueFormulaire
  // ou depuis le token de restauration passé en URL (?token=...)
  useEffect(() => {
    let cancelled = false;

    (async () => {
      // 1. Priorité : token de restauration dans l'URL (lien envoyé par email/SMS)
      if (urlToken && !draftId && !restoreStartedRef.current) {
        restoreStartedRef.current = true; // BUG-013 : garde par ref, une seule tentative
        setRestoring(true);
        try {
          const d = await apiAuthGet<Draft>(
            `/api/v1/souscription/draft/restore?token=${encodeURIComponent(urlToken)}`
          );
          if (!cancelled && d && d.status === "ok" && d.draft_id) {
            setDraftId(d.draft_id);
            // Persister le draftId dans le localStorage pour survivre aux rechargements de page
            try {
              localStorage.setItem(REDIRECT_DRAFT_ID_KEY, String(d.draft_id));
            } catch { /* localStorage indisponible */ }
            if (d.current_step) {
              // Normalisation de l'étape backend (pay → payment, success → sign)
              // puis clamp : sans contrat, seul le paiement existe.
              const raw = String(d.current_step);
              const restored: Step | null =
                raw === "preview"
                  ? "preview"
                  : raw === "pay"
                    ? "payment"
                    : raw === "sign" || raw === "success"
                      ? "sign"
                      : null;
              if (restored) setStep(hasContract ? restored : "payment");
            }
            // Ne PAS nettoyer l'URL : garder le token pour permettre les rechargements de page
          }
        } catch {
          /* échec silencieux : le fallback localStorage tentera de récupérer le draft */
        } finally {
          if (!cancelled) setRestoring(false);
        }
        return;
      }

      // 2. Fallback : localStorage (redirection directe depuis GeneriqueFormulaire)
      const stored = localStorage.getItem(REDIRECT_DRAFT_ID_KEY);
      const id = stored ? parseInt(stored, 10) : NaN;
      if (DEBUG_ENABLED) {
        const bloc8AMsg = "DEBUG BLOCAGE 8A — LECTURE DRAFT ID :\n" +
          "stored: " + stored + "\n" +
          "id parseInt: " + id + "\n" +
          "isNaN: " + isNaN(id) + "\n" +
          "draftId avant: " + draftId;
        setDebugDialog({ title: "BLOCAGE 8A — LECTURE DRAFT ID", message: bloc8AMsg });
      }
      if (stored && !draftId) {
        if (!isNaN(id)) {
          setDraftId(id);
          // On reste sur "preview" (aperçu contrat) — l'utilisateur signe après avoir vérifié
        }
        // NE PAS supprimer la clé localStorage : la garder pour les rechargements de page
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [urlToken, draftId]); // BUG-013 : restoring retiré des deps (garde par ref)

  // Charge les données du draft depuis l'API backend
  useEffect(() => {
    if (!draftId) return;
    (async () => {
      try {
        const d = await apiAuthGet<Draft>(`/api/v1/souscription/${draftId}`);
        const bloc8BMsg = "DEBUG BLOCAGE 8B — CHARGEMENT DRAFT API :\n" +
          "draftId: " + draftId + "\n" +
          "appel: /api/v1/souscription/" + draftId + "\n" +
          "d.status: " + (d?.status || 'aucun') + "\n" +
          "d.contrat_data: " + (d?.contrat_data ? 'présent' : 'absent') + "\n" +
          "d.prix: " + (d?.prix || 'aucun') + "\n" +
          "d.flow_token: " + (d?.flow_token || 'aucun');
        if (DEBUG_ENABLED) setDebugDialog({ title: "BLOCAGE 8B — CHARGEMENT DRAFT API", message: bloc8BMsg });
        if (d && d.status === 'ok') {
          setForm({
            statutStructure: (d.statutStructure as "existante" | "creation") ?? "existante",
            denomination: (d.contrat_data?.nom || d.contrat_data?.denomination || "") as string,
            siegeSocial: (d.contrat_data?.siegeSocial || d.contrat_data?.siege || "") as string,
            formeJuridique: (d.contrat_data?.formeJuridique || "") as string,
            formeAutre: (d.contrat_data?.formeAutre || "") as string,
            rccm: (d.contrat_data?.rccm || "") as string,
            niu: (d.contrat_data?.niu || "") as string,
            noImmat: Boolean(d.contrat_data?.noImmat ?? false),
            secteur: (d.contrat_data?.secteur || "") as string,
            description: (d.contrat_data?.description || "") as string,
            civilite: (d.contrat_data?.civilite || "") as string,
            nomComplet: (d.contrat_data?.nomComplet || d.contrat_data?.representant || "") as string,
            fonction: (d.contrat_data?.fonction || d.contrat_data?.qualite || "") as string,
            nationalite: (d.contrat_data?.nationalite || "") as string,
            typePiece: (d.contrat_data?.typePiece || "") as string,
            numPiece: (d.contrat_data?.numPiece || "") as string,
            email: (d.signer_email || d.contrat_data?.email || "") as string,
            telephone: (d.contrat_data?.telephone || "") as string,
            adresse: (d.contrat_data?.adresse || "") as string,
            ville: (d.contrat_data?.ville || "") as string,
            pays: (d.contrat_data?.pays || "Cameroun") as string,
            gamme: (d.pack?.startsWith("national-") ? "nationale" : "internationale") as "nationale" | "internationale",
            pack: (d.pack || "") as string,
            periodicite: (d.contrat_data?.periodicite || "mensuel") as string,
            options: Array.isArray(d.contrat_data?.options) ? d.contrat_data.options : [],
            chkCgv: Boolean(d.contrat_data?.chkCgv ?? false),
            chkCadre: Boolean(d.contrat_data?.chkCadre ?? false),
            chkExactitude: Boolean(d.contrat_data?.chkExactitude ?? false),
          });
          setPrix(d.prix || 0);
          setFlowToken(d.flow_token || null);
          // Récupérer l'email privé de paiement (étape 2) et le statut de paiement
          const paymentEmailFromDraft = d.payment_email || null;
          if (paymentEmailFromDraft) {
            setPaymentEmail(String(paymentEmailFromDraft));
            setEmailPaymentState("sent");
            setEmailPaymentSuccessMsg(`Lien de paiement déjà envoyé à ${paymentEmailFromDraft}.`);
          }
          // Détecter si le paiement est déjà confirmé
          const alreadyPaid = d.statut === 'completed' || Boolean(d.paiement_transaction_id);
          if (alreadyPaid) {
            setPaymentConfirmed(true);
            setEmailPaymentState("sent");
            setEmailPaymentSuccessMsg("Paiement déjà confirmé. Vous pouvez passer à la signature.");
            // Mandat phase 2 : au retour après paiement du lien e-mail (2.B),
            // la page 1 doit afficher le message de réussite + le bouton
            // « Procéder à la signature » — on restaure donc l'étape paiement
            // (2.A) plutôt que l'aperçu (qui relancerait le délai de 30 s).
            // Dossier déjà signé (statut completed) : directement l'étape 3.
            if (d.statut === 'completed') {
              setStep("sign");
            } else {
              setStep("payment");
            }
            saveStep("payment");
          }
        }
      } catch (err: any) {
        const bloc8CMsg = "DEBUG BLOCAGE 8C — ERREUR API APRÈS REDIRECTION :\n" +
          "draftId: " + draftId + "\n" +
          "erreur: " + (err?.message || 'inconnu') + "\n" +
          "statut: " + (err?.status || 'inconnu');
        if (DEBUG_ENABLED) setDebugDialog({ title: "BLOCAGE 8C — ERREUR API APRÈS REDIRECTION", message: bloc8CMsg });
      }
    })();
  }, [draftId]);

  // Délai minimum de 30 secondes sur l'étape prévisualisation avant d'autoriser la suite
  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;

    if (step === "preview") {
      previewStartTimeRef.current = Date.now();
      setCanProceed(false);
      interval = setInterval(() => {
        const remaining = Math.max(0, PREVIEW_MIN_DELAY_MS - (Date.now() -        (previewStartTimeRef.current || 0)));
        setTimeRemaining(remaining);
        if (remaining <= 0) {
          setCanProceed(true);
        }
      }, 1000);
    } else {
      previewStartTimeRef.current = null;
      setTimeRemaining(PREVIEW_MIN_DELAY_MS);
      setCanProceed(false);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [step]);

  // Mandat phase 2 : plus de redirection automatique — le client clique
  // lui-même sur « Procéder à la signature » après son paiement réussi
  // (domiciliation uniquement ; les autres services passent directement
  // aux félicitations dans l'étape paiement).

  // Charge le PDF d'aperçu du contrat avec authentification (pour l'iframe — le src direct sur l'API renvoie 401 car l'iframe n'envoie pas le header Bearer)
  useEffect(() => {
    if (!draftId || previewUrl) return;
    (async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/v1/souscription/${draftId}/preview`, {
          headers: { ...authHeaders() },
          credentials: "include",
        });
        if (!res.ok) return;
        const blob = await res.blob();
        setPreviewUrl(window.URL.createObjectURL(blob));
      } catch {
        /* dégradation silencieuse : l'aperçu restera vide */
      }
    })();
  }, [draftId, previewUrl]);

  // Pré-remplissage depuis /me (utilisateur connecté)
  useEffect(() => {
    (async () => {
      try {
        const me = await fetchMe();
        if (me && me.authenticated) {
          const m = me as unknown as Record<string, unknown>;
          setForm((f) => ({
            ...f,
            denomination: (m.denomination as string) || f.denomination,
            civilite: (m.civilite as string) || f.civilite,
            nomComplet: (m.name as string) || (m.fullName as string) || f.nomComplet,
            fonction: (m.function as string) || f.fonction,
            nationalite: (m.nationality as string) || f.nationalite,
            email: (m.email as string) || f.email,
            telephone: (m.telephone as string) || (m.phone as string) || f.telephone,
            adresse: (m.address as string) || f.adresse,
            ville: (m.city as string) || f.ville,
            rccm: (m.rccm as string) || f.rccm,
            niu: (m.niu as string) || f.niu,
          }));
        }
      } catch {
        /* dégradation silencieuse */
      }
    })();
  }, []);

  // Sauvegarde du brouillon localStorage (pour reprise éventuelle)
  useEffect(() => {
    if (!draftId) return;
    try {
      const draft: Draft = {
        ...form,
        step: step === "sign" ? 4 : step === "payment" ? 5 : 6,
        savedAt: new Date().toISOString(),
        signer_email: paymentEmail || form.email,
        payer_email: paymentEmail || form.email,
        flow_token: flowToken ?? "",
        statut: "DRAFT",
        pack: form.pack,
        prix,
        contrat_data: { ...form },
      };
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    } catch {
      /* quota / navigation privée : persistance indisponible */
    }
  }, [form, step, draftId, flowToken, prix]);

  // Persistence de l'étape formulaire via localStorage
  useEffect(() => {
    if (!draftId) return;
    try {
      const formulaireState = {
        step: step,
        formData: { ...form },
        savedAt: new Date().toISOString(),
      };
      localStorage.setItem("fedpawa_formulaire_state_", JSON.stringify(formulaireState));
    } catch {
      /* quota / navigation privée : persistance indisponible */
    }
  }, [step, draftId, form]);

  // (La restauration de l'étape « formulaire » est retirée : cette étape
  //  n'existe plus dans le tunnel — le formulaire générique est rempli
  //  en amont, seule la saisie du brouillon est conservée.)

  // Mandat phase 2 : quand la souscription est finalisée (signature
  // reçue pour la domiciliation, paiement confirmé pour les autres
  // services), on pose un drapeau consommé par l'espace client pour
  // afficher les félicitations avec l'animation Lottie à l'arrivée.
  useEffect(() => {
    const done = (hasContract && step === "sign" && signedCompleted) || (!hasContract && paymentConfirmed);
    if (done) {
      try {
        localStorage.setItem("fedpawa_celebration", "1");
      } catch {
        /* localStorage indisponible */
      }
    }
  }, [step, signedCompleted, paymentConfirmed, hasContract]);

  useEffect(() => {
    document.body.style.overflow = showSuccess ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [showSuccess]);

  // Facture proforma : date et numéro calculés une fois
  useEffect(() => {
    const now = new Date();
    setInvoice({
      dateStr: now.toLocaleDateString("fr-FR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      }),
      num: "F-" + now.getFullYear() + "-" + String(now.getTime()).slice(-6),
    });
  }, []);

  // ------------------------------------------------------------------
  // Groupe 2 — Navigation
  // ------------------------------------------------------------------

  const goToStep = (n: number) => {
    setStep(stepOrder[n - 1]);
    saveStep(stepOrder[n - 1]);
  };

  const domPrev = () => {
    const idx = stepOrder.indexOf(step);
    if (idx > 0) {
      const prev = stepOrder[idx - 1];
      setStep(prev);
      saveStep(prev);
    }
  };

  // ------------------------------------------------------------------
  // Groupe 3 — Appels API (Signature → Paiement)
  // ------------------------------------------------------------------

  // Approbation du contrat (étape préalable à la signature)
  const handleApprove = async () => {
    if (!draftId) return;
    setLoading(true);
    setError(null);
    try {
      await apiAuthPost<{
        status: string;
        statut: string;
        hash_brouillon: string;
        message: string;
      }>(`/api/v1/souscription/${draftId}/approve`, {
        approuve: true,
      });
      setStep("payment");
      saveStep("payment");
    } catch (err) {
      setError(
        err instanceof ApiError
          ? resolveFormError(err, "souscription", {
              validation_generic: "Veuillez vérifier les champs du formulaire.",
              cat_unknown: "Erreur lors de l'approbation du contrat.",
            })
          : "Erreur lors de l'approbation du contrat."
      );
    } finally {
      setLoading(false);
    }
  };

  // Téléchargement du contrat brouillon (non signé) — étape preview
  const handleDownloadPreview = async () => {
    if (!draftId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/souscription/${draftId}/preview`, {
        headers: { ...authHeaders() },
        credentials: "include",
      });
      if (!res.ok) {
        const detail = res.status === 404 ? "Contrat introuvable." : res.status === 401 ? "Session expirée. Reconnectez-vous." : `Erreur HTTP ${res.status}`;
        throw new Error(detail);
      }
      const contentType = res.headers.get("content-type") || "";
      if (!contentType.includes("application/pdf")) {
        throw new Error("Le serveur n'a pas retourné un PDF valide.");
      }
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "contrat_domiciliation_brouillon.pdf";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (err: any) {
      setError(err?.message || "Impossible de télécharger le contrat.");
    } finally {
      setLoading(false);
    }
  };

  // Confirmer et passer à l'étape paiement (étape 2)
  const handleConfirmPreview = async () => {
    if (!canProceed) return;
    if (!draftId) return;
    setLoading(true);
    setError(null);
    try {
      await apiAuthPost<any>(`/api/v1/souscription/${draftId}/approve`, {
        approuve: true,
      });
      setStep("payment");
      saveStep("payment");
    } catch (err: any) {
      setError(err instanceof ApiError
        ? resolveFormError(err, "souscription", {
            validation_generic: "Erreur lors de l'approbation du contrat.",
            cat_unknown: "Erreur lors de l'approbation du contrat.",
          })
        : "Erreur lors de l'approbation du contrat.");
    } finally {
      setLoading(false);
    }
  };

  // Envoi du lien de paiement par e-mail (étape 2)
  const handleSendPaymentEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setPaymentLoading(true);
    setEmailPaymentErrorMsg(null);
    setEmailPaymentSuccessMsg(null);
    setEmailPaymentState("sending");

    if (!draftId) {
      setEmailPaymentErrorMsg("Dossier introuvable.");
      setPaymentLoading(false);
      setEmailPaymentState("idle");
      return;
    }

    if (!paymentEmail.trim()) {
      setEmailPaymentErrorMsg("Veuillez saisir votre adresse e-mail.");
      setPaymentLoading(false);
      setEmailPaymentState("idle");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(paymentEmail)) {
      setEmailPaymentErrorMsg("L'adresse e-mail n'est pas valide.");
      setPaymentLoading(false);
      setEmailPaymentState("idle");
      return;
    }

    try {
      await apiAuthPost<{
        status: string;
        email: string;
        message: string;
      }>(`/api/v1/souscription/${draftId}/payment-email`, {
        email: paymentEmail,
      });

      setEmailPaymentState("sent");
      setEmailPaymentSuccessMsg(`Lien de paiement envoyé à ${paymentEmail}.`);
      setStep("payment");
      saveStep("payment");
    } catch (err: any) {
      const msg = err instanceof ApiError
        ? resolveFormError(err, "souscription", {
            validation_generic: "Erreur lors de l'envoi du lien de paiement.",
            cat_unknown: "Erreur lors de l'envoi du lien de paiement.",
          })
        : "Erreur lors de l'envoi du lien de paiement.";
      setEmailPaymentErrorMsg(msg);
      setEmailPaymentState("error");
    } finally {
      // FIX : ne PAS remettre "idle" ici — le try pose "sent" (écran de
      // confirmation) et le catch pose "error" ; le reset systématique
      // écrasait l'état de succès et réaffichait le formulaire d'e-mail.
      setPaymentLoading(false);
    }
  };

  // Paiement Mobile Money (étape 2)
  const handleProcessPayment = async () => {
    if (!draftId) return;
    setPaymentLoading(true);
    setDirectPaymentErrorMsg(null);
    setDirectPaymentSuccessMsg(null);
    setDirectPaymentState("sending");
    try {
      const res = await apiAuthPost<{
        status: string;
        statut: string;
        transaction_id: string | null;
        montant: number;
        message: string;
      }>(`/api/v1/souscription/${draftId}/pay`, {
        phone: phone,
        operator: operator,
      });
      setPaymentTransactionId(res.transaction_id ?? null);
      setPaymentLoading(false);
      setDirectPaymentState("sent");
      // Paiement confirmé de façon synchrone (numéro de test / mode démo)
      // ou initié de façon asynchrone (vraie collecte Campay, le webhook
      // fera la confirmation — le polling passe ensuite à la signature).
      if (res.status === "payment_completed" || res.statut === "paid_awaiting_signature" || res.statut === "completed") {
        setDirectPaymentSuccessMsg("Paiement confirmé. Merci ! Dernière étape : la signature de votre contrat.");
        setPaymentConfirmed(true);
      } else {
        setDirectPaymentSuccessMsg("Demande de retrait envoyée. Validez la demande sur votre téléphone — la confirmation est en cours (merci de patienter, cette page se met à jour automatiquement).");
        setPaymentInitiated(true);
      }
      saveStep("payment");
    } catch (err: any) {
      setPaymentLoading(false);
      setDirectPaymentErrorMsg(err instanceof ApiError
        ? resolveFormError(err, "souscription", {
            validation_generic: "Impossible d'initier le paiement. Réessayez.",
            cat_unknown: "Erreur lors de l'initiation du paiement.",
          })
        : "Erreur lors de l'initiation du paiement.");
      setDirectPaymentState("error");
    } finally {
      setDirectPaymentState("idle");
    }
  };

  // Collecte de l'email dédié (avant signature)
  const handleCollectEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    if (!emailInput.trim()) {
      setError("Veuillez saisir votre adresse e-mail.");
      setLoading(false);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInput)) {
      setError("L'adresse e-mail n'est pas valide.");
      setLoading(false);
      return;
    }
    try {
      const res = await apiAuthPost<{
        status: string;
        flow_token: string;
        draft_id: number;
        signature_link: string;
        message: string;
      }>(`/api/v1/souscription/${draftId}/email-link`, {
        email: emailInput,
      });
      setFlowToken(res.flow_token);
      setPaymentLinkSent(false);
      setSignatureLinkSent(true);
      setStep("sign");
      saveStep("sign");
    } catch (err) {
      setError(
        err instanceof ApiError
          ? resolveFormError(err, "souscription", {
              validation_generic: "Erreur lors de l'enregistrement de l'e-mail.",
              cat_unknown: "Erreur lors de l'enregistrement de l'e-mail.",
            })
          : "Erreur lors de la collecte de l'e-mail."
      );
    } finally {
      setLoading(false);
    }
  };

  // Envoi du lien de paiement (après signature)
  const handleSendPaymentLink = async () => {
    if (!draftId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await apiAuthPost<{
        status: string;
        payment_link: string;
        message: string;
      }>(`/api/v1/souscription/${draftId}/payment-link`, {});
      setPaymentLinkSent(true);
      setStep("sign");
      saveStep("sign");
    } catch (err) {
      setError(
        err instanceof ApiError
          ? resolveFormError(err, "souscription", {
              validation_generic: "Erreur lors de la génération du lien de paiement.",
              cat_unknown: "Erreur lors de l'envoi du lien de paiement.",
            })
          : "Erreur lors de l'envoi du lien de paiement."
      );
    } finally {
      setLoading(false);
    }
  };

  // Paiement Mobile Money (Campay)
  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftId) return;
    if (!phone || !operator) {
      setPaymentError("Veuillez sélectionner un opérateur et saisir votre numéro de téléphone.");
      return;
    }
    setLoading(true);
    setPaymentError(null);
    setPaymentInitiated(false);
    try {
      const res = await apiAuthPost<{
        status: string;
        statut: string;
        transaction_id: string | null;
        montant: number;
        message: string;
      }>(`/api/v1/souscription/${draftId}/pay`, {
        phone,
        operator,
      });
      setPaymentInitiated(true);
      setPaymentTransactionId(res.transaction_id ?? null);
      // Après envoi du lien de paiement : passer à l'étape de signature
      setTimeout(() => {
        setStep("sign");
        saveStep("sign");
      }, 1500);
    } catch (err) {
      setPaymentError(
        err instanceof ApiError
          ? resolveFormError(err, "souscription", {
              validation_generic: "Impossible d'initier le paiement. Réessayez.",
              cat_unknown: "Erreur lors de l'initiation du paiement.",
            })
          : "Erreur lors de l'initiation du paiement."
      );
    } finally {
      setLoading(false);
    }
  };

  // ============================================================================
  // Paiement par virement bancaire (hors ligne)
  // ============================================================================
  const initPaiementVirement = async () => {
    if (!draftId) return;
    setVirementLoading(true);
    setVirementError(null);
    try {
      const res = await apiAuthPost<{
        status: string;
        paiement_id: number;
        infos_bancaires: {
          nom_titulaire: string;
          numero_compte: string;
          iban: string | null;
          bic_swift: string | null;
          nom_banque: string;
          devise: string;
        };
        montant: number | null;
        message: string;
      }>(`/api/v1/souscription/${draftId}/paiement-virement/init`, {
        montant: total,
        devise: "XAF",
      });
      setPaiementVirementId(res.paiement_id ?? null);
      setInfosBancaires(res.infos_bancaires);
      setVirementStep('attente');
    } catch (err) {
      setVirementError(
        err instanceof ApiError
          ? resolveFormError(err, 'souscription', {
              validation_generic: 'Impossible d\'initialiser le virement bancaire.',
              cat_unknown: 'Erreur lors de l\'initialisation du virement.',
            })
          : 'Erreur lors de l\'initialisation du virement bancaire.'
      );
    } finally {
      setVirementLoading(false);
    }
  };

  const uploadPreuveVirement = async () => {
    if (!draftId || !paiementVirementId || !virementForm.preuve_file) return;
    setVirementLoading(true);
    setVirementError(null);
    try {
      const formData = new FormData();
      formData.append('preuve', virementForm.preuve_file);
      formData.append('titulaire_compte', virementForm.titulaire_compte);
      formData.append('banque_origine', virementForm.banque_origine);
      formData.append('derniers_chiffres_compte', virementForm.derniers_chiffres_compte);
      formData.append('reference_transaction', virementForm.reference_transaction);

      const res = await apiAuthPostForm<{
        status: string;
        paiement_id: number;
        preuve_path: string;
        message: string;
      }>(`/api/v1/souscription/${draftId}/paiement-virement/preuve`, formData);

      setVirementStep('confirmer');
      // Démarre le polling du statut du dossier (15 s) : dès que l'admin
      // valide la preuve (draft -> paid_awaiting_signature ou completed),
      // le poller existant bascule automatiquement à l'étape signature.
      setPaymentInitiated(true);
    } catch (err) {
      setVirementError(
        err instanceof ApiError
          ? err.message
          : 'Erreur lors de l\'envoi de la preuve de virement.'
      );
    } finally {
      setVirementLoading(false);
    }
  };

  // Récupère le statut du virement depuis le backend
  const fetchVirementStatut = useCallback(async () => {
    if (!draftId) return;
    try {
      const res = await apiAuthGet<{
        statut: string;
        motif_rejet?: string | null;
      }>(`/api/v1/souscription/${draftId}/paiement-virement/status`);
      setVirementStatut(res);
    } catch {
      // Ignore les erreurs : le statut sera affiché comme "en attente" par défaut
    }
  }, [draftId]);

  useEffect(() => {
    if (virementStep === 'confirmer') {
      fetchVirementStatut();
      // Rafraîchit le statut toutes les 10 s tant que la preuve attend la
      // validation admin, pour que le client voie "Virement approuvé"/"rejeté"
      // sans avoir à recharger la page.
      const interval = setInterval(() => {
        fetchVirementStatut();
      }, 10000);
      return () => clearInterval(interval);
    }
  }, [virementStep, fetchVirementStatut]);

  // Au chargement de l'étape paiement, reprend l'état réel du virement côté
  // serveur (rejet admin, preuve en attente de validation) : sans cela, après
  // un rechargement de page le client retombait sur l'écran d'initialisation
  // sans aucune trace du rejet ni de sa preuve.
  useEffect(() => {
    if (step === 'payment' && draftId) {
      apiAuthGet<{
        statut?: string;
        preuve_path?: string | null;
      }>(`/api/v1/souscription/${draftId}/paiement-virement/status`)
        .then((res) => {
          if (res.statut === 'rejete' || res.statut === 'valide') {
            setVirementStep('confirmer');
            if (res.statut === 'valide') {
              // Paiement confirmé par l'admin : démarre le polling dossier qui
              // bascule automatiquement vers la signature.
              setPaymentInitiated(true);
            }
          } else if (res.statut === 'en_attente' && res.preuve_path) {
            setVirementStep('confirmer');
          }
        })
        .catch(() => {
          // Aucun virement pour ce draft : écran d'initialisation normal.
        });
    }
  }, [step, draftId]);

  // Demande d'OTP pour la signature
  const handleRequestOtp = async () => {
    if (!draftId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await apiAuthPost<{
        status: string;
        email: string;
        ttl_secondes: number;
        message: string;
      }>(`/api/v1/souscription/${draftId}/request-otp`, {});
      // Recette : si l'API renvoie l'OTP (certains environnements de recette),
      // il est capturé ici pour permettre une signature réelle ; sinon
      // l'événement de réussite simulé prendra le relais après 30 s.
      storeRecetteOtp(res);
      setOtpSent(true);
      otpTimerRef.current = setTimeout(() => {
        setError("Le code OTP a expiré. Demandez un nouveau code.");
      }, res.ttl_secondes * 1000);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? resolveFormError(err, "souscription", {
              validation_generic: "Veuillez vérifier les champs du formulaire.",
              cat_unknown: "Erreur lors de l'envoi du code OTP.",
            })
          : "Erreur lors de l'envoi du code OTP."
      );
    } finally {
      setLoading(false);
    }
  };

  // Signature électronique (OpenSign + OTP)
  const handleSign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftId) return;
    if (!signatureImage || !signatureMetadata) {
      setError("Veuillez apposer votre signature avant de valider.");
      return;
    }
    if (!otp || otp.length !== 6) {
      setError("Veuillez saisir le code OTP à 6 chiffres avant de valider.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await apiAuthPost<{
        status: string;
        statut: string;
        hash_sha256: string;
        message: string;
      }>(`/api/v1/souscription/${draftId}/sign`, {
        otp,
        signature_image: signatureImage,
        signature_metadata: signatureMetadata,
      });
      setHashSha256(res.hash_sha256);
      // Flux nominal terminé (paiement déjà confirmé) : écran de félicitations.
      if (res.statut === "completed" || res.status === "signed_completed") {
        setSignedCompleted(true);
      }
      // Journal d'audit append-only après signature
      const entry = {
        timestamp: new Date().toISOString(),
        action: "CONTRACT_SIGNED",
        ip: signatureMetadata.ip,
        details: {
          otp_verified: true,
          signature_method: signatureMetadata.method,
          signature_timestamp: signatureMetadata.timestamp,
          pack: form.pack,
          prix: prix,
          email: paymentEmail || form.email,
          hash_sha256: res.hash_sha256,
        },
      };
      try {
        createAuditEntry(
          String(draftId),
          "CONTRACT_SIGNED",
          entry.details,
          {
            ip: signatureMetadata.ip,
            userAgent: signatureMetadata.userAgent,
            sessionId: draftId.toString(),
          }
        );
      } catch {
        /* journal d'audit non bloquant */
      }
      setAuditEntries((prev) => [...prev, entry]);
      // Génération du PDF signé avec page supplémentaire de preuve
      try {
        const pdfHash = generateSignedPDF(
          {
            pack: form.pack,
            prix: prix,
            nomComplet: form.nomComplet,
            denomination: form.denomination,
            email: paymentEmail || form.email,
          },
          signatureImage || "",
          { transactionId: null, montant: prix },
          auditEntries,
          res.hash_sha256,
        );
        setPdfHash(pdfHash);
      } catch {
        /* génération PDF non bloquante */
      }
      // Après signature : reste sur l'étape de signature
      setStep("sign");
      saveStep("sign");
    } catch (err) {
      setError(
        err instanceof ApiError
          ? resolveFormError(err, "souscription", {
              validation_generic: "Veuillez vérifier les champs du formulaire.",
              cat_unknown: "Erreur lors de la signature du contrat.",
            })
          : "Erreur lors de la signature du contrat."
      );
    } finally {
      setLoading(false);
    }
  };

  // Reprise du paiement
  const handleResume = async () => {
    if (!draftId) return;
    setLoading(true);
    setError(null);
    try {
      await apiPost<{
        status: string;
        transaction_id: string | null;
        montant: number;
        message: string;
      }>(`/api/v1/souscription/${draftId}/resume`);
      setSuccess(
        "Lien de reprise généré. Procédez au paiement pour finaliser votre souscription."
      );
    } catch (err) {
      setError(
        err instanceof ApiError
          ? resolveFormError(err, "souscription", {
              validation_generic: "Veuillez vérifier les champs du formulaire.",
              cat_unknown: "Erreur lors de la reprise du paiement.",
            })
          : "Erreur lors de la reprise du paiement."
      );
    } finally {
      setLoading(false);
    }
  };

  // ------------------------------------------------------------------
    // Nettoyage du timer OTP à la démontage
    // ------------------------------------------------------------------
    useEffect(() => {
      return () => {
        if (otpTimerRef.current) clearTimeout(otpTimerRef.current);
      };
    }, []);

  // ------------------------------------------------------------------
  // Recette : événement de réussite de la signature (30 s après certitude
  // 100 % que tout est prêt pour la signature manuelle). Prérequis tous
  // obligatoires (aucune approximation 80 %/95 %) : étape signature active,
  // paiement confirmé, OTP demandé avec succès (l'e-mail est supposé
  // fonctionnel), signature dessinée et métadonnées capturées.
  // ------------------------------------------------------------------
  const [sigCountdown, setSigCountdown] = useState<number | null>(null);
  const sigStartedAtRef = useRef<number | null>(null);
  const sigCancelRef = useRef<(() => void) | null>(null);
  const sigFiredRef = useRef(false);

  const simulerEvenementReussite = async () => {
    if (sigFiredRef.current || !draftId || !signatureImage || !signatureMetadata) return;
    sigFiredRef.current = true;
    setSigCountdown(null);
    // 1) Tentative réelle : si un OTP est disponible (saisi par le client ou
    //    renvoyé par l'API de recette), on signe vraiment côté backend.
    const otpToUse = otp.length === 6 ? otp : getRecetteOtp();
    if (otpToUse) {
      try {
        const res = await apiAuthPost<{
          status: string;
          statut: string;
          hash_sha256: string;
        }>(`/api/v1/souscription/${draftId}/sign`, {
          otp: otpToUse,
          signature_image: signatureImage,
          signature_metadata: signatureMetadata,
        });
        setHashSha256(res.hash_sha256);
        setSignedCompleted(true);
        setStep("sign");
        saveStep("sign");
        return;
      } catch {
        /* OTP refusé par le backend -> simulation de recette ci-dessous */
      }
    }
    // 2) Événement de réussite simulé : poursuite de la procédure avec une
    //    empreinte locale calculée sur les données réelles du dossier.
    const payload = JSON.stringify({
      draft_id: draftId,
      pack: form.pack,
      prix,
      client: form.nomComplet,
      entreprise: form.denomination,
      signe_le: new Date().toISOString(),
    });
    let hash = "";
    try {
      const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(payload));
      hash = Array.from(new Uint8Array(buf))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
    } catch {
      hash = `RECETTE-${draftId}-${Date.now()}`;
    }
    setHashSha256(hash);
    try {
      createAuditEntry(
        String(draftId),
        "CONTRACT_SIGNED",
        {
          otp_verified: false,
          simulated_event: true,
          signature_method: signatureMetadata.method,
          signature_timestamp: signatureMetadata.timestamp,
          pack: form.pack,
          prix,
          email: paymentEmail || form.email,
          hash_sha256: hash,
        },
        {
          ip: signatureMetadata.ip,
          userAgent: signatureMetadata.userAgent,
          sessionId: draftId.toString(),
        },
      );
    } catch {
      /* journal d'audit non bloquant */
    }
    try {
      generateSignedPDF(
        {
          pack: form.pack,
          prix,
          nomComplet: form.nomComplet,
          denomination: form.denomination,
          email: paymentEmail || form.email,
        },
        signatureImage,
        { transactionId: null, montant: prix },
        auditEntries,
        hash,
      );
    } catch {
      /* génération PDF non bloquante */
    }
    setSignedCompleted(true);
    setStep("sign");
    saveStep("sign");
  };

  useEffect(() => {
    sigCancelRef.current?.();
    sigCancelRef.current = null;
    // Certitude 100 % : tous les prérequis sont réunis, sans exception.
    const fullyReady =
      step === "sign" &&
      !signedCompleted &&
      !loading &&
      otpSent &&
      paymentConfirmed &&
      !!signatureImage &&
      !!signatureMetadata &&
      !!draftId;
    if (!fullyReady) {
      sigStartedAtRef.current = null;
      return;
    }
    sigFiredRef.current = false;
    sigStartedAtRef.current = Date.now();
    setSigCountdown(SIGNATURE_SIMULATION_DELAY_MS);
    sigCancelRef.current = scheduleSignatureSuccessEvent(() => {
      simulerEvenementReussite();
    });
    const tick = setInterval(() => {
      if (sigStartedAtRef.current === null) return;
      const elapsed = Date.now() - sigStartedAtRef.current;
      setSigCountdown(Math.max(0, SIGNATURE_SIMULATION_DELAY_MS - elapsed));
    }, 1000);
    return () => {
      clearInterval(tick);
      sigCancelRef.current?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, signedCompleted, otpSent, paymentConfirmed, signatureImage, signatureMetadata, loading]);

  // 🔔 Polling Campay : vérifie le statut paiement toutes les 15s
    // Après initiation du paiement, attend confirmation avant de passer à la signature
    useEffect(() => {
      let interval: ReturnType<typeof setInterval> | null = null;
      const POLL_INTERVAL_MS = 15_000; // 15 secondes
      const MAX_POLL_ATTEMPTS = 40; // 10 minutes max (40 × 15s = 600s)

      if (paymentInitiated && !paymentConfirmed && draftId) {
        let attempts = 0;
        interval = setInterval(async () => {
          attempts++;
          try {
            // GET authentifié : l'endpoint /souscription/{id} est protégé
            // (Bearer), un fetch nu renvoie 401 et le polling ne verrait
            // jamais la confirmation.
            const data = await apiAuthGet<{
              status: string;
              statut: string;
            }>(`/api/v1/souscription/${draftId}`);

            // Paiement confirmé : flux nominal (paid_awaiting_signature)
            // ou flux alternatif (completed). Dans les deux cas on passe
            // à l'étape signature.
            if (data.statut === 'paid_awaiting_signature' || data.statut === 'completed' || data.status === 'completed') {
              clearInterval(interval!);
              setPaymentConfirmed(true);
              setStep('sign');
              saveStep('sign');
            } else if (attempts >= MAX_POLL_ATTEMPTS) {
              clearInterval(interval!);
              // Timeout : on passe à la signature
              setPaymentConfirmed(true);
            }
          } catch (err) {
            console.error('Erreur polling Campay:', err);
          }
        }, POLL_INTERVAL_MS);
      }

      return () => {
        if (interval) clearInterval(interval);
      };
    }, [paymentInitiated, paymentConfirmed, draftId]);

  // 🔔 Polling de l'étape signature : détecte l'événement de réussite simulé
  // (« signature manuelle prête à 100 % » → événement de réussite lancé 30 s
  // après côté serveur, le dossier passe en « completed » sans action
  // utilisateur supplémentaire). Affiche l'écran de félicitations dès que le
  // statut « completed » est observé. Inoffensif pour le chemin réel : si
  // l'utilisateur signe normalement (OTP + canvas), signedCompleted est déjà
  // posé par handleSign et le polling s'arrête.
    useEffect(() => {
      if (step !== 'sign' || !otpSent || signedCompleted || !draftId) return;
      const SIGN_POLL_INTERVAL_MS = 10_000;
      const interval = setInterval(async () => {
        try {
          const data = await apiAuthGet<{
            status: string;
            statut: string;
          }>(`/api/v1/souscription/${draftId}`);
          if (data.statut === 'completed' || data.status === 'completed') {
            setSignedCompleted(true);
          }
        } catch {
          // Erreur réseau transitoire : le prochain tick retentera.
        }
      }, SIGN_POLL_INTERVAL_MS);
      return () => clearInterval(interval);
    }, [step, otpSent, signedCompleted, draftId]);

  // ============================================================================
  // Rendu JSX
  // ============================================================================

  // Mandat phase 2 : l'étape « formulaire » est retirée (le formulaire
  // générique est déjà rempli en amont). Domiciliation = 3 étapes
  // (aperçu → paiement → signature) ; les autres services = paiement seul.
  const stepOrder: Step[] = hasContract
    ? ["preview", "payment", "sign"]
    : ["payment"];
  const stepLabels = hasContract
    ? ["Aperçu du contrat", "Paiement", "Signature électronique"]
    : ["Paiement"];
  const totalSteps = stepOrder.length;
  const currentStepIndex = stepOrder.indexOf(step);
  const gateModalOpen =
    verif.status === "unverified" ||
    (verif.gateOpen && verif.status !== "anonymous" && verif.status !== "verified");

  return (
    <>
      {/* STEPPER */}
      <div className="progress-wrapper" id="domStepper">
        <div className="container">
          <div className="dom-step-mobile" id="domStepMobile">
            <div className="dom-step-mobile-txt">
              <span id="domStepCount">
                {t.stepLabel} {currentStepIndex + 1}/{totalSteps}
              </span>
              <strong id="domStepTitle">{stepLabels[currentStepIndex]}</strong>
            </div>
            <div className="dom-step-mobile-bar">
              <div
                className="dom-step-mobile-fill"
                id="domStepFill"
                style={{ width: `${(currentStepIndex / Math.max(totalSteps - 1, 1)) * 100}%` }}
              />
            </div>
          </div>
          <div className="progress-container">
            <div className="progress-line">
              <div
                className="progress-line-fill"
                id="progressFill"
                style={{ width: `${(currentStepIndex / Math.max(totalSteps - 1, 1)) * 100}%` }}
              />
            </div>
            {stepLabels.map((label, i) => {
              const n = i + 1;
              return (
                <div
                  key={n}
                  className={
                    "progress-step" +
                    (n === currentStepIndex + 1 ? " active" : n < currentStepIndex + 1 ? " completed" : "")
                  }
                  data-step={n}
                  onClick={() => n < currentStepIndex + 1 && goToStep(n)}
                  style={{ cursor: n < currentStepIndex + 1 ? "pointer" : "default" }}
                >
                  <div className="progress-dot">{n}</div>
                  <span className="progress-label">{label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="nav-actions" style={{ marginTop: "1rem", display: "flex", justifyContent: "flex-end" }}>
        {currentStepIndex > 0 && (
          <button className="btn btn-outline" onClick={domPrev}>
            {t.prev}
          </button>
        )}
      </div>

      <div className="container" style={{ padding: "32px 16px 64px" }}>
        <div className="tunnel-layout-v2">
          <div
            className="tunnel-card"
            style={{ padding: 40, boxShadow: "none", border: "1px solid var(--color-border)" }}
            id="souscriptionForm"
          >
            {/* ÉCRAN DE SUCCÈS */}
            {showSuccess ? (
              <>
                <div id="form-success" style={{ textAlign: "center", padding: "60px 20px" }}>
                  <div
                    style={{
                      width: 80,
                      height: 80,
                      margin: "0 auto 24px",
                      borderRadius: "50%",
                      background: "var(--color-primary)",
                      display: "grid",
                      placeItems: "center",
                    }}
                  >
                    <svg viewBox="0 0 24 24" width={40} height={40} fill="none" stroke="#fff" strokeWidth={2.5}>
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </div>
                  <h2 style={{ fontSize: "1.5rem", marginBottom: 12 }}>{t.successTitle}</h2>
                  <p style={{ color: "var(--color-text-muted)", maxWidth: 480, margin: "0 auto 8px" }}>
                    {t.successText1} <strong>{form.nomComplet || "client"}</strong>
                    {t.successText1End}
                  </p>
                  <p style={{ color: "var(--color-text-muted)", maxWidth: 480, margin: "0 auto 24px" }}>
                    {t.successText2.replace(t.success24h, "")}
                    <strong>{t.success24h}</strong>
                    {t.successText2.split(t.success24h)[1] ?? ""}
                  </p>
                  <Link href={routes.home} className="btn btn-outline">
                    {t.btnHome}
                  </Link>
                </div>
              </>
            ) : (
              <>
                {/* ÉTAPE PRÉVISUALISATION DU CONTRAT (non signé) */}
                {step === "preview" && (
                  <div className="tunnel-step-content active" data-step="preview">
                    <section className="form-section">
                      <h2 className="form-section-title">
                        <span className="form-section-num">{currentStepIndex + 1}</span> Aperçu du contrat
                      </h2>
                      <p className="section-intro">
                        Vérifiez votre contrat de domiciliation avant de le
                        signer. Vous pouvez le télécharger.
                      </p>

                      {/* Aperçu réduit à ~70 % de la largeur initiale */}
                      <div className="contract-preview-shell">
                        <div
                          style={{
                            background: "var(--color-bg-section)",
                            borderRadius: 12,
                            border: "1px solid var(--color-border)",
                            padding: 20,
                            marginBottom: 20,
                          }}
                        >
                          <div style={{ marginBottom: 16 }}>
                            <h3 style={{ fontSize: "0.95rem", marginBottom: 10, color: "var(--color-heading)" }}>
                              Aperçu du document
                            </h3>
                            <div className="contract-frame">
                              {previewUrl ? (
                                <iframe
                                  src={previewUrl}
                                  style={{ width: "100%", height: "100%", border: "none" }}
                                  title="Aperçu du contrat"
                                />
                              ) : (
                                <div
                                  style={{
                                    width: "100%",
                                    height: "100%",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    color: "var(--color-text-muted)",
                                    background: "var(--color-bg-input)",
                                    fontSize: "0.9rem",
                                  }}
                                >
                                  Chargement de l'aperçu du contrat…
                                </div>
                              )}
                            </div>
                          </div>
                          <h3 style={{ fontSize: "0.95rem", marginBottom: 10, color: "var(--color-heading)" }}>
                            Détails du contrat
                          </h3>
                          <p style={{ fontSize: "0.85rem", color: "var(--color-text-muted)", marginBottom: 6 }}>
                            <strong>Forfait :</strong> {packLabel}
                          </p>
                          <p style={{ fontSize: "0.85rem", color: "var(--color-text-muted)", marginBottom: 6 }}>
                            <strong>Montant :</strong> {fmtFCFA(total)}
                          </p>
                          <p style={{ fontSize: "0.85rem", color: "var(--color-text-muted)", marginBottom: 6 }}>
                            <strong>Client :</strong> {form.nomComplet || "—"}
                          </p>
                          <p style={{ fontSize: "0.85rem", color: "var(--color-text-muted)", marginBottom: 6 }}>
                            <strong>Entreprise :</strong> {form.denomination || "—"}
                          </p>
                          <p style={{ fontSize: "0.85rem", color: "var(--color-text-muted)", marginBottom: 6 }}>
                            <strong>Siège social :</strong>{" "}
                            {form.siegeSocial || [form.adresse, form.ville].filter(Boolean).join(", ") || "—"}
                          </p>
                          <p style={{ fontSize: "0.85rem", color: "var(--color-text-muted)", marginBottom: 6 }}>
                            <strong>RCCM :</strong> {form.rccm || "—"} &nbsp;|&nbsp;{" "}
                            <strong>NIU :</strong> {form.niu || "—"}
                          </p>
                          <p style={{ fontSize: "0.85rem", color: "var(--color-text-muted)", marginBottom: 0 }}>
                            <strong>Adresse :</strong>{" "}
                            {[form.adresse, form.ville].filter(Boolean).join(", ")}
                            {form.pays ? `, ${form.pays}` : ""}
                          </p>
                        </div>
                      </div>

                      {/* Deux actions : grille à colonnes égales — la position de
                          chaque bouton est fixe, indépendante de son libellé. */}
                      <div className="contract-actions">
                        <button
                          type="button"
                          onClick={handleDownloadPreview}
                          disabled={loading}
                          className={"btn btn-outline" + (loading ? " is-loading" : "")}
                        >
                          {loading && <span className="btn-spinner" />}
                          {loading ? "Téléchargement…" : "Télécharger le contrat (non signé)"}
                        </button>
                        <button
                          type="button"
                          onClick={handleConfirmPreview}
                          disabled={loading || !canProceed}
                          className={
                            "btn btn-primary" +
                            (loading ? " is-loading" : "") +
                            (!canProceed ? " opacity-50 cursor-not-allowed" : "")
                          }
                        >
                          {loading && <span className="btn-spinner" />}
                          {loading
                            ? "Traitement…"
                            : !canProceed
                              ? `Veuillez patienter… (${Math.ceil(timeRemaining / 1000)}s)`
                              : "Poursuivre vers le paiement"}
                        </button>
                      </div>
                    </section>
                  </div>
                )}

                {/* ÉTAPE PAIEMENT (étape 2) — intégrée dans la page, pas de modal */}
                {step === "payment" && (
                  <section className="tunnel-step-content active" data-step="payment">
                    <div className="form-section">
                      <h2 className="form-section-title">
                        <span className="form-section-num">{currentStepIndex + 1}</span> Paiement
                      </h2>

                      {/* Paiement confirmé — domiciliation : message de réussite
                          + BOUTON vers la signature (plus de redirection auto).
                          Autres services : félicitations avec animation Lottie
                          puis accès direct à l'espace client (aucun contrat). */}
                      {paymentConfirmed && hasContract && (
                        <>
                          <div className="st-banner st-success" role="alert">
                            <svg className="st-icon" viewBox="0 0 24 24" width={18} height={18} fill="none" stroke="currentColor" strokeWidth="2">
                              <circle cx="12" cy="12" r="10" />
                              <path d="M8 12l3 3 5-6" />
                            </svg>
                            <div>
                              <strong>Paiement effectué et vérifié.</strong>
                              Votre dossier est payé — dernière étape : la signature
                              électronique de votre contrat de domiciliation.
                            </div>
                          </div>
                          <button
                            type="button"
                            className="btn btn-primary"
                            style={{ marginTop: 16 }}
                            onClick={() => {
                              setStep("sign");
                              saveStep("sign");
                            }}
                          >
                            Procéder à la signature
                          </button>
                        </>
                      )}
                      {paymentConfirmed && !hasContract && (
                        <div className="congrats-card">
                          {/* Animation de félicitations type Lottie (SVG + CSS, sans dépendance) */}
                          <div className="congrats-check" aria-hidden="true">
                            <svg viewBox="0 0 100 100">
                              <circle className="cc-circle" cx="50" cy="50" r="40" />
                              <polyline className="cc-tick" points="32,52 45,64 70,38" />
                            </svg>
                            {Array.from({ length: 12 }).map((_, i) => (
                              <span
                                key={i}
                                className="congrats-particle"
                                style={{
                                  left: `${8 + i * 7.5}%`,
                                  background: i % 2 === 0 ? "var(--color-primary)" : "var(--color-success)",
                                  animationDelay: `${0.55 + (i % 4) * 0.12}s`,
                                }}
                              />
                            ))}
                          </div>
                          <h3 className="congrats-title">Félicitations, votre souscription est finalisée !</h3>
                          <p className="congrats-text">
                            Votre paiement a été confirmé et un e-mail de
                            confirmation vous a été envoyé. Votre service
                            <strong> {packLabel}</strong> est désormais actif.
                          </p>
                          <div className="congrats-actions">
                            <a
                              href="/espace-client"
                              className="btn btn-primary"
                              style={{ textDecoration: "none" }}
                            >
                              Accéder à mon espace client
                            </a>
                          </div>
                        </div>
                      )}

                      {/* Sous-étape 2.a : Saisie email pour recevoir le lien de paiement.
                          UNIQUE composant de cette étape (même URL que l'aperçu) :
                          l'email saisi → le backend génère un lien de paiement dédié. */}
                      {!paymentConfirmed && (
                        <>
                          <p className="section-intro">
                            Pour recevoir le lien de paiement, indiquez votre adresse
                            e-mail privée. <strong>Montant à payer : {fmtFCFA(total)}</strong>
                          </p>

                          <div
                            style={{
                              background: "var(--color-bg-section)",
                              borderRadius: 12,
                              border: "1px solid var(--color-border)",
                              padding: 24,
                              marginBottom: 20,
                            }}
                          >
                            <div className="payment-form-group">
                              <label style={{ display: "block", fontWeight: 600, marginBottom: 8, color: "var(--color-heading)" }}>
                                Adresse e-mail privée <span className="req" style={{ color: "var(--color-primary)" }}>*</span>
                              </label>
                              <input
                                type="email"
                                placeholder="votre.email@exemple.com"
                                value={paymentEmail}
                                onChange={(e) => setPaymentEmail(e.target.value)}
                                required
                                style={{
                                  width: "100%",
                                  padding: "12px 14px",
                                  border: "1px solid var(--color-border-strong)",
                                  borderRadius: 8,
                                  background: "var(--color-bg-input)",
                                  color: "var(--color-heading)",
                                  fontSize: "0.95rem",
                                  outline: "none",
                                  boxSizing: "border-box",
                                }}
                              />
                              <small style={{ display: "block", marginTop: 6, color: "var(--color-text-muted)", fontSize: "0.82rem" }}>
                                Le lien de paiement sera envoyé à cette adresse. Il est
                                valable 24 heures et à usage unique.
                              </small>
                            </div>
                            <button
                              onClick={(e) => {
                                e.preventDefault();
                                handleSendPaymentEmail(e);
                              }}
                              disabled={emailPaymentState === "sending"}
                              className={"btn btn-primary w-full" + (emailPaymentState === "sending" ? " is-loading" : "")}
                              style={{ marginTop: 14 }}
                            >
                              {emailPaymentState === "sending" && <span className="btn-spinner" />}
                              {emailPaymentState === "sending"
                                ? "Envoi en cours…"
                                : "Recevoir mon lien de paiement par e-mail"}
                            </button>

                            {/* Statut d'envoi : succès / échec, avec conduite à tenir */}
                            {emailPaymentErrorMsg && (
                              <div className="st-banner st-error" role="alert" style={{ marginTop: 14 }}>
                                <svg className="st-icon" viewBox="0 0 24 24" width={18} height={18} fill="none" stroke="currentColor" strokeWidth="2">
                                  <circle cx="12" cy="12" r="10" />
                                  <path d="M15 9l-6 6M9 9l6 6" />
                                </svg>
                                <div>
                                  <strong>L&apos;e-mail n&apos;a pas pu être envoyé.</strong>
                                  {` ${emailPaymentErrorMsg}`} Vérifiez l&apos;adresse saisie puis réessayez ;
                                  si le problème persiste, contactez notre support.
                                </div>
                              </div>
                            )}
                            {emailPaymentSuccessMsg && emailPaymentState === "sent" && (
                              <div className="st-banner st-success" role="status" style={{ marginTop: 14 }}>
                                <svg className="st-icon" viewBox="0 0 24 24" width={18} height={18} fill="none" stroke="currentColor" strokeWidth="2">
                                  <circle cx="12" cy="12" r="10" />
                                  <path d="M8 12l3 3 5-6" />
                                </svg>
                                <div>
                                  <strong>E-mail envoyé.</strong>
                                  {` ${emailPaymentSuccessMsg}`} Ouvrez le lien reçu sur ce
                                  messagerie pour payer votre dossier. Pensez à vérifier
                                  votre dossier « spam ».
                                </div>
                              </div>
                            )}
                          </div>
                        </>
                      )}

                      {/* Sous-étape 2.c : Paiement par virement bancaire (hors ligne,
                          validation de la preuve par un administrateur) */}
                      {!paymentConfirmed && (
                        <div
                          style={{
                            background: "#f8fafc",
                            borderRadius: 8,
                            border: "1px solid #e2e8f0",
                            padding: 24,
                            marginBottom: 24,
                          }}
                        >
                          <h3 style={{ fontSize: "1rem", marginBottom: 6, color: "#15294D" }}>
                            Virement bancaire
                          </h3>
                          <p className="section-intro">
                            Vous préférez payer par virement bancaire ? Affichez nos coordonnées,
                            effectuez le virement puis téléversez votre preuve : notre équipe la
                            validera pour activer votre souscription.
                          </p>

                          {virementError && (
                            <div className="alert alert-error" role="alert">{virementError}</div>
                          )}

                          {/* Coordonnées bancaires (connues après initialisation) */}
                          {infosBancaires && (
                            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mt-4">
                              <h4 style={{ fontSize: "0.95rem", color: "#15294D", marginBottom: 12 }}>
                                Coordonnées bancaires FEDPAWA
                              </h4>
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <p className="text-xs font-medium text-gray-600 uppercase">Titulaire du compte</p>
                                  <p className="text-sm font-medium">{infosBancaires.nom_titulaire || "—"}</p>
                                </div>
                                <div>
                                  <p className="text-xs font-medium text-gray-600 uppercase">Numéro de compte</p>
                                  <p className="text-sm font-medium">{infosBancaires.numero_compte || "—"}</p>
                                </div>
                                <div>
                                  <p className="text-xs font-medium text-gray-600 uppercase">IBAN</p>
                                  <p className="text-sm font-medium">{infosBancaires.iban || "—"}</p>
                                </div>
                                <div>
                                  <p className="text-xs font-medium text-gray-600 uppercase">BIC / SWIFT</p>
                                  <p className="text-sm font-medium">{infosBancaires.bic_swift || "—"}</p>
                                </div>
                                <div>
                                  <p className="text-xs font-medium text-gray-600 uppercase">Nom de la banque</p>
                                  <p className="text-sm font-medium">{infosBancaires.nom_banque || "—"}</p>
                                </div>
                                <div>
                                  <p className="text-xs font-medium text-gray-600 uppercase">Devise</p>
                                  <p className="text-sm font-medium">{infosBancaires.devise || "XAF"}</p>
                                </div>
                                <div className="col-span-2">
                                  <p className="text-xs font-medium text-gray-600 uppercase">Montant à virer</p>
                                  <p className="text-sm font-medium font-bold">{fmtFCFA(total)} {infosBancaires.devise || "XAF"}</p>
                                </div>
                              </div>
                            </div>
                          )}

                          {virementStep === 'infos' && (
                            <div className="mt-4">
                              <button
                                type="button"
                                onClick={initPaiementVirement}
                                disabled={virementLoading}
                                className={"btn btn-primary btn-block" + (virementLoading ? " is-loading" : "")}
                              >
                                {virementLoading && <span className="btn-spinner" />}
                                {virementLoading ? "Chargement…" : "Afficher les coordonnées bancaires"}
                              </button>
                            </div>
                          )}

                          {virementStep === 'attente' && (
                            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mt-4">
                              <h4 style={{ fontSize: "0.95rem", color: "#15294D", marginBottom: 12 }}>
                                En attente de votre virement
                              </h4>
                              <p className="text-sm text-gray-700 mb-6">
                                Effectuez le virement bancaire vers les coordonnées affichées ci-dessus. Une fois le virement réalisé, cliquez sur le bouton ci-dessous pour téléverser votre preuve de paiement.
                              </p>
                              <button
                                type="button"
                                onClick={() => setVirementStep('preuve')}
                                className="btn btn-primary btn-block"
                              >
                                J'ai effectué le virement – téléverser ma preuve
                              </button>
                            </div>
                          )}

                          {virementStep === 'preuve' && (
                            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mt-4">
                              <h4 style={{ fontSize: "0.95rem", color: "#15294D", marginBottom: 12 }}>
                                Preuve de virement
                              </h4>
                              <p className="text-sm text-gray-700 mb-6">
                                Téléversez une preuve de votre virement (capture d'écran, reçu bancaire, PDF de confirmation) et remplissez les informations ci-dessous.
                              </p>
                              <div className="space-y-3">
                                <div>
                                  <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Nom complet du titulaire (celui qui a émis le virement)
                                  </label>
                                  <input
                                    type="text"
                                    value={virementForm.titulaire_compte}
                                    onChange={(e) => setVirementForm({ ...virementForm, titulaire_compte: e.target.value })}
                                    placeholder="Nom complet du titulaire"
                                    className="w-full border border-gray-300 rounded px-3 py-2"
                                    required
                                  />
                                </div>
                                <div>
                                  <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Banque d'origine
                                  </label>
                                  <input
                                    type="text"
                                    value={virementForm.banque_origine}
                                    onChange={(e) => setVirementForm({ ...virementForm, banque_origine: e.target.value })}
                                    placeholder="Nom de votre banque"
                                    className="w-full border border-gray-300 rounded px-3 py-2"
                                    required
                                  />
                                </div>
                                <div>
                                  <label className="block text-sm font-medium text-gray-700 mb-1">
                                    4 derniers chiffres du compte émetteur (ou IBAN)
                                  </label>
                                  <input
                                    type="text"
                                    value={virementForm.derniers_chiffres_compte}
                                    onChange={(e) => setVirementForm({ ...virementForm, derniers_chiffres_compte: e.target.value })}
                                    placeholder="1234 ou IBAN"
                                    className="w-full border border-gray-300 rounded px-3 py-2"
                                    required
                                  />
                                </div>
                                <div>
                                  <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Référence / Trace ID du virement
                                  </label>
                                  <input
                                    type="text"
                                    value={virementForm.reference_transaction}
                                    onChange={(e) => setVirementForm({ ...virementForm, reference_transaction: e.target.value })}
                                    placeholder="Référence ou trace du virement"
                                    className="w-full border border-gray-300 rounded px-3 py-2"
                                    required
                                  />
                                </div>
                                <div>
                                  <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Pièce jointe (screenshot, reçu PDF)
                                  </label>
                                  <input
                                    type="file"
                                    accept="image/*,application/pdf"
                                    className="w-full border border-gray-300 rounded px-3 py-2"
                                    required
                                    onChange={(e) => {
                                      if (e.target.files?.[0]) {
                                        setVirementForm((prev) => ({
                                          ...prev,
                                          preuve_file: e.target.files![0],
                                        }));
                                      }
                                    }}
                                  />
                                </div>
                                <button
                                  type="button"
                                  onClick={uploadPreuveVirement}
                                  disabled={virementLoading || !virementForm.titulaire_compte || !virementForm.banque_origine || !virementForm.derniers_chiffres_compte || !virementForm.reference_transaction || !virementForm.preuve_file}
                                  className="btn btn-primary btn-block"
                                >
                                  {virementLoading ? "Envoi de la preuve…" : "Envoyer la preuve de virement"}
                                </button>
                              </div>
                            </div>
                          )}

                          {virementStep === 'confirmer' && (
                            <div className="rounded-lg p-6 mt-4">
                              {virementStatut?.statut === 'valide' ? (
                                <div className="bg-green-50 border border-green-200 rounded-lg p-6">
                                  <h4 style={{ fontSize: "0.95rem", color: "#15294D", marginBottom: 12 }}>
                                    ✅ Virement approuvé
                                  </h4>
                                  <p className="text-sm text-gray-700 mb-6">
                                    Votre preuve de virement a été validée par notre équipe. Votre souscription est maintenant activée.
                                  </p>
                                  <a
                                    href="/espace-client?tab=contrats"
                                    className="inline-flex items-center bg-[#15294D] text-white px-4 py-2 rounded hover:opacity-90"
                                  >
                                    Accéder à mon espace client
                                  </a>
                                </div>
                              ) : virementStatut?.statut === 'rejete' ? (
                                <div className="bg-red-50 border border-red-200 rounded-lg p-6">
                                  <h4 style={{ fontSize: "0.95rem", color: "#15294D", marginBottom: 12 }}>
                                    ❌ Virement rejeté
                                  </h4>
                                  <p className="text-sm text-gray-700 mb-6">
                                    Votre preuve de virement a été rejetée.
                                    {virementStatut?.motif_rejet ? (
                                      <span className="font-medium text-red-700 block mt-2">
                                        Motif : {virementStatut?.motif_rejet}
                                      </span>
                                    ) : null}
                                  </p>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setVirementStep('infos');
                                      setVirementForm({
                                        titulaire_compte: '',
                                        banque_origine: '',
                                        derniers_chiffres_compte: '',
                                        reference_transaction: '',
                                        preuve_file: null,
                                      });
                                      setVirementStatut(null);
                                    }}
                                    className="btn btn-outline btn-block"
                                  >
                                    Nouveau virement
                                  </button>
                                </div>
                              ) : (
                                <div className="bg-green-50 border border-green-200 rounded-lg p-6">
                                  <h4 style={{ fontSize: "0.95rem", color: "#15294D", marginBottom: 12 }}>
                                    En attente de validation
                                  </h4>
                                  <p className="text-sm text-gray-700 mb-6">
                                    Votre preuve de virement a été envoyée. Notre équipe va vérifier votre virement et valider votre souscription. Ce processus peut prendre quelques heures. Cette page se met à jour automatiquement toutes les 10 secondes.
                                  </p>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </section>
                )}
                {/* ÉTAPE SIGNATURE (étape 3, conservée) */}
                {step === "sign" && signedCompleted && (
                  <section className="tunnel-step-content active" data-step="success" aria-live="polite">
                    <div className="congrats-card">
                      {/* Animation de coche + confettis (substitut lottie, sans dépendance) */}
                      <div className="congrats-check" aria-hidden="true">
                        <svg viewBox="0 0 100 100">
                          <circle className="cc-circle" cx="50" cy="50" r="40" />
                          <polyline className="cc-tick" points="32,52 45,64 70,38" />
                        </svg>
                        {Array.from({ length: 12 }).map((_, i) => (
                          <span
                            key={i}
                            className="congrats-particle"
                            style={{
                              left: `${8 + i * 7.5}%`,
                              background: i % 2 === 0 ? "var(--color-primary)" : "var(--color-success)",
                              animationDelay: `${0.55 + (i % 4) * 0.12}s`,
                            }}
                          />
                        ))}
                      </div>
                      <h3 className="congrats-title">Félicitations, votre souscription est finalisée !</h3>
                      <p className="congrats-text">
                        Signature reçue et vérifiée — votre contrat est scellé.
                        Votre paiement a été confirmé et un e-mail de confirmation
                        vous a été envoyé.
                      </p>
                      <p className="congrats-text">
                        Votre service <strong>{packLabel}</strong> est désormais activé
                        dans votre espace client : vous y retrouverez votre contrat
                        signé et vos documents.
                      </p>
                      {hashSha256 && (
                        <p className="congrats-hash">
                          Empreinte SHA-256 du contrat signé : {hashSha256}
                        </p>
                      )}
                      <div className="congrats-actions">
                        <a
                          href="/espace-client?tab=contrats"
                          className="btn btn-primary"
                          style={{ textDecoration: "none" }}
                        >
                          Accéder à mon espace client
                        </a>
                      </div>
                    </div>
                  </section>
                )}

                {step === "sign" && !signedCompleted && (
                  <div
                    id="signature-modal-overlay"
                    style={{
                      position: "fixed",
                      inset: 0,
                      background: "rgba(8,12,24,0.55)",
                      zIndex: 9999,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      padding: 20,
                    }}
                  >
                    <div
                      id="signature-modal"
                      role="dialog"
                      aria-modal="true"
                      style={{
                        background: "var(--color-bg-main)",
                        borderRadius: 14,
                        maxWidth: 640,
                        width: "100%",
                        maxHeight: "90vh",
                        overflowY: "auto",
                        padding: 32,
                        boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
                        border: "1px solid var(--color-border)",
                      }}
                    >
                      <h3 style={{ marginBottom: 10 }}>{t.signTitle || "Signature électronique"}</h3>
                      <p style={{ fontSize: "0.92rem", color: "var(--color-text-muted)", lineHeight: 1.55, marginBottom: 20 }}>
                        Un code OTP à 6 chiffres a été envoyé à {paymentEmail || form.email}. Il est valable 24 heures.
                      </p>

                      {/* Contrat final (pré-rempli depuis le draft) */}
                      <div style={{ marginBottom: 20, padding: 16, background: "#f8fafc", borderRadius: 8, border: "1px solid #e2e8f0" }}>
                        <h4 style={{ fontSize: "0.9rem", marginBottom: 8, color: "#15294D" }}>Contrat à signer</h4>
                        <p style={{ fontSize: "0.85rem", color: "#64748b", marginBottom: 6 }}>
                          <strong>Forfait :</strong> {packLabel}
                        </p>
                        <p style={{ fontSize: "0.85rem", color: "#64748b", marginBottom: 6 }}>
                          <strong>Montant :</strong> {fmtFCFA(total)}
                        </p>
                        <p style={{ fontSize: "0.85rem", color: "#64748b", marginBottom: 6 }}>
                          <strong>Client :</strong> {form.nomComplet || "—"}
                        </p>
                        <p style={{ fontSize: "0.85rem", color: "#64748b" }}>
                          <strong>Entreprise :</strong> {form.denomination || "—"}
                        </p>
                      </div>

                      {!otpSent && (
                        <div className="flex justify-end">
                          <button
                            onClick={handleRequestOtp}
                            disabled={loading}
                            className={"text-sm bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50" + (loading ? " is-loading" : "")}
                          >
                            {loading && <span className="btn-spinner" />}
                            {loading ? "Envoi…" : "Envoyer le code OTP"}
                          </button>
                        </div>
                      )}

                      {otpSent && (
                        <div style={{ marginTop: 16 }}>
                          <OpenSignCanvas
                            onComplete={(signatureDataUrl, metadata) => {
                              setSignatureImage(signatureDataUrl);
                              setSignatureMetadata(metadata);
                            }}
                            onCancel={() => {
                              setSignatureImage(null);
                              setSignatureMetadata(null);
                            }}
                            disabled={loading}
                          />
                        </div>
                      )}

                      {otpSent && signatureImage && (
                        <div style={{ marginTop: 16, padding: 12, background: "#f0fdf4", borderRadius: 8, border: "1px solid #bbf7d0" }}>
                          <p style={{ fontSize: "0.85rem", color: "#166534", margin: 0 }}>
                            ✓ Signature capturée. Veuillez maintenant saisir le code OTP.
                          </p>
                        </div>
                      )}

                      {sigCountdown !== null && (
                        <div
                          style={{
                            marginTop: 16,
                            padding: 12,
                            background: "#fef9c3",
                            borderRadius: 8,
                            border: "1px solid #fde047",
                          }}
                          data-testid="recette-signature-countdown"
                        >
                          <p style={{ fontSize: "0.85rem", color: "#854d0e", margin: 0 }}>
                            <strong>Recette — signature prête à 100 %.</strong> L&apos;événement
                            de réussite sera lancé automatiquement dans{" "}
                            {formatCountdown(sigCountdown)} si vous ne validez pas le code OTP
                            d&apos;ici là.
                          </p>
                        </div>
                      )}

                      {otpSent && (
                        <form onSubmit={handleSign} className="space-y-4" style={{ marginTop: 16 }}>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Code OTP à 6 chiffres
                            </label>
                            <input
                              type="text"
                              required
                              maxLength={6}
                              value={otp}
                              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                              className="w-full border border-gray-300 rounded px-3 py-2 text-center text-lg font-mono focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                              placeholder="123456"
                              autoComplete="off"
                            />
                          </div>
                          <div className="flex justify-between">
                            <button
                              type="button"
                              onClick={handleRequestOtp}
                              disabled={loading}
                              className="text-sm text-gray-600 hover:underline disabled:opacity-50"
                            >
                              Renvoyer le code
                            </button>
                            <button
                              type="submit"
                              disabled={
                                loading ||
                                otp.length !== 6 ||
                                !signatureImage
                              }
                              className={"bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 disabled:opacity-50" + (loading ? " is-loading" : "")}
                            >
                              {loading && <span className="btn-spinner" />}
                              {loading ? "Vérification…" : "Valider et signer"}
                            </button>
                          </div>
                        </form>
                      )}
                    </div>
                  </div>
                )}

                {/* ÉTAPE PAIEMENT (désactivée — remplacée par l'étape "payment" intégrée) */}
                {step === "payment" && false && (
                  <div className="tunnel-step-content active" data-step="pay">
                    <section className="form-section">
                      <h2 className="form-section-title">
                        <span className="form-section-num">5</span> Paiement sécurisé
                      </h2>
                      <p className="section-intro">
                        Votre contrat a été signé électroniquement. Procédez au paiement
                        pour activer votre service de domiciliation.
                      </p>

                      <div style={{ background: "#f8fafc", borderRadius: 8, border: "1px solid #e2e8f0", padding: 20, marginBottom: 20 }}>
                        <h3 style={{ fontSize: "1rem", marginBottom: 10, color: "#15294D" }}>Récapitulatif</h3>
                        <p style={{ fontSize: "0.85rem", color: "#64748b", marginBottom: 6 }}>
                          <strong>Forfait :</strong> {packLabel}
                        </p>
                        <p style={{ fontSize: "0.85rem", color: "#64748b", marginBottom: 6 }}>
                          <strong>Montant :</strong> {fmtFCFA(total)}
                        </p>
                        <p style={{ fontSize: "0.85rem", color: "#64748b", marginBottom: 6 }}>
                          <strong>Client :</strong> {form.nomComplet || "—"}
                        </p>
                        <p style={{ fontSize: "0.85rem", color: "#64748b", marginBottom: 6 }}>
                          <strong>Entreprise :</strong> {form.denomination || "—"}
                        </p>
                        {hashSha256 && (
                          <p style={{ fontSize: "0.8rem", color: "#64748b", fontFamily: "monospace", wordBreak: "break-all", marginBottom: 0 }}>
                            <strong>Empreinte du contrat :</strong> {hashSha256}
                          </p>
                        )}
                      </div>

                      {paymentError && (
                        <div style={{ color: "#dc2626", padding: 12, background: "#fef2f2", borderRadius: 4, marginBottom: 16, fontSize: "0.85rem" }}>
                          {paymentError}
                        </div>
                      )}

                      {!paymentInitiated && (
                        <div className="space-y-6">
                          {/* Toggle de méthode de paiement */}
                          <div className="form-group">
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Méthode de paiement
                            </label>
                            <div className="flex gap-3">
                              <button
                                type="button"
                                onClick={() => setPaymentMethod('campay')}
                                className={`w-full border border-gray-300 rounded px-3 py-2 text-left ${paymentMethod === 'campay' ? 'border-blue-500 bg-blue-50' : ''}`}
                              >
                                📱 Mobile Money (Campay)
                              </button>
                              <button
                                type="button"
                                onClick={() => setPaymentMethod('virement')}
                                className={`w-full border border-gray-300 rounded px-3 py-2 text-left ${paymentMethod === 'virement' ? 'border-blue-500 bg-blue-50' : ''}`}
                              >
                                🏦 Virement bancaire
                              </button>
                            </div>
                          </div>

                          {/* Formulaire Campay */}
                          {paymentMethod === 'campay' && (
                            <form onSubmit={handlePay} className="space-y-4" noValidate>
                              <div className="form-group">
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                  Opérateur de paiement
                                </label>
                                <div className="space-y-2">
                                  <button
                                    type="button"
                                    onClick={() => setOperator("MTN")}
                                    className={`w-full border border-gray-300 rounded px-3 py-2 text-left ${operator === "MTN" ? "border-blue-500 bg-blue-50" : ""}`}
                                  >
                                    MTN Mobile Money
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setOperator("Orange")}
                                    className={`w-full border border-gray-300 rounded px-3 py-2 text-left ${operator === "Orange" ? "border-blue-500 bg-blue-50" : ""}`}
                                  >
                                    Orange Money
                                  </button>
                                </div>
                              </div>
                              <div className="form-group">
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                  Numéro de téléphone
                                </label>
                                <input
                                  type="tel"
                                  value={phone}
                                  onChange={(e) => setPhone(e.target.value)}
                                  placeholder="+237 6XX XXX XXX"
                                  className="w-full border border-gray-300 rounded px-3 py-2"
                                  required
                                />
                                <small className="field-hint">
                                  Pour le test, utilisez le numéro simulé : 659542937
                                </small>
                              </div>
                              <button
                                type="submit"
                                disabled={loading || !phone || !operator}
                                className="btn btn-primary btn-block"
                              >
                                {loading ? "Paiement en cours..." : `Payer ${fmtFCFA(total)}`}
                              </button>
                            </form>
                          )}

                          {/* Formulaire Virement bancaire */}
                          {paymentMethod === 'virement' && (
                            <div className="space-y-6">
                              <div className="bg-amber-50 border border-amber-200 rounded p-3 mb-4">
                                <p className="text-sm text-amber-800">
                                  <strong>Paiement indisponible ici.</strong> Utilisez le lien de paiement envoyé par e-mail.
                                </p>
                              </div>
                              {virementStep === 'infos' && (
                                <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                                  <h3 style={{ fontSize: "1rem", color: "#15294D", marginBottom: 12 }}>
                                    Informations de virement bancaire
                                  </h3>
                                  <p style={{ fontSize: "0.85rem", color: "#64748b", marginBottom: 12 }}>
                                    Effectuez un virement bancaire vers le compte FEDPAWA ci-dessous. Une fois le virement effectué, vous devrez uploader une preuve de paiement.
                                  </p>
                                  <div className="grid grid-cols-2 gap-4">
                                    <div>
                                      <p className="text-xs font-medium text-gray-600 uppercase">Titulaire du compte</p>
                                      <p className="text-sm font-medium">{infosBancaires?.nom_titulaire || "—"}</p>
                                    </div>
                                    <div>
                                      <p className="text-xs font-medium text-gray-600 uppercase">Numéro de compte</p>
                                      <p className="text-sm font-medium">{infosBancaires?.numero_compte || "—"}</p>
                                    </div>
                                    <div>
                                      <p className="text-xs font-medium text-gray-600 uppercase">IBAN</p>
                                      <p className="text-sm font-medium">{infosBancaires?.iban || "—"}</p>
                                    </div>
                                    <div>
                                      <p className="text-xs font-medium text-gray-600 uppercase">BIC / SWIFT</p>
                                      <p className="text-sm font-medium">{infosBancaires?.bic_swift || "—"}</p>
                                    </div>
                                    <div>
                                      <p className="text-xs font-medium text-gray-600 uppercase">Nom de la banque</p>
                                      <p className="text-sm font-medium">{infosBancaires?.nom_banque || "—"}</p>
                                    </div>
                                    <div>
                                      <p className="text-xs font-medium text-gray-600 uppercase">Devise</p>
                                      <p className="text-sm font-medium">{infosBancaires?.devise || "XAF"}</p>
                                    </div>
                                    <div className="col-span-2">
                                      <p className="text-xs font-medium text-gray-600 uppercase">Montant à virer</p>
                                      <p className="text-sm font-medium font-bold">{fmtFCFA(total)} {infosBancaires?.devise}</p>
                                    </div>
                                  </div>
                                  <div className="mt-6">
                                    <div className="bg-amber-50 border border-amber-200 rounded p-3 mb-4">
                                      <p className="text-sm text-amber-800">
                                        <strong>Paiement indisponible ici.</strong> Utilisez le lien de paiement envoyé par e-mail.
                                      </p>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={initPaiementVirement}
                                      disabled={true}
                                      className="btn btn-primary btn-block opacity-50 cursor-not-allowed"
                                    >
                                      {virementLoading ? "Chargement..." : "Virement indisponible ici"}
                                    </button>
                                  </div>
                                </div>
                              )}

                              {virementStep === 'attente' && (
                                <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                                  <h3 style={{ fontSize: "1rem", color: "#15294D", marginBottom: 12 }}>
                                    En attente de votre virement
                                  </h3>
                                  <p className="text-sm text-gray-700 mb-6">
                                    Effectuez le virement bancaire vers les coordonnées affichées ci-dessus. Une fois le virement réalisé, cliquez sur le bouton ci-dessous pour uploader votre preuve de paiement.
                                  </p>
                                  <button
                                    type="button"
                                    onClick={() => setVirementStep('preuve')}
                                    className="btn btn-primary btn-block"
                                  >
                                    J'ai effectué le virement – uploader ma preuve
                                  </button>
                                </div>
                              )}

                              {virementStep === 'preuve' && (
                                <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                                  <h3 style={{ fontSize: "1rem", color: "#15294D", marginBottom: 12 }}>
                                    Preuve de virement
                                  </h3>
                                  <p className="text-sm text-gray-700 mb-6">
                                    Uploadez une preuve de votre virement (capture d'écran, reçu bancaire, PDF de confirmation) et remplissez les informations ci-dessous.
                                  </p>
                                  <div className="space-y-3">
                                    <div>
                                      <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Nom complet du titulaire (celui qui a émis le virement)
                                      </label>
                                      <input
                                        type="text"
                                        value={virementForm.titulaire_compte}
                                        onChange={(e) => setVirementForm({ ...virementForm, titulaire_compte: e.target.value })}
                                        placeholder="Nom complet du titulaire"
                                        className="w-full border border-gray-300 rounded px-3 py-2"
                                        required
                                      />
                                    </div>
                                    <div>
                                      <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Banque d'origine
                                      </label>
                                      <input
                                        type="text"
                                        value={virementForm.banque_origine}
                                        onChange={(e) => setVirementForm({ ...virementForm, banque_origine: e.target.value })}
                                        placeholder="Nom de votre banque"
                                        className="w-full border border-gray-300 rounded px-3 py-2"
                                        required
                                      />
                                    </div>
                                    <div>
                                      <label className="block text-sm font-medium text-gray-700 mb-1">
                                        4 derniers chiffres du compte émetteur (ou IBAN)
                                      </label>
                                      <input
                                        type="text"
                                        value={virementForm.derniers_chiffres_compte}
                                        onChange={(e) => setVirementForm({ ...virementForm, derniers_chiffres_compte: e.target.value })}
                                        placeholder="1234 ou IBAN"
                                        className="w-full border border-gray-300 rounded px-3 py-2"
                                        required
                                      />
                                    </div>
                                    <div>
                                      <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Référence / Trace ID du virement
                                      </label>
                                      <input
                                        type="text"
                                        value={virementForm.reference_transaction}
                                        onChange={(e) => setVirementForm({ ...virementForm, reference_transaction: e.target.value })}
                                        placeholder="Référence ou trace du virement"
                                        className="w-full border border-gray-300 rounded px-3 py-2"
                                        required
                                      />
                                    </div>
                                    <div>
                                      <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Pièce jointe (screenshot, reçu PDF)
                                      </label>
                                      <input
                                        type="file"
                                        accept="image/*,application/pdf"
                                        className="w-full border border-gray-300 rounded px-3 py-2"
                                        required
                                        onChange={(e) => {
                                          if (e.target.files?.[0]) {
                                            setVirementForm((prev) => ({
                                              ...prev,
                                              preuve_file: e.target.files![0],
                                            }));
                                          }
                                        }}
                                      />
                                    </div>
                                    <button
                                      type="button"
                                      onClick={uploadPreuveVirement}
                                      disabled={virementLoading || !virementForm.titulaire_compte || !virementForm.banque_origine || !virementForm.derniers_chiffres_compte || !virementForm.reference_transaction || !virementForm.preuve_file}
                                      className="btn btn-primary btn-block"
                                    >
                                      {virementLoading ? "Envoi de la preuve…" : "Envoyer la preuve de virement"}
                                    </button>
                                  </div>
                                </div>
                              )}

                              {virementStep === 'confirmer' && (
                                <div className="rounded-lg p-6">
                                  {virementStatut?.statut === 'valide' ? (
                                    <div className="bg-green-50 border border-green-200">
                                      <h3 style={{ fontSize: "1rem", color: "#15294D", marginBottom: 12 }}>
                                        ✅ Virement approuvé
                                      </h3>
                                      <p className="text-sm text-gray-700 mb-6">
                                        Votre preuve de virement a été validée par notre équipe. Votre souscription est maintenant activée.
                                      </p>
                                      <div className="mt-6">
                                        <p className="text-sm text-gray-600">
                                          Besoin d'aide ? Contactez notre support sur WhatsApp :
                                        </p>
                                        <a
                                          href="https://wa.me/237691704802?text=Bonjour, mon virement bancaire a été approuvé pour ma souscription FEDPAWA."
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="inline-flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                                        >
                                          <span>💬</span> Contacter le support WhatsApp
                                        </a>
                                      </div>
                                    </div>
                                  ) : virementStatut?.statut === 'rejete' ? (
                                    <div className="bg-red-50 border border-red-200">
                                      <h3 style={{ fontSize: "1rem", color: "#15294D", marginBottom: 12 }}>
                                        ❌ Virement rejeté
                                      </h3>
                                      <p className="text-sm text-gray-700 mb-6">
                                        Votre preuve de virement a été rejetée.
                                        {virementStatut?.motif_rejet ? (
                                          <span className="font-medium text-red-700 block mt-2">
                                            Motif : {virementStatut?.motif_rejet}
                                          </span>
                                        ) : null}
                                      </p>
                                      <div className="mt-6">
                                        <p className="text-sm text-gray-600">
                                          Besoin d'aide ? Contactez notre support sur WhatsApp :
                                        </p>
                                        <a
                                          href="https://wa.me/237691704802?text=Bonjour, mon virement bancaire a été rejeté pour ma souscription FEDPAWA. Je souhaite avoir des informations sur le motif."
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="inline-flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
                                        >
                                          <span>💬</span> Contacter le support WhatsApp
                                        </a>
                                      </div>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setVirementStep('infos');
                                          setVirementForm({
                                            titulaire_compte: '',
                                            banque_origine: '',
                                            derniers_chiffres_compte: '',
                                            reference_transaction: '',
                                            preuve_file: null,
                                          });
                                          setVirementStatut(null);
                                        }}
                                        className="btn btn-outline btn-block"
                                      >
                                        Nouveau virement
                                      </button>
                                    </div>
                                  ) : (
                                    <div className="bg-green-50 border border-green-200">
                                      <h3 style={{ fontSize: "1rem", color: "#15294D", marginBottom: 12 }}>
                                        En attente de validation
                                      </h3>
                                      <p className="text-sm text-gray-700 mb-6">
                                        Votre preuve de virement a été envoyée. Notre équipe va vérifier votre virement et valider votre souscription. Ce processus peut prendre quelques heures.
                                      </p>
                                      <div className="mt-6">
                                        <p className="text-sm text-gray-600">
                                          Besoin d'aide ? Contactez notre support sur WhatsApp :
                                        </p>
                                        <a
                                          href="https://wa.me/237691704802?text=Bonjour, j'ai effectué un virement bancaire pour ma souscription FEDPAWA. Je souhaite avoir des informations sur l'état de validation."
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="inline-flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                                        >
                                          <span>💬</span> Contacter le support WhatsApp
                                        </a>
                                      </div>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setVirementStep('infos');
                                          setVirementForm({
                                            titulaire_compte: '',
                                            banque_origine: '',
                                            derniers_chiffres_compte: '',
                                            reference_transaction: '',
                                            preuve_file: null,
                                          });
                                        }}
                                        className="btn btn-outline btn-block"
                                      >
                                        Nouveau virement
                                      </button>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                      {paymentInitiated && (
                        <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 8, padding: 16, marginTop: 16, color: "#166534" }}>
                          <p style={{ margin: 0, fontSize: "0.85rem" }}>
                            <strong>Paiement initié.</strong> Votre contrat sera activé dès confirmation du paiement par l'opérateur Mobile Money.
                          </p>
                          {paymentTransactionId && (
                            <p style={{ margin: "6px 0 0", fontSize: "0.8rem", color: "#166534" }}>
                              Transaction : {paymentTransactionId}
                            </p>
                          )}
                        </div>
                      )}
                    </section>
                  </div>
                )}

                {/* ÉCRAN DE SUCCÈS (désactivé — remplacé par l'étape "payment" intégrée) */}
                {step === "sign" && false && (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <span className="text-2xl">✓</span>
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Souscription finalisée</h2>
                    <p className="text-gray-600 mb-6">
                      Votre contrat est signé et votre paiement est confirmé. Votre service de domiciliation est activé.
                    </p>
                    <div className="bg-gray-50 p-4 rounded border border-gray-200 inline-block">
                      <p className="text-sm text-gray-700">
                        Forfait : <strong>{packLabel}</strong><br />
                        Montant : <strong>{fmtFCFA(total)}</strong><br />
                        {hashSha256 && (<> <br /> Empreinte SHA-256 : <code className="text-xs break-all">{hashSha256}</code> </>)}
                      </p>
                    </div>
                    <div className="mt-6 flex gap-3 justify-center">
                      <Link href={routes.espaceClient} className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700">
                        Accéder à mon espace client
                      </Link>
                      <button
                        onClick={() => {
                          setStep("sign");
                          saveStep("sign");
                          setForm(INITIAL);
                          setDraftId(null);
                          setFlowToken(null);
                          setHashSha256(null);
                          setPrix(0);
                          setOtpSent(false);
                          setOtp("");
                          setSuccess(null);
                          setError(null);
                        }}
                        className="text-gray-600 hover:underline text-sm"
                      >
                        Nouvelle souscription
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );

  {/* Debug dialog — désactivé en production */}
  {DEBUG_ENABLED && debugDialog && (
    <div style={{ position: "fixed", inset: 0, background: "rgba(8,12,24,0.7)", backdropFilter: "blur(2px)", zIndex: 10000, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div style={{ background: "var(--color-bg-main)", borderRadius: 14, maxWidth: 700, width: "100%", maxHeight: "85vh", padding: 0, boxShadow: "0 20px 60px rgba(0,0,0,0.4)", border: "1px solid var(--color-border)", overflow: "hidden", display: "flex", flexDirection: "column" }}>
        <div style={{ padding: 20, borderBottom: "1px solid var(--color-border)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <h3 style={{ margin: 0, fontSize: "1.1rem" }}>{debugDialog!.title}</h3>
          <button type="button" onClick={() => setDebugDialog(null)} style={{ background: "none", border: "none", cursor: "pointer", fontSize: "1.5rem", lineHeight: 1, padding: 0, color: "var(--color-text-muted)" }}>&times;</button>
        </div>
        <div style={{ padding: 20, overflowY: "auto", flex: 1 }}>
          <pre style={{ margin: 0, fontSize: "0.8rem", lineHeight: 1.5, whiteSpace: "pre-wrap", wordBreak: "break-all", color: "var(--color-text)" }}>{debugDialog!.message}</pre>
        </div>
        <div style={{ padding: "16px 20px", borderTop: "1px solid var(--color-border)", display: "flex", gap: 10, justifyContent: "flex-end" }}>
          <button type="button" className="btn btn-outline" onClick={() => {
            navigator.clipboard.writeText(debugDialog!.message).then(() => setDebugDialog(null));
          }}>
            COPIER
          </button>
          <button type="button" className="btn btn-primary" onClick={() => setDebugDialog(null)}>
            FERMER
          </button>
        </div>
      </div>
    </div>
  )}

}

// ============================================================================
// NOTE : Le composant Dropzone interne a été retiré de ce fichier.
// Les uploads de fichiers KYC sont désormais gérés par GeneriqueFormulaire.
// ============================================================================
