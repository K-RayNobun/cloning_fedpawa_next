# CHAPITRE 2 — Les 45 commits de divergence, un à un, et leur classification

Base factuelle : `git log --reverse ea10a3a..origin/gemini_on_test` (11 commits) et
`git log --reverse --oneline ea10a3a..origin/feat/alt-prod` (34 commits), exécutés le 16/12/2026.
Classification : **SOCLE** (prendre alt-prod), **PRISE** (copier gemini), **FUSION** (manuel
champ par champ), **PURGE** (ne rien prendre), **OBSOLÈTE** (n'existe plus des deux côtés).

## 2.1 Volumétrie mesurée

| Branche | Commits propres | Fichiers touchés | Insertions | Suppressions |
|---|---|---|---|---|
| `gemini_on_test` | 11 | 18 | +1 566 | −177 |
| `feat/alt-prod` | 34 | 196 | +12 126 | −13 116 |

## 2.2 Les 11 commits gemini (du plus ancien au plus récent)

| Commit | Type | Contenu vérifié (message complet) | Disposition |
|---|---|---|---|
| `c45ac12` | fix(souscription) | Garde d'authentification sur les formulaires génériques + service dynamique dans la redirection phase 2. Crée `GeneriqueGuarded.tsx`. | **PRISE/AJOUT** |
| `4461534` | fix(phase2) | Paiement et signature alignés sur le flux nominal paiement → signature. | **PRISE** |
| `7f69fd7` | fix(souscription) | `validateFile` définie au niveau module (ReferenceError au 1er upload KYC — bloquait TOUTE souscription) ; spec packs alignée sur le catalogue serveur essential/business/premium (basic/pro/premium → prix 0 et montants 0 FCFA en phase 2) ; `?pack=` honore le pack cliqué ; suppression doublon « FCFA FCFA » ; espace après « Adresse : » ; titre harmonisé 5 étapes ; `method=dialog` sur login/inscription (submit natif avant hydratation fuyait le mot de passe en GET) ; header : dropdown SERVICES en position absolute (menu en flux gonflait le header sticky à ~245 px, boutons du haut inclickables). | **PRISE + FUSION** (`GeneriqueFormulaire.tsx`, `domiciliation.json`, `Auth.tsx`, `globals.css`) |
| `8e18551` | fix(phase2) | Fetch preview contrats en URL absolue `API_BASE_URL` (chemin relatif tapait le serveur Next → téléchargement du contrat mort) ; priorité du pack `?pack=` sur le brouillon restauré ; adresse du contrat sans virgule double si champ vide. | **PRISE** |
| `daa8fa8` | fix(phase2) | `OpenSignCanvas` n'activait jamais `hasSignature` au tracé (boutons signature toujours désactivés, signature impossible) ; `emailPaymentState` remis à `idle` dans le `finally` (le formulaire d'e-mail réapparaissait après envoi) ; suppression des rewrites `souscription-nouveau-flux` (token remplacé par `[token]` littéral → lien de paiement e-mail toujours invalide) ; création de la page dynamique `/souscription-nouveau-flux/paiement/[token]` (facture + formulaire Mobile Money + messages succès/erreur, thème du site) + fetch preview en URL absolue. | **PRISE + AJOUT** (`next.config.ts`, `OpenSignCanvas.tsx`, page `paiement/[token]`, `PaiementDynamiqueClient.tsx`) |
| `5e05d13` | fix(csp) | `connect-src` inclut toujours l'origine API — localhost était exclu → API `http://localhost:8000` bloquée par la CSP en recette locale (garde auth jamais appelée, page souscription morte). | **PRISE** (`next.config.ts`) |
| `0e895fb` | docs | `RAPPORT_CHANGEMENTS.md` (phase 1 + phase 2 souscription domiciliation). | **AJOUT (doc)** |
| `5c8618a` | feat(virement) | Paiement par virement bancaire actif dans l'étape paiement : l'UI virement (coordonnées bancaires, upload preuve, suivi) était du code mort (`step==='payment' && false`), rendue comme sous-étape 2.c du paiement réel ; init transmet le montant (montant NULL côté admin) ; polling statut 10 s dans « confirmer » ; après upload de la preuve le poller dossier (15 s) bascule vers la signature dès que l'admin valide. | **FUSION** (`SouscriptionNouveauFlux.tsx`, `globals.css`) |
| `a2e1115` | fix(admin) | Liste virements admin : appels API sans `Authorization: Bearer` (401 garanti, liste jamais chargée) → `apiAuthGet`/`apiAuthPost` ; `setProofUrl` appelé pendant le rendu (boucle de rendu React) → `preuveUrl` calculé ; boutons valider/rejeter authentifiés. | **PRISE** (`VirementsList.tsx`) |
| `8834ad1` | fix(virement) | Reprise d'état au chargement de l'étape paiement : après rechargement le client retombait sur l'écran d'initialisation sans trace du rejet admin ni de sa preuve ; le statut serveur (rejeté/validé/preuve en attente) restaure l'écran confirmer et la validation admin relance le polling vers la signature. | **FUSION** (`SouscriptionNouveauFlux.tsx`) |
| `25b30b2` | docs | Rapport session 15/12 — virement bancaire + parcours admin testés E2E. | **AJOUT (doc)** |

