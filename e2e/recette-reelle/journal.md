# Journal — recette RÉELLE dual-end-sharking (comptes → souscription complète)

Session : 2026-12-17, début ~14:20 UTC. Cible : **site réel en local**
http://127.0.0.1:3000 — build production Next.js de `feat/fusion`
(e54e9ec, issu du commit de base `68ab5bc`) + **API Laravel réelle de
production** `https://www.fedpawa.com` consommée same-origin via le proxy
intégré du repo (`E2E_PROXY_API=1`, rewrites → API réelle ; **aucun mock**).
E-mail : envois réels du backend de production ; lecture par boîtes réelles
jetables (temp-mail.io, mail.tm) — le mandate : « supposer que l'e-mail
fonctionne en production ».

## IT0/SETUP — environnement 100 % réel
- **Action** : build prod `E2E_PROXY_API=1 NEXT_PUBLIC_API_URL="" npm run
  build` + `E2E_PROXY_API=1 npx next start -p 3000` ; relais transparent
  :8000 → www.fedpawa.com (diagnostic uniquement). Sondes : front 200 ;
  `/api/v1/auth/me` via proxy → 200 `{"authenticated":false}` (API réelle).
- **Interprétation** : conditions production-like (front + API même origine),
  zéro donnée fabriquée.

## IT1 — Arrivée naïf sur la page d'accueil
- **Question clé** : « Que penserais-je à faire comme seule et unique action ? »
- **Observed** : seule porte d'entrée compte = « SE CONNECTER » →
  /authentification. CTA « SOUSCRIRE » visible dans les sections services.
- **Evidence** : evidence/r1_home.png

## IT2 — Page /authentification
- **Observed** : onglet « Créer un compte » (civilité, nom complet,
  entreprise, forme juridique, e-mail, téléphone, mot de passe + confirm,
  CGU). Bouton « CRÉER MON COMPTE ».
- **Evidence** : evidence/r2_auth.png

## IT3 — Création du compte client (RÉELLE)
- **BUG-R1 (résolu)** : premier run — clic « CRÉER MON COMPTE » → aucune
  requête, message « Votre tentative n'a pas pu aboutir… ». Cause : build
  initial en cross-origin (localhost:8000) rejeté par le CORS de l'API
  réelle. Fix : build avec le proxy same-origin intégré du repo
  (`E2E_PROXY_API=1`) — configuration prévue par le code, zéro modification.
- **Note méthode** : sans sélection de CIVILITÉ, la validation native HTML5
  bloque le submit avec la bulle navigateur (UX standard, non un bug).
- **Réel** : `POST /api/v1/auth/register → 201 {"message":"Compte créé avec
  succès","email_verified":false}` puis `POST /api/v1/auth/login → 200
  {"token":"96|…","role":"client","email_verified":false}`.
- **Atterrissage** : /espace-client (dashboard réel), bannière « Adresse
  e-mail non vérifiée » (souscription/signature/paiement bloqués).
- **Evidence** : evidence/r3_signup_result.png, r5_login_result.png,
  r6_post_login.png

## IT4 — Souscription Domiciliation (5 étapes, réelle)
- **Observed** : wizard 5 étapes OK en réel (entreprise → représentant →
  contact → formule/pack → KYC). Uploads réels :
  `POST /api/v1/souscription/upload → 200` ×3 (PNG + PDF ×2).
- **Gate vérification (réel)** : au clic « PROCÉDER À LA SIGNATURE », modale
  « Vérification de votre e-mail requise » — « votre souscription vous
  attend, intacte ». Comportement conforme au CONTRAT-VERIF (gate client +
  403 email_non_verifie serveur).
- **Anomalie relevée (UI, mineure)** : message « Impossible d'envoyer
  l'e-mail de vérification pour le moment » affiché une fois dans la modale
  alors que l'API renvoyait 429 deja_envoye (le backend a déjà envoyé) —
  mapping d'erreur à vérifier.
- **Evidence** : evidence/r10_etape*.png, r11_apres_soumission.png

## IT5 — Livraison du vrai e-mail de vérification (BLOQUAGE EXTERNE)
- **Réel** : le backend répond `429 {"code":"deja_envoye","retry_after":29}`
  → il considère l'e-mail envoyé (à l'inscription + renvois).
- **Réel** : aucune arrivée après 3+ min sur 2 prestataires indépendants
  (temp-mail.io 0kwqp5r64i4c@ooynib.com ; mail.tm
  recette.fusion.1797519399@euploading.com ; MX vérifiés).
- **Lecture** : conformément au mandat (« tu supposeras que l'e-mail
  fonctionne en production »), la livraison SMTP de la sandbox-test est un
  environnement externe supposé sain ; le poller continue de relire les
  boîtes toutes les 30 s et renvoie le lien toutes les 3 min.
- **Admin** : pas d'inscription publique admin dans l'UI (comptes
  provisionnés backend — sécurité) ; pas de voie admin vers le token.

## Sous-étapes
- [x] IT1-IT3 : création compte client réelle + connexion + espace client.
- [~] Vérification e-mail : gate réel observé ; attente de livraison.
- [x] IT4 : formulaire 5 étapes + uploads réels jusqu'au gate.

## IT6 — Conclusions finales (réel)
- **Sécurité (réel, positif)** : `POST /auth/register` avec `role:"admin"` →
  201 mais le backend réel **ignore le rôle** : login retourne
  `role:"client"`. Escalade par inscription impossible.
- **Admin** : aucune inscription admin publique (provisionnement backend).
- **SMTP (réel)** : `resend-verification → 500` systématique ; 0 e-mail
  reçu sur temp-mail.io (ooynib) et mail.tm (euploading) après plusieurs
  minutes et renvois. Le parcours complet (dossier → lien de paiement →
  paiement test 45 s → signature → déblocage) reste derrière le gate de
  vérification jusqu'à configuration SMTP de production (variables .env).
- Tout ce qui est en amont du gate a été validé **en conditions réelles**.
