# Suite d'actions rejouables (replay)

- Reset backend : `curl -X POST http://127.0.0.1:8000/__reset`
- Serveurs : `npx next start -p 3000` (repo) ; `python3 /home/z/my-project/scripts/mock_api_v2.py` (:8000)
- SE1 : `python3 /home/z/my-project/scripts/se1.py`
- SE2 (Momo) : `python3 /home/z/my-project/scripts/se2.py`
- SE3 (virement) : `python3 /home/z/my-project/scripts/se3.py`
- SE4 (signature) : `python3 /home/z/my-project/scripts/se4.py`
- SE5 (espace client) : `python3 /home/z/my-project/scripts/se5.py`
- Run complet final : `python3 /home/z/my-project/scripts/full_run.py`
- OTP simulé : /tmp/mock_otp.txt (écrit par le mock au POST request-otp)
- Lien de paiement simulé : /tmp/mock_mailbox.txt (écrit au POST payment-email)
- Validation admin virement (simulée) : `echo valide > /tmp/mock_admin_action.txt` puis GET status
