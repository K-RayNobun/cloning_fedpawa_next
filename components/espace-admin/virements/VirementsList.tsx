// ==========================================================
// FEDPAWA — Composant : Liste des virements bancaires (Admin)
// ==========================================================

"use client";

import { confirmDialog } from "@/components/ui/confirm";
import { useEffect, useState } from "react";
import { apiAuthGet, apiAuthPost, apiAuthGetBlob } from "@/lib/auth";
import type { Locale } from "@/lib/i18n";

interface Virement {
  id: number;
  client_id: number;
  client_nom: string;
  client_email: string;
  client_entreprise: string | null;
  montant: number;
  devise: string;
  titulaire_compte: string;
  banque_origine: string;
  derniers_chiffres_compte: string;
  reference_transaction: string;
  preuve_path: string | null;
  statut: "en_attente" | "valide" | "rejete";
  date_soumission: string;
  date_validation: string | null;
  motif_rejet: string | null;
  draft_id: number | null;
}

function statutBadge(statut: string): string {
  switch (statut) {
    case "valide":
      return "text-green-600";
    case "rejete":
      return "text-red-600";
    default:
      return "text-yellow-600";
  }
}

function statutLabel(statut: string): string {
  switch (statut) {
    case "valide":
      return "Validé";
    case "rejete":
      return "Rejeté";
    default:
      return "En attente";
  }
}

