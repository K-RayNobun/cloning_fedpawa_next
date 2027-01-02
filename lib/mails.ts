// ==========================================================
// FEDPAWA — Boîte de réception admin (CONTRAT-MAIL.md §2/§3) :
// client API du préfixe /api/v1/admin/mails + données de
// démonstration EXPLICITES (repli UNIQUEMENT si l'API répond
// 404 « route non déployée » ou est injoignable — les endpoints
// mails n'étaient pas encore déployés sur l'API de test au
// 31/10/2026 ; voir RAPPORT-MAIL-FRONTEND.md pour la liste
// des endpoints non vérifiés).
//
// Contrat API (auth admin, préfixe /api/v1) :
//   GET  /admin/mails?lu=&recherche=&page=&par_page= → {data, meta}
//   GET  /admin/mails/count                          → {total, non_lus}
//   GET  /admin/mails/{id}                           → détail
//   POST /admin/mails/{id}/lu                        → {lu:true}
//   POST /admin/mails/tout-lu                        → tout marqué lu
// ==========================================================

import { ApiError } from "@/lib/api";
import { apiAuthGet, apiAuthPost, apiAuthDelete, apiAuthPut,
  apiAuthPostForm,
} from "@/lib/auth";

// ---------- Types (contrat §2, table mails_recus) ----------

export interface MailAttachment {
  nom: string;
  type?: string | null;
  /** Taille en octets. */
  taille?: number | null;
  url?: string | null;
}

export interface MailSummary {
  id: number;
  /** Correction #10 : source du message — routage du détail vers le bon endpoint. */
  type?: "recu" | "envoye" | "imap";
  resend_email_id?: string;
  expediteur: string;
  destinataires?: string[];
  sujet: string;
  recu_le: string;
  lu: boolean;
  statut?: 'en_attente' | 'envoye' | 'echec';
  categorie?: string | null;
  categorie_couleur?: string | null;
  /** Nombre de pièces jointes (optionnel, rempli par les conversions IMAP/envoyés). */
  nb_pieces_jointes?: number | null;
  /** Corps texte (optionnel, rempli par les conversions IMAP/envoyés). */
  corps_texte?: string | null;
}

export interface MailDetail extends MailSummary {
  copie?: string[];
  corps_texte?: string | null;
  corps_html?: string | null;
  pieces_jointes?: MailAttachment[];
  message_id?: string | null;
  cree_le?: string;
  modifie_le?: string;
}

export interface MailsPage<T> {
  data: T[];
  meta: {
    page: number;
    par_page: number;
    total: number;
    derniere_page: number;
  };
  /** true = repli sur les données de démonstration (API 404/réseau). */
  demo?: boolean;
}

export interface MailsCount {
  total: number;
  non_lus: number;
  demo?: boolean;
}

// ---------- Types : mails envoyés (admin sortant) ----------

export interface MailEnvoye {
  id: number;
  expediteur: string;
  destinataire: string;
  copie?: string[];
  sujet: string;
  statut: 'en_attente' | 'envoye' | 'echec';
  est_envoye: boolean;
  est_echec: boolean;
  erreur?: string | null;
  envoye_le?: string | null;
  cree_le?: string | null;
  /** Pièces jointes (optionnel). */
  pieces_jointes?: MailAttachment[];
  /** Corps texte (optionnel). */
  corps_texte?: string | null;
}

export interface MailsEnvoyesPage {
  data: MailEnvoye[];
  meta: {
    page: number;
    par_page: number;
    total: number;
    derniere_page: number;
  };
  demo?: boolean;
}

// ---------- Payloads d'envoi ----------

export interface AdminSendMailPayload {
  /** E-mail unique (mode manuel). */
  destinataire?: string;
  /** Liste explicite de destinataires (mode multi). */
  destinataires?: string[];
  /** Segment de ciblage (mode segment) : tous, souscrit, souscrit_mois,
   *  nouveaux_mois, service_domiciliation, service_creation, service_fiscalite,
   *  service_oapi, service_contrats. */
  segment?: string;
  copie?: string[];
  sujet: string;
  corps_html?: string;
  corps_texte?: string;
  /** URLs des pièces jointes préalablement téléversées (upload-piece-jointe). */
  pieces_jointes?: string[];
  /** Compte d'expédition (mandat 2026-12-31) : 1 = administrateur
   *  (mme.law@fedpawa.com — RESEND_ADMIN_MAIL), 2 = support
   *  (contact@fedpawa.com — RESEND_SUPPORT_MAIL). Défaut 1. */
  compte?: 1 | 2;
}

