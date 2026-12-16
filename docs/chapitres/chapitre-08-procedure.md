# CHAPITRE 8 — Procédure d'exécution pas à pas de la branche cible

Prérequis de lecture : chap. 3 (pages), chap. 4 (composants), chap. 7 (plan détaillé avec
hunks). Cette procédure rend la fusion **reconstructible** : chaque étape a une porte de
validation (gate) ; si une gate échoue, on ne passe pas à l'étape suivante.

## 8.1 Étape 0 — Préparation et filet de sécurité

```bash
cd /home/z/my-project/fedpawa/frontend-next
git fetch origin --prune
# Vérifier les têtes attendues :
git rev-parse --short origin/gemini_on_test   # attendu : 25b30b2
git rev-parse --short origin/feat/alt-prod    # attendu : 8bad5ae
# Deux arbres de travail côte à côte (aucune branche source n'est activée) :
git worktree add ../next_gemini origin/gemini_on_test
git worktree add ../cible origin/feat/alt-prod
cd ../cible
git checkout -b fusion/gemini-alt             # branche cible depuis alt-prod
```

Règles de sécurité :
1. **Branches sources intouchables** : aucun commit, reset, rebase sur `gemini_on_test` /
   `feat/alt-prod`. Les worktrees restent en detached HEAD ; toute correction passe par un
   commit de la cible uniquement.
2. **Un commit par arbitrage** (étapes A/B/C du chap. 7), messages :
   `fusion(cible): <fichier> — <prise|ajout|fusion> <référence D#>`.
