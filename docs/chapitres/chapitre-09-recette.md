# CHAPITRE 9 — Recette E2E et critères d'acceptation

## 9.1 Environnement et méthode de test (connaissance opérationnelle acquise, à respecter)

| Élément | Valeur / règle |
|---|---|
| Mode de test | **Production uniquement** : `npm run build && npm start` (port 3000). Jamais `npm run dev` (Turbopack → fausses erreurs d'hydration) |
| Outil d'automatisation | **Python Playwright / Chromium**. Le CLI agent-browser est inutilisable ici (React ne s'hydra pas sous son navigateur) |
| API | `php artisan serve --port=8000` (dépôt `backend`, branche `gemini_on_test`) |
| E-mails de test | `MAIL_MAILER=log` → interceptés dans `storage/logs/laravel.log` ; serveur de test PHP sur **:8090** qui parse le log, extrait liens/OTP et réécrit `https://www.fedpawa.com` → `http://127.0.0.1:3000` |
| Flags locaux | `CAMPAY_ENABLED=false` (paiement Mobile Money en mode démo — numéro de démonstration `659542937`, confirmation par webhook), `OPENSIGN_STUB=1` (signature simulée) |
| Compte de test | `geminitest2026@euploading.com` |
| Piège formulaire | Checkbox `noImmat` : **ne pas la cocher** (ouvre une modale — si ouverte, cliquer « NON, CONTINUER ») |
| Piège DOM | Les inputs `file` sont **cachés** : ne jamais filtrer les sélecteurs sur `:visible` |
| Piège process | Zombie `next-server` sur le port 3000 → `pkill -9 -f next-server` avant relance |
| Piège CSP | `NEXT_PUBLIC_API_URL` = `http://127.0.0.1:8000` et CSP prise gemini incluant l'origine (D5) — sinon la garde `/me` échoue silencieusement et la page souscription est morte pour l'anonyme |
| Console navigateur | **0 `console.log` attendu** dans les fichiers fusionnés C4/C5 (S19) ; toute ligne `[BLOCAGE…]`/`[DRAFT]` = purge manquée |

## 9.2 Matrice de scénarios E2E (20 scénarios)

