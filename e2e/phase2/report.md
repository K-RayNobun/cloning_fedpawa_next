# Rapport final — dual-end-sharking phase 2 (souscription domiciliation)

## 1. Synthèse
**Verdict global : PASS.**
Les 3 faits les plus décisifs :
1. **Deux runs complets verts consécutifs en un seul tenant** — variante Momo
   (10/10 PASS, 127 s) et variante Virement (11/11 PASS, 146 s) — du fin du
   FormulaireGenerique jusqu'au déblocage intégral de l'Espace Client,
   **sans aucune modification du code** (critère de validation utilisateur).
2. **Zéro bug produit (front) trouvé sur l'ensemble de la phase 2** :
   aperçu contrat, approbation, lien de paiement e-mail, facture, paiement
   Mobile Money, virement bancaire + validation admin, OTP + signature
   canevas, activation et déblocage des onglets.
3. **Défenses en profondeur vérifiées** (Phase B) : OTP forgé refusé, token de
   paiement forgé rejeté (page d'erreur, pas de facture), reprise propre après
   erreur OTP.

## 2. Périmètre et méthodologie
- **Cible** : build production Next.js (branche feat/fusion @ 080310e) sur
  http://127.0.0.1:3000 + backend de test Laravel simulé (scripts/mock_api_v2.py, :8000).
- **Ressources simulées (hors périmètre produit)** : e-mails (liens de
  paiement → /tmp/mock_mailbox.txt ; OTP → /tmp/mock_otp.txt) et validation
  admin des virements (/tmp/mock_admin_action.txt).
- **Phases exécutées** : Phase A naïf complète (SE1→SE5, IT1→IT5), deux runs
  complets (IT6/ACT5, IT6/ACT6), Phase B maltraitante (IT6/ACT1→ACT4).
- **Outils** : Playwright (Chromium, 1366×900, fr-FR), capture console/réseau
  permanente, screenshots par action (evidence/, 30 fichiers).
- **Journal** : work/ds-phase2/journal.md (append-only) ; replay :
  work/ds-phase2/replay.md.

## 3. Registre des bugs
| ID | Gravité | Résumé | Preuve |
|----|---------|--------|--------|
| BUG-201 | Major (test env) | Endpoints espace client absents du backend de test (« Erreur lors du chargement » sur Mes contrats) — corrigé dans le mock, vérifié | it5_act4_espace_client_apres.png / it5_act4b_onglet_contrats.png |
| OBS-202 | Minor (UX) | Bouton Momo intégré désactivé (disabled=true) avec champs actifs — le paiement nominal passe par le lien e-mail | it2_act2_etape_paiement.png |
| OBS-203 | Major (backend réel, à vérifier) | Rejeu POST /pay sur dossier déjà payé accepté par le backend de test — idempotence à confirmer côté Laravel/Campay | it6_act4_replay_pay.txt |

Aucun bug front ouvert.

## 4. Workflow idéal — verdict par étape
| Étape | Verdict | Journal |
|-------|---------|---------|
| SE1 Fin FormulaireGenerique → redirection → Aperçu contrat (PDF + détails + gate 30 s) | PASS 11/11 | IT1 |
| SE2 Approbation → e-mail privé → lien de paiement → facture → Momo MTN confirmé | PASS 12/12 | IT2 |
| SE3 Virement : init → coordonnées → preuve → attente → validation admin → approuvé | PASS 8/8 | IT3 |
| SE4 Signature : OTP (e-mail) + canevas → Félicitations + SHA-256 | PASS 10/10 | IT4 |
| SE5 Réception service + déblocage onglets Espace Client | PASS 9/9 | IT5 |
| Run complet Momo (un essai) | PASS 10/10, 127 s | IT6/ACT5 |
| Run complet Virement (un essai) | PASS 11/11, 146 s | IT6/ACT6 |
| Phase B (OTP forgé, token forgé, rejeu) | PASS 4/4 | IT6/ACT1→ACT4 |

## 5. Points forts observés
- Chaîne e-mail → page de paiement dédiée solide : facture exacte (Dossier #1,
  70 000 FCFA), jeton à usage unique réimposé, message d'erreur propre sur
  token invalide.
- Virement bancaire complet avec suivi temps réel : coordonnées, preuve
  multipart (PDF), polling 10 s, panneau « Virement approuvé », puis bascule
  automatique vers la signature.
- Signature électronique : OTP 6 chiffres + canevas souris, empreinte SHA-256
  affichée à la fin, reprise propre après saisie d'un OTP erroné.
- Espace client : verrouillage avant souscription (7 onglets + modale de
  blocage vers Nos services), déblocage intégral après signature ; contrat
  signé, facture payée et courrier « à réceptionner » cohérents avec le
  service activé.
- Redirections automatiques fiables (paiement → signature, en ~5 s) avec
  reprise d'état correcte au rechargement (statut paid_awaiting_signature).

## 6. Corrections recommandées
- **P1** (BUG-201) : garantir l'existence du endpoint Laravel
  `GET /api/v1/contract-signing/my-contracts` (format `{success, contracts}`)
  avant déploiement — le front affiche sinon une erreur visible à tout client.
- **P1** (OBS-203) : vérifier l'idempotence de `POST /api/v1/souscription/{id}/pay`
  côté Laravel/Campay (rejet d'un paiement déjà confirmé).
- **P2** (OBS-202) : masquer les champs opérateur/téléphone du bloc Momo
  intégré (ou afficher un unique bouton « Payer via le lien reçu par e-mail »)
  pour lever la friction du bouton mort.

## 7. Limites
- Paiement Campay réel, SMTP réel et validation admin réelle non testés
  (ressources hors de portée de l'environnement — simulation par fichiers de
  contrôle ; STOP-C n'aucune action produit bloquée).
- Signature tactile (mobile) non testée en phase 2 (testé souris uniquement,
  cf. L.10 du document de contexte).
- L'onglet Mes contrats après signature a été validé avec un contrat simulé ;
  le contenu réel du PDF signé généré par le backend n'a pas pu être ouvert
  (l'aperçu PDF de l'étape 1, lui, a été rendu et vérifié visuellement).
