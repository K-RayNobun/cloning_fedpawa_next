# CHAPITRE 2 — Les 45 commits de divergence, un à un, avec empreinte fichier par fichier

Base factuelle : `git log --reverse --numstat ea10a3a..origin/gemini_on_test` (11 commits) et
`git log --reverse --numstat ea10a3a..origin/feat/alt-prod` (34 commits), exécutés le 16/12/2026
dans le clone `frontend-next` (remote `github.com/K-RayNobun/cloning_fedpawa_next`).

Classification retenue pour toute la suite du guide :

| Code | Signification | Conséquence dans la branche cible |
|---|---|---|
| **SOCLE** | Changement porté par alt-prod uniquement | Déjà présent : partir de alt-prod et ne rien faire |
| **PRISE** | Fichier modifié par gemini, alt-prod resté au merge-base | Écraser le fichier cible par la version gemini |
| **AJOUT** | Fichier créé par gemini, inexistant dans alt-prod | Copier le fichier tel quel |
| **FUSION** | Fichier modifié par les deux branches | Fusion manuelle hunk par hunk (chap. 7, C1–C6) |
| **PURGE** | Présent dans gemini, volontairement supprimé par alt-prod | Ne jamais copier |
| **OBSOLÈTE** | Chemin disparu des deux côtés | Aucune action |

## 2.1 Volumétrie mesurée

| Branche | Commits propres | Fichiers touchés | Insertions | Suppressions |
|---|---|---|---|---|
| `gemini_on_test` | 11 | 18 | +1 566 | −177 |
| `feat/alt-prod` | 34 | 196 | +12 126 | −13 116 |

Lecture asymétrique : gemini travaille **peu de fichiers mais sur la logique métier**
(18 fichiers, dont 13 dans `app/(site)/souscription*/` et `components/souscription*/` +
`components/espace-admin/`) ; alt-prod retravaille **toute la surface du site** (196 fichiers)
sans toucher à la logique métier souscription.

## 2.2 Les 11 commits gemini, un à un, avec empreinte mesurée

### c45ac12 — fix(souscription) : garde d'authentification + service dynamique phase 2
Empreinte : 5 pages `app/(site)/souscription/{conseil-fiscal,contrats,creation-entreprise,
domiciliation,oapi}/page.tsx` (+6/−1 chacune), `GeneriqueFormulaire.tsx` (+2/−2),
**création** `components/souscription-generique/GeneriqueGuarded.tsx` (+65).

Le formulaire générique était rendu même pour un visiteur non connecté ; la redirection
phase 2 codait le service en dur. Disposition : **AJOUT** (`GeneriqueGuarded.tsx`) +
**PRISE** (les 5 pages) + **FUSION partielle** sur `GeneriqueFormulaire.tsx` (les +2/−2
sont réinclus dans le C5 du chap. 7).

### 4461534 — fix(phase2) : alignement paiement → signature
Empreinte : `SouscriptionNouveauFlux.tsx` (+71/−16). Le flux nominal (paiement validé →
étape signature) était désordonné. Disposition : contenu réinclus dans la **FUSION C4**.

### 7f69fd7 — fix(souscription) : le « commit-socle » des correctifs bloquants
Empreinte (7 fichiers) :