3. **Aucune « réparation syntaxique » préalable** : la corruption « [m » de l'audit externe
   est un artefact d'outil, réfuté par inspection d'octets (chap. 1 §1.8). Le code
   `meRef.current![meKeyFor(key)]` et `setErrors({msg})` sont valides — ne pas les
   « réparer ».
4. `git config core.fileMode false` dans les clones si l'environnement altère les
   permissions (artefact 100644 → 100755 observé en sandbox).
5. Repli : si une fusion C part en vrille, `git checkout -- <fichier>` ramène à l'état
   alt-prod de la cible ; jamais de correction en réécrivant depuis gemini sans classification
   des hunks.

**GATE 0** : `git rev-parse --short HEAD` = `8bad5ae` dans la cible, et
`git status` propre.

## 8.2 Étape 1 — Copie des ajouts (chap. 7 étape A, 1 commit)

```bash
mkdir -p "app/(site)/souscription-nouveau-flux/paiement/[token]"
cp ../next_gemini/"app/(site)/souscription-nouveau-flux/paiement/[token]/page.tsx" \
   "app/(site)/souscription-nouveau-flux/paiement/[token]/page.tsx"
cp ../next_gemini/components/souscription-domiciliation/PaiementDynamiqueClient.tsx \
   components/souscription-domiciliation/
cp ../next_gemini/components/souscription-generique/GeneriqueGuarded.tsx \
   components/souscription-generique/
cp ../next_gemini/RAPPORT_CHANGEMENTS.md .
git add -A && git commit -m "fusion(cible): ajouts gemini - page paiement [token], PaiementDynamiqueClient, GeneriqueGuarded (D4, c45ac12)"
```

**GATE 1** : avant de committer, vérifier la metadata robots de la page copiée
(`grep -n "robots\|noindex" "app/(site)/souscription-nouveau-flux/paiement/[token]/page.tsx"`
— URL tokenisée ne doit pas être indexable ; si absent, ajouter `robots: { index: false }`
dans ce commit et le noter). Vérifier aussi que `PaiementDynamiqueClient.tsx` n'importe que
des modules présents dans la cible (`lib/api`, `lib/auth`, etc. — identiques, chap. 5 §5.1).

## 8.3 Étape 2 — Prises gemini (chap. 7 étape B, 1 commit)

```bash
cp ../next_gemini/next.config.ts next.config.ts
cp ../next_gemini/components/espace-admin/virements/VirementsList.tsx components/espace-admin/virements/
cp ../next_gemini/components/souscription-domiciliation/OpenSignCanvas.tsx components/souscription-domiciliation/
for p in conseil-fiscal contrats creation-entreprise domiciliation oapi; do
  cp ../next_gemini/"app/(site)/souscription/$p/page.tsx" "app/(site)/souscription/$p/page.tsx"
done
git add -A && git commit -m "fusion(cible): prises gemini - next.config CSP+rewrites, VirementsList, OpenSignCanvas, 5 pages souscription (D4, D5, a2e1115, daa8fa8, c45ac12)"
```

**GATE 2** : `grep -n "paiement/:token" next.config.ts` → 0 ;
`grep -n "connect-src" next.config.ts` → origine API toujours incluse ;
`grep -n "apiAuthGet" components/espace-admin/virements/VirementsList.tsx` → présent ;
`grep -rn "GeneriqueGuarded" "app/(site)/souscription/"` → 5 pages.

## 8.4 Étape 3 — Fusions manuelles champ par champ (chap. 7 étape C, 6 commits)

Ordre du plus simple au plus délicat : **C3 → C2 → C1 → C6 → C5 → C4** (C4 en dernier :
la plus dense, on la fait quand tout le reste est vert).

Méthode par fichier :

```bash
diff <(git show origin/feat/alt-prod:components/authentification/Auth.tsx) \
     <(git show origin/gemini_on_test:components/authentification/Auth.tsx)
# classer chaque hunk : habillage (garder alt) vs fonctionnel (porter gemini) vs purge (logs)
```

Rappel des consignes précises par fichier (détail complet chap. 7) :
- **C3** : partir alt + 1 hunk gemini (description « 5 étapes »). 2 minutes.
- **C2** : partir alt + 2 × `method="dialog"` (+ commentaires gemini). 5 minutes.
- **C1** : partir alt + bloc dropdown gemini (29 lignes, classes `.main-nav` compatibles
  vérifiées) + retrait mention newsletter résiduelle. 10 minutes.
- **C6** : partir gemini (catalogue 6 packs) + placeholder téléphone alt. 5 minutes +
  vérification prix contre le catalogue serveur (chap. 6 §6.4).
- **C5** : partir gemini + gardes TS alt (`?? 0`), commentaire F27, purge ~27
  `console.log`. 30–45 minutes (le fichier est gros : ~1100 lignes).
- **C4** : partir gemini + purge des 3 `console.log [BLOCAGE]` + relecture checklist
  virement (2.c, montant, polling 10 s/15 s, reprise d'état, `finally → idle`). 30 minutes.

**GATE 3** après chaque fichier : `npx tsc --noEmit` (script `typecheck`) doit rester à 0
erreur. Si une erreur apparaît : c'est presque toujours un hunk mal classé — relire la
table du chap. 7 pour ce fichier, ne jamais « corriger » en changeant la sémantique.

## 8.5 Étape 4 — Purges (chap. 7 étape D, 4-5 commits groupés)

Commits recommandés :
1. `fusion(cible): purge pages test et orphelines (9)` ;
2. `fusion(cible): purge composants rejetés gemini (27)` ;
3. `fusion(cible): purge lib/content et CSS morts` (grep d'import préalable pour
   `mobile-nav-override` et `navigation-fixes`, chap. 5 §5.3).

**GATE 4** : les greps 1–3 du chap. 7 étape E à 0 ; `npm run typecheck` à 0.

## 8.6 Étape 5 — Build de production et typecheck

```bash
npm install
npm run typecheck        # script alt-prod
npm run build            # MODE PRODUCTION OBLIGATOIRE
```

**Pièges connus (issus des sessions de test gemini)** :
1. Ne **jamais** valider via `npm run dev` (Turbopack) : problèmes d'hydration donnant de
   faux négatifs. La recette se fait exclusivement sur `next build && next start`.
2. Zombie `next-server` sur le port 3000 : `pkill -9 -f next-server` avant `npm start`.
3. `typescript.ignoreBuildErrors` est activé côté Next : le `npm run typecheck` séparé est
   donc **obligatoire** pour attraper les erreurs TS que le build ne remonte pas.
4. Si le build échoue sur un import vers un fichier purgé : c'est la contre-vérification
   §4.4 du chap. 4 qui a manqué une occurrence — réécrire l'import vers l'équivalent alt
   (commit unitaire documenté), pas recopier le composant purgé.

**GATE 5** : build vert + `git diff origin/feat/alt-prod --stat` limité aux fichiers A–C
(+ purges vues comme suppressions de fichiers **gems** uniquement — aucun fichier alt
supprimé ne doit apparaître).

## 8.7 Étape 6 — Recette locale (chap. 9) puis push

```bash
npm start -- -p 3000 &
# backend : cd ../backend && php artisan serve --port=8000
# serveur e-mail de test : port 8090 (parse storage/logs/laravel.log, réécrit
#   https://www.fedpawa.com -> http://127.0.0.1:3000)
```

Après recette verte (S1–S20, chap. 9) :

```bash
git push -u origin fusion/gemini-alt
```

## 8.8 Journal Git attendu en sortie

```
fusion/gemini-alt
├─ (HEAD) fusion(cible): C4 SouscriptionNouveauFlux - bloc virement + purge logs
├─ fusion(cible): C5 GeneriqueFormulaire - validateFile, packs, ?pack= + gardes alt
├─ fusion(cible): C6 domiciliation.json - catalogue packs serveur + placeholder alt
├─ fusion(cible): C1 globals.css - @layer alt + dropdown gemini
├─ fusion(cible): C2 Auth.tsx - habillage/a11y alt + method=dialog gemini
├─ fusion(cible): C3 page souscription-domiciliation - description 5 etapes
├─ fusion(cible): purge lib/content et CSS morts
├─ fusion(cible): purge composants rejetés gemini (27)
├─ fusion(cible): purge pages test et orphelines (9)
├─ fusion(cible): prises gemini - next.config, VirementsList, OpenSignCanvas, 5 pages
├─ fusion(cible): ajouts gemini - paiement [token], PaiementDynamiqueClient, GeneriqueGuarded
└─ (base) 8bad5ae feat/alt-prod (socle structurel)
```

Toute divergence de ce journal (fichier modifié hors étapes A–C/D) doit être justifiée
dans le message du commit concerné.

## 8.9 Estimation et répartition

| Bloc | Commits | Durée estimée | Difficulté |
|---|---|---|---|
| Étapes A + B | 2 | 20 min | faible (copies) |
| C3, C2, C1, C6 | 4 | 25 min | faible (hunks orthogonaux) |
| C5, C4 | 2 | 60–75 min | moyenne (gros fichiers, purge logs) |
| Purges D | 3 | 20 min | faible (grep préalable) |
| Contre-vérifs + build | — | 30 min | moyenne (pièges build) |
| Recette chap. 9 | — | 3–4 h | forte (20 scénarios) |
