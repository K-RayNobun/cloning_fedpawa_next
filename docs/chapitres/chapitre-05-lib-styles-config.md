# CHAPITRE 5 — Librairies, i18n, styles, next.config, content/, SEO et dépendances

Base factuelle (16/12/2026) : inventaires `lib/`, `styles/`, `content/`, `app/*.css`,
comparaison octet à octet, diffs complets sur les fichiers divergents.

## 5.1 `lib/` — 21 fichiers côté gemini, 20 côté alt-prod

**Le seul écart d'inventaire** : gemini porte `lib/content/{faq,profiles,services,
testimonials}.ts` (4 fichiers) — le contenu éditorial de l'ancienne vitrine. alt-prod l'a
remplacé par le répertoire racine `content/` (7 fichiers JS, §5.4). Les importeurs gemini de
`lib/content/*` (`faq/page.tsx`, `nos-services/page.tsx`, `profils/[slug]/page.tsx`,
`profils/page.tsx`, `temoignages/page.tsx`) sont soit purgés, soit réécrits alt (F-VUE).
→ **Verdict : PURGER `lib/content/`**, contre-vérification `grep -rn "lib/content" app/
components/` attendue à 0 résultat (chap. 7 étape E).

**4 fichiers communs différents — tous modifiés par alt-prod seul** (verdict SOCLE, aucune
action) :

| Fichier | Numstat | Nature vérifiée |
|---|---|---|
| `lib/seo.ts` | 4/4 | Canonical/hreflang absolutisés : `canonical: \`${SITE_URL}${canonical}\`` — les pages qui l'utilisent héritent automatiquement |
| `lib/routes.ts` | +74/−2 | Ajoute `souscriptionHref(locale, slug)` (mapping EN : `/en/souscription/*`) + export `type Locale` ; consommé par Contrats/Creation/Domiciliation/Fiscalite/Oapi (chap. 4 §4.3.c) |
| `lib/i18n.ts` | 3/1 | Type `topBar` + `phone: "+237 691 70 48 02"` (contact header, P3) |
| `lib/i18n/pages/index.ts` | 69/52 | Clés i18n élargies (parité FR/EN accueil, topBar phone) |

**Identiques octet pour octet** (aucune action) : `lib/api.ts`, `lib/auth.ts` — les deux
piliers des appels gemini (`apiAuthGet`/`apiAuthPost`/`authHeaders`/`fetchMe`) et du fix
admin Bearer. **Conséquence décisive** : les fichiers gemini réinjectés compilent sans
aucune adaptation de lib.

## 5.2 `next.config.ts` — PRISE gemini entière (B1)

alt-prod n'a pas touché ce fichier (vérifié : absent de son diff). gemini l'a modifié sur
deux hunks, tous deux fonctionnels et testés :

```
-  `connect-src 'self'${apiOrigin.includes("localhost") || !apiOrigin ? "" : ` ${apiOrigin}`}`,
+  `connect-src 'self'${apiOrigin ? ` ${apiOrigin}` : ""}`,
```
et :
```
-      {
-        source: "/souscription-nouveau-flux/paiement/:token*",
-        destination: "/souscription-nouveau-flux/paiement/[token]",
-      },
-      {
-        source: "/souscription-nouveau-flux/signature/:token*",
-        destination: "/souscription-nouveau-flux/signature/[token]",
-      },
+      // FIX : les rewrites /souscription-nouveau-flux/{paiement,signature}/:token*
+      // réécrivaient vers "/[token]" LITTÉRAL — la page dynamique recevait
+      // params.token="[token]" et le lien e-mail était toujours "invalide".
+      // Les vraies routes dynamiques existent désormais : plus de rewrite.
```

→ **Copier le `next.config.ts` gemini tel quel** (D4 + D5). Le rewrite signature est
conservé côté gemini sous forme de route dynamique réelle
(`souscription-nouveau-flux/signature/[token]/page.tsx`, identique des deux branches).

## 5.3 Styles — cartographie complète des CSS

| Fichier CSS | gemini | alt-prod | Verdict |
|---|---|---|---|
| `app/globals.css` | +29 lignes (dropdown SERVICES absolute, virement, sous-étape 2.c) | +6 lignes (`@layer legacy` F1) | **FUSION C1** |
| `app/reference-theme.css` | absent | présent (thème navy/or P2) | **SOCLE** |
| `complex.css` (racine) | présent | absent (déplacé/purgé) | **PURGE** (alt le gère via `styles/complex.css` + `legacy-complex.css` ; la racine gemini est l'ancien emplacement, vérifier qu'aucun import ne le référence avant suppression) |
| `styles/complex.css` | absent | présent | **SOCLE** |
| `styles/legacy-complex.css` | absent | présent | **SOCLE** |
| `styles/theme-order.css` | absent | présent (ordre des couches F1) | **SOCLE** |
| `styles/mobile-nav-override.css` | présent | absent | `[À VÉRIFIER]` au moment de l'exécution : `grep -rn "mobile-nav-override" app/ components/ app/` — 0 import dans alt → PURGE ; si un import résiduel existe dans un fichier gemini réinjecté, réécrire le style dans `globals.css` fusionné |
| `styles/navigation-fixes.css` | présent | absent | idem — ces « fixes » sont obsolètes : la navigation ALT (Header/NavLinks P3) les remplace ; si un style manque dans le header fusionné, ré-ajouter dans `globals.css`, ne jamais restaurer le fichier |

**Contenu exact des 29 lignes gemini de `globals.css`** (à réinjecter dans C1) : règles
`.services-dropdown` / `position: absolute` (le menu en flux gonflait le header sticky à
~245 px et rendait les boutons du haut inclickables) + bloc styles `.virement-*` /
sous-étape 2.c (coordonnées bancaires, zone upload preuve, statuts). Les 6 lignes alt =
ouverture/fermeture `@layer legacy { ... }`. Fusion = les deux, non redondantes.
Mention CSS newsletter résiduelle côté alt : à retirer dans C1 (D7).

## 5.4 `content/` éditorial (apport exclusif alt-prod) — 7 fichiers, 2 543 lignes

| Fichier | Lignes | Consommé par |
|---|---|---|
| `content/faq.js` | 140 | `FaqView.tsx`, `faq/page.tsx` FR+EN, jsonld |
| `content/profiles.js` | 474 | `ProfilsHubView.tsx`, `profils/page.tsx` |
| `content/profilesExtended.js` | 567 | `ProfilView.tsx`, `profils/[profil]/page.tsx` |
| `content/profilesMedia.js` | 496 | médias profils (14 visuels) |
| `content/services.js` | 380 | `NosServicesView.tsx`, `ServicesExplorer` |
| `content/site.js` | 242 | Header/Footer/PromoBanner (coordonnées, topBar phone) |
| `content/testimonials.js` | 244 | `TemoignagesView.tsx`, carousel |

→ **Tout garder** (SOCLE). Aucun fichier gemini réinjecté ne référence `content/` —
disjointedness vérifiée.

## 5.5 `package.json` et dépendances

Diff mesuré : **une seule ligne utile** — alt-prod ajoute `"typecheck": "tsc --noEmit"`.
Versions Next.js `^16.4.6` et React `19.3.0` identiques, `tsconfig.json` identiques.
→ Prendre le script `typecheck` alt (il devient l'outil de garde de la procédure chap. 8,
étape 4). Aucune autre modification de dépendances des deux côtés (verrouillé par
`package-lock.json` identique sauf cette entrée — `[À VÉRIFIER]` lors de l'exécution :
si le lock diffère plus que prévu, refuser et réexaminer).

## 5.6 SEO consolidé (apports alt-prod, à préserver intégralement)

1. Sitemap dynamique `app/sitemap.ts` (38 URLs) — le `public/sitemap.xml` statique qui le
   masquait a été retiré (P6) ;
2. retrait des 20 suffixes `.php` (canonicals, hreflang, og:url, jsonld) ;
3. canonicals absolues via `SITE_URL` (`lib/seo.ts` + pages) ;
4. 14 miroirs EN pour routes FR orphelines + `noindex` sur les miroirs souscription EN ;
5. jsonld FAQ/Contact/LocalBusiness régénérés depuis `content/`.

**Interaction avec les réinjections gemini à contrôler en recette** : la page
`paiement/[token]` (A1) est un parcours transactionnel — vérifier qu'elle porte bien
`noindex`/robots dans ses metadata (sinon le sitemap/Google indexe des URLs tokenisées) ;
`[À VÉRIFIER]` à l'exécution sur le fichier gemini copié, corriger dans le commit A1 si
absent (changement documenté, sans toucher à gemini).

## 5.7 Synthèse du chapitre

| Zone | Décision |
|---|---|
| `lib/api.ts`, `lib/auth.ts` | identiques — aucun risque de réinjection |
| `lib/routes.ts`, `lib/i18n.ts`, `lib/i18n/pages/index.ts`, `lib/seo.ts` | SOCLE alt |
| `lib/content/` (4 fichiers gemini) | PURGE |
| `next.config.ts` | PRISE gemini entière (B1) |
| `app/globals.css` | FUSION C1 |
| 4 CSS alt (`reference-theme`, `complex`, `legacy-complex`, `theme-order`) | SOCLE |
| 3 CSS gemini (`complex.css` racine, `mobile-nav-override`, `navigation-fixes`) | PURGE (avec grep préalable) |
| `content/` (7 fichiers alt) | SOCLE |
| `package.json` | SOCLE + script `typecheck` |
