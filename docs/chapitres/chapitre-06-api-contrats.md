# CHAPITRE 6 — Flux de données et contrats API (croisement frontend × backend)

## 6.1 Conclusion structurale : la couche cliente API ne diverge pas

`lib/api.ts` et `lib/auth.ts` sont **identiques octet pour octet** entre les deux branches
(vérifié par `git diff --quiet`). Toute la logique d'appels (en-têtes, base URL, gestion
d'erreurs) est commune. Les divergences de flux sont donc portées par :
1. les **composants** (qui appellent quoi) — traités chap. 4 ;
2. la **CSP** (`next.config.ts`, D5) ;
3. les **routes backend réellement déployées** — référence : dépôt `cloned_fedpawa_api`,
   branche `gemini_on_test`, HEAD `e9c1add`.

**Règle d'exécution** : la branche cible frontend doit être recettée contre l'API
`gemini_on_test` (HEAD `e9c1add` ou postérieur). Ne jamais recetter contre `master` de l'API :
les contrats du virement bancaire et du paiement e-mail n'y sont pas complets.

## 6.2 Routes backend du « nouveau flux souscription » (vérifiées dans routes/api.php)

Section « NOUVEAU FLUX SOUSCRIPTION (Signature avant Paiement) » — **`auth:sanctum` obligatoire**
(groupe `Route::middleware('auth:sanctum')` lignes ~287-325) :

| Méthode | Route | Contrôleur::action | Usage frontend |
|---|---|---|---|
| POST | `/souscription/draft` | `SouscriptionNouveauFluxController::createDraft` | Création du brouillon |
| GET | `/souscription/{draftId}` | `getDraft` | Reprise/restauration d'un brouillon |
| GET | `/souscription/{draftId}/preview` | `previewDraft` | Aperçu contrat (fetch en URL absolue, fix `8e18551`) |
| POST | `/souscription/{draftId}/approve` | `approveDraft` | Approbation |
| POST | `/souscription/{draftId}/email-link` | `collectEmail` | Collecte e-mail pour lien |
| POST | `/souscription/{draftId}/payment-email` | `paymentEmail` | Envoi du **lien de paiement dynamique** (30 min, usage contrôlé) |
| POST | `/souscription/{draftId}/step` | `saveStep` | Persistance de l'étape courante (`contract_drafts.current_step`) |
| GET | `/souscription/{draftId}/resume` | `resumePayment` | Reprise après paiement par lien e-mail |
| POST | `/souscription/{draftId}/paiement-virement/init` | `PaiementVirementController::init` | Init virement (transmet le montant — fix `5c8618a`) |
| POST | `/souscription/{draftId}/paiement-virement/preuve` | `uploadPreuve` | Upload du justificatif |
| GET | `/souscription/{draftId}/paiement-virement/status` | `status` | Polling statut (10 s côté client) |

Routes **admin** (même groupe auth:sanctum, rôle admin) :

| Méthode | Route | Usage |
|---|---|---|
| GET | `/admin/paiements-virements/en-attente` | Liste en attente (consommée par `VirementsList.tsx` **avec** Bearer, fix `a2e1115`) |
| GET | `/admin/paiements-virements/{id}/detail` | Détail + preuve |
| POST | `/admin/paiements-virements/{id}/valider` | Validation (→ `paid_awaiting_signature`, commit API `9e5149d`) |
| POST | `/admin/paiements-virements/{id}/rejeter` | Rejet (le statut serveur alimente la reprise d'état client, fix `8834ad1`) |

Routes **publiques / semi-publiques** (hors groupe sanctum) :

| Méthode | Route | Usage |
|---|---|---|
| POST | `/souscription/payment-link/consume` | Consommation du lien de paiement e-mail (page `paiement/[token]`) |
| POST | `/souscription/signature-link/consume` | Consommation du lien de signature |
| POST | `/souscription/webhook-campay` | Webhook Mobile Money — public, HMAC vérifié côté serveur |
| POST | `/souscription`, `/souscription/creation-entreprise`, `/souscription/conseil-fiscal`, `/souscription/oapi`, `/souscription/contrats` | Tunnel legacy — gating `email_verified` |
| POST | `/souscription/upload` | Upload pièces (KYC/statuts) — consommé par `validateFile` + upload |

Divers backend pertinent : SQLite WAL + `busy_timeout` 10 s (commit API `3135d9c`) rendu
nécessaire par les pollings front (10 s statut virement, 15 s dossier, 15 s liste admin).

## 6.3 Points de vigilance contrat (à traiter en recette, chap. 9)

1. **P2 de l'audit externe — reprise sans session** : `GET /souscription/{draftId}/resume`
   est dans le groupe `auth:sanctum`. La page `paiement/[token]` est ouverte depuis un e-mail,
   potentiellement sans session. Vérifier en recette le scénario S7 : si le front appelle
   `resume` sans en-tête Authorization et reçoit 401, le parcours « reprise après paiement
   e-mail » échoue. Correctifs possibles (au choix de l'exécuteur, documentés dans le commit) :
   (a) le front bascule vers `payment-link/consume` (route publique) pour l'utilisateur anonyme ;
   (b) l'API rend `resume` accessible par token signé. **Ne rien inventer** : tester d'abord,
   corriger selon le comportement réel observé.
2. **Montant NULL** : `init` virement doit toujours transmettre le montant (fix `5c8618a`) —
   régression typique si la fusion prend le `SouscriptionNouveauFlux.tsx` alt-prod.
3. **Statuts attendus** : `paid_awaiting_signature` (après validation admin) puis
   `completed` (après signature) ; côté client : preuve en attente / rejeté / validé
   (restauration d'écran `8834ad1`).
4. **Catalogue serveur** : essential/business/premium — 25 000 / 45 000 / 70 000 FCFA
   (national) et 50 000 / 110 000 / 175 000 FCFA (international). La recette S3 vérifie ces
   montants dans le contrat généré et en phase 2.

## 6.4 Impacts backend de la fusion : AUCUN

Aucun arbitrage du guide ne modifie `cloned_fedpawa_api`. Les commits API récents
(`9e5149d` workflow validation, `3135d9c` SQLite WAL) sont déjà en place sur
`gemini_on_test` et couvrent les besoins des fixes frontend gemini. Si la recette révèle un
besoin backend, l'ouvrir comme tâche séparée sur la branche API `gemini_on_test` — jamais
dans la branche cible frontend.
