"use client";

// ============================================================================
// FEDPAWA — Extraits de la Grille Tarifaire Officielle (GRILLE FEDPAWA.pdf)
// pour les pages vitrine. Données issues de la SOURCE UNIQUE lib/tarifs.ts :
// toute mise à jour de prix se fait là-bas, jamais ici.
// ============================================================================

import { fmtTarifFCFA } from "@/lib/tarifs";

function Th({ children }: { children: React.ReactNode }) {
  return (
    <th
      style={{
        padding: "10px 12px",
        textAlign: "left",
        fontSize: "0.78rem",
        letterSpacing: "0.04em",
        textTransform: "uppercase",
        color: "var(--color-text-muted)",
        borderBottom: "2px solid var(--color-primary)",
        whiteSpace: "nowrap",
      }}
    >
      {children}
    </th>
  );
}

function Td({ children, strong }: { children: React.ReactNode; strong?: boolean }) {
  return (
    <td
      style={{
        padding: "10px 12px",
        fontSize: "0.88rem",
        borderBottom: "1px solid var(--color-border)",
        fontWeight: strong ? 700 : 400,
      }}
    >
      {children}
    </td>
  );
}

function Cadre({ children, titre }: { children: React.ReactNode; titre: string }) {
  return (
    <div
      className="grille-officielle"
      style={{
        background: "var(--color-bg-main)",
        border: "1px solid var(--color-border)",
        borderRadius: 12,
        padding: "18px 6px 10px",
        margin: "26px 0 10px",
        overflowX: "auto",
        boxShadow: "var(--shadow-card, 0 8px 24px rgba(7,14,29,0.06))",
      }}
    >
      <p
        style={{
          margin: "0 12px 6px",
          fontSize: "0.72rem",
          fontWeight: 700,
          letterSpacing: "0.16em",
          textTransform: "uppercase",
          color: "var(--color-primary)",
        }}
      >
        {titre}
      </p>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>{children}</table>
    </div>
  );
}

/** Fiscalité : barème IGS en 10 classes + Régime du Réel. */
export function GrilleIgs() {
  return (
    <Cadre titre="Barème IGS officiel (art. C40 LPF) — 10 classes">
      <thead>
        <tr>
          <Th>Classe</Th>
          <Th>Chiffre d&apos;affaires annuel HT</Th>
          <Th>Tarif IGS annuel (DGI)</Th>
          <Th>Honoraires FEDPAWA / mois</Th>
        </tr>
      </thead>
      <tbody>
        {GRILLE_IGS_ROWS.map((r) => (
          <tr key={r[0]}>
            <Td strong>{r[0]}</Td>
            <Td>{r[1]}</Td>
            <Td>{r[2]}</Td>
            <Td>{r[3]}</Td>
          </tr>
        ))}
        <tr style={{ background: "var(--color-bg-alt)" }}>
          <Td strong>Régime du Réel</Td>
          <Td>50 000 000 FCFA et plus</Td>
          <Td>IS / TVA / Patente</Td>
          <Td strong>Sur devis personnalisé</Td>
        </tr>
      </tbody>
    </Cadre>
  );
}

const GRILLE_IGS_ROWS: string[][] = [
  ["Classe 1", "moins de 500 000 FCFA", "20 000 FCFA", "35 000 FCFA"],
  ["Classe 2", "500 000 – 999 999 FCFA", "30 000 FCFA", "35 000 FCFA"],
  ["Classe 3", "1 000 000 – 1 499 999 FCFA", "40 000 FCFA", "35 000 FCFA"],
  ["Classe 4", "1 500 000 – 1 999 999 FCFA", "50 000 FCFA", "35 000 FCFA"],
  ["Classe 5", "2 000 000 – 2 499 999 FCFA", "60 000 FCFA", "35 000 FCFA"],
  ["Classe 6", "2 500 000 – 4 999 999 FCFA", "150 000 FCFA", "35 000 FCFA"],
  ["Classe 7", "5 000 000 – 9 999 999 FCFA", "300 000 FCFA", "35 000 FCFA"],
  ["Classe 8", "10 000 000 – 19 999 999 FCFA", "500 000 FCFA", "50 000 FCFA"],
  ["Classe 9", "20 000 000 – 29 999 999 FCFA", "1 000 000 FCFA", "50 000 FCFA"],
  ["Classe 10", "30 000 000 – 49 999 999 FCFA", "2 000 000 FCFA", "75 000 FCFA"],
];

/** OAPI : frais administratifs officiels + honoraires par type de titre. */
export function GrilleOapi() {
  return (
    <Cadre titre="Taxes officielles OAPI & honoraires par type de titre">
      <thead>
        <tr>
          <Th>Titre / Prestation</Th>
          <Th>Frais administratifs OAPI</Th>
          <Th>Honoraires FEDPAWA</Th>
        </tr>
      </thead>
      <tbody>
        {TARIFS_OAPI_ROWS.map((r) => (
          <tr key={r[0]}>
            <Td strong>{r[0]}</Td>
            <Td>{r[1]}</Td>
            <Td>{r[2]}</Td>
          </tr>
        ))}
      </tbody>
    </Cadre>
  );
}

