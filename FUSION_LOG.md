# FUSION_LOG — branche `feat/fusion`

Socle : `feat/alt-prod` (8bad5ae) — D1 respecté. Source de logique : `gemini_on_test` (base commune `ea10a3a`, 11 commits, 18 fichiers, +1566/−177).

## 1. Cartographie (Phase 0) — vérifiée par commandes git réelles

- `git merge-base origin/gemini_on_test origin/feat/alt-prod` = **ea10a3a** ✓ (conforme à la mission)
- Diff gemini depuis la base : **18 fichiers** (11 commits) — conforme
- Diff alt-prod depuis la base : **196 fichiers** — conforme
- État au démarrage de cette session : `feat/fusion` existait déjà sur le remote, créée depuis `feat/alt-prod` (8bad5ae) avec 4 commits de fusion (`764caae`, `b8534d5`, `79af6fd`, `2d3bc79`) = delta gemini quasi complet (22 fichiers, +1554/−178). Cette session **poursuit** ce travail ; aucune reprise de zéro.

## 2. Classification D2 des 18 fichiers gemini

| Fichier (gemini) | Type | Décision | État sur feat/fusion |
|---|---|---|---|
| `components/souscription-domiciliation/SouscriptionNouveauFlux.tsx` | logique | fusion manuelle (version gemini E2E + zéro console.log) | ✅ porté (b8534d5) |
| `components/souscription-generique/GeneriqueFormulaire.tsx` | logique | fusion manuelle (validateFile module, ?pack= > brouillon, redirect service) | ✅ porté (b8534d5) |
| `components/souscription-generique/specs/domiciliation.json` | logique | fusion manuelle (spec gemini 628 lignes, 5 étapes) | ✅ porté (b8534d5) |
| `components/souscription-domiciliation/OpenSignCanvas.tsx` | logique | gemini (setHasSignature au tracé) | ✅ porté (b8534d5) |
| `components/authentification/Auth.tsx` | logique | fusion manuelle (method=dialog, anti-fuite GET) | ✅ porté (b8534d5) |
| `components/souscription-domiciliation/PaiementDynamiqueClient.tsx` (A) | logique | porter tel quel | ✅ porté (764caae) |
| `app/(site)/souscription-nouveau-flux/paiement/[token]/page.tsx` (A) | logique | porter tel quel (D4) | ✅ porté (764caae) |
| `components/souscription-generique/GeneriqueGuarded.tsx` (A) | logique | porter tel quel (garde auth) | ✅ porté (764caae + 79af6fd EN) |
| `components/espace-admin/virements/VirementsList.tsx` | logique | gemini (apiAuth sans Bearer, preuveUrl calculée) — D10 | ✅ porté (764caae) |
| `next.config.ts` | logique | gemini (CSP + origine API, suppression rewrites token — D4/D5) | ✅ porté (764caae) |
| `app/(site)/souscription-domiciliation/page.tsx` | logique | fusion manuelle | ✅ porté |
| `app/(site)/souscription/{5 services}/page.tsx` | logique | gemini (garde auth) | ✅ porté |
| `app/globals.css` | test/correctif gemini | **NE PAS PORTER** : corrige le markup `.main-nav .nav-dropdown` de gemini, absent du Header alt-prod (qui utilise `nav-drop`/`nav-drop-panel` déjà `position:absolute` dans `reference-theme.css:114-123`) | ✅ analysé — non-applicable |
| `RAPPORT_CHANGEMENTS.md` (A) | doc | conservé (traçabilité gemini) | ✅ présent |

## 3. Vérifications de cette session

- **D6 (prix)** : `specs/domiciliation.json` sur feat/fusion = national 25 000/45 000/**70 000**, international 50 000/110 000/**175 000** — conforme à l'énoncé de mission… **MAIS** le backend `SouscriptionNouveauFluxController::PACKS_SERVER` (source de vérité annotée) contient `national-premium => 75000`, **aucun `international-premium`** (→ prix 0 si pack premium international passé au serveur) et aucun alias `*premium`. **Conflit réel D6 → question 8 du rapport.**
- **D5 (CSP)** : `next.config.ts` fusion = version gemini (`connect-src 'self' + origine API`, `apiOrigin` dérivé de `NEXT_PUBLIC_API_URL`) ✓
- **D4 (paiement)** : page dynamique `[token]` + `PaiementDynamiqueClient` présents, plus aucun rewrite `/souscription-nouveau-flux/*` ✓
- **D7 (newsletter)** : version alt-prod conservée ; endpoint backend validé **non encore vérifié** `[À VÉRIFIER]` → question rapport.
- **D8 (pages de test)** : aucune page de test gemini détectée dans le delta (les 18 fichiers sont logique/doc) ✓
- **D9** : aucun traitement de la « corruption `[m` » (inexistante) ✓
- `console.log` : 0 dans SouscriptionNouveauFlux.tsx et GeneriqueFormulaire.tsx ✓

## 4. Reste à faire (protocole E2E)

1. Environnement de test : backend Laravel + SQLite, frontend production (`next build && next start`), serveur e-mail :8090 (**code non trouvé dans les dépôts — non commité côté gemini** → question rapport), Playwright Python.
2. Scénarios E2E : souscription domiciliation (5 étapes, KYC files cachés, noImmat décoché), e-mail → lien réécrit → page paiement dynamique, virement bancaire client+admin, signature OpenSign, newsletter, régression visuelle alt-prod.
3. Chaque validation = 1 commit + push.
