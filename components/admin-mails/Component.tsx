"use client";

// ==========================================================
// FEDPAWA — Boîte de réception admin (adaptée au design system du site)
// Barre latérale, recherche centrale, onglets catégories dynamiques,
// liste de mails en 2 lignes avec sélection multiple, vue détail style site FEDPAWA,
// envoi / réponse / suppression / favori / création de catégories.
// Données : Correction #10 — plus AUCUN repli sur des mails de démonstration.
// Inbox vide = état honnête (réception indisponible si aucun mail reçu).
// ==========================================================

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { type Locale, getPageDictionary } from "@/lib/i18n";
import { routesFor } from "@/lib/routes";
import { sanitizeMailHtml } from "@/lib/sanitize-mail-html";
import { apiAuthGetBlob, getToken } from "@/lib/auth";
import { Icon } from "@/components/icons";
import { RichTextEditor } from "./RichTextEditor";
import {
  MAILS_PAR_PAGE,
  adminFetchEnvoyeDetail,
  adminFetchMail,
  adminFetchMails,
  adminFetchMailsCount,
  adminFetchMailProvider,
  adminFetchMailSegments,
  adminFetchEnvoyes,
  adminFetchImapMails,
  adminFetchImapSync,
  adminSearchImapMails,
  adminMarquerMailLu,
  adminMarquerToutLu,
  adminSendMail,
  adminReplyMail,
  adminDeleteMail,
  adminFetchUserCategories,
  adminCreateUserCategory,
  adminDeleteUserCategory,
  adminUpdateMailCategorie,
  type MailDetail,
  type MailEnvoye,
  type MailsCount,
  type MailsPage,
  type MailsEnvoyesPage,
  type MailSummary,
  type AdminSendMailPayload,
  type MailCompte,
  type MailSegment,
  type UserCategory,
  type ImapMessage,
  adminUploadPieceJointe,
} from "@/lib/mails";

export interface AdminMailsProps {
  locale?: Locale;
}

type Folder = "inbox" | "favoris" | "envoyes" | "brouillons" | "corbeille" | "transfert";

function fmtDate(iso: string | null | undefined, locale: Locale): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "fr-FR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(d);
}

function fmtTaille(octets: number | null | undefined): string {
  if (octets === null || octets === undefined) return "";
  if (octets < 1024) return `${octets} o`;
  if (octets < 1024 * 1024) return `${(octets / 1024).toFixed(1)} Ko`;
  return `${(octets / (1024 * 1024)).toFixed(2)} Mo`;
}

/**
 * Convertit le texte de l'éditeur (markdown léger) en HTML pour corps_html :
 * **gras**, *italique*, titres #/##/###, listes "- ", paragraphes. Le champ
 * corps_texte reste le texte brut (clients mail sans HTML, archivage).
 */