export default function VirementsList({ locale }: { locale: Locale }) {
  const [virements, setVirements] = useState<Virement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const fetchVirements = async () => {
    try {
      setLoading(true);
      // apiAuthGet ajoute l'en-tête Authorization: Bearer (obligatoire : la
      // route admin est protégée par auth:sanctum + ResolveAdminToken).
      const data = await apiAuthGet<{ virements: Virement[] }>(
        "/api/v1/admin/paiements-virements/en-attente"
      );
      setVirements(data.virements || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur inconnue");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVirements();
  }, []);

  // 🔔 Polling admin : rafraîchir la liste des virements toutes les 15s
  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;
    const POLL_INTERVAL_MS = 15_000; // 15 secondes
    let attempts = 0;
    const MAX_POLL_ATTEMPTS = 40; // 10 minutes max

    interval = setInterval(async () => {
      attempts++;
      try {
        const data = await apiAuthGet<{ virements: Virement[] }>(
          "/api/v1/admin/paiements-virements/en-attente"
        );
        setVirements(data.virements || []);
      } catch (err) {
        console.error('Erreur polling virements admin:', err);
      }
    }, POLL_INTERVAL_MS);

    // STOP polling after MAX_POLL_ATTEMPTS (10 minutes)
    if (attempts >= MAX_POLL_ATTEMPTS) {
      clearInterval(interval!);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, []);

  const statutBadge = (statut: string) => {
    const colors: Record<string, string> = {
      en_attente: "bg-yellow-100 text-yellow-800",
      valide: "bg-green-100 text-green-800",
      rejete: "bg-red-100 text-red-800",
    };
    return colors[statut] || "bg-gray-100 text-gray-800";
  };

  const statutLabel = (statut: string) => {
    const labels: Record<string, string> = {
      en_attente: "En attente",
      valide: "Validé",
      rejete: "Rejeté",
    };
    return labels[statut] || statut;
  };

  if (loading) {
    return <div className="p-6">Chargement des virements...</div>;
  }

  if (error) {
    return <div className="p-6 text-red-600">{error}</div>;
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-gray-900">Virements déclarés</h2>
        <p className="text-gray-600">
          {virements.length} virement{virements.length > 1 ? "s" : ""} trouvé(s)
        </p>
      </div>

      {virements.length === 0 ? (
        <div className="bg-gray-50 p-8 rounded-lg text-center text-gray-600">
          Aucun virement en attente.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse border border-gray-200">
            <thead>
              <tr className="bg-gray-100 text-left text-xs font-semibold text-gray-700">
                <th className="p-3 border-b border-gray-200">Client</th>
                <th className="p-3 border-b border-gray-200">Montant</th>
                <th className="p-3 border-b border-gray-200">Banque émettrice</th>
                <th className="p-3 border-b border-gray-200">Référence</th>
                <th className="p-3 border-b border-gray-200">Statut</th>
                <th className="p-3 border-b border-gray-200">Date</th>
                <th className="p-3 border-b border-gray-200 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {virements.map((v) => (
                <tr
                  key={v.id}
                  className="border-b border-gray-100 hover:bg-gray-50 cursor-pointer group"
                  onClick={() => setSelectedId(v.id)}
                >
                  <td className="p-3 text-sm">
                    <div className="font-medium text-gray-900">
                      {v.client_nom}
                    </div>
                    <div className="text-xs text-gray-500">
                      {v.client_email}
                    </div>
                  </td>
                  <td className="p-3 text-sm font-medium">
                    {v.montant} {v.devise}
                  </td>
                  <td className="p-3 text-sm text-gray-600">
                    {v.banque_origine}
                  </td>
                  <td className="p-3 text-sm text-gray-600 truncate max-w-xs">
                    {v.reference_transaction}
                  </td>
                  <td className="p-3 text-sm">
                    <span className={`px-2 py-1 rounded text-xs font-bold ${statutBadge(v.statut)}`}>
                      {statutLabel(v.statut)}
                    </span>
                  </td>
                  <td className="p-3 text-sm text-gray-500">
                    {new Date(v.date_soumission).toLocaleDateString(locale)}
                  </td>
                  <td className="p-3 text-right">
                    <span className="text-blue-600 text-xs underline">
                      Voir le détail
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selectedId && (
        <div className="mt-8">
          <VirementDetail
            id={selectedId}
            virement={virements.find((v) => v.id === selectedId)!}
            onClose={() => setSelectedId(null)}
            onRefresh={fetchVirements}
          />
        </div>
      )}
    </div>
  );
}

interface VirementDetailProps {
  id: number;
  virement: Virement;
  onClose: () => void;
  onRefresh: () => void;
}

function VirementDetail({
  id,
  virement,
  onClose,
  onRefresh,
}: VirementDetailProps) {
  const [isProcessing, setIsProcessing] = useState(false);

  // Audit 2026-12-24 : la preuve est stockée sur le disque PRIVÉ côté API —
  // elle est téléchargée via l'endpoint admin authentifié (blob) puis ouverte
  // localement. L'ancienne URL publique /storage/... exposait RIB et relevés.
  const [proofLoading, setProofLoading] = useState(false);
  const ouvrirPreuve = async () => {
    if (proofLoading) return;
    setProofLoading(true);
    try {
      const blob = await apiAuthGetBlob(
        `/api/v1/admin/paiements-virements/${id}/preuve`,
      );
      const url = URL.createObjectURL(blob);
      window.open(url, "_blank", "noopener,noreferrer");
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch {
      void confirmDialog({ message: "Impossible de charger la preuve. Réessayez." });
    } finally {
      setProofLoading(false);
    }
  };

  const handleValider = async () => {
    if (!(await confirmDialog({ message: "Valider ce virement ?", danger: true }))) return;
    setIsProcessing(true);
    try {
      const res = await apiAuthPost(
        `/api/v1/admin/paiements-virements/${id}/valider`,
        {}
      );
      if (!res) throw new Error("Erreur lors de la validation");
      onRefresh();
      onClose();
    } catch (e) {
      void confirmDialog({ message: e instanceof Error ? e.message : "Erreur" });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRejeter = async () => {
    const motif = prompt("Motif du rejet (obligatoire) :");
    if (!motif || motif.trim() === "") {
      void confirmDialog({ message: "Un motif est requis pour rejeter." });
      return;
    }
    setIsProcessing(true);
    try {
      const res = await apiAuthPost<{ status: string; message?: string }>(
        `/api/v1/admin/paiements-virements/${id}/rejeter`,
        { motif_rejet: motif.trim() }
      );
      if (!res) throw new Error("Erreur lors du rejet");
      onRefresh();
      onClose();
    } catch (e) {
      void confirmDialog({ message: e instanceof Error ? e.message : "Erreur" });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="p-6 border-b border-gray-200 flex justify-between items-center">
          <h3 className="text-lg font-bold text-gray-900">Détail du virement</h3>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-900"
          >
            ✕
          </button>
        </div>

        <div className="p-6 overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="text-sm font-semibold text-gray-600 uppercase tracking-wider mb-2">
                Informations du virement
              </h4>
              <p className="mb-2"><span className="font-bold">ID :</span> {virement.id}</p>
              <p className="mb-2"><span className="font-bold">Client :</span> {virement.client_nom}</p>
              <p className="mb-2"><span className="font-bold">Email :</span> {virement.client_email}</p>
              <p className="mb-2"><span className="font-bold">Entreprise :</span> {virement.client_entreprise || "—"}</p>
              <p className="mb-2"><span className="font-bold">Montant :</span> {virement.montant} {virement.devise}</p>
              <p className="mb-2"><span className="font-bold">Titulaire :</span> {virement.titulaire_compte}</p>
              <p className="mb-2"><span className="font-bold">Banque émettrice :</span> {virement.banque_origine}</p>
              <p className="mb-2"><span className="font-bold">4 derniers chiffres :</span> {virement.derniers_chiffres_compte}</p>
              <p className="mb-2"><span className="font-bold">Référence :</span> {virement.reference_transaction}</p>
              <p className="mb-2"><span className="font-bold">Statut :</span>
                <span className={`font-bold ${statutBadge(virement.statut)}`}>
                  {statutLabel(virement.statut)}
                </span>
              </p>
              {virement.motif_rejet && (
                <p className="mb-2 text-red-600"><span className="font-bold">Motif :</span> {virement.motif_rejet}</p>
              )}
              <p className="mb-2"><span className="font-bold">Date :</span> {new Date(virement.date_soumission).toLocaleDateString("fr")}</p>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-gray-600 uppercase tracking-wider mb-2">
                Preuve de virement
              </h4>
              {virement.preuve_path ? (
                <div className="border border-gray-200 rounded-lg p-4 max-w-full">
                  <button
                    type="button"
                    onClick={ouvrirPreuve}
                    disabled={proofLoading}
                    className="block text-blue-600 text-sm underline hover:text-blue-800 disabled:opacity-50"
                  >
                    {proofLoading ? "⏳ Chargement de la preuve…" : "📄 Voir la preuve (ouvrir dans un nouvel onglet)"}
                  </button>
                </div>
              ) : (
                <p className="text-sm text-gray-500">Aucune preuve jointe.</p>
              )}
            </div>
          </div>

          {virement.statut === "en_attente" && (
            <div className="mt-6 flex gap-3">
              <button
                onClick={handleValider}
                disabled={isProcessing}
                className="flex-1 bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg text-sm font-semibold disabled:opacity-50"
              >
                {isProcessing ? "Validation..." : "Valider le virement"}
              </button>
              <button
                onClick={handleRejeter}
                disabled={isProcessing}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg text-sm font-semibold disabled:opacity-50"
              >
                {isProcessing ? "Rejet en cours..." : "Rejeter le virement"}
              </button>
            </div>
          )}

          {virement.statut === "valide" && (
            <div className="mt-6 p-4 bg-green-50 rounded-lg border border-green-200">
              <p className="text-green-800 text-sm">
                ✅ Virement validé le{" "}
                {virement.date_validation ? new Date(virement.date_validation).toLocaleDateString("fr") : "—"}
              </p>
            </div>
          )}

          {virement.statut === "rejete" && (
            <div className="mt-6 p-4 bg-red-50 rounded-lg border border-red-200">
              <p className="text-red-800 text-sm">
                ❌ Virement rejeté{" "}
                {virement.motif_rejet ? `— Motif : ${virement.motif_rejet}` : ""}
              </p>
            </div>
          )}
        </div>

        <div className="p-4 border-t border-gray-100 bg-gray-50">
          <button
            onClick={onClose}
            className="w-full py-3 text-gray-600 font-medium hover:bg-gray-100 rounded"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
}
