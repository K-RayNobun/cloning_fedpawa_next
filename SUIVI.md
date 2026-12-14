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

## Phase 6 — Intégration et durcissement (à venir)

Objectif : branchement de la modale sur `/api/v1/contact` ; harmonisation tokens des espaces connectés ; QA accessibilité (aria, focus, reduced-motion) ; responsive 991 / 768 / 575 ; Lighthouse.

**Critère de validation :** score Lighthouse performance et accessibilité en hausse ; QA a11y verte ; build de production vert.

**Avancement :**
- [ ]

**Commits :**
- (à venir)

---

## Décisions et notes

- **Token GitHub** : le premier PAT (fine-grained) n'avait pas `Contents: Read and write` — push en 403. Token corrigé par l'utilisateur le 2026-12-14 ; push vérifié sur les deux dépôts.
- **Branches de test** : `test/commit-check` créées puis supprimées sur les deux dépôts après vérification des droits.
- Le module `navigation-fixes.css` n'est importé nulle part dans le site actuel : son contenu sera réintégré (ou purgé) lors de la phase 2 selon ce qui survit à la réécriture du Header.
- `mobile-nav-override.css` n'est importé que par le layout FR : la phase 2 le remplace par la feuille unique de la référence, importée par les deux layouts.

## Blocages

- (aucun à ce jour)