/** GET /admin/mails/segments → segments de ciblage des destinataires. */
export interface MailSegment {
  id: string;
  label: string;
  count: number;
}

export function adminFetchMailSegments(): Promise<MailSegment[]> {
  return apiAuthGet<{ segments: MailSegment[] }>("/api/v1/admin/mails/segments").then(
    (r) => r.segments ?? []
  );
}

export interface AdminReplyMailPayload {
  corps_html?: string;
  corps_texte?: string;
  sujet?: string;
  /** Compte d'expédition (mandat 2026-12-31) : 1 = administrateur,
   *  2 = support. Défaut 1. */
  compte?: 1 | 2;
}

export const MAILS_PAR_PAGE = 10;

// ---------- Types : catégories d'utilisateurs ----------

export interface UserCategory {
  id: number;
  nom: string;
  couleur: string;
  est_systeme: boolean;
  /** Nombre de messages non lus dans cette catégorie (optionnel, rempli côté client). */
  non_lus_count?: number;
}

// ---------- Repli démo uniquement sur 404 / réseau (0) ----------

function isNotDeployed(e: unknown): boolean {
  return e instanceof ApiError && (e.status === 404 || e.status === 0);
}

// ---------- Admin (auth admin) ----------

export interface AdminMailsQuery {
  /** "" = tous, "non_lus" = filtre lu=0. */
  lu?: "" | "non_lus";
  recherche?: string;
  page?: number;
  par_page?: number;
  /** Compte de la boîte (mandat 2026-12-31) : 1 = administrateur,
   *  2 = support. Filtre imap_account côté API. */
  compte?: 1 | 2;
}

/** GET /admin/mails?lu=&recherche=&page=&par_page=&compte= — liste paginée + filtres. */
export function adminFetchMails(
  q: AdminMailsQuery = {},
): Promise<MailsPage<MailSummary>> {
  const params = new URLSearchParams();
  if (q.lu === "non_lus") params.set("lu", "0");
  if (q.recherche) params.set("recherche", q.recherche);
  if (q.compte) params.set("compte", String(q.compte));
  params.set("page", String(q.page ?? 1));
  params.set("par_page", String(q.par_page ?? MAILS_PAR_PAGE));
  return apiAuthGet<MailsPage<MailSummary>>(
    `/api/v1/admin/mails?${params.toString()}`,
  );
}

/** GET /admin/mails/count?compte= → {total, non_lus} (badge du compte actif). */
export function adminFetchMailsCount(compte?: 1 | 2): Promise<MailsCount> {
  const params = new URLSearchParams();
  if (compte) params.set("compte", String(compte));
  const qs = params.toString();
  return apiAuthGet<MailsCount>(`/api/v1/admin/mails/count${qs ? `?${qs}` : ""}`);
}

/** GET /admin/mails/provider → fournisseur d'envoi actif (Resend / smtp Private Email)
 * + les deux comptes d'expédition de la boîte (mandat 2026-12-31). */
export interface MailProvider {
  driver: string;
  from: string;
  from_name: string;
  resend_actif: boolean;
  /** Comptes d'expédition disponibles dans la boîte admin. */
  comptes?: MailCompte[];
}

/** Un compte d'expédition de la boîte admin (1 = administrateur, 2 = support). */
export interface MailCompte {
  id: 1 | 2;
  role: "admin" | "support";
  label: string;
  adresse: string;
}

export function adminFetchMailProvider(): Promise<MailProvider> {
  return apiAuthGet<MailProvider>("/api/v1/admin/mails/provider");
}

/** GET /admin/imap/messages/{account} — vrais mails reçus depuis IMAP. */
export interface ImapMessage {
  uid: number;
  sujet: string;
  expediteur: string;
  date_recue: string;
  taille: number;
  lu: boolean;
}

