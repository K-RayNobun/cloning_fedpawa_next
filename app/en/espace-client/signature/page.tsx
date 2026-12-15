// /en/espace-client/signature — documents en attente de signature (miroir EN).
// Contenu FR conservé (source sans traduction EN — règle : JAMAIS INVENTER).
"use client";

import SignatureGuarded from "@/components/espace-client/signature/Guarded";
import SignatureListe from "@/components/espace-client/signature/SignatureListe";

export default function EnSignaturePage() {
  if (process.env.NEXT_PUBLIC_SIGNATURE_ENABLED !== "true") {
    return (
      <main className="db-main sig-main">
        <p>La signature électronique des contrats n&apos;est pas encore activée sur cet environnement.</p>
      </main>
    );
  }
  return (
    <SignatureGuarded locale="en">
      <main className="db-main sig-main">
        <SignatureListe />
      </main>
    </SignatureGuarded>
  );
}
