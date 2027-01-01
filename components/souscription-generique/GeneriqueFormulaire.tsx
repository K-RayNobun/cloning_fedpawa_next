"use client";

/**
 * FEDPAWA — Formulaire Générique Malléable (v4)
 * Corrigé : IDs uniques par étape, attributs name sur tous les champs,
 * logique RCCM/NIU conditionnelle, stepper avec espace, étapes masquées
 * quand inactives.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { type Locale, getPageDictionary } from "@/lib/i18n";
import { consigneEtape, consigneGenerique } from "@/components/tutoriels/guide-etapes";
import { DRAFT_OWNER_FIELD, readRawDraft, writeDraft, purgeKey, REDIRECT_DRAFT_ID_KEY, REDIRECT_DRAFT_OWNER_KEY } from "@/lib/draft-storage";
import { apiAuthPost, apiAuthPostForm, apiAuthGet, fetchMe } from "@/lib/auth";
import { isEmailNonVerifieError } from "@/lib/verification";
import { useEmailVerification } from "@/components/verification/EmailVerificationProvider";
import { routesFor } from "@/lib/routes";
import ComboboxField, { type ComboboxGroup } from "@/components/souscription-generique/ComboboxField";
import { CONTRATS_CATEGORIES, CONTRATS_AUTRE_GROUPE, CONTRATS_AUTRE_ID } from "@/lib/contrats-types";
import {
  evalueFraisAdmin,
  NOTE_FRAIS_ADMIN_OFFICIELS,
  type ResultatFraisAdmin,
} from "@/lib/frais-admin";

// ---------------------------------------------------------------------------
// Types de spécification
// ---------------------------------------------------------------------------

type FieldType = "text" | "number" | "email" | "tel" | "textarea" | "select" | "date" | "checkbox" | "combobox";

type FieldSpec = {
  name: string;
  label: string;
  type: FieldType;
  placeholder?: string;
  required?: boolean;
  pattern?: string;
  options?: string[];
  errorRequired?: string;
  errorPattern?: string;
  rows?: number;
  default?: string;
  accept?: string;
  dependsOn?: { field: string; value: string };
  requiredIf?: { field: string; value: string };
  hint?: string;
  /** Combobox : source des groupes d'options (seule « contrats-types » est supportée). */
  comboboxSource?: string;
  /** Mention d'aide affichée sous le champ (HTML ; {supportHref} remplacé). */
  helpNoteHtml?: string;
};

type FileDropzoneSpec = {
  id: string;
  title: string;
  hint: string;
  accept: string;
  required?: boolean;
};

type CheckboxSpec = {
  name: string;
  label: string;
  required?: boolean;
  errorRequired?: string;
  hint?: string;
};

type RadioSpec = {
  id: string;
  label: string;
  desc?: string;
  hint?: string;
  /** Grille officielle : code pack backend + prix de l'acte. */
  packCode?: string;
  prixFCFA?: number;
  surDevis?: boolean;
};

type OptionSpec = {
  id: string;
  label: string;
  desc?: string;
};

type PackSpec = {
  id: string;
  label: string;
  priceFCFA: number;
  badge?: string;
  usd?: number;
  features?: Record<string, string[]>;
};

type GammeSpec = {
  id: string;
  label: string;
  badge?: string;
  title?: string;
  desc?: string;
  packs?: PackSpec[];
};

type PeriodiciteSpec = {
  id: string;
  label: string;
  months: number;
};

/** Attribution automatique régime/gamme/pack depuis le chiffre d'affaires
 *  (mandat 2026-12-31, fiscalité) : le CA saisi à l'étape 1 détermine le
 *  régime fiscal ET le forfait ; changement réservé au support. */
type CaAutoAssignRule = {
  /** Bornes CA en FCFA — min inclusif, max exclusif (null = ouvert). */
  min?: number;
  max?: number;
  gamme: string;
  pack: string;
  regime: string;
  classe: string;
  forfait: string;
  prixMoisFCFA: number;
};

type CaAutoAssignSpec = {
  caField: string;
  regimeField: string;
  rules: CaAutoAssignRule[];
};

type InvoiceDetailSpec = {
  label: string;
  serviceLine: string;
  amountFCFA: number;
  companyName?: string;
  companyNiu?: string;
  companyRccm?: string;
  companyAddress?: string;
  companyPhone?: string;
  companyEmail?: string;
  invoiceLabel?: string;
  invoiceNumLabel?: string;
  invoiceDateLabel?: string;
  billedToLabel?: string;
  serviceLabel?: string;
  periodLabel?: string;
  designationLabel?: string;
  amountLabel?: string;
  totalLabel?: string;
  footer?: string;
  footerEnd?: string;
};

type KycCheckSpec = {
  title: string;
  text: string;
  alreadyText: string;
  alreadyEnd: string;
};

type PayButtonSpec = { label: string };

export type FormSpec = {
  serviceId: string;
  serviceName: string;
  endpoint: string;
  priceFixedFCFA?: number;
  priceLabel?: string;
  contract?: boolean;
  hideStepper?: boolean;
  totalSteps: number;
  formTitle: string;
  formSubtitle?: string;
  steps: StepSpec[];
  gammes?: GammeSpec[];
  packs?: PackSpec[];
  packDetails?: Record<string, PackSpec>;
  periodicites?: PeriodiciteSpec[];
  invoice?: InvoiceDetailSpec;
  invoiceDetail?: InvoiceDetailSpec;
  payButton?: PayButtonSpec;
  checkboxes?: CheckboxSpec[];
  localStorageKey: string;
  successMessage: string;
  successLink: string;
  autoFillFromMe?: string[];
  devisMessage?: string;
  kycCheck?: KycCheckSpec;
  statutStructure?: boolean;
  formeAutre?: boolean;
  rccmNiuConditional?: boolean;
  noImmat?: boolean;
  smartDetection?: boolean;
  thirdDropzone?: boolean;
  kycAlready?: boolean;
  urlPackParam?: boolean;
  lockScroll?: boolean;
  successWithClient?: boolean;
  /** CA → régime + forfait automatiques (fiscalité). */
  caAutoAssign?: CaAutoAssignSpec;
};

type StepSpec = {
  id: number;
  title: string;
  description?: string;
  fields?: FieldSpec[];
  files?: FileDropzoneSpec[];
  radios?: RadioSpec[];
  options?: OptionSpec[];
  checkboxes?: CheckboxSpec[];
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

// BUG-003 : clés écrites par SouscriptionNouveauFlux dans la même clé localStorage
// que le brouillon du formulaire — jamais admises dans le state du formulaire.
const LEGACY_DRAFT_KEYS = [
  "contrat_data", "signer_email", "payer_email", "payment_email",
  "flow_token", "statut", "current_step", "hash_brouillon",
  "paiement_transaction_id", "restoration_token",
] as const;

function emptyState(spec: FormSpec): Record<string, any> {
  const state: Record<string, any> = { options: [], files: {} };
  // BUG-003 : les clés héritées d'un draft backend (SouscriptionNouveauFlux écrit
  // dans la même clé localStorage) ne doivent JAMAIS entrer dans le form,
  // sinon le payload de soumission embarque un contrat_data périmé.
  LEGACY_DRAFT_KEYS.forEach((k) => delete state[k]);
  spec.steps.forEach((step) => {
    step.fields?.forEach((f) => {
      state[f.name] = f.default ?? "";
    });
    step.checkboxes?.forEach((cb) => {
      state[cb.name] = false;
    });
    step.radios?.forEach((r) => {
      // Pas de pré-sélection : l'utilisateur doit choisir activement
      if (state["_radio_" + step.id] === undefined) state["_radio_" + step.id] = "";
    });
  });
  state.chkCgv = false;
  state.chkCadre = false;
  state.chkExactitude = false;
  state.noImmat = false;
  state.gamme = "";
  state.pack = "";
  state.periodicite = "";
  state.statutStructure = "existante";
  state.formeAutre = "";
  state.rccm = "";
  state.niu = "";
  state.kycDone = false;
  return state;
}

function fmtFCFA(n: number): string {
  return n.toLocaleString("fr-FR") + " FCFA";
}

/** Prix affiché : « Sur devis » quand le montant est 0 (forfaits sur devis). */
function fmtPrix(n: number): string {
  return n > 0 ? fmtFCFA(n) : "Sur devis";
}

/** Prix mensuel affiché : « 35 000 FCFA / mois » ou « Sur devis ». */
function fmtPrixMois(n: number): string {
  return n > 0 ? fmtFCFA(n) + " / mois" : "Sur devis";
}

function meKeyFor(fieldName: string): string {
  // Clés réellement renvoyées par GET /api/v1/auth/me (AuthController::me) :
  // name, email, telephone (+ kyc_status, email_verified). Les autres clés
  // (civilite, nationalité, adresse…) ne sont pas encore exposées par /me :
  // le préremplissage se limite aux champs disponibles.
  const map: Record<string, string> = {
    nomComplet: "name",
    nom: "name",
    civilite: "civilite",
    nationalite: "nationality",
    email: "email",
    telephone: "telephone",
    adresse: "address",
    ville: "city",
    rccm: "rccm",
    niu: "niu",
  };
  return map[fieldName] ?? fieldName;
}

/** Groupes d'options d'une combobox (source unique : lib/contrats-types.ts).
 *  Mandat 2027-01 : un groupe terminal « Hors catalogue » avec l'option
 *  « Autre » est ajouté en fin de liste — sa sélection ouvre la modale
 *  d'orientation vers le support (mode « Type de contrat »). */
function comboboxGroupsFor(field: FieldSpec): ComboboxGroup[] {
  if (field.comboboxSource === "contrats-types") {
    return [...CONTRATS_CATEGORIES, CONTRATS_AUTRE_GROUPE].map((c) => ({
      label: c.label,
      options: c.types.map((t) => ({ value: t.id, label: t.label, price: t.price })),
    }));
  }
  return [];
}

function isFieldVisible(field: FieldSpec, form: Record<string, any>): boolean {
  if (!field.dependsOn) return true;
  return form[field.dependsOn.field] === field.dependsOn.value;
}

function isFieldRequired(field: FieldSpec, form: Record<string, any>): boolean {
  if (field.requiredIf) {
    return form[field.requiredIf.field] === field.requiredIf.value;
  }
  return field.required ?? false;
}

/**
 * Détermine si un brouillon contient des saisies utilisateur réelles.
 * Ignore les métadonnées (step, savedAt, statutStructure) et les collections
 * vides (options, files). Retourne false si le brouillon est vide ou invalide.
 */
function isDraftMeaningful(draft: Record<string, any>, spec: FormSpec): boolean {
  const empty = emptyState(spec);
  const ignoredKeys = ["step", "savedAt", "options", "files"];
  const keys = Object.keys(draft);
  if (keys.length === 0) return false;
  let meaningful = false;
  for (const k of keys) {
    if (ignoredKeys.includes(k)) continue;
    const ev = empty[k];
    const v = draft[k];
    if (ev === undefined) continue;
    if (Array.isArray(ev)) {
      if (JSON.stringify(ev) !== JSON.stringify(v)) meaningful = true;
    } else if (typeof ev === "object" && ev !== null) {
      if (JSON.stringify(ev) !== JSON.stringify(v)) meaningful = true;
    } else if (ev !== v) {
      meaningful = true;
    }
  }
  return meaningful;
}

// ============================================================================
// Composant DropzoneGen — extrait hors de GeneriqueFormulaire
// Modèle identique à l'ancien formulaire (SouscriptionNouveauFlux.tsx) :
// état local, attribut HTML "hidden" sur l'input, aucun style CSS bloquant.
// Cela évite que le composant ne soit recréé à chaque render du parent.
// ============================================================================
interface DropzoneGenProps {
  field: FileDropzoneSpec;
  file: File | null | undefined;
  onFileChange: (file: File) => void;
  onReject?: (message: string) => void;
  dragOver: string | null;
  onDragOver: (id: string) => void;
  onDragLeave: () => void;
  onDrop: (files: FileList) => void;
}

// F27 (audit défaillance 27) : validateFile et MAX_FILE_SIZE au niveau module —
// définis dans le composant parent, ils étaient hors de portée de DropzoneGen
// (ReferenceError au dépôt d'un fichier trop lourd / de mauvais type).
const MAX_FILE_SIZE = 8 * 1024 * 1024; // 8 Mo (marge sous la limite 10 Mo backend/nginx)

function validateFile(file: File, accept: string): string | null {
  if (file.size > MAX_FILE_SIZE) {
    return `Le fichier "${file.name}" est trop lourd (max 8 Mo).`;
  }
  const acceptTypes = accept
    .split(",")
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean);
  if (acceptTypes.length === 0) return null;
  const mime = file.type.toLowerCase();
  const nameLower = file.name.toLowerCase();
  const matches = acceptTypes.some((t) => {
    if (t.startsWith(".")) {
      return nameLower.endsWith(t);
    }
    if (t.endsWith("/*")) {
      return mime.startsWith(t.slice(0, -1));
    }
    return mime === t;
  });
  if (!matches) {
    return `Le fichier "${file.name}" n'a pas un type accepté (${accept}).`;
  }
  return null;
}

