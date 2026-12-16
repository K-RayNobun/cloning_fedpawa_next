# CHAPITRE 4 — Étude complète des composants, fichier par fichier

Base factuelle (16/12/2026) : `git ls-tree -r --name-only <branche> components/` puis
comparaison octet à octet et numstat. gemini = 149 fichiers, alt-prod = 141, **121 communs
dont 31 différents**, 28 gemini-only, 20 alt-only.

## 4.1 Les 28 fichiers gemini-only — verdict individuel, un à un

| # | Fichier | Nature (vérifiée) | Verdict |
|---|---|---|---|
| 1 | `souscription-domiciliation/PaiementDynamiqueClient.tsx` (+346, `daa8fa8`) | Client de la page paiement `[token]` : facture (montant/pack), formulaire Mobile Money, états succès/erreur, thème du site | **AJOUT A2** |
| 2 | `souscription-generique/GeneriqueGuarded.tsx` (+65, `c45ac12`) | Garde d'authentification des 5 formulaires génériques FR (fetch `/me`, redirection phase 2 avec service dynamique) | **AJOUT A3** |
| 3 | `Newsletter.tsx` | Composant du merge-base retiré par alt-prod (F16–F18) ; **aucun endpoint** dans les 128 routes API (chap. 6) | **NE PAS COPIER** (D7) |
| 4–8 | `test/{FormulaireVarianteA,MailComposeVariants,VariantA,VariantB,VariantC,VariantD}.tsx` (5) | Composants de test A/B | **NE PAS COPIER** (D8) |
| 9–11 | `SouscriptionNouveauFlux.tsx.bak`, `.tmp`, `GeneriqueFormulaire.adapter.bak` (3) | Artefacts d'édition | **NE JAMAIS COPIER** |
| 12 | `profils/ProfilePage.tsx` | Détail profil de l'ancienne vitrine `[slug]` | **NE PAS COPIER** — remplacé par `pages/ProfilView.tsx` alt |
| 13 | `profils/ProfileSelector.tsx` | Sélecteur ancienne vitrine | **NE PAS COPIER** |
| 14 | `ProfileSelector.tsx` (racine) | Sélecteur dupliqué, ancienne vitrine | **NE PAS COPIER** |
| 15–21 | `ComparisonTable.tsx`, `ContactForm.tsx`, `CtaBand.tsx`, `LinksRow.tsx`, `ObstaclePairs.tsx`, `ProofBand.tsx`, `SectionHeader.tsx` (7) | Kit vitrine PROD supprimé par alt-prod P4 | **NE PAS COPIER** — remplacés par `components/site/*` et les Views ; contre-vérification d'imports obligatoire (§4.4) |
| 22–27 | `ui/{Breadcrumb,BreadcrumbJsonLd,BreadcrumbList,CTA,Hero,index}` (6) | Kit UI PROD supprimé par alt-prod P4 | **NE PAS COPIER** — remplacé par `components/ui.tsx` ; idem §4.4 |
| 28 | `TrustLogos.tsx` | Présent des deux côtés mais **identique** (hors des 31 différents) — listé ici pour mémoire seulement | Sans objet |

Contre-vérification exécutée : après purge des pages `[slug]`/test (chap. 3), les seuls
importeurs restants de ces composants gemini-only sont eux-mêmes des fichiers purgés.

## 4.2 Les 20 fichiers alt-only — socle, tous conservés

`BeforeAfterSlider.tsx`, `CompareToggle.tsx`, `JourneyPlayer.tsx`, `ProcessStepper.tsx`,
`ProfileQuiz.tsx`, `QuoteCalculator.tsx`, `Reveal.tsx`, `TableOfContents.tsx`,
`TestimonialsCarousel.tsx`, `pages/{FaqView,NosServicesView,ProfilView,ProfilsHubView,
TemoignagesView}.tsx` (5), `site/{BackToTop,ContactForm,ContactModal,PromoBanner,icons.tsx}.tsx`
(5), `ui.tsx`, `PageLoader.tsx` (utilisé par les `Guarded.tsx` F21).

Aucun de ces fichiers n'est importé par les fichiers gemini réinjectés (vérifié : les
imports de `SouscriptionNouveauFlux.tsx`, `GeneriqueFormulaire.tsx`, `PaiementDynamiqueClient.tsx`
ne référencent que `lib/*`, `components/verification/*`, `./OpenSignCanvas`, `../../lib/{audit,
pdf-signature}` — cf. chap. 7). Donc aucun conflit de dépendance : le socle alt et les
ajouts gemini sont disjoint au niveau imports.

