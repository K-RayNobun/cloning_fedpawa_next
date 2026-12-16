# CHAPITRE 3 — Étude complète des pages, zone par zone, page par page

Base factuelle (16/12/2026) : `git ls-tree -r --name-only <branche> | grep 'page\.tsx$'`
puis comparaison octet par octet (`git diff --quiet <a> <b> -- <fichier>`) et numstat
(`git diff --numstat origin/gemini_on_test origin/feat/alt-prod -- <fichier>`).

| Inventaire | gemini_on_test | feat/alt-prod |
|---|---|---|
| Total pages `app/**/page.tsx` | 88 | 94 |
| Communes | 78 | 78 |
| — communes identiques (octet pour octet) | 23 | 23 |
| — communes différentes | 55 | 55 |
| Exclusives | 10 | 16 |

Ce chapitre tranche **chaque page** : nature exacte de l'écart mesuré, puis disposition
(SOCLE = prendre alt-prod / PRISE = copier gemini / FUSION = chap. 7 / AJOUT / PURGE).

Les écarts des 55 pages communes se réduisent à **quatre familles** mesurées :

| Famille | Signature numstat typique | Nature |
|---|---|---|
| **F-SEO** (`b7cd8bc` + `45f8e6b`) | ±5 lignes symétriques, ou +2/−1 | Retrait des 20 suffixes `.php` (canonical/hreflang/og:url), canonical relative → `SITE_URL + ...` |
| **F-VUE** (`e634f86` + série F) | +7/−87 à +6/−231 | Page réécrite vers un composant View alt (`pages/FaqView.tsx`, `NosServicesView.tsx`, `ProfilView.tsx`, `TemoignagesView.tsx`) + jsonld + TableOfContents |
| **F-SIMPLE** (`8bad5ae`, F21…) | +1/−1 à +3/−3 | Import `SITE_URL`, a11y, PageLoader |
| **FUSION/PRISE métier** | variable | gemini a des correctifs fonctionnels dessus (zones 3 et 4 ci-dessous) |

---

## Zone 1 — Vitrine FR (14 pages communes différentes)

| Page | Numstat gem↔alt | Famille alt | Verdict | Détail |
|---|---|---|---|---|
| `(site)/page.tsx` (accueil) | 4/4 | F-SEO | **SOCLE** | `og:image`/`og:logo` sans `.php`, hreflang `/en` (au lieu de `/en/index.php`), `@id` jsonld propre |
| `(site)/faq/page.tsx` | 7/87 | F-VUE | **SOCLE** | Réécrite vers `pages/FaqView.tsx` + `FaqExplorer` + jsonld FAQ ; gemini n'a aucun correctif ici |
| `(site)/nos-services/page.tsx` | 7/77 | F-VUE | **SOCLE** | Réécrite vers `pages/NosServicesView.tsx` + `ServicesExplorer` |
| `(site)/profils/page.tsx` | 7/71 | F-VUE | **SOCLE** | Réécrite vers hub profils alt + 14 visuels |
| `(site)/temoignages/page.tsx` | 7/127 | F-VUE | **SOCLE** | Réécrite vers `pages/TemoignagesView.tsx` + carousel |
| `(site)/qui-sommes-nous/page.tsx` | 5/5 | F-SEO | **SOCLE** | `.php` retirés |
| `(site)/contact/page.tsx` | 5/5 | F-SEO | **SOCLE** | idem |
| `(site)/cgu/page.tsx` | 5/5 | F-SEO | **SOCLE** | idem |
| `(site)/politique-confidentialite/page.tsx` | 5/5 | F-SEO | **SOCLE** | idem |
| `(site)/fiscalite/page.tsx` | 5/5 | F-SEO | **SOCLE** | idem |
| `(site)/oapi/page.tsx` | 5/5 | F-SEO | **SOCLE** | idem |
| `(site)/contrats/page.tsx` | 5/5 | F-SEO | **SOCLE** | idem |
| `(site)/creation-entreprise/page.tsx` | 5/5 | F-SEO | **SOCLE** | idem |
| `(site)/domiciliation/page.tsx` | 5/5 | F-SEO | **SOCLE** | idem |