export function adminFetchImapMails(account = 1, page = 1, mailbox = 'INBOX'): Promise<ImapMessage[]> {
  return apiAuthGet<ImapMessage[]>(`/api/v1/admin/imap/messages/${account}/${mailbox}/${page}`);
}

/** GET /admin/imap/search/{account}/{query} — recherche IMAP par sujet ou expéditeur */
export function adminSearchImapMails(account: number, query: string): Promise<ImapMessage[]> {
  return apiAuthGet<ImapMessage[]>(`/api/v1/admin/imap/search/${account}/${encodeURIComponent(query)}`);
}

/** POST /admin/imap/sync/{account} — synchronise les mails IMAP reçus en base. */
export interface ImapSyncResult {
  synced: number;
  total: number;
}

export function adminFetchImapSync(account = 1): Promise<ImapSyncResult> {
  return apiAuthPost<ImapSyncResult>(`/api/v1/admin/imap/sync/${account}`);
}

/** GET /admin/mails/{id} — détail d'un mail REÇU. */
export function adminFetchMail(id: number): Promise<MailDetail> {
  return apiAuthGet<MailDetail | { mail: MailDetail }>(
    `/api/v1/admin/mails/${id}`,
  ).then((r) => {
    // L'API enveloppe le détail dans {"mail": {...}} ; on normalise.
    if (r && typeof r === "object" && "mail" in r) return r.mail;
    return r as MailDetail;
  });
}

/** Détail complet d'un mail ENVOYÉ (Correction #10). */
export interface MailEnvoyeDetail {
  id: number;
  type: "envoye";
  expediteur: string;
  compte: 1 | 2;
  destinataire: string;
  copie?: string[];
  sujet: string;
  statut: "en_attente" | "envoye" | "echec";
  est_envoye?: boolean;
  est_echec?: boolean;
  erreur?: string | null;
  corps_texte?: string | null;
  corps_html?: string | null;
  pieces_jointes?: MailAttachment[];
  envoye_le?: string;
  cree_le?: string;
}

/** GET /admin/mails/envoyes/{id} — détail d'un mail envoyé (mails_envoyes). */
export function adminFetchEnvoyeDetail(id: number): Promise<MailEnvoyeDetail> {
  return apiAuthGet<MailEnvoyeDetail | { mail: MailEnvoyeDetail }>(
    `/api/v1/admin/mails/envoyes/${id}`,
  ).then((r) => {
    if (r && typeof r === "object" && "mail" in r) return r.mail;
    return r as MailEnvoyeDetail;
  });
}

/** POST /admin/mails/{id}/lu — idempotent. */
export function adminMarquerMailLu(id: number): Promise<{ lu: boolean }> {
  return apiAuthPost<{ lu: boolean }>(`/api/v1/admin/mails/${id}/lu`);
}

/** POST /admin/mails/tout-lu — tout marquer comme lu (compte actif). */
export function adminMarquerToutLu(compte?: 1 | 2): Promise<{ lu: boolean }> {
  return apiAuthPost<{ lu: boolean }>(
    `/api/v1/admin/mails/tout-lu${compte ? `?compte=${compte}` : ""}`,
  );
}

/** DELETE /admin/mails/{id} — supprimer un mail reçu. */
export function adminDeleteMail(id: number): Promise<{ message: string }> {
  return apiAuthDelete(`/api/v1/admin/mails/${id}`);
}

/** PATCH /admin/mails/{id}/categorie — affecter une catégorie à un mail reçu (drag & drop). */
export function adminUpdateMailCategorie(
  id: number,
  categorieId: number | null,
): Promise<{ id: number; categorie_id: number | null; categorie: string | null; categorie_couleur: string | null }> {
  return apiAuthPut<{ id: number; categorie_id: number | null; categorie: string | null; categorie_couleur: string | null }>(`/api/v1/admin/mails/${id}/categorie`, { categorie_id: categorieId });
}

// ---------- Envoi de nouveaux mails (admin sortant) ----------

/** POST /admin/mails/upload-piece-jointe — téléverser une pièce jointe
 * avant l'envoi ; renvoie l'URL publique à passer dans pieces_jointes. */
