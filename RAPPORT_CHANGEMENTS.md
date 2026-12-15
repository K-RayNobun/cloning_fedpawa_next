# RAPPORT DES CHANGEMENTS — Frontend `cloning_fedpawa_next`

**Branche :** `gemini_on_test` · **Période :** sessions de correction/test des 13–14 décembre 2026
**Objet :** corrections et tests du flux de souscription à la domiciliation (Phase 1 formulaire/KYC, Phase 2 paiement → signature → finalisation).

---

## 1. Corrections de blocants critiques

### 1.1 `validateFile` — ReferenceError (commit `7f69fd7`)
- **Problème :** la fonction `validateFile` n'était pas définie au niveau module → `ReferenceError` au premier upload KYC, **bloquant toute souscription**.
- **Correctif :** définition au niveau module dans le composant de souscription.

### 1.2 Fuite du mot de passe en GET (commit `7f69fd7`)
- **Problème :** sans hydratation React, le submit natif des formulaires de connexion/inscription partait en **GET** avec le mot de passe dans l'URL.
- **Correctif :** `method="dialog"` sur les `<form>` de login/inscription pour empêcher toute soumission native pré-hydration.

### 1.3 Header : dropdown SERVICES gonflé (commit `7f69fd7`)
- **Problème :** le menu SERVICES en flux normal gonflait le header sticky à ~245 px, rendant les boutons du haut inclickables.
- **Correctif :** positionnement `absolute` du dropdown.

### 1.4 Spécification des packs désalignée (commit `7f69fd7`)
- **Problème :** le formulaire utilisait `basic/pro/premium` alors que le serveur expose `essential/business/premium` → **prix 0 dans le contrat et montants 0 FCFA en phase 2**.
- **Correctif :** `components/souscription-domiciliation/plans.ts` aligné sur le catalogue serveur (national : 25 000 / 45 000 / 70 000 FCFA ; international : 50 000 / 110 000 / 175 000 FCFA) ; l'URL `?pack=` est honnorée et a priorité sur le brouillon au rechargement ; suppression du doublon « FCFA FCFA », espace après « Adresse : », titre harmonisé sur les 5 étapes.

### 1.5 Aperçu du contrat : téléchargement mort (commit `8e18551` + `daa8fa8`)
- **Problème :** le fetch de l'aperçu des contrats partait en chemin relatif vers le serveur Next au lieu de l'API → aperçu/telechargement inopérant ; adresse du contrat avec virgule double si champ vide.
- **Correctif :** fetch en **URL absolue** `API_BASE_URL` ; adresse sans virgule double.

### 1.6 Paiement : page dynamique + état e-mail (commit `daa8fa8`)
- **Problèmes :**
  1. les rewrites Next réécrivaient le token du lien de paiement en `[token]` littéral → **lien de paiement des e-mails toujours invalide** ;
  2. l'attribut `action` absent du `<form>` en SSR React 19 provoquait des soumissions natives ;
  3. `emailPaymentState` était réinitialisé à `idle` dans le `finally`, écrasant l'état `sent` (le formulaire d'e-mail réapparaissait après l'envoi du lien).
- **Correctifs :**
  - nouvelle page de paiement dynamique **`/souscription-nouveau-flux/paiement/[token]`** (facture + formulaire Mobile Money + messages succès/erreur, thème du site) ;
  - `emailPaymentState` remis à `idle` seulement au bon moment.

### 1.7 Signature OpenSign impossible (commit `daa8fa8`)
- **Problème :** `OpenSignCanvas` n'activait jamais `hasSignature` (`setHasSignature(true)` absent au tracé) → **boutons de signature toujours désactivés, signature impossible**.
- **Correctif :** activation de l'état dès qu'un tracé est détecté sur le canvas.

### 1.8 CSP : API bloquée en recette (commit `5e05d13`)
- **Problème :** la CSP `connect-src` excluait `localhost`, donc l'API `http://localhost:8000` était bloquée → garde d'auth jamais appelée, **page souscription morte pour l'anonyme comme pour le connecté**.
- **Correctif :** `connect-src` inclut toujours l'origine API.

### 1.9 Divers antérieurs
- `c45ac12` : garde d'authentification sur les formulaires génériques + service dynamique dans la redirection phase 2.
- `4461534` : écrans paiement et signature alignés sur le flux nominal paiement → signature.
- Compartiments 1–8 (header unifié FR/EN, profils, nos-services, témoignages, FAQ, TrustLogos, Newsletter) : fonctionnalités de contenu livrées et validées visuellement (zéro erreur console sur les 11 pages).

## 2. Environnement de test local (non commité)
- Tests en **mode production** uniquement (`next build && next start` sur `:3000`) — le mode dev (Turbopack) provoque des problèmes d'hydratation.
- Tous les tests exécutés via **Python Playwright** (chromium) ; `agent-browser` inutilisable sur ce site (React ne s'hydrate pas).

## 3. Résultats des tests
- **Phase 1** (formulaire + fichiers KYC + checkboxes) : **validée sur les cinq services** de domiciliation.
- **Phase 2** : parcours clic pack non connecté → redirection auth → retour souscription → aperçu contrat téléchargeable → paiement Mobile Money démo (lien dynamique 30 min) → signature OpenSign → célébration espace client ; correctifs ci-dessus validés par Playwright avant recyclage de l'environnement ; reprise des tests planifiée.
- Tous les commits sont poussés et vérifiés sur le remote `origin/gemini_on_test`.