**Lecture** : 9 commits sur 11 corrigent des bugs bloquants du parcours
souscription/paiement/signature/admin ou ajoutent la fonctionnalité virement ; 2 sont de la
documentation. C'est la valeur à ré-injecter intégralement.

## 2.3 Les 34 commits alt-prod, groupés par phases

| Phase | Commits | Contenu vérifié | Disposition |
|---|---|---|---|
| P0 | `eaf8b1f` | Création de la branche depuis `feat/ui-refonte-48h` + copie `SUIVI.md`. | SOCLE |
| P1 (purge) | `d84a396`, `6318f61` | Purge routes/composants de test, artefacts `.bak`/`.tmp`, CSS morts, retrait de 34 `console.log`, retrait `@anthropic-ai/claude-code`. | SOCLE (purges à reporter, cf. chap. 7) |
| P2 (thème) | `e341880` | Thème sombre navy/or (`reference-theme.css`) + `next/font` Playfair/OpenSans. | SOCLE |
| P3 (navigation) | `8b51563`, `2900dea` | Navigation ALT : Header/NavLinks/Footer + PromoBanner, ContactModal, ContactForm, BackToTop, icons + contenus `content/site.js`, `services.js`, `profiles.js` + menu Profils déroulant + export `type Locale` depuis `lib/routes.ts`. | SOCLE |
| P4 (vitrine) | `e634f86` | Vues Faq/NosServices/Profils/Temoignages + contenus `content/*.js` + composants d'expérience + 14 visuels profils + routes `[profil]` + suppression kit UI PROD et pages vitrine PROD. | SOCLE |
| P5 (SEO) | `b7cd8bc` | Sitemap ALT (16 URLs nouvelles pages, retrait entrées mortes) + retrait des 20 suffixes `.php` des canonicals/hreflang/og:url. | SOCLE |
| P6 (stabilisation) | `38c2ef8`, `33253c2`, `245bce9`, `6c0ecb5` | Copie Counter ALT (accepte valeur numérique, corrige prerender `/profils/*`) ; retrait `public/sitemap.xml` statique qui masquait le sitemap dynamique `app/sitemap.ts` (38 URLs) ; journal `SUIVI.md` (décisions 6 conflits) ; jsonld.tsx URLs services sans `.php`. | SOCLE |
| F1–F30 (30 défaillances) | `6d8e2f6` → `ac9504d` (10 commits, 3 fixes chacun) | Cascade CSS et habillage métier ; icônes contact ; reveal unifié ; bandeau de preuves accueil ; design system ; header scrolled ; sommaire ; 404 thématisée ; kickers éditoriaux ; registres d'icônes ; ContactForm unique ; **newsletter retirée** (F16–F18) ; polyfill mort supprimé ; mode clair dormant retiré ; chrome mobile réduit ; header 1024 px ; rideau tiroir mobile ; promo contextuel ; **crash tunnel corrigé** (F25–F27) ; erreurs TS structurelles à zéro ; kit `ui.tsx` aligné. | SOCLE |
| Bilan | `3318dae` | Bilan série 30 défaillances (C1–C10). | SOCLE (doc) |
| Série UI live | `721b4ea`, `6a09e04`, `5ada672`, `1d56461`, `4ca311f` | Fond page-hero (image gratte-ciel sous voile bleu nuit) ; bandeau footer défilant TV ; logo réel header/footer ; parité FR/EN de l'accueil ; section « La différence » restaurée. | SOCLE |
| Services/i18n | `fd85be5`, `4310467`, `df207b9` | Accès direct aux pages services dédiées ; parcours EN réparé, liens centralisés (`souscriptionHref`) ; journal recette live 2026-12-15. | SOCLE |
| SEO/i18n finaux | `45f8e6b`, `1dd04f4`, `8bad5ae` | Canonicals absolues + titres EN traduits + `SITE_URL` source unique ; 14 miroirs EN pour routes FR orphelines + sitemap amélioré ; a11y : 4 liens `href="#"` convertis en `<button type="button">` (Auth + PasswordReset). | SOCLE (mais `Auth.tsx` = fichier en FUSION, cf. §2.4) |