Aucune de ces 14 pages n'a de correctif gemini (vérifié : aucune n'apparaît dans le
`git diff --name-only ea10a3a..origin/gemini_on_test`). **Prendre alt-prod sans exception.**

## Zone 2 — Miroirs EN de la vitrine (14 pages communes différentes)

Mêmes familles que la zone 1, par symétrie : `app/en/{page,faq,nos-services,profils,
temoignages,qui-sommes-nous,contact,cgu,politique-confidentialite,fiscalite,oapi,contrats,
creation-entreprise,domiciliation}/page.tsx`. Points mesurés particuliers :

- `app/en/nos-services/page.tsx` : +6/−231 (la plus grosse réécriture F-VUE côté EN) ;
- `app/en/faq/page.tsx`, `app/en/profils/page.tsx`, `app/en/temoignages/page.tsx` :
  +7/−87, +7/−71, +7/−127 (F-VUE) ;
- les 10 autres : F-SEO (5/5) ou F-SIMPLE.

**Verdict : SOCLE, prendre alt-prod pour les 14.**

## Zone 3 — Souscription FR (le cœur métier, 7 pages communes différentes)

| Page | Numstat gem↔alt | Verdict | Détail |
|---|---|---|---|
| `(site)/souscription-domiciliation/page.tsx` | 2/2 | **FUSION C3** | Deux hunks orthogonaux : alt = canonical `SITE_URL + ...` ; gemini = description « 5 étapes ». Prendre les deux (chap. 7) |
| `(site)/souscription/conseil-fiscal/page.tsx` | 1/6 | **PRISE gemini** | alt-prod a modifié ce fichier depuis la base **pour l'EN seulement** — sur la FR il est au niveau base côté alt ; gemini a la garde `GeneriqueGuarded` + service dynamique |
| `(site)/souscription/contrats/page.tsx` | 1/6 | **PRISE gemini** | idem |
| `(site)/souscription/creation-entreprise/page.tsx` | 1/6 | **PRISE gemini** | idem |
| `(site)/souscription/domiciliation/page.tsx` | 2/7 | **PRISE gemini** | idem (+ harmonisation description) |
| `(site)/souscription/oapi/page.tsx` | 1/6 | **PRISE gemini** | idem |
| `(site)/tunnel-souscription/page.tsx` | 1/1 | **SOCLE** | F-SIMPLE alt (import/garde) ; aucun fix gemini sur la page |

Précision mesurée importante : le numstat « 1/6 » ou « 2/7 » des pages PRISE est le
diff gem↔alt ; côté alt-prod ces 5 fichiers FR sont **exactement au niveau du merge-base**
(vérifié : ils n'apparaissent pas dans `git diff --name-only ea10a3a..origin/feat/alt-prod`
pour les chemins `app/(site)/souscription/*/page.tsx` — seuls les chemins `app/en/souscription/*`
existent dans ce diff). Donc « copier gemini » n'écrase rien d'alt.

## Zone 4 — Miroirs EN souscription (nouveaux fichiers alt, socle)

alt-prod a **créé** les 5 miroirs `app/en/souscription/{conseil-fiscal,contrats,
creation-entreprise,domiciliation,oapi}/page.tsx` (fichiers new file, +30 lignes chacun) :
metadata EN + `noindex` (contenu dupliqué du miroir FR), formulaire servi en FR (« règle :
JAMAIS INVENTER » de traduction), corrige les hreflang FR qui pointaient vers un 404.

