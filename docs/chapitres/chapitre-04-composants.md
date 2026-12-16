# CHAPITRE 4 — Composants : différentiel et arbitrages

Base factuelle : `git ls-tree -r --name-only <branche> components/` + `comm` + `git diff --quiet`
par fichier commun (16/12/2026). gemini = 149 fichiers, alt-prod = 141, **121 communs dont 31
différents**.

## 4.1 Fichiers présents uniquement dans gemini_on_test (27) — arbiter un par un

| Fichier | Nature | Arbitrage |
|---|---|---|
| `components/souscription-domiciliation/PaiementDynamiqueClient.tsx` | Client de la page paiement `[token]` (facture, Mobile Money, états succès/erreur) | **AJOUT (copier)** — dépendance directe de D4 |
| `components/souscription-generique/GeneriqueGuarded.tsx` | Garde d'authentification des formulaires génériques (`c45ac12`) | **AJOUT (copier)** |
| `components/Newsletter.tsx` | Newsletter du merge-base `ea10a3a`, retirée par alt-prod (F16–F18), **aucun endpoint API** (chap. 6) | **NE PAS COPIER** (D7) |
| `components/test/FormulaireVarianteA.tsx`, `MailComposeVariants.tsx`, `VariantA/B/C/D.tsx` (5) | Composants de test | **NE PAS COPIER** (D8) |
| `components/souscription-domiciliation/SouscriptionNouveauFlux.tsx.bak` / `.tmp`, `components/souscription-generique/GeneriqueFormulaire.adapter.bak` (3) | Artefacts | **NE PAS COPIER** |
| `components/profils/ProfilePage.tsx`, `components/profils/ProfileSelector.tsx`, `components/ProfileSelector.tsx` | Ancienne vitrine profils (routes `[slug]` purgées) | **NE PAS COPIER** — alt-prod fournit `pages/ProfilView.tsx` + route `[profil]` |
| `components/ComparisonTable.tsx`, `ContactForm.tsx`, `CtaBand.tsx`, `LinksRow.tsx`, `ObstaclePairs.tsx`, `ProofBand.tsx`, `SectionHeader.tsx` | Kit vitrine PROD supprimé par alt-prod P4 (« suppression kit UI PROD et pages vitrine PROD ») | **NE PAS COPIER** — sauf dépendance prouvée (vérifier imports après purge, cf. §4.4) |
| `components/ui/Breadcrumb.tsx`, `BreadcrumbJsonLd.tsx`, `BreadcrumbList.tsx`, `CTA.tsx`, `Hero.tsx`, `index.ts` | Kit UI PROD supprimé par alt-prod P4, remplacé par `components/ui.tsx` | **NE PAS COPIER** — idem §4.4 |

## 4.2 Fichiers présents uniquement dans feat/alt-prod (20) — socle

`BeforeAfterSlider.tsx`, `CompareToggle.tsx`, `JourneyPlayer.tsx`, `ProcessStepper.tsx`,
`ProfileQuiz.tsx`, `QuoteCalculator.tsx`, `Reveal.tsx`, `TableOfContents.tsx`,
`TestimonialsCarousel.tsx`, `pages/{FaqView,NosServicesView,ProfilView,ProfilsHubView,
TemoignagesView}.tsx`, `site/{BackToTop,ContactForm,ContactModal,PromoBanner,icons.tsx}.tsx`,
`ui.tsx`. → **Tous conservés** (socle structurel, P3–P4 + série F).

## 4.3 Les 31 fichiers communs qui diffèrent — classification exacte

Décomposition vérifiée (31 = 4 conflits + 2 prises + 25 alt-seul) :

**Conflits (gemini ET alt-prod ont modifié depuis `ea10a3a`) — FUSION chapitre 7 :**
1. `components/authentification/Auth.tsx`
2. `components/souscription-domiciliation/SouscriptionNouveauFlux.tsx`
3. `components/souscription-generique/GeneriqueFormulaire.tsx`
4. `components/souscription-generique/specs/domiciliation.json`

