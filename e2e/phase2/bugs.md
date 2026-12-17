# Registre des bugs — dual-end-sharking phase 2 (format §7.1 de la skill)

## BUG-201 — Endpoints espace client absents du backend de test (« Erreur lors du chargement » sur Mes contrats)
- **Gravité** : Major (environnement de test, pas le produit)
- **Couche** : Backend (mock de test)
- **Découvert** : IT5/ACT2
- **Symptôme** : l'onglet « Mes contrats » affiche « Erreur lors du chargement. » avec le backend de test initial ; evidence/it5_act4_espace_client_apres.png (première version)
- **Impact utilisateur** : sur le backend réel, l'endpoint GET /api/v1/contract-signing/my-contracts doit exister et renvoyer {success, contracts} — sinon tout client voit cette erreur. À vérifier côté Laravel en déploiement.
- **Reproduction** : espace client → onglet Mes contrats avec backend sans l'endpoint.
- **Suggestion de fix** : implémenter GET /api/v1/contract-signing/my-contracts côté Laravel (le front l'attend : ContractSigningList.tsx).
- **Statut** : CORRIGÉ_VÉRIFIÉ côté backend de test (mock_api_v2.py : endpoint ajouté ; IT5/ACT2 rejoué → contrat signé listé, evidence/it5_act4b_onglet_contrats.png).

## OBS-202 — Bouton Momo intégré volontairement désactivé dans le flux signature-paiement
- **Gravité** : Minor (UX)
- **Couche** : UX / Contenu
- **Découvert** : IT2/OBS
- **Symptôme** : dans l'étape Paiement intégrée, le bouton « Payer X FCFA (via lien dédié) » est disabled=true avec encarts « Paiement indisponible ici. Utilisez le lien de paiement envoyé par e-mail. », mais les champs opérateur/téléphone restent actifs ; code : SouscriptionNouveauFlux.tsx (disabled={true}).
- **Impact utilisateur** : friction — l'utilisateur peut remplir le formulaire Momo intégré sans jamais pouvoir payer ; le chemin réel passe par le lien e-mail (page dédiée), qui fonctionne de bout en bout.
- **Statut** : OUVERT (constat design, comportement cohérent — le paiement nominal Momo passe par /souscription-nouveau-flux/paiement/[token]).

## OBS-203 — Rejeu de POST /pay sur dossier déjà payé accepté par le backend de test
- **Gravité** : Major (à vérifier sur le backend réel)
- **Couche** : Backend
- **Découvert** : IT6/ACT4 (Phase B3)
- **Symptôme** : POST /api/v1/souscription/1/pay après statut completed renvoie à nouveau payment_completed (evidence/it6_act4_replay_pay.txt).
- **Impact utilisateur** : potentiellement aucun (Campay réel refuserait un double débit) ; mais l'idempotence de l'endpoint doit être confirmée côté Laravel avant production.
- **Statut** : OUVERT (hors front ; à vérifier côté backend réel).
