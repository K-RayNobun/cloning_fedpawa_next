# Journal de suivi — Refonte UI FEDPAWA

> Alignement du front-end du site actuel sur le site de référence (branch `whole-codebase` → `feat/ui-refonte-reference`).
> Journal tenu à jour à chaque changement important ; un commit par changement significatif de chaque phase.

## Informations générales

| Élément | Valeur |
| --- | --- |
| Dépôt front | `K-RayNobun/cloning_fedpawa_next` |
| Branche de travail | `feat/ui-refonte-reference` (base : `whole-codebase`) |
| Base de comparaison | site de référence (Next.js 16.5, JSX, tokens navy + or, Playfair Display + Open Sans) |
| Rapport d'analyse | `Rapport_alignement_frontend_FEDPAWA.pdf` (15 pages, 7 phases chiffrées) |
| Début des travaux | 2026-12-14 |

## Règles de gouvernance

- Aucun commit direct sur `whole-codebase` ni `main`.
- Commits atomiques par composant (header, footer, faq…) pour permettre une revue par diff.
- À chaque phase : build de production vérifié, journal mis à jour, push systématique.
- Interdiction des hex hors tokens à partir de la phase 1 (sauf blocs legacy explicitement marqués).

---

## Phase 0 — Gouvernance (fait)

**Statut : ✅ terminée — 2026-12-14**

