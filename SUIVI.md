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

## Phase 2 — Navigation (à venir)

Objectif : réécriture Header / NavLinks sur le modèle de la référence (tiroir mobile plein écran, accordéons localisés, aria, état `scrolled`, dropdown clavier, profil réactif) ; footer 4 colonnes ; PromoBanner ; ContactModal ; BackToTop.

**Critère de validation :** menu mobile conforme aux figures 1 et 2 du rapport sur mobile réel ; FR et EN complets.

**Avancement :**
- [ ]

**Commits :**
- (à venir)

---

## Phase 3 — Nouvelles pages (à venir)

Objectif : portage `components/ui.jsx`, `content/*.js`, `lib/seo.js` ; création FAQ, profils (hub + 4 pages), témoignages, nos-services ; copie des visuels profils ; sitemap et routes.

**Critère de validation :** 10 nouvelles routes FR + 10 EN navigables, données structurées validées.

**Avancement :**
- [ ]

**Commits :**
- (à venir)

---

## Phase 4 — Refonte pages existantes (à venir)

Objectif : accueil complétée EN, re-décoration des 5 pages de services, contact (POST conservé), authentification (Sanctum conservé), correctifs canonicals.

**Critère de validation :** parité visuelle avec la référence ; canonicals propres.

**Avancement :**
- [ ]

**Commits :**
- (à venir)

---

## Phase 5 — Nettoyage (à venir)

Objectif : purge des routes de test (`test-loaders`, `variations`, `qui-sommes-nous-2/3`, `souscription-nouveau-flux`, `test`…), fichiers morts, `console.log` (33 recensés), doublons d'assets.

**Critère de validation :** aucune route de test dans le build ; zéro `console.log`.

**Avancement :**
- [ ]

**Commits :**
- (à venir)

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