| Fichier | Numstat | Contenu du fix |
|---|---|---|
| `app/(site)/souscription-domiciliation/page.tsx` | +1/−1 | description meta « 5 étapes » harmonisée |
| `app/(site)/souscription/domiciliation/page.tsx` | +1/−1 | idem |
| `app/globals.css` | +29/−0 | dropdown SERVICES `position:absolute` + styles virement/sous-étape 2.c |
| `components/authentification/Auth.tsx` | +5/−2 | `method="dialog"` sur login/inscription (mot de passe en clair dans l'URL avant hydratation) |
| `SouscriptionNouveauFlux.tsx` | +8/−8 | préparation phase 2 |
| `GeneriqueFormulaire.tsx` | +39/−29 | `validateFile` au niveau module (ReferenceError au 1er upload KYC = TOUTE souscription bloquée), `?pack=` présélectionné et prioritaire sur le brouillon, « FCFA FCFA », « Adresse : », titre 5 étapes |
| `specs/domiciliation.json` | +516/−45 | catalogue 6 packs essential/business/premium aligné serveur |

Disposition : **PRISE** (pages, JSON) + **FUSION** (globals.css C1, Auth.tsx C2,
GeneriqueFormulaire.tsx C5).

### 8e18551 — fix(phase2) : preview contrat + priorité pack
Empreinte : `SouscriptionNouveauFlux.tsx` (+4/−4), `GeneriqueFormulaire.tsx` (+25/−9).
Fetch preview en URL absolue `API_BASE_URL` (le chemin relatif tapait le serveur Next :
téléchargement du contrat mort) ; priorité du pack `?pack=` restaurée au chargement du
brouillon ; adresse du contrat sans virgule double. Disposition : réinclus dans C4/C5.

### daa8fa8 — fix(phase2) : paiement par lien e-mail + signature
Empreinte (5 fichiers) : **création** `app/(site)/souscription-nouveau-flux/paiement/[token]/
page.tsx` (+20), `PaiementDynamiqueClient.tsx` (+346), `OpenSignCanvas.tsx` (+6/−1 —
`setHasSignature(true)` au tracé : sans lui les boutons « sign » restaient désactivés),
`SouscriptionNouveauFlux.tsx` (+3/−1), `next.config.ts` (+4/−8 — suppression des rewrites
`[token]` littéraux). Disposition : **AJOUT** (page + client) + **PRISE** (OpenSignCanvas,
next.config) + réinclus dans C4.

### 5e05d13 — fix(csp) : connect-src inclut toujours l'origine API
Empreinte : `next.config.ts` (+1/−1). Avant : si l'origine API contenait « localhost », elle
était exclue de `connect-src` → CSP bloquait `http://localhost:8000` en recette locale →
garde auth jamais appelée → page souscription morte. Disposition : **PRISE** (B1, chap. 7).

### 0e895fb — docs : RAPPORT_CHANGEMENTS.md (+59)
Disposition : **AJOUT** (A4).

### 5c8618a — feat(virement) : sous-étape 2.c du paiement réel
Empreinte : `SouscriptionNouveauFlux.tsx` (+265/−1). L'UI virement (coordonnées bancaires,
upload de preuve, suivi) était du **code mort** (`step === 'payment' && false`) ; rendue
comme sous-étape 2.c du paiement réel ; init transmet le montant (sinon NULL côté admin) ;
polling statut 10 s dans « confirmer » ; après upload de la preuve, le poller dossier (15 s)
bascule vers la signature dès validation admin. Disposition : réinclus dans **FUSION C4**.

### a2e1115 — fix(admin) : liste virements authentifiée
Empreinte : `components/espace-admin/virements/VirementsList.tsx` (+25/−49). Appels API
sans `Authorization: Bearer` (401 garanti, liste jamais chargée) → `apiAuthGet`/`apiAuthPost` ;
`setProofUrl` appelé pendant le rendu (boucle React) → `preuveUrl` calculé ; boutons
valider/rejeter authentifiés. Disposition : **PRISE** (B2) — alt-prod n'a pas touché ce
fichier (vérifié par intersection chap. 1 §1.9).

### 8834ad1 — fix(virement) : reprise d'état au chargement
Empreinte : `SouscriptionNouveauFlux.tsx` (+28/−0). Après rechargement, le client
retombait sur l'écran d'initialisation sans trace du rejet admin ni de sa preuve ; le
statut serveur (rejeté/validé/preuve en attente) restaure l'écran confirmer. Disposition :
réinclus dans **FUSION C4**.

### 25b30b2 — docs : rapport session 15/12 (+19)
Disposition : **AJOUT** (réinclus dans RAPPORT_CHANGEMENTS.md, A4).

**Bilan gemini** : 9/11 commits corrigent des bugs bloquants du parcours
souscription/paiement/signature/admin ou ajoutent la fonctionnalité virement ; 2/11 sont de
la documentation. Chacun des 18 fichiers touchés est disposé au chap. 7 (4 ajouts A1–A4,
8 prises B1–B8, 6 fusions C1–C6).

## 2.3 Les 34 commits alt-prod, groupés par phases

Empreinte globale : 196 fichiers, +12 126 / −13 116 (la forte suppression correspond aux
purges P1 et à la suppression du kit UI/pages vitrine PROD en P4).