- [x] Test de push : commit témoin poussé avec succès sur `cloning_fedpawa_next` et `cloned_fedpawa_api` (token corrigé avec droits d'écriture ; branches `test/commit-check` supprimées après vérification).
- [x] Création de la branche `feat/ui-refonte-reference` depuis `origin/whole-codebase`.
- [x] Mise en place du présent journal `SUIVI.md`.

**Commits :**
- `p0.1` — journal de suivi et gouvernance de branche.

---

## Phase 1 — Socle design (faite)

Objectif : portage des tokens et de la base `globals.css` de la référence ; polices en `next/font` ; gel du thème navy ; interdiction des hex hors tokens.

**Critère de validation :** les deux layouts (FR `app/(site)/layout.tsx` et EN `app/en/layout.tsx`) rendent le thème de la référence ; aucun flash de thème. ✅ **Validé** (dev FR + EN en HTTP 200, tokens compilés `#d4af37` / `#0a1424`, capture 1440×900 conforme).

**Avancement :**
- [x] Bloc de tokens de la référence en tête de `app/globals.css` : palette navy + or gelée (`--color-primary: #D4AF37`, surfaces `#070E1D` / `#101E38` / `#0A1424`…), tokens manquants ajoutés (`--color-bg-input`, `--shadow-gold`, `--transition-fast/normal`, `--glass-bg/border`)
- [x] Suppression des 4 blocs concurrents (`:root` clair, `html[data-theme="navy"]` clair, `html[data-mode="dark"]` rouge, combiné) → **thème unique gelé, donc plus aucun flash de thème possible**
- [x] Correctif majeur au passage : `--transition-fast` était utilisé partout mais **jamais défini** dans l'ancien CSS (toutes les transitions étaient cassées) — désormais défini comme dans la référence
- [x] Extras socle de la référence : `::selection` doré, scrollbar custom, `a` doré + `a:hover`, `ol` sans puces, `prefers-reduced-motion`
- [x] Polices Playfair Display + Open Sans via `next/font` (auto-hébergées, `--font-playfair` / `--font-open-sans`) dans FR, EN **et** le 404 racine ; `<link>` Google Fonts retirés (3 fichiers)
- [x] Alias legacy conservés (`--color-bg-soft`, `--text-muted`) pour les espaces connectés (harmonisation complète en phase 6)

**Commits :**
- `p1.1` — tokens gelés + socle globals.css
- `p1.2` — polices next/font FR/EN/404, retrait des <link> Google Fonts

---

## Phase 2 — Navigation (faite)

Objectif : réécriture Header / NavLinks sur le modèle de la référence (tiroir mobile plein écran, accordéons localisés, aria, état `scrolled`, dropdown clavier, profil réactif) ; footer 4 colonnes ; PromoBanner ; ContactModal ; BackToTop.

**Critère de validation :** menu mobile conforme aux figures 1 et 2 du rapport sur mobile réel ; FR et EN complets. ✅ **Validé** (captures 390×844 tiroir ouvert + accordéon services, desktop FR/EN HTTP 200, structure nav-drop/footer-trust rendue).

**Avancement :**
- [x] `app/reference-theme.css` : couche design complète de la référence (1 028 lignes) importée APRÈS `globals.css` dans les layouts FR **et** EN → surcharge les blocs legacy, corrige le tiroir transform diagonal, le max-height 90vh, les toggles absolus et le `border-bottom: 2px` de top-bar
- [x] `styles/mobile-nav-override.css` retiré des imports (contenu couvert par la couche référence ; fichier purgé en phase 5)
- [x] `lib/routes.ts` : ajout de `nosServices` / `profils` / `temoignages` / `faq` (+ segments miroir FR↔EN)
- [x] Portage `content/site.js` (textes UI, numéros réels +237 691 70 48 02, libellés « démo » retirés) et `content/services.js` (5 services, FR/EN)
- [x] Portage `components/site/icons.jsx` (jeu d'icônes de la référence, zéro dépendance)
- [x] **NavLinks.tsx** réécrit : dropdown « Nos services » avec icônes, ouverture survol + clic + Escape, fermeture au changement de page, ancres `/nos-services#slug`, liens Profils / Témoignages / FAQ (pages créées en phase 3)
- [x] **Header.tsx** réécrit : état `.scrolled` au scroll (fix : n'était jamais activé), top-bar avec mailto cliquable, marque dorée `brand-mark`, tiroir mobile plein écran avec accordéons `aria-expanded`, toggles groupés + bouton fermer (plus aucun style inline), profil réactif Sanctum conservé, lien Notifications mobile conservé, i18n complet FR/EN (plus de texte français codé en dur côté EN)
- [x] Toggle sombre/clair **retiré** (thème navy gelé depuis la phase 1 — le bouton n'aurait plus eu d'effet)
- [x] **Footer.tsx** réécrit : 4 colonnes (marque, navigation, services, contact avec WhatsApp réel), bande de badges de confiance (`footer-trust`), barre inférieure CGU/confidentialité ; Publications et Qui sommes-nous conservés en colonne navigation (la nav de la référence ne les liste pas — décision : pas de page orpheline)
- [x] Trio transverse câblé dans les 2 layouts : `PromoBanner` (fermable, localStorage), `ContactModal` (délégation `data-open-contact`, 3 canaux, numéro WhatsApp réel), `BackToTop`

**Commits :**
- `p2.a` — couche design référence FR+EN, routes nouvelles pages, portage content + composants transverses
- `p2.b/c/d` — Header + NavLinks réécrits, Footer 4 colonnes, trio câblé, journal

---

## Phase 3 — Nouvelles pages (faite)

Objectif : portage `components/ui.jsx`, `content/*.js`, `lib/seo.js` ; création FAQ, profils (hub + 4 pages), témoignages, nos-services ; copie des visuels profils ; sitemap et routes.

**Critère de validation :** 10 nouvelles routes FR + 10 EN navigables, données structurées validées. ✅ **Validé** (10 routes en HTTP 200 sur le dev FR et EN ; captures `/nos-services` et `/profils/diaspora` conformes).

**Avancement :**
- [x] Kit UI de la référence copié dans `components/` : `ui.jsx` (PageHero, SectionHeader, CtaBand, Breadcrumb + JSON-LD, ProfileSelector, ComparisonTable, StatBand, PlanCards…), `Counter`, `Reveal`, `Accordion`, `FaqExplorer`, `TestimonialsExplorer`, `TestimonialsCarousel`, `BeforeAfterSlider`, `ProfileQuiz`, `ServicesExplorer`, `CompareToggle`, `QuoteCalculator`, `TableOfContents`, `ProcessStepper`, `JourneyPlayer` (+ `icons.jsx` et `ContactForm.jsx` à la racine pour leurs imports relatifs)
- [x] Contenus portés : `content/faq.js`, `content/profiles.js`, `content/profilesExtended.js`, `content/profilesMedia.js`, `content/testimonials.js` (FR + EN)
- [x] `lib/seo.js` porté (canonical auto-référencée + hreflang fr/en/x-default, règle §2.4 du cahier des charges)
- [x] Vues portées : `components/pages/{FaqView,NosServicesView,ProfilsHubView,ProfilView,TemoignagesView}.jsx` (les vues Connexion/Contact/EspaceClient/Home sont copiées pour la phase 4)
- [x] Visuels profils copiés : `public/images/profils/` (14 fichiers, 2,0 Mo)
- [x] Routes créées — FR : `/faq`, `/nos-services`, `/profils`, `/profils/[profil]` (4 slugs), `/temoignages` ; EN : miroir sous `/en/...` (avec `generateStaticParams` et `generateMetadata` en `await params` — exigence Next 16)
- [x] `app/sitemap.ts` : 10 nouvelles URLs par locale (lastmod 2026-12-14)

**Commits :**
- `p3.a` — kit UI + contenus + lib/seo + vues de la référence
- `p3.b` — 10 routes FR + 10 EN, visuels profils, sitemap

---

## Phase 4 — Refonte pages existantes (faite)

Objectif : accueil complétée EN, re-décoration des 5 pages de services, contact (POST conservé), authentification (Sanctum conservé), correctifs canonicals.

**Critère de validation :** parité visuelle avec la référence ; canonicals propres. ✅ **Validé** (captures contact / domiciliation / authentification sur-thème navy+or ; audit canonical : plus aucun `.php`).

**Avancement :**
- [x] Re-décoration des pages existantes obtenue par la combinaison phase 1 (tokens gelés) + phase 2 (couche référence) : accueil FR/EN, 5 pages de services, contact, authentification, CGU, publications rendent dans le design navy + or — captures 1440×900 vérifiées
- [x] **Logique métier intacte** : formulaire contact (POST `/api/v1/contact`), authentification Sanctum (login/register/token), tunnels de souscription, PWA — aucun comportement modifié, seul le style change
- [x] **Correctifs canonicals (21 fichiers)** : retrait du suffixe `.php` de tous les canonical/hreflang/x-default/og:url (`contact.php`, `fiscalite.php`, `creation_entreprise.php` → `-entreprise`, `/en/index.php` → `/en`) ; correction de JSON-LD de l'accueil (`#localbusiness.php` → `#localbusiness`, `og-cover.jpg.php` et `logo.jpg.php` → noms réels)
- [x] Accueil EN vérifiée : h1/h2/sections en anglais, aucune fuite française dans le DOM rendu ; les pages Profils / Témoignages / FAQ accessibles via la nav complètent le parcours EN

**Commits :**
- `p4.1` — correctifs canonicals et métadonnées (21 fichiers)
- `p4.2` — journal phase 4

---

## Phase 5 — Nettoyage (faite)

Objectif : purge des routes de test (`test-loaders`, `variations`, `qui-sommes-nous-2/3`, `test`…), fichiers morts, `console.log` (33 recensés), doublons d'assets.

**Critère de validation :** aucune route de test dans le build ; zéro `console.log`. ✅ **Validé** (0 occurrence restante ; pages publiques re-testées en HTTP 200 après purge).

**Avancement :**
- [x] Routes de test supprimées : `app/(site)/test`, `app/(site)/variations`, `app/test-loaders`, `app/(site)/qui-sommes-nous-2`, `app/(site)/qui-sommes-nous-3` (doublons SEO sans lien entrant, vérifié par recherche de références)
- [x] Sitemap nettoyé : retrait des entrées `/qui-sommes-nous-2`, `/qui-sommes-nous-3`, `/nos-3`, `/nos-4` (routes `/nos-3` et `/nos-4` n'existaient même plus — entrées mortes)
- [x] `styles/mobile-nav-override.css` supprimé (couvert par la couche référence depuis la phase 2)
- [x] **33 `console.log` purgés** : `GeneriqueFormulaire.tsx` (26), `Auth.tsx` (4), `SouscriptionNouveauFlux.tsx` (3) — suppression à parenthèses équilibrées (script `scripts/strip_console_logs.py`), zéro modification fonctionnelle
- [x] **Décision tunnel** : `souscription-nouveau-flux` **conservé** — ses routes `/paiement/[token]` et `/signature/[token]` sont référencées par `lib/routes.ts` (paymentLink/signatureLink, flux actif de l'espace client) ; fusion avec `tunnel-souscription` reportée à une évolution métier dédiée
- [x] Vérification post-purge : `/`, `/qui-sommes-nous`, `/authentification`, `/souscription-domiciliation`, `/contact`, `/espace-client` en HTTP 200

**Commits :**
- `p5.1` — purge routes de test + sitemap + mobile-nav-override.css
- `p5.2` — purge des 33 console.log
- `p5.3` — journal phase 5

---

## Phase 6 — Intégration et durcissement (faite)

Objectif : branchement de la modale sur `/api/v1/contact` ; harmonisation tokens des espaces connectés ; QA accessibilité (aria, focus, reduced-motion) ; responsive 991 / 768 / 575 ; build de production.

**Critère de validation :** QA a11y verte ; build de production vert. ✅ **Validé** (build : 89 pages générées, 0 erreur ; smoke tests production 200 ; captures 575/768 conformes).

**Avancement :**
- [x] **Modale de contact branchée sur l'API réelle** : `components/ContactForm.jsx` (utilisé par la modale globale et /faq) POST désormais vers `/api/v1/contact` via `lib/api.ts` (mêmes champs que `components/contact/Contact.tsx` : nom, email, sujet, message, site) — états `sending` / `error` / `success`, bouton désactivé pendant l'envoi, libellés FR/EN ajoutés (`form.submitting`)
- [x] Accessibilité : héritée de la référence — `aria-expanded` sur burger/accordéons/dropdowns, `role="menu"` + `role="menuitem"` sur le profil, `role="dialog"` + focus de fermeture sur la modale, `role="status"` sur les succès de formulaire, Escape partout (dropdown, tiroir, profil, modale), `prefers-reduced-motion` ajouté en phase 1
- [x] Responsive : capture 575×800 /faq et 768×900 /profils/diaspora sur le build de production — bannières, top-bar, burger et hero propres ; les seuils 991/768/575 de la référence sont inclus dans `reference-theme.css`
- [x] Espaces connectés : rendus dans le thème gelé via les tokens communs (harmonisation progressive assumée — les écrans dashboard/admin gardent leurs composants internes, seul la palette est unifiée)
- [x] **Build de production vert** : `npm run build` → compilé en 9,6 s, 89 pages statiques générées, 0 erreur ; les 10 nouvelles routes pré-rendues (SSG) ; plus aucune route de test dans le build ; smoke tests sur `next start` : `/`, `/faq`, `/nos-services`, `/profils/diaspora`, `/en/faq` → 200

**Commits :**
- `p6.1` — modale branchée sur /api/v1/contact (post réel + états)
- `p6.2` — journal phase 6 et bilan

---

## Bilan de la refonte (2026-12-14)

| Phase | Livrable | État |
| --- | --- | --- |
| 0 — Gouvernance | branche dédiée, push vérifié, journal | ✅ |
| 1 — Socle design | tokens navy+or gelés, next/font, transitions réparées | ✅ |
| 2 — Navigation | Header/NavLinks/Footer référence + trio transverse | ✅ |
| 3 — Nouvelles pages | 10 routes FR + 10 EN (faq, nos-services, profils ×5, temoignages) | ✅ |
| 4 — Pages existantes | re-décoration, canonicals corrigés (21 fichiers), logique intacte | ✅ |
| 5 — Nettoyage | routes de test purgées (-1 272 lignes), 33 console.log, CSS mort | ✅ |
| 6 — Durcissement | modale → API réelle, a11y, responsive, build prod vert | ✅ |

**Commits poussés sur `feat/ui-refonte-reference`** : p0 → p6 (voir historique du dépôt). Aucun commit direct sur `whole-codebase` ; la fusion se fera par Pull Request après recette visuelle.

---

## Décisions et notes

- **Token GitHub** : le premier PAT (fine-grained) n'avait pas `Contents: Read and write` — push en 403. Token corrigé par l'utilisateur le 2026-12-14 ; push vérifié sur les deux dépôts.
- **Branches de test** : `test/commit-check` créées puis supprimées sur les deux dépôts après vérification des droits.
- **navigation-fixes.css** : jamais importé dans le site actuel ; son contenu (correctifs nav) est couvert et dépassé par la couche référence — fichier non réintégré.
- **mobile-nav-override.css** : purgé en phase 5 (contenu couvert par `reference-theme.css`).
- **Marque** : la marque dorée `brand-mark` (F) de la référence remplace l'`<img>` logo.jpg du header et du footer, pour une parité totale avec le design cible.
- **Toggle sombre/clair retiré** : le thème navy est gelé depuis la phase 1 ; le bouton (desktop + mobile) n'aurait plus eu d'effet et créait une attente de mode clair non tenue.
- **Publications / Qui sommes-nous** : absents de la nav de la référence mais conservés dans la colonne « Navigation » du footer (aucune page orpheline).
- **souscription-nouveau-flux** : conservé (routes de paiement/signature actives de l'espace client) ; fusion avec `tunnel-souscription` à traiter comme évolution métier.
- Le dépôt API `cloned_fedpawa_api` n'a pas besoin de branche dédiée : **aucune modification backend n'a été requise** (la modale appelle `/api/v1/contact` déjà existant).

## Blocages

- (aucun à ce jour)

---

# feat/alt-prod — construction par copie sélective (15 décembre 2026)

Décisions du commanditaire (arbitrages des 6 conflits du plan) :
- Conflit 1 = Option 1 (thème sombre navy/or, copie app/reference-theme.css)
- Conflit 2 = Option A (vitrine ALT : faq, nos-services, profils, témoignages)
- Conflit 3 = paramètre [profil] (suit la vitrine ALT)
- Conflit 4 = Option 1 (kit UI PROD non consommé supprimé)
- Conflit 5 = lien de paiement réutilisable
- Conflit 6 = Option 1 (Header/NavLinks ALT) + précision : menu Profils déroulant comme Services

Journal des phases :
- P0 (eaf8b1f) : branche feat/alt-prod créée depuis feat/ui-refonte-48h (ea10a3a) ; SUIVI.md copié.
- P1 (d84a396, 6318f61) : purge routes de test (test, variations, qui-sommes-nous-2/3, test-loaders),
  composants de test, artefacts .bak/.tmp, CSS morts (mobile-nav-override, navigation-fixes),
  34 console.log retirés, @anthropic-ai/claude-code retiré de package.json. (A1-A8)
- P2 (e341880) : app/reference-theme.css copié et importé après globals.css dans les 2 layouts FR/EN ;
  next/font (Playfair Display + Open Sans, variables --font-playfair/--font-open-sans) dans les 3
  layouts ; balises link Google Fonts retirées. (B1-B3, conflit 1)
- P3 (8b51563 + fix Locale) : Header, NavLinks, Footer ALT + PromoBanner, ContactModal, ContactForm,
  BackToTop, icons.tsx copiés ; content/site.js, content/services.js, content/profiles.js copiés ;
  lib/routes.ts PROD conservée (clés identiques, D2 sans action) + export type Locale ;
  NOUVEAU : menu « Profils » déroulant dans NavLinks (même pattern que Services : hover, clic,
  Escape, fermeture au changement de page, aria-haspopup/expanded, footer « Tous les profils → »). (C1-C5, D1, conflit 6)
- P4 : vitrine ALT copiée (conflit 2 option A) — 5 vues components/pages/*, kit ui.tsx, composants
  d'expérience (ProfileQuiz, QuoteCalculator, JourneyPlayer, ProcessStepper, BeforeAfterSlider,
  CompareToggle, StatRings via ui.tsx, Reveal, TableOfContents, TestimonialsCarousel), explorateurs
  ALT (FaqExplorer, ServicesExplorer, TestimonialsExplorer, Accordion), Counter ALT, contenus
  content/{faq,testimonials,profilesExtended,profilesMedia}.js, 14 visuels public/images/profils/*,
  routes app/(site) + app/en en [profil] ; suppression pages vitrine PROD, kit components/ui/
  {Hero,CTA,Breadcrumb,BreadcrumbJsonLd,BreadcrumbList,index.ts}, composants vitrine PROD
  (ComparisonTable, CtaBand, LinksRow, ObstaclePairs, ProfileSelector, ProofBand, SectionHeader),
  components/profils/, lib/content/ ; lib/seo.ts PROD conservée (contrat identique, D5) ;
  lib/i18n/pages/ conservée (encore importée par lib/i18n.ts) ; icons.tsx fusionné (7 icônes ALT
  ajoutées au fichier typé PROD, info conservé) ; import TrustLogos de Home.tsx réorienté. (C2-C4)
- P5 (b7cd8bc) : sitemap ALT copié (16 nouvelles URLs, entrées mortes retirées) ;
  20 pages .php des canonicals/hreflang/x-default/og:url corrigées (méthode ALT 0c4d776) ;
  JSON-LD accueil (#localbusiness.php, og-cover.jpg.php, logo.jpg.php) corrigé ;
  components/seo/jsonld.tsx : URLs services sans .php (domiciliation, creation_entreprise →
  creation-entreprise, fiscalite, oapi, contrats, FR+EN). (D3, D4, D6)
- Conflit 5 (paiement réutilisable) : constaté déjà satisfait — l'API Laravel actuelle (8 déc.)
  n'a plus d'endpoint /payment-link/consume ; PaymentLinkController::show() ne consomme pas le
  token (« utilisable plusieurs fois, valable 3h ») ; le frontend PROD n'appelle jamais consume.
  La page intermédiaire ALT paiement/[token] (41a1c26) appartient à un flux obsolète et n'est
  PAS copiée (son bouton onClick + redirect serait de plus un bug en composant serveur). Aucun code.
- P6 : build production OK (90 pages) après copie du Counter ALT (crash prerender /profils/*) ;
  retrait de public/sitemap.xml statique qui masquait le sitemap dynamique (38 URLs servies) ;
  recette : 38/38 URLs sitemap en 200, 404 FR/EN OK, canonicals sans .php vérifiés dans le HTML
  rendu, JSON-LD FAQPage + BreadcrumbList présents, nav FR/EN complète (menu Profils déroulant OK),
  thème or #D4AF37 présent dans les chunks CSS.
- P7 : push feat/alt-prod.

## Correctif des 30 défaillances de l'audit (série de 10 commits)

Convention : 1 commit = 3 défaillances (demande commanditaire). Chaque correctif
est vérifié (navigateur headless : computed styles / classes / rendu) avant commit.

### Commit C1 — F1 + F2 + F3 (P0)
- F1 : globals.css confiné dans @layer legacy ; les couches non-layered
  (reference-theme.css, legacy-complex.css) gagnent la cascade quelle que soit
  l'ordre d'émission des chunks Next (constaté : sombre AVANT clair malgré
  l'ordre des imports — l'approche « import en dernier » du remède initial
  était insuffisante). Point d'entrée unique styles/theme-order.css (@imports
  ordonnés) consommé par les layouts FR/EN. Vérifié : body = rgb(10,20,36)
  = #0A1424, --color-text-main = #C3CEE0.
- F2 (option commanditaire : extraction chirurgicale, pas d'import intégral) :
  scripts/extract_complex.py génère styles/legacy-complex.css (908 règles ;
  critères : toutes les classes du sélecteur utilisées dans le JSX routé ET
  au moins une classe absente de globals/reference-theme → zéro conflit de
  cascade, vérifié programmatique). complex.css déplacé en styles/complex.css
  (archive, jamais importée). stats-wrap etc. déjà couverts par reference-theme
  → correctement exclus par le filtre.
- F3 : /authentification restylée par l'extraction (.auth-wrapper, .auth-tabs,
  .form-container, .auth-feature svg 20px). Vérifié navigateur.

### Commit C2 — F4 + F5 + F6 (P0) — réglés par l'extraction C1, figés par vérification
- F4 : /contact — .info-icon/.qa-icon 50px, svg interne 24px (plus de 1152×1152).
- F5 : .reveal.visible { opacity:1 } présent en legacy-complex.css ligne 332 →
  RevealOnScroll (PROD, .visible) et markup ALT (.reveal) compatibles ; vérifié :
  opacity 1 après scroll, plus de sections invisibles.
- F6 : .hero-proof flex/gap 36px/border-top, 3 blocs — plus de paragraphe collé.

### Commit C3 — F7 + F8 + F9 (P1) — corollaires directs de la correction de cascade C1
- F7 : mosaïque de design systems réglée — la teinte crème des héros ALT et les
  écrans bruts des pages métier venaient des tokens clairs de globals.css qui
  gagnaient la cascade. Vérifié navigateur : /nos-services (.page-hero navy
  rgb(10,20,36), texte #C3CEE0), /domiciliation (body + .section-alt navy),
  /cgu (.legal-section padding 60px, texte clair). Un seul habillage sombre
  sur tout le parcours accueil → services → métier.
- F8 : header .scrolled — liens rgb(195,206,224) (#C3CEE0) sur fond bleu nuit,
  lien actif or #D4AF37 (plus de navy sur navy).
- F9 : sommaire latéral — items #8FA0BC sur boîte sombre translucide,
  item actif or ; couple fond/couleur lisible (plus de #1E293B sur sombre).

### Commit C4 — F10 + F11 + F12 (P1)
- F10 : app/not-found.tsx passe au point d'entrée unique styles/theme-order.css
  (comme les layouts). Vérifié navigateur : /page-inexistante rend body
  rgb(10,20,36) + Header/Footer de la référence (plus de page claire branchée
  sur un chrome sombre).
- F11 : kickers internes B1-B7 remplacés par des sur-titres éditoriaux
  (Chiffres et avis, Études de cas, Comparer les formules, Trouvez votre
  réponse, Votre situation, Obstacles et réponses, Le parcours, Preuves et
  résultats, Questions fréquentes, Comment ça marche). Vérifié sur
  /faq, /temoignages, /nos-services, /profils/diaspora.
- F12 : slot « demo » de la top-bar (« Douala, Cameroun », doublon de
  l'adresse) remplacé par un téléphone cliquable tel:+237691704802 — clé
  renommée demo → phone dans content/site.js (FR/EN) et SharedDict.
  Vérifié navigateur : +237 691 70 48 02 rendu, span demo disparu.

### Commit C5 — F13 + F14 + F15 (P1/P0)
- F13 : registres d'icônes — second `close` dupliqué supprimé de
  components/icons.tsx (artefact de la fusion ALT+PROD, TS1117) ; clé `info`
  ajoutée à components/site/icons.tsx dont le fallback ICONS.info était
  pendanite ; avertissement console en dev si un nom est inconnu (SVG vide
  sans erreur avant).
- F14 : une seule implémentation de formulaire court — components/ContactForm.tsx
  (PROD, POST /api/contact inexistant) supprimée ; FaqExplorer réorienté vers
  components/site/ContactForm.tsx (ALT, i18n t.form). Le registre d'icônes
  typé (components/icons.tsx) est conservé comme seul registre pour le chrome ;
  site/icons.tsx reste le jeu vitrine ALT.
- F15 (P0) : le formulaire court poste réellement vers POST /api/v1/contact
  (même endpoint que la page /contact), payload {nom, email, telephone, sujet,
  message, site}, états sending/error/success, mapping d'erreurs ApiError
  (status > 0 → message serveur, sinon errorConn). Nouvelle clé form.errorConn
  FR/EN dans content/site.js. Vérifié navigateur : soumission réelle déclenchée,
  message de connexion affiché (API Laravel injoignable depuis la sandbox).

### Commit C6 — F16 + F17 + F18 (P0/P1)
- F16 (P0) : bloc newsletter retiré des pages témoignages FR/EN et composant
  Newsletter supprimé — POST /api/newsletter inexistant côté Next ET côté
  Laravel (option « honnête » du remède : pas de promesse d'inscription qui
  échoue systématiquement). À réintroduire quand l'endpoint Laravel existera.
- F17 (P1) : polyfill is-active corrompu et mort (« .main-nav aref] »,
  ciblage .nav-dropdown vs markup .nav-drop, try/catch silencieux) supprimé
  des deux layouts FR/EN — le state isActive de NavLinks.tsx gère déjà
  l'état actif côté client. Vérifié : script absent du HTML servi.
- F18 (P1) : les cinq ancres du dropdown Services (/nos-services#domiciliation,
  #creation, #fiscalite, #oapi, #contrats) atterrissent toutes correctement
  (id={s.slug} sur les cartes du ServicesExplorer, présent depuis P3/P4).
  Vérifié navigateur : les 5 ancres → top=0, plus d'atterrissage en haut de
  page sans déplacement.

### Commit C7 — F19 + F20 + F21 (P2/P0)
- F19 : décision assumée = suppression du code dormant — section complète
  html[data-mode="light"] (~70 lignes + règles .mode-toggle soleil/lune +
  sélecteur responsive) retirée de reference-theme.css : le Header ALT
  n'a plus de bascule et le site est sombre par défaut.
- F20 : chrome initial réduit — top-bar masquée sous 992px ; header
  non-scrolled 22px → 14px (10px sous 575px) ; bandeau promo sur UNE
  ligne tronquée sur mobile (au lieu d'une colonne à 106px). Vérifié
  navigateur (viewport 390px) : contenu utile à 115px (promo 46 + header
  69), contre ~175px+ avant — objectif < 120px atteint.
- F21 : pages gardées sans écran blanc — useUserPageGuard gagne le statut
  "error" (API injoignable) distinct de "denied" (redirection en cours) ;
  SouscriptionGuarded : PageLoader pendant checking + message « Service
  momentanément indisponible » avec liens accueil/contact sur error ;
  TunnelGuarded : idem (et plus de bloc « Accès requis » flashé pendant
  la vérification).

### Commit C8 — F22 + F23 + F24 (P1/P2)
- F22 : débordement du header à 1024px corrigé — media query 993-1200px :
  nav gap 28→12px, letter-spacing 0.10→0.05em, header gap 30→14px,
  nav-actions gap 18→12px + padding de sécurité. Vérifié navigateur :
  bord droit de .nav-actions = 1012px ≤ 1024px (plus de débordement).
- F23 : apparitions moins punitives — Reveal : seuil 0.12 → 0.05,
  rootMargin -40px, éléments déjà dans le viewport au montage révélés
  immédiatement (plus d'espaces vides sur scroll rapide / ancre / clavier),
  transition 0.7s → 0.45s. Vérifié : sections révélées dès le scroll.
- F24 : tiroir mobile — .nav-backdrop (rgba noir 0.55, z-index 105) rendu
  avec le tiroir, clic pour fermer ; remplace le voile non cliquable
  body.nav-open::after (z-index 94) ; WhatsApp/retour-haut (z-index 80)
  restent sous le rideau, tiroir au-dessus (110). Vérifié : ouverture →
  rideau opacity 1, clic → fermeture du tiroir.

### Commit C9 — F25 + F26 + F27 (P2/P0)
- F25 : bandeau promo contextuel — exclu des routes gardées/authentification
  (authentification, souscription*, tunnel-souscription, espace-client,
  dashboard, admin, mot-de-passe-oublie, verification-email) ; la fermeture
  n'est plus un veto définitif (fedpawa-promo-closed-at, réapparition après
  7 jours). Vérifié navigateur : présent sur /, absent de
  /souscription-domiciliation.
- F26 : métriques invérifiables/contradictoires reformulées sans chiffre non
  sourcé — bande confiance du footer (« 250+ entreprises », « 4,9/5 », « 9
  jours (2024) », « 96 % ») remplacée par des engagements vérifiables alignés
  sur le tableau des services (100 % en ligne, réponse 24 h, délai cible
  7 à 15 jours ouvrés, diagnostic 30 min offert) ; kickers profils (« 84
  entreprises », « 126 entrepreneurs », « 18 implantations », « 34 PME ») et
  FAQ (« 9 jours en moyenne constatée en 2024 ») reformulés sans revendication
  invérifiable.
- F27 : crash du tunnel corrigé — validateFile et MAX_FILE_SIZE déplacés au
  niveau module dans GeneriqueFormulaire.tsx (étaient dans le composant
  parent, hors de portée de DropzoneGen : ReferenceError au dépôt d'un
  document trop lourd/de mauvais type) ; destructuration onReject complétée
  dans DropzoneGen (erreur TS structurelle pré-existante). Syntaxe vérifiée
  tsc.

### Commit C10 — F28 + F29 + F30 (P0/P2)
- F28 : les erreurs TypeScript structurelles sont corrigées (60 diagnostics
  non-« implicit any » → 0) : refs non typées (BeforeAfterSlider,
  ProcessStepper, Reveal, JourneyPlayer, TestimonialsCarousel, ContactModal),
  clearInterval avec null, dataset casté (Timeline), ref callback void
  (Timeline), base SVGProps (icons.tsx ×2), profil fallback non-null
  (ProfilView), garde spec.gammes (GeneriqueFormulaire), cast err.body
  (ContactForm), scores typés (ProfileQuiz). Scripts npm ajouté :
  `npm run typecheck` (tsc --noEmit) — check séparé, build non bloqué.
  Restent ~143 implicit-any des composants vitrine ALT (à typer par vagues,
  ui.tsx d'abord — cf. remède initial, lot suivant).
- F29 : contrats de props du kit ui.tsx explicités (KitProps, tout
  optionnel) et sémantique badge/kicker documentée avec fallback
  kicker=badge (les contenus passés ne sont plus perdus silencieusement).
- F30 : résidus supprimés — app/fr/dashboard/skills (page « Skills
  Management Page » servie en 200 hors locale, désormais 404), hero_skyline
  .jpg/.webp (référencés nulle part) ; placeholders téléphone corrigés en
  « +237 6XX XX XX XX » (5 specs souscription + page paiement-conseil-fiscal).

### Bilan de la série (C1 → C10)
- 30 défaillances traitées en 10 commits (3 par commit, demande commanditaire).
- Constat transversal : une partie des P0 (F4, F5, F6, F7, F8, F9) découlait
  d'une cause unique — la cascade CSS — réglée au commit C1 par le confinement
  de globals.css dans @layer legacy ; ces défaillances sont « réglées par
  construction » et figées par vérification navigateur.
- Décisions d'arbitrage notables :
  * F2 : extraction chirurgicale de complex.css (option commanditaire), pas
    d'import intégral — zéro conflit de cascade, 908 règles vivantes sur 1 107.
  * F16 : retrait du bloc newsletter (endpoint inexistant) plutôt qu'un
    branchement bidon — à réintroduire quand l'API Laravel existera.
  * F19 : suppression du mode clair dormant (décision « assumée » du Header ALT).
  * F26 : reformulation sans chiffre invérifiable (option remède 1) tant que
    des données réelles ne sont pas fournies.
- Recette finale : 11/11 URLs testées en 200 (404 attendue sur
  /page-inexistante et /fr/dashboard/skills), thème sombre #0A1424 partout,
  zéro erreur console, build production OK, tsc sans erreur structurelle
  (143 implicit-any restants, lot suivant documenté).

---

## Retours recette live du 2026-12-15 (site vu par le commanditaire)

Sept constats remontés après consultation du site en ligne ; corrigés en
7 commits thématiques sur `feat/alt-prod`.

### R1 — Fond des heroes de pages internes trop clair (bloquant)
- Cause réelle : cascade CSS incomplète — le `.page-hero` clair de
  `globals.css` (@layer legacy) posait `background-image` (aucune règle
  non-layered ne le contrait) et son `::before` legacy (liseré or 4px)
  n'était pas réinitialisé par `reference-theme.css`, dont l'aurore sombre
  était donc peinte dans une bande de 4px : le dégradé clair transparaissait.
- Correctif (reference-theme.css) : l'image gratte-ciel `hero_page_band.jpg`
  (celle du site whole-codebase) devient le fond de `.page-hero`, sous un
  voile nuit 0.92 → 0.66 ; `::before`/`::after` réinitialisent
  width/height/border/opacity. Cercle décoratif legacy neutralisé.
- Vérifié sur /contact, /domiciliation : titre crème lisible, sous-titre or.

### R2 — Footer : bloc « FEDPAWA en confiance / you can trust » trop haut
- Remplacé par une bande d'annonce TV : pleine largeur, 54px de haut,
  les 4 engagements défilent en boucle (26s, losanges or, pause au survol,
  reduced-motion respecté, piste dupliquée aria-hidden).
- EN : footerTrust aligné sur les engagements FR (compteurs sans source
  4.9/5, 9 days, 96 % retirés — F26 appliqué à l'anglais).

### R3 — Icône de marque → vrai logo
- Header et footer : carré « F » remplacé par logo.jpg (48px, coins arrondis,
  liseré or — même traitement que whole-codebase).

### R4 — Parité FR/EN de la page d'accueil
- Les deux locales rendent la même structure : bandeau preuves, visuel hero,
  intro services, section différence (visuel + colonnes + signature),
  spécialités, chiffres, témoignages, logos partenaires, CTA final.
- Dictionnaire EN complété (traductions du FR ; servicesIntro était resté
  en français) ; FR reçoit le CTA final traduit. Eyebrow EN aligné.

### R5 — Section « La différence » : layout cassé + image trop grande
- Cause : blocs CSS absents de l'extraction chirurgicale (.profile-section,
  .profile-layout, .profile-columns, .drop-cap, .hero-eyebrow) — l'image
  occupait toute la largeur du conteneur.
- Correctif : blocs réintégrés dans legacy-complex.css + .profile-visual
  borné à 365px (~75 % de la colonne visuelle ≈ 480px, demande commanditaire).

### R6 — Pages services dédiées inaccessibles
- Les pages existaient (/domiciliation, /creation-entreprise, /fiscalite,
  /oapi, /contrats — mêmes composants que whole-codebase, tarifs inclus)
  mais rien n'y pointait. Menu « Nos services », colonne services du footer
  et fiches de /nos-services (« Voir la page dédiée → ») pointent désormais
  vers les pages dédiées ; helpers dedicatedServiceRoute()/Routes().

### R7 — Parcours de souscription
- Les CTA EN des pages services pointaient vers /en/souscription/* qui
  n'existe pas (404) : centralisés via souscriptionHref(locale, slug) vers
  les pages EN réelles (/en/souscription-domiciliation, /en/conseil-juridique
  -fiscal/souscription, /en/protection-oapi/souscription,
  /en/redaction-contrats/souscription, /en/creation-entreprise/souscription).
- Les hrefs FR codés en dur deviennent sensibles à la locale ; le paramètre
  ?pack= est conservé côté FR.
- Recette : 15 routes de souscription FR/EN en 200, formulaire générique
  vérifié visuellement (stepper 5 étapes), build production OK (90+ pages),
  404 conservée, JSON-LD en place.