const TARIFS_OAPI_ROWS: string[][] = [
  ["Inventions (brevets)", "Sur devis", "Sur devis personnalisé"],
  ["Modèles d'utilité", "115 000 FCFA", "200 000 FCFA"],
  ["Marques (1re classe)", "350 000 FCFA (+ 75 000 FCFA / classe supp.)", "350 000 FCFA"],
  ["Nom commercial", "60 000 FCFA", "200 000 FCFA"],
  ["Droits d'auteur (logiciels & applications)", "50 000 FCFA", "360 000 FCFA"],
  ["Dessins et modèles esthétiques", "30 000 FCFA", "200 000 FCFA"],
  ["Indications géographiques", "150 000 FCFA", "300 000 FCFA"],
  ["Obtentions végétales", "250 000 FCFA", "500 000 FCFA"],
];

/** Contrats : forfaits actes standards + complexes + audits. */
export function GrilleContrats() {
  return (
    <>
      <Cadre titre="Forfaits actes standards — 50 000 à 150 000 FCFA">
        <tbody>
          {CONTRATS_STANDARD.map(([acte, prix]) => (
            <tr key={acte}>
              <Td>{acte}</Td>
              <Td strong>{prix}</Td>
            </tr>
          ))}
        </tbody>
      </Cadre>
      <Cadre titre="Forfaits actes complexes — 220 000 à 500 000 FCFA">
        <tbody>
          {CONTRATS_COMPLEXE.map(([acte, prix]) => (
            <tr key={acte}>
              <Td>{acte}</Td>
              <Td strong>{prix}</Td>
            </tr>
          ))}
        </tbody>
      </Cadre>
      <p style={{ fontSize: "0.85rem", color: "var(--color-text-muted)", margin: "10px 0 26px" }}>
        <em>
          Audits juridiques de tiers (propriété intellectuelle, conformité OHADA, audit social,
          audit contractuel, due diligence) : sur devis personnalisé.
        </em>
      </p>
    </>
  );
}

const CONTRATS_STANDARD: string[][] = [
  ["Engagement de garantie / cautionnement simple", "50 000 FCFA"],
  ["Contrat de mandat / procuration", "50 000 FCFA"],
  ["Avenant simple à un contrat existant", "60 000 FCFA"],
  ["Accord de confidentialité (NDA)", "65 000 FCFA"],
  ["Contrat de travail (CDD / CDI / essai)", "85 000 FCFA"],
  ["Contrat de prestation de services simple", "100 000 FCFA"],
  ["Conditions Générales de Vente / d'Utilisation (CGV / CGU)", "135 000 FCFA"],
  ["Bail commercial ou d'habitation standard", "150 000 FCFA"],
];

const CONTRATS_COMPLEXE: string[][] = [
  ["Contrat de location-gérance / mise à disposition de flotte", "220 000 FCFA"],
  ["Contrat de sous-traitance / marché de travaux", "250 000 FCFA"],
  ["Contrat informatique / licence logicielle / SLA", "300 000 FCFA"],
  ["Contrat de distribution, franchise ou agence commerciale", "350 000 FCFA"],
  ["Cession de fonds de commerce / parts sociales (hors notaire)", "420 000 FCFA"],
  ["Contrat de partenariat / joint-venture / consortium", "450 000 FCFA"],
  ["Pacte d'associés / convention d'actionnaires", "500 000 FCFA"],
];

/** Création d'entreprise : forfaits + frais administratifs & timbres. */
export function GrilleCreation() {
  return (
    <Cadre titre="Création d'entreprise — honoraires & frais officiels">
      <thead>
        <tr>
          <Th>Forme / Seuil de capital</Th>
          <Th>Modalité juridique</Th>
          <Th>Frais administratifs &amp; timbres</Th>
          <Th>Honoraires FEDPAWA</Th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <Td strong>SARL pluripersonnelle (capital ≤ 1 000 000 FCFA)</Td>
          <Td>Acte sous seing privé (notaire facultatif)</Td>
          <Td>110 000 FCFA + timbres (min. 20 000 FCFA)</Td>
          <Td strong>{fmtTarifFCFA(100000)}</Td>
        </tr>
        <tr>
          <Td strong>SARLU</Td>
          <Td>Acte sous seing privé (notaire facultatif)</Td>
          <Td>110 000 FCFA + timbres (min. 20 000 FCFA)</Td>
          <Td strong>{fmtTarifFCFA(100000)}</Td>
        </tr>
        <tr>
          <Td strong>SARL — capital strictement &gt; 1 000 000 FCFA</Td>
          <Td>Acte notarié obligatoire</Td>
          <Td>Selon barème notarial &amp; enregistrement</Td>
          <Td strong>Sur devis personnalisé</Td>
        </tr>
        <tr>
          <Td strong>SA, SAS ou création volontaire chez le notaire</Td>
          <Td>Acte notarié</Td>
          <Td>Selon barème notarial &amp; enregistrement</Td>
          <Td strong>Sur devis personnalisé</Td>
        </tr>
        <tr>
          <Td strong>Restructuration &amp; transformations</Td>
          <Td>Sous seing privé ou notarié (selon l&apos;opération)</Td>
          <Td>Selon la nature de l&apos;opération</Td>
          <Td strong>Sur devis personnalisé</Td>
        </tr>
        <tr>
          <Td strong>Autres formes (Établissement, GIE, Succursale…)</Td>
          <Td>Selon la forme</Td>
          <Td>Selon la nature de l&apos;opération</Td>
          <Td strong>Sur devis personnalisé</Td>
        </tr>
      </tbody>
    </Cadre>
  );
}