| # | Zone | Scénario | Étapes clés | Critère de réussite |
|---|---|---|---|---|
| S1 | Auth C2 | Login / inscription | Soumettre **avant** hydratation | Aucun GET avec mot de passe dans l'URL (`method="dialog"`) ; connexion OK |
| S2 | Souscription C5 | Upload KYC | Première pièce jointe du tunnel | Pas de ReferenceError `validateFile` ; upload 200 `/souscription/upload` |
| S3 | Packs C6 | Catalogue packs | Parcourir les 6 packs | 25 000 / 45 000 / 70 000 (national) et 50 000 / 110 000 / 175 000 (international) FCFA — **jamais 0** |
| S4 | C5 | `?pack=` | Ouvrir un pack URL paramétrée, recharger | Le pack cliqué prévaut sur le brouillon restauré |
| S5 | Paiement | Mobile Money (démo) | Paiement en ligne, `CAMPAY_ENABLED=false` | Facture affichée, paiement démo confirmé, statut passe |
| S6 | A1/A2 D4 | Lien de paiement e-mail | `payment-email`, ouvrir le lien :8090-rewrité **sans session** | Page `paiement/[token]` s'affiche (jamais `params.token === "[token]"`), facture + Mobile Money ; `emailPaymentState` revient à idle après envoi |
| S7 | Reprise | P2 après paiement e-mail | Reprendre le brouillon, anonyme puis connecté | `resume` ou bascule propre vers `payment-link/consume`. **Tout 401 non géré = échec** |
| S8 | Virement C4 | Client | Sous-étape 2.c : coordonnées → upload preuve → suivi | Init transmet le montant (pas de NULL admin) ; polling 10 s ; écran « en attente de validation » |
| S9 | B2 | Admin | `VirementsList` → détail preuve → **valider** | Liste chargée (Bearer OK), preuve visible ; après validation le client bascule signature (< 15 s) |
| S10 | C4 `8834ad1` | Rejet + reprise | Admin rejette ; client recharge | Écran confirmer restaure le rejet et la preuve (pas de retour à l'initialisation) |
| S11 | B3 | Signature OpenSign | Tracer la signature | Bouton valider s'active (`hasSignature`) ; dossier `completed` |
| S12 | A3 | Garde générique | Formulaire générique en anonyme | Redirection phase 2 avec service dynamique correct |
| S13 | C1 | Header / dropdown | Ouvrir le dropdown SERVICES | Menu position absolute ; header sticky ne gonfle pas (~245 px interdit) ; boutons cliquables |
| S14 | SEO | Parité FR/EN + sitemap | Accueil EN, `app/sitemap.ts` | Sections identiques FR/EN ; sitemap ~38 URLs sans `.php` ; **`paiement/[token]` absent du sitemap** |
| S15 | a11y | Liens Auth/PasswordReset | Inspecter `form-switch` | `<button type="button">` (plus de `href="#"`) |
| S16 | Vitrine alt | Pages refondues | Accueil, `profils/[profil]`, faq, nos-services, témoignages, 404 | Thème navy/or intact, aucun crash (F25–F27), reveal OK, pages gemini prises sans style cassé |
| S17 | Purges D | Pages purgées | `test/`, `variations/`, `qui-sommes-nous-2/3/`, `test-loaders/` | Toutes en 404 ; greps chap. 7 étape E à 0 |
| S18 | **Nouveau** — coexistence gardes | Miroirs EN souscription | Ouvrir `en/souscription/domiciliation` en anonyme puis connecté | `noindex` respecté ; formulaire servi (garde FR seulement) ; **aucune boucle de redirection** FR↔EN ; même spec/catalogue que la FR (C6 visible côté EN) |
| S19 | **Nouveau** — hygiène | Console production | Parcourir tunnel + authentification, console ouverte | Aucun `[BLOCAGE…]`, `[DRAFT]`, `[AUTH][loader]` ; aucune erreur React (`setProofUrl` boucle absente) |
| S20 | **Nouveau** — admin EN | `en/espace-admin/paiements-virements` | Login admin EN | Miroir EN rend `VirementsList` authentifiée (B2) : liste chargée, pas de 401 |

## 9.3 Critères d'acceptation de la release

1. `npm run typecheck` : **0 erreur**.
2. `npm run build` : succès production, aucune erreur de prerender (Counter numérique P6
   doit tenir sur `/profils/*`).
3. S1–S20 : 100 % verts, **dont S3, S6, S8, S9, S10 non négociables** (cœur fonctionnel gemini).
4. `git diff origin/feat/alt-prod --stat` : uniquement les fichiers des étapes A–C du
   chap. 7 (+ purges gemini).
5. `git diff origin/gemini_on_test --stat` : aucune perte des 18 fichiers gemini — chaque
   correctif présent (signatures à grep : `method="dialog"`, `setHasSignature`,
   `apiAuthGet`, `preuveUrl`, `essential`/`business`/`premium` + prix serveur,
   `connect-src` avec origine API, absence de `&& false` dans l'étape paiement).
6. Aucune modification de `cloned_fedpawa_api` et des branches sources.
7. En cas d'échec d'un scénario : corriger dans la cible par commit unitaire documenté
   (jamais en réécrivant un fichier entier depuis une source), rejouer le scénario.

## 9.4 Points ouverts à trancher (révisés au 16/12/2026)

| # | Point | Statut dans ce guide |
|---|---|---|
| O1 | « Corruption [m » / réparation préalable | **Annulé** — artefact d'outil, réfuté par octets (chap. 1 §1.8) |
| O2 | `GET /souscription/{draftId}/resume` sans session | À trancher par S7 — correctif front ou API selon comportement observé |
| O3 | `styles/mobile-nav-override.css` importé ou mort | À trancher par grep au moment de la purge D3 (chap. 5 §5.3) |
| O4 | Scripts Playwright non commités | À reconstruire depuis S1–S20 (le §9.1 est le prérequis) |
| O5 | **Nouveau** — packs des specs génériques non-domiciliation : spec `conseil-fiscal.json` utilise ids `starter`/`pro`/`premium`/`corporate` (35 000/65 000/120 000/200 000 FCFA) alors que le serveur attend `fiscalite-starter`/`fiscalite-pro`/`fiscalite-premium`/`fiscalite-corporate` ; `GeneriqueFormulaire.tsx` poste `pack: form.pack` sans préfixage → `PACKS_SERVER[$pack] ?? 0.0` = dossier à 0 FCFA (devis). **Existe dans les deux branches** — hors périmètre de fusion, à trancher côté produit/backend (préfixage spec ou mapping serveur). Ne pas « réparer » dans la branche fusion sans décision | Documenté chap. 6 §6.4, preuve par lignes de code |
| O6 | **Nouveau** — metadata robots de la page `paiement/[token]` copiée en A1 : si `noindex` absent, l'ajouter au commit A1 (URL tokenisée) | Gate 1 du chap. 8 |
