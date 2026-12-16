# CHAPITRE 6 — Contrats API vérifiés dans le backend (`cloned_fedpawa_api`, branche `gemini_on_test`)

Rôle du chapitre : prouver que la branche frontend fusionnée ne demande **aucune
modification backend**, et que chaque réinjection gemini (chap. 7) cible un contrat réellement
présent dans `backend/routes/api.php` (128 routes vérifiées le 16/12/2026). Le backend est
**hors périmètre** : aucune étape du guide ne touche `cloned_fedpawa_api`.

## 6.1 Flux NOUVEAU (domiciliation) — ce que consomme `SouscriptionNouveauFlux.tsx`

Section `===== NOUVEAU FLUX SOUSCRIPTION (Signature avant Paiement) =====`
(`auth:sanctum`, préfixe `souscription`) :

| Route | Contrôleur::méthode | Consommateur frontend (fusion) |
|---|---|---|
| `POST /api/v1/souscription/draft` | `createDraft` | étape 1 du tunnel |
| `GET /api/v1/souscription/{draftId}` | `getDraft` | reprise d'état (fix `8834ad1`) |
| `GET /api/v1/souscription/{draftId}/preview` | `previewDraft` | preview contrat — **appelé en URL absolue `API_BASE_URL`** (fix `8e18551`) |
| `POST /api/v1/souscription/{draftId}/approve` | `approveDraft` | étape KYC |
| `POST /api/v1/souscription/{draftId}/email-link` | `collectEmail` | envoi lien signature par e-mail |
| `POST /api/v1/souscription/{draftId}/payment-email` | `paymentEmail` | collecte e-mail de paiement |
| `POST /api/v1/souscription/{draftId}/payment-link` | `sendPaymentLink` | envoi du **lien de paiement** |
| `POST /api/v1/souscription/{draftId}/pay` | `processPayment` | Mobile Money depuis la page `[token]` (A1/A2) |
| `POST /api/v1/souscription/{draftId}/step` | `saveStep` | persistance des étapes |
| `POST /api/v1/souscription/{draftId}/sign` | `signDraft` | signature |
| `POST /api/v1/souscription/{draftId}/request-otp` | `requestSignatureOtp` | OTP OpenSign |
| `GET /api/v1/souscription/{draftId}/resume` | `resumePayment` | reprise paiement (fix `8834ad1`) |

Le contrôleur génère les liens e-mail ainsi (lignes 898 et 958) :

```php
$paymentLink = $this->frontUrl('souscription-nouveau-flux/paiement/' . $paymentToken);
```

→ **Preuve contractuelle de D4** : l'URL du lien contient un `paymentToken` réel. Sans la
page dynamique `paiement/[token]/page.tsx` (A1) et avec les rewrites alt-prod (destination
littérale `[token]`), `params.token === "[token]"` et `consumePaymentLink` rejette le
token littéral. C'est la page A1 + client A2 qui ferment le contrat.

## 6.2 Virement bancaire — ce que consomment `SouscriptionNouveauFlux.tsx` et `VirementsList.tsx`

