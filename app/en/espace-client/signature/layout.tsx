// Layout des routes /en/espace-client/signature* — métadonnées EN.
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { absolute: "Electronic Signature | FEDPAWA CORPORATE SOLUTIONS" },
  description:
    "Sign your contracts electronically from your FEDPAWA client area: consent, e-mail confirmation code, finger or mouse signature, sealed contract and downloadable proof file.",
  robots: { index: false, follow: false },
};

export default function EnSignatureLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
