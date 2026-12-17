# Kit de recette phase 2 (dual-end-sharking) — souscription domiciliation

Parcours : fin FormulaireGenerique → aperçu contrat → paiement (Momo / virement)
→ signature OTP+canevas → réception service → déblocage espace client.

## Démarrage
1. Backend de test : `python3 e2e/phase2/mock_api_v2.py` (:8000, état dans
   /tmp/mock_state.json, reset : `curl -X POST :8000/__reset`)
2. Front : `npx next start -p 3000` (build production, .env.local
   NEXT_PUBLIC_API_URL=http://127.0.0.1:8000)
3. Simulations : e-mail de lien de paiement → /tmp/mock_mailbox.txt ;
   OTP → /tmp/mock_otp.txt ; validation admin virement →
   `echo valide > /tmp/mock_admin_action.txt`

## Runs
- `python3 e2e/phase2/se1.py` … `se5.py` : sous-étapes (persona naïf)
- `python3 e2e/phase2/full_run.py momo|virement` : parcours complet en un essai
- `python3 e2e/phase2/phase_b.py` : Phase B maltraitant (OTP/token forgés, rejeu)

## Résultats de la session 2026-12-17
PASS — voir report.md (run complet momo 10/10 en 127 s ; virement 11/11 en 146 s ;
0 bug front). Evidence : work/ds-phase2/evidence (hors repo, 55 fichiers).