export function adminUploadPieceJointe(file: File): Promise<{ url: string; nom: string; type: string; taille: number }> {
  const form = new FormData();
  form.append("fichier", file);
  return apiAuthPostForm<{ url: string; nom: string; type: string; taille: number }>(
    "/api/v1/admin/mails/upload-piece-jointe",
    form,
  );
}

/** POST /admin/mails — envoyer un nouveau mail (admin). */
export function adminSendMail(
  payload: AdminSendMailPayload,
): Promise<{ message: string; mail: { id: number; destinataire: string; sujet: string; statut: string; envoye_le?: string } }> {
  return apiAuthPost<{ message: string; mail: { id: number; destinataire: string; sujet: string; statut: string; envoye_le?: string } }>(`/api/v1/admin/mails`, payload);
}

/** POST /admin/mails/{id}/replier — répondre à un mail reçu. */
export function adminReplyMail(
  id: number,
  payload: AdminReplyMailPayload,
): Promise<{ message: string; mail: { id: number; destinataire: string; sujet: string; statut: string; envoye_le?: string } }> {
  return apiAuthPost<{ message: string; mail: { id: number; destinataire: string; sujet: string; statut: string; envoye_le?: string } }>(`/api/v1/admin/mails/${id}/replier`, payload);
}

/** GET /admin/mails/envoyes — liste des mails envoyés (compte actif). */
export function adminFetchEnvoyes(
  q: {
    page?: number;
    par_page?: number;
    recherche?: string;
    statut?: 'en_attente' | 'envoye' | 'echec';
    /** Mandat 2026-12-31 : envois du compte choisi (1 = admin, 2 = support). */
    compte?: 1 | 2;
  } = {},
): Promise<MailsEnvoyesPage> {
  const params = new URLSearchParams();
  if (q.page) params.set('page', String(q.page));
  if (q.par_page) params.set('par_page', String(q.par_page));
  if (q.recherche) params.set('recherche', q.recherche);
  if (q.statut) params.set('statut', q.statut);
  if (q.compte) params.set('compte', String(q.compte));
  return apiAuthGet<MailsEnvoyesPage>(
    `/api/v1/admin/mails/envoyes?${params.toString()}`,
  );
}

// ==========================================================
// Données de démonstration — utilisées UNIQUEMENT quand l'API
// répond 404 (endpoints non déployés) ou est injoignable.
// Le composant affiche alors une bannière « données de
// démonstration » explicite. Aucune donnée réelle ici.
// ==========================================================

// ---------- Admin : catégories d'utilisateurs ----------

/** GET /admin/mail-categories — liste des catégories. Repli démo si 404. */
export function adminFetchUserCategories(): Promise<UserCategory[]> {
  return apiAuthGet<UserCategory[]>(`/api/v1/admin/mail-categories`).catch((e) => {
    if (isNotDeployed(e)) {
      return Promise.resolve([
        { id: 1, nom: 'Utilisateurs inscrits', couleur: '#1a73e8', est_systeme: true },
        { id: 2, nom: 'Utilisateurs actifs', couleur: '#34a853', est_systeme: true },
        { id: 3, nom: 'Utilisateurs favoris', couleur: '#fbbc05', est_systeme: true },
      ]);
    }
    throw e;
  });
}

/** POST /admin/mail-categories — créer une catégorie. Repli démo si 404. */
export function adminCreateUserCategory(payload: {
  nom: string;
  couleur?: string;
}): Promise<UserCategory> {
  return apiAuthPost<UserCategory>(`/api/v1/admin/mail-categories`, payload).catch((e) => {
    if (isNotDeployed(e)) {
      // Repli démo : simule une création réussie
      return Promise.resolve({
        id: Date.now(),
        nom: payload.nom,
        couleur: payload.couleur ?? '#1a73e8',
        est_systeme: false,
      });
    }
    throw e;
  });
}

/** DELETE /admin/mail-categories/{id} — supprimer une catégorie. Repli démo si 404. */
export function adminDeleteUserCategory(id: number): Promise<{ message: string }> {
  return apiAuthDelete<{ message: string }>(`/api/v1/admin/mail-categories/${id}`).catch((e) => {
    if (isNotDeployed(e)) {
      return Promise.resolve({ message: 'Catégorie supprimée (démo)' });
    }
    throw e;
  });
}