**Lecture** : alt-prod est une refonte structurelle/éditoriale/SEO complète avec recette UI
documentée. Elle ne contient **aucun** des correctifs fonctionnels gemini.

## 2.4 Chevauchement mesuré (conflits Git réels)

Intersection des `git diff --name-only` des deux branches — **6 fichiers modifiés par les deux** :

| Fichier | Changement gemini | Changement alt-prod | Disposition |
|---|---|---|---|
| `app/globals.css` | Dropdown header (position absolute), styles virement + sous-étape 2.c (+29 lignes vs base) | Refonte thème navy/or (+6 lignes vs base) | **FUSION** |
| `components/authentification/Auth.tsx` | `method=dialog` (fuite mot de passe en GET), `validateFile` | Refonte navigation/thème + a11y `<button type="button">` | **FUSION** |
| `app/(site)/souscription-domiciliation/page.tsx` | Alignement phase 2 paiement→signature | Habillage | **FUSION** |
| `components/souscription-domiciliation/SouscriptionNouveauFlux.tsx` | Feature virement + reprise d'état + polling | Habillage | **FUSION** |
| `components/souscription-generique/GeneriqueFormulaire.tsx` | `validateFile`, packs serveur, `?pack=` | Purge/refonte | **FUSION** |
| `components/souscription-generique/specs/domiciliation.json` | Catalogue packs essential/business/premium aligné serveur | Contenu modifié (à comparer, cf. chap. 7) | **FUSION** |

Les 12 autres fichiers gemini ne sont pas touchés par alt-prod : 4 **ajouts**
(`paiement/[token]/page.tsx`, `PaiementDynamiqueClient.tsx`, `GeneriqueGuarded.tsx`,
`RAPPORT_CHANGEMENTS.md`) et 8 **prises**
(`souscription/{conseil-fiscal,contrats,creation-entreprise,domiciliation,oapi}/page.tsx`,
`VirementsList.tsx`, `OpenSignCanvas.tsx`, `next.config.ts`).

## 2.5 Conflits sémantiques (au-delà du diff)

1. **Lien de paiement e-mail mort dans alt-prod** (vérifié) : l'API génère des liens
   `/souscription-nouveau-flux/paiement/{token}` (routes backend 295 et 327, cf. chap. 6).
   alt-prod n'a pas de page `paiement/[token]/page.tsx` mais conserve les rewrites
   `/paiement/:token*` → `"/souscription-nouveau-flux/paiement/[token]"` : la destination
   littérale produit `params.token === "[token]"` → lien e-mail invalide. gemini a supprimé les
   rewrites et créé la vraie page. → **D4 : logique gemini.**
2. **CSP connect-src** : base exclut localhost ; gemini (`5e05d13`) inclut toujours l'origine
   API. alt-prod n'a pas ce fix. → **D5 : gemini.**
3. **Newsletter** : le merge-base `ea10a3a` ajoute `components/Newsletter.tsx` ; alt-prod l'a
   retirée (F16–F18, composant absent d'alt-prod, mention CSS résiduelle dans son
   `globals.css`). Aucun endpoint newsletter dans les routes API vérifiées (chap. 6).
   → **D7 : suivre alt-prod**, ne pas copier `Newsletter.tsx`.
4. **Pages/composants de test** : gemini expose encore `test/`, `variations/`,
   `qui-sommes-nous-2/3/`, `test-loaders/`, `components/test/` (5 fichiers), artefacts
   `.bak`/`.tmp`. alt-prod a purgé. → **D8 : purge.**
5. **Catalogue de packs** : `domiciliation.json` gemini = essential/business/premium aligné
   serveur ; alt-prod a modifié le même fichier (nature exacte comparée au chap. 7). Toute
   réintroduction basic/pro/premium produit des dossiers à 0 FCFA. → **D6.**

## 2.6 Pourquoi pas de `git merge` naïf

Un `git merge origin/feat/alt-prod` depuis `gemini_on_test` (ou l'inverse) produirait 6 conflits
texte à résoudre à la main **et** des pertes silencieuses si l'on tranchait globalement :
prendre alt-prod entier = liens de paiement e-mail cassés (D4) + API bloquée en recette locale
(D5) + liste admin virements jamais chargée (401) ; prendre gemini entier = perdre le thème
navy/or, la navigation ALT, les 14 miroirs EN, le sitemap 38 URLs et les purges. La branche
cible doit être **reconstructible et auditable fichier par fichier** : la procédure (chap. 8)
impose des commits unitaires par arbitrage.