function richTextToHtml(text: string): string {
  const esc = text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  return esc
    .replace(/^### (.+)$/gm, "<h3>$1</h3>")
    .replace(/^## (.+)$/gm, "<h2>$1</h2>")
    .replace(/^# (.+)$/gm, "<h1>$1</h1>")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/(?<!\*)\*([^*]+)\*(?!\*)/g, "<em>$1</em>")
    .replace(/^- (.+)$/gm, "<li>$1</li>")
    .replace(/(<li>[\s\S]*?<\/li>)(?!<li>)/g, "<ul>$1</ul>")
    .split(/\n\{2,\}/)
    .map((block) => (/^<(h[1-3]|ul)/.test(block.trim()) ? block : `<p>${block.replace(/\n/g, "<br>")}</p>`))
    .join("\n");
}

export default function AdminMails({ locale = "fr" }: AdminMailsProps) {
  const t = getPageDictionary(locale, "admin_mails");
  const routes = routesFor(locale);

  // ---------- États de navigation ----------
  const [view, setView] = useState<"liste" | "detail" | "nouveau" | "repondre" | "transfert">("liste");
  const [folder, setFolder] = useState<Folder>("inbox");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [categories, setCategories] = useState<UserCategory[]>([]);
  const [activeCategorieId, setActiveCategorieId] = useState<number | null>(null);
  const [selectedMailId, setSelectedMailId] = useState<number | null>(null);
  const [detail, setDetail] = useState<MailDetail | null>(null);
  const [detailDemo, setDetailDemo] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);

  // ---------- États de liste ----------
  const [filtre, setFiltre] = useState<"" | "non_lus">("");
  const [recherche, setRecherche] = useState("");
  const [rechercheAppliquee, setRechercheAppliquee] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // ---------- États IMAP (vrais mails reçus) ----------
  const [imapMails, setImapMails] = useState<ImapMessage[]>([]);
  const [imapLoading, setImapLoading] = useState(false);
  const [imapError, setImapError] = useState("");
  const [imapSyncing, setImapSyncing] = useState(false);
  const [imapUnreadCount, setImapUnreadCount] = useState(0);
  const [lastMailCount, setLastMailCount] = useState(0);
  // m5 (audit 2026-12-27) : compteur en REF — la closure de l'intervalle de
  // polling capturait lastMailCount=0 pour toujours : la condition
  // « lastMailCount > 0 » était toujours fausse et la notification de
  // nouveaux mails ne s'affichait jamais.
  const lastMailCountRef = useRef(0);
  const [keyboardFocusedIndex, setKeyboardFocusedIndex] = useState<number | null>(null);
  const [previewExpandedId, setPreviewExpandedId] = useState<number | null>(null);
  const [draggedMailId, setDraggedMailId] = useState<number | null>(null);

  // ---------- Sélection de compte (mandat 2026-12-31) ----------
  // La boîte bascule entre le compte Administrateur (1) et le compte
  // Support (2) : réception IMAP, liste, envoyés et émission suivent
  // le compte actif. Mémorisé d'une visite à l'autre (localStorage).
  const [imapAccount, setImapAccount] = useState<1 | 2>(() => {
    try {
      const raw = localStorage.getItem("fedpawa_mail_account");
      return raw === "2" ? 2 : 1;
    } catch {
      return 1;
    }
  });
  // Descriptifs des deux comptes (libellés + adresses) — provider API,
  // repli local si l'API ne répond pas.
  // Correction prod 2026-12-31 (#7-D-A) : adresses de repli alignées sur
  // config/mail.php (compte_admin/compte_support → RESEND_ADMIN_MAIL /
  // RESEND_SUPPORT_MAIL) — avant : admin = contact@ (l'adresse du support !)
  // et support = support@fedpawa.com (inexistant).
  const [mailComptes, setMailComptes] = useState<MailCompte[]>([
    { id: 1, role: "admin", label: "Administrateur", adresse: "mme.law@fedpawa.com" },
    { id: 2, role: "support", label: "Support", adresse: "contact@fedpawa.com" },
  ]);
  const mailCompteRef = useRef(imapAccount);
  mailCompteRef.current = imapAccount;
  const compteActif = mailComptes.find((c) => c.id === imapAccount) ?? mailComptes[0];
  const basculerCompte = useCallback((compte: 1 | 2) => {
    setImapAccount(compte);
    try {
      localStorage.setItem("fedpawa_mail_account", String(compte));
    } catch {
      /* localStorage indisponible — ignorer */
    }
    setPage(1);
    setImapCurrentPage(1);
    setSelectedIds(new Set());
  }, []);

  // ---------- Fournisseur d'envoi + segments de ciblage (portage
  // de la version amont : envoi manuel OU par segment de clients) ----------
  const [provider, setProvider] = useState<{ driver: string; from: string } | null>(null);
  const [segments, setSegments] = useState<MailSegment[]>([]);
  const [destMode, setDestMode] = useState<"manuel" | "segment">("manuel");
  const [segmentChoisi, setSegmentChoisi] = useState<string>("");
  const [imapCurrentPage, setImapCurrentPage] = useState(1);

  // ---------- Sélection multiple ----------
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [sortBy, setSortBy] = useState<"date" | "sujet" | "expediteur">("date");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [isSelectingRange, setIsSelectingRange] = useState(false);
  const [rangeStartId, setRangeStartId] = useState<number | null>(null);

  // ---------- États d'envoi / réponse ----------
  const [envoyes, setEnvoyes] = useState<MailsEnvoyesPage | null>(null);
  const [envoyesLoading, setEnvoyesLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [sendError, setSendError] = useState("");
  const [sendSuccess, setSendSuccess] = useState("");
  const [replyingTo, setReplyingTo] = useState<number | null>(null);
  const [replyDraft, setReplyDraft] = useState<{ sujet: string; corps: string }>({ sujet: "", corps: "" });
  const [transfertDest, setTransfertDest] = useState("");
  const [transfertSujet, setTransfertSujet] = useState("");
  const [transfertCorps, setTransfertCorps] = useState("");

  // Formulaire nouveau mail
  const [formDest, setFormDest] = useState("");
  const [formCopie, setFormCopie] = useState<string[]>([]);
  const [formSujet, setFormSujet] = useState("");
  const [formTexte, setFormTexte] = useState("");
  const [formPiecesJointes, setFormPiecesJointes] = useState<File[]>([]);
  const [dirty, setDirty] = useState(false);
  const [characterCount, setCharacterCount] = useState(0);

  // Détecte les modifications non sauvées lors d'une rédaction (nouveau / réponse / transfert)
  useEffect(() => {
    let d = false;
    if (view === "nouveau") {
      d = Boolean(formDest || formCopie.length > 0 || formSujet || formTexte || formPiecesJointes.length > 0);
    } else if (view === "repondre") {
      d = Boolean(replyDraft.sujet || replyDraft.corps);
    } else if (view === "transfert") {
      d = Boolean(transfertDest || transfertSujet || transfertCorps);
    }
    setDirty(d);
    setCharacterCount((view === "nouveau" ? formTexte : view === "repondre" ? replyDraft.corps : transfertCorps).length);
  }, [view, formDest, formCopie, formSujet, formTexte, formPiecesJointes, replyDraft, transfertDest, transfertSujet, transfertCorps]);

  // Empêche la fermeture accidentelle de l'onglet si une rédaction est en cours
  useEffect(() => {
    const onBeforeUnload = (e: Event) => {
      if (dirty) {
        e.preventDefault();
        (e as any).returnValue = "";
      }
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  // ---------- États création catégorie ----------
  const [nouvelleCategorie, setNouvelleCategorie] = useState<{ nom: string; couleur: string }>({ nom: "", couleur: "#1a73e8" });
  const [creerCategorieOuvert, setCreerCategorieOuvert] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [defaultCategoryId, setDefaultCategoryId] = useState<number | null>(null);
  const [draggingCategoryId, setDraggingCategoryId] = useState<number | null>(null);
  const [categoryToDelete, setCategoryToDelete] = useState<UserCategory | null>(null);
  const [mailToDelete, setMailToDelete] = useState<{ id: number; sujet: string } | null>(null);

  // ---------- Chargement des mails ----------
  const [resp, setResp] = useState<MailsPage<MailSummary> | null>(null);
  const [count, setCount] = useState<MailsCount | null>(null);

  // Mandat 2026-12-31 : les envoyés suivent le compte actif.
  // Retourne la promesse de chargement (l'envoi attend le rechargement
  // avant d'afficher la boîte « Envoyés »).
  const loadEnvoyes = useCallback(async () => {
    setEnvoyesLoading(true);
    try {
      const data = await adminFetchEnvoyes({ page: 1, par_page: MAILS_PAR_PAGE, compte: mailCompteRef.current });
      setEnvoyes(data);
      return data;
    } catch {
      setEnvoyes(null);
      return null;
    } finally {
      setEnvoyesLoading(false);
    }
  }, []);

  // Mandat 2026-12-31 : les envoyés suivent le compte actif.
  useEffect(() => {
    loadEnvoyes();
  }, [loadEnvoyes, imapAccount]);

  // Contexte back-office : on retire le chrome marketing (FAB WhatsApp,
  // footer vitrine) tant que la messagerie est affichée.
  useEffect(() => {
    document.body.classList.add("admin-page");
    return () => document.body.classList.remove("admin-page");
  }, []);

  // Fournisseur d'envoi actif + segments de ciblage (portage amont)
  // + descriptif des comptes d'expédition (mandat 2026-12-31).
  useEffect(() => {
    adminFetchMailProvider()
      .then((p) => {
        setProvider({ driver: p.driver, from: p.from });
        if (Array.isArray(p.comptes) && p.comptes.length >= 2) {
          setMailComptes(p.comptes);
        }
      })
      .catch(() => setProvider(null));
    adminFetchMailSegments()
      .then(setSegments)
      .catch(() => setSegments([]));
  }, []);

  useEffect(() => {
    adminFetchUserCategories()
      .then((cats) => {
        setCategories(cats);
        // Restaurer la catégorie par défaut depuis localStorage
        try {
          const raw = localStorage.getItem("fedpawa_mail_default_category");
          if (raw) {
            const id = parseInt(raw, 10);
            if (!isNaN(id) && cats.some((c) => c.id === id)) {
              setDefaultCategoryId(id);
            }
          }
        } catch (e) {
          // ignore
        }
      })
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    const h = setTimeout(() => {
      setRechercheAppliquee(recherche.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(h);
  }, [recherche]);

  const load = useCallback(() => {
    setLoading(true);
    setError("");
    adminFetchMails({
      lu: filtre,
      recherche: rechercheAppliquee,
      page,
      par_page: MAILS_PAR_PAGE,
      compte: imapAccount,
    })
      .then((r) => setResp(r))
      .catch(() => setError(t.loadError))
      .finally(() => setLoading(false));
    adminFetchMailsCount(imapAccount)
      .then(setCount)
      .catch(() => setCount(null));
  }, [filtre, rechercheAppliquee, page, t.loadError, imapAccount]);

  useEffect(() => {
    load();
  }, [load]);

  const loadImapMails = useCallback(async () => {
    setImapLoading(true);
    setImapSyncing(true);
    setImapError("");
    try {
      // Correction #10 : le mode direct IMAP est désactivé — la réception
      // passe par mails_recus (le sync serveur importe les messages), puis
      // l'inbox API. Plus d'affichage UID direct (ids incohérents).
      await adminFetchImapSync(imapAccount);
      setImapMails([]);
      load();
    } catch (e) {
      setImapError(e instanceof Error ? e.message : "Échec du chargement des mails IMAP.");
      setImapMails([]);
    } finally {
      setImapLoading(false);
      setImapSyncing(false);
    }
  }, [imapAccount, rechercheAppliquee, load]);

  const rafraîchirImap = useCallback(() => {
    loadImapMails();
  }, [loadImapMails]);

  useEffect(() => {
    if (folder === "inbox") {
      loadImapMails();
    }
  }, [folder, imapAccount, loadImapMails]);

  useEffect(() => {
    setImapUnreadCount(imapMails.filter((m) => !m.lu).length);
  }, [imapMails]);

  useEffect(() => {
    setImapCurrentPage(1);
  }, [folder]);

  // ---------- Polling adaptatif pour nouveaux mails (temps réel) ----------

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const visibleRef = useRef(true);

  useEffect(() => {
    const onVisibilityChange = () => {
      visibleRef.current = !document.hidden;
      restartPolling();
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, []);

  const restartPolling = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (folder !== "inbox" || !visibleRef.current) return;
    const intervalMs = visibleRef.current ? 30000 : 120000;
    intervalRef.current = setInterval(async () => {
      try {
        const c = await adminFetchMailsCount(mailCompteRef.current);
        const n = c.non_lus ?? 0;
        if (n > lastMailCountRef.current && lastMailCountRef.current > 0) {
          setSendSuccess(`${n - lastMailCountRef.current} nouveau(x) mail(x) reçu(x)`);
        }
        lastMailCountRef.current = n;
        setLastMailCount(n);
      } catch {
        // ignorer silencieusement
      }
    }, intervalMs);
  };

  useEffect(() => {
    restartPolling();
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [folder]);

  // ---------- Brouillons auto-save (localStorage) ----------
  const DRAFT_KEY = "fedpawa_mail_draft";

  const saveDraft = useCallback(() => {
    const draft = {
      dest: formDest,
      copie: formCopie,
      sujet: formSujet,
      texte: formTexte,
      pieces: formPiecesJointes.map((f) => ({ name: f.name, size: f.size })),
    };
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    } catch (e) {
      // localStorage indisponible en mode privé — ignorer silencieusement
    }
  }, [formDest, formCopie, formSujet, formTexte, formPiecesJointes]);

  useEffect(() => {
    saveDraft();
  }, [saveDraft]);

  useEffect(() => {
    if (view === "nouveau") {
      try {
        const raw = localStorage.getItem(DRAFT_KEY);
        if (raw) {
          const draft = JSON.parse(raw);
          setFormDest(draft.dest || "");
          setFormCopie(draft.copie || []);
          setFormSujet(draft.sujet || "");
          setFormTexte(draft.texte || "");
        }
      } catch (e) {
        // ignore
      }
    }
  }, [view]);

  const clearDraft = () => {
    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch (e) {
      // ignore
    }
    setFormDest("");
    setFormCopie([]);
    setFormSujet("");
    setFormTexte("");
    setFormPiecesJointes([]);
  };

  // ---------- Conversion IMAP → format d'affichage ----------
  const imapToMailSummary = useCallback((m: ImapMessage): MailSummary => ({
    id: m.uid,
    type: "imap",
    expediteur: m.expediteur,
    destinataires: [],
    sujet: m.sujet,
    recu_le: m.date_recue,
    lu: m.lu,
    nb_pieces_jointes: 0,
    corps_texte: "",
  }), []);

  // ---------- Conversion MailEnvoye → format d'affichage ----------
  const envoyeToMailSummary = useCallback((e: MailEnvoye): MailSummary => ({
    id: e.id,
    type: "envoye",
    expediteur: e.expediteur,
    destinataires: e.destinataire ? [e.destinataire] : [],
    sujet: e.sujet,
    recu_le: e.envoye_le ?? new Date().toISOString(),
    lu: true,
    statut: e.statut,
    nb_pieces_jointes: e.pieces_jointes?.length ?? 0,
    corps_texte: e.corps_texte ?? "",
  }), []);

  // ---------- Données affichées ----------
  const mailsDisplay = useMemo(() => {
    const apiMails = (resp?.data ?? []).map((m) => ({ ...m, type: "recu" as const }));
    let list: MailSummary[];
    // M20 (audit 2026-12-27) : les données réelles de l'API passent désormais
    // par le MÊME pipeline dossiers/filtre/recherche/tri que les autres
    // sources — l'ancien « return apiMails » immédiat rendait ces contrôles
    // totalement inopérants dès la première donnée réelle.
    if (apiMails.length > 0 && !(resp?.demo)) {
      switch (folder) {
        case "favoris":
          // m3 : les favoris sont les mails de la catégorie « Favoris » —
          // l'ancien filtre des non-lus n'a aucun rapport.
          list = apiMails.filter((m) => (m.categorie ?? "").trim().toLowerCase() === "favoris");
          break;
        case "envoyes":
          list = (envoyes?.data ?? []).map(envoyeToMailSummary);
          break;
        case "brouillons":
        case "corbeille":
          list = [];
          break;
        default: // inbox
          list = [...apiMails];
      }
    } else {
      // Correction #10 : plus AUCUN repli sur des mails de démonstration —
      // inbox vide = état honnête (réception indisponible si aucun mail reçu).
      list = [];
      switch (folder) {
        case "inbox":
          break;
        case "favoris":
          list = list.filter((m) => (m.categorie ?? "").trim().toLowerCase() === "favoris");
          break;
        case "envoyes":
          list = (envoyes?.data ?? []).map(envoyeToMailSummary);
          break;
        case "brouillons":
          list = [];
          break;
        case "corbeille":
          list = [];
          break;
      }
    }
    if (filtre === "non_lus") list = list.filter((m) => !m.lu);
    const r = (rechercheAppliquee ?? "").trim().toLowerCase();
    if (r) {
      list = list.filter((m) => m.expediteur.toLowerCase().includes(r) || m.sujet.toLowerCase().includes(r));
    }
    // Tri
    list.sort((a, b) => {
      let va: any, vb: any;
      if (sortBy === "date") va = new Date(a.recu_le).getTime(), vb = new Date(b.recu_le).getTime();
      else if (sortBy === "sujet") va = (a.sujet || "").toLowerCase(), vb = (b.sujet || "").toLowerCase();
      else va = (a.expediteur || "").toLowerCase(), vb = (b.expediteur || "").toLowerCase();
      if (va < vb) return sortDir === "asc" ? -1 : 1;
      if (va > vb) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
    return list.map((m) => ({ ...m }));
  }, [resp, folder, filtre, rechercheAppliquee, sortBy, sortDir, envoyes, imapMails, imapToMailSummary, envoyeToMailSummary]);

  // ---------- Actions ----------
  // UX (mandat client) : le clic sur « Envoyer » affiche « ENVOI... » au
  // moins ~1,4 s (phase de retour visible), puis la boîte « Envoyés » est
  // rechargée et affichée — le mail envoyé y est immédiatement visible.

  const ouvrirNouveau = async () => {
    setView("nouveau");
    setSendError("");
    setSendSuccess("");
    setFormDest("");
    setFormCopie([]);
    setFormSujet("");
    setFormTexte("");
    setFormPiecesJointes([]);
  };

  const annulerNouveau = async () => {
    // KEEN-0063/0067 : confirmation accessible + texte du dictionnaire.
        if (dirty && !(await confirmDialog({ message: t.confirmQuitter, danger: true }))) return;
    setView("liste");
  };

  const envoyerMail = async () => {
    // Mode d'adressage : segment de ciblage > e-mail unique saisi.
    setBusy(true);
    setSendError("");
    setSendSuccess("");
    try {
      // 1. Téléverser les pièces jointes (l'API d'envoi n'accepte que des
      //    URL hébergées) : elles étaient auparavant collectées puis jamais
      //    transmises (pièces jointes fantômes).
      let piecesJointes: string[] | undefined;
      if (formPiecesJointes.length > 0) {
        const uploadees: string[] = [];
        for (const f of formPiecesJointes) {
          const rUp = await adminUploadPieceJointe(f);
          uploadees.push(rUp.url);
        }
        piecesJointes = uploadees;
      }
      // 2. corps_html = conversion HTML du texte riche ; corps_texte = brut.
      //    Compte d'expédition : le compte de boîte actif (mandat 2026-12-31).
      const payload: AdminSendMailPayload =
        destMode === "segment" && segmentChoisi
          ? {
              segment: segmentChoisi,
              copie: formCopie.length > 0 ? formCopie : undefined,
              sujet: formSujet,
              corps_html: richTextToHtml(formTexte),
              corps_texte: formTexte,
              pieces_jointes: piecesJointes,
              compte: imapAccount,
            }
          : {
              destinataire: formDest,
              copie: formCopie.length > 0 ? formCopie : undefined,
              sujet: formSujet,
              corps_html: richTextToHtml(formTexte),
              corps_texte: formTexte,
              pieces_jointes: piecesJointes,
              compte: imapAccount,
            };
      const r = await adminSendMail(payload);
      setSendSuccess(r.message);
      clearDraft();
      // Le mail envoyé doit être visible dans la boîte des envois :
      // on attend le rechargement puis on AFFICHE le dossier « Envoyés ».
      await loadEnvoyes();
      setFolder("envoyes");
      setView("liste");
    } catch (e) {
      setSendError(e instanceof Error ? e.message : "Échec de l'envoi de l'e-mail.");
    } finally {
      setBusy(false);
    }
  };

  const ouvrirReponse = (id: number, sujetOriginal: string) => {
    setReplyingTo(id);
    setReplyDraft({ sujet: "Re: " + sujetOriginal, corps: "" });
    setView("repondre");
  };

  const annulerReponse = async () => {
    // KEEN-0063/0067 : confirmation accessible + texte du dictionnaire.
        if (dirty && !(await confirmDialog({ message: t.confirmQuitter, danger: true }))) return;
    setReplyingTo(null);
    setView("detail");
  };

  const repondre = async () => {
    if (!replyingTo) return;
    setBusy(true);
    setSendError("");
    setSendSuccess("");
    try {
      const r = await adminReplyMail(replyingTo, {
        sujet: replyDraft.sujet || undefined,
        corps_html: replyDraft.corps || undefined,
        corps_texte: replyDraft.corps || undefined,
        // Compte d'expédition : le compte de boîte actif (mandat 2026-12-31).
        compte: imapAccount,
      });
      setSendSuccess(r.message);
      setView("detail");
      if (detail) ouvrir(detail.id, detail.type);
      loadEnvoyes();
    } catch (e) {
      setSendError(e instanceof Error ? e.message : "Échec de l'envoi de la réponse.");
    } finally {
      setBusy(false);
    }
  };

  const ouvrirTransfert = (id: number, sujetOriginal: string, corpsOriginal: string) => {
    setTransfertDest("");
    setTransfertSujet("Fwd: " + sujetOriginal);
    setTransfertCorps("\n\n---------- Message transféré ----------\n" + corpsOriginal);
    setView("transfert");
  };

  const annulerTransfert = async () => {
    // KEEN-0063/0067 : confirmation accessible + texte du dictionnaire.
        if (dirty && !(await confirmDialog({ message: t.confirmQuitter, danger: true }))) return;
    setTransfertDest("");
    setTransfertSujet("");
    setTransfertCorps("");
    setView("detail");
  };

  const transférer = async () => {
    if (!transfertDest) return;
    setBusy(true);
    setSendError("");
    setSendSuccess("");
    try {
      const r = await adminSendMail({
        destinataire: transfertDest,
        sujet: transfertSujet,
        corps_html: transfertCorps,
        corps_texte: transfertCorps,
        compte: imapAccount,
      });
      setSendSuccess(r.message);
      setView("detail");
      loadEnvoyes();
    } catch (e) {
      setSendError(e instanceof Error ? e.message : "Échec du transfert.");
    } finally {
      setBusy(false);
    }
  };

  const ouvrir = (id: number, type: "recu" | "envoye" | "imap" = "recu", e?: React.MouseEvent) => {
    // Si Ctrl/Cmd+clic, ouvrir dans un nouvel onglet (géré par le navigateur)
    if (e && (e.ctrlKey || e.metaKey)) return;
    setSelectedMailId(id);
    setDetailLoading(true);
    setDetail(null);
    setDetailError(null);
    setView("detail");
    // Correction #10 : les envoyés vivent dans mails_envoyes (endpoint dédié) —
    // avant, le clic cherchait toujours dans mails_recus → « Impossible
    // d'afficher le contenu de ce mail. »
    const requete: Promise<any> =
      type === "envoye" ? adminFetchEnvoyeDetail(id) : adminFetchMail(id);
    requete
      .then((d: any) => {
        setDetail(
          type === "envoye"
            ? {
                ...d,
                type: "envoye",
                destinataires: [d.destinataire],
                recu_le: d.envoye_le ?? new Date().toISOString(),
                lu: true,
              }
            : d,
        );
        setDetailDemo(false);
        if (type === "recu" && d.lu === false) void marquerLu(d.id);
      })
      .catch(() => {
        setDetailError("Impossible d'afficher le contenu de ce mail.");
        setDetail(null);
      })
      .finally(() => setDetailLoading(false));
  };

  const fermerDetail = () => {
    setDetail(null);
    setDetailDemo(false);
    setSelectedMailId(null);
    setDetailError(null);
    setView("liste");
  };

  const appliquerLuLocal = (id: number) => {
    setResp((r) =>
      r
        ? {
            ...r,
            data: r.data.map((m) => (m.id === id ? { ...m, lu: true } : m)),
          }
        : r,
    );
    setDetail((d) => (d && d.id === id ? { ...d, lu: true } : d));
    setCount((c) => (c ? { ...c, non_lus: Math.max(0, c.non_lus - 1) } : c));
  };

  const marquerLu = (id: number) => {
    setBusy(true);
    setMessage("");
    adminMarquerMailLu(id)
      .then(() => {
        appliquerLuLocal(id);
        setMessage(t.luOk);
      })
      .catch(() => setMessage(t.errorGeneric))
      .finally(() => setBusy(false));
  };

  const marquerToutLu = () => {
    setBusy(true);
    setMessage("");
    adminMarquerToutLu(imapAccount)
      .then(() => {
        setResp((r) => (r ? { ...r, data: r.data.map((m) => ({ ...m, lu: true })) } : r));
        setDetail((d) => (d ? { ...d, lu: true } : d));
        setCount((c) => (c ? { ...c, non_lus: 0 } : c));
        setMessage(t.toutLuOk);
      })
      .catch(() => setMessage(t.errorGeneric))
      .finally(() => setBusy(false));
  };

  const supprimerMail = (id: number, sujet: string) => {
    setMailToDelete({ id, sujet });
  };

  const confirmerSuppressionMail = async () => {
    if (!mailToDelete) return;
    setBusy(true);
    try {
      await adminDeleteMail(mailToDelete.id);
      setResp((r) =>
        r ? { ...r, data: r.data.filter((m) => m.id !== mailToDelete!.id) } : r,
      );
      if (selectedMailId === mailToDelete!.id) {
        fermerDetail();
      }
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(mailToDelete!.id);
        return next;
      });
      setMailToDelete(null);
    } catch (e) {
      setSendError(e instanceof Error ? e.message : "Échec de la suppression.");
    } finally {
      setBusy(false);
    }
  };

  const annulerSuppressionMail = () => {
    setMailToDelete(null);
  };

  const basculerFavori = (id: number) => {
    appliquerLuLocal(id);
  };

  // ---------- Actions sélection multiple ----------
  const toggleSelect = (id: number, e?: React.MouseEvent | React.ChangeEvent<HTMLInputElement>) => {
    // Shift+clic pour sélection par plage (uniquement sur clic souris).
    // m4 (audit 2026-12-27) : l'événement React est un SyntheticEvent —
    // « e instanceof MouseEvent » n'était JAMAIS vrai (branche morte).
    // React.MouseEvent expose shiftKey directement.
    const isShiftClick = !!e && "shiftKey" in e && e.shiftKey === true;
    if (isShiftClick && rangeStartId !== null) {
      const ids = mailsDisplay.map((m) => m.id);
      const startIdx = ids.indexOf(rangeStartId);
      const endIdx = ids.indexOf(id);
      if (startIdx !== -1 && endIdx !== -1) {
        const [min, max] = [startIdx, endIdx].sort((a, b) => a - b);
        const rangeIds = ids.slice(min, max + 1);
        setSelectedIds((prev) => {
          const next = new Set(prev);
          rangeIds.forEach((id) => next.add(id));
          return next;
        });
        return;
      }
    }
    setRangeStartId(id);
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(new Set(mailsDisplay.map((m) => m.id)));
    } else {
      setSelectedIds(new Set());
    }
  };

  const isSelected = (id: number) => selectedIds.has(id);

  const applyBulkAction = (action: string) => {
    if (selectedIds.size === 0) return;
    const ids = Array.from(selectedIds);
    setResp((r) =>
      r
        ? {
            ...r,
            data: r.data.map((m) => {
              if (!selectedIds.has(m.id)) return m;
              switch (action) {
                case "marquerLu":
                  return { ...m, lu: true };
                case "marquerNonLu":
                  return { ...m, lu: false };
                case "supprimer":
                  return null;
                case "marquerFavori":
                  return { ...m, lu: true };
                default:
                  return m;
              }
            }).filter(Boolean) as MailSummary[],
          }
        : r,
    );
    setSelectedIds(new Set());
    if (action === "supprimer") setSelectedMailId(null);
  };

  const supprimerCategorie = async (id: number) => {
    const cat = categories.find((c) => c.id === id);
    if (!cat) return;
    setCategoryToDelete(cat);
  };

  const confirmerSuppressionCategorie = async () => {
    if (!categoryToDelete) return;
    setBusy(true);
    try {
      await adminDeleteUserCategory(categoryToDelete.id);
      setCategories((prev) => prev.filter((c) => c.id !== categoryToDelete!.id));
      if (activeCategorieId === categoryToDelete!.id) {
        setActiveCategorieId(null);
      }
      setCategoryToDelete(null);
    } catch (e) {
      setSendError(e instanceof Error ? e.message : "Échec de la suppression.");
    } finally {
      setBusy(false);
    }
  };

  const annulerSuppressionCategorie = () => {
    setCategoryToDelete(null);
  };

  const definirParDefaut = (id: number) => {
    setDefaultCategoryId(id);
    try {
      localStorage.setItem("fedpawa_mail_default_category", String(id));
    } catch (e) {
      // ignore
    }
  };

  // ---------- Actions catégories ----------
  const ouvrirCreerCategorie = () => {
    setNouvelleCategorie({ nom: "", couleur: "#1a73e8" });
    setCreerCategorieOuvert(true);
  };

  const annulerCreerCategorie = () => {
    setCreerCategorieOuvert(false);
  };

  const creerCategorie = async () => {
    if (!nouvelleCategorie.nom.trim()) return;
    setBusy(true);
    try {
      const categorie = await adminCreateUserCategory({
        nom: nouvelleCategorie.nom.trim(),
        couleur: nouvelleCategorie.couleur,
      });
      setCategories((prev) => [...prev, categorie]);
      setActiveCategorieId(categorie.id);
      setCreerCategorieOuvert(false);
    } catch (e) {
      setSendError(e instanceof Error ? e.message : "Échec de la création de la catégorie.");
    } finally {
      setBusy(false);
    }
  };

  // ---------- Corps HTML assaini ----------
  const corpsAssaini = useMemo(
    () => (detail ? sanitizeMailHtml(detail.corps_html) : ""),
    [detail],
  );

  const downloadMailAttachment = async (url: string, filename: string) => {
    try {
      const blob = await apiAuthGetBlob(url);
      const objectUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = objectUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(objectUrl);
    } catch (err) {
      console.error("Téléchargement impossible:", err);
    }
  };

  // Fermeture des vues avec la touche Échap + navigation clavier dans la liste
  // Déplacé après toutes les déclarations pour éviter la Zone Morte Temporelle (TDZ)
  // sur mailsDisplay, fermerDetail, annulerNouveau, annulerReponse, annulerTransfert, ouvrir, supprimerMail.
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (view === "detail") fermerDetail();
        else if (view === "nouveau") annulerNouveau();
        else if (view === "repondre") annulerReponse();
        else if (view === "transfert") annulerTransfert();
      }
      // Navigation clavier uniquement dans la liste de mails
      if (view === "liste" && mailsDisplay.length > 0) {
        if (e.key === "ArrowDown") {
          e.preventDefault();
          setKeyboardFocusedIndex((prev) =>
            prev === null || prev >= mailsDisplay.length - 1 ? 0 : prev + 1,
          );
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          setKeyboardFocusedIndex((prev) =>
            prev === null || prev <= 0 ? mailsDisplay.length - 1 : prev - 1,
          );
        } else if (e.key === "Enter" && keyboardFocusedIndex !== null) {
          e.preventDefault();
          ouvrir(mailsDisplay[keyboardFocusedIndex].id, mailsDisplay[keyboardFocusedIndex].type);
        } else if (e.key === "Delete" && keyboardFocusedIndex !== null) {
          e.preventDefault();
          supprimerMail(mailsDisplay[keyboardFocusedIndex].id, mailsDisplay[keyboardFocusedIndex].sujet);
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [view, mailsDisplay, keyboardFocusedIndex, fermerDetail, annulerNouveau, annulerReponse, annulerTransfert, ouvrir, supprimerMail]);

  // ---------- Rendu ----------
  return (
    <>
      {/* En-tête de page (parité avec /admin/publications) */}
      <div className="mail-page-header">
        <div>
          <h1>{t.title}</h1>
          <p>{t.subtitle}</p>
        </div>
        <Link className="btn btn-outline" href={routes.adminDashboard}>
          {t.backDashboard}
        </Link>
      </div>
    <div className="mail-container">
      {/* ============== BARRE LATÉRALE GAUCHE ============== */}
      <aside className="mail-sidebar">
        <div className="mail-sidebar-top">
          <button
            type="button"
            className="mail-compose-btn"
            onClick={ouvrirNouveau}
            disabled={busy}
          >
            Nouveau message <Icon name="arrow" size={18} />
          </button>
          {/* Switch de compte (mandat 2026-12-31) : boîte et expédition
              suivent le compte choisi — Administrateur ou Support. */}
          <div className="mail-account-switch" role="radiogroup" aria-label="Compte de la boîte">
            <span className="mail-account-title">Compte de la boîte</span>
            {mailComptes.map((c) => (
              <button
                key={c.id}
                type="button"
                role="radio"
                aria-checked={imapAccount === c.id}
                className={`mail-account-option${imapAccount === c.id ? " mail-account-active" : ""}`}
                onClick={() => basculerCompte(c.id)}
                title={`Boîte et envoi depuis ${c.adresse}`}
              >
                <span className="mail-account-radio" aria-hidden="true" />
                <span className="mail-account-text">
                  <strong>{c.role === "support" ? "🎧" : "👑"} {c.label}</strong>
                  <small>{c.adresse}</small>
                </span>
              </button>
            ))}
          </div>
        </div>
        <nav className="mail-nav">
          <div
            className={`mail-nav-item ${folder === "inbox" ? "active" : ""}`}
            onClick={() => setFolder("inbox")}
          >
            <Icon name="mail" size={18} /> Boîte de réception
            {count && Math.max(count.non_lus || 0, imapUnreadCount) > 0 && folder === "inbox" && (
              <span className="mail-badge">{Math.max(count.non_lus || 0, imapUnreadCount)}</span>
            )}
          </div>
          <div
            className={`mail-nav-item ${folder === "favoris" ? "active" : ""}`}
            onClick={() => setFolder("favoris")}
          >
            <Icon name="star" size={18} /> Favoris
            {count && count.non_lus > 0 && folder === "favoris" && (
              <span className="mail-badge">{count.non_lus}</span>
            )}
          </div>
          <div
            className={`mail-nav-item ${folder === "envoyes" ? "active" : ""}`}
            onClick={() => setFolder("envoyes")}
          >
            <Icon name="arrow" size={18} /> Envoyés
            {count && count.non_lus > 0 && folder === "envoyes" && (
              <span className="mail-badge">{count.non_lus}</span>
            )}
          </div>
          <div
            className={`mail-nav-item ${folder === "brouillons" ? "active" : ""}`}
            onClick={() => setFolder("brouillons")}
          >
            <Icon name="mail" size={18} /> Brouillons
            {count && count.non_lus > 0 && folder === "brouillons" && (
              <span className="mail-badge">{count.non_lus}</span>
            )}
          </div>
          <div
            className={`mail-nav-item ${folder === "corbeille" ? "active" : ""}`}
            onClick={() => setFolder("corbeille")}
          >
            <Icon name="close" size={18} /> Corbeille
            {count && count.non_lus > 0 && folder === "corbeille" && (
              <span className="mail-badge">{count.non_lus}</span>
            )}
          </div>
        </nav>
        <div className="mail-sidebar-bottom">
          <span className="mail-sidebar-note">
            Courrier @fedpawa.com — réception en temps réel
          </span>
        </div>
      </aside>

      {/* ============== CONTENU PRINCIPAL ============== */}
      <main className="mail-main">
        {/* Barre de recherche centrale (masquée en mode rédaction) */}
        {view !== "nouveau" && (
          <div className="mail-search-wrapper">
            <span className="mail-search-icon"><Icon name="search" size={18} /></span>
            <input
              type="search"
              className={`mail-search-input ${searchFocused ? 'mail-search-focused' : ''}`}
              placeholder={t.searchPlaceholder}
              value={recherche}
              onChange={(e) => setRecherche(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
            />
          </div>
        )}

        {/* Onglets catégories (dynamiques depuis l'API) */}
        {view === "liste" && (
          <div className="mail-tabs">
          {(Array.isArray(categories) ? categories : []).map((categorie) => {
            const isDefault = defaultCategoryId === categorie.id;
            const isDragging = draggingCategoryId === categorie.id;
            return (
              <button
                key={categorie.id}
                className={`mail-tab ${activeCategorieId === categorie.id ? "active" : ""} ${draggingCategoryId === categorie.id ? "mail-tab-dragging" : ""}`}
                onClick={() => setActiveCategorieId(categorie.id)}
                onMouseDown={() => setDraggingCategoryId(categorie.id)}
                onMouseUp={() => setDraggingCategoryId(null)}
                onMouseLeave={() => setDraggingCategoryId(null)}
                draggable={true}
                onDragStart={(e) => {
                  e.dataTransfer.setData("text/category-id", categorie.id.toString());
                  setDraggingCategoryId(categorie.id);
                }}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  const draggedId = parseInt(e.dataTransfer.getData("text/category-id"));
                  if (draggedId && draggedId !== categorie.id) {
                    const newOrder = [...categories].filter((c) => c.id !== draggedId);
                    const insertIndex = newOrder.findIndex((c) => c.id === categorie.id);
                    newOrder.splice(insertIndex, 0, categories.find((c) => c.id === draggedId)!);
                    setCategories(newOrder);
                    setDraggingCategoryId(null);
                  }
                }}
              >
                <span className="mail-tab-dot" aria-hidden="true" style={{ backgroundColor: categorie.couleur }} />
                {categorie.nom}
                {(categorie.non_lus_count ?? 0) > 0 && (
                  <span className="mail-badge">{categorie.non_lus_count}</span>
                )}
                {isDefault && <span className="mail-badge-default"><Icon name="star" size={14} /></span>}
                {!categorie.est_systeme && (
                  <>
                    <button
                      type="button"
                      className="mail-tab-delete"
                      onClick={(e) => {
                        e.stopPropagation();
                        setCategoryToDelete(categorie);
                      }}
                    >
                      ✕
                    </button>
                    {!isDefault && (
                      <button
                        type="button"
                        className="mail-tab-default"
                        onClick={(e) => {
                          e.stopPropagation();
                          definirParDefaut(categorie.id);
                        }}
                      >
                        ★ Par défaut
                      </button>
                    )}
                  </>
                )}
              </button>
            )
          })}
          <button
            className="mail-tab mail-tab-add"
            onClick={ouvrirCreerCategorie}
          >
            + Créer une catégorie
          </button>
        </div>
        )}

        {/* Modal création catégorie */}
        {creerCategorieOuvert && (
          <div className="mail-modal-overlay" onClick={annulerCreerCategorie}>
            <div className="mail-modal" onClick={(e) => e.stopPropagation()}>
              <h3>Nouvelle catégorie</h3>
              <div className="mail-modal-field">
                <label>Nom de la catégorie</label>
                <input
                  type="text"
                  className="mail-compose-input"
                  value={nouvelleCategorie.nom}
                  onChange={(e) => setNouvelleCategorie({ ...nouvelleCategorie, nom: e.target.value })}
                  placeholder="ex: Utilisateurs premium"
                  autoFocus
                />
                {validationError && <span className="mail-validation-error">{validationError}</span>}
              </div>
              <div className="mail-modal-field">
                <label>Couleur</label>
                <input
                  type="color"
                  className="mail-compose-input mail-color-input"
                  value={nouvelleCategorie.couleur}
                  onChange={(e) => setNouvelleCategorie({ ...nouvelleCategorie, couleur: e.target.value })}
                />
              </div>
              <div className="mail-modal-actions">
                <button type="button" className="btn btn-outline" onClick={annulerCreerCategorie}>
                  Annuler
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={creerCategorie}
                  disabled={busy || !nouvelleCategorie.nom.trim()}
                >
                  {busy ? "Création…" : "Créer"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal confirmation suppression catégorie */}
        {categoryToDelete && (
          <div className="mail-modal-overlay" onClick={annulerSuppressionCategorie}>
            <div className="mail-modal" onClick={(e) => e.stopPropagation()}>
              <h3>Supprimer la catégorie</h3>
              <p className="mail-modal-field">
                Êtes-vous sûr de vouloir supprimer la catégorie
                <strong>{categoryToDelete.nom}</strong> ?
              </p>
              <div className="mail-modal-actions">
                <button type="button" className="btn btn-outline" onClick={annulerSuppressionCategorie}>
                  Annuler
                </button>
                <button
                  type="button"
                  className="btn btn-outline mail-btn-delete"
                  onClick={confirmerSuppressionCategorie}
                  disabled={busy}
                >
                  {busy ? "Suppression…" : "Supprimer"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal confirmation suppression mail */}
        {mailToDelete && (
          <div className="mail-modal-overlay" onClick={annulerSuppressionMail}>
            <div className="mail-modal" onClick={(e) => e.stopPropagation()}>
              <h3>Supprimer le mail</h3>
              <p className="mail-modal-field">
                Êtes-vous sûr de vouloir supprimer le mail
                <strong>{mailToDelete.sujet}</strong> ?
              </p>
              <div className="mail-modal-actions">
                <button type="button" className="btn btn-outline" onClick={annulerSuppressionMail}>
                  Annuler
                </button>
                <button
                  type="button"
                  className="btn btn-outline mail-btn-delete"
                  onClick={confirmerSuppressionMail}
                  disabled={busy}
                >
                  {busy ? "Suppression…" : "Supprimer"}
                </button>
              </div>
            </div>
          </div>
        )}



        {/* ============== VUE : LISTE DE MAILS ============== */}
        {view === "liste" && !detail && (
          <section className="mail-list-section">
            <div className="mail-toolbar">
              <input
                type="checkbox"
                className="mail-select-all"
                checked={selectedIds.size > 0 && selectedIds.size === mailsDisplay.length}
                onChange={(e) => toggleSelectAll(e.target.checked)}
              />
              <span className="mail-count">
                {selectedIds.size > 0
                  ? `${selectedIds.size} sélectionné${selectedIds.size > 1 ? "s" : ""}`
                  : `${mailsDisplay.length} mail${mailsDisplay.length > 1 ? "s" : ""}`}
              </span>
              <label className="mail-filter-unread">
                <input
                  type="checkbox"
                  checked={filtre === "non_lus"}
                  onChange={(e) => setFiltre(e.target.checked ? "non_lus" : "")}
                />
                Non lus uniquement
              </label>
              {loading && rechercheAppliquee.trim() !== "" && (
                <span className="mail-count">Recherche en cours…</span>
              )}
              {sendSuccess && <span className="mail-success">{sendSuccess}</span>}
              {sendError && <span className="mail-error">{sendError}</span>}
              {imapSyncing && <span className="mail-count">Synchronisation…</span>}
              <div className="mail-toolbar-group">
                <button
                  type="button"
                  className="btn btn-outline mail-btn-sm"
                  onClick={rafraîchirImap}
                  disabled={imapLoading}
                  title="Recharger les mails depuis le serveur IMAP"
                >
                  {imapLoading ? "Actualisation…" : "⟳ Actualiser"}
                </button>
                <button
                  type="button"
                  className="btn btn-outline mail-btn-sm"
                  onClick={() => basculerCompte(imapAccount === 1 ? 2 : 1)}
                  disabled={imapLoading}
                  title={`Boîte et envoi actifs : ${compteActif?.adresse} — basculer vers ${imapAccount === 1 ? "le compte Support" : "le compte Administrateur"}`}
                >
                  <Icon name="mail" size={16} />
                  {compteActif ? `${compteActif.label} (${compteActif.adresse})` : `Compte ${imapAccount}`}
                </button>
                <button
                  type="button"
                  className="btn btn-outline mail-btn-sm"
                  onClick={() => setImapCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={imapLoading || imapCurrentPage <= 1}
                  aria-label="Page précédente"
                >
                  ←
                </button>
                <span className="mail-count">
                  Page {imapCurrentPage}
                </span>
                <button
                  type="button"
                  className="btn btn-outline mail-btn-sm"
                  onClick={() => setImapCurrentPage((p) => p + 1)}
                  disabled={
                    imapLoading ||
                    (imapMails.length > 0 && imapMails.length < MAILS_PAR_PAGE)
                  }
                  aria-label="Page suivante"
                >
                  →
                </button>
              </div>
            </div>

            {selectedIds.size > 0 && (
              <div className="mail-bulk-actions">
                <span className="mail-bulk-label">{selectedIds.size} {t.selectionnes}</span>
                <button type="button" className="btn btn-outline mail-btn-sm" onClick={() => applyBulkAction("marquerLu")}>
                  {t.marquerLu}
                </button>
                <button type="button" className="btn btn-outline mail-btn-sm" onClick={() => applyBulkAction("marquerNonLu")}>
                  {t.marquerNonLu}
                </button>
                <button type="button" className="btn btn-outline mail-btn-sm mail-btn-delete" onClick={() => applyBulkAction("supprimer")}>
                  {t.supprimer}
                </button>
                <button type="button" className="btn btn-outline mail-btn-sm" onClick={() => applyBulkAction("marquerFavori")}>
                  Marquer comme favori
                </button>
                <button type="button" className="btn btn-outline mail-btn-sm" onClick={() => setSelectedIds(new Set())}>
                  Annuler la sélection
                </button>
              </div>
            )}

            {(loading && !resp) || (error && <p className="mail-error" style={{ margin: 16 }}>{error}</p>)}
            {imapError && folder === "inbox" && (
              <div className="mail-error" style={{ margin: 16, borderRadius: 10 }}>
                {imapError}
                <button
                  type="button"
                  className="btn btn-outline mail-btn-sm"
                  onClick={rafraîchirImap}
                  style={{ marginLeft: 12 }}
                >
                  Réessayer
                </button>
              </div>
            )}

            {!loading && mailsDisplay.length === 0 && (
              <p className="mail-empty">
                {rechercheAppliquee.trim() !== ""
                  ? "Aucun courriel trouvé pour cette recherche."
                  : "Aucun courriel dans ce dossier."}
              </p>
            )}

            {!loading && mailsDisplay.length > 0 && (
              <table className="mail-table">
                <thead>
                  <tr>
                    <th className="mail-th-checkbox">
                      <input type="checkbox" checked={selectedIds.size > 0 && selectedIds.size === mailsDisplay.length} onChange={(e) => toggleSelectAll(e.target.checked)} />
                    </th>
                    <th className="mail-th-star">★</th>
                    <th className="mail-th-from" onClick={() => { setSortBy("expediteur"); setSortDir(sortBy === "expediteur" && sortDir === "asc" ? "desc" : "asc"); }}>
                      De
                    </th>
                    <th className="mail-th-subject" onClick={() => { setSortBy("sujet"); setSortDir(sortBy === "sujet" && sortDir === "asc" ? "desc" : "asc"); }}>
                      Sujet
                    </th>
                    <th className="mail-th-preview">Contenu</th>
                    <th className="mail-th-date" onClick={() => { setSortBy("date"); setSortDir(sortBy === "date" && sortDir === "asc" ? "desc" : "asc"); }}>
                      Heure
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {mailsDisplay.map((m) => (
                    <tr
                      key={m.id}
                      className={`mail-row ${!m.lu ? "mail-unread" : ""} ${selectedIds.has(m.id) ? "mail-selected" : ""} ${selectedMailId === m.id ? "mail-open" : ""} ${draggedMailId === m.id ? "mail-dragging" : ""}`}
                      draggable={true}
                      onDragStart={(e) => {
                        setDraggedMailId(m.id);
                        if (e.dataTransfer) {
                          e.dataTransfer.setData("text/plain", String(m.id));
                          e.dataTransfer.effectAllowed = "move";
                        }
                      }}
                      onDragEnd={() => setDraggedMailId(null)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        const droppedId = e.dataTransfer?.getData("text/plain");
                        if (droppedId && Number(droppedId) !== m.id) {
                          // Réordonner : déplacer droppedId avant m.id (simplification : on marque juste comme lu)
                          // Pour l'instant, le drop sur une ligne marque le mail comme lu
                          void adminMarquerMailLu(Number(droppedId));
                        }
                        setDraggedMailId(null);
                      }}
                      onClick={(e) => ouvrir(m.id, m.type, e)}
                    >
                      <td className="mail-td-checkbox">
                        <input type="checkbox" checked={isSelected(m.id)} onChange={(e) => toggleSelect(m.id, e)} />
                      </td>
                      <td className="mail-td-star">☆</td>
                      <td className="mail-td-from">
                        <div className="mail-from-wrap">
                          <span className="mail-avatar" aria-hidden="true">
                            {(m.expediteur || "?").replace(/[^a-zA-Z]/g, "").slice(0, 2).toUpperCase() || "?"}
                          </span>
                          <span className="mail-from-name">{m.expediteur}</span>
                        </div>
                      </td>
                      <td className="mail-td-subject">
                        <div className="mail-subject-wrap">
                          <span className="mail-subject-text">{m.sujet}</span>
                          {m.categorie ? (
                            <span
                              className="mail-badge-category"
                              style={{ backgroundColor: m.categorie_couleur || '#6b7280' }}
                            >
                              {m.categorie}
                            </span>
                          ) : null}
                        </div>
                      </td>
                      <td className="mail-td-status">
                        {m.statut && (
                          <span
                            className={`mail-badge mail-badge-${m.statut}`}
                          title={m.statut === 'envoye' ? 'Envoyé' : m.statut === 'echec' ? 'Échec' : 'En attente'}
                          >
                            {m.statut === 'envoye' ? '✓' : m.statut === 'echec' ? '✗' : '⏳'}
                          </span>
                        )}
                      </td>
                      <td className="mail-td-preview">
                        {previewExpandedId === m.id ? (
                          <>{m.corps_texte ?? ""}</>
                        ) : m.corps_texte ? (
                          m.corps_texte.slice(0, 90)
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="mail-td-date">{fmtDate(m.recu_le, locale)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {resp && resp.meta && resp.meta.derniere_page > 1 && (
              <div className="mail-pagination">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  ←
                </button>
                <span>{page} / {resp.meta.derniere_page}</span>
                <button
                  disabled={page >= resp.meta.derniere_page}
                  onClick={() => setPage((p) => p + 1)}
                >
                  →
                </button>
              </div>
            )}
          </section>
        )}

        {/* ============== VUE : DÉTAIL D'UN MAIL ============== */}
        {view === "detail" && (
          <>
            {detailError && (
              <div className="mail-detail-section">
                <div className="mail-detail-header">
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={fermerDetail}
                  >
                    ← Retour
                  </button>
                </div>
                <div className="mail-detail-body">
                  <p className="mail-error" style={{ justifyContent: "center" }}>{detailError}</p>
                </div>
              </div>
            )}
            {detail && !detailError && (
          <section className="mail-detail-section">
            <div className="mail-detail-header">
              <button
                type="button"
                className="btn btn-outline"
                onClick={fermerDetail}
              >
                ← Retour
              </button>
              {!detail.lu && (
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => marquerLu(detail.id)}
                >
                  {t.marquerLu}
                </button>
              )}
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => basculerFavori(detail.id)}
              >
                {detail.lu ? <Icon name="star" size={18} /> : <Icon name="star" size={18} />} Favoris
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => ouvrirReponse(detail.id, detail.sujet)}
                disabled={busy || replyingTo !== null}
              >
                ↩ Répondre
              </button>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => ouvrirTransfert(detail.id, detail.sujet, detail.corps_texte || "")}
                disabled={busy}
              >
                ↪ Transférer
              </button>
              <button
                type="button"
                className="btn btn-outline mail-btn-delete"
                onClick={() => supprimerMail(detail.id, detail.sujet || "")}
              >
                <Icon name="close" size={18} /> Supprimer
              </button>
            </div>

            <h1 className="mail-detail-title">{detail.sujet}</h1>

            <div className="mail-detail-meta">
              <span className="mail-meta-item">
                <strong>De:</strong> {detail.expediteur}
              </span>
              <span className="mail-meta-item">
                <strong>À:</strong>
                {(detail.destinataires ?? []).join(", ") || "—"}
              </span>
              {detail.copie && detail.copie.length > 0 && (
                <span className="mail-meta-item">
                  <strong>CC:</strong> {detail.copie.join(", ")}
                </span>
              )}
              <span className="mail-meta-item">
                <strong>Reçu le:</strong> {fmtDate(detail.recu_le, locale)}
              </span>
            </div>

            <div className="mail-detail-body">
              {detail.pieces_jointes && detail.pieces_jointes.length > 0 && (
                <div className="mail-attachments">
                  <strong>Pièces jointes :</strong>
                  <ul>
                    {detail.pieces_jointes.map((pj, i) => (
                      <li key={`${pj.nom}-${i}`}>
                        <span className="mail-attach-icon" aria-hidden="true">📎</span>
                        <span className="mail-attach-name">{pj.nom}</span>
                        <span className="mail-attach-meta">{pj.type || "—"}{pj.taille ? ` · ${fmtTaille(pj.taille)}` : ""}</span>
                        {pj.url ? (
                          <button
                            type="button"
                            className="btn btn-outline mail-btn-sm"
                            onClick={() => downloadMailAttachment(String(pj.url), pj.nom)}
                          >
                            Télécharger
                          </button>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {corpsAssaini ? (
                <div className="mail-detail-content" dangerouslySetInnerHTML={{ __html: corpsAssaini }} />
              ) : detail.corps_texte ? (
                <pre className="mail-detail-text">{detail.corps_texte}</pre>
              ) : (
                <p className="mail-detail-empty">Aucun contenu disponible pour ce mail.</p>
              )}
            </div>
                    </section>
            )}
          </>
        )

        }

        {view === "repondre" && replyingTo !== null && (
          <section className="mail-compose-section">
            <div className="mail-compose-header">
              <button type="button" className="btn btn-outline" onClick={annulerReponse}>
                ← Retour
              </button>
              <h1 className="mail-compose-title">Répondre</h1>
              <span className="mail-compose-provider mail-compose-provider-inline">
                De : {compteActif?.label} — {compteActif?.adresse}
              </span>
            </div>
            {sendError && <p className="mail-error">{sendError}</p>}
            {sendSuccess && <p className="mail-success">{sendSuccess}</p>}
            <form onSubmit={(e) => { e.preventDefault(); repondre(); }}>
              <div className="mail-compose-field">
                <label>Sujet</label>
                <input
                  type="text"
                  className="mail-compose-input"
                  value={replyDraft.sujet}
                  onChange={(e) => setReplyDraft({ ...replyDraft, sujet: e.target.value })}
                  required
                />
              </div>
              <div className="mail-compose-field">
                <label>Corps</label>
                <RichTextEditor
                  value={replyDraft.corps}
                  onChange={(html) => setReplyDraft({ ...replyDraft, corps: html })}
                />
              </div>
              <div className="mail-compose-actions">
                <button type="button" className="btn btn-outline" onClick={annulerReponse}>
                  Annuler
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={busy || !replyDraft.sujet || !replyDraft.corps}
                >
                  {busy ? "Envoi en cours..." : "Envoyer la réponse"}
                </button>
              </div>
            </form>
          </section>
        )}

        {/* ============== VUE : TRANSFÉRER ============== */}
        {view === "transfert" && detail && (
          <section className="mail-compose-section">
            <div className="mail-compose-header">
              <button type="button" className="btn btn-outline" onClick={annulerTransfert}>
                ← Retour
              </button>
              <h1 className="mail-compose-title">Transférer</h1>
              <span className="mail-compose-provider mail-compose-provider-inline">
                De : {compteActif?.label} — {compteActif?.adresse}
              </span>
            </div>
            {sendError && <p className="mail-error">{sendError}</p>}
            {sendSuccess && <p className="mail-success">{sendSuccess}</p>}
            <form onSubmit={(e) => { e.preventDefault(); transférer(); }}>
              <div className="mail-compose-field">
                <label>Destinataire</label>
                <input
                  type="email"
                  className="mail-compose-input"
                  value={transfertDest}
                  onChange={(e) => setTransfertDest(e.target.value)}
                  placeholder="exemple@domaine.com"
                  required
                />
              </div>
              <div className="mail-compose-field">
                <label>Sujet</label>
                <input
                  type="text"
                  className="mail-compose-input"
                  value={transfertSujet}
                  onChange={(e) => setTransfertSujet(e.target.value)}
                  required
                />
              </div>
              <div className="mail-compose-field mail-compose-body-field">
                <label>Message (optionnel)</label>
                <RichTextEditor
                  value={transfertCorps}
                  onChange={(html) => setTransfertCorps(html)}
                />
              </div>
              <div className="mail-compose-actions">
                <button type="button" className="btn btn-outline" onClick={annulerTransfert}>
                  Annuler
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={busy || !transfertDest || !transfertSujet}
                >
                  {busy ? "Transfert en cours…" : "Transférer"}
                </button>
              </div>
            </form>
          </section>
        )}

        {/* ============== VUE : NOUVEAU MAIL ============== */}
        {view === "nouveau" && (
          <section className="mail-compose-section">
            <div className="mail-compose-header">
              <button type="button" className="btn btn-outline mail-btn-back" onClick={annulerNouveau} title="Retour">
                ←
              </button>
              <h1 className="mail-compose-title">Nouveau message</h1>
            </div>
            {sendError && <p className="mail-error">{sendError}</p>}
            {sendSuccess && <p className="mail-success">{sendSuccess}</p>}
            <form onSubmit={(e) => { e.preventDefault(); envoyerMail(); }}>
              <div className="mail-compose-field">
                <label>Destinataire</label>
                <div className="mail-compose-mode" role="group" aria-label="Mode d'adressage">
                  <button
                    type="button"
                    className={`mail-mode-pill ${destMode === "manuel" ? "mail-mode-pill-active" : ""}`}
                    onClick={() => setDestMode("manuel")}
                  >
                    Adresse e-mail
                  </button>
                  <button
                    type="button"
                    className={`mail-mode-pill ${destMode === "segment" ? "mail-mode-pill-active" : ""}`}
                    onClick={() => setDestMode("segment")}
                  >
                    Segment de clients
                  </button>
                </div>
                {destMode === "manuel" ? (
                  <input
                    type="email"
                    className="mail-compose-input"
                    value={formDest}
                    onChange={(e) => setFormDest(e.target.value)}
                    placeholder="destinataire@exemple.com"
                    required
                  />
                ) : (
                  <select
                    className="mail-compose-input"
                    value={segmentChoisi}
                    onChange={(e) => setSegmentChoisi(e.target.value)}
                    required
                  >
                    <option value="" disabled>
                      Choisir le public cible…
                    </option>
                    {segments.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label} ({s.count})
                      </option>
                    ))}
                  </select>
                )}
                {provider && (
                  <span className="mail-compose-provider" title={`Envoi via ${provider.driver} — ${compteActif?.adresse ?? provider.from}`}>
                    De : {compteActif?.adresse ?? provider.from} · via {provider.driver === "resend" ? "Resend" : "Private Email"}
                  </span>
                )}
              </div>
              <div className="mail-compose-field">
                <label>Copie (CC)</label>
                <input
                  type="text"
                  className="mail-compose-input"
                  value={formCopie.join(", ")}
                  onChange={(e) => {
                    const emails = e.target.value
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean);
                    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                    setFormCopie(emails.filter((email) => emailRegex.test(email) || email === ""));
                  }}
                  placeholder=""
                />
              </div>
              <div className="mail-compose-field">
                <label>Sujet</label>
                <input
                  type="text"
                  className="mail-compose-input"
                  value={formSujet}
                  onChange={(e) => setFormSujet(e.target.value)}
                  required
                />
              </div>
              <div className="mail-compose-field mail-compose-body-field">
                <label className="mail-compose-label-with-pin">
                  Corps du message
                </label>
                <RichTextEditor
                  value={formTexte}
                  onChange={(html) => setFormTexte(html)}
                  className="mail-compose-input"
                />
                <div className="mail-attach-area">
                  <button
                    type="button"
                    className="btn btn-outline mail-btn-sm"
                    onClick={() => document.getElementById("attach-files")?.click()}
                  >
                    📎 Joindre des fichiers
                  </button>
                  <input
                    id="attach-files"
                    type="file"
                    multiple
                    hidden
                    onChange={(e) => {
                      if (e.target.files) {
                        setFormPiecesJointes(Array.from(e.target.files));
                      }
                    }}
                  />
                  {formPiecesJointes.length > 0 && (
                    <div className="mail-attached-list">
                      {formPiecesJointes.map((f, i) => (
                        <div key={i} className="mail-attached-item">
                          {f.name} ({fmtTaille(f.size)})
                          <button
                            type="button"
                            className="btn btn-outline mail-btn-sm"
                            onClick={() =>
                              setFormPiecesJointes(formPiecesJointes.filter((_, j) => j !== i))
                            }
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <div className="mail-compose-actions">
                {characterCount > 0 && (
                  <span className="mail-compose-counter">
                    {characterCount} caractère{characterCount > 1 ? "s" : ""}
                  </span>
                )}
                <button type="button" className="btn btn-outline mail-btn-cancel" onClick={annulerNouveau}>
                  Annuler
                </button>
                <button
                type="button"
                className="btn btn-outline mail-btn-delete"
                onClick={async () => {
                  // KEEN-0063/0067 : confirmation accessible + texte du dictionnaire.
                        if (await confirmDialog({ message: t.confirmSupprimerBrouillon, danger: true })) clearDraft();
                }}
              >
                  SUPPRIMER
                </button>
                <button
                  type="submit"
                  className="btn btn-primary mail-btn-send"
                  disabled={busy || !formSujet || !formTexte || (destMode === "manuel" ? !formDest : !segmentChoisi)}
                >
                  {busy ? "ENVOI..." : "Envoyer"}
                </button>
              </div>
            </form>
          </section>
        )}

        {detailLoading && <p className="mail-loading">Chargement…</p>}
      </main>
    </div>
    </>
  );
}
