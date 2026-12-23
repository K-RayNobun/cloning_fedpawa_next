# Registre d'audit — FEDPAWA, vague 2026-12-24

**Périmètre** : frontend Next.js (`feat/fusion`) + API Laravel (`master`).
**Méthode** : 3 vérifications demandées (A1 signature/contrat, A2 données de paiement/0 FCFA, A3 cohérence et liens) + 2 modifications (paramètres admin, statuts contrats) + grand audit (4 revues croisées : sécurité front, sécurité API, qualité front, cohérence métier — plus balayage automatisé de 57 routes FR/EN, 85 liens, prix, SEO, placeholders, mobile 320 px, console).

**Bilan : 52 défaillances identifiées — 47 corrigées, 5 documentées (décision métier ou risque résiduel accepté).**

## Vérifications demandées (conclusions)

- **A1 — Signature/contrat en phase 2 des 4 services non-domiciliation** : VÉRIFIÉ PROPRE. `hasContract = service === "domiciliation"` : les autres services démarrent directement à l'étape Paiement, stepper réduit à 1 étape, CTA « Procéder au Paiement → », aucune mention contrat/signature hors blocs gated domiciliation. Recettes 11/11 (création) PASS.
- **A2 — Données de paiement (0 FCFA)** : CAUSE RACINE TROUVÉE ET CORRIGÉE. Trois failles indépendantes : (1) le POST de création du dossier envoyait `pack: ""` pour les services à prix fixe → 422 avalé silencieusement → aucun dossier en phase 2 ; (2) la périodicité n'était ni transmise ni normalisée → total toujours mensuel ; (3) la grille du mock e2e était désynchronisée. Recettes : 25/25 + 11/11 + 17/17.
- **A3 — Cohérence et liens** : 85 liens internes balayés — AUCUN lien cassé après corrections (5 mauvais aiguillages CTA corrigés au passage : accueil, EN domiciliation, espace-client, tunnel déprécié). Métadonnées prix corrigées (contrats 50 000, domiciliation 25 000). Grilles 5 sources alignées sur le document officiel.

## CRITIQUES (5) — toutes corrigées

| # | Défaillance | Correction |
|---|---|---|
| 1 | IDOR : lecture du dossier d'autrui (PII + jetons) — `GET /souscription/{id}` sans garde | Garde propriétaire/admin sur 9 endpoints du tunnel |
| 2 | IDOR : signer le contrat d'un tiers (`/sign`) | Idem garde ownership avant génération PDF |
| 3 | Paiement contourné : numéros Campay simulés honorés en production + montant réduit à 1 000 FCFA sur route publique | Simulation réservée hors production (ou FEDPAWA_DEMO_MODE) ; montant = prix serveur, toujours |
| 4 | Webhook Campay fail-open (secret absent = accepté) + HMAC sur payload ré-encodé | Fail-closed + HMAC sur corps brut |
| 5 | CTA « Souscrire » de l'accueil → tunnel DÉPRÉCIÉ dont le bouton Payer est un TODO vide | CTA → `/souscription/domiciliation` ; `/tunnel-souscription` (FR+EN) redirige 307 vers le formulaire du service |

## MAJEURES (21) — toutes corrigées

| # | Défaillance | Correction |
|---|---|---|
| 6 | 0 FCFA : pack vide au draft (services à prix fixe) | Fallback `spec.packCode` + périodicité transmis |
| 7 | 0 FCFA : périodicité ignorée par le serveur (montant toujours mensuel) | `createDraft` honore mensuel/semestriel/annuel |
| 8 | 0 FCFA : total phase 2 = 0 pour les services non-domiciliation (PACKS domiciliation seulement) | `total = currentPack ? … : prix du dossier serveur` |
| 9 | Grille mock nationale désynchronisée (20/35/50 k) | Grille officielle 25/45/75 k + packs manquants |
| 10 | XSS persistante : HTML des publications rendu tel quel sur pages publiques | `lib/sanitize-public-html.ts` (allowlist) sur feed public + espace client |
| 11 | IDOR : 7 endpoints tunnel additionnels (approve/preview/pay/resume/email-link/payment-link/paymentStatus) | Garde factorisée |
| 12 | Virement : montant client non validé, sans ownership | Montant = prix serveur + ownership + validation |
| 13 | Preuve de virement sur disque PUBLIC, tout type de fichier | Disque privé + `mimes:pdf,jpg,jpeg,png` + endpoint admin authentifié (front adapté) |
| 14 | OTP reset : brute-force possible (aucune limite, 6 chiffres) | 5 tentatives puis 429 |
| 15 | Mock : POST admin/settings ne persistait RIEN (isinstance sur octets) | Parse JSON réel |
| 16 | Périodicité en casse d'affichage (« Annuel ») → total mensuel côté front | Normalisation minuscules (calcul, select, POST) |
| 17 | Périodicité non normalisée dans SouscriptionController + facture W-10 au prix mensuel | strtolower + `$sub->periode` |
| 18 | OAPI : champ périodicité sur un forfait /dossier (×12 potentiel = 2 400 000) | Champ retiré du spec |
| 19 | CTA EN domiciliation → flux SANS formulaire, `?pack=` perdu | `/en/souscription/domiciliation?pack=` |
| 20 | Espace-client « Changer de pack » → flux sans formulaire | `/souscription/domiciliation?pack=` |
| 21 | Échec de création du dossier avalé → redirection vers phase 2 vide (parcours mort) | Erreur explicite, redirection annulée |
| 22 | `localhost:8000` en fallback prod (paiement silencieusement cassé) | Échec de build bruyant si `NEXT_PUBLIC_API_URL` absente |
| 23 | 6 handlers morts (~250 lignes logique paiement dupliquée) | Supprimés |
| 24 | 5 adapters jamais montés (dont router.push vers route inexistante) | Supprimés |
| 25 | a11y : e-mail privé sans label associé | `htmlFor`/`id`/`autoComplete` |
| 26 | a11y : cartes Gamme (champ obligatoire) inaccessibles clavier | `role="radio"`, `tabIndex`, Entrée/Espace |

