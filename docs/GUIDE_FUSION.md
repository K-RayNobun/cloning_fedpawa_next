# GUIDE TECHNIQUE & PLAN DE FUSION FEDPAWA — SINGLE SOURCE OF TRUTH (v3, étude par zones approfondie)

> Branche cible à construire : `fusion/gemini-alt` (nom de travail) — socle structurel `feat/alt-prod`
> + ré-injection fonctionnelle `gemini_on_test`, fichier par fichier.
> Sources intouchables : `gemini_on_test`, `feat/alt-prod` (aucun commit, aucun reset).
> Rédacteur : audit exécuté directement dans les clones locaux le 16/12/2026.
> Ce guide REMPLACE l'audit externe « Guide Technique & Plan de Fusion » du 15/12/2026
> sur le point D9 (corruption `[m`), réfuté par inspection d'octets (voir §1.8).
> **v3** : étude approfondie par zone/page/composant — 55 pages communes caractérisées
> une à une (chap. 3), 31 composants communs avec nature exacte des écarts et 27
> gemini-only verdictés (chap. 4), hunks concrets pour les 6 fusions (chap. 7),
> contrats API route par route avec preuves par lignes de code backend (chap. 6),
> 20 scénarios de recette et 2 nouveaux points ouverts O5/O6 (chap. 9).

---

## CHAPITRE 1 — Vue d'ensemble, méthode d'audit, cartographie des dépôts et stratégie de branche cible

### 1.1 Objet et destinataires

Ce document spécifie, preuve par preuve, comment construire une **nouvelle branche frontend**
combinant :

- la **richesse structurelle, éditoriale et visuelle** de `feat/alt-prod` (thème navy/or,
  navigation, contenu externalisé `content/`, i18n EN élargie, sitemap, purges) ;
