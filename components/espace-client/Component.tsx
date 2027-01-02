// ==========================================================
// FEDPAWA — Espace Client (vague D) — conversion de espace_client.html
// Dashboard client data-driven : les données viennent de l'API Laravel
// (GET /api/v1/dashboard, /api/v1/mail/thread, /api/v1/support/tickets).
// Onglets (db-tabs.js) : dashboard, abonnement, factures, contrats,
// documents (KYC upload réel), courriers, profil, support.
// Le Header/Footer sont fournis par le layout (site). Ici : db-layout seul.
// ==========================================================

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  apiAuthGet,
  apiAuthGetBlob,
  apiAuthPost,
  apiAuthPostForm,
  apiAuthDelete,
  getToken,
  logout,
} from "@/lib/auth";
import { getFriendlyErrorMessage } from "@/lib/errors";
import { TARIFS_DOMICILIATION, TARIF_CREATION, TARIF_OAPI, TARIF_FISCALITE, TARIF_CONTRATS } from "@/lib/tarifs";
import { texteDemandeDevis } from "@/lib/frais-admin";
import { markNotificationsRead } from "@/lib/notifications";
import {
  fetchNonLues,
  fetchPublicationsPage,
  fetchPublicationDetail,
  marquerPublicationLue,
  marquerToutesLues,
  PUBLICATIONS_PAR_PAGE,
  type PublicationDetail,
  type PublicationSummary,
  type PublicationsPage,
} from "@/lib/publications";
import type {
  ApiCourrier,
  ApiFacture,
  ApiKyc,
  ApiMailMessage,
  ApiTicket,
  ApiTicketMessage,
  DashboardData,
} from "@/lib/dashboard-types";
import {
  fmtDate,
  fmtDateTime,
  fmtFCFA,
  initials,
  statutBadgeVariant,
  traduireStatutCourrier,
} from "@/lib/dashboard-format";
import { DashboardUIProvider, useToast } from "@/components/dashboard/UI";
import { routesFor } from "@/lib/routes";
import type { Locale } from "@/lib/i18n";
import ContractSigningList from "@/components/espace-client/signature/ContractSigningList";
import StatutFactureBadge from "@/components/stats/StatutFactureBadge";
import { sanitizePublicHtml } from "@/lib/sanitize-public-html";

// ---------- Catalogue packs (tunnel.js = source de vérité) ----------
const PACK2SERVICE: Record<string, string> = {
  standard: "creation",
  protect_brand: "oapi",
  anteriorite: "oapi",
  brevets: "oapi",
  simplifie: "fiscalite",
  cls89: "fiscalite",
  cls10: "fiscalite",
  reel: "fiscalite",
  complexe: "contrats",
  integral: "contrats",
};

const SERVICE_NAMES: Record<string, string> = {
  creation: "Création d'entreprise",
  oapi: "Protection OAPI",
  fiscalite: "Fiscalité",
  contrats: "Contrats",
  domiciliation: "Domiciliation",
};

const PLANS: Record<
  string,
  Record<string, { label: string; price: number; unit: string; range?: string }>
> = {
  creation: {
    standard: { label: "Formule Totale OHADA — Création & Légalisation", price: TARIF_CREATION.prixFCFA, unit: "" },
  },
  oapi: {
    protect_brand: { label: "Forfait Protection PI OAPI", price: TARIF_OAPI.min, unit: "", range: "200 000 – 500 000 FCFA" },
    anteriorite: { label: "Recherche d'Antériorité", price: 0, unit: "", range: "Au coût réel (sur devis)" },
    brevets: { label: "Brevets d'Invention", price: 0, unit: "", range: "Sur devis" },
  },
  fiscalite: {
    simplifie: { label: "Forfait Starter — IGS Classes 1 à 7", price: TARIF_FISCALITE.simplifie.prixFCFA, unit: "/ mois" },
    cls89: { label: "Forfait Pro — IGS Classes 8 et 9", price: TARIF_FISCALITE.cls89.prixFCFA, unit: "/ mois" },
    cls10: { label: "Forfait Premium — IGS Classe 10", price: TARIF_FISCALITE.cls10.prixFCFA, unit: "/ mois" },
    reel: { label: "Régime du Réel / Corporate", price: 0, unit: "", range: "Sur devis" },
  },
  contrats: {
    standard: { label: "Forfait Acte Standard", price: TARIF_CONTRATS.standard.prixFCFA, unit: "", range: "50 000 – 150 000 FCFA" },
    complexe: { label: "Forfait Acte Complexe", price: TARIF_CONTRATS.complexe.prixFCFA, unit: "", range: "150 000 – 500 000 FCFA" },
    audit: { label: "Audit Juridique Tiers", price: 0, unit: "", range: "Sur devis" },
  },
  domiciliation: Object.fromEntries(
    TARIFS_DOMICILIATION.map((p) => [
      p.id,
      {
        label: `${p.label} (${p.id.startsWith("national") ? "Nationale" : "Internationale"})`,
        price: p.prixFCFA,
        unit: "/ mois",
      },
    ])
  ),
  recouvrement: {
    succes: { label: "Commission sur créances recouvrées", price: 0, unit: "", range: "Sur devis" },
  },
};

interface EspaceClientProps {
  locale?: Locale;
}

type TabId =
  | "dashboard"
  | "abonnement"
  | "factures"
  | "contrats"
  | "documents"
  | "courriers"
  | "publications"
  | "profil"
  | "support";

// ---------- Notifications (vague E) ----------
// Marquage auto best-effort : visiter un onglet marque lues les
// notifications du type correspondant (?tab=courriers → type
// courrier, POST /notifications/read {types:[…]}).
const TAB_TO_NOTIF_TYPE: Partial<Record<TabId, string>> = {
  courriers: "courrier",
  factures: "facture",
  documents: "kyc",
  abonnement: "abonnement",
  // "ticket" est le type réel en base (PushService::TYPES) ; l'onglet s'appelle
  // "support" côté UI — envoyer "support" faisait répondre 400 à l'API.
  support: "ticket",
};

// Onglets verrouillés pour un client n'ayant JAMAIS souscrit à un service.
// Débloqués (dashboard, profil, paramètres, déconnexion) restent accessibles.
const LOCKED_TABS: readonly TabId[] = [
  "abonnement",
  "factures",
  "contrats",
  "documents",
  "courriers",
  "publications",
  "support",
];

export default function EspaceClient({ locale = "fr" }: EspaceClientProps) {
  const routes = routesFor(locale);
  const pathname = usePathname();
  const [activeTab, setActiveTab] = useState<TabId>("dashboard");

  // Recette 2026-12 — deux modes de l'espace client :
  // 1. Client n'ayant jamais souscrit → seuls Tableau de bord, Mon profil,
  //    Paramètres et Déconnexion sont opératifs ; les autres onglets ouvrent
  //    une modale d'incitation + lien vers Nos services.
  // 2. Client ayant souscrit (abonnement ACTIF ou ANTÉRIEUR — un client qui
  //    n'a plus souscrit ce mois-ci garde l'accès à tous ses onglets).
  // Le statut vient d'un seul GET /api/v1/dashboard. Échec API → tous les
  // onglets restants ouverts (pas de sur-blocage en cas d'indisponibilité).
  const gate = useDashboardData(0);
  const everSubscribed = gate.data
    ? !!gate.data.subscription || (gate.data.pastSubscriptions?.length ?? 0) > 0
    : true; // API indisponible → pas de blocage supplémentaire
  const [lockedModalOpen, setLockedModalOpen] = useState<TabId | null>(null);
  const lockedModalLabel =
    (Object.entries(TAB_LABELS) as [TabId, string][]).find(
      ([id]) => id === lockedModalOpen,
    )?.[1] ?? "Cet onglet";

  const handleSwitch = useCallback(
    (tab: TabId) => {
      if (LOCKED_TABS.includes(tab) && !everSubscribed) {
        setLockedModalOpen(tab);
        return;
      }
      setActiveTab(tab);
    },
    [everSubscribed],
  );

  void routes;

  // ?tab=… : ouvre directement l'onglet demandé (ex. ?tab=courriers
  // depuis une notification). Client-only, après montage.
  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get("tab");
    if (wanted && (["dashboard", "abonnement", "factures", "contrats", "documents", "courriers", "publications", "profil", "support"] as TabId[]).includes(wanted as TabId)) {
      setActiveTab(wanted as TabId);
    }
  }, []);

  // Onglet visité → notifications de ce type marquées lues (best-effort,
  // silencieux si l'API échoue / 401).
  useEffect(() => {
    const type = TAB_TO_NOTIF_TYPE[activeTab];
    if (!type || !getToken()) return;
    markNotificationsRead({ types: [type] }).catch(() => {
      /* best-effort */
    });
  }, [activeTab]);

  return (
    <DashboardUIProvider>
      <div className="db-layout">
        <aside className="db-sidebar">
          <nav className="db-nav">
            <TabButton tab="dashboard" label="Tableau de bord" activeTab={activeTab} onSwitch={handleSwitch}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /></svg>
            </TabButton>
            <TabButton tab="abonnement" label="Mon abonnement" activeTab={activeTab} onSwitch={handleSwitch} everSubscribed={everSubscribed}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" /></svg>
            </TabButton>
            <TabButton tab="factures" label="Mes factures" activeTab={activeTab} onSwitch={handleSwitch} everSubscribed={everSubscribed}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>
            </TabButton>
            <TabButton tab="contrats" label="Mes contrats" activeTab={activeTab} onSwitch={handleSwitch} everSubscribed={everSubscribed}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><path d="M12 18v-6" /><path d="M9 15h6" /></svg>
            </TabButton>
            {/* Signature électronique : masquée tant que l'interrupteur de mise en service
                n'est pas activé au build (les routes API n'existent pour l'instant que
                sur la pile de test). Voir lib/README-signature.md. */}
            {process.env.NEXT_PUBLIC_SIGNATURE_ENABLED === "true" && (
              <Link
                href="/espace-client/signature"
                className={`db-nav-item${pathname?.startsWith("/espace-client/signature") ? " active" : ""}`}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 20h9" /><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" /></svg>
                Signer un contrat
              </Link>
            )}
            <TabButton tab="documents" label="Mes documents (KYC)" activeTab={activeTab} onSwitch={handleSwitch} everSubscribed={everSubscribed}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" /></svg>
            </TabButton>
            <TabButton tab="courriers" label="Mes courriers" activeTab={activeTab} onSwitch={handleSwitch} everSubscribed={everSubscribed}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><polyline points="22,6 12,13 2,6" /></svg>
            </TabButton>
            {/* Publications (lane PUBLICATION) : annonces officielles FEDPAWA */}
            <TabButton tab="publications" label="Publications" activeTab={activeTab} onSwitch={handleSwitch} everSubscribed={everSubscribed}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><path d="M8 9h8" /><path d="M8 13h8" /><path d="M8 17h5" /></svg>
            </TabButton>
            <TabButton tab="profil" label="Mon profil" activeTab={activeTab} onSwitch={handleSwitch}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>
            </TabButton>
            <TabButton tab="support" label="Support" activeTab={activeTab} onSwitch={handleSwitch} everSubscribed={everSubscribed}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg>
            </TabButton>
            {/* Paramètres (vague E) : notifications push + préférences par type */}
            <Link
              href="/espace-client/parametres"
              className={`db-nav-item${pathname?.startsWith("/espace-client/parametres") ? " active" : ""}`}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" /></svg>
              Paramètres
            </Link>
            <div className="db-nav-item" role="button" tabIndex={0} onClick={() => logout(routes.auth)}>
              Déconnexion
            </div>
          </nav>
        </aside>
        {/* W-14 : barre d'onglets mobile (chips scrollables) — visible <991px */}
        <nav className="db-tabs-mobile" aria-label="Navigation de l'espace client">
          {([
            ["dashboard", "Tableau de bord"],
            ["abonnement", "Mon abonnement"],
            ["factures", "Mes factures"],
            ["contrats", "Mes contrats"],
            ["documents", "Mes documents (KYC)"],
            ["courriers", "Mes courriers"],
            ["publications", "Publications"],
            ["profil", "Mon profil"],
            ["support", "Support"],
          ] as [TabId, string][]).map(([tab, label]) => (
            <button
              key={tab}
              type="button"
              className={`db-tab-chip${activeTab === tab ? " active" : ""}${LOCKED_TABS.includes(tab) && !everSubscribed ? " locked" : ""}`}
              onClick={() => handleSwitch(tab)}
            >
              {label}
            </button>
          ))}
          {process.env.NEXT_PUBLIC_SIGNATURE_ENABLED === "true" && (
            <Link
              href="/espace-client/signature"
              className={`db-tab-chip${pathname?.startsWith("/espace-client/signature") ? " active" : ""}`}
            >
              Signer un contrat
            </Link>
          )}
          <Link
            href="/espace-client/parametres"
            className={`db-tab-chip${pathname?.startsWith("/espace-client/parametres") ? " active" : ""}`}
          >
            Paramètres
          </Link>
        </nav>

        <main className="db-main">
          {activeTab === "dashboard" && <TabDashboard />}
          {activeTab === "abonnement" && <TabAbonnement routes={routes} />}
          {activeTab === "factures" && <TabFactures />}
          {activeTab === "contrats" && <TabContrats />}
          {activeTab === "documents" && <TabDocuments />}
          {activeTab === "courriers" && <TabCourriers />}
          {activeTab === "publications" && (
            <TabPublications routes={routes} />
          )}
          {activeTab === "profil" && <TabProfil />}
          {activeTab === "support" && <TabSupport />}
        </main>
      </div>

      {/* Modale « onglet verrouillé » (client n'ayant jamais souscrit). */}
      {lockedModalOpen !== null && (
        <div
          className="ec-lock-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Onglet verrouillé"
          onClick={() => setLockedModalOpen(null)}
        >
          <div
            className="ec-lock-modal"
            onClick={(e) => e.stopPropagation()}
            role="document"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <rect x="3" y="11" width="18" height="11" rx="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
            <h3>Onglet verrouillé</h3>
            <p>
              {lockedModalLabel} sera débloqué dès que vous aurez souscrit à
              un service FEDPAWA. Découvrez nos offres et choisissez celle qui
              correspond à votre besoin.
            </p>
            <div className="ec-lock-modal-actions">
              <Link
                href={routes.nosServices}
                className="btn btn-primary"
                onClick={() => setLockedModalOpen(null)}
              >
                Voir nos services
              </Link>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setLockedModalOpen(null)}
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardUIProvider>
  );
}