| Phase | Commits | Contenu vérifié | Disposition |
|---|---|---|---|
| P0 socle | `eaf8b1f` | Création de la branche depuis `feat/ui-refonte-48h` + copie `SUIVI.md` | SOCLE |
| P1 purge | `d84a396`, `6318f61` | Purge routes/composants de test, artefacts `.bak`/`.tmp`, CSS morts, 34 `console.log` retirés, `@anthropic-ai/claude-code` retiré | SOCLE (purges à reporter, chap. 7 étape D) |
| P2 thème | `e341880` | Thème sombre navy/or (`app/reference-theme.css`), `next/font` Playfair/OpenSans | SOCLE |
| P3 navigation | `8b51563`, `2900dea` | Header/NavLinks/Footer ALT + PromoBanner, ContactModal, ContactForm, BackToTop, `site/icons.tsx` + contenus `content/site.js`, `services.js`, `profiles.js` + menu Profils déroulant + export `type Locale` depuis `lib/routes.ts` | SOCLE |
| P4 vitrine | `e634f86` | Vues Faq/NosServices/Profils/Temoignages + `content/*.js` + composants d'expérience + 14 visuels profils + routes `[profil]` + suppression kit UI PROD et pages vitrine PROD | SOCLE |
| P5 SEO | `b7cd8bc` | Sitemap ALT (16 URLs nouvelles pages, retrait entrées mortes) + retrait des 20 suffixes `.php` des canonicals/hreflang/og:url | SOCLE |
| P6 stabilisation | `38c2ef8`, `33253c2`, `245bce9`, `6c0ecb5` | Counter accepte valeur numérique (fix prerender `/profils/*`) ; retrait `public/sitemap.xml` statique (masquait `app/sitemap.ts`, 38 URLs) ; journal `SUIVI.md` (6 conflits) ; jsonld URLs services sans `.php` | SOCLE |
| F1–F30 | `6d8e2f6` → `ac9504d` (10 commits, 3 fixes chacun) | Cascade CSS (`@layer legacy`) et habillage métier ; icônes contact ; reveal unifié ; bandeau de preuves ; design system ; header scrolled ; sommaire ; 404 thématisée ; kickers ; registres d'icônes ; ContactForm unique ; **newsletter retirée** (F16–F18) ; polyfill mort supprimé ; mode clair dormant retiré ; chrome mobile réduit ; header 1024 px ; tiroir mobile ; promo contextuel ; **crash tunnel corrigé** (F25–F27, cf. `Guarded.tsx` + PageLoader) ; erreurs TS à zéro ; kit `ui.tsx` aligné | SOCLE |
| Bilan | `3318dae` | Bilan série 30 défaillances (C1–C10) | SOCLE (doc) |
| UI live | `721b4ea`, `6a09e04`, `5ada672`, `1d56461`, `4ca311f` | Fond page-hero ; bandeau footer défilant ; logo réel ; parité FR/EN accueil ; section « La différence » restaurée | SOCLE |
| Services/i18n | `fd85be5`, `4310467`, `df207b9` | Accès direct pages services dédiées ; parcours EN réparé, liens centralisés (`souscriptionHref`) ; journal recette live | SOCLE |
| SEO/i18n finaux | `45f8e6b`, `1dd04f4`, `8bad5ae` | Canonicals absolues + titres EN traduits + `SITE_URL` source unique ; 14 miroirs EN pour routes FR orphelines + sitemap amélioré ; a11y `<button type="button">` (Auth + PasswordReset) | SOCLE (mais `Auth.tsx` = FUSION C2) |

**Lecture** : alt-prod est une refonte structurelle/éditoriale/SEO complète avec recette UI
documentée (SUIVI.md). Elle ne contient **aucun** des correctifs fonctionnels gemini — les
18 fichiers gemini ne sont croisés que sur 6 fichiers (§2.4).

## 2.4 Chevauchement mesuré : les 6 conflits Git réels

Intersection des `git diff --name-only` des deux branches depuis `ea10a3a` :

| Fichier | base→gemini | base→alt | Disposition |
|---|---|---|---|
| `app/globals.css` | +29/−0 | +6/−0 | **FUSION C1** (deux ajouts orthogonaux) |
| `components/authentification/Auth.tsx` | +5/−2 | +6/−12 | **FUSION C2** (hunks orthogonaux, cf. 2.5) |
| `app/(site)/souscription-domiciliation/page.tsx` | +1/−1 | +1/−1 | **FUSION C3** (deux hunks orthogonaux) |
| `components/souscription-domiciliation/SouscriptionNouveauFlux.tsx` | +378/−29 | −19 (logs) | **FUSION C4** |
| `components/souscription-generique/GeneriqueFormulaire.tsx` | +61/−35 | +34/−82 | **FUSION C5** (deux convergences + exclusivités) |
| `components/souscription-generique/specs/domiciliation.json` | +516/−45 | +1/−1 | **FUSION C6** (catalogue gemini + placeholder alt) |

Les 12 autres fichiers gemini ne sont pas touchés par alt-prod : 4 **ajouts**
(`paiement/[token]/page.tsx`, `PaiementDynamiqueClient.tsx`, `GeneriqueGuarded.tsx`,
`RAPPORT_CHANGEMENTS.md`) et 8 **prises** (5 pages `souscription/*/page.tsx`,
`VirementsList.tsx`, `OpenSignCanvas.tsx`, `next.config.ts`).

## 2.5 Convergences et conflits sémantiques au-delà du diff

