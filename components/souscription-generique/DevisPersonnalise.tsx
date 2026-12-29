"use client";

// ============================================================================
// FEDPAWA — Page « Devis personnalisé » (à la place de la phase 2).
//
// Atteinte depuis le formulaire générique quand la configuration du client
// relève du SUR DEVIS PERSONNALISÉ de la grille officielle (acte notarié,
// Régime du Réel, brevet, audit de tiers…). Le formulaire a enregistré la
// demande et mémorisé le contexte (service + critères) dans sessionStorage
// (clé fedpawa_devis_perso) : on l'affiche ici, puis le CTA mène à
// l'Espace Client → onglet Support, en mode « Devis personnalisé », avec un
// message professionnel prérempli.
// ============================================================================

import { useEffect, useState } from "react";
import Link from "next/link";
import { routesFor, type Locale } from "@/lib/routes";

export const DEVIS_STORAGE_KEY = "fedpawa_devis_perso";

interface DevisContexte {
  service: string;
  serviceId: string;
  criteres: string[];
  at?: number;
}

const SERVICE_NOMS: Record<Locale, Record<string, string>> = {
  fr: {
    "creation-entreprise": "Création / Transformation d'Entreprise",
    "conseil-fiscal": "Conseil Juridique & Suivi Fiscal",
    oapi: "Protection de la Propriété Intellectuelle (OAPI)",
    contrats: "Rédaction de Contrats & Audit Juridique",
    domiciliation: "Domiciliation d'Entreprise",
  },
  en: {
    "creation-entreprise": "Company Formation & Restructuring",
    "conseil-fiscal": "Legal & Tax Advisory",
    oapi: "Intellectual Property Protection (OAPI)",
    contrats: "Contract Drafting & Legal Audit",
    domiciliation: "Business Domiciliation",
  },
};

const TEXTS: Record<Locale, {
  kicker: string;
  title: (s: string) => string;
  lead: string;
  criteresTitle: string;
  suite: string[];
  cta: string;
  ctaRetour: string;
  note: string;
}> = {
  fr: {
    kicker: "Devis personnalisé",
    title: (s) => `Votre ${s.toLowerCase()} appelle un tarif sur mesure`,
    lead:
      "Au vu de ce que vous requérez, votre dossier ne relève pas d'un forfait fixe : " +
      "il vaut mieux solliciter un devis personnalisé. Nos conseillers chiffrent " +
      "précisément vos honoraires FEDPAWA et les frais administratifs officiels " +
      "(notaire, enregistrement, taxes, timbres) avant tout engagement.",
    criteresTitle: "Ce qui oriente votre devis",
    suite: [
      "Votre demande a été enregistrée par notre équipe.",
      "Un conseiller prépare un devis détaillé : honoraires FEDPAWA + frais administratifs estimés.",
      "Vous recevez votre devis et validez ensemble la suite de votre dossier.",
    ],
    cta: "Solliciter mon devis personnalisé",
    ctaRetour: "Revoir mes réponses",
    note:
      "Le devis est gratuit et sans engagement. Aucun paiement en ligne n'est " +
      "requis à cette étape.",
  },
  en: {
    kicker: "Custom quote",
    title: (s) => `Your ${s.toLowerCase()} calls for a tailored quote`,
    lead:
      "Based on your requirements, your file does not fall under a fixed fee: " +
      "a personalised quote is the right way forward. Our advisors will price " +
      "your FEDPAWA fees and the official administrative costs (notary, " +
      "registration, taxes, stamps) precisely before any commitment.",
    criteresTitle: "What shapes your quote",
    suite: [
      "Your request has been recorded by our team.",
      "An advisor prepares a detailed quote: FEDPAWA fees + estimated administrative costs.",
      "You receive your quote and confirm the next steps together.",
    ],
    cta: "Request my personalised quote",
    ctaRetour: "Review my answers",
    note:
      "The quote is free and non-binding. No online payment is required at " +
      "this stage.",
  },
};

export default function DevisPersonnalise({ locale = "fr" }: { locale?: Locale }) {
  const t = TEXTS[locale];
  const routes = routesFor(locale);
  const [ctx, setCtx] = useState<DevisContexte | null>(null);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(DEVIS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as DevisContexte;
        // Contexte périmé (> 2 h) : on garde seulement le service.
        if (parsed.at && Date.now() - parsed.at > 2 * 60 * 60 * 1000) {
          setCtx({ service: parsed.service, serviceId: parsed.serviceId, criteres: [] });
        } else {
          setCtx(parsed);
        }
      } else {
        const svc = new URLSearchParams(window.location.search).get("service") ?? "";
        setCtx({ service: SERVICE_NOMS[svc] ?? "", serviceId: svc, criteres: [] });
      }
    } catch {
      setCtx(null);
    }
  }, []);

  const nomsServices = SERVICE_NOMS[locale];
  const nomService = ctx?.service || nomsServices[ctx?.serviceId ?? ""] || (locale === "fr" ? "demande" : "request");
  const espaceHref =
    (locale === "en" ? "/en" : "") +
    `/espace-client?tab=support&mode=devis&service=${encodeURIComponent(ctx?.serviceId ?? "")}`;

  return (
    <section className="page-hero" style={{ minHeight: "72vh" }}>
      <div className="container">
        <div className="hero-content" style={{ maxWidth: 860 }}>
          <div className="hero-badge">{t.kicker}</div>
          <h1>{t.title(nomService)}</h1>
          <p className="subtitle" style={{ maxWidth: "64ch" }}>{t.lead}</p>

          {ctx && ctx.criteres.length > 0 && (
            <div
              style={{
                background: "var(--color-bg-main, #fff)",
                border: "1px solid var(--color-border, #e3e0d7)",
                borderRadius: 12,
                padding: "20px 22px",
                margin: "22px 0 8px",
                boxShadow: "0 12px 32px rgba(7, 14, 29, 0.08)",
              }}
            >
              <h2 style={{ fontSize: "1rem", margin: "0 0 12px" }}>{t.criteresTitle}</h2>
              <ul style={{ margin: 0, paddingLeft: 20, display: "grid", gap: 8 }}>
                {ctx.criteres.map((c) => (
                  <li key={c} style={{ lineHeight: 1.55 }}>{c}</li>
                ))}
              </ul>
            </div>
          )}

          <ol style={{ display: "grid", gap: 10, margin: "22px 0 6px", paddingInlineStart: 22 }}>
            {t.suite.map((s, i) => (
              <li key={i} style={{ lineHeight: 1.6 }}>{s}</li>
            ))}
          </ol>

          <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginTop: 26 }}>
            <Link className="btn btn-gold" href={espaceHref}>
              {t.cta}
            </Link>
            <a
              className="btn btn-outline"
              href={routes.contact}
            >
              {locale === "fr" ? "Parler à un conseiller" : "Talk to an advisor"}
            </a>
          </div>

          <p style={{ fontSize: "0.82rem", color: "var(--color-text-muted)", marginTop: 18 }}>
            {t.ctaRetour}{" "}
            <a href="javascript:history.back()" style={{ textDecoration: "underline" }}>
              {locale === "fr" ? "retour au formulaire" : "back to the form"}
            </a>
            . {t.note}
          </p>
        </div>
      </div>
    </section>
  );
}