- la **solidité fonctionnelle** de `gemini_on_test` (parcours de souscription domiciliation,
  paiement e-mail dynamique, virement bancaire client + admin, signature OpenSign, gardes
  d'authentification, CSP).

Destinataires : un développeur ou agent d'exécution **sans contexte préalable**. Chaque
arbitrage est justifié par un fait vérifiable (hash de commit, chemin de fichier, diff).
Chapitres opérationnels : 7 (quoi), 8 (comment), 9 (comment valider). Chapitres 2–6 : base
factuelle. Annexes : inventaires bruts.

### 1.2 Méthode d'audit (reproductible)

Commandes réellement exécutées dans le clone `frontend-next` (remote
`github.com/K-RayNobun/cloning_fedpawa_next`) le 16/12/2026, après `git fetch origin --prune` :

- `git merge-base origin/gemini_on_test origin/feat/alt-prod` → point de divergence ;
- `git diff --stat <base>..<branche>` et `git diff --name-only` par branche ;
- `comm -12/-23/-13` sur les sorties triées de `git diff --name-only` et
  `git ls-tree -r --name-only <branche>` (intersection / différences d'inventaires) ;
- `diff <(git show <branche>:<fichier>) <(git show <branche2>:<fichier>)` pour
  `next.config.ts`, `tsconfig.json`, `package.json` ;
- inspection d'octets via `git show <branche>:<fichier> | sed -n '<lignes>p' | tr '[' '{' | tr ']' '}'`
  pour réfuter/ confirmer une prétendue corruption syntaxique (§1.8).

Toute affirmation non vérifiable par ces commandes est marquée `[À VÉRIFIER]`.

### 1.3 Les trois cibles et leur état au 16/12/2026

| Clone local | Remote | Branche | Rôle |
|---|---|---|---|
| `frontend-next` | `cloning_fedpawa_next` | `gemini_on_test` (HEAD `25b30b2`) | Référence **fonctionnelle** : parcours souscription/paiement/virement/admin/signature testés E2E, alignés sur l'API |
| `frontend-next` | `cloning_fedpawa_next` | `feat/alt-prod` (HEAD `8bad5ae`) | Référence **structurelle** : plus de pages, contenu `content/`, thème, i18n, SEO, purges |
| `backend` | `cloned_fedpawa_api` | `gemini_on_test` | Référence **contrats serveur** : routes/payloads/statuts réellement testés. NE PAS modifier dans la fusion — la branche cible frontend doit être recettée contre cette API |

L'API Laravel (`cloned_fedpawa_api`, branche `gemini_on_test`) est hors périmètre de fusion :
aucune étape de ce guide ne modifie le dépôt backend. La recette (chap. 9) doit tourner contre
sa tête actuelle.

### 1.4 Généalogie vérifiée

- **Merge-base** : `ea10a3a` — « feat: add TrustLogos (C2) to homepage + Newsletter (C3) to
  temoignages + responsive styles ».
- Divergence mesurée : `gemini_on_test` = **11 commits propres** (18 fichiers, +1 566 / −177) ;
  `feat/alt-prod` = **34 commits propres** (196 fichiers, +12 126 / −13 116).
- Les deux frontends partagent le même remote : la fusion se fera par **copie/arbitrage de
  fichiers entre arbres de travail** (procédure chap. 8), **jamais** par `git merge` (justification
  chap. 2).
- Branches historiques présentes sur le remote (contexte généalogique, hors périmètre) :
  `feat/ui-refonte-48h`, `feat/ui-refonte-reference`, `main`, `master`, `whole-codebase`.

### 1.5 Piles techniques : jumeaux structurels

| Élément | gemini_on_test | feat/alt-prod |
|---|---|---|
| Next.js | `^16.4.6` (App Router) | `^16.4.6` (App Router) |
| React | `19.3.0` | `19.3.0` |
| tsconfig.json | **identiques** (diff nul) | **identiques** |
| scripts npm | `dev`, `build`, `start` | `dev`, `build`, `start`, **`typecheck` (`tsc --noEmit`)** |

Conséquence : aucune montée de dépendance nécessaire. Seul écart : le script `typecheck` de
`feat/alt-prod`, à reprendre tel quel (sans risque).

### 1.6 Volumétrie comparative

| Métrique | gemini_on_test | feat/alt-prod |
|---|---|---|
| Pages `app/**/page.tsx` | 88 | 94 |
| Fichiers `components/` | 149 | 141 |
| Fichiers racine `lib/` | 21 (dont `lib/content/` vide côté gemini) | 20 |
| `content/` éditorial | absent | **7 fichiers** : `faq.js`, `profiles.js`, `profilesExtended.js`, `profilesMedia.js`, `services.js`, `site.js`, `testimonials.js` |

Lecture : alt-prod externalise le contenu éditorial dans `content/` (apport exclusif) ;
gemini porte plus de composants (composants d'administration/virement + kit UI legacy).

### 1.7 Structure racine : écarts pertinents

| Entrée | gemini | alt-prod | Décision provisoire (confirmée chap. 3–5) |
|---|---|---|---|
| `content/` | absent | présent (7 fichiers) | **Prendre alt-prod** |
| `reference-theme.css` | absent | présent | **Prendre alt-prod** (thème navy/or) |
| `SUIVI.md` | absent | présent | Prendre (documentation d'exécution alt-prod) |
| `RAPPORT_CHANGEMENTS.md` | présent | absent | Prendre (documentation des fixes fonctionnels) |
| `complex.css` (racine) | présent | absent | `[À VÉRIFIER]` — arbitrage chap. 5 (probablement mort) |
| Artifacts `.bak`/`.tmp` sous `components/souscription-*/` | présents (`SouscriptionNouveauFlux.tsx.bak/.tmp`, `GeneriqueFormulaire.adapter.bak`) | purgés | **Purger** (jamais copier) |
| `components/test/` (VariantA-D, FormulaireVarianteA, MailComposeVariants) | présents | purgés | **Purger** |
| Pages de test `app/(site)/test/`, `variations/`, `qui-sommes-nous-2/3/`, `app/test-loaders/` | présentes | purgées | **Purger** (détail chap. 3) |
| `app/(site)/client/` | présent | absent | **Résolu** : `client/details/` existe des deux côtés, aucune page `client/page.tsx` n'existe nulle part (chap. 3 zone 8) |

### 1.8 CORRECTIF MAJEUR À L'AUDIT EXTERNE DU 15/12 : la « corruption `[m` » N'EXISTE PAS

L'audit externe (décision D9, point ouvert P5) affirmait une corruption syntaxique `[m`
dans 6 composants partagés (12 occurrences) et imposait une « réparation préalable bloquant ».
**Cette affirmation est fausse et doit être ignorée.** Preuve par inspection d'octets
(remplacement des crochets pour neutraliser tout artefact de rendu) :

```
$ git show origin/gemini_on_test:components/souscription-generique/GeneriqueFormulaire.tsx | sed -n '469p;671p;1389p' | tr '[' '{' | tr ']' '}'
              const src = meRef.current!{meKeyFor(key)};
        const src = meRef.current!{meKeyFor(key)};
                            onReject={(msg) => setErrors({msg})}
```

Code réel : `meRef.current![meKeyFor(key)]` et `setErrors({msg})` — **syntaxiquement valides**.
Les occurrences « `[m` » signalées par l'audit externe (`eKeyFor(key)]`, `sg])`) sont un
**artefact de son propre pipeline de sortie** (suppression de séquences ANSI, dont `[m` est un
fragment). Le même artefact apparaît dans `feat/alt-prod` (lignes 470, 637, 1315) et dans le
merge-base `ea10a3a` (lignes 438, 620, 1363) : la « corruption » prétendue précéderait la
divergence, ce qui est le signe d'un outil, pas du code.

**Conséquences opérationnelles :**
1. L'étape 1 de la procédure externe (« réparation de la corruption ») doit être **supprimée**.
   Un exécuteur qui « réparerait » `[meKeyFor(key)]` casserait du code valide.
2. Le paradoxe P5 de l'audit externe (« build OK » contradictoire) est expliqué : les builds de
   production de `gemini_on_test` ont toujours été verts pendant les sessions de tests E2E.
3. Aucune autre allégation de l'audit externe reposant sur la même chaîne d'outils ne doit être
   acceptée sans re-vérification par octets.

### 1.9 Conflits Git réels : l'intersection des changements

Intersection des ensembles `git diff --name-only` des deux branches : **6 fichiers modifiés par
les deux** (fusion manuelle inévitable) :

1. `app/(site)/souscription-domiciliation/page.tsx`
2. `app/globals.css`
3. `components/authentification/Auth.tsx`
4. `components/souscription-domiciliation/SouscriptionNouveauFlux.tsx`
5. `components/souscription-generique/GeneriqueFormulaire.tsx`
6. `components/souscription-generique/specs/domiciliation.json`

Les 12 autres fichiers touchés par gemini ne sont **pas** touchés par alt-prod :
- **Ajouts gemini (4)** : `app/(site)/souscription-nouveau-flux/paiement/[token]/page.tsx`,
  `components/souscription-domiciliation/PaiementDynamiqueClient.tsx`,
  `components/souscription-generique/GeneriqueGuarded.tsx`, `RAPPORT_CHANGEMENTS.md` ;
- **Modifiés par gemini seul (8)** : `app/(site)/souscription/{conseil-fiscal,contrats,
  creation-entreprise,domiciliation,oapi}/page.tsx`,
  `components/espace-admin/virements/VirementsList.tsx`,
  `components/souscription-domiciliation/OpenSignCanvas.tsx`, `next.config.ts`.

### 1.10 Stratégie de fusion (décisions exécutives D1–D10, révisées)

| # | Décision | Fondement vérifié |
|---|---|---|
| D1 | Socle structurel = **`feat/alt-prod`** (196 fichiers : thème, navigation, vitrine, i18n, sitemap, purges) | §1.4–1.7 |
| D2 | Ré-injection fonctionnelle = **`gemini_on_test`** : 8 prises propres + 4 ajouts + 6 fusions manuelles (§1.9) | §1.9 |
| D3 | **Interdiction du `git merge` naïf** : 6 conflits texte + pertes silencieuses dans les deux sens (prendre alt-prod entier = liens de paiement e-mail cassés + packs à 0 FCFA ; prendre gemini entier = perdre thème/i18n/SEO) | chap. 2 |
| D4 | Lien de paiement e-mail : **logique gemini** (page dynamique `paiement/[token]` + suppression des rewrites) ; alt-prod conserve les rewrites vers une route inexistante → code mort pour tout client cliquant le lien e-mail | diff `next.config.ts` §2, inventaires §3 |
| D5 | CSP `connect-src` : **toujours inclure l'origine API** (fix gemini `5e05d13`) ; alt-prod exclut localhost et bloque l'API en recette locale | diff `next.config.ts` |
| D6 | Catalogue packs : **essential/business/premium aligné sur le catalogue du NOUVEAU flux** (`SouscriptionNouveauFluxController`, 25 000/45 000/70 000 et 50 000/110 000/175 000 FCFA) ; le catalogue alt-prod (`national-basic`…) répond à l'ancien flux uniquement → pack inconnu du nouveau flux = `prixServeur() ?? 0.0` = **devis 0 FCFA** | chap. 2 §2.5-7, chap. 6 §6.4, annexe A.9 |
| D7 | Newsletter : suivre alt-prod (retrait documenté ; composant `components/Newsletter.tsx` absent d'alt-prod, présent côté gemini mais sans endpoint API) | chap. 4 |
| D8 | Purge des pages/composants de test : suivre alt-prod (§1.7) | chap. 3 |
| D9 | ~~Réparer la corruption `[m`~~ → **ANNULÉ** : corruption inexistante (artefact d'outil). Aucune réparation syntaxique préalable. | §1.8 |
| D10 | Virement bancaire (UI sous-étape 2.c, upload preuve, polling 10 s/15 s, reprise d'état, `VirementsList` admin authentifiée) : **préserver intégralement** | commits `5c8618a`, `a2e1115`, `8834ad1` |

### 1.11 Table des matières du guide (COMPLET — un commit par chapitre)

- **Chapitre 1** (le présent, `docs/GUIDE_FUSION.md`) : vue d'ensemble, méthode, cartographie,
  stratégie.
- **Chapitre 2** (`docs/chapitres/chapitre-02-commits.md`) : les 45 commits de divergence **avec
  empreinte numstat par commit** (11 gemini détaillés fichier par fichier, 34 alt-prod groupés
  par phases), convergences mesurées (`validateFile` identique octet pour octet), conflit D6
  précisé (catalogue ancien vs nouveau flux).
- **Chapitre 3** (`docs/chapitres/chapitre-03-pages.md`) : **étude page par page en 9 zones** —
  les 55 pages communes différentes caractérisées une à une (famille SEO/VUE/SIMPLE/FUSION),
  10 gemini-only (1 à garder, 9 purges), 16 alt-only (socle), 23 identiques avec piège
  « page identique, composant différent ».
- **Chapitre 4** (`docs/chapitres/chapitre-04-composants.md`) : **28 gemini-only verdictés un à
  un**, 20 alt-only, les 31 communs différents avec nature exacte vérifiée (liens
  `souscriptionHref`, gardes F21, Counter numérique…), 2 convergences prouvées,
  coexistence des 2 systèmes de garde, contre-vérification d'imports.
- **Chapitre 5** (`docs/chapitres/chapitre-05-lib-styles-config.md`) : `lib/` (api.ts et
  auth.ts **identiques** — condition qui rend les réinjections sûres), cartographie CSS
  complète, `next.config.ts` avec diff intégral, `content/` (7 fichiers + consommateurs),
  SEO consolidé, 2 `[À VÉRIFIER]` tracés (mobile-nav-override, noindex paiement).
- **Chapitre 6** (`docs/chapitres/chapitre-06-api-contrats.md`) : contrats API **route par
  route** (nouveau flux 12 routes, virement 3+4, jetons publics, ancien flux, OpenSign),
  preuves D4/D6 par lignes de code backend (`frontUrl()`, `PACKS_SERVER`), **point ouvert O5**
  (packs conseil-fiscal non préfixés côté serveur).
- **Chapitre 7** (`docs/chapitres/chapitre-07-plan-fusion.md`) : plan de fusion fichier par
  fichier **avec hunks concrets** — 4 ajouts, 8 prises, 6 fusions détaillées (bloc CSS gemini
  29 lignes, `method=dialog` ×2, virement + purge 3 logs, catalogue + placeholder alt),
  purges avec garde-fous, 7 contre-vérifications, coût estimé.
- **Chapitre 8** (`docs/chapitres/chapitre-08-procedure.md`) : procédure d'exécution pas à pas
  **avec gates de validation** par étape, ordre recommandé C3→C2→C1→C6→C5→C4 avec durées,
  journal Git attendu.
- **Chapitre 9** (`docs/chapitres/chapitre-09-recette.md`) : recette E2E — **20 scénarios**
  (dont S18 coexistence gardes EN, S19 hygiène console, S20 admin EN), connaissance
  opérationnelle de tests, critères d'acceptation, points ouverts **O1–O6**.
- **Annexe A** (`docs/chapitres/annexe-inventaires.md`) : inventaires bruts, catalogues de
  packs (preuve D6), empreintes des 6 conflits, bloc CSS dropdown, verdict consolidé
  D1–D10 de l'audit externe (D9 annulé).

### 1.12 Apports factuels nouveaux de la v3 (par rapport à la v2)

1. **alt-prod a créé les 5 miroirs EN souscription** (`noindex`, formulaire servi en FR,
   règle « jamais inventer ») — ils héritent du catalogue corrigé C6 sans modification.
2. **Les 4 specs secondaires alt-prod ne touchent que le placeholder téléphone**
   (`+237 6XX XX XX XX`) — aucune renomination de pack ; l'inquiétude de la v2 est close,
   remplacée par le point ouvert O5 (ids `starter`/`pro` non préfixés côté serveur pour le
   conseil fiscal, présent des deux branches, hors périmètre de fusion).
3. **Deux convergences gemini/alt prouvées** : `validateFile` identique octet pour octet ;
   prop `onReject` des deux côtés — les fusions C5 sont plus sûres qu'estimé.
4. **Les styles virement sont dans `SouscriptionNouveauFlux.css`** (identique des deux
   branches) et non dans `globals.css` — le bloc CSS gemini de `globals.css` ne concerne que
   le dropdown SERVICES, compatible avec le header alt (classes `.main-nav` vérifiées).
5. **Piège « page identique, composant différent » documenté** : les pages admin
   `paiements-virements` sont identiques des deux branches mais leur composant
   `VirementsList.tsx` porte le fix 401 (B2) — d'où la règle « arbitrer par fichier, pas par
   route ».
6. **Preuves D4/D6 par lignes de code backend** : `$paymentLink = $this->frontUrl(
   'souscription-nouveau-flux/paiement/' . $paymentToken)` (lignes 898/958) et
   `PACKS_SERVER` des deux contrôleurs (ancien vs nouveau flux).

### 1.13 Synthèse du chapitre

Les deux frontends sont des jumeaux structurels (même stack, `tsconfig` identiques) divergés de
`ea10a3a` avec une asymétrie nette : 11 commits fonctionnels (gemini, 18 fichiers) vs 34
commits structurels/éditoriaux (alt-prod, 196 fichiers). La fusion = socle alt-prod +
ré-injection sélective gemini, **fichier par fichier** (jamais par route, jamais par `git
merge`), en une branche nouvelle sans toucher aux sources : 4 ajouts, 8 prises, 6 fusions
hunk par hunk (chap. 7), purges, 7 contre-vérifications, 20 scénarios de recette. La
stratégie externe du 15/12 est globalement confirmée, **à l'exception de D9 (corruption
`[m`) qui est réfutée par octets et annulée**.
