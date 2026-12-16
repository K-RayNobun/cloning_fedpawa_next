# CHAPITRE 8 — Procédure d'exécution pas à pas de la branche cible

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
   `feat/alt-prod`. Les worktrees restent en détached HEAD.
2. **Un commit par arbitrage** (étapes A/B/C du chap. 7), messages :
   `fusion(cible): <fichier> — <prise|ajout|fusion> <référence D#>`.
3. **Aucune « réparation syntaxique » préalable** : la corruption « [m » de l'audit externe est
   un artefact d'outil, réfuté par inspection d'octets (chap. 1 §1.8). Le code
   `meRef.current![meKeyFor(key)]` est valide — ne pas le « réparer ».
4. `git config core.fileMode false` dans les clones si l'environnement de travail altère les
   permissions (artefact 100644 → 100755 observé en sandbox).

## 8.2 Étape 1 — Copie des ajouts (chap. 7 §7.1, 1 commit)

```bash
cp ../next_gemini/"app/(site)/souscription-nouveau-flux/paiement/[token]/page.tsx" \
   "app/(site)/souscription-nouveau-flux/paiement/[token]/page.tsx"   # créer les dossiers
cp ../next_gemini/components/souscription-domiciliation/PaiementDynamiqueClient.tsx components/souscription-domiciliation/
cp ../next_gemini/components/souscription-generique/GeneriqueGuarded.tsx components/souscription-generique/
cp ../next_gemini/RAPPORT_CHANGEMENTS.md .
git add -A && git commit -m "fusion(cible): ajouts gemini - page paiement [token], PaiementDynamiqueClient, GeneriqueGuarded (D4, c45ac12)"
```

## 8.3 Étape 2 — Prises gemini (chap. 7 §7.2, 1 commit)

```bash
cp ../next_gemini/next.config.ts next.config.ts
cp ../next_gemini/components/espace-admin/virements/VirementsList.tsx components/espace-admin/virements/
cp ../next_gemini/components/souscription-domiciliation/OpenSignCanvas.tsx components/souscription-domiciliation/
for p in conseil-fiscal contrats creation-entreprise domiciliation oapi; do
  cp ../next_gemini/"app/(site)/souscription/$p/page.tsx" "app/(site)/souscription/$p/page.tsx"
done
git add -A && git commit -m "fusion(cible): prises gemini - next.config CSP+rewrites, VirementsList, OpenSignCanvas, 5 pages souscription (D4, D5, a2e1115, daa8fa8, 4461534)"
```

## 8.4 Étape 3 — Fusions manuelles champ par champ (chap. 7 §7.3, 6 commits, ordre conseillé)

Ordre du plus simple au plus délicat : C3 (page souscription-domiciliation) → C2 (Auth.tsx) →
C1 (globals.css) → C5 (GeneriqueFormulaire.tsx) → C6 (domiciliation.json) → C4
(SouscriptionNouveauFlux.tsx, la plus dense : bloc virement complet).

Méthode par fichier :

```bash
diff <(git show origin/feat/alt-prod:components/authentification/Auth.tsx) \
     <(git show origin/gemini_on_test:components/authentification/Auth.tsx)
# classer chaque hunk : habillage (garder alt) vs fonctionnel (porter gemini)
```

Commit par fichier : `fusion(cible): C1 globals.css - theme alt + dropdown/virement gemini`.

## 8.5 Étape 4 — Contre-vérifications transversales (chap. 7 §7.5, sans commit si propre)

Les 7 `grep` du chap. 7 §7.5. Corrections éventuelles dans un commit
`fusion(cible): nettoyage imports residuels`.

## 8.6 Étape 5 — Build de production et typecheck

```bash
npm install
npm run typecheck        # script alt-prod
npm run build            # MODE PRODUCTION OBLIGATOIRE
```

**Pièges connus (issus des sessions de test gemini)** :
1. Ne **jamais** valider via `npm run dev` (Turbopack) : problèmes d'hydration donnant de faux
   négatifs. La recette se fait exclusivement sur `next build && next start`.
2. Si un zombie `next-server` occupe le port 3000 : `pkill -9 -f next-server` avant `npm start`.
3. `typescript.ignoreBuildErrors` est activé côté Next : le `npm run typecheck` séparé est donc
   **obligatoire** pour attraper les erreurs TS que le build ne remonte pas.

## 8.7 Étape 6 — Recette locale (chap. 9) puis push

```bash
npm start -- -p 3000 &
# backend : cd ../backend && php artisan serve --port=8000
# serveur e-mail de test : port 8090 (parse storage/logs/laravel.log, réécrit
#   https://www.fedpawa.com -> http://127.0.0.1:3000)
git push -u origin fusion/gemini-alt
```

## 8.8 Journal Git attendu en sortie

```
fusion/gemini-alt
├─ (HEAD) fusion(cible): C4 SouscriptionNouveauFlux - bloc virement complet
├─ fusion(cible): C6 domiciliation.json - catalogue packs serveur
├─ fusion(cible): C5 GeneriqueFormulaire - validateFile, packs, ?pack=
├─ fusion(cible): C1 globals.css - theme alt + dropdown/virement gemini
├─ fusion(cible): C2 Auth.tsx - habillage alt + method=dialog
├─ fusion(cible): C3 page souscription-domiciliation - phase 2
├─ fusion(cible): prises gemini - next.config, VirementsList, OpenSignCanvas, 5 pages
├─ fusion(cible): ajouts gemini - paiement [token], PaiementDynamiqueClient, GeneriqueGuarded
└─ (base) 8bad5ae feat/alt-prod (socle structurel)
```

Toute divergence de ce journal (fichier modifié hors étapes A–C) doit être justifiée dans le
message du commit concerné.