## MINEURES (21) — 20 corrigées, 1 documentée

| # | Défaillance | Correction |
|---|---|---|
| 27 | Statuts obligatoires pour la rédaction de contrats | `required: false` + libellé « si disponibles » |
| 28 | Défauts des réglages = activés | Les 2 réglages désactivés PAR DÉFAUT (mandat) |
| 29 | Meta contrats « dès 100 000 » | 50 000 (forfait standard) |
| 30 | Meta domiciliation « dès 20 000/mois » | 25 000 (grille officielle) |
| 31 | Titre /authentification = « Espace Client » | « Connexion » |
| 32 | Titre EN /publications = FR | Différencié |
| 33 | Paramètre « lien de paiement par e-mail » inexistant | Toggle admin (défaut OFF) + garde 409 + API publique `/api/v1/settings` |
| 34 | createDraft : e-mail d'un tiers accepté | Refus 403 (le dossier reste au compte connecté) |
| 35 | resetPassword contournait le FormRequest | `validated()` (regex robustesse) |
| 36 | Throttle absent (register, contact, endpoints tunnel) | 5-10/min |
| 37 | Jetons de paiement en clair dans audit_log | Hash sha256 |
| 38 | getDraft : ip/user_agent/session_id divulgués | Retirés de la réponse |
| 39 | Règle `pack_domiciliation in:` périmée (SouscriptionStoreRequest) | Retirée |
| 40 | Token de recette commité (e2e/recette-reelle/evidence) | Retiré du suivi + .gitignore |
| 41 | target=_blank sans rel (admin-publications) | rel=noopener noreferrer |
| 42 | Faute « ce messagerie » | « cette messagerie » |
| 43 | « Civility » (EN) | « Title » |
| 44 | console.warn icônes en prod | Borné au dev |
| 45 | Stat FAQ EN non sourcée (« 9-day average 2024 ») | Retirée |
| 46 | Assertion e2e grille 35 000 obsolète | 45 000 (grille officielle) |
| 47 | Dict i18n tunnel + PayModal.deprecated + WhatsAppFloat (numéro de test) morts | Supprimés |
| 48 | FAQ q16 : paiement par étapes 40/30/30 vs implémentation 100 % à la souscription | **DOCUMENTÉ** — le texte reflète le document officiel FEDPAWA ; écart d'implémentation à arbitrer métier (paiement fractionné à développer ou FAQ à ajuster) |

## Documentées (risque résiduel accepté)

- **#48** Paiement fractionné 40/30/30 (voir ci-dessus).
- Assainisseur des mails admin en blocklist (source externe, rendu admin uniquement) — passage à DOMPurify recommandé plus tard.
- Brouillons PII en localStorage (isolation par compte et purge au logout déjà en place ; purge sur inactivité à envisager).
- `consume` du lien de paiement : PII minimale au porteur du jeton (jeton à usage unique 24 h, garde anti-tiers côté page).
- Échappement JSON-LD incohérent (données 100 % statiques aujourd'hui ; centraliser un composant `<JsonLd>` recommandé).
- 147 erreurs TS implicites masquées par `ignoreBuildErrors` — rattrapage typage progressif recommandé.

## Recettes exécutées (toutes PASS)

- Parcours nominal domiciliation (mode direct) : **25/25** — e2e/phase2/journey_mandat_nominal.py
- Parcours nominal domiciliation (mode lien e-mail réactivé) : **27/27**
- Autres services (mode direct) : **11/11** — e2e/phase2/journey_mandat_autres.py
- Autres services (mode lien) : **12/12**
- Recette paiement direct + réglages admin : **17/17** — scripts/recette_paiement_direct.py
- Balayage automatisé : 57 routes, 85 liens (0 cassé), 0 débordement mobile 320 px, 0 placeholder, prix conformes au document officiel.
- Build production : PASS (fail-fast si NEXT_PUBLIC_API_URL absente).
