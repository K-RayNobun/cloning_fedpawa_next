# CHAPITRE 3 — Matrice des pages et arbitrages

Base factuelle : `git ls-tree -r --name-only` filtré sur `app/**/page.tsx` par branche,
différences calculées par `comm` (16/12/2026). gemini = 88 pages, alt-prod = 94 pages,
78 pages communes dont 55 différentes et 23 identiques.

## 3.1 Pages présentes uniquement dans gemini_on_test (10)

| Page | Nature | Arbitrage |
|---|---|---|
| `app/(site)/souscription-nouveau-flux/paiement/[token]/page.tsx` | **Page de paiement dynamique par lien e-mail** (facture + Mobile Money) — cœur du fix `daa8fa8` | **AJOUT (copier)** — obligatoire, cf. D4 |
| `app/(site)/profils/[slug]/page.tsx` | Ancienne route détail profil (paramètre `[slug]`) | **PURGE** — remplacée par alt-prod `profils/[profil]` |
| `app/en/profils/[slug]/page.tsx` | Idem EN | **PURGE** |
| `app/(site)/qui-sommes-nous-2/page.tsx` | Variation éditoriale de test | **PURGE** |
| `app/(site)/qui-sommes-nous-3/page.tsx` | Variation éditoriale de test | **PURGE** |
| `app/(site)/test/page.tsx` | Page de test | **PURGE** |
| `app/(site)/variations/page.tsx` | Page de test | **PURGE** |
| `app/test-loaders/page.tsx` | Page de test des loaders | **PURGE** |
| `app/en/dashboard/skills/page.tsx` | Page orpheline (aucune `en/dashboard/page.tsx` des deux côtés) | **PURGE** |
| `app/fr/dashboard/skills/page.tsx` | Page orpheline sous `app/fr/` (topologie locale absente d'alt-prod) | **PURGE** |

Piège : purger `profils/[slug]` **sans** copier `components/profils/ProfilePage.tsx` ni
`components/profils/ProfileSelector.tsx` (composants gemini-only liés à l'ancienne vitrine,
cf. chap. 4) — alt-prod fournit `components/pages/ProfilView.tsx` + route `[profil]`.

## 3.2 Pages présentes uniquement dans feat/alt-prod (16)

| Page | Nature | Arbitrage |
|---|---|---|
| `app/(site)/profils/[profil]/page.tsx` | Détail profil, paramètre renommé `[profil]` + visuels | **SOCLE (garder)** |
| `app/en/profils/[profil]/page.tsx` | Idem EN | **SOCLE** |
| `app/en/client/details/page.tsx` | Miroir EN de `client/details` | **SOCLE** |
| `app/en/espace-admin/contrats-signes/page.tsx` | Miroir EN admin | **SOCLE** |
| `app/en/espace-admin/paiements-virements/page.tsx` | Miroir EN admin virements | **SOCLE** |
| `app/en/espace-client/parametres/page.tsx` | Miroir EN | **SOCLE** |
| `app/en/espace-client/signature/page.tsx` | Miroir EN | **SOCLE** |
| `app/en/espace-client/signature/[id]/page.tsx` | Miroir EN | **SOCLE** |
| `app/en/espace-client/signatures/page.tsx` | Miroir EN | **SOCLE** |
| `app/en/souscription-nouveau-flux/signature/[token]/page.tsx` | Miroir EN signature par lien | **SOCLE** |
| `app/en/souscription/conseil-fiscal/page.tsx` | Miroir EN souscription | **SOCLE** |
| `app/en/souscription/contrats/page.tsx` | Miroir EN | **SOCLE** |
| `app/en/souscription/creation-entreprise/page.tsx` | Miroir EN | **SOCLE** |
| `app/en/souscription/domiciliation/page.tsx` | Miroir EN | **SOCLE** |
| `app/en/souscription/oapi/page.tsx` | Miroir EN | **SOCLE** |
| `app/en/souscription/signature-paiement/page.tsx` | Miroir EN | **SOCLE** |

Vérification complémentaire exécutée : `app/(site)/client/` n'existe que comme
`client/details/` **des deux côtés** (aucune page `client/page.tsx` d'aucun côté) — rien à
arbitrer ; `app/(site)/souscription-nouveau-flux/signature/[token]/page.tsx` existe **des deux
côtés** ; `app/en/dashboard/page.tsx` n'existe **ni** côté gemini **ni** côté alt-prod (les
pages `skills` de gemini sont donc bien orphelines).

## 3.3 Pages communes — points de vigilance

78 pages communes ; 55 diffèrent entre les branches, 23 sont identiques octet pour octet.

**Groupe A — pages en FUSION (gemini a des correctifs fonctionnels dessus)** :
- `app/(site)/souscription-domiciliation/page.tsx` (conflit, chap. 2 §2.4) ;
- les 5 pages `app/(site)/souscription/{conseil-fiscal,contrats,creation-entreprise,
  domiciliation,oapi}/page.tsx` (prises gemini : alt-prod est resté au niveau du merge-base
  sur ces 5 fichiers — vérifié par `git diff --name-only ea10a3a..origin/feat/alt-prod`).

**Groupe B — pages où seul alt-prod a changé (prendre alt-prod sans hésiter)** :
31 pages FR + EN vitrine/admin/espaces : `admin-dashboard`, `admin-document`,
`admin/{mails,publications}`, `authentification` (la page est alt-only ; le composant
`Auth.tsx` est en FUSION), `cgu`, `contact`, `contrats`, `creation-entreprise`,
`domiciliation`, `espace-client`, `espace-client/parametres`, `faq`, `fiscalite`,
`mot-de-passe-oublie`, `nos-services`, `oapi`, `page.tsx` (accueil FR/EN),
`paiement-conseil-fiscal`, `politique-confidentialite`, `profils`, `qui-sommes-nous`,
`temoignages`, `tunnel-souscription`, `verification-email` + leurs miroirs EN.

**Groupe C — pages identiques (aucune action)** : les 23 restantes.

Piège de recette : après fusion, l'accueil FR/EN et la vitrine viennent d'alt-prod (thème
navy/or) ; les pages `souscription/*` viennent de gemini (correctifs phase 2). Les deux
doivent coexister visuellement — vérifier en recette que les pages gemini prises
n'héritent d'aucun style cassé par la purge CSS alt-prod (F1–F3) ; si un style manque,
le ré-ajouter dans `globals.css` fusionné plutôt que de restaurer des CSS supprimés.

## 3.4 Table de décision pages

| Origine | Pages | Action |
|---|---|---|
| alt-prod (socle) | 94 − 0 | Garder toutes |
| gemini (ajout) | `paiement/[token]/page.tsx` | Copier |
| gemini (prises) | 5 × `souscription/*/page.tsx` | Copier depuis gemini |
| gemini (fusion) | `souscription-domiciliation/page.tsx` | Fusion manuelle |
| gemini (purge) | 9 pages (test, variations, qui-sommes-nous-2/3, test-loaders, profils `[slug]` ×2, skills ×2) | Ne pas copier |