**Verdict : SOCLE** — ces miroirs importent `GeneriqueFormulaire` + le même spec JSON ;
après fusion C6 (spec domiciliation gemini), les miroirs EN servent le catalogue corrigé
sans aucune modification supplémentaire. Noter pour la recette : les miroirs EN **ne
passent pas** par `GeneriqueGuarded` (appel direct de `GeneriqueFormulaire`) — la garde
d'authentification ne s'applique qu'aux pages FR ; comportement accepté (miroirs noindex de
navigation), à confirmer en recette (cf. chap. 9, scénario R14).

## Zone 5 — Authentification (3 pages communes différentes)

| Page | Numstat | Verdict | Détail |
|---|---|---|---|
| `(site)/authentification/page.tsx` | 1/1 | **SOCLE** | F-SIMPLE alt ; le composant `Auth.tsx` qu'elle rend est en **FUSION C2** |
| `(site)/mot-de-passe-oublie/page.tsx` | 1/1 | **SOCLE** | idem ; composant `PasswordReset.tsx` modifié alt seul (a11y `<button>`) |
| `(site)/verification-email/page.tsx` | 1/1 | **SOCLE** | F-SIMPLE |

## Zone 6 — Espace client FR/EN (5 pages communes différentes)

| Page | Numstat | Verdict | Détail |
|---|---|---|---|
| `(site)/espace-client/page.tsx` | 2/1 | **SOCLE** | canonical `SITE_URL` (fix SEO absolu) |
| `(site)/espace-client/parametres/page.tsx` | 2/1 | **SOCLE** | idem |
| `app/en/espace-client/page.tsx` | 1/1 | **SOCLE** | F-SIMPLE |
| `app/en/mot-de-passe-oublie/page.tsx` | 3/3 | **SOCLE** | F-SEO + a11y |
| `app/en/tunnel-souscription/page.tsx` | 3/3 | **SOCLE** | F-SEO |

Les routes signature côté client sont **identiques** des deux branches (23 pages communes
identiques, cf. zone 9) : `espace-client/signature/[id]`, `signature/`, `signatures/`.
Le composant `OpenSignCanvas.tsx` qu'elles rendent est en **PRISE gemini** (B3).

## Zone 7 — Espace admin FR/EN (8 pages communes différentes)

| Page | Numstat | Verdict | Détail |
|---|---|---|---|
| `(site)/admin-dashboard/page.tsx` | 2/1 | **SOCLE** | canonical absolue |
| `(site)/admin-document/page.tsx` | 2/1 | **SOCLE** | idem |
| `(site)/admin/mails/page.tsx` | 2/1 | **SOCLE** | idem |
| `(site)/admin/publications/page.tsx` | 2/1 | **SOCLE** | idem |
| `app/en/admin-dashboard/page.tsx` | 1/1 | **SOCLE** | F-SIMPLE |
| `app/en/admin-document/page.tsx` | 1/1 | **SOCLE** | idem |
| `app/en/admin/mails/page.tsx` | 1/1 | **SOCLE** | idem |
| `app/en/admin/publications/page.tsx` | 1/1 | **SOCLE** | idem |

Piège de zone : les pages admin **paiements-virements** FR et EN
(`espace-admin/paiements-virements/`, `en/espace-admin/paiements-virements/`) sont
**identiques** des deux branches — mais le composant qu'elles rendent,
`components/espace-admin/virements/VirementsList.tsx`, est en **PRISE gemini** (B2 : appels
Bearer 401 corrigés). C'est le cas d'école « page identique, composant différent » : l'audit
par page seul aurait manqué le fix admin. D'où la règle du guide : arbitrer **par fichier**,
pas par route.

## Zone 8 — Pages exclusives gemini (10) — 1 à garder, 9 à purger

