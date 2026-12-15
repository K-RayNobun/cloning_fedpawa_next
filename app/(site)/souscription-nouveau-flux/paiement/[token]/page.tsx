// ============================================================================
// FEDPAWA — Page intermédiaire de lien de paiement (anti-prefetch)
// Route : /souscription/paiement/[token]
// GET : affiche une page légère sans consommer le jeton
// POST : non consommable — le lien peut être réutilisé
// ============================================================================

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

interface PaymentLinkPageParams {
  token: string;
}

export const generateStaticParams = () => [];

export default function PaymentLinkPage({ params }: PaymentLinkPageParams) {
  const { token } = params;

  // Le jeton n'est plus consommé : le lien peut être réutilisé
  return (
    <div style={{ textAlign: "center", padding: "60px 20px", minHeight: "80vh" }}>
      <div style={{ maxWidth: 480, margin: "0 auto" }}>
        <div
          style={{
            width: 64,
            height: 64,
            margin: "0 auto 24px",
            borderRadius: "50%",
            display: "grid",
            placeItems: "center",
          }}
        >
          <svg
            viewBox="0 0 24 24"
            width={32}
            height={32}
            fill="none"
            stroke="#b45309"
            strokeWidth="2.5"
          >
            <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h1 style={{ fontSize: "1.5rem", marginBottom: 12 }}>Paiement sécurisé</h1>
        <p style={{ color: "#6b7280", marginBottom: 24, lineHeight: 1.5 }}>
          Votre lien de paiement est valide et peut être réutilisé si nécessaire.
        </p>
        <p style={{ marginBottom: "24", lineHeight: 1.5 }}>
          Ce lien ne expire pas et peut être utilisé plusieurs fois.
        </p>
        {/* Pas de formulaire de consommation : le lien reste actif */}
        <div style={{ marginTop: "40px" }}>
          <button
            style={{
              background: "#15294D",
              color: "#fff",
              border: "none",
              padding: "12px 32px",
              borderRadius: 8,
              fontSize: "1rem",
              fontWeight: 600,
              cursor: "pointer",
            }}
            onClick={() => redirect("/souscription-nouveau-flux/paiement/" + token)}
          >
            Continuer vers le paiement sécurisé
          </button>
        </div>
        <p style={{ marginTop: "20px", fontSize: "0.85rem", color: "#9ca3af" }}>
          Si vous n'êtes pas à l'origine de cette demande, ignorez ce message. Ce
          lien peut être réutilisé sans limite.
        </p>
      </div>
    </div>
  );
}