**Prises (gemini a modifié, alt-prod est resté au merge-base) — copier gemini :**
5. `components/espace-admin/virements/VirementsList.tsx` (fixes Bearer + boucle React,
   `a2e1115`)
6. `components/souscription-domiciliation/OpenSignCanvas.tsx` (fix `hasSignature`,
   `daa8fa8`)

**Modifiés par alt-prod seul (gemini = merge-base) — prendre alt-prod, aucune action :**
`Accordion.tsx`, `Counter.tsx` (fix prerender P6), `FaqExplorer.tsx`,
`ServicesExplorer.tsx`, `TestimonialsExplorer.tsx`, `Timeline.tsx`,
`contrats/Contrats.tsx`, `creation-entreprise/Creation.tsx`,
`dashboard/useUserPageGuard.ts`, `domiciliation/Domiciliation.tsx`,
`fiscalite/Fiscalite.tsx`, `icons.tsx`, `index/Home.tsx`,
`mot-de-passe-oublie/PasswordReset.tsx`, `oapi/Oapi.tsx`, `seo/jsonld.tsx`,
`site/Footer.tsx`, `site/Header.tsx`, `site/NavLinks.tsx`,
`souscription-domiciliation/Guarded.tsx`, `tunnel-souscription/Guarded.tsx`,
`specs/{conseil-fiscal,contrats,creation-entreprise,oapi}.json`.

**Point d'attention — les 4 specs JSON secondaires** (`conseil-fiscal`, `contrats`,
`creation-entreprise`, `oapi`) : modifiés par alt-prod seul. Le catalogue gemini
essential/business/premium a été corrigé **uniquement** dans `domiciliation.json`.
Vérifier en fusion (chap. 7, étape 5) qu'aucune de ces 4 specs alt-prod ne référence
basic/pro/premium ; si oui, corriger leurs prix vers le catalogue serveur (25 000/45 000/
70 000 et 50 000/110 000/175 000 FCFA) — sinon dossiers à 0 FCFA sur ces parcours.

**Point d'attention — les deux `Guarded.tsx`** (`souscription-domiciliation/` et
`tunnel-souscription/`) : modifiés par alt-prod seul. La garde générique de gemini
(`GeneriqueGuarded.tsx`, ajout) est un composant **distinct** : copier l'ajout ne
conflitte pas, mais vérifier en recette que les deux systèmes de garde coexistent sans
double redirection (une seule redirection phase 2 attendue).

## 4.4 Contre-vérification d'imports (obligatoire après purge)

Après avoir purgé les composants gemini-only du §4.1, exécuter dans la branche cible :

```
grep -rn "from \"@/components/ui\"\|from \"@/components/Newsletter\"\|from \"@/components/ContactForm\"\|from \"@/components/profils/" app/ components/ --include="*.tsx" --include="*.ts"
```

Tout import résiduel vers un composant purgé = lien cassé au build. Deux cas :
1. l'importeur est lui-même une page/composant purgé → normal, purger l'importeur ;
2. l'importeur est un fichier conservé → soit réécrire vers l'équivalent alt-prod
   (`components/ui.tsx`, `components/site/ContactForm.tsx`, `components/pages/ProfilView.tsx`),
   soit recopier le composant gemini manquant (décision documentée dans le commit).

## 4.5 Table de décision composants

| Origine | Fichiers | Action |
|---|---|---|
| alt-prod | 141 (dont 20 exclusifs) | Garder tous |
| gemini — ajouts fonctionnels | `PaiementDynamiqueClient.tsx`, `GeneriqueGuarded.tsx` | Copier |
| gemini — prises | `VirementsList.tsx`, `OpenSignCanvas.tsx` | Copier depuis gemini |
| gemini — fusions | `Auth.tsx`, `SouscriptionNouveauFlux.tsx`, `GeneriqueFormulaire.tsx`, `domiciliation.json` | Fusion manuelle (chap. 7) |
| gemini — rejetés | 21 fichiers (Newsletter, test ×5, `.bak`/`.tmp` ×3, profils ×3, kit vitrine ×7, kit ui ×6… dont certains listés au §4.1) | Ne pas copier |