Les hunks des 6 conflits sont presque tous **orthogonaux** (les deux branches ont édité des
zones différentes du même fichier) — sauf deux convergences qui se neutralisent :

1. **`validateFile` (C5) : convergence positive.** Les deux branches ont défini
   indépendamment `validateFile` au niveau module de `GeneriqueFormulaire.tsx`. Comparaison
   des deux implémentations ligne à ligne : **identiques octet pour octet** (même
   `MAX_FILE_SIZE = 8 Mo`, même logique d'extension/mime, mêmes messages d'erreur). En
   fusion, prendre l'une des deux sans réfléchir : pas de choix à faire, seulement la
   vérification d'équivalence à documenter.
2. **console.log (C4/C5) : convergence positive incomplète.** alt-prod a purgé 34
   `console.log` de debug (`[BLOCAGE 8A/8B/8C]`, `[DRAFT]`, `[AUTH][loader]`). gemini a
   gardé 3 `console.log` dans `SouscriptionNouveauFlux.tsx` (fusible debug
   `DEBUG_ENABLED`) et environ 12 dans `GeneriqueFormulaire.tsx`. Décision : **purger à la
   manière alt** après ré-injection gemini (les gardes `DEBUG_ENABLED` ne suffisent pas à
   éviter la fuite de données en console production).

Conflits sémantiques non textuels (aucun des deux côtés n'a modifié le même fichier, mais
les deux versions ne peuvent pas coexister) :

3. **Lien de paiement e-mail mort dans alt-prod (D4)** : l'API génère des liens
   `/souscription-nouveau-flux/paiement/{token}` (contrôleur PaiementController, cf.
   chap. 6). alt-prod n'a pas de page `paiement/[token]/page.tsx` et conserve les rewrites
   `/souscription-nouveau-flux/paiement/:token*` → `"/souscription-nouveau-flux/paiement/
   [token]"` : la destination littérale fait `params.token === "[token]"` → lien e-mail
   invalide. gemini a supprimé les rewrites et créé la vraie page. → **logique gemini.**
4. **CSP connect-src (D5)** : base exclut localhost ; gemini inclut toujours l'origine API.
   → **gemini.**
5. **Newsletter (D7)** : le merge-base ajoute `components/Newsletter.tsx` ; alt-prod l'a
   retirée (F16–F18). Aucun endpoint newsletter dans les 128 routes de `routes/api.php`.
   → **alt-prod** (ne pas copier le composant ; retirer la mention CSS résiduelle dans C1).
6. **Pages/composants de test (D8)** : gemini expose encore `test/`, `variations/`,
   `qui-sommes-nous-2/3/`, `test-loaders/`, `components/test/` (5 fichiers), artefacts
   `.bak`/`.tmp`. → **purge** à la manière alt.
7. **Catalogue packs domiciliation (D6)** — précision mesurée au 16/12 : alt-prod conserve
   le catalogue **ancien flux** (`national-basic` 25 000, `national-pro` 45 000,
   `national-premium` 75 000, `international-basic` 120 000, `international-pro` 200 000),
   qui répond au `PACKS_SERVER` de `SouscriptionController` (ancien flux) mais **pas** au
   `PACKS_SERVER` de `SouscriptionNouveauFluxController` (nouveau flux : uniquement
   essential/business/premium, 25 000/45 000/70 000 et 50 000/110 000/175 000). Or le
   tunnel utilisé par le site est le **nouveau flux** → sous alt-prod, tout dossier
   domiciliation = pack inconnu serveur = `prixServeur() ?? 0.0` = **devis 0 FCFA**.
   gemini a aligné les 6 packs exactement sur le nouveau flux. → **catalogue gemini
   intégral** (C6), à laquelle on rajoute le seul changement alt du fichier (placeholder
   téléphone `+237 6XX XX XX XX`).

## 2.6 Pourquoi pas de `git merge` naïf

Un `git merge origin/feat/alt-prod` depuis `gemini_on_test` (ou l'inverse) produirait 6
conflits texte à résoudre à la main **et** des pertes silencieuses si l'on tranchait
globalement : prendre alt-prod entier = liens de paiement e-mail cassés (D4) + API bloquée
en recette locale (D5) + dossiers domiciliation à 0 FCFA (D6) + liste admin virements
jamais chargée (401) ; prendre gemini entier = perdre le thème navy/or, la navigation ALT,
les 14 miroirs EN, le sitemap 38 URLs, les purges P1/F et l'a11y. La branche cible doit
être **reconstructible et auditable fichier par fichier** : la procédure (chap. 8) impose
des commits unitaires par arbitrage, chaque fichier cible étant traçable vers une décision
de ce guide.
