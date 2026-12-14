// ============================================================================
// FEDPAWA — Page de paiement dynamique (sous-étape 2.b du flux nominal)
// Route : /souscription-nouveau-flux/paiement/[token]
// Le client arrive ici via le lien reçu par e-mail (jeton à usage unique).
// La consommation du jeton et le paiement se font côté client (composant
// PaiementDynamiqueClient) pour afficher facture + formulaire + messages.
// ============================================================================

import PaiementDynamiqueClient from "@/components/souscription-domiciliation/PaiementDynamiqueClient";

export const generateStaticParams = async () => [];

interface PaiementLinkPageProps {
  params: Promise<{ token: string }>;
}

export default async function PaiementLinkPage({ params }: PaiementLinkPageProps) {
  const { token } = await params;
  return <PaiementDynamiqueClient token={token} />;
}
