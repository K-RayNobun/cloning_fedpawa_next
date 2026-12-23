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
import PaiementEcran from "./PaiementEcran";
import { fetchSiteSettings } from "@/lib/site-settings";
import { createAuditEntry } from "../../lib/audit";
import { generateSignedPDF } from "../../lib/pdf-signature";
// (La simulation de signature 30 s et l'OTP sont supprimés du tunnel :
//  la signature se fait directement sur le canevas intégré, mandat 2026-12-21.)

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
const REDIRECT_DRAFT_OWNER_KEY = "fedpawa_redirect_draft_owner";


const INITIAL: SouscriptionState = {
  statutStructure: "existante",
  denomination: "",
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
  const [phone, setPhone] = useState("");
  const [operator, setOperator] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [draftId, setDraftId] = useState<number | null>(null);
  // Mandat 2026-12 : e-mail du compte connecté, propriétaire du brouillon local.
  const [ownerEmail, setOwnerEmail] = useState<string | null>(null);
  const [flowToken, setFlowToken] = useState<string | null>(null);
  const [hashSha256, setHashSha256] = useState<string | null>(null);
  const [signedCompleted, setSignedCompleted] = useState(false); // redirection espace client en cours
  const [prix, setPrix] = useState<number>(0);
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

  // Mandat 2026-12-24 : réglage admin « envoi du lien de paiement par e-mail ».
  // Désactivé (DÉFAUT) : après le formulaire, le client voit DIRECTEMENT la
  // facture + le formulaire de paiement (Mobile Money / Virement) sur CETTE
  // page (même URL de phase 2, pas d'URL dynamique, pas d'e-mail) — via le
  // composant partagé PaiementEcran. Activé : parcours historique par lien
  // e-mail (sous-étape 2.a ci-dessous).
  const [paymentLinkByEmail, setPaymentLinkByEmail] = useState<boolean | null>(null);

  const [paymentLoading, setPaymentLoading] = useState(false);
  // NOTE (mandat 2026-12-21) : le paiement par virement bancaire ne fait
  // PLUS partie de l'étape 2.A. Cette étape n'affiche QUE la saisie de
  // l'e-mail privé (unique composant à l'écran). Le choix du mode de
  // paiement — Mobile Money (défaut) ou virement — se fait désormais sur
  // la page de paiement du lien reçu par e-mail (2.B, PaiementDynamiqueClient).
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
  // BUG 0 FCFA (mandat 2026-12-24) : PACKS ne couvre que la domiciliation.
  // Pour les autres services (contrats, création, OAPI, fiscalité), le pack
  // du draft n'est pas dans la liste -> currentPack undefined -> total 0.
  // On retombe sur le prix du dossier côté serveur (GET /souscription/{id}),
  // qui fait autorité sur le montant réellement à payer.
  const total = currentPack ? currentPack.price * months : (prix || 0);
  const packLabel = currentPack ? currentPack.label : form.pack;
  const periodLabel = PERIODICITES[form.periodicite]
    ? (t as unknown as Record<string, string>)[PERIODICITES[form.periodicite].key]
    : t.perMonth;

  const clearError = useCallback(() => setError(null), []);
  const clearSuccess = useCallback(() => setSuccess(null), []);

  // ------------------------------------------------------------------
  // Réglage admin « lien de paiement par e-mail » (mandat 2026-12-24).
  // Résolu UNE fois au montage ; défaut (API injoignable) : désactivé
  // -> parcours direct (facture + paiement sur cette même page).
  // ------------------------------------------------------------------
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const settings = await fetchSiteSettings();
      if (!cancelled) setPaymentLinkByEmail(settings.payment_link_email_enabled);
    })();
    return () => { cancelled = true; };
  }, []);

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
      // Mandat 2026-12 : le dossier stocké est estampillé du compte qui l'a
      // créé (fedpawa_redirect_draft_owner). Sur un navigateur partagé, un
      // dossier appartenant à un autre compte est purgé silencieusement —
      // jamais rechargé pour un compte tiers.
      const storedOwner = localStorage.getItem(REDIRECT_DRAFT_OWNER_KEY);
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
        let ownerOk = true;
        try {
          const me = await fetchMe();
          const email = (me as any)?.authenticated ? ((me as any).email ?? "anon") : "anon";
          ownerOk = !!storedOwner && storedOwner === email;
        } catch {
          // /me injoignable (réseau) : on ne purge pas un dossier possiblement
          // légitime — le comportement historique est conservé.
          ownerOk = true;
        }
        if (!ownerOk) {
          try {
            localStorage.removeItem(REDIRECT_DRAFT_ID_KEY);
            localStorage.removeItem(REDIRECT_DRAFT_OWNER_KEY);
          } catch { /* ignoré */ }
          return;
        }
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
          setOwnerEmail((me as any).email ?? "anon");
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
        // Mandat 2026-12 : le brouillon est estampillé du compte connecté —
        // il n'est jamais restauré pour un autre compte (cf. GeneriqueFormulaire).
        __owner: ownerEmail ?? "anon",
      };
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    } catch {
      /* quota / navigation privée : persistance indisponible */
    }
  }, [form, step, draftId, flowToken, prix]);

  // Mandat 2026-12 : l'écriture historique « fedpawa_formulaire_state_ » est
  // supprimée — cette clé morte stockait toutes les saisies du formulaire
  // sans lien avec le compte (risque de fuite inter-comptes) et n'était plus
  // lue par aucun composant depuis le retrait de l'étape « formulaire».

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

  // Signature électronique intégrée (mandat 2026-12-21) : PLUS d'OTP —
  // l'utilisateur dessine sa signature sur le canevas intégré à la page
  // (même URL que l'aperçu) puis valide directement.
  const handleSign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftId) return;
    if (!signatureImage || !signatureMetadata) {
      setError("Veuillez apposer votre signature avant de valider.");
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
          signature_canvas: true,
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
      // Après signature validée : redirection IMMÉDIATE vers l'espace client
      // (mandat 2026-12-21) — pas d'écran « félicitations » intermédiaire :
      // la célébration (Lottie agrandie) accueille le client DANS l'espace
      // client, avec le service, la facture et le contrat déjà visibles.
      setSignedCompleted(true);
      try {
        localStorage.setItem("fedpawa_celebration", "1");
        localStorage.setItem("fedpawa_celebration_service", service);
      } catch { /* localStorage indisponible */ }
      setTimeout(() => {
        // Onglet par défaut (dashboard) : c'est là que la célébration
        // grand format et le récapitulatif du service accueillent le client.
        window.location.href = "/espace-client";
      }, 600);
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
      {/* STEPPER — même design que le stepper de la phase 1 (mandat
          2026-12-21 : le stepper du formulaire générique est LA référence,
          réutilise ses classes gfs-*) */}
      <div className="gen-form-stepper" id="domStepper">
        <div className="gfs-inner">
          {/* Mobile : compteur + libellé courant + barre de progression */}
          <div className="gfs-mobile" id="domStepMobile">
            <div className="gfs-mobile-head">
              <span className="gfs-mobile-count">
                {t.stepLabel} {currentStepIndex + 1}/{totalSteps}
              </span>
              <span className="gfs-mobile-label">{stepLabels[currentStepIndex]}</span>
            </div>
            <div className="gfs-mobile-bar">
              <div
                className="gfs-mobile-fill"
                id="domStepFill"
                style={{ width: `${((currentStepIndex + 1) / totalSteps) * 100}%` }}
              />
            </div>
          </div>
          {/* Desktop : pastilles numérotées reliées, libellés toujours visibles,
              étapes terminées cliquables (reprise) */}
          <ol className="gfs-steps">
            {stepLabels.map((label, i) => {
              const n = i + 1;
              const isActive = n === currentStepIndex + 1;
              const isDone = n < currentStepIndex + 1;
              return (
                <li
                  key={n}
                  className={"gfs-step" + (isActive ? " is-active" : "") + (isDone ? " is-done" : "")}
                  data-step={n}
                  role={isDone ? "button" : undefined}
                  tabIndex={isDone ? 0 : undefined}
                  aria-current={isActive ? "step" : undefined}
                  onClick={() => isDone && goToStep(n)}
                  onKeyDown={(e) => {
                    if (isDone && (e.key === "Enter" || e.key === " ")) {
                      e.preventDefault();
                      goToStep(n);
                    }
                  }}
                >
                  <span className="gfs-dot">{isDone ? "✓" : n}</span>
                  <span className="gfs-label">{label}</span>
                </li>
              );
            })}
          </ol>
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
                            {[form.adresse, form.ville].filter(Boolean).join(", ") || "—"}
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

                      {/* Sous-étape 2.a — MANDAT 2026-12-24 : le mode dépend du
                          réglage administrateur « lien de paiement par e-mail ».
                          • DÉSACTIVÉ (défaut) : écran de paiement DIRECT sur
                            cette même URL de phase 2 — le client voit la
                            facture puis le formulaire de paiement (Mobile
                            Money / Virement), exactement l'interface de la
                            page dynamique, SANS e-mail ni URL à usage unique.
                          • ACTIVÉ : parcours historique — saisie de l'e-mail
                            privé, le backend envoie le lien de paiement. */}
                      {!paymentConfirmed && paymentLinkByEmail === false && (
                        <>
                          {draftId ? (
                            <div className="paiement-ecran-direct">
                              <PaiementEcran
                                draftId={draftId}
                                montant={total}
                                pack={form.pack}
                                packLabel={packLabel}
                                clientNom={form.nomComplet || undefined}
                                periodiciteLabel={periodLabel}
                                contexte="Paiement direct de votre dossier."
                                onPaid={() => {
                                  // Mode direct : la suite s'affiche ici
                                  // même (signature pour la domiciliation,
                                  // félicitations pour les autres services).
                                  setPaymentConfirmed(true);
                                  saveStep("payment");
                                }}
                              />
                            </div>
                          ) : (
                            <div className="paiement-invoice-card" style={{ textAlign: "center", padding: 40 }}>
                              <span className="btn-spinner" style={{ marginRight: 10 }} />
                              Chargement de votre facture…
                            </div>
                          )}
                        </>
                      )}

                      {/* Parcours historique : saisie de l'e-mail pour recevoir
                          le lien de paiement (réglage admin activé). */}
                      {!paymentConfirmed && paymentLinkByEmail === true && (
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

                      {/* Réglage en cours de résolution (appel /api/v1/settings) :
                          un court instant de chargement évite de flasher le
                          mauvais mode de paiement avant la réponse. */}
                      {!paymentConfirmed && paymentLinkByEmail === null && (
                        <div className="paiement-invoice-card" style={{ textAlign: "center", padding: 40 }}>
                          <span className="btn-spinner" style={{ marginRight: 10 }} />
                          Préparation du paiement…
                        </div>
                      )}

                    </div>
                  </section>
                )}
                {/* ÉTAPE 3 — SIGNATURE INTÉGRÉE (sans OTP, mandat 2026-12-21) :
                    même URL que l'aperçu, canevas de signature directement
                    intégré à la page. Après validation : redirection
                    immédiate vers l'espace client (célébration agrandie). */}
                {step === "sign" && !signedCompleted && (
                  <section className="tunnel-step-content active" data-step="sign" aria-live="polite">
                    <div className="form-section">
                      <h2 className="form-section-title">
                        <span className="form-section-num">3</span> Signature électronique
                      </h2>
                      <p className="section-intro">
                        Apposez votre signature dans le cadre ci-dessous puis validez :
                        votre contrat sera scellé, votre service activé et votre espace
                        client débloqué instantanément.
                      </p>

                      {/* Contrat récapitulatif (pré-rempli depuis le draft) */}
                      <div style={{ marginBottom: 20, padding: 16, background: "var(--color-bg-section)", borderRadius: 8, border: "1px solid var(--color-border)" }}>
                        <h4 style={{ fontSize: "0.9rem", marginBottom: 8, color: "var(--color-heading)" }}>Contrat à signer</h4>
                        <p style={{ fontSize: "0.85rem", color: "var(--color-text-muted)", marginBottom: 6 }}>
                          <strong>Forfait :</strong> {packLabel}
                        </p>
                        <p style={{ fontSize: "0.85rem", color: "var(--color-text-muted)", marginBottom: 6 }}>
                          <strong>Montant :</strong> {fmtFCFA(total)}
                        </p>
                        <p style={{ fontSize: "0.85rem", color: "var(--color-text-muted)", marginBottom: 6 }}>
                          <strong>Client :</strong> {form.nomComplet || "—"}
                        </p>
                        <p style={{ fontSize: "0.85rem", color: "var(--color-text-muted)", marginBottom: 0 }}>
                          <strong>Entreprise :</strong> {form.denomination || "—"}
                        </p>
                      </div>

                      {/* Canevas de signature intégré — ouvert d'emblée, sans
                          OTP ni modal : l'utilisateur dessine puis valide. */}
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

                      {signatureImage && (
                        <div style={{ marginTop: 16, padding: 12, background: "rgba(30,125,79,0.08)", borderRadius: 8, border: "1px solid var(--color-success)" }}>
                          <p style={{ fontSize: "0.85rem", color: "var(--color-success)", margin: 0 }}>
                            ✓ Signature capturée. Vous pouvez valider votre signature.
                          </p>
                        </div>
                      )}

                      {error && (
                        <div className="st-banner st-error" role="alert" style={{ marginTop: 16 }}>
                          <svg className="st-icon" viewBox="0 0 24 24" width={18} height={18} fill="none" stroke="currentColor" strokeWidth="2">
                            <circle cx="12" cy="12" r="10" />
                            <path d="M15 9l-6 6M9 9l6 6" />
                          </svg>
                          <div><strong>Signature refusée.</strong>{` ${error}`}</div>
                        </div>
                      )}

                      <form onSubmit={handleSign} style={{ marginTop: 20 }}>
                        <button
                          type="submit"
                          disabled={loading || !signatureImage}
                          className={"btn btn-primary" + (loading ? " is-loading" : "")}
                          style={{ width: "100%", padding: "16px 20px", fontSize: "1rem" }}
                        >
                          {loading && <span className="btn-spinner" />}
                          {loading ? "Scellement du contrat…" : "Valider ma signature"}
                        </button>
                        <p style={{ color: "var(--color-text-muted)", fontSize: "0.78rem", textAlign: "center", marginTop: 10, marginBottom: 0 }}>
                          Votre contrat signé vous sera envoyé par e-mail et sera
                          disponible dans votre espace client.
                        </p>
                      </form>
                    </div>
                  </section>
                )}

                {/* Signature validée : transition courte puis redirection
                    AUTOMATIQUE vers l'espace client (célébration agrandie). */}
                {step === "sign" && signedCompleted && (
                  <section className="tunnel-step-content active" data-step="sign-done" aria-live="polite">
                    <div style={{ textAlign: "center", padding: "48px 20px" }}>
                      <span className="btn-spinner" style={{ width: 22, height: 22, borderWidth: 3, display: "inline-block", verticalAlign: "-4px", marginRight: 12 }} />
                      <strong style={{ color: "var(--color-heading)", fontSize: "1.05rem" }}>
                        Signature enregistrée — ouverture de votre espace client…
                      </strong>
                      <p style={{ color: "var(--color-text-muted)", fontSize: "0.9rem", marginTop: 8 }}>
                        Votre contrat signé, votre facture et votre service vous y attendent.
                      </p>
                    </div>
                  </section>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

// ============================================================================
// NOTE : Le composant Dropzone interne a été retiré de ce fichier.
// Les uploads de fichiers KYC sont désormais gérés par GeneriqueFormulaire.
// ============================================================================
