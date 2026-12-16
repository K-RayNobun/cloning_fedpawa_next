# CHAPITRE 5 — lib/, content/, i18n, styles, next.config.ts et SEO

## 5.1 lib/ racine : le client API est IDENTIQUE entre branches

Vérifié par `git diff --quiet origin/gemini_on_test origin/feat/alt-prod` :

| Fichier | État entre branches | Conséquence |
|---|---|---|
| `lib/api.ts` | **IDENTIQUE** | Aucun arbitrage — la couche d'appels API est commune |
| `lib/auth.ts` | **IDENTIQUE** | Aucun arbitrage — la couche auth/token est commune |
| `lib/routes.ts` | alt-prod seul : +74/−2 depuis le merge-base (gemini inchangé) | **Prendre alt-prod** (export `type Locale`, liens centralisés `souscriptionHref`, parcours EN réparé `4310467`) — prendre alt-prod n'écrase aucun fix gemini puisque gemini n'a pas touché ce fichier |
| `lib/content/*.ts` (faq, profiles, services, testimonials) | présents côté gemini, **supprimés** par alt-prod (contenu déplacé vers `content/*.js` racine) | **Ne pas copier** — le contenu éditorial de la cible vit dans `content/` (alt-prod) |
| Autres fichiers communs (`audit.ts`, `dashboard-*.ts`, `errors.ts`, `form-errors.ts`, `i18n.ts`, `mails.ts`, `notifications.ts`, `pdf-signature.ts`, `publications.ts`, `push.ts`, `sanitize-mail-html.ts`, `seo.ts`, `signature.ts`, `verification.ts`) | identiques ou alt-seul (`seo.ts` : 8 lignes modifiées par alt-prod) | Prendre alt-prod là où diff ; aucun fix gemini recensé dans ces fichiers (aucun des 18 fichiers du diff gemini n'est sous `lib/` hormis rien — vérifié par la liste §1.9) |

Piège : les pages vitrine alt-prod importent depuis `content/` (racine) ; les pages gemini
anciennes importaient depuis `lib/content/`. Après copie des prises gemini (pages
`souscription/*`), vérifier qu'aucune d'elles n'importe `lib/content/*` :
`grep -rn "lib/content" app/\(site\)/souscription/ components/souscription-generique/`.
Si un import existe, le réécrire vers `content/` ou garder le fichier `lib/content/`
correspondant (décision documentée).

## 5.2 lib/i18n/

Arborescences identiques (`pages.ts` + `pages/*.ts`). Seul `lib/i18n/pages/index.ts`
diffère (121 lignes, alt-prod : parité FR/EN, titres traduits `45f8e6b`/`1dd04f4`).
→ **Prendre alt-prod** pour `lib/i18n/` en bloc. Aucun fix gemini recensé dans
`lib/i18n/` (aucun fichier du diff gemini §1.9 n'y figure). Les libellés du tunnel
gemini restent gérés par les composants/specs gemini copiés — recette FR/EN au chap. 9
pour valider qu'aucune clé ne manque après croisement.

## 5.3 Styles

| Fichier | gemini | alt-prod | Arbitrage |
|---|---|---|---|
| `app/globals.css` | +29 lignes vs base : dropdown SERVICES `position:absolute`, styles virement + sous-étape 2.c | +6 lignes vs base : refonte thème navy/or | **FUSION** (chap. 7) : partir de la version alt-prod (thème + purges F1–F3), ré-appliquer les 29 lignes gemini (dropdown, `.virement*`, sous-étape 2.c), puis retirer la mention CSS résiduelle newsletter si présente (D7) |
| `styles/navigation-fixes.css` | présent | **supprimé par alt-prod** (−30 lignes) | Ne pas restaurer (CSS mort selon P1) |
| `styles/mobile-nav-override.css` | présent | absent | `[À VÉRIFIER]` : vérifier si un composant conservé l'importe ; sinon purger (probablement lié à l'ancienne nav gemini) |
| `styles/complex.css`, `styles/legacy-complex.css`, `styles/theme-order.css` | absents (sauf `complex.css` à la **racine** du dépôt gemini) | présents | Prendre alt-prod ; **purger `complex.css` racine gemini** (anomalie de localisation, doublon du `styles/complex.css` alt) |
| `app/reference-theme.css` | absent | présent | Prendre alt-prod (thème navy/or) |

## 5.4 next.config.ts — PRISE gemini entière (alt-prod inchangé depuis la base)

Vérifié : `next.config.ts` n'appartient **pas** à l'intersection des changements
(§2.4) : alt-prod n'y a rien modifié depuis `ea10a3a`. → **Copier la version gemini** sans
fusion. Elle contient :
1. CSP : `connect-src 'self'${apiOrigin ? ` ${apiOrigin}` : ""}` — l'origine API est **toujours**
   incluse (fix `5e05d13`, D5) ;
2. rewrites : `/paiement-conseil-fiscal` → `/paiement-conseil-fiscal.html` conservé, **les deux
   rewrites `souscription-nouveau-flux/{paiement,signature}/:token*` supprimés** avec le
   commentaire gemini (les routes dynamiques existent, le rewrite produisait
   `params.token === "[token]"` littéral, D4).

Piège : ne pas « ré-apporter » les rewrites depuis alt-prod — la page `paiement/[token]`
copiée (chap. 3) les rend à la fois inutiles et nuisibles. La page
`signature/[token]` existe dans les deux branches (vérifié chap. 3) et fonctionne sans rewrite
en route dynamique.

## 5.5 package.json / tsconfig.json

- `tsconfig.json` : **identiques** (diff nul). Aucune action.
- `package.json` : même stack (`next ^16.4.6`, `react`/`react-dom` 19.3.0) ; seul écart = script
  `"typecheck": "tsc --noEmit"` présent dans alt-prod. → **Prendre le package.json alt-prod**
  (aucun fix gemini sur ce fichier ; ajoute le typecheck utilisé au chap. 8).

## 5.6 SEO

- `app/sitemap.ts` : alt-prod seul (+94 lignes : sitemap dynamique 38 URLs, retrait de
  `public/sitemap.xml` statique qui le masquait, 14 miroirs EN). → **Prendre alt-prod.**
- `components/seo/jsonld.tsx` : alt-prod seul (URLs services sans `.php`). → **Prendre alt-prod.**
- `lib/seo.ts` : alt-prod seul (8 lignes, `SITE_URL` source unique, canonicals absolues).
  → **Prendre alt-prod.**
- Vérification post-fusion : la page ajoutée `paiement/[token]` ne doit **pas** être indexable —
  vérifier qu'elle n'apparaît pas dans le sitemap alt-prod et, si besoin, ajouter les
  métadonnées `robots: noindex` côté page (contrôle au chap. 9, scénario S9).

## 5.7 Table de décision transverse

| Élément | Arbitrage | Raison courte |
|---|---|---|
| `lib/api.ts`, `lib/auth.ts` | Communs — aucune action | Identiques octet pour octet |
| `lib/routes.ts`, `lib/i18n/`, `lib/seo.ts`, `jsonld.tsx`, `sitemap.ts`, `package.json` | alt-prod | Alt-seul, gemini inchangé |
| `next.config.ts` | **gemini entier** | Alt au merge-base ; fixes D4+D5 dedans |
| `app/globals.css` | FUSION | Thème alt + 29 lignes gemini |
| `lib/content/*.ts` | Purger (gemini) / ne pas copier | Contenu déplacé vers `content/` par alt |
| `content/*.js` (racine, 7 fichiers) | alt-prod | Apport exclusif |
| `complex.css` racine gemini | Purger | Doublon/mort |