Routes brouillon (authentifiées) :
- `POST /souscription/{draftId}/paiement-virement/init` — transmet le **montant** (fix `5c8618a` : sinon NULL côté admin) ;
- `POST /souscription/{draftId}/paiement-virement/preuve` — upload de la preuve (multipart) ;
- `GET /souscription/{draftId}/paiement-virement/status` — pollé toutes les **10 s** dans « confirmer » (fix `5c8618a`) et interrogé au chargement (fix `8834ad1` : rejeté/validé/preuve en attente restaurent l'écran).

Routes admin (middleware `ResolveAdminToken` + `CheckAdminRole`) — consommées par
`VirementsList.tsx` (PRISE B2, appels Bearer obligatoires) :
- `GET /admin/paiements-virements/en-attente` ;
- `GET /admin/paiements-virements/{id}/detail` ;
- `POST /admin/paiements-virements/{id}/valider` ;
- `POST /admin/paiements-virements/{id}/rejeter`.

Chaîne complète testée E2E (session 15/12) : client init → upload preuve → poller dossier
15 s → admin valide → statut bascule → poller client passe à la signature. **Aucun de ces
appels n'existe dans alt-prod** (le composant y est au merge-base) : réinjection B2 + C4
obligatoire.

## 6.3 Paiement e-mail sans auth — jetons à usage unique (PUBLIC)

```php
// Consommation des jetons à usage unique (anti-prefetch) — SANS auth (lien public dans l'email)
Route::post('/souscription/payment-link/consume', ...consumePaymentLink);
Route::post('/souscription/signature-link/consume', ...consumeSignatureLink);
Route::post('/souscription/webhook-campay', ...confirmPayment); // HMAC serveur-à-serveur
```

→ La page `paiement/[token]` (A1) appelle `payment-link/consume` **sans authentification** :
vérifier en recette qu'aucune garde ne l'intercepte (elle ne passe ni par `Guarded.tsx`
alt ni par `GeneriqueGuarded.tsx` gemini — vérifié par imports, chap. 4).

## 6.4 Flux ancien (services génériques) — ce que consomment les 5 formulaires FR

`POST /api/v1/souscription` et `POST /api/v1/souscription/{creation-entreprise,
conseil-fiscal,oapi,contrats}` → `SouscriptionController::process`
(`middleware('email_verified')`) ; `POST /souscription/upload` (fichiers KYC, sans garde
auth dédiée) ; `POST /paiement/verifier` ; `POST /signature` (finalize).

**Catalogue serveur, source de vérité** (`SouscriptionController::PACKS_SERVER`, lignes
33–58) : domiciliation ancien flux (`national-basic` 25 000 … `international-pro` 200 000)
**et** retrocompatibilité essential/business/premium ; OAPI (`oapi-marque` … 200 000) ;
contrats (`contrats-standard` 50 000, `contrats-premium` 100 000) ; conseil fiscal
(`fiscalite-starter` 35 000, `fiscalite-pro` 65 000, `fiscalite-premium` 120 000,
`fiscalite-corporate` 200 000). Prix recalculé côté serveur : `PACKS_SERVER[$pack] ?? 0.0`
× périodicité (mensuel ×1, semestriel ×6, annuel ×12) — **le prix client est ignoré**.

**Catalogue nouveau flux** (`SouscriptionNouveauFluxController`, lignes 29–34) — celui qui
gouverne le tunnel domiciliation :
`national-essential` 25 000 / `national-business` 45 000 / `national-premium` 70 000 /
`international-essential` 50 000 / `international-business` 110 000 / `international-premium` 175 000.

→ **Preuve contractuelle de D6/C6** : le spec gemini (`national-essential` …
`international-premium` aux 6 mêmes prix) est l'alignement **exact** sur le catalogue du
nouveau flux ; le spec alt (`national-basic` … `international-pro`) répond au catalogue de
l'**ancien** flux uniquement. Dans le tunnel (nouveau flux), pack inconnu = `?? 0.0` =
devis 0 FCFA.

**Point ouvert O5 (nouveau, constaté à cette occasion)** : les ids de packs du spec
`conseil-fiscal.json` (`starter` 35 000, `pro` 65 000, `premium` 120 000, `corporate`
200 000) **ne sont pas** les clés serveur (`fiscalite-starter` …). Aucun préfixage
`fiscalite-` n'a été trouvé dans `GeneriqueFormulaire.tsx` (payload `pack: form.pack`).
Si le contrat est tel quel, un dossier conseil fiscal = prix 0 (devis). **Ce problème existe
dans les deux branches et échappe donc à la fusion** — il est consigné comme O5 (chap. 9)
et ne doit pas être « réparé » dans la branche de fusion sans décision produit.

## 6.5 Signature OpenSign — ce que consomme `OpenSignCanvas.tsx`

`POST /signature/dossier` (création), `POST /signature/otp` (envoi), `POST /signature/signer`
(signature + OTP), `GET /signature/dossier/{id}` (état, pollé), `GET
/signature/dossier/{id}/contrat.pdf` (contrat signé), `GET /signature/dossier/{id}/preuve.pdf`
(preuve) — tous sous `email_verified`. Fix B3 (`setHasSignature(true)` au tracé) est la
condition UI du `POST /signature/signer`.

## 6.6 Autres blocs consommés par le socle alt-prod (inventaire de contrôle)

`GET /me` (parité PHP : `200 {authenticated:false}` si anonyme — contrat exact que les
gardes `useUserPageGuard`/`GeneriqueGuarded` attendent) ; admin KYC (`/admin/kyc/*`, 6
routes) ; admin lists/overview/template (`/admin/*`) ; publications
(`/publications` CRUD + médias + publier) ; mails (`/mail/reply` avec garde interne 403) ;
courrier (`/admin/courrier/add`) ; storage (`/admin/document-info`).

## 6.7 Synthèse

| Bloc | Contrat vérifié | Réinjection liée |
|---|---|---|
| Nouveau flux + lien e-mail | 12 routes + 2 jetons publics + webhook | A1, A2, B1, C4 |
| Virement client/admin | 3 + 4 routes | B2, C4 |
| Flux ancien + catalogue packs | 4 POST service + upload + verifier + PACKS_SERVER ×2 | B4–B8, C5, C6 |
| OpenSign | 6 routes | B3 |
| Garde auth | `/me` | A3, C2 |
| Aucune route requise absente | — | la fusion n'exige **aucun** changement backend |
