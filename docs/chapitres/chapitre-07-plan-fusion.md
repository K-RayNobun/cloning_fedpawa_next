# CHAPITRE 7 — Plan de fusion fichier par fichier (table de décision consolidée)

Convention : la branche cible part de `feat/alt-prod`. « Copier gemini » = écraser le fichier
cible par la version `origin/gemini_on_test`. Toute opération = 1 commit unitaire
(message `fusion(cible): <fichier> — <arbitrage>`).

## 7.1 Étape A — Les 4 ajouts gemini (copie directe)

| # | Fichier | Pourquoi |
|---|---|---|
| A1 | `app/(site)/souscription-nouveau-flux/paiement/[token]/page.tsx` | Page de paiement par lien e-mail (D4). Absente d'alt-prod |
| A2 | `components/souscription-domiciliation/PaiementDynamiqueClient.tsx` | Client de A1 (D4) |
| A3 | `components/souscription-generique/GeneriqueGuarded.tsx` | Garde d'authentification générique (`c45ac12`) |
| A4 | `RAPPORT_CHANGEMENTS.md` | Documentation des fixes (traceabilité) |

## 7.2 Étape B — Les 8 prises gemini (alt-prod au niveau du merge-base, copie directe)

| # | Fichier | Contenu du fix gemini |
|---|---|---|
| B1 | `next.config.ts` | CSP `connect-src` toujours + API (D5) ; suppression des 2 rewrites `[token]` (D4). **Entier, sans fusion** |
| B2 | `components/espace-admin/virements/VirementsList.tsx` | Appels authentifiés Bearer, `preuveUrl` calculé, boutons authentifiés (`a2e1115`) |
| B3 | `components/souscription-domiciliation/OpenSignCanvas.tsx` | `setHasSignature(true)` au tracé (`daa8fa8`) |
| B4–B8 | `app/(site)/souscription/{conseil-fiscal,contrats,creation-entreprise,domiciliation,oapi}/page.tsx` | Alignement phase 2 paiement → signature (`4461534`, `8e18551`) |

## 7.3 Étape C — Les 6 fusions manuelles champ par champ

| # | Fichier | Prendre d'alt-prod | Ajouter depuis gemini |
|---|---|---|---|
| C1 | `app/globals.css` | Tout (thème navy/or, purges F1–F3, +6 lignes) | Les 29 lignes gemini : dropdown SERVICES `position:absolute`, styles virement/sous-étape 2.c ; retirer la mention CSS newsletter résiduelle (D7) |
| C2 | `components/authentification/Auth.tsx` | Refonte navigation/thème + `<button type="button">` a11y (`8bad5ae`) | `method="dialog"` sur les `<form>` login/inscription (fuite GET mot de passe) ; `validateFile` si présente à ce niveau |
| C3 | `app/(site)/souscription-domiciliation/page.tsx` | Habillage | Alignement phase 2 paiement → signature |
| C4 | `components/souscription-domiciliation/SouscriptionNouveauFlux.tsx` | Habillage | **Tout le bloc fonctionnel virement** : rendu sous-étape 2.c (suppression du `&& false`), init transmet le montant, polling statut 10 s, poller dossier 15 s → bascule signature, reprise d'état au chargement (statut serveur rejeté/validé/preuve), `emailPaymentState` remis à `idle` dans le `finally` |
| C5 | `components/souscription-generique/GeneriqueFormulaire.tsx` | Structure/purge alt | `validateFile` au niveau module (sinon ReferenceError au 1er upload KYC), catalogue essential/business/premium, `?pack=` honore le pack cliqué, doublon « FCFA FCFA », espace « Adresse : », titre 5 étapes harmonisé |
| C6 | `components/souscription-generique/specs/domiciliation.json` | Structure alt si amélioration réelle | **Catalogue packs gemini intégral** (essential/business/premium, prix serveur). Toute valeur basic/pro/premium = interdit (0 FCFA) |

**Méthode de fusion recommandée** : `diff <(git show origin/feat/alt-prod:<f>) <(git show
origin/gemini_on_test:<f>)` ligne à ligne ; chaque hunk est classé « habillage » (alt) ou
« fonctionnel » (gemini) et appliqué en conséquence. Ne jamais prendre un fichier entier quand
il est en fusion.

## 7.4 Étape D — Purges (ne rien copier depuis gemini)

1. Pages : `test/`, `variations/`, `qui-sommes-nous-2/3/`, `test-loaders/`,
   `profils/[slug]` + `en/profils/[slug]`, `en|fr/dashboard/skills/` (chap. 3).
2. Composants : `Newsletter.tsx`, `components/test/` (5), `.bak`/`.tmp` (3),
   `profils/ProfilePage.tsx`, `profils/ProfileSelector.tsx`, `ProfileSelector.tsx`,
   kit vitrine (7), kit `ui/` (6) — sous réserve de la contre-vérification d'imports
   (chap. 4 §4.4).
3. `lib/content/*.ts` (gemini) — contenu déplacé vers `content/` par alt-prod.
4. `complex.css` racine (gemini), `styles/mobile-nav-override.css` si non importé
   (`[À VÉRIFIER]` chap. 5 §5.3).
5. **Ne pas recopier** `vendor/`, `__pycache__/`, artefacts de test à la racine.

## 7.5 Étape E — Contre-vérifications transversales (avant build)

1. `grep -rn "lib/content" app/ components/` → 0 résultat (ou réécrit vers `content/`).
2. `grep -rn "components/ui'" app/ components/` (kit purgé) → 0 résultat ou réécrit vers
   `components/ui.tsx` alt.
3. `grep -rn "Newsletter" app/ components/ styles/` → 0 import vivant.
4. `grep -rn "basic\|'pro'" components/souscription-generique/specs/` → 0 occurrence pack
   interdite dans les 5 specs.
5. `grep -n "paiement/:token\*" next.config.ts` → 0 rewrite résiduel.
6. `grep -n "connect-src" next.config.ts` → origine API toujours incluse.
7. `git diff origin/feat/alt-prod --stat` → ne doit lister QUE les fichiers des étapes A–C
   (+ purges éventuelles côté gemini impossibles : le socle est déjà purgé).

## 7.6 Table de décision consolidée (résumé exécutable)

| Catégorie | Nb | Fichiers |
|---|---|---|
| A — ajouts | 4 | `paiement/[token]/page.tsx`, `PaiementDynamiqueClient.tsx`, `GeneriqueGuarded.tsx`, `RAPPORT_CHANGEMENTS.md` |
| B — prises | 8 | `next.config.ts`, `VirementsList.tsx`, `OpenSignCanvas.tsx`, 5 × `souscription/*/page.tsx` |
| C — fusions | 6 | `globals.css`, `Auth.tsx`, `souscription-domiciliation/page.tsx`, `SouscriptionNouveauFlux.tsx`, `GeneriqueFormulaire.tsx`, `domiciliation.json` |
| D — purges gemini | ~20 | cf. §7.4 |
| E — contre-vérifs | 7 | cf. §7.5 |