| Page | Nature | Verdict |
|---|---|---|
| `(site)/souscription-nouveau-flux/paiement/[token]/page.tsx` | Page de paiement par lien e-mail (facture + Mobile Money, rendue par `PaiementDynamiqueClient.tsx`) | **AJOUT A1** — obligatoire (D4), c'est la cible des liens générés par l'API |
| `(site)/profils/[slug]/page.tsx` | ancienne route détail profil | **PURGE** — remplacée par alt `profils/[profil]` + `pages/ProfilView.tsx` |
| `app/en/profils/[slug]/page.tsx` | idem EN | **PURGE** |
| `(site)/qui-sommes-nous-2/page.tsx` | variation de test | **PURGE** (D8) |
| `(site)/qui-sommes-nous-3/page.tsx` | variation de test | **PURGE** (D8) |
| `(site)/test/page.tsx` | page de test | **PURGE** (D8) |
| `(site)/variations/page.tsx` | page de test | **PURGE** (D8) |
| `app/test-loaders/page.tsx` | test des loaders | **PURGE** (D8) |
| `app/en/dashboard/skills/page.tsx` | orpheline (`en/dashboard/page.tsx` n'existe **ni** côté gemini **ni** côté alt — vérifié) | **PURGE** |
| `app/fr/dashboard/skills/page.tsx` | orpheline sous topologie `app/fr/` absente d'alt | **PURGE** |

Piège de purge : les pages `[slug]` importent `components/profils/ProfilePage.tsx` et
`ProfileSelector.tsx` (gemini-only) — purger la page **sans** copier ses composants,
sinon ils deviennent du code mort non atteignable par le build et polluent la base de code.

## Zone 9 — Pages exclusives alt-prod (16) + identiques (23)

**Exclusives alt-prod : toutes SOCLE.** 2 routes profil renommées (`(site)/profils/[profil]`
+ `en/profils/[profil]`) et **14 miroirs EN** créés pour éliminer les routes FR orphelines
du sitemap : `en/client/details`, `en/espace-admin/contrats-signes`,
`en/espace-admin/paiements-virements`, `en/espace-client/parametres`,
`en/espace-client/signature/[id]`, `en/espace-client/signature`, `en/espace-client/signatures`,
`en/souscription-nouveau-flux/signature/[token]`, `en/souscription/{conseil-fiscal,contrats,
creation-entreprise,domiciliation,oapi}`, `en/souscription/signature-paiement`.

**Identiques (23, aucune action)** : `[(...notFound)]` FR/EN, `client/details`,
`conseil-juridique-fiscal/souscription`, `contrat-a-signer`,
`creation-entreprise/souscription`, `espace-admin/contrats-signes`,
`espace-admin/paiements-virements`, `espace-client/signature/[id]`, `signature/`,
`signatures/`, `notifications`, `protection-oapi/souscription`, `publications`,
`redaction-contrats/souscription`, `souscription-nouveau-flux/signature/[token]`,
`souscription/signature-paiement` + leurs miroirs EN existants.
Rappels d'attention (composants sous-jacents en PRISE) :
`espace-admin/paiements-virements` → `VirementsList.tsx` (B2) ;
`souscription-nouveau-flux/signature/[token]` → `OpenSignCanvas.tsx` (B3) ;
`espace-client/signature/[id]` → `OpenSignCanvas.tsx` (B3).

## 3.10 Bilan quantifié de la fusion côté pages

| Origine | Nombre | Pages |
|---|---|---|
| SOCLE (alt-prod, aucune action) | 94 | toutes les pages de alt-prod |
| AJOUT gemini | 1 | `paiement/[token]/page.tsx` (A1) |
| PRISE gemini | 5 | `souscription/{conseil-fiscal,contrats,creation-entreprise,domiciliation,oapi}/page.tsx` (B4–B8) |
| FUSION | 1 | `souscription-domiciliation/page.tsx` (C3) |
| PURGE (ne pas copier depuis gemini) | 9 | zone 8 |
| Identiques | 23 | aucune action |

Risque résiduel de zone identifié : les pages PRISE/FUSION gemini (souscription) coexistent
avec l'habillage alt-prod. Vérifier en recette que les classes CSS qu'elles utilisent
existent encore dans `globals.css` fusionné (purges F1–F3) — procédure au chap. 8, étape 5.