const TAB_LABELS: Record<TabId, string> = {
  dashboard: "Tableau de bord",
  abonnement: "Mon abonnement",
  factures: "Mes factures",
  contrats: "Mes contrats",
  documents: "Mes documents (KYC)",
  courriers: "Mes courriers",
  publications: "Publications",
  profil: "Mon profil",
  support: "Support",
};

function TabButton({
  tab,
  label,
  activeTab,
  onSwitch,
  everSubscribed,
  children,
}: {
  tab: TabId;
  label: string;
  activeTab: TabId;
  onSwitch: (tab: TabId) => void;
  /** Non passé pour les onglets toujours accessibles (dashboard, profil). */
  everSubscribed?: boolean;
  children: React.ReactNode;
}) {
  const locked = everSubscribed === false;
  return (
    <div
      className={`db-nav-item${activeTab === tab ? " active" : ""}${locked ? " locked" : ""}`}
      role="button"
      tabIndex={0}
      aria-disabled={locked || undefined}
      onClick={() => onSwitch(tab)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") onSwitch(tab);
      }}
    >
      {children} {label}
      {locked && (
        <svg
          className="db-nav-lock"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <rect x="3" y="11" width="18" height="11" rx="2" />
          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
        </svg>
      )}
    </div>
  );
}

// ==========================================================
// Données partagées : un seul chargement, partagé via un hook
// contextuel simple (chaque onglet re-fetch au montage — parité
// loadDashboardData() appelé à chaque retour de profil).
// ==========================================================

interface LoadState {
  data: DashboardData | null;
  loading: boolean;
  error: string | null;
}

