# CHAPITRE 9 — Recette E2E et critères d'acceptation

## 9.1 Environnement et méthode de test (connaissance opérationnelle acquise, à respecter)

| Élément | Valeur / règle |
|---|---|
| Mode de test | **Production uniquement** : `npm run build && npm start` (port 3000). Jamais `npm run dev` (Turbopack → fausses erreurs d'hydration) |
| Outil d'automatisation | **Python Playwright / Chromium**. Le CLI agent-browser est inutilisable ici (React ne s'hydra pas sous son navigateur) |
| API | `php artisan serve --port=8000` (dépôt `backend`, branche `gemini_on_test`, HEAD ≥ `e9c1add`) |
| E-mails de test | `MAIL_MAILER=log` → interceptés dans `storage/logs/laravel.log` ; serveur de test PHP sur **:8090** qui parse le log, extrait liens/OTP et réécrit `https://www.fedpawa.com` → `http://127.0.0.1:3000` |
| Flags locaux | `CAMPAY_ENABLED=false` (paiement Mobile Money en mode démo — numéro de démonstration `659542937`, confirmation par webhook), `OPENSIGN_STUB=1` (signature simulée) |
| Compte de test | `geminitest2026@euploading.com` |
| Piège formulaire | Checkbox `noImmat` : **ne pas la cocher** (ouvre une modale — si ouverte, cliquer « NON, CONTINUER ») |
| Piège DOM | Les inputs `file` sont **cachés** : ne jamais filtrer les sélecteurs sur `:visible` |
| Piège process | Zombie `next-server` sur le port 3000 → `pkill -9 -f next-server` avant relance |
| CSP | Vérifier d'abord que `NEXT_PUBLIC_API_URL` pointe vers `http://127.0.0.1:8000` et que la CSP prise gemini inclut cette origine (D5) |

## 9.2 Matrice de scénarios E2E

| # | Scénario | Étapes clés | Critère de réussite |
|---|---|---|---|
| S1 | Login / inscription | `method="dialog"` vérifié : soumettre le formulaire **avant** hydratation ne doit produire **aucun** GET avec mot de passe dans l'URL | Aucun leak réseau ; connexion OK |
| S2 | Upload KYC | Première pièce jointe du tunnel générique | Pas de ReferenceError `validateFile` ; upload 200 `/souscription/upload` |
| S3 | Catalogue packs | Parcourir les 6 packs | Prix affichés : 25 000 / 45 000 / 70 000 (national) et 50 000 / 110 000 / 175 000 (international) FCFA — jamais 0 |
| S4 | `?pack=` | Ouvrir un pack via URL paramétrée | Le pack cliqué prévaut sur le brouillon restauré |
| S5 | Paiement Mobile Money (démo) | Paiement en ligne avec `CAMPAY_ENABLED=false` | Facture affichée, paiement démo confirmé via webhook, statut passe |
| S6 | Lien de paiement e-mail | Déclencher `payment-email`, ouvrir le lien :8090-rewrité dans un navigateur **sans session** | Page `paiement/[token]` s'affiche (pas de `params.token === "[token]"`), facture + Mobile Money ; emailPaymentState revient à idle après envoi |
| S7 | Reprise après paiement e-mail (P2) | Reprendre le brouillon après paiement via lien e-mail, session anonyme puis connectée | Comportement documenté : soit `resume` fonctionne, soit bascule propre vers `payment-link/consume`. **Tout 401 non géré = échec de la release** |
| S8 | Virement bancaire — client | Sous-étape 2.c : coordonnées bancaires → upload justificatif → suivi | Init transmet le montant (pas de NULL côté admin) ; polling 10 s actif ; écran « en attente de validation » |
| S9 | Virement bancaire — admin | Login admin → `VirementsList` → détail preuve → **valider** | Liste chargée (Bearer OK, pas de 401) ; prévisualisation de la preuve ; après validation, le client bascule vers la signature (< 15 s via poller) |
| S10 | Virement — rejet + reprise | Admin **rejette** ; le client recharge la page | L'écran confirmer restaure le rejet et la preuve (pas de retour à l'initialisation) ; `paid_awaiting_signature` après validation |
| S11 | Signature OpenSign | Tracer la signature | Bouton valider s'active (`hasSignature`) ; contrat clôturé en `completed` |
| S12 | Garde d'authentification | Ouvrir un formulaire générique en anonyme | Redirection phase 2 avec service dynamique correct |
| S13 | Header | Ouvrir le dropdown SERVICES | Menu en position absolute ; le header sticky ne gonfle pas (~245 px interdit) ; boutons du haut cliquables |
| S14 | Parité FR/EN + SEO | Accueil EN, sitemap, canonicals | Sections identiques FR/EN ; sitemap ~38 URLs sans `.php` ; `paiement/[token]` absent du sitemap |
| S15 | A11y alt-prod | Liens Auth/PasswordReset | `<button type="button">` (plus de `href="#"`) |
| S16 | Vitrine alt-prod | Accueil, profils `[profil]`, faq, services, témoignages, 404 | Thème navy/or intact, aucun crash (F25–F27), reveal OK |
| S17 | Purges | `test/`, `variations/`, `qui-sommes-nous-2/3/`, `test-loaders/` | Toutes en 404 ; aucun import résiduel (chap. 7 §7.5) |

## 9.3 Critères d'acceptation de la release

1. `npm run typecheck` : **0 erreur**.
2. `npm run build` : succès en production, aucune erreur de prerender.
3. S1–S17 : 100 % verts, **dont S3, S6, S8, S9, S10 non négociables** (cœur fonctionnel gemini).
4. `git diff origin/feat/alt-prod --stat` : uniquement les fichiers des étapes A–C du chap. 7.
5. `git diff origin/gemini_on_test --stat` : aucune perte des 18 fichiers gemini — chaque
   correctif des commits `c45ac12`…`8834ad1` est présent dans la cible (vérifier par grep des
   signatures : `method="dialog"`, `setHasSignature`, `apiAuthGet`, `preuveUrl`,
   `essential/business/premium`, `connect-src` avec origine API).
6. Aucune modification de `cloned_fedpawa_api` (backend) et des branches sources.
7. En cas d'échec d'un scénario : corriger dans la branche cible par commit unitaire
   (jamais en réécrivant un fichier entier depuis une source), puis rejouer le scénario.

## 9.4 Points ouverts à trancher pendant la recette (hérités de l'audit externe, révisés)

| # | Point | Statut dans ce guide |
|---|---|---|
| O1 | « Corruption [m » / réparation préalable | **Annulé** — artefact d'outil, réfuté par octets (chap. 1 §1.8) |
| O2 | `GET /souscription/{draftId}/resume` sans session (ancien P2) | À trancher par le scénario S7 — correctif front ou API selon comportement observé |
| O3 | `styles/mobile-nav-override.css` importé ou mort | À trancher par `grep` (chap. 5 §5.3) |
| O4 | Scripts Playwright non commités (ancien P4) | À reconstruire depuis les scénarios S1–S17 — la connaissance opérationnelle du §9.1 est le prérequis |
