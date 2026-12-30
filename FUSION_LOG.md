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

## 5. Session 2026-12-16 — completude verifiee par git + fix D6 + kit E2E commite

### 5.1 Verification du portage (fin de l'arbitrage : on ne reprend pas de zero)

Portage **complete et audite** : feat/fusion = alt-prod (8bad5ae) + 5 commits
(764caae, b8534d5, 79af6fd, 2d3bc79, 7b8d0ca). Les ecarts residuels fusion vs
gemini sur le delta 18 fichiers ont ete examines un par un : tous intenTionnels.

- `SouscriptionNouveauFlux.tsx` (+19 l.) : console.log de debug gemini retires volontairement ✓
- `GeneriqueFormulaire.tsx` (~140 l.) : console.log [DRAFT]/[DEBUG-DIALOG] retires + verrou BUG-001 ajoute (fusion) ✓
- `GeneriqueGuarded.tsx` (12 l.) : la fusion a EN PLUS la branche error F21 (API injoignable != absence de session) ✓
- `Auth.tsx` : fusion garde le correctif a11y alt-prod `<button type="button">` au lieu de `<a href="#">` ✓
- `PaiementDynamiqueClient.tsx`, `next.config.ts`, page `[token]`, `VirementsList.tsx` : identiques a gemini ✓
- specs/*.json (2 l.) : placeholder telephone cosmetique (`6XX XX XX XX` alt-prod vs `6XX XXX XXX` gemini) ✓
- artefacts gemini non portes (correct, D8) : `*.bak`, `*.tmp`, `components/test/*`, pages de test ✓
- `feat/fusion_` (underscore) : **absente du remote** — point K.2 clos sans action.

### 5.2 Fix D6 execute et fusionne (feu vert acte, vague 1 D.10/K.4)

Backend `cloned_fedpawa_api` : branche `fix/d6-packs` push, puis merge sur master.
- `3553a68` fix(D6) : `national-premium` 75000 -> **70000** ; ajout `international-premium => 175000`
  (absent => prix 0 silencieux) ; **doublon de cle PHP** `'national-premium' => 75000` supprime dans
  `SouscriptionController::PACKS_SERVER` (en PHP le dernier doublon l'emportait silencieusement — la
  valeur reelle etait deja 70000, le doublon etait un piege) ; alias basic/pro depreces conserves ;
  les TROIS grilles alignees (SouscriptionNouveauFluxController, SouscriptionController, PaymentLinkController::prixPourPack).
- `2730963` test(D6) : `tests/Feature/D6PackGridTest.php` (protege le fix sans base de donnees) +
  `database/seeders/E2eSeeder.php` (client/admin/nonce-verifie, idempotent, purge du throttle).
- `b10ce26` merge sur master (push).

Verifications reelles executees dans la session : test de coherence statique D6
`e2e/check_prix.py` **vert** sur les deux depots (front 25000/45000/70000/50000/110000/175000
== les 3 grilles serveur).

### 5.3 Decouverte : newsletter (D7) — point CLOS

Le composant Newsletter n'existe QUE sur `gemini_on_test` (`components/Newsletter.tsx`) et postait
vers `/api/newsletter` : ni route Next, ni route Laravel nulle part (verifie par grep sur les 3
branches). Section demo gemini vers un endpoint fantome. feat/fusion n'en garde que le CSS orphelin.
**Rien a porter, rien a tester.** Le cas negatif « email duplique -> erreur propre » (vague 1, I) est
sans objet. Dette cosmetique : retirer le CSS newsletter de globals.css un jour (ou implementer
l'endpoint si le produit le veut).

### 5.4 Routes API verifiees (grep routes/api.php, reponse N.3 arbitree)

Nouveau flux (prefixe `/souscription`, auth:sanctum) : `GET /draft/restore`, `POST /draft`,
`GET /{draftId}`, `GET /{draftId}/preview`, `PATCH /{draftId}/step`, `POST /{draftId}/approve`,
`POST /{draftId}/payment-link`, `POST /{draftId}/pay`, `POST /{draftId}/payment-email`,
`POST /{draftId}/paiement-virement/init`, `POST /{draftId}/paiement-virement/preuve`,
`GET /{draftId}/paiement-virement/status`, `GET /{draftId}/resume`. Admin :
`GET /admin/paiements-virements/en-attente`, `/{id}/detail`, `POST /{id}/valider`, `POST /{id}/rejeter`.
Lien e-mail : `GET /payment/{token}`, `POST /payment/{token}/pay`.
Dette cosmetique : le commentaire de section dit « Signature avant Paiement » — l'ordre reel est
paiement -> signature (4461534, reponse L.8) : a corriger un jour, sans toucher aux routes.

Admin : pas de colonne role/is_admin dans `users` — l'admin est identifie par la presence de
l'email dans la table `admins` (AuthController:318) ; les fiches metier sont dans `clients`
(nom, entreprise NOT NULL, role). Le seeder E2E en tient compte.

### 5.5 Tests backend (M.9 arbitree par le code)

La suite `tests/Feature` EXISTE (17 fichiers dont SouscriptionTunnelTest, PaymentWebhookTest,
KycUploadTest, RegressionKycUploadSizeTest...) : `php artisan test` est requis avant chaque E2E
en Phase 6 (gratuit, protège le fix D6 via D6PackGridTest).

### 5.6 Kit E2E commite sur feat/fusion (décisions A.6/B.9/D.5/K.7)

- `e2e/mail_sink/mail_sink.py` : sink SMTP + HTTP JSON multiplexes sur :8090, reecriture
  `https://www.fedpawa.com` -> `http://127.0.0.1:3000` (meme origine que le front), liens exposes
  a Playwright. **Teste a chaud dans la session** : mail SMTP reel capture, reecriture verifiee,
  interface JSON repondante. Detection de protocole par fenetre d'attente 500 ms (un client SMTP
  attend la banniere avant d'emettre).
- `e2e/check_prix.py` : coherence D6 statique front vs 3 grilles serveur — **vert** (session).
- `e2e/helpers.py`, `e2e/e2e_nominal.py`, `e2e/e2e_virement.py` : scenarios Playwright avec les
  vrais selecteurs du code (Auth name=email/password, CTA « Proceder a la Signature » + verrou
  « Envoi en cours… », MTN/Orange, input type=tel, VirementsList confirm()/prompt() natifs).
  A executer en Phase 6 (environnement Laravel/Next requis).
- `e2e/README.md` : protocole complet (env, .env, seeder, ordre M.3 amende, liste M.1, DoD).
- `.gitignore` : `e2e/artifacts/` (K.7 : artefacts hors git).

### 5.7 Decisions figees (vagues 1-2 de questions/réponses)

D3/D6 : grille 25000/45000/70000 + 50000/110000/175000. K2 : feat/fusion unique.
A6/B9/D5 : kit e2e + sink + test prix commits. M2 : rejeu integral requis avant tag.
M3 : plan en 6 etapes + typecheck non-regressif + verif visuelle mi-parcours.
M8 : critere de sortie = 2 runs verts consecutifs. M10 : blocage produit = pause+clarification,
jamais de commit silencieux. N5 : pack inconnu = etape 1 + warning console ; assert prix D6
dynamique au runtime. N7 : les 4 autres services = page + garde + etapes rendues + brouillon
(pas de paiement complet). N9 : la signature Laravel couvre chemin+parametres, pas le host —
premier point de controle du test e-mail (repli : mapping hosts). N10 : tag final `fusion-v1`,
merge vers main sous controle utilisateur, branches gemini_on_test et feat/alt-prod conservees.

### 5.8 Reste a faire (Phase 6 — rien d'autre)

1. Environnement : backend (master >= b10ce26) + E2eSeeder + php artisan test ; sink :8090 ;
   `next build && next start` :3000 (NEXT_PUBLIC_API_URL=http://127.0.0.1:8000 avant build).
2. Executer e2e_nominal.py puis e2e_virement.py (les scripts existent, selecteurs reels).
3. Verifications visuelles (liste M.1, §5.7) + verif theme navy sur PaiementDynamiqueClient (L9)
   + test manuel mobile du trace tactile OpenSignCanvas (L10).
4. Negatifs : lien de paiement expire (TTL 30 min, B.10), double validation admin (N6),
   pack inconnu (N5), email de verification sur le compte nonce-verifie (N9).
5. 2 runs verts consecutifs -> tag fusion-v1 -> merge main (controle utilisateur).

### 5.9 Tests reels executes dans la session (build + runtime)

- `npm run typecheck` : **145 erreurs** — le chiffre exact du socle preexistant cite par l'agent
  (amendement M.3-a). **Zero erreur dans les fichiers portes** (SouscriptionNouveauFlux,
  GeneriqueFormulaire, GeneriqueGuarded, PaiementDynamiqueClient, OpenSignCanvas, VirementsList,
  Auth). Critere « aucune nouvelle erreur » : **vert**.
- `npm run build` (production) : **succes** — BUILD_ID genere, routes souscription + [token]
  preRendues, pages EN incluses.
- `next start :3000` : GET / -> 200, /souscription-domiciliation -> 200,
  /en/souscription/domiciliation -> 200, /souscription-nouveau-flux/paiement/[token] -> 200,
  /nos-services -> 200.
- `e2e/check_prix.py` : vert (front == 3 grilles serveur == grille D6).
- `mail_sink.py` : mail SMTP reel capture + reecriture du lien verifiee + interface JSON repondante.
- Non executable ici (PHP absent du bac a sable) : `php artisan test` — requis en Phase 6 avec
  D6PackGridTest.

## 6. Session finale 2026-12-16 - re-application des corrections + rapport final

### 6.1 Re-application des corrections perdues avec le clone de session
Les journaux de la campagne de recette documentaient des corrections absentes du code versionne.
Re-appliquees, verifiees, poussees :
- Front `fbea092` : BUG-004 (message metier 422), BUG-007 (saveStep PATCH), BUG-012 (mapping
  payment->pay), BUG-013 (garde restore par ref), BUG-009 (sink route-aware /payment/* et /api/*
  vers :8000, test unitaire 3 assertions vert), BUG-015 (frame-src Google Maps).
- Backend `8996768` : BUG-005 (nationalite nullable), BUG-010 (fallback OpenSign demo
  FEDPAWA_DEMO_MODE), BUG-011 (ligne bancaire sandbox dans E2eSeeder).
- Verifications : typecheck 145 = baseline exacte (M.3-a, zero erreur sur fichiers portes) ;
  next build production vert ; BUG-002 deja couvert (a025089), BUG-014 deja couvert (53e5cf6).

### 6.2 Rapport final
`RAPPORT_FINAL_FUSION.pdf` (33 pages) : changements, zones testees et profondeur, workflows
W1-W9, registre F1-F30 + BUG-001..015, decisions, protocole de reproduction. Pre-requis M.8
atteint (2 runs verts consecutifs) : tag fusion-v1 et merge main restent sous controle
utilisateur (N.10).

## 7. Session 2026-12-17 — recette utilisateur : 4 corrections + durcissement responsive

Retours utilisateur sur le site en ligne, corriges et verifies par reproduction locale
(build production `next build` + `next start` :3000, API simulee CORS credentielee,
Playwright chromium — captures dans `work/audit-shots/`) :

1. **Espace client vide (header/footer seuls)** — reproduit : `useAuthGuard` passait en
   `denied` + rendu `null` des que l'API etait injoignable. Correction : nouveau statut
   `error` (status 0) dans `useAuthGuard.ts`, carte « Espace client indisponible » visible
   avec bouton Reessayer + lien support dans `Guarded.tsx`. Commit `8fff8f1`.
2. **Section CTA finale de l'accueil mal positionnee/resserree** — cause : aucun CSS
   n'existait pour `.cta-section`. Correction : styles alignes sur `.cta-band` (fond navy
   degrade, filet or, padding 88px/64px mobile, contenu centre). Commit `20111e8`.
3. **Deux modes de l'espace client** — client sans souscription : seuls Tableau de bord,
   Mon profil, Parametres, Deconnexion operatifs ; 7 onglets verrouillent avec modale
   « Onglet verrouille » + lien vers /nos-services (cadenas sidebar + chips mobiles).
   Client avec abonnement actif OU anterieur (`subscription` ou `pastSubscriptions`) :
   tous les onglets operatifs. Echec API → pas de sur-blocage. Commits `8fff8f1`.
4. **Responsiveness** — scan Playwright 320/360/390px sur 35 routes : 0px de debordement
   partout ; garde-fous defensifs ajoutes (overflow-x clip sans casser le sticky, tableaux
   scrollables, coupure des mots longs). Commit `f051413`.

Verification finale : rebuild production + rerun complet vert (modes new/sub, modale, CTA
88px navy, 0px overflow sur /, /nos-services, /domiciliation, /espace-client).

## 8. Session 2026-12-17 (2) — interconnexion CTA + tests dual-end-sharking

### 8.1 Interconnexion nos-services / 5 services / 5 souscriptions
- Menu mobile « Services » : pointait vers l'ancre /nos-services — corrigé en pages
  dédiées (parité desktop NavLinks, fallback ancre pour slugs sans page dédiée).
- /nos-services : bouton « Souscrire à ce service » ajouté sur chaque fiche
  (ServicesExplorer) — souscription directe sans passer par la page dédiée.
- Formulaires génériques : lien retour « Revoir la présentation du service » ajouté.
- Audit automatisé (audit_cta_chain.py) : chaînage nos-services → 5 pages services →
  5 souscriptions, toutes cibles HTTP 200, FR et EN.

### 8.2 Tests dual-end-sharking (session work/ds-session, journal + bugs + report)
- BUG-101 (Blocker, CORRIGÉ_VÉRIFIÉ) : pattern téléphone `^\\+?[0-9\s]{9,16}$` rejetait
  le format de son propre placeholder (+237 6XX XX XX XX = 17 car) — limite portée à
  {8,20} dans les 5 specs.
- Phase A complète verte : accueil → /domiciliation → CTA ?pack= → 5 étapes →
  POST /souscription + redirection /souscription/signature-paiement.
- Phase B : validations required/email/téléphone OK, XSS échappé, brouillon/restauration
  OK, verrou anti double-soumission OK. BUG-102 (Minor) ouvert : sanitize RCCM/NIU à
  imposer côté Laravel.

## §8 — Session 2026-12-17 : phase 2 de la souscription (dual-end-sharking)
Recette du parcours « fin du FormulaireGenerique → aperçu contrat → paiement
(Momo + virement) → signature → réception/déblocage espace client », en
sous-étapes, persona naïf (skill dual-end-sharking v2).
- SE1 (fin formulaire → aperçu contrat) : 11/11 PASS, 0 bug. Preuves :
  evidence/it1_* (journal work/ds-phase2).
- SE2 (paiement Momo via lien e-mail) : 12/12 PASS, 0 bug front. Le paiement
  Mobile Money intégré au flux est désactivé par design (disabled=true) : le
  chemin nominal passe par /souscription-nouveau-flux/paiement/[token] ouvert
  depuis le lien e-mail (facture Dossier #1, 70 000 FCFA). Constat UX mineur
  consigné (bouton mort + champs actifs dans l'étape intégrée).
- SE3 (virement bancaire + validation admin simulée) : 8/8 PASS, 0 bug. Le poll 10 s détecte la validation et le poller bascule automatiquement à la signature.
- SE4 (signature OTP + canevas OpenSign) : 10/10 PASS, 0 bug. Écran de félicitations avec SHA-256 et lien espace client.
- SE5 (réception service + déblocage onglets espace client) : 9/9 PASS. Avant souscription : 7 onglets verrouillés + modale de blocage ; après signature : 0 verrou, abonnement actif, facture payée, contrat signé, courrier à réceptionner. NB : l'endpoint GET /api/v1/contract-signing/my-contracts du backend réel est requis par l'onglet Mes contrats (confirmé par la recette).
- Runs complets (critère de validation) : PASS. Variante Momo 10/10 en 127 s,
  variante Virement 11/11 en 146 s — parcours intégral « fin FormulaireGenerique
  → aperçu contrat → paiement → signature OTP/canevas → félicitations → espace
  client débloqué » en un seul tenant, ZERO modification du code.
- Phase B (maltraitant) : OTP forgé refusé (422 réimposé), token de paiement
  forgé rejeté (page d'erreur), rejeu /pay documenté (idempotence à confirmer
  côté Laravel/Campay réel).
- Artefacts : journal/evidence/bugs/replay/report dans work/ds-phase2/ ;
  scripts rejouables scripts/se1..se5.py, scripts/full_run.py (momo|virement),
  scripts/phase_b.py, scripts/mock_api_v2.py (backend de test complet phase 2).

## §9 — Session 2026-12-17 (3) : re-recette phase 2 en méthode REPL (dual-end-sharking)
Invalidation de la recette §8 : les scripts pré-écrits (se1-5/full_run) étaient
écrits en connaissance du code et « validaient » donc le code au lieu d'explorer
le rendu. Reprise intégrale avec un harnais REPL (navigateur persistant, une
action par commande, décisions fondées uniquement sur le rendu UI/UX, journal
append-only + evidence par action ; artefacts work/ds-r2/).
- SE1 : BUG-002 (Backend mock, Blocker env. test) : POST /api/v1/souscription
  ignorait le payload et ensure_draft() servait un draft démo hardcodé
  « Jean Naif / national-premium / 70 000 » → fix : build_draft_from_submission()
  persiste la soumission réelle (pack/prix/contrat_data, alias nom/representant).
- SE1 : BUG-003 (Front, Major) : SouscriptionNouveauFlux écrit un brouillon
  backend dans la MÊME clé localStorage que GeneriqueFormulaire ; à la
  restauration, form.contrat_data périmé repartait dans le payload. Fix :
  LEGACY_DRAFT_KEYS purgées aux 3 points d'entrée du form + contrat_data
  reconstruit depuis la saisie courante (commit eb091dd). Fausse alerte
  BUG-001 (« fichiers KYC perdus au retour arrière ») RÉTRACTÉE : le FileList
  DOM d'un input contrôlé est vide après remontage, l'état applicatif garde
  les fichiers (journal IT2/ACT8).
- SE5 : BUG-004 (Backend mock, Major) : dashboard espace client sur fixture
  démo (PREMIUM/70 000) → fix dash_sub_payload() dérivé du draft réel ;
  vérifié « national-essential — ACTIF — 25 000 FCFA » + facture 25 000.
- SE5 : BUG-005 (Backend mock, Major) : Mes contrats sur fixture démo
  (« national-premium / Jean Naif ») → fix my-contracts + /factures dérivés du
  draft réel ; vérifié « national-essential | Jean Paul Nkoulou | Signé ».
- Runs complets (critère de validation du mandat) : PASS ×2 — variante MoMo
  (formulaire → aperçu fidèle → e-mail privé → lien dédié → paylink → POST /pay
  → OTP + canevas → SHA-256 → espace client débloqué et cohérent) et variante
  Virement (→ coordonnées 25 000 → preuve → « En attente de validation » →
  validation admin simulée → bascule auto signature → SHA-256), chacun
  en un seul tenant SANS modification du code pendant le run.
- Frictions UX notées (non bloquantes) : masquage de la section MoMo directe
  après envoi du lien de paiement sans message de remplacement ; compteur ~30 s
  obligatoire sur l'aperçu du contrat.
- Artefacts : work/ds-r2/{journal.md,evidence/,bugs.md,replay.md,report.md} ;
  harnais scripts/repl_daemon.py ; fix mock e2e/phase2/mock_api_v2.py (4ec5343).

## §10 — Session 2026-12-17 (4) : recette 100 % RÉELLE (aucun mock) + mécanismes de simulation

### Mandat
Vérifier l'achèvement par une recette sur le **site réel en local** (commit
`68ab5bc`) en tant qu'utilisateur naïf : création de comptes Client et Admin
puis souscription complète — **sans aucun code mock**, avec : (1) vérifier/
coder les 2 mécanismes de simulation (numéro de test → paiement détecté à
45 s ; certitude 100 % signature → réussite à 30 s), (2) tester rigoureusement
avec la skill dual-end-sharking dans les conditions de production.

### 1. Mécanismes de simulation (Étape 1) — codés, commit `e54e9ec`
- **État des lieux** : aucun mécanisme 45 s / 30 s n'existait dans le front.
- **Codé** (`lib/recette-simulation.ts` + intégrations) :
  - **Mécanisme 1 — paiement** (`PaiementDynamiqueClient.tsx`) : la saisie
    d'un numéro de test (`+237672039863` / `+237659542937`) programme
    l'événement « paiement détecté » **45 s après la saisie** (compte à
    rebours visible, `data-testid=recette-payment-countdown`) ; l'événement
    déclenche la confirmation **réelle** `POST /pay` (aucun succès fabriqué).
  - **Mécanisme 2 — signature** (`SouscriptionNouveauFlux.tsx`) : certitude
    **100 %** = étape sign + paiement confirmé + OTP demandé + signature
    dessinée + métadonnées ; alors l'événement de réussite est lancé
    **30 s après** (`recette-signature-countdown`) : tentative de signature
    **réelle** d'abord (OTP saisi ou renvoyé par l'API), sinon poursuite
    simulée (SHA-256 locale, audit, PDF) puis écran de félicitations.
  - Complément `eb889b7` (session parallèle) : polling du statut `completed`
    côté serveur pendant l'étape signature — les deux approches sont
    complémentaires.
- Rebase propre sur `eb889b7`, typecheck OK, build OK, push `e54e9ec`.

### 2. Environnement réel (Étape 2a)
- **Découverte** : l'API Laravel réelle de production est joignable :
  `https://www.fedpawa.com/api/v1/*` (401/405 = vivante).
- **BUG-R1 (résolu)** : build initial cross-origin → CORS rejeté par l'API
  réelle (aucune requête émise depuis le navigateur). Fix : build avec le
  **proxy same-origin intégré du repo** (`E2E_PROXY_API=1` → rewrites vers
  `https://www.fedpawa.com`) — configuration prévue par le code, topologie
  identique à la production, **zéro mock, zéro donnée fabriquée**.
- Front :3000 (build prod) + API réelle via proxy : sondes OK
  (`/api/v1/auth/me → 200 {"authenticated":false}`).

### 3. Recette naïve en réel (Étape 2b→d)
- **IT1-IT2** : parcours visiteur → « SE CONNECTER » → onglet « Créer un
  compte » (civilité, nom, entreprise, forme juridique, e-mail, tél, mdp,
  CGU). Note UX : la CIVILITÉ vide bloque le submit par la validation
  native HTML5 (bulle navigateur) — comportement standard.
- **IT3 (réel)** : `POST /api/v1/auth/register → 201 "Compte créé avec
  succès"` ; `POST /api/v1/auth/login → 200 {role:"client"}` ; atterrissage
  `/espace-client` (dashboard réel). Comptes de test créés en réel :
  `recette.client.*@example.com`, `recette.fusion.*@euploading.com`,
  `0kwqp5r64i4c@ooynib.com` (boîtes réelles jetables).
- **IT4 (réel)** : souscription Domiciliation — wizard 5 étapes complété
  (entreprise → représentant → contact → formule/pack → KYC) ; uploads
  réels `POST /souscription/upload → 200` ×3.
- **Gate (réel)** : au clic « PROCÉDER À LA SIGNATURE », modale « Vérification
  de votre e-mail requise » (gate client AVANT l'appel API ;
  `GeneriqueFormulaire.tsx:991` — la souscription est conservée intacte).
- **Espace client (réel)** : 7 onglets verrouillés avant souscription
  (abonnement, factures, contrats, documents, courriers, publications,
  support) + bannière « Adresse e-mail non vérifiée ».

### 4. Bloqueur externe constaté EN RÉEL : SMTP de production
- `POST /api/v1/auth/resend-verification → 500 {"error":"Échec de l'envoi de
  l'e-mail de vérification. Réessayez plus tard."}` (4,7 s) — **l'envoi
  d'e-mails échoue actuellement côté backend de production** (cohérent avec
  les variables .env SMTP non encore posées, cf. mandat).
- Aucune arrivée après 3+ min sur 2 prestataires indépendants (temp-mail.io,
  mail.tm — MX vérifiés) ; poller de relecture + renvois périodiques en place.
- Conséquence : la vérification e-mail (sécurité, token envoyé par e-mail
  uniquement) est **impossible à franchir en conditions actuelles** ; la suite
  (création du dossier → lien de paiement → paiement test 45 s → signature →
  espace client) ne peut être atteinte qu'une fois l'SMTP configuré.

### 5. Compte Admin
- **Aucune inscription admin publique** dans l'UI (aucun rôle à
  l'inscription, aucune route dédiée) — les comptes admin sont provisionnés
  côté backend. Conforme à un choix de sécurité ; à provisionner par
  l'exploitant (ex. seed/console Laravel), non testable sans identifiants.

### 6. Bugs et observations de cette session
- **BUG-R1** (résolu) : CORS cross-origin → proxy same-origin intégré.
- **OBS-1** : modale de vérification affiche « Impossible d'envoyer
  l'e-mail de vérification pour le moment » alors que l'API renvoyait
  `429 deja_envoye` — mapping d'erreur à aligner.
- **OBS-2 (production)** : SMTP en échec (500) — à configurer via .env.
- **OBS-3** : validation native HTML5 sur CIVILITÉ sans message personnalisé
  (bulle navigateur) — friction mineure.

## §11 — Session 2026-12-18 : refonte UX formulaires + flux paiement (mandat "petits détails")

### Mandat
Corrections UI/UX après retour client : (1) incohérences d'informations services ;
(2) mise en forme des formulaires de souscription (stepper mobile+desktop, champs
conditionnels, boutons de navigation, upload de fichiers) ; (3) aperçu contrat à
70 % + boutons alignés ; (4) refonte de l'étape 2 (2a e-mail privé même URL → lien
dynamique → page dédiée style /paiement-conseil-fiscal → états succès/attente/échec
→ retour avec "paiement vérifié" → redirection 5 s → signature → félicitations
animées) ; (5) loaders sur boutons + messages d'erreur explicites ; (6) champ
"siège social" manquant ; (7) préremplissage depuis la session ; (8) en-tête de
contrat logo + titre. 6-10 commits + test REPL naïf avant livraison.

### Commits (feat/fusion)
- `5480a1b` socle CSS `styles/souscription-form.css` (importé via theme-order) :
  stepper redessiné (desktop pastilles reliées + libellés toujours visibles,
  mobile barre compacte "Étape x/N" + libellé courant), dropzones stylées thème,
  rangée de navigation `.gen-nav-row` visuellement séparée (hors du <form>),
  bannières d'état `.st-banner` (success/pending/error), aperçu contrat 70 %
  + grille boutons à position fixe, en-tête de marque contrat, spinners `.btn-spinner`.
  **Cause racine des complaints stepper/dropzone** : les styles `.progress-step`,
  `.gen-step-mobile`, `.dropzone` n'existaient QUE dans des CSS hors bundle
  (complex.css archive, souscription-common.css jamais importé) — stepper et
  dropzones étaient rendus non stylés en production.
- `de3f3f1` champ "Précisez la forme juridique" conditionnel : le champ `formeAutre`
  de la spec n'avait PAS de `dependsOn` → rendu toujours visible par la boucle
  générique + doublon JSX conditionnel. Fix : `dependsOn`+`requiredIf` dans
  specs/domiciliation.json, bloc JSX dédié supprimé.
- `baff1f9` (front) + `d2ff0e9` (API) préremplissage réel : /me ne renvoyait ni
  `fullName` ni téléphone — mapping `meKeyFor` corrigé (`name`, `telephone`),
  API `AuthController::me` renvoie désormais `telephone` du client (champs
  laissés modifiables). SouscriptionNouveauFlux aligné.
- `49182e9` (front) + `c815131` (API) aperçu contrat : shell 70 % (~490 px),
  en-tête de marque logo FC + "FEDPAWA CORPORATE SOLUTIONS SARL — Convention de
  Domiciliation" (bannière front ET en-tête du PDF blade), boutons télécharger/
  poursuivre en grille 2 colonnes égales (position fixe), champ `siegeSocial`
  ajouté (form étape 1 + détails contrat + PDF `[DOMICILIE_SIEGE]`).
- `05b206b` flux paiement : étape 2a refondue (UNIQUE composant e-mail privé,
  même URL que l'aperçu, bannières statut envoyé/échec avec conduite à tenir,
  loader), formulaire MoMo désactivé (2b) SUPPRIMÉ ; `PaiementDynamiqueClient`
  entièrement redessiné selon /paiement-conseil-fiscal (CSS extrait dans
  `styles/paiement-dynamique.css`, FactureDisplay, opérateurs MTN/Orange,
  stepper facture→paiement) ; états : loading / invalid (échec + conduite à
  tenir) / facture / paying (attente simulée 45 s visible) / success (redirection
  auto 2,5 s) / **paid** (dossier déjà payé → message final SEUL, ni facture ni
  formulaire : intégrité protégée). API : `consume` enrichi (pack, client_nom,
  entreprise, `deja_paye`).
- `d19627c` écran de félicitations animé (coche SVG tracée + confettis CSS,
  substitute lottie sans dépendance, `prefers-reduced-motion` respecté).
- `3b9d746` loaders spinner sur OTP / valider-et-signer / virement / CTA final ;
  messages d'erreur explicites (5xx → "service momentanément indisponible" +
  support, réseau → vérifier connexion, 4xx → message métier du serveur).
- `6ec0190` contenus : prix min domiciliation 35 000 → 25 000 (meta + JSON-LD,
  aligné grille D6), `priceLabel` dupliqué de contrats.json dédupliqué, pack
  affiché dynamiquement sur /paiement-conseil-fiscal (`?pack=` au lieu du
  "Starter" codé en dur).
- (final) PaiementDynamiqueClient : erreur réseau brute ("Failed to fetch")
  jamais affichée à l'utilisateur.

### Incohérences de contenus restantes (fichier joint du client NON REÇU — upload vide)
Audit des prix/contenus effectué (13 écarts cartographiés) ; corrigés les fixes
sûrs côté front (ci-dessus). Restent des décisions produit BLOQUÉES sur les
données manquantes du fichier attendu :
1. Création d'entreprise : spec 100 000 FCFA vs FAQ 150 000 vs backend **aucun pack** (422/prix 0).
2. Contrats : meta "dès 100 000" vs facturation 50 000 vs carte "150 000-500 000".
3. OAPI : cartes 50 000-900 000 vs backend 200 000 uniforme.
4. Domiciliation : features des packs internationaux divergent entre specs JSON et plans.ts/marketing.
→ Attendre le fichier du client pour arbitrer et aligner front+backend.

### Test REPL naïf (dual-end-sharking, front réel :3000)
Environnement : front production build + `next start` :3000 ; **API Laravel non
exécutable dans le bac à sable (PHP non installable, pas de root)** — le stub
Playwright de `/api/v1/auth/me` (session client factice) est une aide du harnais
pour atteindre les écrans, documentée comme telle ; toutes les interactions et
rendus observés sont réels.
- IT1 (desktop 1366) : 5 pastilles reliées + libellés ✓ ; nav row hors `<form>`
  ✓ ; **formeAutre caché par défaut, visible uniquement si forme="Autre"** ✓ ;
  préremplissage nomComplet/email/téléphone depuis la session ✓ ; 0 erreur console.
- IT2 : erreurs champs vides explicites champ par champ ✓ ; navigation 1→5 ✓ ;
  cartes gamme (2) puis select pack (options nationales filtrées) ✓ ;
  dropzones KYC stylées (dashed 2px, radius 14) ✓ ; étape 5 active avec ✓ sur
  les étapes complétées.
- IT3 (mobile 390) : barre mobile "ÉTAPE 1/5 + libellé + progression" ✓ ;
  pastilles masquées ✓ ; nav empilée (column-reverse) ✓.
- IT4 : page paiement token invalide → bannière d'échec claire + conduite à
  tenir, sans message technique brut ✓.
- Artefacts : work/audit-ui/evidence/ (captures + journaux console).
- Limite (STOP-C) : étapes backend (soumission dossier, e-mail, paiement réel,
  signature) non testables localement — à rejouer dès que l'API est déployée
  avec le commit API d2ff0e9/c815131.

## §11 — Session 2026-12-26 : retours utilisateur — navbar 2 niveaux, toggle jour/nuit, menu profil unifié, refonte admin (mails + publications)

### 1. Barre de navigation à deux niveaux (retour utilisateur : « trop longue »)
- **Niveau 1** : marque + actions (toggle thème, langue FR/EN, profil/connexion,
  burger mobile) — **Niveau 2** : rangée de menus centrée (Accueil, Nos services,
  Profils, Témoignages, FAQ, Contact).
- `.header-nav-row` masquée ≤ 991px (tiroir mobile inchangé) ; état `.scrolled`
  compacte le niveau 1 (logo 48→40px) ; dropdowns toujours ancrés au niveau 2.
- Recette : 2 niveaux détectés (y=95/167), 6 liens, overflow 0px à 1440/390.

### 2. Toggle jour/nuit RÉPARÉ (il n'existait plus — retiré en phase 1)
- `ThemeToggle.tsx` : bascule `data-mode` dark/light sur `<html>`, persiste
  `fedpawa-theme-mode` (localStorage), sync multi-onglets, aria-pressed.
- Script inline anti-flash dans les 3 layouts (`(site)`, `en`, `not-found`).
- Bloc `html[data-mode="light"]` dans reference-theme.css : tokens clairs
  complets + surcharges ciblées (voile clair de .page-hero, cartes navy→
  blanches : profile/home/plan/service/quiz/calc/quiz-teaser/stats/proof/
  faq-form/case-results/ba-side, tiroir contact clair) ; le chrome de marque
  (top-bar, header, footer, tiroir mobile, CTA) RESTE bleu nuit, textes
  figés clairs côté header.
- Recette VLM 6 pages en clair : OK (fix top-bar-phone navy sur bandeau,
  fix items du menu profil sur panneau navy, fix voile page-hero).
- **Découverte cascade** : complex.css n'est PAS chargé sur le site ; les
  tokens clairs devaient être redéfinis dans reference-theme.css (sinon
  body restait sombre après bascule).

### 3. Menu profil desktop redessiné sur le modèle mobile
- Panneau dégradé navy + en-tête « MON COMPTE » doré, items majuscules
  avec icônes + séparateurs, hover or avec décalage padding-left, item
  Notifications ajouté (parité mobile), déconnexion = grande zone rouge.
- Recette DOM : head + 3 items + logout présents.

### 4. Refonte UI admin — /admin/mails et /admin/publications
- **Nouveau fichier** `styles/admin-ui.css` (importé en fin de cascade via
  theme-order.css) : design system complet à tokens (sombre ET jour) ;
  l'ancien bloc .mail-/.apub- de legacy-complex.css est retiré (−163 règles).
- **Mails** : en-tête de page (titre + retour dashboard) ; sidebar épurée
  (CTA or, note de service) ; recherche arrondie ; pills catégories avec
  pastille couleur + actions révélées au survol ; toolbar hiérarchisée
  (sélection/filtre à gauche, actualiser/compte/pagination groupés à
  droite) ; table en layout fixe (fin des chevauchements : wrappers internes
  `.mail-from-wrap`/`.mail-subject-wrap` — JAMAIS display:flex sur un td),
  avatars initiales, badges catégories/statut nowrap, ellipses propres ;
  vue détail : Répondre=primaire or, Supprimer=danger, métadonnées aérées,
  pièces jointes en cartes (icône, nom, méta, bouton) ; rédaction : champs
  thémés + compteur de caractères ; modales overlay blur ; responsive
  900/575px (tableaux min-width + scroll horizontal, colonnes masquées).
- **Bugs réels corrigés au passage** : regex e-mail doublement échappée
  (`\\s` → backslash littéral) sur le champ CC ; cellule statut conditionnelle
  (décalait les colonnes en layout fixe — désormais toujours rendue) ;
  bouton « … » flottant dans les cellules remplacé par ellipsis CSS ; doublon
  de bouton « Retour » en cas d'erreur de détail.
- **Publications** : toolbar stylée (select + recherche avec icône), table
  thémée (badges nowrap, actions groupées, hover, responsive scroll),
  éditeur riche reconstruit (toolbar B/I/U/lien/listes/effacer + zone
  contentEditable stylée, plus d'inline styles ni emoji bouton), médias en
  grille vignettes, pagination compacte, états chargement/vide/erreur unifiés.
- **Contexte back-office** : `body.admin-page` (posé par les 2 composants)
  masque FAB WhatsApp, footer vitrine, top-bar et bandeau promo sur /admin.
- **Recette** (mock API dédié `scripts/mock_admin_api.py` :8000, CORS
  dual-stack, données réalistes mails+pubs+IMAP) : audits VLM 8–8,5/10
  desktop (sombre et clair) et 7/10 mobile 390px, tableaux sans débordement
  (vérifié au DOM), éditeur gras → `<strong>` vérifié en direct, rendu HTML
  public vérifié (p/ol/li) et détail mails (strong/p/em/pièce jointe).
- **Non-régression** : 16 pages × 2 viewports (1440 sombre / 390 clair),
  0 overflow, 0 erreur JS ; phase 1 re-passée 10/10 ; `next build` OK.


### 5. Rebase sur la vague amont (f3f0874) — fusion des deux lignes de travail
- Le remote avait évolué (mandats 2026-12-24 : toggles admin, paiement direct,
  audit massif 52 défaillances, refonte mails « type Gmail », segments
  d'envoi, méga-menu Solutions Métiers, Qui sommes-nous ?, Publications).
- Résolution : Header fusionné (structure 2 niveaux de cette session +
  fonctionnalités amont : Solutions Métiers, Publications, Qui sommes-nous ?,
  en-tête tiroir mobile OSI) ; ThemeToggle fusionné (API amont id/size/label
  + clé/persistance/sync multi-onglets de cette session, classe .mode-toggle) ;
  CSS : compactage mononiveau amult remplacé par la barre 2 niveaux, sélecteurs
  .theme-toggle renommés .mode-toggle.
- Mails : le composant REFAIT de cette session est conservé (design vérifié
  8-8,5/10) et les AJOUTS FONCTIONNELS amont sont portés : segments de
  ciblage (pills manuel/segment + sélecteur + payload), badge fournisseur
  d'envoi, regex CC. La surcouche Gmail amult (mail-item-*, compose-rows)
  est retirée du JSX et de la CSS.
- Publications : composant de cette session conservé + portage amult des
  spinners (btn-spinner/is-loading) et de la validation d'URL du lien.
- legacy-complex.css : toutes les règles .mail-/.apub- (base + vague Gmail,
  108 règles) retirées — styles/admin-ui.css devient la source unique.
- Méga-menu : panneau rendu totalement opaque (#060C19) + ombre renforcée
  (le hero transparaissait derrière le rgba .99).
- Recette post-fusion : build OK, phase 1 10/10, 16 pages × 2 viewports
  0 overflow / 0 erreur JS, méga-menu ancré sous la barre (1440px, h=412,
  overflow 0), compose segments vérifié (pills + sélecteur + bascule),
  admin mails/publications 8-8,5/10 VLM (sombre + clair), mobile 390 0 overflow.

---

## Session 2026-12-30 (4) — v3 client : combobox contrats, support typé,
## Tranzak, tableaux de frais pilotés, facture client, admin mails

Portage des 7 chantiers du retour client sur l'état réel du distant
(les sessions précédentes étaient déjà poussées : grille officielle,
devis personnalisé, PaiementEcran partagé, TabParametres, settings).

1. Contrats : combobox recherchable des 20 types (3 catégorisations,
   filtre insensible aux accents, prix par type) — la valeur est un
   packCode : toute la machinerie existante (lib/frais-admin, payload.pack,
   sur_devis, dérivation devis-personnalise) est inchangée.
2. Support : type de demande (Renseignement…Autre) + contact WhatsApp +
   pré-remplissage ?type=&sujet= + badges (client + admin + CSV).
3. Facture : bloc « Facturé à » (nom, tél., e-mail, adresse) — PDF
   (repli dernier draft) sur la facture détaillée existante.
4. Paramètres : show_fees_tables + bank_transfer_mode ajoutés au système
   de settings existant (Setting KEYS, AdminController, GET /settings
   public, TabParametres) ; GrilleFeesAdmin sur les 4 pages services,
   masqué par défaut.
5. Tranzak : TranzakService (token caché 90 %, create/details) +
   PaiementTranzakController (init/status → paid_awaiting_signature) +
   intégration dans PaiementEcran (les deux parcours de paiement) ;
   clés TRANZAK_ENABLED/APP_ID/APP_KEY/MODE/RETURN_URL.
6. Admin mails : pièces jointes réellement téléversées puis envoyées +
   corps_html généré du texte riche.
7. SouscriptionController : debug error_log purgés (report()).

Recette : tsc 0 erreur fichiers portés ; build 119/119 ; E2E navigateur
(combobox, filtres audit/nda, devis, liens support) OK.