function useDashboardData(reloadKey: number): LoadState {
  const [state, setState] = useState<LoadState>({
    data: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    let cancelled = false;
    setState((s) => ({ ...s, loading: true, error: null }));
    apiAuthGet<DashboardData>("/api/v1/dashboard")
      .then((data) => {
        if (!cancelled) setState({ data, loading: false, error: null });
      })
      .catch((err: Error & { status?: number }) => {
        if (cancelled) return;
        setState({
          data: null,
          loading: false,
          error: getFriendlyErrorMessage(err as unknown as { status: number }, "espace-client") ?? "Les informations n'ont pas pu être chargées pour le moment. Réessayez dans quelques instants.",
        });
      });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  return state;
}

/** Libellé lisible d'un service (message de célébration). */
function serviceLabel(service: string): string {
  const labels: Record<string, string> = {
    "domiciliation": "domiciliation d'entreprise",
    "creation-entreprise": "création d'entreprise",
    "conseil-fiscal": "conseil juridique et fiscal",
    "oapi": "protection OAPI (propriété intellectuelle)",
    "contrats": "rédaction de contrats",
  };
  return labels[service] ?? service;
}

function LoadingLine() {
  return (
    <div className="db-section" style={{ color: "var(--color-text-muted)", padding: "28px 12px", textAlign: "center" }}>
      Chargement…
    </div>
  );
}

function ErrorLine({ message }: { message: string }) {
  return (
    <div className="db-section" style={{ color: "var(--color-danger)", padding: "28px 12px", textAlign: "center" }}>
      {message}
    </div>
  );
}

// ==========================================================
// Onglet Dashboard
// ==========================================================

function TabDashboard() {
  // Mandat phase 2 : félicitations à l'arrivée juste après une
  // souscription finalisée (drapeau posé par le tunnel ou la page de
  // paiement 2.B), avec l'animation de célébration type Lottie —
  // affichée une seule fois, en GRAND FORMAT (mandat 2026-12-21 :
  // 3 fois plus grande).
  const [celebration, setCelebration] = useState(false);
  const [celebrationService, setCelebrationService] = useState<string>("");
  useEffect(() => {
    try {
      if (localStorage.getItem("fedpawa_celebration") === "1") {
        localStorage.removeItem("fedpawa_celebration");
        setCelebrationService(localStorage.getItem("fedpawa_celebration_service") || "");
        localStorage.removeItem("fedpawa_celebration_service");
        setCelebration(true);
      }
    } catch {
      /* localStorage indisponible */
    }
  }, []);

  // Les nouveaux blocs (abonnement, facture, contrat) doivent apparaître
  // SANS recharger la page : la célébration force un rechargement des
  // données du dashboard (clé de rechargement 0 -> 1).
  const { data, loading, error } = useDashboardData(celebration ? 1 : 0);

  if (error) return <ErrorLine message={error} />;
  if (!data) return null;

  const sub = data.subscription;
  const kyc = data.kyc;
  const courriers = data.courriers ?? [];

  return (
    <div className="db-tab-content active" id="tab-dashboard">
      {celebration && (
        <div className="congrats-card congrats-card--grand" data-testid="espace-celebration">
          {/* Animation de félicitations type Lottie (SVG + CSS, sans
              dépendance) — GRAND FORMAT (mandat : 3 fois plus grande). */}
          <div className="congrats-check congrats-check--grand" aria-hidden="true">
            <svg viewBox="0 0 100 100">
              <circle className="cc-circle" cx="50" cy="50" r="40" />
              <polyline className="cc-tick" points="32,52 45,64 70,38" />
            </svg>
            {Array.from({ length: 18 }).map((_, i) => (
              <span
                key={i}
                className="congrats-particle congrats-particle--grand"
                style={{
                  left: `${4 + i * 5.4}%`,
                  background: i % 2 === 0 ? "var(--color-primary)" : "var(--color-success)",
                  animationDelay: `${0.55 + (i % 6) * 0.12}s`,
                }}
              />
            ))}
          </div>
          <h3 className="congrats-title congrats-title--grand">
            Félicitations{data.client?.nom ? `, ${data.client.nom}` : ""} !
          </h3>
          <p className="congrats-text congrats-text--grand">
            {celebrationService === "domiciliation" || celebrationService === ""
              ? "Votre souscription à la domiciliation d'entreprise"
              : `Votre souscription au service ${serviceLabel(celebrationService)}`}{" "}
            est finalisée. Vous pouvez désormais consulter les blocs
            supplémentaires de cet espace : votre contrat signé, vos factures,
            vos documents et votre abonnement actif.
          </p>
          <div className="congrats-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setCelebration(false)}
            >
              Découvrir mon espace
            </button>
          </div>
        </div>
      )}
      <div className="db-welcome">
        <div>
          <h1>{data.client?.nom ? `Bonjour, ${data.client.nom}` : "Bonjour"}</h1>
          <p>Bienvenue dans votre espace client. Voici un résumé de votre compte.</p>
        </div>
      </div>
      <div className="overview-grid">
        <div className="overview-card">
          <h3>Abonnement Actif</h3>
          {sub ? (
            <>
              <div className="value">{sub.pack ?? "Aucun pack"}</div>
              <div className="sub-value">
                {sub.date_fin ? `Prochaine échéance : ${sub.date_fin}` : "Sans engagement"}
              </div>
              <span className={`badge badge-${sub.statut === "actif" ? "success" : "warning"}`}>
                {sub.statut === "actif" ? "Actif" : "En attente"}
              </span>
            </>
          ) : (
            <>
              <div className="value">Aucun abonnement</div>
              <div className="sub-value">Souscrivez à une offre pour activer vos services</div>
              <span className="badge badge-muted">Inactif</span>
            </>
          )}
        </div>
        <div className="overview-card">
          <h3>Conformité (KYC)</h3>
          {kyc ? (
            <>
              <div className="value">{kyc.statuts === "approuvé" ? "Dossier validé" : "Dossier en attente"}</div>
              <div className="sub-value">—</div>
              <span className={`badge badge-${kyc.statuts === "approuvé" ? "success" : "warning"}`}>
                {kyc.statuts === "approuvé" ? "Conforme" : "Action requise"}
              </span>
            </>
          ) : (
            <>
              <div className="value">Aucun dossier</div>
              <div className="sub-value">—</div>
              <span className="badge badge-muted">À soumettre</span>
            </>
          )}
        </div>
      <div className="overview-card">
          <h3>Dernier Courrier Reçu</h3>
          {courriers.length > 0 ? (
            <>
              <div className="value">
                {new Date(String(courriers[0].date_reception).replace(" ", "T")).toLocaleDateString("fr-FR")}
              </div>
              <div className="sub-value">
                {courriers[0].statut === "scanné" ? "Courrier numérisé" : "Réception enregistrée"}
              </div>
              <span className="badge badge-success">Scanné & Archivé</span>
              <Link href="/espace-client?tab=courriers" className="btn btn-outline btn-sm" style={{ marginTop: 8, display: "block", fontSize: "0.75rem" }}>
                Voir tous les courriers
              </Link>
            </>
          ) : (
            <>
              <div className="value">Aucun courrier</div>
              <div className="sub-value">—</div>
              <span className="badge badge-muted">—</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ==========================================================
// Onglet Abonnement (+ composant « Changer de pack » F6)
// ==========================================================

function TabAbonnement({ routes }: { routes: ReturnType<typeof routesFor> }) {
  const { data, loading, error } = useDashboardData(0);
  const [showPacks, setShowPacks] = useState(false);
  const [resiliating, setResiliating] = useState(false);
  const { toast } = useToast();
  const sub = data?.subscription;
  const pastSubs = data?.pastSubscriptions ?? [];

  const packHref = (packId: string) => {
    const svc =
      packId.startsWith("national-") || packId.startsWith("international-")
        ? "domiciliation"
        : PACK2SERVICE[packId] ?? "creation";
    if (svc === "domiciliation") {
      // Audit 2026-12-24 : l'ancien lien /souscription-domiciliation pointait
      // vers le flux signature/paiement SANS formulaire (le ?pack= y était
      // ignoré) — le formulaire générique consomme bien ?pack=.
      return `/souscription/domiciliation?pack=${encodeURIComponent(packId)}`;
    }
    const serviceRoute: Record<string, string> = {
      creation: "/souscription/creation-entreprise",
      oapi: "/souscription/oapi",
      contrats: "/souscription/contrats",
      fiscalite: "/souscription/conseil-fiscal",
    };
    const targetRoute = serviceRoute[svc];
    if (!targetRoute) {
      toast("Aucune route de souscription configurée pour ce pack.", "warning");
      return "#";
    }
    return `${targetRoute}?service=${encodeURIComponent(svc)}&pack=${encodeURIComponent(packId)}`;
  };

  const resilierAbonnement = async () => {
    // KEEN-0063 : confirmation accessible (texte FR — page sans dictionnaire).
    if (!(await confirmDialog({ message: "Êtes-vous sûr de vouloir résilier votre abonnement ? Cette action est irréversible.", danger: true }))) return;
    setResiliating(true);
    try {
      // M11 (audit 2026-12-27) : l'ancien appel visait la route admin
      // inexistante DELETE /api/v1/admin/clients/{id}/abonnement => 404
      // systématique. La résiliation passe désormais par la route CLIENT
      // authentifiée (garde de propriété côté serveur).
      await apiAuthDelete(`/api/v1/souscription/abonnements/${sub?.id}`);
      toast("Abonnement résilié avec succès.", "success");
      setShowPacks(false);
      // Recharger les données via le reloadKey
      window.location.reload();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Échec de la résiliation.", "error");
    } finally {
      setResiliating(false);
    }
  };

  return (
    <div className="db-tab-content active" id="tab-abonnement">
      <div className="db-welcome"><div><h1>Mon Abonnement</h1><p>Gérez votre offre et vos options supplémentaires.</p></div></div>
      <div className="db-section">
        {loading ? <p style={{ color: "var(--color-text-muted)" }}>Chargement…</p> : null}
        {error ? <p style={{ color: "var(--color-danger)" }}>{error}</p> : null}
        {!loading && !error && (
          <div className="db-section-header">
            <div>
              <h2>Détails de l'offre</h2>
              <p id="offerLabel">
                {sub ? sub.pack ?? "Aucun pack" : "Aucun abonnement actif pour le moment."}
              </p>
            </div>
            <span className={`badge badge-${sub && sub.statut === "actif" ? "success" : "muted"}`}>
              {sub ? (sub.statut === "actif" ? "Actif" : "En attente") : "Inactif"}
            </span>
          </div>
        )}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 20 }}>
          <div id="offerPrice">
            {sub ? (
              <>
                <strong>Tarif :</strong> {Number(sub.prix ?? 0).toLocaleString("fr-FR")} FCFA
                <br />
                <small className="text-muted">Renouvellement automatique : Oui (mensuel)</small>
              </>
            ) : (
              <>
                <strong>Tarif :</strong> —
              </>
            )}
          </div>
          <div id="offerStart">
            {sub ? (
              <>
                <strong>Date de début :</strong>{" "}
                {sub.date_debut
                  ? new Date(String(sub.date_debut).replace(" ", "T")).toLocaleDateString("fr-FR")
                  : "—"}
              </>
            ) : null}
          </div>
          <div id="offerEnd">
            {sub ? (
              <>
                <strong>Date de fin :</strong>{" "}
                {sub.date_fin
                  ? new Date(String(sub.date_fin).replace(" ", "T")).toLocaleDateString("fr-FR")
                  : "Sans engagement"}
              </>
            ) : null}
          </div>
          <div id="offerHours">
            <small className="text-muted">Délai de traitement : 24-48h ouvrées</small>
          </div>
        </div>
        {sub && sub.statut === "actif" && (
          <button
            type="button"
            className="btn btn-outline"
            style={{ marginRight: 8 }}
            onClick={resilierAbonnement}
            disabled={resiliating}
          >
            {resiliating ? "Résiliation…" : "Résilier mon abonnement"}
          </button>
        )}
        <button className="btn btn-outline" type="button" onClick={() => {
          setShowPacks(true);
          toast("La modification de pack nécessite le backend. Contactez l'administration.", "info");
        }}>
          Changer de pack / Ajouter des options
        </button>

        {/* F6b : pas de pack actif + abonnements passés → texte + 2 boutons */}
        {!loading && !error && !sub && pastSubs.length > 0 && (
          <div className="fp-resubscribe-block" style={{ marginTop: 22 }}>
            <p>Vous n'avez pas de pack actif actuellement.</p>
            <div className="fp-resubscribe-actions">
              <button type="button" className="btn btn-primary" onClick={() => setShowPacks(true)}>
                Souscrire à nouveau
              </button>
              <button type="button" className="btn btn-outline" onClick={() => setShowPacks(true)}>
                Changer de pack
              </button>
            </div>
          </div>
        )}

        {showPacks && (
          <div className="fp-pack-component" style={{ marginTop: 22 }}>
            <div className="fp-pack-head">
              <h3>Choisissez votre offre</h3>
              <button
                type="button"
                className="fp-pack-close"
                aria-label="Fermer"
                onClick={() => setShowPacks(false)}
              >
                &times;
              </button>
            </div>
            {sub && sub.statut === "actif" && (
              <div className="fp-pack-warning">
                <p>⚠️ Vous avez un pack en cours. Vous devez d'abord épuiser votre pack actuel avant de souscrire à un autre. Les packs ci-dessous restent consultables à titre informatif.</p>
              </div>
            )}
            {!sub && pastSubs.length > 0 && (
              <p className="fp-pack-note">Vous n'avez pas de pack actif actuellement.</p>
            )}
            {Object.entries(PLANS).map(([serviceId, servicePlans]) => (
              <div key={serviceId} className="fp-pack-service">
                <strong>{SERVICE_NAMES[serviceId] ?? serviceId}</strong>
                <div className="fp-pack-grid">
                  {Object.entries(servicePlans).map(([packId, plan]) => {
                    const price =
                      plan.price > 0
                        ? `${plan.price.toLocaleString("fr-FR")} FCFA${plan.unit}`
                        : plan.range ?? "Sur devis";
                    return (
                      <Link key={packId} className="fp-pack-card" href={packHref(packId)}>
                        <span className="fp-pack-label">{plan.label}</span>
                        <span className="fp-pack-price">{price}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ==========================================================
// Onglet Factures
// ==========================================================

// ==========================================================
// Bouton de téléchargement sécurisé (audit #2 : liens documents)
// Pattern admin-document : JAMAIS de <a href> relatif vers
// /api/v1/document (401 sans Bearer, et le JSON d'erreur serait
// « téléchargé » comme fichier). On passe par apiAuthGetBlob
// (Bearer automatique) puis download via object URL.
// ==========================================================
function DownloadDocButton({
  path,
  label,
}: {
  path: string;
  label: string;
}) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const handleDownload = async () => {
    if (busy) return;
    setBusy(true);
    setFailed(false);
    try {
      const blob = await apiAuthGetBlob(path);
      const a = document.createElement("a");
      const objectUrl = URL.createObjectURL(blob);
      a.href = objectUrl;
      a.download = "";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(objectUrl);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <span>
      <button
        type="button"
        className="action-link"
        style={{ background: "none", border: "none", padding: 0, cursor: "pointer", font: "inherit" }}
        onClick={handleDownload}
        disabled={busy}
      >
        {busy ? "Téléchargement…" : label}
      </button>
      {failed && (
        <>
          {" "}
          <span className="action-link" style={{ opacity: 0.6, fontSize: "0.8rem" }}>
            (indisponible — session expirée ?)
          </span>
        </>
      )}
    </span>
  );
}

function TabFactures() {
  const { data, loading, error } = useDashboardData(0);
  const factures: ApiFacture[] = data?.factures ?? [];

  return (
    <div className="db-tab-content active" id="tab-factures">
      <div className="db-welcome"><div><h1>Mes Factures</h1><p>Historique de vos paiements et téléchargement de documents comptables.</p></div></div>
      <div className="db-section">
        {loading ? <LoadingLine /> : null}
        {error ? <ErrorLine message={error} /> : null}
        {!loading && !error && (
          <div className="db-table-wrap">
            <table className="db-table">
              <thead><tr><th>Numéro</th><th>Date</th><th>Montant</th><th>Statut</th><th>Action</th></tr></thead>
              <tbody>
                {factures.length === 0 ? (
                  <tr><td colSpan={5} style={{ textAlign: "center", padding: "28px 12px", color: "var(--color-text-muted)", fontSize: "0.92rem" }}>Aucune facture pour le moment. Elles apparaîtront ici après votre première souscription payée.</td></tr>
                ) : (
                  factures.map((f) => (
                    <tr key={f.id}>
                      <td>{f.numero ?? "—"}</td>
                      <td>{fmtDate(f.date)}</td>
                      <td>{Number(f.montant ?? 0).toLocaleString("fr-FR")} FCFA</td>
                      <td><StatutFactureBadge statut={f.statut} /></td>
                      <td>
                        <DownloadDocButton
                          path={`/api/v1/document?type=facture&id=${f.id}`}
                          label="Télécharger (PDF)"
                        />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

// ==========================================================
// Onglet Contrats
// ==========================================================

function TabContrats() {
  return (
    <div className="db-tab-content active" id="tab-contrats">
      <div className="db-welcome">
        <div>
          <h1>Mes Contrats</h1>
          <p>Téléchargez vos actes juridiques signés électroniquement.</p>
        </div>
      </div>
      <ContractSigningList adminView={false} />
    </div>
  );
}

// ==========================================================
// Onglet Documents (KYC) — upload réel POST /api/v1/kyc/submit
// ==========================================================

function TabDocuments() {
  const { data, loading, error, } = useDashboardData(0) as LoadState & { reload: undefined };
  const { toast } = useToast();
  const [reloadKey, setReloadKey] = useState(0);
  const { data: liveData } = useDashboardData(reloadKey);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [downloadingZip, setDownloadingZip] = useState(false);
  const [uploadingKyc, setUploadingKyc] = useState(false);

  const kyc: ApiKyc | null = liveData?.kyc ?? data?.kyc ?? null;
  const approuve = kyc?.statuts === "approuvé";

  const submitKyc = useCallback(
    async () => {
      const list = selectedFiles;
      if (!list.length) return;
      // Parité back (KycSubmitRequest/FileUploader) : max 10 Mo par fichier.
      const MAX_BYTES = 10 * 1024 * 1024;
      const tooBig = list.find((f) => f.size > MAX_BYTES);
      if (tooBig) {
        toast(`« ${tooBig.name} » dépasse 10 Mo (maximum autorisé).`, "error");
        return;
      }
      if (list.length > 2) {
        toast(`Seuls les 2 premiers fichiers seront transmis. ${list.length - 2} fichier(s) supplémentaire(s) ignoré(s).`, "warning");
      }
      const fd = new FormData();
      // le backend attend exactement ces deux champs (KycService)
      if (list[0]) fd.append("piece_identite", list[0], list[0].name || "identite.pdf");
      if (list[1]) fd.append("justificatif_domicile", list[1], list[1].name || "justificatif.pdf");
      setUploadingKyc(true);
      try {
        await apiAuthPostForm("/api/v1/kyc/submit", fd);
        toast("Documents transmis. Validation en cours.", "success");
        setSelectedFiles([]);
        setReloadKey((k) => k + 1);
      } catch (err) {
        toast(err instanceof Error ? err.message : "Erreur de téléversement.", "error");
      } finally {
        setUploadingKyc(false);
      }
    },
    [toast, selectedFiles],
  );

  const downloadKycZip = async () => {
    setDownloadingZip(true);
    try {
      const blob = await apiAuthGetBlob("/api/v1/kyc/download-zip");
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "kyc_documents.zip";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      toast("Archive ZIP de vos documents KYC téléchargée.", "success");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Erreur lors du téléchargement de l'archive.", "error");
    } finally {
      setDownloadingZip(false);
    }
  };

  const docItem = (
    ok: boolean | undefined,
    title: string,
    label: string,
    key: string,
  ) => {
    const icon = approuve
      ? (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="20 6 9 17 4 12" /></svg>
      )
      : ok
      ? (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
      )
      : (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /></svg>
      );
    return (
      <div className="doc-item" key={key}>
        <div className={`doc-status ${ok ? "valid" : "pending"}`}>{icon}</div>
        <div className="doc-info">
          <h5>{title}</h5>
          <p>{label}</p>
        </div>
      </div>
    );
  };

  return (
    <div className="db-tab-content active" id="tab-documents">
      <div className="db-welcome"><div><h1>Mes Documents (Conformité KYC)</h1><p>Soumettez vos pièces pour valider votre compte.</p></div></div>
      <div className="kyc-alert"><p>Merci de compléter votre dossier en téléchargeant les documents ci-dessous afin d'assurer la conformité légale de votre compte.</p></div>
      {kyc && (kyc.piece_identite || kyc.justificatif_domicile) && (
        <div style={{ marginBottom: 12, display: "flex", gap: 8, alignItems: "center" }}>
          <button
            type="button"
            className="btn btn-primary"
            disabled={downloadingZip}
            onClick={downloadKycZip}
          >
            {downloadingZip ? "Préparation de l'archive…" : "Télécharger tous mes documents (ZIP)"}
          </button>
          <span style={{ fontSize: "0.8rem", color: "var(--color-text-muted)" }}>
            Récupérez vos pièces d'identité et justificatif de domicile en une seule archive.
          </span>
        </div>
      )}
      <div className="db-section">
        <div
          className={`upload-area${dragOver ? " dragover" : ""}`}
          id="uploadArea"
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            const newFiles = Array.from(e.dataTransfer.files);
            setSelectedFiles((prev) => [...prev, ...newFiles]);
          }}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" /></svg>
          <h4>Glissez-déposez vos fichiers ici</h4>
          <p>ou cliquez pour parcourir. Formats acceptés : PDF, PNG, JPG (Max 10Mo)</p>
          <input
            ref={fileInputRef}
            type="file"
            id="fileInput"
            multiple
            hidden
            accept=".pdf,.png,.jpg,.jpeg"
            onChange={(e) => {
              if (e.target.files) {
                const newFiles = Array.from(e.target.files).slice(0, 2);
                if (e.target.files.length > 2) {
                  toast("Seuls les 2 premiers fichiers seront pris en compte.", "warning");
                }
                setSelectedFiles((prev) => [...prev, ...newFiles]);
              }
            }}
          />
        </div>
        {selectedFiles.length > 0 && (
          <div style={{ marginTop: 12, padding: 12, background: "var(--color-bg-alt)", borderRadius: 8, border: "1px solid var(--color-border)" }}>
            <h5 style={{ margin: "0 0 8px 0", fontSize: "0.9rem" }}>Fichiers sélectionnés ({selectedFiles.length})</h5>
            <ul style={{ margin: 0, paddingLeft: 18, listStyleType: "none" }}>
              {selectedFiles.map((f, i) => (
                <li key={`${f.name}-${i}`} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4, fontSize: "0.85rem" }}>
                  <span>{f.name}</span>
                  <span style={{ fontSize: "0.75rem", color: "var(--color-text-muted)" }}>({(f.size / 1024).toFixed(1)} Ko)</span>
                  <button
                    type="button"
                    onClick={() => setSelectedFiles((prev) => prev.filter((_, idx) => idx !== i))}
                    style={{ background: "none", border: "none", color: "var(--color-danger)", cursor: "pointer", padding: 0, fontSize: "0.8rem" }}
                  >
                    Supprimer
                  </button>
                </li>
              ))}
            </ul>
            <div style={{ marginTop: 8, display: "flex", gap: 8 }}>
              <button
                type="button"
                className="btn btn-primary"
                disabled={uploadingKyc}
                onClick={() => submitKyc()}
              >
                {uploadingKyc && <span className="btn-spinner" />}
                {uploadingKyc ? "Téléversement…" : "Soumettre ces fichiers"}
              </button>
              <button
                type="button"
                className="btn btn-outline"
                disabled={uploadingKyc}
                onClick={() => setSelectedFiles([])}
              >
                Tout supprimer
              </button>
            </div>
          </div>
        )}
        {loading ? <LoadingLine /> : null}
        {error ? <ErrorLine message={error} /> : null}
        <div className="required-docs">
          {docItem(
            !!kyc?.piece_identite,
            "CNI / Passeport",
            kyc?.piece_identite ? (approuve ? "Validé" : "Téléversé, en validation") : "En attente de téléversement",
            "piece_identite",
          )}
          {docItem(
            !!kyc?.statuts_entreprise,
            "Statuts de l'entreprise",
            kyc?.statuts_entreprise ? (approuve ? "Validé" : "Téléversé, en validation") : "En attente de téléversement",
            "statuts_entreprise",
          )}
          {docItem(
            !!kyc?.justificatif_domicile,
            "Justificatif de domicile",
            kyc?.justificatif_domicile ? (approuve ? "Validé" : "Téléversé, en validation") : "En attente de téléversement",
            "justificatif_domicile",
          )}
          {docItem(
            !!approuve,
            "Description d'activité",
            approuve ? "Validé par l'administration" : "En attente de validation",
            "activite",
          )}
        </div>
        <div style={{ marginTop: 24 }}>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              const files = fileInputRef.current?.files;
              if (files && files.length) {
                void submitKyc();
              }
              else fileInputRef.current?.click();
            }}
          >
            Soumettre mon dossier
          </button>
        </div>
      </div>
    </div>
  );
}

// ==========================================================
// Onglet Courriers
// ==========================================================

function TabCourriers() {
  const { data, loading, error } = useDashboardData(0);
  const courriers: ApiCourrier[] = data?.courriers ?? [];
  const [courrierSearch, setCourrierSearch] = useState("");
  const [courrierFilter, setCourrierFilter] = useState("");

  const filteredCourriers = courriers.filter((co) => {
    const matchesSearch = co.statut?.toLowerCase().includes(courrierSearch.toLowerCase()) || (co.date_reception ?? "").toLowerCase().includes(courrierSearch.toLowerCase());
    const matchesFilter = !courrierFilter || co.statut === courrierFilter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="db-tab-content active" id="tab-courriers">
      <div className="db-welcome"><div><h1>Mes Courriers</h1><p>Suivi et archivage numérique du courrier reçu à votre adresse de domiciliation.</p></div></div>
      <div className="db-section">
        {loading ? <LoadingLine /> : null}
        {error ? <ErrorLine message={error} /> : null}
        {!loading && !error && (
          <div className="db-section">
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 12 }}>
              <label>
                <input
                  type="search"
                  placeholder="Rechercher un courrier..."
                  value={courrierSearch}
                  onChange={(e) => setCourrierSearch(e.target.value)}
                  className="form-control"
                  style={{ padding: "6px 10px", fontSize: "0.85rem" }}
                />
              </label>
              <label>
                <select
                  value={courrierFilter}
                  onChange={(e) => setCourrierFilter(e.target.value as any)}
                  className="form-control"
                  style={{ padding: "6px 10px", fontSize: "0.85rem" }}
                >
                  <option value="">Tous les statuts</option>
                  <option value="scanné">Numérisé</option>
                  <option value="en_attente">En attente</option>
                  <option value="archivé">Archivé</option>
                </select>
              </label>
              <p className="db-hint" style={{ margin: 0, fontSize: "0.85rem" }}>{filteredCourriers.length} courrier(s)</p>
            </div>
            <div className="db-table-wrap">
              <table className="db-table">
                <thead><tr><th>Date de Réception</th><th>Expéditeur / Type</th><th>Statut</th><th>Action</th></tr></thead>
                <tbody>
                  {filteredCourriers.length === 0 ? (
                    <tr><td colSpan={4} style={{ textAlign: "center", padding: "28px 12px", color: "var(--color-text-muted)", fontSize: "0.92rem" }}>Aucun courrier reçu pour le moment. Chaque courrier adressé à votre adresse de domiciliation sera numérisé ici.</td></tr>
                  ) : (
                    filteredCourriers.map((co) => (
                      <tr key={co.id}>
                        <td>{fmtDate(co.date_reception)}</td>
                        <td>Courrier postal / Administratif</td>
                        <td>
                          <span className={`badge badge-${statutBadgeVariant(co.statut)}`}>
                            {traduireStatutCourrier(co.statut)}
                          </span>
                        </td>
                        <td>
                          {co.scan ? (
                            <DownloadDocButton
                              path={`/api/v1/document?type=courrier&id=${co.id}`}
                              label="Consulter le scan"
                            />
                          ) : (
                            <span className="action-link" style={{ opacity: 0.5 }}>Aucun scan</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ==========================================================
// Onglet Profil — POST /api/v1/profil/update
// ==========================================================

interface ProfileForm {
  nom: string;
  entreprise: string;
  email: string;
  telephone: string;
  adresse: string;
}

function TabProfil() {
  const { data, loading, error } = useDashboardData(0);
  const { toast } = useToast();
  const [reloadKey, setReloadKey] = useState(0);
  const [pwdLoading, setPwdLoading] = useState(false);
  const [form, setForm] = useState<ProfileForm>({
    nom: "",
    entreprise: "",
    email: "",
    telephone: "",
    adresse: "",
  });
  const [saving, setSaving] = useState(false);
  const [profileHistory, setProfileHistory] = useState<{ field: string; ancien: string; nouveau: string; date: string }[]>([]);

  useEffect(() => {
    const c = data?.client;
    if (c) {
      setForm({
        nom: c.nom ?? "",
        entreprise: c.entreprise ?? "",
        email: c.email ?? "",
        telephone: c.telephone ?? "",
        adresse: c.adresse ?? "",
      });
    }
  }, [data?.client]);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!window.confirm("Confirmer la modification du profil ?")) return;
    setSaving(true);
    try {
      const c = data?.client;
      const changes: { field: string; ancien: string; nouveau: string; date: string }[] = [];
      if (c) {
        if (form.nom !== (c.nom ?? "")) changes.push({ field: "Nom", ancien: c.nom ?? "", nouveau: form.nom, date: new Date().toLocaleDateString("fr-FR") });
        if (form.entreprise !== (c.entreprise ?? "")) changes.push({ field: "Entreprise", ancien: c.entreprise ?? "", nouveau: form.entreprise, date: new Date().toLocaleDateString("fr-FR") });
        if (form.email !== (c.email ?? "")) changes.push({ field: "E-mail", ancien: c.email ?? "", nouveau: form.email, date: new Date().toLocaleDateString("fr-FR") });
        if (form.telephone !== (c.telephone ?? "")) changes.push({ field: "Téléphone", ancien: c.telephone ?? "", nouveau: form.telephone, date: new Date().toLocaleDateString("fr-FR") });
        if (form.adresse !== (c.adresse ?? "")) changes.push({ field: "Adresse", ancien: c.adresse ?? "", nouveau: form.adresse, date: new Date().toLocaleDateString("fr-FR") });
      }
      await apiAuthPost("/api/v1/profil/update", form);
      toast("Profil mis à jour.", "success");
      if (changes.length > 0) {
        setProfileHistory((prev) => [...changes, ...prev]);
      }
      setReloadKey((k) => k + 1);
    } catch (err) {
      toast(err instanceof Error ? err.message : "Erreur de mise à jour.", "error");
    } finally {
      setSaving(false);
    }
  };
  void reloadKey;

  return (
    <div className="db-tab-content active" id="tab-profil">
      <div className="db-welcome"><div><h1>Mon Profil</h1><p>Mettez à jour vos informations personnelles et d'entreprise.</p></div></div>
      <div className="db-section">
        {loading ? <LoadingLine /> : null}
        {error ? <ErrorLine message={error} /> : null}
        {!loading && !error && (
          <form id="profilForm" onSubmit={onSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="profil-nom">Nom complet du dirigeant</label>
                <input
                  type="text"
                  id="profil-nom"
                  name="nom"
                  className="form-control"
                  required
                  value={form.nom}
                  onChange={(e) => setForm({ ...form, nom: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label htmlFor="profil-entreprise">Raison sociale</label>
                <input
                  type="text"
                  id="profil-entreprise"
                  name="entreprise"
                  className="form-control"
                  required
                  value={form.entreprise}
                  onChange={(e) => setForm({ ...form, entreprise: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label htmlFor="profil-email">Adresse e-mail</label>
                <input
                  type="email"
                  id="profil-email"
                  name="email"
                  className="form-control"
                  autoComplete="email"
                  required
                  pattern="[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}"
                  title="Adresse e-mail invalide (ex: prenom.nom@domaine.com)"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label htmlFor="profil-telephone">Numéro de téléphone</label>
                <input
                  type="tel"
                  id="profil-telephone"
                  name="telephone"
                  className="form-control"
                  autoComplete="tel"
                  required
                  pattern="^(\+237|0)[2-6][0-9]{7,8}$"
                  title="Numéro de téléphone invalide (ex: +2376XXXXXXXX ou 06XXXXXXXX)"
                  value={form.telephone}
                  onChange={(e) => setForm({ ...form, telephone: e.target.value })}
                />
              </div>
              <div className="form-group full">
                <label htmlFor="profil-adresse">Adresse physique</label>
                <input
                  type="text"
                  id="profil-adresse"
                  name="adresse"
                  className="form-control"
                  autoComplete="street-address"
                  value={form.adresse}
                  onChange={(e) => setForm({ ...form, adresse: e.target.value })}
                />
              </div>
            </div>
            <button type="submit" className={"btn btn-primary" + (saving ? " is-loading" : "")} style={{ marginTop: 10 }} disabled={saving}>
              {saving && <span className="btn-spinner" />}
              {saving ? "Enregistrement…" : "Enregistrer les modifications"}
            </button>
          </form>
        )}
      </div>
      {profileHistory.length > 0 && (
        <div className="db-section" style={{ marginTop: 20 }}>
          <h2 style={{ fontSize: "1rem", marginBottom: 10 }}>Historique des modifications</h2>
          <table className="db-table">
            <thead>
              <tr>
                <th>Champ</th>
                <th>Ancienne valeur</th>
                <th>Nouvelle valeur</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {profileHistory.map((h, i) => (
                <tr key={i}>
                  <td>{h.field}</td>
                  <td>{h.ancien}</td>
                  <td>{h.nouveau}</td>
                  <td>{h.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {/* Sécurité : changement de mot de passe */}
      <div className="db-section" style={{ marginTop: 20 }}>
        <h2 style={{ fontSize: "1rem", marginBottom: 10 }}>Sécurité — Changement de mot de passe</h2>
        <p className="db-hint" style={{ marginBottom: 12 }}>
          Saisissez votre mot de passe actuel puis le nouveau (min. 8 caractères, 1 majuscule, 1 chiffre).
        </p>
        {/* M12 (audit 2026-12-27) : le formulaire appelle désormais le
            backend (POST /api/v1/auth/password/change) — avant, un toast
            mensonger confirmait une demande jamais envoyée. */}
        <form
          id="passwordForm"
          onSubmit={async (e) => {
            e.preventDefault();
            const form = e.currentTarget;
            const oldPwd = (form.elements.namedItem("oldPassword") as HTMLInputElement)?.value ?? "";
            const newPwd = (form.elements.namedItem("newPassword") as HTMLInputElement)?.value ?? "";
            const confirmPwd = (form.elements.namedItem("confirmPassword") as HTMLInputElement)?.value ?? "";
            if (newPwd !== confirmPwd) {
              toast("Le nouveau mot de passe et sa confirmation ne correspondent pas.", "error");
              return;
            }
            setPwdLoading(true);
            try {
              await apiAuthPost("/api/v1/auth/password/change", {
                mot_de_passe_actuel: oldPwd,
                mot_de_passe: newPwd,
              });
              toast("Mot de passe mis à jour avec succès.", "success");
              form.reset();
            } catch (err) {
              toast(err instanceof Error ? err.message : "Échec du changement de mot de passe.", "error");
            } finally {
              setPwdLoading(false);
            }
          }}
        >
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="profil-old-password">Ancien mot de passe</label>
              <input type="password" id="profil-old-password" name="oldPassword" className="form-control" required autoComplete="current-password" />
            </div>
            <div className="form-group">
              <label htmlFor="profil-new-password">Nouveau mot de passe</label>
              <input type="password" id="profil-new-password" name="newPassword" className="form-control" required minLength={8} autoComplete="new-password" />
            </div>
            <div className="form-group">
              <label htmlFor="profil-confirm-password">Confirmer le nouveau mot de passe</label>
              <input type="password" id="profil-confirm-password" name="confirmPassword" className="form-control" required minLength={8} autoComplete="new-password" />
            </div>
          </div>
          <button type="submit" className="btn btn-primary" style={{ marginTop: 10 }} disabled={pwdLoading}>
            {pwdLoading ? "Modification en cours…" : "Changer le mot de passe"}
          </button>
        </form>
      </div>
    </div>
  );
}

// ==========================================================
// Onglet Support — POST /api/v1/support + historique tickets
// + L020 messages de l'administration (GET /api/v1/mail/thread)
// Mandat GRILLE FEDPAWA.pdf : l'onglet propose deux modes —
//   • « message » : question au support (historique) ;
//   • « devis » : sollicitation d'un devis personnalisé, avec message
//     professionnel prérempli (service + critères relevés en phase 1).
// ==========================================================

const SERVICES_DEVIS: { id: string; label: string }[] = [
  { id: "creation-entreprise", label: "Création / Transformation d'Entreprise" },
  { id: "conseil-fiscal", label: "Conseil Juridique & Suivi Fiscal" },
  { id: "oapi", label: "Protection de la Propriété Intellectuelle (OAPI)" },
  { id: "contrats", label: "Rédaction de Contrats & Audit Juridique" },
  { id: "domiciliation", label: "Domiciliation d'Entreprise" },
];

/** Types de demande support — catégorisent les tickets pour le suivi admin.
 *  Mandat 2027-01 : « type-de-contrat » = 3e mode dédié aux clients qui ne
 *  trouvent pas leur type de contrat dans le catalogue (modale « Autre » du
 *  formulaire de souscription) — le support sait d'emblée qu'il s'agit d'un
 *  problème de type de contrat. */
const SUPPORT_TICKET_TYPES = [
  { id: "renseignement", label: "Renseignement" },
  { id: "assistance", label: "Assistance technique" },
  { id: "facturation", label: "Facturation & paiement" },
  { id: "devis", label: "Demande de devis personnalisé" },
  { id: "reclamation", label: "Réclamation" },
  { id: "type-de-contrat", label: "Type de contrat" },
  { id: "autre", label: "Autre" },
] as const;

function supportTypeLabel(id: string): string {
  return SUPPORT_TICKET_TYPES.find((t) => t.id === id)?.label ?? id;
}

// ==========================================================
// Fil de discussion d'un ticket support (mandat 2026-12-31) :
// chaque réponse est précédée d'une citation du message auquel
// elle répond — le client voit toujours à quel message le
// support répond (et le support voit de même côté dashboard).
// ==========================================================

function ticketCitePreview(texte: string, max = 110): string {
  const t = texte.replace(/\s+/g, " ").trim();
  return t.length > max ? t.slice(0, max) + "…" : t;
}

function TicketThread({
  ticket,
  onReplied,
}: {
  ticket: ApiTicket;
  onReplied: () => void;
}) {
  const { toast } = useToast();
  const [texte, setTexte] = useState("");
  const [sending, setSending] = useState(false);
  const fil = ticket.messages ?? [];

  // Le client répond au dernier message du support dans le fil ;
  // sans message du support, sa relance s'adresse au message initial.
  const dernierAdmin = [...fil].reverse().find((m) => m.sender_type === "admin");
  const inReplyTo = dernierAdmin ? dernierAdmin.id : null;

  /** Citation affichée AVANT le contenu d'une réponse. */
  const citation = (m: ApiTicketMessage): { auteur: string; texte: string } => {
    if (m.in_reply_to_id == null) {
      // Réponse au message initial du ticket (la demande d'origine du client).
      return { auteur: "Vous", texte: ticket.message ?? "" };
    }
    const parent = fil.find((x) => x.id === m.in_reply_to_id);
    if (!parent) {
      return {
        auteur: m.sender_type === "admin" ? "Vous" : "Support FEDPAWA",
        texte: "(message introuvable)",
      };
    }
    return {
      auteur: parent.sender_type === "admin" ? "Support FEDPAWA" : "Vous",
      texte: parent.content,
    };
  };

  const envoyer = async () => {
    if (!texte.trim()) return;
    setSending(true);
    try {
      const payload: Record<string, unknown> = {
        ticket_id: ticket.id,
        content: texte.trim(),
      };
      if (inReplyTo !== null) payload.in_reply_to_id = inReplyTo;
      await apiAuthPost("/api/v1/support/reply", payload);
      toast("Réponse envoyée au support.", "success");
      setTexte("");
      onReplied();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Échec de l'envoi.", "error");
    } finally {
      setSending(false);
    }
  };

  return (
    <div style={{ marginTop: 10, display: "grid", gap: 10 }}>
      {fil.map((m) => {
        const isAdmin = m.sender_type === "admin";
        const cite = citation(m);
        return (
          <div
            key={m.id}
            style={{ display: "flex", justifyContent: isAdmin ? "flex-start" : "flex-end" }}
          >
            <div
              style={{
                maxWidth: "92%",
                background: isAdmin ? "var(--color-bg-alt)" : "rgba(21,41,77,0.06)",
                border: "1px solid var(--color-border)",
                borderRadius: 10,
                padding: "10px 12px",
                width: "fit-content",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 10,
                  alignItems: "center",
                  marginBottom: 6,
                }}
              >
                <strong style={{ fontSize: "0.78rem", color: isAdmin ? "var(--color-primary)" : "var(--color-heading)" }}>
                  {isAdmin ? "🔵 Support FEDPAWA" : "Vous"}
                </strong>
                <span style={{ fontSize: "0.72rem", color: "var(--color-text-muted)" }}>
                  {fmtDateTime(m.created_at)}
                </span>
              </div>
              {/* Citation du message auquel cette réponse répond —
                  toujours affichée AVANT le contenu de la réponse. */}
              <div
                style={{
                  fontSize: "0.72rem",
                  color: "var(--color-text-muted)",
                  background: "rgba(0,0,0,0.03)",
                  borderLeft: "2px dashed var(--color-border)",
                  borderRadius: 4,
                  padding: "4px 8px",
                  marginBottom: 8,
                }}
              >
                En réponse à <strong>{cite.auteur}</strong> : « {ticketCitePreview(cite.texte)} »
              </div>
              <p style={{ fontSize: "0.86rem", margin: 0, whiteSpace: "pre-wrap", color: "var(--color-text-main)" }}>
                {m.content}
              </p>
            </div>
          </div>
        );
      })}

      {/* Répondre dans la conversation */}
      <div style={{ display: "flex", gap: 6, alignItems: "flex-start", marginTop: 2 }}>
        <textarea
          className="form-control"
          rows={2}
          style={{ fontSize: "0.85rem", flex: 1 }}
          placeholder={
            inReplyTo !== null
              ? "Répondre au support…"
              : "Relancer cette demande…"
          }
          maxLength={5000}
          value={texte}
          onChange={(e) => setTexte(e.target.value)}
        />
        <button
          type="button"
          className={"btn btn-primary" + (sending ? " is-loading" : "")}
          style={{ whiteSpace: "nowrap", padding: "8px 14px", fontSize: "0.85rem" }}
          onClick={envoyer}
          disabled={sending || !texte.trim()}
        >
          {sending ? "Envoi…" : "Répondre"}
        </button>
      </div>
    </div>
  );
}

function TabSupport() {
  const { toast } = useToast();
  const [sujet, setSujet] = useState("");
  const [ticketType, setTicketType] = useState("renseignement");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [tickets, setTickets] = useState<ApiTicket[] | null>(null);
  const [ticketsError, setTicketsError] = useState(false);
  const [adminMsgs, setAdminMsgs] = useState<ApiMailMessage[] | null>(null);
  const [readIds, setReadIds] = useState<Set<number>>(new Set());
  const [replyingAdminMsgId, setReplyingAdminMsgId] = useState<number | null>(null);
  const [replyAdminText, setReplyAdminText] = useState("");

  // ---- Mode « Devis personnalisé » (mandat grille officielle) ----
  // ---- Mode « Type de contrat » (mandat 2027-01, 3e mode) : depuis la
  //      modale « Autre » du formulaire de souscription — le client décrit
  //      son problème de type de contrat, l'entreprise est facultative.
  const [mode, setMode] = useState<"message" | "devis" | "contrat">("message");
  const [devisService, setDevisService] = useState("creation-entreprise");
  const [devisCriteres, setDevisCriteres] = useState<string[]>([]);
  const [devisMessage, setDevisMessage] = useState("");
  const [devisTouched, setDevisTouched] = useState(false);
  const [contratEntreprise, setContratEntreprise] = useState("");
  const [contratDescription, setContratDescription] = useState("");

  // ?mode=devis&service=… (CTA de la page /souscription/devis-personnalise)
  // + contexte mémorisé en phase 1 (service + critères → devis personnalisé).
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("mode") === "devis") setMode("devis");
    // Mandat 2027-01 : modale « Autre » du formulaire de souscription →
    // ouverture directe du 3e mode « Type de contrat ».
    if (params.get("mode") === "contrat") setMode("contrat");
    // Pré-remplissage « requête de clarification » (lien depuis les
    // formulaires de souscription) : type « Renseignement » + sujet proposé.
    const typParam = params.get("type");
    if (typParam && SUPPORT_TICKET_TYPES.some((t) => t.id === typParam)) setTicketType(typParam);
    const sujetParam = params.get("sujet");
    if (sujetParam) setSujet(sujetParam.slice(0, 150));
    const svc = params.get("service");
    if (svc && SERVICES_DEVIS.some((s) => s.id === svc)) setDevisService(svc);
    try {
      const raw = sessionStorage.getItem("fedpawa_devis_perso");
      if (raw) {
        const ctx = JSON.parse(raw) as { serviceId?: string; criteres?: string[] };
        if (ctx.serviceId && SERVICES_DEVIS.some((s) => s.id === ctx.serviceId) && !svc) {
          setDevisService(ctx.serviceId);
        }
        if (Array.isArray(ctx.criteres)) setDevisCriteres(ctx.criteres);
      }
    } catch { /* contexte indisponible : formulaire manuel */ }
  }, []);

  // Message professionnel prérempli — régénéré tant que le client ne l'a pas édité.
  useEffect(() => {
    if (mode !== "devis" || devisTouched) return;
    const label = SERVICES_DEVIS.find((s) => s.id === devisService)?.label ?? devisService;
    setDevisMessage(texteDemandeDevis(label, devisCriteres));
  }, [mode, devisService, devisCriteres, devisTouched]);

  useEffect(() => {
    let cancelled = false;
    apiAuthGet<{ data: ApiMailMessage[] }>("/api/v1/mail/thread")
      .then((d) => {
        if (cancelled) return;
        const msgs = (d.data ?? []).filter((m) => m.sender_type === "admin").slice(-10).reverse();
        setAdminMsgs(msgs);
        // Pas de champ lu/lu_at sur l'API mail/thread : suivi lu/non-lu côté client après affichage.
        const ids = msgs.map((m) => m.id).filter((id): id is number => id !== undefined);
        setReadIds(new Set(ids));
      })
      .catch(() => {
        if (!cancelled) setAdminMsgs([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const reloadTickets = useCallback(() => {
    apiAuthGet<{ tickets: ApiTicket[] }>("/api/v1/support/tickets")
      .then((d) => setTickets(d.tickets ?? []))
      .catch(() => setTicketsError(true));
  }, []);

  useEffect(() => {
    reloadTickets();
  }, [reloadTickets]);

  const [nextTicketId, setNextTicketId] = useState(-1);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!sujet.trim() || !message.trim()) return;
    setSending(true);
    let tempTicket: ApiTicket | null = null;
    try {
      const tt: ApiTicket = {
        id: nextTicketId,
        sujet: sujet.trim(),
        message: message.trim(),
        type: ticketType,
        statut: "en_cours",
        created_at: new Date().toISOString(),
        reponse: null,
        reponse_at: null,
      };
      tempTicket = tt;
      setTickets((prev) => (prev ? [tt, ...prev] : [tt]));
      setNextTicketId((id) => id - 1);
      await apiAuthPost("/api/v1/support", { type: ticketType, sujet: sujet.trim(), message: message.trim() });
      toast("Message envoyé au support. Réponse sous 24h.", "success");
      setSujet("");
      setMessage("");
      reloadTickets();
    } catch (err) {
      // En cas d'échec, retirer le ticket temporaire
      setTickets((prev) => (prev ? prev.filter((t) => t.id === tempTicket?.id) : prev));
      toast(err instanceof Error ? err.message : "Erreur d'envoi.", "error");
    } finally {
      setSending(false);
    }
  };

  // ---- Devis personnalisé : envoi d'une vraie demande de devis ----
  const onSubmitDevis = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!devisMessage.trim()) return;
    const label = SERVICES_DEVIS.find((s) => s.id === devisService)?.label ?? devisService;
    setSending(true);
    let tempTicket: ApiTicket | null = null;
    try {
      const tt: ApiTicket = {
        id: nextTicketId - 1,
        sujet: `Demande de devis personnalisé — ${label}`,
        message: devisMessage.trim(),
        type: "devis",
        statut: "en_cours",
        created_at: new Date().toISOString(),
        reponse: null,
        reponse_at: null,
      };
      tempTicket = tt;
      setTickets((prev) => (prev ? [tt, ...prev] : [tt]));
      setNextTicketId((id) => id - 2);
      await apiAuthPost("/api/v1/support", {
        type: "devis",
        sujet: `[DEVIS] Demande de devis personnalisé — ${label}`,
        message: devisMessage.trim(),
      });
      toast("Votre demande de devis a été transmise. Un conseiller vous répond sous 24h.", "success");
      setDevisMessage("");
      setDevisTouched(false);
      reloadTickets();
    } catch (err) {
      setTickets((prev) => (prev ? prev.filter((t) => t.id !== tempTicket?.id) : prev));
      toast(err instanceof Error ? err.message : "Erreur d'envoi.", "error");
    } finally {
      setSending(false);
    }
  };

  // ---- Mode « Type de contrat » : envoi d'un ticket catégorisé ----
  const onSubmitContrat = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!contratDescription.trim()) return;
    setSending(true);
    let tempTicket: ApiTicket | null = null;
    try {
      const entreprise = contratEntreprise.trim();
      const sujet = entreprise
        ? `Type de contrat adapté — ${entreprise}`.slice(0, 150)
        : "Type de contrat adapté à ma situation";
      const corps = entreprise
        ? `Entreprise : ${entreprise}\n\n${contratDescription.trim()}`
        : contratDescription.trim();
      const tt: ApiTicket = {
        id: nextTicketId,
        sujet,
        message: corps,
        type: "type-de-contrat",
        statut: "en_cours",
        created_at: new Date().toISOString(),
        reponse: null,
        reponse_at: null,
      };
      tempTicket = tt;
      setTickets((prev) => (prev ? [tt, ...prev] : [tt]));
      setNextTicketId((id) => id - 1);
      await apiAuthPost("/api/v1/support", { type: "type-de-contrat", sujet, message: corps });
      toast("Votre demande « Type de contrat » a été transmise. Un conseiller vous répond sous 24h.", "success");
      setContratEntreprise("");
      setContratDescription("");
      reloadTickets();
    } catch (err) {
      setTickets((prev) => (prev ? prev.filter((t) => t.id !== tempTicket?.id) : prev));
      toast(err instanceof Error ? err.message : "Erreur d'envoi.", "error");
    } finally {
      setSending(false);
    }
  };

  const ticketBadge = (st: string | null | undefined) => {
    if (st === "resolved" || st === "closed") return <span className="badge badge-success">Résolu</span>;
    if (st === "répondu" || st === "repondu") return <span className="badge badge-success">Répondu</span>;
    if (st === "in_progress" || st === "en_cours") return <span className="badge badge-warning">En cours</span>;
    return <span className="badge badge-warning">Ouvert</span>;
  };

  const markRead = (id: number) => {
    setReadIds((prev) => {
      if (prev.has(id)) return prev;
      return new Set([...prev, id]);
    });
  };

  const replyToAdminMsg = async (msgId: number) => {
    if (!replyAdminText.trim()) return;
    try {
      await apiAuthPost("/api/v1/support", {
        sujet: "Réponse à un message de l'administration",
        message: replyAdminText.trim(),
      });
      toast("Réponse envoyée.", "success");
      setReplyingAdminMsgId(null);
      setReplyAdminText("");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Échec de l'envoi.", "error");
    }
  };

  return (
    <div className="db-tab-content active" id="tab-support">
      <div className="db-welcome"><div><h1>Support</h1><p>Une question ? Notre équipe est là pour vous aider.</p></div></div>
      <div className="db-section">
        {/* Contact rapide WhatsApp — alternative immédiate au formulaire tracé. */}
        <div style={{ display: "flex", gap: 12, alignItems: "center", background: "var(--color-bg-alt)", border: "1px solid var(--color-border)", borderRadius: 10, padding: "12px 14px", marginBottom: 18, flexWrap: "wrap" }}>
          <div style={{ flex: 1, minWidth: 220 }}>
            <strong style={{ fontSize: "0.9rem" }}>Besoin d'une réponse rapide ?</strong>
            <p style={{ fontSize: "0.82rem", color: "var(--color-text-muted)", margin: "4px 0 0" }}>
              Contactez directement un conseiller FEDPAWA sur WhatsApp, ou utilisez le formulaire ci-dessous pour une demande suivie dans votre espace.
            </p>
          </div>
          <a
            href="https://wa.me/237691704802?text=Bonjour%20FEDPAWA%2C%20j%27ai%20besoin%20d%27aide."
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary"
            style={{ whiteSpace: "nowrap" }}
          >
            💬 WhatsApp
          </a>
        </div>
        {/* Switch de mode — mandat GRILLE FEDPAWA.pdf : message au support
            OU sollicitation d'un vrai devis personnalisé. */}
        <div
          role="tablist"
          aria-label="Mode du formulaire de support"
          style={{ display: "inline-flex", gap: 0, border: "1px solid var(--color-border)", borderRadius: 999, overflow: "hidden", marginBottom: 18 }}
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === "message"}
            onClick={() => setMode("message")}
            style={{
              padding: "9px 18px",
              border: 0,
              cursor: "pointer",
              fontSize: "0.85rem",
              fontWeight: 700,
              background: mode === "message" ? "var(--color-primary, #15294D)" : "transparent",
              color: mode === "message" ? "#fff" : "var(--color-text-main)",
            }}
          >
            Message au support
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "devis"}
            onClick={() => setMode("devis")}
            style={{
              padding: "9px 18px",
              border: 0,
              borderLeft: "1px solid var(--color-border)",
              cursor: "pointer",
              fontSize: "0.85rem",
              fontWeight: 700,
              background: mode === "devis" ? "var(--color-primary, #15294D)" : "transparent",
              color: mode === "devis" ? "#fff" : "var(--color-text-main)",
            }}
          >
            Devis personnalisé
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "contrat"}
            onClick={() => setMode("contrat")}
            style={{
              padding: "9px 18px",
              border: 0,
              borderLeft: "1px solid var(--color-border)",
              cursor: "pointer",
              fontSize: "0.85rem",
              fontWeight: 700,
              background: mode === "contrat" ? "var(--color-primary, #15294D)" : "transparent",
              color: mode === "contrat" ? "#fff" : "var(--color-text-main)",
            }}
          >
            Type de contrat
          </button>
        </div>

        {mode === "message" && (
        <form id="supportForm" onSubmit={onSubmit}>
          <div className="form-group">
            <label htmlFor="support-type">Type de demande</label>
            <select
              id="support-type"
              name="type"
              className="form-control"
              value={ticketType}
              onChange={(e) => setTicketType(e.target.value)}
            >
              {SUPPORT_TICKET_TYPES.map((t) => (
                <option key={t.id} value={t.id}>{t.label}</option>
              ))}
            </select>
            <small className="field-hint">
              Le type permet à notre équipe d'identifier immédiatement la nature de votre demande et d'accélérer le traitement.
            </small>
          </div>
          <div className="form-group">
            <label htmlFor="support-sujet">Sujet de la demande</label>
            <input
              type="text"
              id="support-sujet"
              name="sujet"
              className="form-control"
              placeholder="Ex: Question sur ma dernière facture"
              maxLength={150}
              required
              value={sujet}
              onChange={(e) => setSujet(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="support-message">Message</label>
            <textarea
              id="support-message"
              name="message"
              className="form-control"
              rows={5}
              placeholder="Décrivez votre problème ou question..."
              maxLength={5000}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>
          <button type="submit" className={"btn btn-primary" + (sending ? " is-loading" : "")} disabled={sending}>
            {sending && <span className="btn-spinner" />}
            {sending ? "Envoi..." : "Envoyer"}</button>
        </form>
        )}

        {mode === "devis" && (
          <form id="devisForm" onSubmit={onSubmitDevis}>
            <p style={{ fontSize: "0.9rem", color: "var(--color-text-muted)", lineHeight: 1.6, marginTop: 0 }}>
              Votre configuration relève d'un tarif sur mesure. Décrivez votre besoin : un conseiller
              chiffre vos honoraires FEDPAWA et les frais administratifs officiels (notaire,
              enregistrement, taxes, timbres) avant tout engagement.
            </p>
            <div className="form-group">
              <label htmlFor="devis-service">Service concerné</label>
              <select
                id="devis-service"
                name="service"
                className="form-control"
                value={devisService}
                onChange={(e) => setDevisService(e.target.value)}
              >
                {SERVICES_DEVIS.map((s) => (
                  <option key={s.id} value={s.id}>{s.label}</option>
                ))}
              </select>
            </div>
            {devisCriteres.length > 0 && (
              <div className="form-group" style={{ background: "var(--color-bg-alt)", border: "1px dashed var(--color-border)", borderRadius: 8, padding: "10px 14px" }}>
                <strong style={{ fontSize: "0.82rem" }}>Critères relevés lors de votre souscription :</strong>
                <ul style={{ margin: "6px 0 0", paddingLeft: 18 }}>
                  {devisCriteres.map((c) => (
                    <li key={c} style={{ fontSize: "0.85rem", lineHeight: 1.5 }}>{c}</li>
                  ))}
                </ul>
              </div>
            )}
            <div className="form-group">
              <label htmlFor="devis-message">Votre demande de devis</label>
              <textarea
                id="devis-message"
                name="message"
                className="form-control"
                rows={7}
                maxLength={5000}
                required
                value={devisMessage}
                onChange={(e) => {
                  setDevisTouched(true);
                  setDevisMessage(e.target.value);
                }}
              />
              <small style={{ color: "var(--color-text-muted)", fontSize: "0.78rem" }}>
                Vous pouvez ajuster ce message avant l'envoi. Précisez autant que possible les
                caractéristiques de votre besoin.
              </small>
            </div>
            <button type="submit" className={"btn btn-primary" + (sending ? " is-loading" : "")} disabled={sending}>
              {sending && <span className="btn-spinner" />}
              {sending ? "Envoi..." : "Solliciter mon devis personnalisé"}</button>
          </form>
        )}

        {mode === "contrat" && (
          <form id="contratForm" onSubmit={onSubmitContrat}>
            <p style={{ fontSize: "0.9rem", color: "var(--color-text-muted)", lineHeight: 1.6, marginTop: 0 }}>
              Vous ne trouvez pas votre type de contrat dans le formulaire de souscription ?
              Décrivez votre situation ici : notre équipe identifie le contrat adapté
              et vous oriente. Votre demande est automatiquement catégorisée
              « Type de contrat » pour un traitement plus rapide.
            </p>
            <div className="form-group">
              <label htmlFor="contrat-entreprise">Entreprise (facultatif)</label>
              <input
                type="text"
                id="contrat-entreprise"
                name="entreprise"
                className="form-control"
                placeholder="Exemple : FEDPAWA SARL — laissez vide si vous n'en avez pas encore"
                maxLength={255}
                value={contratEntreprise}
                onChange={(e) => setContratEntreprise(e.target.value)}
              />
              <small style={{ color: "var(--color-text-muted)", fontSize: "0.78rem" }}>
                Facultatif : vous pouvez souscrire sans avoir d'entreprise.
              </small>
            </div>
            <div className="form-group">
              <label htmlFor="contrat-description">Description du problème</label>
              <textarea
                id="contrat-description"
                name="description"
                className="form-control"
                rows={6}
                maxLength={5000}
                required
                placeholder="Décrivez votre situation et le type de contrat que vous recherchez..."
                value={contratDescription}
                onChange={(e) => setContratDescription(e.target.value)}
              />
            </div>
            <button type="submit" className={"btn btn-primary" + (sending ? " is-loading" : "")} disabled={sending}>
              {sending && <span className="btn-spinner" />}
              {sending ? "Envoi..." : "Envoyer au support"}</button>
          </form>
        )}

        {/* L020: messages directs de l'administration (messagerie interne) */}
        <div id="adminMsgsSection" style={{ marginTop: 28 }}>
          <h3 style={{ fontSize: "1.05rem", marginBottom: 12 }}>Messages de l'administration</h3>
          <div id="adminMessages" style={{ display: "grid", gap: 10 }}>
            {adminMsgs === null && (
              <p style={{ color: "var(--color-text-muted)", fontSize: "0.9rem" }}>Chargement…</p>
            )}
            {adminMsgs !== null && adminMsgs.length === 0 && (
              <p style={{ color: "var(--color-text-muted)", fontSize: "0.9rem" }}>
                Aucun message de l'administration pour le moment. Vos échanges apparaîtront ici.
              </p>
            )}
            {adminMsgs?.map((m, i) => {
              const id = m.id ?? i;
              const lu = readIds.has(id);
              return (
                <div
                  key={id}
                  style={{
                    background: "var(--color-bg-alt)",
                    border: "1px solid var(--color-border)",
                    borderLeft: `3px solid ${lu ? "var(--color-text-muted)" : "var(--color-primary)"}`,
                    borderRadius: 10,
                    padding: "12px 14px",
                    cursor: "pointer",
                  }}
                  onClick={() => markRead(id)}
                >
                <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "center" }}>
                    <strong style={{ fontSize: "0.82rem", color: "var(--color-primary)" }}>
                      <span style={{ marginRight: 6 }}>🔵</span>Administration FEDPAWA
                    </strong>
                    <span style={{ fontSize: "0.72rem", color: "var(--color-text-muted)" }}>{fmtDateTime(m.created_at)}</span>
                    {!lu && (
                      <span style={{ fontSize: "0.7rem", background: "var(--color-primary)", color: "#ffffff", borderRadius: 4, padding: "1px 6px" }}>
                        Nouveau
                      </span>
                    )}
                  </div>
                  <p style={{ fontSize: "0.88rem", margin: "6px 0 0", color: "var(--color-text-main)" }}>{m.content}</p>
                  {replyingAdminMsgId === id ? (
                    <div style={{ marginTop: 8, display: "flex", gap: 4, alignItems: "center" }}>
                      <input
                        type="text"
                        value={replyAdminText}
                        onChange={(e) => setReplyAdminText(e.target.value)}
                        placeholder="Votre réponse..."
                        style={{ padding: "4px 8px", fontSize: "0.75rem", flex: 1 }}
                      />
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => replyToAdminMsg(id)}
                        disabled={!replyAdminText.trim()}
                      >
                        Envoyer
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => {
                          setReplyingAdminMsgId(null);
                          setReplyAdminText("");
                        }}
                      >
                        Annuler
                      </button>
                    </div>
                  ) : (
                    <>
                      {!lu && (
                        <span style={{ fontSize: "0.7rem", color: "var(--color-text-muted)", marginTop: 4, display: "block" }}>
                          Cliquez pour marquer comme lu
                        </span>
                      )}
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        style={{ fontSize: "0.75rem", marginTop: 8 }}
                        onClick={() => setReplyingAdminMsgId(id)}
                      >
                        Répondre
                      </button>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* F7: historique des demandes du client */}
        <div id="ticketsHistory" style={{ marginTop: 28 }}>
          <h3 style={{ fontSize: "1.05rem", marginBottom: 12 }}>Mes demandes précédentes</h3>
          <p className="db-hint">
            {tickets?.length ?? 0} demande(s) •{" "}
            {tickets?.filter((t) => t.statut === "closed" || t.statut === "resolved").length ?? 0} résolue(s) •{" "}
            {tickets?.filter((t) => t.statut === "en_cours" || t.statut === "in_progress").length ?? 0} en cours
          </p>
          <div id="ticketsList" style={{ display: "grid", gap: 12 }}>
            {ticketsError && (
              <p style={{ color: "var(--color-text-muted)", fontSize: "0.9rem" }}>Historique indisponible.</p>
            )}
            {!ticketsError && tickets === null && (
              <p style={{ color: "var(--color-text-muted)", fontSize: "0.9rem" }}>Chargement…</p>
            )}
            {tickets?.length === 0 && (
              <p style={{ color: "var(--color-text-muted)", fontSize: "0.9rem" }}>
                Aucune demande pour le moment. Vos messages au support apparaîtront ici avec leur statut.
              </p>
            )}
            {tickets && tickets.length > 0 && tickets.map((t) => (
              <div key={t.id} style={{ border: "1px solid var(--color-border)", borderRadius: 10, padding: "14px 16px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "flex-start" }}>
                  <strong style={{ fontSize: "0.95rem", color: "var(--color-heading)" }}>{t.sujet}</strong>
                  <span style={{ display: "inline-flex", gap: 6, alignItems: "center" }}>
                    {t.type && t.type !== "general" && (
                      <span style={{ fontSize: "0.7rem", background: "rgba(21,41,77,0.08)", color: "var(--color-primary)", borderRadius: 6, padding: "2px 8px", whiteSpace: "nowrap" }}>
                        {supportTypeLabel(t.type)}
                      </span>
                    )}
                    {ticketBadge(t.statut)}
                  </span>
                </div>
                <p style={{ fontSize: "0.86rem", color: "var(--color-text-main)", margin: "8px 0 6px" }}>
                  {(t.message ?? "")}
                </p>
                {(t.message ?? "").length > 200 && (
                  <span style={{ fontSize: "0.78rem", color: "var(--color-primary)", cursor: "pointer", textDecoration: "underline" }}
                    onClick={() => {
                      const el = document.getElementById(`full-msg-${t.id}`);
                      if (el) el.style.display = el.style.display === "none" ? "block" : "none";
                    }}
                  >
                    Voir le message complet
                  </span>
                )}
                {/* Fil de discussion (mandat 2026-12-31) : les réponses du
                    support comme les relances du client, chaque réponse
                    précédée d'une citation du message auquel elle répond.
                    Tickets sans fil : bloc réponse historique conservé. */}
                {(t.messages ?? []).length > 0 ? (
                  <TicketThread ticket={t} onReplied={reloadTickets} />
                ) : (
                  <>
                    {t.reponse ? (
                      <div style={{ background: "var(--color-bg-alt)", borderRadius: 8, padding: "10px 12px", margin: "8px 0" }}>
                        <strong style={{ fontSize: "0.78rem", color: "var(--color-primary)" }}>Réponse du support :</strong>
                        <p style={{ fontSize: "0.86rem", margin: "4px 0 0" }}>{t.reponse}</p>
                        <div style={{ fontSize: "0.74rem", color: "var(--color-text-muted)", marginTop: 4 }}>
                          {fmtDate(t.reponse_at)}
                        </div>
                      </div>
                    ) : null}
                    <TicketThread ticket={t} onReplied={reloadTickets} />
                  </>
                )}
                <div style={{ fontSize: "0.76rem", color: "var(--color-text-muted)" }}>
                  Envoyé le {fmtDate(t.created_at)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ==========================================================
// Onglet Publications (lane PUBLICATION) — GET /api/v1/publications
// (publiées uniquement) + suivi des non-lues (GET /publications/non-lues).
// L'ouverture d'une publication marque « lu » (POST /publications/{id}/lu,
// idempotent) et décrémente le badge de la cloche du header via
// l'événement fedpawa:publication-lue.
// ==========================================================

const PUB_TYPE_LABELS: Record<string, string> = {
  texte: "Texte",
  texte_image: "Texte + image",
  texte_video: "Texte + vidéo",
  galerie: "Galerie",
};

function pubFirstImage(
  medias: PublicationSummary["medias"],
): string | null {
  const img = [...medias]
    .sort((a, b) => a.ordre - b.ordre)
    .find((m) => m.type === "image");
  return img?.url ?? null;
}

function pubFirstVideo(
  medias: PublicationSummary["medias"],
): string | null {
  const vid = [...medias]
    .sort((a, b) => a.ordre - b.ordre)
    .find((m) => m.type === "video");
  return vid?.url ?? null;
}

function TabPublications({ routes }: { routes: ReturnType<typeof routesFor> }) {
  const [page, setPage] = useState(1);
  const [resp, setResp] = useState<PublicationsPage<PublicationSummary> | null>(null);
  const [loading, setLoading] = useState(true);
  const [unreadIds, setUnreadIds] = useState<Set<number>>(new Set());
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [details, setDetails] = useState<Record<number, PublicationDetail>>({});

  // Liste paginée (rechargée à chaque changement de page).
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchPublicationsPage(page, PUBLICATIONS_PAR_PAGE)
      .then((r) => {
        if (!cancelled) {
          setResp(r);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [page]);

  // Non-lues : une fois à l'entrée dans l'onglet.
  useEffect(() => {
    if (!getToken()) return;
    fetchNonLues()
      .then((n) => setUnreadIds(new Set(n.ids ?? [])))
      .catch(() => {
        /* best-effort */
      });
  }, []);

  const toggle = (id: number) => {
    if (expandedId === id) {
      setExpandedId(null);
      return;
    }
    setExpandedId(id);
    // Détail à l'ouverture (contenu HTML + médias complets).
    fetchPublicationDetail(id)
      .then((d) => setDetails((prev) => ({ ...prev, [id]: d })))
      .catch(() => {
        /* best-effort */
      });
    if (getToken()) {
      marquerPublicationLue(id).catch(() => {
        /* best-effort */
      });
      setUnreadIds((prev) => {
        if (!prev.has(id)) return prev;
        const copy = new Set(prev);
        copy.delete(id);
        return copy;
      });
      // La cloche du header décrémente son badge immédiatement.
      window.dispatchEvent(
        new CustomEvent("fedpawa:publication-lue", { detail: { id } }),
      );
    }
  };

  const markAllRead = () => {
    setUnreadIds(new Set());
    marquerToutesLues().catch(() => {
      /* best-effort */
    });
  };

  const meta = resp?.meta ?? null;

  return (
    <div className="db-tab-content active" id="tab-publications">
      <div className="db-welcome">
        <div>
          <h1>Publications</h1>
          <p>Annonces, guides et actualités officielles de FEDPAWA.</p>
        </div>
      </div>
      <div className="db-section">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 12,
            flexWrap: "wrap",
            marginBottom: 18,
          }}
        >
          <p style={{ margin: 0, fontSize: "0.85rem", color: "var(--color-text-muted)" }}>
            {unreadIds.size > 0
              ? `${unreadIds.size} publication${unreadIds.size > 1 ? "s" : ""} non lue${unreadIds.size > 1 ? "s" : ""}`
              : "Vous êtes à jour."}
          </p>
          {unreadIds.size > 0 && (
            <button type="button" className="btn btn-outline" onClick={markAllRead}>
              Tout marquer comme lu
            </button>
          )}
        </div>

        {loading && !resp && <LoadingLine />}
        {!loading && resp && resp.data.length === 0 && (
          <p className="pub-empty">Aucune publication pour le moment.</p>
        )}

        <div className="pub-feed">
          {resp?.data.map((pub) => {
            const expanded = expandedId === pub.id;
            const detail = details[pub.id];
            const img = pubFirstImage(pub.medias);
            return (
              <article
                key={pub.id}
                className={`pub-card${expanded ? " expanded" : ""}`}
              >
                <header className="pub-card-head">
                  <span className="badge badge-info">
                    {PUB_TYPE_LABELS[pub.type] ?? pub.type}
                  </span>
                  {pub.publie_le && (
                    <time dateTime={pub.publie_le}>{fmtDateTime(pub.publie_le)}</time>
                  )}
                  {unreadIds.has(pub.id) && (
                    <span className="pub-unread">Non lu</span>
                  )}
                </header>
                <h2 className="pub-card-title">{pub.titre}</h2>
                {pub.chapeau && <p className="pub-card-chapeau">{pub.chapeau}</p>}
                {(pub.type === "texte_image" || pub.type === "galerie") && img && (
                  <img
                    className="pub-media-img"
                    src={img}
                    alt={pub.titre}
                    loading="lazy"
                  />
                )}
                <div className="pub-card-foot">
                  <button
                    type="button"
                    className="btn btn-outline pub-toggle"
                    aria-expanded={expanded}
                    onClick={() => toggle(pub.id)}
                  >
                    {expanded ? "Fermer" : "Lire la publication"}
                  </button>
                </div>
                {expanded && (
                  <div className="pub-card-body">
                    {detail?.contenu ? (
                      <div
                        className="pub-content"
                        dangerouslySetInnerHTML={{ __html: sanitizePublicHtml(detail.contenu) }}
                      />
                    ) : (
                      <p className="pub-empty">Chargement…</p>
                    )}
                    {detail && pub.type === "texte_video" && pubFirstVideo(detail.medias) && (
                      <video
                        className="pub-media-video"
                        src={pubFirstVideo(detail.medias) as string}
                        controls
                        preload="metadata"
                        aria-label={pub.titre}
                      />
                    )}
                    {detail && pub.type === "galerie" && (
                      <div className="pub-gallery pub-gallery-full">
                        {[...detail.medias]
                          .filter((m) => m.type === "image")
                          .sort((a, b) => a.ordre - b.ordre)
                          .map((m) => (
                            <img
                              key={m.id ?? m.url}
                              src={m.url}
                              alt={pub.titre}
                              loading="lazy"
                            />
                          ))}
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>

        {meta && meta.derniere_page > 1 && (
          <div className="pub-pagination">
            <button
              type="button"
              className="btn btn-outline"
              disabled={meta.page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              ← Page précédente
            </button>
            <span className="pub-pagination-info">
              Page {meta.page} sur {meta.derniere_page}
            </span>
            <button
              type="button"
              className="btn btn-primary"
              disabled={meta.page >= meta.derniere_page}
              onClick={() => setPage((p) => p + 1)}
            >
              Page suivante →
            </button>
          </div>
        )}

        <div style={{ marginTop: 26 }}>
          <Link className="btn btn-outline" href={routes.publications}>
            Voir toutes les publications
          </Link>
        </div>
      </div>
    </div>
  );
}