function DropzoneGen({
  field,
  file,
  onFileChange,
  onReject,
  dragOver,
  onDragOver,
  onDragLeave,
  onDrop,
}: DropzoneGenProps) {
  const fieldId = "step-dz-" + field.id;
  return (
    <div
      className={
        "dropzone" +
        (field.required ? " required" : "") +
        (file ? " has-file" : "") +
        (dragOver === field.id ? " drag-over" : "")
      }
      id={"step-dz-" + field.id}
      onClick={() => document.getElementById(fieldId + "-input")?.click()}
      onDragOver={(e) => { e.preventDefault(); onDragOver(field.id); }}
      onDragLeave={onDragLeave}
      onDrop={(e) => {
        e.preventDefault();
        onDragLeave();
        if (e.dataTransfer.files.length) {
          const file = e.dataTransfer.files[0];
          const err = validateFile(file, field.accept);
          if (err) {
            onReject?.(err);
            return;
          }
          onDrop(e.dataTransfer.files);
        }
      }}
      style={{ cursor: "pointer" }}
    >
      <svg className="dropzone-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
      </svg>
      <h5>{field.title} {field.required && <em className="req">*</em>}</h5>
      <p>{field.hint}</p>
      {/* Limite affichée côté front (2026-11-30) : le backend accepte 10 Mo max,
          on demande 8 Mo pour garder une marge sous la limite nginx/app. */}
      <p>Taille maximale : 8 Mo par fichier</p>
      <span className="dz-filename">{file ? `📄 ${file.name} (${Math.round(file.size / 1024)} Ko)` : ""}</span>
      <input
        id={fieldId + "-input"}
        type="file"
        name={field.id}
        hidden
        accept={field.accept}
        onChange={(e) => {
          if (e.target.files?.length) {
            const file = e.target.files[0];
            const err = validateFile(file, field.accept);
            if (err) {
              onReject?.(err);
              return;
            }
            onFileChange(file);
          }
        }}
      />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Composant principal
// ---------------------------------------------------------------------------

interface GeneriqueFormulaireProps {
  locale?: Locale;
  spec: FormSpec;
  /** Callback facultatif appelé après une soumission réussie (handleSubmit interne).
   * Permet à un adapter (ex: SouscriptionCreationAdapter) d'ajouter une logique
   * post-soumission spécifique sans dupliquer la validation/upload/envoi API. */
  onSubmit?: (formData: Record<string, any>) => void | Promise<void>;
}

export default function GeneriqueFormulaire({ locale = "fr", spec, onSubmit }: GeneriqueFormulaireProps) {
  /**
   * ============================================================================
   * DRAFT RECOVERY — voir DRAFT_RECOVERY.md dans ce même dossier pour la
   * documentation complète du fonctionnement (sauvegarde localStorage, chargement,
   * modal de reprise, boutons Reprendre/Recommencer, corrections de bugs).
   * ============================================================================
   */
  const t = getPageDictionary(locale, "generiqueFormulaire");
  const routes = routesFor(locale);
  const verif = useEmailVerification();

  const [step, setStep] = useState(1);
  const [form, setForm] = useState<Record<string, any>>(emptyState(spec));
  const [errors, setErrors] = useState<string[]>([]);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [apiError, setApiError] = useState<string | null>(null);
  // BUG-001 (session fusion) : double-clic sur « Procéder à la Signature »
  // créait 2 souscriptions + 2 dossiers (le bouton restait actif pendant
  // l'envoi, qui prend plusieurs secondes). Ce verrou désactive le bouton
  // dès l'entrée dans handleSubmit jusqu'à la redirection.
  const [submitting, setSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [smartModal, setSmartModal] = useState<"closed" | "open" | "blocked">("closed");
  // Mandat 2027-01 — option « Autre » de la combobox types de contrat : sa
  // sélection ouvre une modale qui oriente vers le support (3e mode « Type
  // de contrat » de l'Espace Client).
  const [modalAutreOuverte, setModalAutreOuverte] = useState(false);
  const [savedDraft, setSavedDraft] = useState<any | null>(null);
  const [draftResolved, setDraftResolved] = useState(false);
  const [dragOver, setDragOver] = useState<string | null>(null);
  const [kycDoneServer, setKycDoneServer] = useState<string | null>(null);
  const meRef = useRef<Record<string, string | undefined> | null>(null);
  // Mandat 2026-12 : propriétaire du brouillon = e-mail du compte connecté.
  // Les brouillons locaux sont estampillés de ce propriétaire ; un brouillon
  // d'un autre compte est purgé, jamais proposé à la restauration.
  // null = /me pas encore résolu (ni lecture ni écriture de brouillon avant).
  const [draftOwner, setDraftOwner] = useState<string | null>(null);
  const hasPendingDraft = useRef(false);
  // Mis à true par resumeDraft/restartDraft pour sauter la sauvegarde immédiate
  // qui sinon ré-écrirait le brouillon dans localStorage juste après sa suppression.
  const skipNextSave = useRef(false);
  const [invoice, setInvoice] = useState<{ dateStr: string; num: string } | null>(null);
  const [isCreationStructure, setIsCreationStructure] = useState(spec.statutStructure ? false : true);
  const [debugDialogOpen, setDebugDialogOpen] = useState(false);
  const [debugDialog, setDebugDialog] = useState<{ title: string; message: string }[]>([]);
  // Debug dialogs désactivés en production (2026-11-30)
  const DEBUG_ENABLED = false;

  // ------------------------------------------------------------------
  // TUTORIEL GUIDÉ (mandat 2026-12-30) — ?tuto=1 sur le formulaire :
  // le client remplit le VRAI formulaire, accompagné pas à pas ; le
  // tutoriel s'ARRÊTE à la fin de la phase 1 (aucune donnée envoyée,
  // aucun paiement) et propose de reprendre la souscription pour de vrai.
  // ------------------------------------------------------------------
  const [tutoMode, setTutoMode] = useState(false);
  const [tutoCoachOpen, setTutoCoachOpen] = useState(true);
  const [tutoFinished, setTutoFinished] = useState(false);
  useEffect(() => {
    try {
      setTutoMode(new URLSearchParams(window.location.search).get("tuto") === "1");
    } catch {
      /* ignoré */
    }
  }, []);
  const quitterTuto = useCallback((versTutoriels: boolean) => {
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete("tuto");
      window.history.replaceState(null, "", url.toString());
    } catch {
      /* ignoré */
    }
    setTutoMode(false);
    setTutoFinished(false);
    if (versTutoriels) {
      window.location.href = routes.tutoriels;
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [routes.tutoriels]);
  // La carte d'accompagnement se rouvre à chaque changement d'étape.
  useEffect(() => {
    if (tutoMode) setTutoCoachOpen(true);
  }, [step, tutoMode]);

  const TOTAL_STEPS = spec.totalSteps;
  const DRAFT_KEY = spec.localStorageKey;
  const stepLabels = spec.steps.map((s) => s.title);

  const hasUserEdited = useRef(false);
  // Réponses brutes du backend /api/v1/souscription/upload, alimentées par
  // uploadAllFiles et affichées dans le dialog APRÈS le retour de la requête.
  const uploadRawResponses = useRef<Record<string, any>>({});
  const set = (key: string, value: any) => {
    hasUserEdited.current = true;
    setForm((f) => ({ ...f, [key]: value }));
  };

  // ---------- CA → régime + forfait automatiques (fiscalité) ----------
  // Mandat 2026-12-31 : le chiffre d'affaires saisi à l'étape 1 attribue
  // automatiquement le régime fiscal, la gamme et le pack. L'utilisateur ne
  // peut pas les changer lui-même (une information claire s'affiche s'il
  // essaie) ; pour changer de régime ou de CA, il doit contacter FEDPAWA.
  const caAssign = spec.caAutoAssign;
  const [caRule, setCaRule] = useState<CaAutoAssignRule | null>(null);
  const [caLockNotice, setCaLockNotice] = useState<null | "regime" | "gamme" | "pack">(null);
  useEffect(() => {
    if (!caAssign) return;
    const raw = form[caAssign.caField];
    if (raw === "" || raw == null) {
      setCaRule(null);
      setCaLockNotice(null);
      return;
    }
    const ca = Number(String(raw).replace(/[^\d]/g, ""));
    if (!Number.isFinite(ca) || ca <= 0) return;
    const rule = (caAssign.rules || []).find(
      (r) => (r.min == null || ca >= r.min) && (r.max == null || ca < r.max),
    );
    if (!rule) return;
    setCaRule(rule);
    setCaLockNotice(null);
    // Régime + gamme + pack posés en une seule opération d'état.
    setForm((prev) => ({
      ...prev,
      [caAssign.regimeField]: rule.regime,
      gamme: rule.gamme,
      pack: rule.pack,
    }));
  }, [caAssign, form[caAssign?.caField ?? ""]]);

  /** Garde-fou : toute tentative de changer régime/gamme/pack contredit
   *  l'attribution automatique → information claire + valeur conservée. */
  const caGuard = (kind: "regime" | "gamme" | "pack", target: string): boolean => {
    if (!caAssign || !caRule) return false;
    const ok =
      kind === "regime" ? target === caRule.regime
      : kind === "gamme" ? target === caRule.gamme
      : target === caRule.pack;
    if (!ok) {
      setCaLockNotice(kind);
      return true; // bloqué
    }
    return false;
  };

  // ---------- Facture : numéro et date ----------
  useEffect(() => {
    if (!spec.invoiceDetail) return;
    const now = new Date();
    setInvoice({
      dateStr: now.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric" }),
      num: "F-" + now.getFullYear() + "-" + String(now.getTime()).slice(-6),
    });
  }, [spec.invoiceDetail]);

  // ---------- Pré-remplissage depuis /me (incluant RCCM/NIU) ----------
  useEffect(() => {
    (async () => {
      try {
        const me = await fetchMe();
        if (me && (me as any).authenticated) {
          meRef.current = me as unknown as Record<string, string | undefined>;
          // Mandat 2026-12 : le propriétaire des brouillons locaux est le
          // compte connecté (e-mail). Résolu avant toute lecture/écriture.
          setDraftOwner((me as any).email ?? "anon");
          // Auto-remplissage direct via setForm : ne PAS utiliser set() ici,
          // sinon hasUserEdited.current passerait à true et le save effect
          // créerait un brouillon "fantôme" sans aucune saisie utilisateur.
          setForm((prev) => {
            const next: Record<string, any> = { ...prev };
            spec.autoFillFromMe?.forEach((key) => {
              const src = meRef.current![meKeyFor(key)];
              if (!src) return;
              if (!next[key]) next[key] = src;
            });
            return next;
          });
          if (me.kyc_status) setKycDoneServer(me.kyc_status);
        } else {
          setDraftOwner("anon");
        }
      } catch {
        setDraftOwner("anon");
        /* dégradation silencieuse */
      }
    })();
  }, []);

  // ---------- Paramètre URL ?pack= ----------
  useEffect(() => {
    if (!spec.urlPackParam) return;
    try {
      const searchParams = new URLSearchParams(window.location.search);
      const urlPack = searchParams.get("pack");
      if (urlPack && spec.packDetails && spec.packDetails[urlPack]) {
        const gamme = urlPack.startsWith("national-") ? "nationale" : "internationale";
        set("gamme", gamme);
        set("pack", urlPack);
      }
    } catch {
      /* ignoré */
    }
  }, [spec.urlPackParam]);

  // ---------- Pré-remplissage par paramètres URL (mandat 2027-01) ----------
  // Les tableaux de frais administratifs (GrilleFeesAdmin) sont cliquables :
  // chaque ligne pointe vers ce formulaire avec ?formeJuridique=SARLU&
  // capital=… / ?caEstime=… / ?typeActif=Marque / ?typeContrat=contrats-nda.
  // Un paramètre n'est appliqué QUE s'il correspond à un champ réel du spec
  // (jamais step / pack / options / fichiers). Le formulaire s'ouvre à
  // l'étape 1, pré-rempli selon le pack / régime / forfait de la ligne cliquée.
  useEffect(() => {
    try {
      const sp = new URLSearchParams(window.location.search);
      const nomsChamps = new Set<string>();
      for (const st of spec.steps) {
        for (const f of st.fields ?? []) nomsChamps.add(f.name);
      }
      let applique = false;
      sp.forEach((valeur, cle) => {
        if (nomsChamps.has(cle) && valeur) {
          set(cle, valeur);
          applique = true;
        }
      });
      if (applique) setStep(1);
    } catch {
      /* ignoré */
    }
    // Une seule application au montage du spec (les valeurs restent ensuite
    // éditables par l'utilisateur).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spec]);

  // ---------- Chargement brouillon ----------

  useEffect(() => {
    // Mandat 2026-12 : attendre la résolution du propriétaire (/me) avant
    // toute décision de restauration.
    if (draftOwner === null) return;
    const raw = readRawDraft(DRAFT_KEY);
    if (!raw) return;
    const d = raw.data;
    // Brouillon d'un autre compte (ou legacy sans propriétaire) : purge
    // silencieuse. Les données saisies par un compte ne sont JAMAIS montrées
    // à un autre compte sur le même navigateur.
    if (raw.owner !== draftOwner) {
      purgeKey(DRAFT_KEY);
      return;
    }
    if (!isDraftMeaningful(d, spec)) {
      // Brouillon vide ou sans données utilisateur : nettoyer localStorage
      purgeKey(DRAFT_KEY);
      return;
    }
    // Mandat 2026-12 : la restauration redevient un CHOIX utilisateur —
    // le composant « Reprendre / Recommencer » est réactivé (cf. spec
    // cible DRAFT_RECOVERY.md §2) au lieu de la restauration silencieuse.
    skipNextSave.current = true;
    setSavedDraft(d);
    setDraftResolved(false);
    hasPendingDraft.current = true;
  }, [DRAFT_KEY, draftOwner, spec]);

  useEffect(() => {
    // Ne pas écraser un brouillon en attente de reprise (utilisateur n'a pas encore tranché)
    if (hasPendingDraft.current) return;
    // Sauter la sauvegarde immédiate après Reprendre/Recommencer : le brouillon
    // vient d'être consommé/purgé, setForm/setStep ne doivent pas le re-sauvegarder.
    if (skipNextSave.current) {
      skipNextSave.current = false;
      return;
    }
    // Ne sauvegarder que si l'utilisateur a réellement édité un champ.
    // Évite les brouillons fantômes créés par l'auto-remplissage /me seul.
    if (!hasUserEdited.current) {
      return;
    }
    // Ne pas sauvegarder tant que le propriétaire n'est pas résolu : le
    // brouillon doit être estampillé du bon compte (mandat 2026-12).
    if (draftOwner === null) {
      return;
    }
    // Ne pas sauvegarder si le formulaire ne contient pas de saisies utilisateur réelles
    if (!isDraftMeaningful(form, spec)) {
      return;
    }
    try {
      const draft: any = { ...form, step, savedAt: new Date().toISOString() };
      delete draft.files;
      delete draft.options;
      writeDraft(DRAFT_KEY, draft, draftOwner);
    } catch {
      /* quota / navigation privée */
    }
  }, [form, step, DRAFT_KEY, draftOwner]);

  // ---------- Pré-sélection par défaut de la gamme et du pack ----------
  // Quand l'utilisateur arrive à l'étape qui présente une gamme et un pack
  // sans qu'aucune gamme ne soit choisie, pré-sélectionner la première gamme
  // et son premier pack afin que le champ Pack ne reste pas vide (bloquant le Suivant).
  useEffect(() => {
    const stepDef = spec.steps.find((s) => s.id === step);
    const hasGammePack = stepDef?.fields?.some((f) => f.name === "gamme" || f.name === "pack");
    if (hasGammePack && (spec.gammes?.length ?? 0) > 0 && !form.gamme) {
      const gamme = (spec.gammes ?? [])[0];
      const packId = gamme.packs?.[0]?.id ?? "";
      setForm((prev) => ({ ...prev, gamme: gamme.id, pack: packId }));
      hasUserEdited.current = true;
    }
  }, [step]);

  // ---------- Verrou du scroll pendant modale de reprise ----------

  useEffect(() => {
    if (!spec.lockScroll) return;
    const shouldLock = !!savedDraft && !draftResolved;
    // Ne toucher à overflow que quand on verrouille ; ne jamais écrire "" à la place
    // de la valeur d'origine quand on ne verrouille pas.
    if (!shouldLock) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [savedDraft, draftResolved, spec.lockScroll]);

  // Sécurité : quand le dialog de debug s'affiche, son contenu (réponses brutes
  // backend /upload et /souscription) est aussi écrit dans la console.
  useEffect(() => {
    if (debugDialog.length > 0) {
      const last = debugDialog[debugDialog.length - 1];
    }
  }, [debugDialog]);

  const resumeDraft = () => {
    // Sauter la prochaine sauvegarde : setForm/setStep ci-dessous ne doivent pas
    // réécrire le brouillon (déjà conservé) juste après la reprise.
    skipNextSave.current = true;
    const d = savedDraft;
    if (d) {
      // Fusionner le brouillon avec l'état vide pour garantir des champs propres
      const merged: any = { ...emptyState(spec), ...d, options: [], files: {} };
      delete merged[DRAFT_OWNER_FIELD]; // champ interne, jamais affiché ni renvoyé
      LEGACY_DRAFT_KEYS.forEach((k) => delete merged[k]); // BUG-003
      setForm(merged);
      const nextStep =
        typeof d.step === "number" && d.step >= 1 && d.step <= TOTAL_STEPS ? d.step : 1;
      setStep(nextStep);
      // FIX (fusion gemini) : le pack choisi sur la page tarif (?pack=...) doit
      // gagner sur le pack du brouillon restauré — sinon l'utilisateur qui a
      // cliqué BUSINESS se retrouve facturé le pack du brouillon précédent.
      try {
        const up = new URLSearchParams(window.location.search).get("pack");
        if (up && spec.packDetails?.[up] && merged.pack !== up) {
          setForm((prev: Record<string, any>) => ({
            ...prev,
            pack: up,
            gamme: up.startsWith("national-") ? "nationale" : "internationale",
          }));
        }
      } catch { /* ignoré */ }
    }
    setSavedDraft(null);
    setDraftResolved(true);
    hasPendingDraft.current = false;
    // CONSERVER le brouillon coûte que coûte : on ne supprime PAS DRAFT_KEY ici.
    // Il n'est purgé que sur soumission réussie (res.ok) ou via "Recommencer".
    // Ainsi, si l'utilisateur recharge sans avoir modifié, le brouillon est toujours là.
  };

  const restartDraft = () => {
    // Sauter la prochaine sauvegarde : setForm/setStep ci-dessous ne doivent pas
    // re-sauvegarder un état juste après la purge de localStorage.
    skipNextSave.current = true;
    try { localStorage.removeItem(DRAFT_KEY); } catch { /* ignoré */ }
    setSavedDraft(null);
    setDraftResolved(true);
    hasPendingDraft.current = false;

    // Réinitialiser proprement : appliquer autoFillFromMe directement dans setForm
    // pour éviter de lire un form périmé dans une boucle avec set().
    const fresh: any = { ...emptyState(spec), options: [], files: {} };
    if (meRef.current) {
      spec.autoFillFromMe?.forEach((key) => {
        const src = meRef.current![meKeyFor(key)];
        if (!src) return;
        if (!fresh[key]) fresh[key] = src;
      });
    }
    setForm(fresh);
    setStep(1);
    hasUserEdited.current = false;
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [step]);

  // ---------- Prix avec pack détaillé ----------
  const months = useMemo(() => {
    // Audit 2026-12-24 : normalisation — les options du select FR sont en
    // casse d'affichage (« Mensuel », « Annuel ») : sans toLowerCase, le
    // total restait au prix MENSUEL quel que soit le choix du client.
    const p = String(form.periodicite || "").toLowerCase();
    if (p === "mensuel") return 1;
    if (p === "semestriel") return 6;
    if (p === "annuel") return 12;
    return 1;
  }, [form.periodicite]);

  const currentPack = useMemo(() => {
    if (!spec.packDetails || !form.pack) return null;
    return spec.packDetails[form.pack] ?? null;
  }, [spec.packDetails, form.pack]);

  // ---------- Grille officielle : frais administratifs + devis ----------
  // Source unique : lib/frais-admin.ts (GRILLE FEDPAWA.pdf). Évalue les
  // frais administratifs officiels (frais & timbres, tarif IGS annuel,
  // taxes OAPI) et détecte les configurations SUR DEVIS PERSONNALISÉ.
  const fraisAdmin: ResultatFraisAdmin = useMemo(
    () => evalueFraisAdmin(spec.serviceId, form),
    [spec.serviceId, form],
  );
  const SUR_DEVIS = fraisAdmin.surDevis;

  const basePrice = useMemo(() => {
    // Honoraires FEDPAWA issus de la grille officielle (OAPI par titre,
    // contrats par acte, IGS par classe, création par forfait) : priorité
    // sur le prix statique du spec.
    if (!SUR_DEVIS && fraisAdmin.honoraireFCFA != null && spec.serviceId !== "domiciliation") {
      return fraisAdmin.honoraireFCFA;
    }
    if (currentPack) return currentPack.priceFCFA;
    return spec.priceFixedFCFA ?? 0;
  }, [fraisAdmin, SUR_DEVIS, currentPack, spec]);

  const totalPrice = useMemo(() =>
    (SUR_DEVIS ? 0 : basePrice) * months,
  [basePrice, months, SUR_DEVIS]);

  // Mandat 2027-01 (GRILLE FEDPAWA) : tout est encaissé via CamPay — le
  // montant à payer = honoraires FEDPAWA + frais administratifs officiels.
  // Aucun règlement à faire ailleurs ; la facture affiche le grand total.
  const adminSomme = useMemo(
    () => (SUR_DEVIS ? 0 : fraisAdmin.lignesAdmin.reduce((s, l) => s + (l.montantFCFA ?? 0), 0)),
    [fraisAdmin, SUR_DEVIS],
  );
  const totalAPayer = useMemo(() => totalPrice + adminSomme, [totalPrice, adminSomme]);

  // ---------- Validation ----------
  function validateStep(n: number): string[] {
    const errs: string[] = [];
    const fieldErrs: Record<string, string[]> = {};
    const f = form;
    const stepDef = spec.steps.find((s) => s.id === n);
    if (!stepDef) return [];

    stepDef.fields?.forEach((field) => {
      if (!isFieldVisible(field, f)) return;
      const v = f[field.name];
      if (isRCCNiuConditional(field, f) && f.statutStructure !== "creation") {
        // RCCM/NIU requis seulement si pas en création
        if ((field.name === "rccm" || field.name === "niu") && !v) {
          errs.push(field.errorRequired || "Champ requis");
          if (!fieldErrs[field.name]) fieldErrs[field.name] = [];
          fieldErrs[field.name].push(field.errorRequired || "Champ requis");
        }
      } else {
        if (isFieldRequired(field, f) && (v == null || String(v).trim() === "")) {
          errs.push(field.errorRequired || "Champ requis");
          if (!fieldErrs[field.name]) fieldErrs[field.name] = [];
          fieldErrs[field.name].push(field.errorRequired || "Champ requis");
        }
      }
      if (field.pattern && v && !new RegExp(field.pattern).test(String(v))) {
        errs.push(field.errorPattern || "Format invalide");
        if (!fieldErrs[field.name]) fieldErrs[field.name] = [];
        fieldErrs[field.name].push(field.errorPattern || "Format invalide");
      }
    });

    stepDef.files?.forEach((file) => {
      if (file.required && !(f.files?.[file.id] instanceof File)) {
        errs.push(`Le fichier ${file.title} est requis`);
      }
    });

    // Radios requises (ex: sélection du type de contrat, statut de la structure)
    if (stepDef.radios && stepDef.radios.length > 0) {
      const radioKey = "_radio_" + stepDef.id;
      if (!f[radioKey]) {
        errs.push("Veuillez sélectionner une option");
      }
    }

    // Gamme et pack sont déjà validés comme fields normaux
    // dans la boucle stepDef.fields ci-dessus quand ils sont présents à l'étape actuelle.
    // Aucune vérification globale ici : elle causerait des erreurs à tort
    // sur des étapes qui ne demandent pas la gamme ou le pack.

    setFieldErrors(fieldErrs);
    return [...new Set(errs)];
  }

  function isRCCNiuConditional(field: FieldSpec, form: Record<string, any>): boolean {
    return (field.name === "rccm" || field.name === "niu") && !!spec.rccmNiuConditional;
  }

  // ---------- Token CSRF (cookie XSRF-TOKEN de Laravel Sanctum) ----------
  function getCsrfToken(): string | null {
    if (typeof document === "undefined") return null;
    const match = document.cookie.match(/(?:^|; *)XSRF-TOKEN=([^;]*)/);
    return match ? decodeURIComponent(match[1]) : null;
  }

  // ---------- Normalisation téléphone (format Cameroun +237) ----------
  function normalizeTelephone(value: string): string {
    if (!value) return value;
    let s = value.replace(/\s/g, "").replace(/-/g, "");
    if (s.startsWith("+237")) return s;
    if (s.startsWith("237")) return "+" + s;
    if (s.startsWith("0")) return "+237" + s.slice(1);
    return s;
  }

  // Validation fichier : déplacée au niveau module (voir F27 en tête de
  // fichier, fusion gemini) — la copie interne au composant est retirée
  // (doublon, l'appel depuis DropzoneGen hors scope provoquait un
  // ReferenceError 'validateFile is not defined' à l'upload KYC).

  function validateFinal(): string[] {
    const allErrs: string[] = [];
    spec.steps.forEach((s) => {
      allErrs.push(...validateStep(s.id));
    });
    if (spec.checkboxes) {
      spec.checkboxes.forEach((cb) => {
        if (cb.required && !form[cb.name]) {
          allErrs.push(cb.errorRequired || "Champ requis");
        }
      });
    } else if (!spec.invoiceDetail) {
      ["chkCgv", "chkCadre", "chkExactitude"].forEach((k) => {
        if (!form[k]) allErrs.push(`Veuillez cocher ${k}`);
      });
    }

    // --- Validations croisées (spécifiques à certains services) ---
    // Création d'entreprise : capital social >= apports en numéraire
    if (form.capital != null && form.apportsNumeraires != null) {
      const capital = parseFloat(String(form.capital).replace(/\s/g, ""));
      const apports = parseFloat(String(form.apportsNumeraires).replace(/\s/g, ""));
      if (!isNaN(capital) && !isNaN(apports) && capital < apports) {
        allErrs.push("Le capital social doit être supérieur ou égal au montant des apports en numéraire.");
      }
    }
    // OAPI : date de première utilisation <= aujourd'hui
    if (form.datePremiereUtilisation) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const dateUtil = new Date(form.datePremiereUtilisation);
      dateUtil.setHours(0, 0, 0, 0);
      if (dateUtil > today) {
        allErrs.push("La date de première utilisation ne peut pas être postérieure à aujourd'hui.");
      }
    }

    return [...new Set(allErrs)];
  }

  function domNext() {
    const errs = validateStep(step);
    if (errs.length) { setErrors(errs); return; }
    setErrors([]);
    if (step < TOTAL_STEPS) setStep(step + 1);
  }

  function domPrev() {
    if (step > 1) setStep(step - 1);
  }

  function goToStep(n: number) {
    if (n >= 1 && n <= TOTAL_STEPS) setStep(n);
  }

  // ---------- Smart-détection noImmat ----------
  const handleNoImmat = (checked: boolean) => {
    set("noImmat", checked);
    if (checked) setSmartModal("open");
    else setSmartModal("closed");
  };

  // ---------- Sélecteur gamme (cartes cliquables) ----------
  const handleGammeChange = (id: string) => {
    // CA → gamme automatique : tentative de changer de gamme → information,
    // la gamme attribuée selon le chiffre d'affaires est conservée.
    if (caGuard("gamme", id)) return;
    const gamme = spec.gammes?.find((g) => g.id === id);
    const packId = gamme?.packs?.[0]?.id ?? "";
    // Définir gamme et pack en une seule opération d'état pour éviter
    // que le pack ne reste vide entre deux set() asynchrones.
    setForm((prev) => ({ ...prev, gamme: id, pack: packId }));
    hasUserEdited.current = true;
  };

  // DropzoneGen déplacé hors du composant (définition ci-dessus)

  // ---------- Upload fichiers ----------
  const uploadAllFiles = async (): Promise<Record<string, string>> => {
    const uploaded: Record<string, string> = {};
    uploadRawResponses.current = {};
    const files = form.files || {};
    for (const [fieldId, file] of Object.entries(files)) {
      if (!(file instanceof File)) {
        if (typeof file === "string" && file) {
          uploaded[fieldId] = file;
        }
        continue;
      }
      const formData = new FormData();
      formData.append("file", file);
      try {
        const res = await apiAuthPostForm<any>("/api/v1/souscription/upload", formData);
        uploadRawResponses.current[fieldId] = res;
        if (res.ok && res.path) {
          uploaded[fieldId] = res.path;
        } else {
          const uploadResFull = JSON.stringify(res);
          throw new Error((res.message || "Échec upload fichier") + " | réponse backend (/upload) COMPLÈTE: " + uploadResFull);
        }
      } catch (err: any) {
        setErrors([err?.message || `Échec upload ${fieldId}`]);
        throw err;
      }
    }
    return uploaded;
  };

  // ---------- Submit ----------
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // BUG-001 : un seul envoi à la fois (le second clic est ignoré)
    if (submitting) return;
    setSubmitting(true);
    try {
    const errs = validateFinal();
    if (errs.length) {
      const bloc1Msg = "DEBUG BLOCAGE 1 — VALIDATION :\n" +
        "errs.length: " + errs.length + "\n" +
        "errs: " + errs.join(", ") + "\n" +
        "TOTAL_STEPS: " + TOTAL_STEPS + "\n" +
        "steps: " + JSON.stringify(spec.steps.map((s) => ({
          id: s.id,
          fields: s.fields?.map((f) => f.name),
          files: s.files?.map((f) => f.id),
          checkboxes: s.checkboxes?.map((c) => c.name),
        }))) + "\n" +
        "form.files: " + JSON.stringify(form.files) + "\n" +
        "form.checkboxes: " + JSON.stringify({ chkCgv: form.chkCgv, chkCadre: form.chkCadre, chkExactitude: form.chkExactitude });
      if (DEBUG_ENABLED) setDebugDialogOpen(true);
      setDebugDialog(prev => [...(prev || []), { title: "BLOCAGE 1 — VALIDATION", message: bloc1Msg }]);
      setErrors(errs);
      return;
    }
    setErrors([]);
    setApiError(null);

    if (form.noImmat) {
      const bloc2Msg = "DEBUG BLOCAGE 2 — NO IMMAT :\n" +
        "form.noImmat: " + form.noImmat + "\n" +
        "spec.noImmat: " + spec.noImmat + "\n" +
        "form.statutStructure: " + form.statutStructure;
      if (DEBUG_ENABLED) setDebugDialogOpen(true);
      setDebugDialog(prev => [...(prev || []), { title: "BLOCAGE 2 — NO IMMAT", message: bloc2Msg }]);
      setSmartModal("open");
      return;
    }

    try {
      const uploadMsg = "DEBUG BLOCAGE 4 — UPLOAD FICHIERS :\n" +
        "form.files: " + JSON.stringify(form.files) + "\n" +
        "spec files requis: " + JSON.stringify(spec.steps.flatMap((s) => s.files?.map((f) => ({ id: f.id, required: f.required })))) + "\n" +
        "upload en cours...";
      // PAS de dialog ici : la requête /upload est en pending. On loggue seulement
      // dans la console ; le dialog s'ouvrira quand la réponse sera revenue.
      // Filtrer les entrées invalides : ne garder que les File ou les strings non-vides
      const validFiles: Record<string, File | string> = {};
      for (const [fieldId, file] of Object.entries(form.files || {})) {
        if (file instanceof File || (typeof file === "string" && file)) {
          validFiles[fieldId] = file;
        }
      }
      const hasFileUploads = Object.values(validFiles).length > 0;
      const uploadedFiles = await uploadAllFiles();
      // Retour de /upload reçu : on affiche maintenant les réponses brutes.
      if (hasFileUploads) {
      if (DEBUG_ENABLED) setDebugDialogOpen(true);
        setDebugDialog(prev => [...(prev || []), {
          title: "UPLOAD — RÉPONSE BACKEND (/upload)",
          message: "DEBUG UPLOAD — réponses brutes de /api/v1/souscription/upload (retour reçu) :\n" +
            "fichiers uploadés (chemins): " + JSON.stringify(uploadedFiles) + "\n" +
            "reponses brutes: " + JSON.stringify(uploadRawResponses.current),
        }]);
      }

      const payload: any = { ...form };
      delete payload.files;
      delete payload.options;
      // Code pack backend pour les services à prix fixe (création, contrats) :
      // sans pack explicite, le backend retombait sur son défaut 'oapi-standard'
      // et facturait le mauvais montant (source unique des tarifs désynchronisée).
      // Grille officielle : l'évaluation des frais admin tranche le pack réel
      // (OAPI par titre, contrats par acte, IGS par classe, création/devis).
      if (fraisAdmin.packCode && spec.serviceId !== "domiciliation") {
        payload.pack = fraisAdmin.packCode;
      } else if (!payload.pack && (spec as any).packCode) {
        payload.pack = (spec as any).packCode;
      }
      if (currentPack) payload.planLabel = currentPack.label;
      // Mandat 2027-01 : le prix envoyé (ignoré par le serveur qui recalcul)
      // reflète le GRAND TOTAL = honoraires + frais administratifs.
      payload.prix = totalAPayer;
      // Détail tarifaire officiel embarqué dans le dossier (repris par la
      // facture de la phase 2) : honoraires vs frais administratifs.
      payload.sur_devis = SUR_DEVIS;
      if (SUR_DEVIS) payload.criteres_devis = fraisAdmin.criteresDevis;
      payload.frais_admin = {
        lignes: fraisAdmin.lignesAdmin,
        honoraireLibelle: fraisAdmin.honoraireLibelle,
        honoraireFCFA: SUR_DEVIS ? null : basePrice,
        totalFCFA: SUR_DEVIS ? null : totalAPayer,
        note: NOTE_FRAIS_ADMIN_OFFICIELS,
      };
      // BUG-003 : purger les clés héritées d'un draft backend puis reconstruire
      // contrat_data depuis la saisie COURANTE du formulaire.
      LEGACY_DRAFT_KEYS.forEach((k) => delete payload[k]);
      payload.contrat_data = { ...payload };
      Object.assign(payload, uploadedFiles);

      // Normaliser le téléphone avant envoi
      if (payload.telephone) payload.telephone = normalizeTelephone(payload.telephone);
      // Token CSRF (cookie XSRF-TOKEN de Laravel Sanctum)
      const csrfToken = getCsrfToken();
      payload._token = csrfToken || ''; // Always include _token to prevent 419 Page Expired rejection

      // ALERTE DEBUG : afficher les données sensibles avant envoi
      const debugPayload = { ...payload };
      delete debugPayload.files;
      delete debugPayload.options;
      const envoiMsg = "DEBUG ENVOI SOUSCRIPTION :\n" +
        "prix: " + payload.prix + "\n" +
        "totalPrice: " + totalPrice + "\n" +
        "totalAPayer (honoraires + frais admin): " + totalAPayer + "\n" +
        "currentPack: " + (currentPack ? currentPack.label + " (" + currentPack.priceFCFA + ")" : "null") + "\n" +
        "form.pack: " + form.pack + "\n" +
        "form.periodicite: " + form.periodicite + "\n" +
        "payload complet: " + JSON.stringify(debugPayload);
      // PAS de dialog ici : la requête /souscription est en pending. Le payload part
      // en console ; le dialog s'ouvrira sur la réponse reçue (BLOCAGE 5/7).
      // Ne rien effacer : garder tout l'historique des blocages (1, 2, 3, etc.)
      // pour qu'ils s'affichent en cumul avec le blocage final (5 ou 6).
      // L'entrée UPLOAD est remplacée naturellement si elle existe déjà.

      if (verif.unverified) {
        const bloc3Msg = "DEBUG BLOCAGE 3 — EMAIL NON VERIFIE :\n" +
          "verif.unverified: " + verif.unverified + "\n" +
          "verif.status: " + verif.status + "\n" +
          "verif.gateOpen: " + verif.gateOpen;
      if (DEBUG_ENABLED) setDebugDialogOpen(true);
        setDebugDialog(prev => [...(prev || []), { title: "BLOCAGE 3 — EMAIL NON VERIFIE", message: bloc3Msg }]);
        verif.requestGate();
        return;
      }
      // BUG-007 : Mock API quand l'origine est down / bypass auth pour tests locaux.
      // Si l'API est inaccessible (erreur réseau, status 0), on simule une réponse
      // de succès pour permettre le parcours utilisateur en mode dégradé.
      let res: any;
      try {
        res = await apiAuthPost<any>(spec.endpoint, payload);
      } catch (err: any) {
        // Bug-007 corrigé : plus de mock succès faux positif.
        // On laisse l'erreur remonter vers l'utilisateur au lieu de simuler un succès.
        throw err;
      }
      if (res.ok || res.status === 'payment_pending' || res.status === 'mocked') {
        // Mandat 2026-12 : purge aussi des célébrations/paiements d'un éventuel
        // dossier précédent pour éviter toute fuite inter-comptes.
        purgeKey('fedpawa_celebration');
        purgeKey('fedpawa_celebration_service');
        purgeKey(DRAFT_KEY);
        // Bug phase 2 (2026-12-30) : purge AUSSI la référence de redirection
        // d'un dossier précédent — sinon, si la création du nouveau dossier
        // échoue, le tunnel rechargeait l'ANCIEN dossier depuis localStorage
        // et le client risquait de payer le mauvais dossier.
        try {
          localStorage.removeItem(REDIRECT_DRAFT_ID_KEY);
          localStorage.removeItem(REDIRECT_DRAFT_OWNER_KEY);
        } catch { /* localStorage indisponible */ }
        // Callback post-soumission pour adapter (ex: SouscriptionCreationAdapter).
        // Appelée après validation + envoi API + purge du brouillon, avant la création du draft
        // et la redirection interne. L'adapter ne doit PAS rediriger ici : GeneriqueFormulaire
        // gère déjà la redirection vers le flux Signature → Paiement.
        if (onSubmit) {
          try { await onSubmit(form); } catch { /* erreur adapter non bloquante */ }
        }
        // Stocker le draftId pour la redirection vers le flux unifié Signature → Paiement
        // (déclaré plus bas après création du ContractDraft)
        // Grille officielle — SUR DEVIS PERSONNALISÉ : PAS de phase 2 (signature /
        // paiement). On mémorise le contexte (service + critères) pour la page
        // dédiée et l'onglet Support de l'Espace Client, puis on y redirige.
        if (SUR_DEVIS) {
          try {
            sessionStorage.setItem(
              "fedpawa_devis_perso",
              JSON.stringify({
                service: spec.serviceName,
                serviceId: spec.serviceId,
                criteres: fraisAdmin.criteresDevis,
                at: Date.now(),
              }),
            );
          } catch { /* stockage indisponible : la page saura retomber sur le service */ }
          setSubmitting(false);
          window.location.href =
            "/souscription/devis-personnalise?service=" + encodeURIComponent(spec.serviceId);
          return;
        }
        // Créer un ContractDraft pour le flux signature/paiement (nouveau flux)
        // afin que /souscription/{id}/preview retrouve le dossier
        let newDraftId = null;
        let restorationToken = null;
        try {
          // BUG 0 FCFA (mandat 2026-12-24) : pour les services à prix fixe
          // (création, contrats, OAPI, fiscalité simplifiée), form.pack est
          // VIDE (pas d'étape packs) — le draft était créé avec pack:"" et
          // l'API répondait 422 (pack requis), échec avalé silencieusement :
          // plus de draft en phase 2, d'où « 0 FCFA » partout. On retombe
          // désormais sur le code pack du spec, et on transmet la périodicité
          // pour que le montant serveur soit exact (mensuel/semestriel/annuel).
          const draftPack = fraisAdmin.packCode || form.pack || (spec as any).packCode || payload.pack;
          const draftRes = await apiAuthPost<any>("/api/v1/souscription/draft", {
            email: form.email,
            pack: draftPack,
            periodicite: String(form.periodicite || "mensuel").toLowerCase(),
            nom: form.denomination,
            entreprise: form.denomination,
            telephone: form.telephone,
            adresse: form.adresse,
            rccm: form.rccm,
            niu: form.niu,
            representant: form.nomComplet,
            qualite: form.fonction || "Représentant légal",
            // Grille officielle : détail tarifaire (honoraires vs frais
            // administratifs) conservé dans le dossier pour la facture.
            frais_admin: payload.frais_admin,
          });
          if (draftRes.ok || draftRes.status === 'draft_created') {
            newDraftId = draftRes.draft_id;
            restorationToken = draftRes.restoration_token;
            if (newDraftId) {
              localStorage.setItem('fedpawa_redirect_draft_id', String(newDraftId));
              // Mandat 2026-12 : le dossier redirigé est estampillé du compte
              // connecté — le fallback localStorage du tunnel vérifie ce
              // propriétaire avant de recharger le dossier.
              localStorage.setItem(REDIRECT_DRAFT_OWNER_KEY, meRef.current?.email ?? draftOwner ?? 'anon');
            }
            // fedpawa_redirect_token : clé morte (le token circule par l'URL) —
            // plus écrite.
          }
        } catch {
          /* création du ContractDraft échouée : on garde le draftId de la réponse */
        }

        // Bug phase 2 (2026-12-30) : le repli res.subscription_id est retiré —
        // c'est un ID d'ABONNEMENT (table abonnements), pas un ID de dossier
        // (contract_drafts) : la garde « PLUS DE REDIRECTION MUETTE » était
        // rendue inopérante et un échec de création du draft redirigeait quand
        // même vers la phase 2 (mauvais dossier ou spinner infini).
        const draftId = newDraftId ?? (res.draft_id ?? res.id ?? res.draftId);
        // Audit 2026-12-24 : PLUS DE REDIRECTION MUETTE VERS UNE PAGE CASSEE.
        // Avant : si la création du dossier échouait (échec avalé), on
        // redirigeait quand même vers la phase 2, qui restait bloquée sur
        // « Chargement de l'aperçu… » sans aucune erreur — parcours mort.
        if (!draftId) {
          setSubmitting(false);
          setApiError(
            "Votre souscription est enregistrée, mais la préparation de votre dossier a échoué. " +
            "Patientez quelques secondes puis réessayez la soumission ; si le problème persiste, " +
            "contactez notre support (le paiement n'a pas été débité).",
          );
          window.scrollTo({ top: 0, behavior: "smooth" });
          return;
        }
        // fedpawa_payment_pending : clé morte — plus écrite.
        // Redirection vers le nouveau flux unifié (SouscriptionNouveauFlux)
        // avec token de restauration si disponible (reprise de session possible)
        const redirectUrl = restorationToken
          ? `/souscription/signature-paiement?token=${restorationToken}&service=${spec.serviceId}`
          : `/souscription/signature-paiement?service=${spec.serviceId}`;
        const bloc7Msg = "DEBUG BLOCAGE 7 — REDIRECTION :\n" +
          "res.ok: " + res.ok + "\n" +
          "draftId: " + (draftId || 'AUCUN') + "\n" +
          "redirectUrl: " + redirectUrl + "\n" +
          "localStorage fedpawa_redirect_draft_id: " + (localStorage.getItem('fedpawa_redirect_draft_id') || 'rien') + "\n" +
          "restoration_token: " + (restorationToken || 'rien') + "\n" +
          "reponse brute (/souscription): " + JSON.stringify(res);
      if (DEBUG_ENABLED) setDebugDialogOpen(true);
        setDebugDialog(prev => [...(prev || []), { title: "BLOCAGE 7 — REDIRECTION", message: bloc7Msg }]);
        window.location.href = redirectUrl;
      } else {
        // ALERTE DEBUG : réponse d'erreur de l'API
        const bloc5Msg = "DEBUG BLOCAGE 5 — REPONSE API ERREUR :\n" +
          "spec.endpoint: " + spec.endpoint + "\n" +
          "res.ok: " + res.ok + "\n" +
          "res.status: " + (res.status || 'inconnu') + "\n" +
          "res.message: " + (res.message || 'aucun') + "\n" +
          "res.error: " + (res.error || 'aucun') + "\n" +
          "payload.prix: " + payload.prix + "\n" +
          "payload.pack: " + payload.pack + "\n" +
          "payload.periodicite: " + payload.periodicite + "\n" +
          "payload.email: " + payload.email + "\n" +
          "draftId resolu: " + ((res.draft_id ?? res.id ?? res.draftId) || 'AUCUN') + "\n" +
          "reponse brute: " + JSON.stringify(res) + "\n" +
          "reponse backend (/souscription) COMPLÈTE (sans troncature): " + JSON.stringify(res);
        if (DEBUG_ENABLED) setDebugDialogOpen(true);
        setDebugDialog(prev => [...(prev || []), { title: "BLOCAGE 5 — REPONSE API ERREUR", message: bloc5Msg }]);
        // Message explicite et actionnable selon le type d'échec (directive UX) :
        // 5xx → service indisponible + conduite à tenir ; 4xx → message métier
        // du serveur (souvent un champ précis à corriger) ; sinon message neutre.
        setApiError(
          res.status === 500 || res.status === 502 || res.status === 503
            ? "Le service est momentanément indisponible. Réessayez dans quelques minutes ; si le problème persiste, contactez notre support (contact@fedpawa.com)."
            : res.message || res.error || "Votre dossier n'a pas pu être créé. Vérifiez les champs signalés en rouge puis réessayez.",
        );
      }
    } catch (err: any) {
      // ALERTE DEBUG : exception réseau/API
      const bloc6Msg = "DEBUG BLOCAGE 6 — EXCEPTION :\n" +
        "err.message: " + (err?.message || 'aucun') + "\n" +
        "err.status: " + (err?.status || 'aucun') + "\n" +
        "isEmailNonVerifieError: " + isEmailNonVerifieError(err) + "\n" +
        "detail: " + JSON.stringify(err) + "\n" +
        "exception backend COMPLÈTE (sans troncature): " + JSON.stringify(err);
      if (DEBUG_ENABLED) setDebugDialogOpen(true);
      setDebugDialog(prev => [...(prev || []), { title: "BLOCAGE 6 — EXCEPTION", message: bloc6Msg }]);
      if (isEmailNonVerifieError(err)) {
        verif.requestGate();
        return;
      }
      // BUG-004 : un 422 métier (err.status > 0) n'est PAS une erreur réseau —
      // afficher le message réel du serveur (ex. « The nationalite field is required. »)
      // pour que l'utilisateur sache quel champ corriger. « Erreur réseau » est
      // réservé au transport (err.status === 0 / ApiError sans statut HTTP).
      if (err && typeof err === "object" && "status" in err && (err as any).status > 0 && (err as any).message) {
        setApiError((err as any).message);
      } else {
        setApiError(
          "Impossible de joindre le service. Vérifiez votre connexion internet puis réessayez ; si le problème persiste, contactez notre support (contact@fedpawa.com).",
        );
      }
    }
    } finally {
      // BUG-001 : libère le verrou quoi qu'il arrive (le succès redirige
      // via window.location.href — le finally s'exécute avant la navigation)
      setSubmitting(false);
    }
  };

  const gateModalOpen =
    verif.status === "unverified" ||
    (verif.gateOpen && verif.status !== "anonymous" && verif.status !== "verified");
  const resumePending = !!savedDraft && !draftResolved;
  const showResumeModal =
    resumePending && smartModal === "closed";

  // Mentions « signature » (mandat 2026-12) : seul le service domiciliation
  // comporte une signature dans son protocole. Pour les 4 autres services
  // le CTA final parle de paiement — plus de « Procéder à la Signature ».
  // Le serviceId de la spec pilote le libellé.
  const HAS_SIGNATURE = spec.serviceId === "domiciliation";
  // Grille officielle : la configuration relevé du devis personnalisé change
  // la finalité du formulaire — le CTA devient une demande de devis.
  const CTA_FINAL_LABEL = tutoMode
    ? locale === "en"
      ? "Finish the tutorial →"
      : "Terminer le tutoriel →"
    : SUR_DEVIS
    ? "Recevoir mon devis personnalisé →"
    : HAS_SIGNATURE
      ? "Procéder à la Signature →"
      : "Procéder au Paiement →";
  const STEP_FINAL_FALLBACK = SUR_DEVIS
    ? "Validation & Devis personnalisé"
    : HAS_SIGNATURE
      ? "Validation & Signature"
      : "Validation & Paiement";

  // ============================================================================
  // RENDU
  // ============================================================================

  return (
    <>
      {/* STEPPER — affiché sur tous les formulaires */}
      <div className="gen-form-stepper" id="genStepper">
        <div className="gfs-inner">
          {/* Mobile : compteur + libellé courant + barre de progression */}
          <div className="gfs-mobile" id="genStepMobile">
            <div className="gfs-mobile-head">
              <span className="gfs-mobile-count">
                {t.stepCounter || "Étape"} {step}/{TOTAL_STEPS}
              </span>
              <span className="gfs-mobile-label">{stepLabels[step - 1]}</span>
            </div>
            <div className="gfs-mobile-bar">
              <div
                className="gfs-mobile-fill"
                id="genStepFill"
                style={{ width: `${(step / TOTAL_STEPS) * 100}%` }}
              />
            </div>
          </div>
          {/* Desktop : pastilles numérotées reliées, libellés toujours visibles */}
          <ol className="gfs-steps">
            {stepLabels.map((label, i) => {
              const n = i + 1;
              const isActive = n === step;
              const isDone = n < step;
              return (
                <li
                  key={n}
                  className={"gfs-step" + (isActive ? " is-active" : "") + (isDone ? " is-done" : "")}
                  data-step={n}
                  role={isDone ? "button" : undefined}
                  tabIndex={isDone ? 0 : undefined}
                  aria-disabled={isDone ? undefined : true}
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

      <div className="container" style={{ padding: "32px 16px 64px" }}>
        <div className="tunnel-layout-v2">
          <div className="tunnel-card" style={{ padding: 40, boxShadow: "none", border: "1px solid var(--color-border)", maxWidth: 700, margin: "0 auto" }} id="generiqueForm">
            {showSuccess ? (
              <div id="form-success" style={{ textAlign: "center", padding: "60px 20px" }}>
                <div style={{ width: 80, height: 80, margin: "0 auto 24px", borderRadius: "50%", background: "var(--color-primary)", display: "grid", placeItems: "center" }}>
                  <svg viewBox="0 0 24 24" width={40} height={40} fill="none" stroke="#fff" strokeWidth="2.5">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </div>
                <h2 style={{ fontSize: "1.5rem", marginBottom: 12 }}>
                  {t.successTitle || "Demande enregistrée"}
                </h2>
                {spec.successWithClient && form.nomComplet ? (
                  <p style={{ color: "var(--color-text-muted)", maxWidth: 480, margin: "0 auto 8px" }}>
                    Votre dossier a bien été transmis, {form.nomComplet}. Nos équipes vous recontacteront sous 24h.
                  </p>
                ) : (
                  <p style={{ color: "var(--color-text-muted)", maxWidth: 480, margin: "0 auto 8px" }}>
                    {spec.successMessage}
                  </p>
                )}
                <Link href={routes.espaceClient} className="btn btn-primary btn-block">
                  {spec.successLink}
                </Link>
              </div>
            ) : tutoMode && tutoFinished ? (
              /* ==================================================================
                 ÉCRAN DE FIN DU TUTORIEL (mandat 2026-12-30) — la phase 1 est
                 terminée : on ne passe JAMAIS à la phase 2 (paiement)
                 depuis le mode guidé. Deux choix : reprendre la souscription
                 pour de vrai (les données saisies sont conservées) ou
                 retourner à la page Tutoriels.
                 ================================================================== */
              <div className="tuto-end-card">
                <div className="tuto-end-icon" aria-hidden="true">🎉</div>
                <h2 className="tuto-end-title">
                  {locale === "en" ? "Tutorial completed — well done!" : "Fin du tutoriel — bravo !"}
                </h2>
                <p className="tuto-end-text">
                  {locale === "en"
                    ? `You now know how to fill in the ${spec.formTitle} form, step by step. In a real subscription, this is where your file would be created and the payment step would open — nothing was sent and nothing has been paid.`
                    : `Vous savez désormais remplir le formulaire « ${spec.formTitle} », étape par étape. Dans une vraie souscription, c'est ici que votre dossier serait créé puis que l'étape de paiement s'ouvrirait — aucune donnée n'a été envoyée et rien n'a été payé.`}
                </p>
                <p className="tuto-end-text">
                  {locale === "en"
                    ? "Your answers are kept: you can pick up right where you left off."
                    : "Vos réponses sont conservées : vous pouvez reprendre exactement où vous vous êtes arrêté."}
                </p>
                <div className="tuto-end-actions">
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => quitterTuto(false)}
                  >
                    {locale === "en" ? "Resume my subscription for real →" : "Reprendre ma souscription pour de vrai →"}
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => quitterTuto(true)}
                  >
                    {locale === "en" ? "Leave the tutorial" : "Quitter le tutoriel"}
                  </button>
                </div>
              </div>
            ) : (
              <>
                {/* Bandeau TUTORIEL GUIDÉ (?tuto=1) : rassure le client — le
                    vrai formulaire, mais arrêt garanti avant tout paiement. */}
                {tutoMode && (
                  <div className="tuto-banner" role="status">
                    <span className="tuto-banner-icon" aria-hidden="true">🎓</span>
                    <div className="tuto-banner-body">
                      <strong>
                        {locale === "en" ? "Guided tutorial in progress" : "Tutoriel guidé en cours"}
                      </strong>
                      <span>
                        {locale === "en"
                          ? "You are filling in the REAL form, accompanied step by step. It stops at the end of this phase: nothing is sent and no payment will be requested."
                          : "Vous remplissez le VRAI formulaire, accompagné pas à pas. Il s'arrête à la fin de cette phase : rien n'est envoyé et aucun paiement ne vous sera demandé."}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="tuto-banner-quit"
                      onClick={() => quitterTuto(true)}
                    >
                      {locale === "en" ? "Leave" : "Quitter"}
                    </button>
                  </div>
                )}
                <div className="step-header" style={{ marginBottom: 28 }}>
                  {/* Interconnexion : retour à la page de présentation du service
                      (recette utilisateur — chaînage nos-services ↔ service ↔ souscription). */}
                  <Link
                    href={
                      {
                        domiciliation: routes.domiciliation,
                        "creation-entreprise": routes.creationEntreprise,
                        "conseil-fiscal": routes.fiscalite,
                        oapi: routes.oapi,
                        contrats: routes.contrats,
                      }[spec.serviceId] ?? routes.nosServices
                    }
                    className="souscription-back-link"
                  >
                    ← {locale === "en" ? "Back to the service page" : "Revoir la présentation du service"}
                  </Link>
                  <h1 style={{ fontSize: "1.6rem", color: "var(--color-surface, #fff)" }}>
                    {spec.formTitle}
                  </h1>
                  <p style={{ fontSize: "1rem", color: "var(--color-gold, #D4AF37)", fontWeight: 600 }}>
                    {spec.formSubtitle}
                  </p>
                </div>

                {/* CARTE D'ACCOMPAGNEMENT du tutoriel guidé : consigne de
                    l'étape courante (spécifique au service si disponible,
                    sinon construite depuis la spec). Se rouvre à chaque
                    changement d'étape. */}
                {tutoMode && !tutoFinished && (() => {
                  const stepDef = spec.steps.find((s) => s.id === step) ?? spec.steps[step - 1];
                  const consigne =
                    consigneEtape(spec.serviceId, stepDef.id, locale) ??
                    consigneGenerique(
                      stepDef.description,
                      (stepDef.fields ?? []).map((f: any) => f.label).filter(Boolean),
                      locale,
                    );
                  return (
                    <div className="tuto-coach-card">
                      <div className="tuto-coach-head">
                        <span className="tuto-coach-badge">
                          {locale === "en" ? "Guide — step" : "Guide — étape"} {step}/{TOTAL_STEPS}
                        </span>
                        <button
                          type="button"
                          className="tuto-coach-toggle"
                          onClick={() => setTutoCoachOpen((v) => !v)}
                        >
                          {tutoCoachOpen
                            ? locale === "en" ? "Hide" : "Masquer"
                            : locale === "en" ? "Show help" : "Réafficher l'aide"}
                        </button>
                      </div>
                      {tutoCoachOpen && (
                        <>
                          <h3 className="tuto-coach-title">{stepDef.title}</h3>
                          <p className="tuto-coach-text">{consigne.texte}</p>
                          {consigne.astuce && (
                            <p className="tuto-coach-tip">
                              <strong>{locale === "en" ? "Tip: " : "Astuce : "}</strong>
                              {consigne.astuce}
                            </p>
                          )}
                        </>
                      )}
                    </div>
                  );
                })()}

                <form id="generiqueForm" onSubmit={tutoMode ? (e) => e.preventDefault() : handleSubmit}>
                  <style>{`
                    .tunnel-step-content:not(.active) { display: none !important; }
                    .tunnel-step-content.active { display: block !important; }
                  `}</style>
                  {/* Zone d'affichage des erreurs API (distincte des erreurs de validation) */}
                  {apiError && (
                    <div id="api-error" className="form-errors" style={{ display: "block", marginBottom: 20, padding: 14, background: "#fdecea", border: "1px solid #e74c3c", borderRadius: 8, color: "#c0392b" }}>
                      <strong style={{ display: "block", marginBottom: 6 }}>⚠ Erreur API :</strong>
                      <span style={{ display: "block" }}>{apiError}</span>
                    </div>
                  )}
                  {spec.steps.map((stepDef) => (
                    <div
                      key={stepDef.id}
                      className={"tunnel-step-content" + (step === stepDef.id ? " active" : "")}
                      data-step={stepDef.id}
                      style={{ display: step === stepDef.id ? "block" : "none" }}
                    >
                      <section className="form-section">
                        <h2 className="form-section-title">
                          <span className="form-section-num">{stepDef.id}</span> {stepDef.title}
                        </h2>
                        {stepDef.description && <p className="section-intro">{stepDef.description}</p>}

                        {/* Champs texte / select / textarea / date / checkbox */}
                        {stepDef.fields?.filter((f) => f.name !== "gamme" && f.name !== "pack" && isFieldVisible(f, form)).map((field) => {
                          const fieldId = "step-" + stepDef.id + "-" + field.name;
                          const isRCCNNIU = field.name === "rccm" || field.name === "niu";
                          const isRCCNNIURequired = isRCCNNIU && spec.rccmNiuConditional && isCreationStructure;
                          const fieldRequired = isRCCNNIU ? isRCCNNIURequired : isFieldRequired(field, form);
                          // Combobox (recherche instantanée) — ex. type de contrat.
                          // La valeur sélectionnée est un code pack (ex. « contrats-nda »),
                          // directement consommé par lib/frais-admin (fraisAdmin.packCode).
                          if (field.type === "combobox") {
                            return (
                              <ComboboxField
                                key={field.name}
                                id={fieldId}
                                name={field.name}
                                label={field.label}
                                placeholder={field.placeholder}
                                required={fieldRequired}
                                groups={comboboxGroupsFor(field)}
                                value={form[field.name] || ""}
                                onChange={(v) => {
                                  set(field.name, v);
                                  // Mandat 2027-01 : l'option « Autre » ouvre la
                                  // modale d'orientation vers le support.
                                  if (v === CONTRATS_AUTRE_ID) setModalAutreOuverte(true);
                                }}
                                error={Boolean(fieldErrors[field.name])}
                                helpNoteHtml={field.helpNoteHtml}
                                supportHref={routes.espaceClient + "?tab=support"}
                              />
                            );
                          }
                          return (
                            <div key={field.name} className="form-group">
                              <label htmlFor={fieldId}>
                                {field.label} {fieldRequired && <em className="req">*</em>}
                                {field.hint && <span className="field-hint" style={{ fontSize: "0.85rem", color: "var(--color-text-muted)", marginLeft: 6 }}>{field.hint}</span>}
                              </label>
                              {field.type === "select" ? (
                                <select
                                  key={"select-" + step + "-" + field.name}
                                  id={fieldId}
                                  name={field.name}
                                  className={`form-control ${fieldErrors[field.name] ? "error" : ""}`}
                                  required={fieldRequired}
                                  value={form[field.name] || ""}
                                  onChange={(e) => {
                                    // CA → régime automatique : la tentative de
                                    // changer le régime déclenche l'information
                                    // (le régime et le forfait correspondent au
                                    // chiffre d'affaires), la valeur est conservée.
                                    if (caAssign && field.name === caAssign.regimeField && e.target.value) {
                                      if (caGuard("regime", e.target.value)) return;
                                    }
                                    set(field.name, e.target.value);
                                  }}
                                >
                                  <option value="">{field.placeholder || "Sélectionner"}</option>
                                  {field.options?.map((opt) => (
                                    <option
                                      key={opt}
                                      value={field.name === "periodicite" ? String(opt).toLowerCase() : opt}
                                    >
                                      {opt}
                                    </option>
                                  ))}
                                </select>
                              ) : field.type === "textarea" ? (
                                <textarea
                                  id={fieldId}
                                  name={field.name}
                                  className={`form-control ${fieldErrors[field.name] ? "error" : ""}`}
                                  required={fieldRequired}
                                  placeholder={field.placeholder}
                                  value={form[field.name] || ""}
                                  onChange={(e) => set(field.name, e.target.value)}
                                  rows={field.rows || 3}
                                />
                              ) : field.type === "date" ? (
                                <input
                                  type="date"
                                  id={fieldId}
                                  name={field.name}
                                  className={`form-control ${fieldErrors[field.name] ? "error" : ""}`}
                                  required={fieldRequired}
                                  placeholder={field.placeholder}
                                  value={form[field.name] || ""}
                                  onChange={(e) => set(field.name, e.target.value)}
                                />
                              ) : field.type === "checkbox" ? (
                                <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 8 }}>
                                  <input
                                    type="checkbox"
                                    id={fieldId}
                                    name={field.name}
                                    checked={form[field.name] === true}
                                    onChange={(e) => set(field.name, e.target.checked)}
                                  />
                                  <label htmlFor={fieldId}>{field.label}</label>
                                </div>
                              ) : (
                                <input
                                  type={field.type}
                                  id={fieldId}
                                  name={field.name}
                                  className={`form-control ${fieldErrors[field.name] ? "error" : ""}`}
                                  required={fieldRequired}
                                  placeholder={field.placeholder}
                                  value={form[field.name] || ""}
                                  min={field.type === "number" ? "0" : undefined}
                                  onChange={(e) => set(field.name, e.target.value)}
                                />
                              )}
                              {fieldErrors[field.name] && (
                                <span className="error-text">{fieldErrors[field.name][0]}</span>
                              )}
                              {/* CA → régime/forfait automatiques : encadré de
                                  confirmation sous le champ régime. */}
                              {caAssign && field.name === caAssign.regimeField && (
                                <div className="ca-assign-box" role="status">
                                  {caRule ? (
                                    <>
                                      <strong>
                                        D'après votre chiffre d'affaires ({Number(String(form[caAssign.caField]).replace(/[^\d]/g, "")).toLocaleString("fr-FR")} FCFA) :
                                      </strong>{" "}
                                      {caRule.regime} — {caRule.forfait} ({caRule.classe})
                                      {caRule.prixMoisFCFA > 0
                                        ? ` — ${caRule.prixMoisFCFA.toLocaleString("fr-FR")} FCFA / mois`
                                        : " — sur devis personnalisé"}.
                                      <span className="ca-assign-note">
                                        Le régime et le forfait correspondent à votre chiffre d'affaires. Pour en changer,{" "}
                                        <a href="/contact">contactez-nous</a>.
                                      </span>
                                    </>
                                  ) : (
                                    <span className="ca-assign-note">
                                      Saisissez votre chiffre d'affaires : le régime fiscal et le forfait seront attribués automatiquement.
                                    </span>
                                  )}
                                </div>
                              )}
                              {caLockNotice && caAssign && field.name === caAssign.regimeField && (
                                <div className="ca-lock-notice" role="alert">
                                  <strong>Régime et forfait liés à votre chiffre d'affaires.</strong>{" "}
                                  Le régime ({caRule?.regime}) et le forfait ({caRule?.forfait}) correspondent à votre chiffre
                                  d'affaires saisi. Pour changer de régime, de forfait ou de chiffre d'affaires,{" "}
                                  <a href="/contact">contactez-nous</a>.
                                </div>
                              )}
                            </div>
                          );
                        })}

                        {/* #3 Dropzones de fichiers (KYC, logo, etc.) */}
                        {stepDef.files?.map((file) => (
                          <DropzoneGen
                            key={"dropzone-" + step + "-" + file.id}
                            field={file}
                            file={form.files?.[file.id]}
                            onFileChange={(f) =>
                              set("files", { ...form.files, [file.id]: f })
                            }
                            onReject={(msg) => setErrors([msg])}
                            dragOver={dragOver}
                            onDragOver={setDragOver}
                            onDragLeave={() => setDragOver(null)}
                            onDrop={(files) =>
                              set("files", {
                                ...form.files,
                                [file.id]: files[0],
                              })
                            }
                          />
                        ))}

                        {/* Champ formeAutre : rendu par la boucle générique via
                            dependsOn (spec domiciliation) — plus de bloc dédié en
                            doublon (le champ était visible par défaut : bug signalé). */}

                        {/* Radios (#21 radio-pill style) */}
                        {stepDef.radios?.map((radio) => (
                          <div key={radio.id} className="form-group">
                            <label className="radio-pill">
                              <input
                                type="radio"
                                name={"_radio_" + stepDef.id}
                                id={"step-" + stepDef.id + "-radio-" + radio.id}
                                value={radio.id}
                                checked={form["_radio_" + stepDef.id] === radio.id}
                                onChange={() => set("_radio_" + stepDef.id, radio.id)}
                              />
                              {radio.label}
                              {radio.desc && <span className="radio-desc" style={{ fontSize: "0.85rem", color: "var(--color-text-muted)", marginLeft: 6 }}>{radio.desc}</span>}
                            </label>
                          </div>
                        ))}

                        {/* Checkboxes de l'étape (CGV, cadre, exactitude, etc.) */}
                        {stepDef.checkboxes && stepDef.checkboxes.length > 0 && (
                          <div className="checkbox-group" style={{ marginTop: 20, paddingTop: 16, borderTop: "1px solid var(--color-border)" }}>
                            {stepDef.checkboxes.map((cb) => (
                              <label key={cb.name} className="checkbox-line validation-line" style={{ display: "flex", alignItems: "flex-start", gap: 8, marginBottom: 10, cursor: "pointer" }}>
                                <input
                                  type="checkbox"
                                  id={"step-" + stepDef.id + "-" + cb.name}
                                  name={cb.name}
                                  required={cb.required}
                                  checked={form[cb.name] === true}
                                  onChange={(e) => set(cb.name, e.target.checked)}
                                />
                                <span style={{ fontSize: "0.95rem", lineHeight: 1.4 }}>{cb.label}</span>
                              </label>
                            ))}
                            {fieldErrors && Object.keys(fieldErrors).length > 0 && (
                              <div id="form-errors" className="form-errors" style={{ display: "block", marginTop: 12 }}>
                                <strong>Erreurs :</strong>
                                <ul style={{ marginTop: 6, paddingLeft: 20 }}>
                                  {Object.entries(fieldErrors).map(([k, msgs]) => (
                                    <li key={k}>{msgs[0]}</li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>
                        )}

                        {/* #7 Sélecteur gamme (cartes cliquables) — uniquement sur l'étape qui a des champs gamme/pack */}
                        {spec.gammes && spec.gammes.length > 0 && stepDef.fields?.some((f) => f.name === "gamme" || f.name === "pack") && (
                          <>
                            {/* CA → gamme/pack automatiques : rappel du verrouillage
                                par le chiffre d'affaires au-dessus des cartes. */}
                            {caAssign && caRule && (
                              <div className="ca-assign-box ca-assign-box-gamme" role="status">
                                <strong>Gamme et forfait attribués d'après votre chiffre d'affaires.</strong>{" "}
                                Votre chiffre d'affaires correspond à : {caRule.regime} — {caRule.forfait} ({caRule.classe})
                                {caRule.prixMoisFCFA > 0
                                  ? ` — ${caRule.prixMoisFCFA.toLocaleString("fr-FR")} FCFA / mois`
                                  : " — sur devis personnalisé"}
                                . Pour changer de gamme, de forfait ou de chiffre d'affaires, <a href="/contact">contactez-nous</a>.
                              </div>
                            )}
                            {caLockNotice && caAssign && (caLockNotice === "gamme" || caLockNotice === "pack") && (
                              <div className="ca-lock-notice" role="alert">
                                <strong>Gamme et forfait liés à votre chiffre d'affaires.</strong>{" "}
                                La gamme et le forfait ({caRule?.forfait}) correspondent à votre chiffre d'affaires saisi à
                                l'étape 1. Pour changer de régime, de forfait ou de chiffre d'affaires, <a href="/contact">contactez-nous</a>.
                              </div>
                            )}
                            <div className="form-group">
                              <label>Gamme <em className="req">*</em></label>
                              <div className="gamme-grid">
                                {spec.gammes.map((g) => (
                                  <div
                                    key={g.id}
                                    className={
                                      "selectable-card gamme-card" +
                                      (form.gamme === g.id ? " selected" : "")
                                    }
                                    id={"step-" + stepDef.id + "-gamme-" + g.id}
                                    role="radio"
                                    aria-checked={form.gamme === g.id}
                                    tabIndex={0}
                                    onClick={() => handleGammeChange(g.id)}
                                    onKeyDown={(e) => {
                                      // Audit 2026-12-24 (a11y) : la gamme est un
                                      // champ OBLIGATOIRE — sans clavier, un
                                      // utilisateur Tab/Entrée était bloqué.
                                      if (e.key === "Enter" || e.key === " ") {
                                        e.preventDefault();
                                        handleGammeChange(g.id);
                                      }
                                    }}
                                  >
                                    {g.badge && <span className="card-badge">{g.badge}</span>}
                                    <h4>{g.title || g.label}</h4>
                                    {g.desc && <p className="card-desc">{g.desc}</p>}
                                  </div>
                                ))}
                              </div>
                            </div>
                            <div className="form-group" id={"step-" + stepDef.id + "-pack-select-group"}>
                              <label htmlFor={"step-" + stepDef.id + "-pack"}>Pack <em className="req">*</em></label>
                              <select
                                id={"step-" + stepDef.id + "-pack"}
                                name="pack"
                                className="form-control"
                                required
                                value={form.pack || ""}
                                onChange={(e) => {
                                  // CA → pack automatique : tentative de changer
                                  // de forfait → information, pack conservé.
                                  if (e.target.value && caGuard("pack", e.target.value)) return;
                                  set("pack", e.target.value);
                                }}
                              >
                                <option value="" disabled>Sélectionner le pack</option>
                                {(spec.gammes?.find((g) => g.id === form.gamme)?.packs || [])
                                  .map((p) => (
                                    <option key={p.id} value={p.id}>
                                      {p.label} ({fmtPrixMois(p.priceFCFA)})
                                    </option>
                                  ))}
                              </select>
                              <small className="field-hint">Sélectionnez le pack adapté à votre gamme.</small>
                            </div>

                            {/* Détail du pack */}
                            {currentPack && (
                              <div className="pack-detail" id={"step-" + stepDef.id + "-pack-detail"} style={{ display: "block" }}>
                                <div className="pack-detail-head">
                                  <div>
                                    {currentPack.badge && <span className="pack-detail-badge">{currentPack.badge}</span>}
                                    <h4 id={"step-" + stepDef.id + "-pack-name"}>{currentPack.label}</h4>
                                    {currentPack.usd && (
                                      <p className="pack-detail-usd" id={"step-" + stepDef.id + "-pack-usd"}>
                                        {currentPack.usd} $ / mois
                                      </p>
                                    )}
                                  </div>
                                  <div className="pack-detail-price" id={"step-" + stepDef.id + "-pack-price"}>
                                    {fmtPrixMois(currentPack.priceFCFA)}
                                  </div>
                                </div>
                                <ul className="pack-detail-features" id={"step-" + stepDef.id + "-pack-features"}>
                                  {(currentPack.features?.[locale] || []).map((f, i) => (
                                    <li key={i}>{f}</li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </>
                        )}

                        {/* #10 Options multiples avec descriptions */}
                        {stepDef.options && stepDef.options.length > 0 && (
                          <div className="options-grid">
                            <label className="option-label">Options complémentaires :</label>
                            <div className="options-list">
                              {stepDef.options.map((opt) => (
                                <label key={opt.id} className="option-item">
                                  <input
                                    type="checkbox"
                                    value={opt.id}
                                    name={"opt-" + stepDef.id + "-" + opt.id}
                                    checked={form.options?.includes(opt.id)}
                                    onChange={(e) => {
                                      const checked = e.target.checked;
                                      set(
                                        "options",
                                        checked
                                          ? [...form.options, opt.id]
                                          : form.options.filter((o: string) => o !== opt.id)
                                      );
                                    }}
                                  />
                                  {opt.label}
                                  {opt.desc && <span className="option-desc"> — {opt.desc}</span>}
                                </label>
                              ))}
                            </div>
                          </div>
                        )}
                      </section>

                      {/* Erreurs de validation de l'étape (affichées sur toutes les étapes) */}
                      {errors.length > 0 && (
                        <div id={"step-errors-" + stepDef.id} className="form-errors" style={{ display: "block", marginTop: 16, marginBottom: 16, padding: 12, background: "#fdecea", border: "1px solid #e74c3c", borderRadius: 8, color: "#c0392b" }}>
                          <strong style={{ display: "block", marginBottom: 6 }}>⚠ Veuillez corriger les erreurs suivantes avant de continuer :</strong>
                          <ul style={{ marginTop: 0, paddingLeft: 20, marginBottom: 0 }}>
                            {errors.map((m, i) => (
                              <li key={i}>{m}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* #5 Checkbox noImmat (domiciliation) */}
                      {spec.noImmat && stepDef.id === 1 && (
                        <div
                          className="form-group"
                          id={"step-" + stepDef.id + "-noimmat"}
                          style={{
                            background: "var(--color-bg-alt)",
                            padding: "12px 14px",
                            borderRadius: 8,
                            border: "1px dashed var(--color-border)",
                            marginTop: 16,
                          }}
                        >
                          <label
                            style={{
                              display: "flex",
                              alignItems: "flex-start",
                              gap: 12,
                              fontSize: "0.9rem",
                              textTransform: "none",
                              letterSpacing: 0,
                              fontWeight: 500,
                              cursor: "pointer",
                              marginBottom: 4,
                            }}
                          >
                            <input
                              type="checkbox"
                              id={"step-" + stepDef.id + "-noimmat-checkbox"}
                              name="noImmat"
                              className="fp-check"
                              style={{ marginTop: 3 }}
                              checked={form.noImmat}
                              onChange={(e) => handleNoImmat(e.target.checked)}
                            />
                            <span>Je n'ai pas encore de RCCM / NIU</span>
                          </label>
                        </div>
                      )}

                      {/* Navigation : déplacée hors du formulaire (rangée dédiée après les champs) */}

                      {/* Dernière étape : PAS de facture ni de bouton payer avec prix — CTA "Procéder à la Signature" à la place */}
                      {step === TOTAL_STEPS && spec.invoiceDetail && (false as boolean) && (
                        <div
                          id="invoiceBox"
                          className="invoice-box"
                          style={{
                            background: "var(--color-bg-main)",
                            border: "1px solid var(--color-border)",
                            borderRadius: 12,
                            padding: 28,
                            marginBottom: 24,
                            color: "var(--color-heading, #15294D)",
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              flexWrap: "wrap",
                              gap: 16,
                              borderBottom: "2px solid var(--color-primary)",
                              paddingBottom: 16,
                              marginBottom: 20,
                            }}
                          >
                            <div>
                              <strong style={{ fontSize: "1.15rem", color: "var(--color-heading)" }}>
                                {spec.invoiceDetail.companyName || "FEDPAWA CORPORATE SOLUTIONS SARL"}
                              </strong>
                              <div style={{ fontSize: "0.8rem", color: "var(--color-text-muted)" }}>
                                {spec.invoiceDetail.companyNiu && <>{`NIU : ${spec.invoiceDetail.companyNiu}<br />`}</>}
                                {spec.invoiceDetail.companyRccm && <>{`RCCM : ${spec.invoiceDetail.companyRccm}<br />`}</>}
                                {spec.invoiceDetail.companyAddress && <>{`Siège Social : ${spec.invoiceDetail.companyAddress}<br />`}</>}
                                {spec.invoiceDetail.companyPhone && spec.invoiceDetail.companyEmail && <>{
                                  `${spec.invoiceDetail.companyPhone} · ${spec.invoiceDetail.companyEmail}`
                                }</>}
                              </div>
                            </div>
                            <div style={{ textAlign: "right" }}>
                              <div style={{ fontWeight: 700, fontSize: "1rem" }}>
                                {spec.invoiceDetail.invoiceLabel || "Facture proforma"}
                              </div>
                              {invoice && (
                                <>
                                  <div style={{ fontSize: "0.85rem" }}>
                                    {spec.invoiceDetail.invoiceNumLabel || "N°"} {invoice.num}
                                  </div>
                                  <div style={{ fontSize: "0.85rem" }}>
                                    {spec.invoiceDetail.invoiceDateLabel || "Date"} {invoice.dateStr}
                                  </div>
                                </>
                              )}
                            </div>
                          </div>
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              flexWrap: "wrap",
                              gap: 12,
                              marginBottom: 20,
                              fontSize: "0.9rem",
                            }}
                          >
                            <div>
                              <strong>{spec.invoiceDetail.billedToLabel || "Facturé à"}</strong>
                              <br />
                              {form.nomComplet || "Client"}
                              <br />
                              {form.email}
                              <br />
                              {form.telephone}
                            </div>
                            <div style={{ textAlign: "right" }}>
                              <strong>{spec.invoiceDetail.serviceLabel || "Prestation"}</strong>
                              <br />
                              {spec.invoiceDetail.serviceLine}
                              <br />
                              {spec.invoiceDetail.periodLabel && form.periodicite && (
                                <>
                                  <br />
                                  {spec.invoiceDetail.periodLabel} {form.periodicite}
                                </>
                              )}
                            </div>
                          </div>
                          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.9rem", marginBottom: 8 }}>
                            <thead>
                              <tr style={{ background: "var(--color-bg-alt)" }}>
                                <th style={{ textAlign: "left", padding: 10, borderBottom: "1px solid var(--color-border)" }}>
                                  {spec.invoiceDetail.designationLabel || "Désignation"}
                                </th>
                                <th style={{ textAlign: "right", padding: 10, borderBottom: "1px solid var(--color-border)" }}>
                                  {spec.invoiceDetail.amountLabel || "Montant"}
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              <tr>
                                <td style={{ padding: 10, borderBottom: "1px solid var(--color-border)" }}>
                                  {currentPack ? currentPack.label + " — " + spec.invoiceDetail.serviceLine : spec.invoiceDetail.serviceLine}{form.periodicite ? ` (${form.periodicite})` : ""}
                                </td>
                                <td style={{ textAlign: "right", padding: 10, borderBottom: "1px solid var(--color-border)" }}>
                                  {fmtPrix(totalPrice)}
                                </td>
                              </tr>
                              {!SUR_DEVIS && adminSomme > 0 && (
                                <tr>
                                  <td style={{ padding: 10, borderBottom: "1px solid var(--color-border)", fontSize: "0.86rem" }}>
                                    Frais administratifs officiels (encaissés avec les honoraires)
                                  </td>
                                  <td style={{ textAlign: "right", padding: 10, borderBottom: "1px solid var(--color-border)", fontSize: "0.86rem" }}>
                                    {fmtPrix(adminSomme)}
                                  </td>
                                </tr>
                              )}
                              <tr style={{ background: "var(--color-bg-alt)", fontWeight: 700 }}>
                                <td style={{ padding: "12px 10px" }}>{spec.invoiceDetail.totalLabel || "Total"}</td>
                                <td style={{ textAlign: "right", padding: "12px 10px" }}>
                                  {fmtPrix(totalAPayer)}
                                </td>
                              </tr>
                            </tbody>
                          </table>
                          <p style={{ fontSize: "0.78rem", color: "var(--color-text-muted)", marginTop: 10 }}>
                            {spec.invoiceDetail.footer || ""} {totalAPayer.toLocaleString("fr-FR")} {spec.invoiceDetail.footerEnd || ""}
                          </p>
                        </div>
                      )}
                      {/* Détail tarifaire officiel — honoraires FEDPAWA vs frais
                          administratifs (visible dès la souscription, mandat
                          GRILLE FEDPAWA.pdf). N'apparaît QUE si le service a
                          réellement des frais administratifs : la domiciliation
                          n'est pas concernée (mandat 2027-01) — pas de carte
                          « Grille officielle » sur son étape KYC/validation. */}
                      {stepDef.id === step && step === TOTAL_STEPS &&
                        (fraisAdmin.lignesAdmin.length > 0 || fraisAdmin.surDevis) && (
                        <div
                          className="frais-admin-recap"
                          style={{
                            background: "var(--color-bg-alt)",
                            border: "1px solid var(--color-border)",
                            borderRadius: 10,
                            padding: "18px 20px",
                            margin: "20px 0 4px",
                          }}
                        >
                          <h4 style={{ margin: "0 0 10px", fontSize: "0.95rem", color: "var(--color-heading)" }}>
                            Détail tarifaire — Grille officielle
                          </h4>
                          <div style={{ display: "grid", gap: 8 }}>
                            <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                              <strong style={{ fontSize: "0.88rem" }}>{fraisAdmin.honoraireLibelle}</strong>
                              <span style={{ fontSize: "0.88rem", fontWeight: 700, whiteSpace: "nowrap" }}>
                                {SUR_DEVIS ? "Sur devis personnalisé" : fmtPrix(totalPrice)}
                              </span>
                            </div>
                            {fraisAdmin.lignesAdmin.map((l) => (
                              <div key={l.label} style={{ display: "grid", gap: 2, borderTop: "1px dashed var(--color-border)", paddingTop: 8 }}>
                                <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                                  <span style={{ fontSize: "0.85rem" }}>{l.label}</span>
                                  <span style={{ fontSize: "0.85rem", fontWeight: 700, whiteSpace: "nowrap" }}>
                                    {l.montantFCFA != null ? fmtFCFA(l.montantFCFA) : "Au coût réel"}
                                  </span>
                                </div>
                                {l.detail && (
                                  <small style={{ color: "var(--color-text-muted)", fontSize: "0.76rem" }}>{l.detail}</small>
                                )}
                              </div>
                            ))}
                          </div>
                          <p style={{ margin: "12px 0 0", fontSize: "0.76rem", color: "var(--color-text-muted)", lineHeight: 1.55 }}>
                            {SUR_DEVIS ? (
                              <>
                                Au vu de votre configuration ({fraisAdmin.criteresDevis.join(" ; ")}), cette prestation relève d'un
                                <strong> devis personnalisé</strong>. Après validation, vous serez orienté vers votre Espace Client
                                pour solliciter votre devis auprès de notre équipe.
                              </>
                            ) : (
                              NOTE_FRAIS_ADMIN_OFFICIELS
                            )}
                          </p>
                        </div>
                      )}
                      {stepDef.id === step && step === TOTAL_STEPS && (
                        <div style={{ marginTop: 16 }}>
                          {/* En mode tutoriel (?tuto=1) : S'ARRÊTE à la fin de la
                              phase 1 — écran de fin à choix, rien n'est envoyé. */}
                          <button
                            type="button"
                            className="btn btn-primary btn-block"
                            onClick={tutoMode ? () => setTutoFinished(true) : handleSubmit}
                          >
                            {CTA_FINAL_LABEL}
                          </button>
                        </div>
                      )}
                    </div>
                  ))}

                  {step === TOTAL_STEPS && !spec.steps.some((s) => s.id === TOTAL_STEPS) && (
                    <div className="tunnel-step-content active" data-step={TOTAL_STEPS}>
                      <section className="form-section">
                        <h2 className="form-section-title">
                          <span className="form-section-num">{TOTAL_STEPS}</span>
                          {spec.steps.find((s) => s.id === TOTAL_STEPS)?.title || STEP_FINAL_FALLBACK}
                        </h2>

                        <div className="checkbox-group">
                          {(spec.checkboxes || [
                            { name: "chkCgv", label: "J'accepte les Conditions Générales de Vente", required: true },
                            { name: "chkCadre", label: "J'accepte le cadre contractuel", required: true },
                            { name: "chkExactitude", label: "Je certifie l'exactitude des informations", required: true },
                          ]).map((cb) => (
                            <label key={cb.name} className="checkbox-line validation-line">
                              <input
                                type="checkbox"
                                id={"step-" + TOTAL_STEPS + "-" + cb.name}
                                name={cb.name}
                                required={cb.required}
                                checked={form[cb.name]}
                                onChange={(e) => set(cb.name, e.target.checked)}
                              />
                              {cb.label}
                            </label>
                          ))}
                          {errors.length > 0 && (
                            <div id="form-errors" className="form-errors" style={{ display: "block", marginTop: 12 }}>
                              <strong>Erreurs :</strong>
                              <ul style={{ marginTop: 6, paddingLeft: 20 }}>
                                {errors.map((m, i) => (
                                  <li key={i}>{m}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>

                        {/* #13 Facture proforma détaillée — RETIRÉE de la dernière étape (CTA signature à la place) */}
                        {spec.invoiceDetail && (false as boolean) && (
                          <div
                            id="invoiceBox"
                            className="invoice-box"
                            style={{
                              background: "var(--color-bg-main)",
                              border: "1px solid var(--color-border)",
                              borderRadius: 12,
                              padding: 28,
                              marginBottom: 24,
                              color: "var(--color-heading, #15294D)",
                            }}
                          >
                            <div
                              style={{
                                display: "flex",
                                justifyContent: "space-between",
                                flexWrap: "wrap",
                                gap: 16,
                                borderBottom: "2px solid var(--color-primary)",
                                paddingBottom: 16,
                                marginBottom: 20,
                              }}
                            >
                              <div>
                                <strong style={{ fontSize: "1.15rem", color: "var(--color-heading)" }}>
                                  {spec.invoiceDetail.companyName || "FEDPAWA CORPORATE SOLUTIONS SARL"}
                                </strong>
                                <div style={{ fontSize: "0.8rem", color: "var(--color-text-muted)" }}>
                                  {spec.invoiceDetail.companyNiu && <>{`NIU : ${spec.invoiceDetail.companyNiu}<br />`}</>}
                                  {spec.invoiceDetail.companyRccm && <>{`RCCM : ${spec.invoiceDetail.companyRccm}<br />`}</>}
                                  {spec.invoiceDetail.companyAddress && <>{`Siège Social : ${spec.invoiceDetail.companyAddress}<br />`}</>}
                                  {spec.invoiceDetail.companyPhone && spec.invoiceDetail.companyEmail && <>{
                                    `${spec.invoiceDetail.companyPhone} · ${spec.invoiceDetail.companyEmail}`
                                  }</>}
                                </div>
                              </div>
                              <div style={{ textAlign: "right" }}>
                                <div style={{ fontWeight: 700, fontSize: "1rem" }}>
                                  {spec.invoiceDetail.invoiceLabel || "Facture proforma"}
                                </div>
                                {invoice && (
                                  <>
                                    <div style={{ fontSize: "0.85rem" }}>
                                      {spec.invoiceDetail.invoiceNumLabel || "N°"} {invoice.num}
                                    </div>
                                    <div style={{ fontSize: "0.85rem" }}>
                                      {spec.invoiceDetail.invoiceDateLabel || "Date"} {invoice.dateStr}
                                    </div>
                                  </>
                                )}
                              </div>
                            </div>
                            <div
                              style={{
                                display: "flex",
                                justifyContent: "space-between",
                                flexWrap: "wrap",
                                gap: 12,
                                marginBottom: 20,
                                fontSize: "0.9rem",
                              }}
                            >
                              <div>
                                <strong>{spec.invoiceDetail.billedToLabel || "Facturé à"}</strong>
                                <br />
                                {form.nomComplet || "Client"}
                                <br />
                                {form.email}
                                <br />
                                {form.telephone}
                              </div>
                              <div style={{ textAlign: "right" }}>
                                <strong>{spec.invoiceDetail.serviceLabel || "Prestation"}</strong>
                                <br />
                                {spec.invoiceDetail.serviceLine}
                                <br />
                                {spec.invoiceDetail.periodLabel && form.periodicite && (
                                  <>
                                    <br />
                                    {spec.invoiceDetail.periodLabel} {form.periodicite}
                                  </>
                                )}
                              </div>
                            </div>
                            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.9rem", marginBottom: 8 }}>
                              <thead>
                                <tr style={{ background: "var(--color-bg-alt)" }}>
                                  <th style={{ textAlign: "left", padding: 10, borderBottom: "1px solid var(--color-border)" }}>
                                    {spec.invoiceDetail.designationLabel || "Désignation"}
                                  </th>
                                  <th style={{ textAlign: "right", padding: 10, borderBottom: "1px solid var(--color-border)" }}>
                                    {spec.invoiceDetail.amountLabel || "Montant"}
                                  </th>
                                </tr>
                              </thead>
                              <tbody>
                                <tr>
                                  <td style={{ padding: 10, borderBottom: "1px solid var(--color-border)" }}>
                                    {currentPack ? currentPack.label + " — " + spec.invoiceDetail.serviceLine : spec.invoiceDetail.serviceLine}{form.periodicite ? ` (${form.periodicite})` : ""}
                                  </td>
                                  <td style={{ textAlign: "right", padding: 10, borderBottom: "1px solid var(--color-border)" }}>
                                    {fmtPrix(totalPrice)}
                                  </td>
                                </tr>
                                {!SUR_DEVIS && adminSomme > 0 && (
                                  <tr>
                                    <td style={{ padding: 10, borderBottom: "1px solid var(--color-border)", fontSize: "0.86rem" }}>
                                      Frais administratifs officiels (encaissés avec les honoraires)
                                    </td>
                                    <td style={{ textAlign: "right", padding: 10, borderBottom: "1px solid var(--color-border)", fontSize: "0.86rem" }}>
                                      {fmtPrix(adminSomme)}
                                    </td>
                                  </tr>
                                )}
                                <tr style={{ background: "var(--color-bg-alt)", fontWeight: 700 }}>
                                  <td style={{ padding: "12px 10px" }}>{spec.invoiceDetail.totalLabel || "Total"}</td>
                                  <td style={{ textAlign: "right", padding: "12px 10px" }}>
                                    {fmtPrix(totalAPayer)}
                                  </td>
                                </tr>
                              </tbody>
                            </table>
                            <p style={{ fontSize: "0.78rem", color: "var(--color-text-muted)", marginTop: 10 }}>
                              {spec.invoiceDetail.footer || ""} {totalAPayer.toLocaleString("fr-FR")} {spec.invoiceDetail.footerEnd || ""}
                            </p>
                          </div>
                        )}

                        {/* Facture simplifiée — RETIRÉE de la dernière étape */}
                        {!spec.invoiceDetail && spec.invoice && (false as boolean) && (
                          <div className="invoice-summary" style={{ marginTop: 24, padding: 16, background: "#fdfcf9", borderRadius: 8, border: "1px solid rgba(212,175,55,0.2)" }}>
                            <div style={{ fontWeight: 700, marginBottom: 8, fontSize: "0.9rem", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                              {spec.invoice.label}
                            </div>
                            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem", marginBottom: 4 }}>
                              <span>Date :</span>
                              <span>{new Date().toLocaleDateString("fr-FR")}</span>
                            </div>
                            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem", marginBottom: 4 }}>
                              <span>Prestation :</span>
                              <span>{spec.invoice.serviceLine}</span>
                            </div>
                            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem", marginBottom: 8 }}>
                              <span>Montant :</span>
                              <span>{fmtPrix(totalPrice)}</span>
                            </div>
                          </div>
                        )}

                        {spec.devisMessage && (
                          <div style={{ marginTop: 16, padding: 12, background: "#fdfcf9", borderRadius: 8, border: "1px solid rgba(212,175,55,0.2)", fontSize: "0.85rem" }}>
                            {spec.devisMessage}
                          </div>
                        )}

                        {/* Bouton de validation finale — crée le dossier via l'API et redirige vers le flux Signature → Paiement.
                            En mode tutoriel (?tuto=1) : S'ARRÊTE à la fin de la
                            phase 1 — écran de fin à choix, rien n'est envoyé. */}
                        <button
                          type="button"
                          className={"btn btn-primary btn-block" + (submitting ? " is-loading" : "")}
                          style={{ marginTop: 16 }}
                          onClick={tutoMode ? () => setTutoFinished(true) : handleSubmit}
                          disabled={submitting}
                        >
                          {submitting && <span className="btn-spinner" />}
                          {submitting ? "Création du dossier en cours…" : CTA_FINAL_LABEL}
                        </button>
                      </section>
                    </div>
                  )}
                </form>

                {/* Rangée de navigation — visuellement distincte du formulaire
                    (fond différent + filet doré) ; en dehors du <form> pour
                    qu'aucun bouton ne soumette les champs par accident. */}
                {!showSuccess && step < TOTAL_STEPS && (
                  <div className="gen-nav-row">
                    {/* Mandat audit : le compteur « Étape X sur Y — nom »
                        en bas est retiré — le stepper en haut donne déjà
                        cette information. */}
                    <span className="gen-nav-actions">
                      {step > 1 && (
                        <button type="button" className="btn btn-outline" onClick={() => domPrev()}>
                          {t.btnBack || "← Précédent"}
                        </button>
                      )}
                      <button type="button" className="btn btn-primary" onClick={domNext}>
                        {t.btnContinue || "Suivant →"}
                      </button>
                    </span>
                  </div>
                )}
              </>
            )}
          </div>

          {/* #14 Sidebar récapitulatif détaillé */}
          {!showSuccess && (spec.invoiceDetail || spec.gammes || spec.invoice) && (
            <aside className="order-summary">
              <div className="summary-header">
                <h3>Récapitulatif</h3>
              </div>
              <div style={{ padding: "12px 0" }}>
                {currentPack && (
                  <div style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px solid #eee" }}>
                    <span>{currentPack.label}</span>
                    <span>{fmtPrix(currentPack.priceFCFA)}</span>
                  </div>
                )}
                {!currentPack && spec.invoice && (
                  <div style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px solid #eee" }}>
                    <span>{spec.invoice.serviceLine}</span>
                    <span>{fmtFCFA(totalPrice)}</span>
                  </div>
                )}
                {/* Grille officielle : honoraires vs frais administratifs */}
                {!currentPack && !spec.invoice && !SUR_DEVIS && basePrice > 0 && (
                  <div style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px solid #eee" }}>
                    <span>Honoraires FEDPAWA</span>
                    <span>{fmtPrix(basePrice)}</span>
                  </div>
                )}
                {fraisAdmin.lignesAdmin.map((l) => (
                  <div key={l.label} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px dashed #eee", gap: 10 }}>
                    <span style={{ fontSize: "0.82rem" }} title={l.detail || l.label}>{l.label}</span>
                    <span style={{ fontSize: "0.82rem", fontWeight: 600, whiteSpace: "nowrap" }}>
                      {l.montantFCFA != null ? fmtFCFA(l.montantFCFA) : "Au coût réel"}
                    </span>
                  </div>
                ))}
                <div style={{ display: "flex", justifyContent: "space-between", padding: "6px 0" }}>
                  <span>Périodicité</span>
                  <span>{form.periodicite || "—"}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", fontWeight: 700 }}>
                  <span>{SUR_DEVIS ? "Devis personnalisé" : "Total honoraires"}</span>
                  <span>{fmtPrix(totalPrice)}</span>
                </div>
                {form.options && form.options.length > 0 && (
                  <div style={{ padding: "6px 0" }}>
                    <span style={{ fontSize: "0.85rem", color: "var(--color-text-muted)" }}>{form.options.length} option(s) sélectionnée(s)</span>
                  </div>
                )}
              </div>
              <div className="summary-divider" />
              <div style={{ padding: "6px 0", fontWeight: 700 }}>
                <span>{SUR_DEVIS ? "Sur devis personnalisé" : "Total à payer"}</span>
                <span style={{ float: "right" }}>{fmtPrix(totalAPayer)}</span>
              </div>
              {!SUR_DEVIS && fraisAdmin.lignesAdmin.length > 0 && (
                <p style={{ margin: "4px 0 0", fontSize: "0.72rem", color: "var(--color-text-muted)", lineHeight: 1.5 }}>
                  Frais administratifs officiels inclus dans ce total — encaissés ensemble avec les honoraires via CamPay (aucun règlement à faire ailleurs).
                </p>
              )}
              <div className="summary-secure-badge" style={{ marginTop: 10 }}>
                <svg
                  viewBox="0 0 24 24"
                  width={16}
                  height={16}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                </svg>{" "}
                <span style={{ fontSize: "0.85rem" }}>Paiement sécurisé</span>
              </div>
            </aside>
          )}
        </div>
      </div>

      {showResumeModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(8,12,24,0.55)", zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
          <div role="dialog" aria-modal="true" aria-label="Reprise de brouillon" style={{ background: "var(--color-bg-main)", borderRadius: 14, maxWidth: 520, width: "100%", padding: 28, boxShadow: "0 20px 60px rgba(0,0,0,0.3)", border: "1px solid var(--color-border)", overflow: "hidden", display: "flex", flexDirection: "column" }}>
            <h3 style={{ fontSize: "1.1rem", marginBottom: 8 }}>{t.draftTitle || "Reprise de votre progression"}</h3>
            <p style={{ fontSize: "0.88rem", color: "var(--color-text-muted)", lineHeight: 1.55, marginBottom: 18 }}>
              {t.draftText || "Vous avez une progression enregistrée. Voulez-vous la reprendre ou recommencer ?"}
            </p>
            <div style={{ display: "grid", gap: 10 }}>
              <button type="button" className="btn btn-primary" style={{ width: "100%" }} onClick={resumeDraft}>
                {t.draftContinue || "Reprendre"}
              </button>
              <button type="button" className="btn btn-outline" style={{ width: "100%" }} onClick={restartDraft}>
                {t.draftRestart || "Recommencer"}
              </button>
            </div>
          </div>
        </div>
      )}

      {smartModal !== "closed" && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(8,12,24,0.55)", backdropFilter: "blur(2px)", zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
          <div role="dialog" aria-modal="true" style={{ background: "var(--color-bg-main)", borderRadius: 14, maxWidth: 520, width: "100%", padding: 28, boxShadow: "0 20px 60px rgba(0,0,0,0.3)", border: "1px solid var(--color-border)" }}>
            <h3 style={{ marginBottom: 10 }}>{t.smartTitle}</h3>
            <p style={{ fontSize: "0.92rem", color: "var(--color-text-muted)", lineHeight: 1.55, marginBottom: 22 }}>
              {smartModal === "open" ? t.smartText : t.smartNoText}
            </p>
            <div style={{ display: "grid", gap: 10 }}>
              <button type="button" className="btn btn-primary" style={{ width: "100%" }} onClick={() => (window.location.href = routes.creationEntreprise)}>
                {t.smartYes}
              </button>
              {smartModal === "open" ? (
                <button type="button" className="btn btn-outline" style={{ width: "100%" }} onClick={() => setSmartModal("blocked")}>
                  {t.smartNo}
                </button>
              ) : (
                <button type="button" className="btn btn-primary" style={{ width: "100%", marginTop: 10 }} onClick={() => (window.location.href = routes.creationEntreprise)}>
                  {t.smartUnderstood}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Mandat 2027-01 — modale « Autre » (types de contrat) : le texte
          « Vous ne connaissez pas le type de contrat adapté à votre
          situation ? » vit ICI (il n'est plus affiché sous la combobox),
          avec un bouton qui mène au support — 3e mode « Type de contrat ». */}
      {modalAutreOuverte && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(8,12,24,0.55)", backdropFilter: "blur(2px)", zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
          <div role="dialog" aria-modal="true" aria-label="Type de contrat adapté à votre situation" style={{ background: "var(--color-bg-main)", borderRadius: 14, maxWidth: 560, width: "100%", padding: 28, boxShadow: "0 20px 60px rgba(0,0,0,0.3)", border: "1px solid var(--color-border)" }}>
            <h3 style={{ marginBottom: 10, fontSize: "1.05rem" }}>
              Vous ne connaissez pas le type de contrat adapté à votre situation&nbsp;?
            </h3>
            <p style={{ fontSize: "0.92rem", color: "var(--color-text-muted)", lineHeight: 1.6, margin: "0 0 10px" }}>
              Aucun souci : notre équipe identifie avec vous le contrat qui correspond
              à votre besoin (contrat social, commercial, de travail, de prestation,
              de confidentialité ou autre acte sur mesure).
            </p>
            <p style={{ fontSize: "0.9rem", color: "var(--color-text-main)", lineHeight: 1.6, margin: 0 }}>
              Ouvrez l'onglet <strong>Support</strong> de votre Espace Client : le mode
              <strong> « Type de contrat »</strong> y est dédié — votre demande est
              directement catégorisée et traitée plus vite.
            </p>
            <div style={{ display: "grid", gap: 10, marginTop: 20 }}>
              <a
                className="btn btn-primary"
                style={{ width: "100%", textAlign: "center" }}
                href={`${routes.espaceClient}?tab=support&mode=contrat`}
              >
                Ouvrir le support — mode « Type de contrat »
              </a>
              <button
                type="button"
                className="btn btn-outline"
                style={{ width: "100%" }}
                onClick={() => setModalAutreOuverte(false)}
              >
                Continuer avec « Autre »
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Debug dialog — désactivé en production */}
      {DEBUG_ENABLED && debugDialogOpen && debugDialog.length > 0 && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(8,12,24,0.7)", backdropFilter: "blur(2px)", zIndex: 10000, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
          <div style={{ background: "rgba(212, 175, 55, 0.05)", borderRadius: 14, maxWidth: 700, width: "100%", maxHeight: "80vh", padding: 0, boxShadow: "0 20px 60px rgba(0,0,0,0.4)", border: "3px solid #D4AF37", overflow: "hidden", display: "flex", flexDirection: "column" }}>
            <div style={{ padding: 20, borderBottom: "1px solid var(--color-border)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <h3 style={{ margin: 0, fontSize: "1.1rem" }}>FULL DEBUG DATAS ({debugDialog.length} étapes)</h3>
              <button type="button" onClick={() => setDebugDialogOpen(false)} style={{ background: "none", border: "none", cursor: "pointer", fontSize: "1.5rem", lineHeight: 1, padding: 0, color: "var(--color-text-muted)" }}>&times;</button>
            </div>
            <div style={{ padding: 0, overflowY: "auto", flex: 1 }}>
              {debugDialog.map((entry, i) => (
                <div key={i} style={{ padding: 16, borderBottom: "1px solid var(--color-border)" }}>
                  <div style={{ fontWeight: "bold", fontSize: "0.8rem", color: "var(--color-accent)", marginBottom: 4 }}>{entry.title}</div>
                  <pre style={{ margin: 0, fontSize: "0.7rem", lineHeight: 1.4, whiteSpace: "pre-wrap", wordBreak: "break-all", color: "var(--color-text)" }}>{entry.message}</pre>
                </div>
              ))}
            </div>
            <div style={{ padding: "16px 20px", borderTop: "1px solid var(--color-border)", display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <button type="button" className="btn btn-outline" onClick={() => {
                navigator.clipboard.writeText(debugDialog.map(e => e.message).join("\n\n---\n\n")).then(() => setDebugDialog([]));
              }}>
                COPIER TOUT
              </button>
              <button type="button" className="btn btn-primary" onClick={() => setDebugDialogOpen(false)}>
                FERMER
              </button>
            </div>
          </div>
        </div>
      )}

    </>
  );
}