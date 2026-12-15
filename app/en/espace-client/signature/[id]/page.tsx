// /en/espace-client/signature/[id] — signature d'un dossier existant (miroir EN).
// Contenu FR conservé (source sans traduction EN — règle : JAMAIS INVENTER).
import { Suspense } from "react";
import SignatureDossierClient from "@/components/espace-client/signature/DossierClient";

export default function EnSignatureDossierPage() {
  if (process.env.NEXT_PUBLIC_SIGNATURE_ENABLED !== "true") {
    return (
      <main className="db-main sig-main">
        <p>La signature électronique des contrats n&apos;est pas encore activée sur cet environnement.</p>
      </main>
    );
  }
  return (
    <Suspense fallback={null}>
      <SignatureDossierClient />
    </Suspense>
  );
}