## 4.3 Les 31 fichiers communs différents — nature exacte et verdict, un à un

Répartition mesurée : **4 modifiés par les deux branches** (FUSION), **2 modifiés par gemini
seul** (PRISE), **25 modifiés par alt-prod seul** (SOCLE).

### 4.3.a FUSION — modifiés par les deux (chap. 7 C1–C6)

| Fichier | base→gemini | base→alt | Nature des deux changements |
|---|---|---|---|
| `authentification/Auth.tsx` | +5/−2 | +6/−12 | gemini : `method="dialog"` ×2 (fuite GET mot de passe). alt : −4 `console.log [AUTH][loader]` + a11y `<a href="#">` → `<button type="button">` ×2. **Hunks orthogonaux** |
| `souscription-domiciliation/SouscriptionNouveauFlux.tsx` | +378/−29 | −19 | gemini : feature virement complète (2.c, montant, polling 10 s/15 s, reprise d'état). alt : purge `console.log [BLOCAGE 8A/8B/8C]`. gemini conserve 3 `console.log` → purge à appliquer après ré-injection |
| `souscription-generique/GeneriqueFormulaire.tsx` | +61/−35 | +34/−82 | gemini : `validateFile` module, pack `?pack=` présélectionné + prioritaire sur brouillon, « FCFA FCFA », « Adresse : ». alt : F27 `validateFile` module (→ **convergence : implémentations identiques octet pour octet**), purge `console.log [DRAFT]` (~12), garde TS `(spec.gammes?.length ?? 0)`, prop `onReject` sur `DropzoneGen` |
| `souscription-generique/specs/domiciliation.json` | +516/−45 | +1/−1 | gemini : catalogue 6 packs aligné nouveau flux. alt : placeholder téléphone `+237 6XX XXX XXX` → `+237 6XX XX XX XX`. **Catalogue gemini + placeholder alt** (C6) |

### 4.3.b PRISE — gemini seul (alt au merge-base)

| Fichier | base→gemini | Fix porté | Verdict |
|---|---|---|---|
| `espace-admin/virements/VirementsList.tsx` | +25/−49 (`a2e1115`) | `apiAuthGet`/`apiAuthPost` (sinon 401, liste jamais chargée), `preuveUrl` calculé (boucle React), boutons authentifiés | **PRISE B2** |
| `souscription-domiciliation/OpenSignCanvas.tsx` | +6/−1 (`daa8fa8`) | `setHasSignature(true)` au tracé (boutons signature sinon désactivés à jamais) | **PRISE B3** |

### 4.3.c SOCLE — alt-prod seul (gemini au merge-base), les 25, un à un

| Fichier | Numstat gem↔alt | Nature alt vérifiée |
|---|---|---|
| `Accordion.tsx` | 2/2 | Habillage F (classes thème) |
| `Counter.tsx` | 37/51 | **P6** : accepte `value` numérique (`Number`, suffixe/prefixe) — corrige le prerender `/profils/*` (l'ancien `parseInt(value.replace(...))` crachait NaN) |
| `FaqExplorer.tsx` | 6/33 | Purge/habillage F (lignes mortes retirées) |
| `ServicesExplorer.tsx` | 28/37 | Habillage F + filtres services dédiés (`fd85be5`) |
| `TestimonialsExplorer.tsx` | 10/19 | Habillage F |
| `Timeline.tsx` | 4/2 | Habillage F (reveal unifié) |
| `contrats/Contrats.tsx` | 4/4 | **Liens centralisés** : `href` ternaire FR/EN → `souscriptionHref(locale, "contrats")` (`fd85be5`) |
| `creation-entreprise/Creation.tsx` | 3/3 | idem (`souscriptionHref(locale, "creation")`) |
| `domiciliation/Domiciliation.tsx` | 3/3 | idem + lien `?pack=` EN vers miroir EN |
| `fiscalite/Fiscalite.tsx` | 4/4 | idem (`souscriptionHref(locale, "fiscalite")`) |
| `oapi/Oapi.tsx` | 5/5 | idem (`souscriptionHref(locale, "oapi")`) |
| `dashboard/useUserPageGuard.ts` | 5/6 | **F21** : état `"error"` ajouté (`UserGuardStatus` 3 → 4 valeurs) au lieu de refuser l'accès silencieusement |
| `icons.tsx` | 34/3 | Registre d'icônes étendu (P3/F) |
| `index/Home.tsx` | 91/121 | P4 + UI live : import TrustLogos, bandeau preuves FR uniquement (règle « jamais inventer » la traduction), hero unifié, section « La différence » |
| `mot-de-passe-oublie/PasswordReset.tsx` | 6/7 | a11y `<button type="button">` (`8bad5ae`) |
| `seo/jsonld.tsx` | 12/12 | URLs services sans `.php` (P6) |
| `site/Footer.tsx` | 121/54 | Refonte ALT P3 + bandeau défilant TV (`6a09e04`) |
| `site/Header.tsx` | 191/195 | Refonte ALT P3/F : logo réel, header scrolled, dropdown Profils, tiroir mobile, 1024 px (`721b4ea`, `5ada672`, `4ca311f`) |
| `site/NavLinks.tsx` | 126/108 | Refonte ALT P3/F : menu ALT, positions absolues |
| `souscription-domiciliation/Guarded.tsx` | 18/0 | **F21** : `PageLoader` pendant `checking`, écran « service momentanément indisponible » sur `error`, `null` sur `denied` |
| `tunnel-souscription/Guarded.tsx` | 18/0 | idem F21 |
| `specs/conseil-fiscal.json` | 1/1 | placeholder téléphone `+237 6XX XX XX XX` |
| `specs/contrats.json` | 1/1 | idem |
| `specs/creation-entreprise.json` | 1/1 | idem |
| `specs/oapi.json` | 1/1 | idem |

**Point vérifié qui ferme une inquiétude du chap. 1** : les 4 specs secondaires alt-prod ne
touchent que le placeholder téléphone — **aucun pack renommé**. En revanche, leurs packs
(`starter`/`pro` pour conseil-fiscal, cf. §4.5) posent une question **serveur** indépendante
de la fusion, consignée comme point ouvert O5 (chap. 9).

**Point de coexistence des gardes** : après fusion, deux systèmes de garde coexistent —
`Guarded.tsx` (alt, F21, utilisé par `souscription-domiciliation/page.tsx` et
`tunnel-souscription/page.tsx`) et `GeneriqueGuarded.tsx` (gemini, utilisé par les 5 pages
`souscription/*` FR). Ils ne sont **pas** en cascade (imports distincts, aucune page n'importe
les deux). Aucune double redirection attendue ; vérifier en recette (chap. 9, R14) que les
mirroirs EN (sans garde) ne créent pas de boucle de redirection avec les FR gardées.

## 4.4 Contre-vérification d'imports (obligatoire après purge)

Après ré-injection gemini + purges, exécuter dans la branche cible :

```
grep -rn "from \"@/components/ui\"\|from \"@/components/Newsletter\"\|from \"@/components/ContactForm\"\|from \"@/components/profils/\|from \"@/components/test/" app/ components/ --include="*.tsx" --include="*.ts"
```

Attendu : **0 résultat**. Deux cas si un résultat apparaît :
1. l'importeur est lui-même purgé → normal, purger l'importeur ;
2. l'importeur est conservé → réécrire vers l'équivalent alt (`components/ui.tsx`,
   `components/site/ContactForm.tsx`, `components/pages/ProfilView.tsx`) **ou** recopier le
   composant manquant (décision dans le message de commit).

Vérification inverse (socle alt intact) :

```
grep -rn "components/pages/\|components/site/\|from \"@/components/ui.tsx\"\|from \"@/components/ui\"" app/ components/ | wc -l   # > 0 attendu
```

## 4.5 Table de décision composants

| Origine | Nombre | Action |
|---|---|---|
| alt-prod (socle) | 141 | Garder tous |
| gemini — ajouts | 2 | Copier `PaiementDynamiqueClient.tsx`, `GeneriqueGuarded.tsx` |
| gemini — prises | 2 | Copier `VirementsList.tsx`, `OpenSignCanvas.tsx` |
| gemini/alt — fusions | 4 | `Auth.tsx`, `SouscriptionNouveauFlux.tsx`, `GeneriqueFormulaire.tsx`, `specs/domiciliation.json` (chap. 7 C2–C6) |
| gemini — rejetés | 27 | Ne jamais copier (§4.1) |
| Contre-vérifs | 2 greps | §4.4 |
