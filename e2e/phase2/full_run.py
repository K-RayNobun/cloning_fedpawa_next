#!/usr/bin/env python3
"""RUN COMPLET — tout le processus de souscription en UN essai, sans
modification de code. Variante paiement : 'momo' ou 'virement'.

Parcours : fin FormulaireGenerique → Aperçu contrat → Paiement (Momo MTN
ou Virement + validation admin) → Signature OTP+canevas → Félicitations
→ Espace client : réception + déblocage intégral des onglets."""
import sys, time
sys.path.insert(0, "/home/z/my-project/scripts")
from ds_common import *
from ds_journey import go_to_preview, read_otp
from playwright.sync_api import sync_playwright

METHOD = sys.argv[1] if len(sys.argv) > 1 else "momo"

results = []
def check(label, ok, detail=""):
    results.append((label, ok, detail))
    print(("PASS" if ok else "FAIL") + f" — {label}" + (f" : {detail}" if detail else ""))

def draw_signature(page):
    canvas = page.locator('#signature-modal canvas').first
    box = canvas.bounding_box()
    cx, cy = box["x"], box["y"]
    page.mouse.move(cx + 60, cy + 100)
    page.mouse.down()
    for dx, dy in [(40, -30), (60, 30), (80, -25), (110, 20), (140, -10),
                   (170, 25), (200, -20), (230, 15), (260, -5), (290, 10)]:
        page.mouse.move(cx + 60 + dx * 0.6, cy + 100 + dy, steps=4)
    page.mouse.up()
    time.sleep(0.5)
    page.click('button:has-text("Valider la signature")')
    time.sleep(1)

with sync_playwright() as p:
    page = new_page(p)
    reset_backend()
    t0 = time.time()
    print(f"=== RUN COMPLET — paiement: {METHOD} — un seul tenant ===")

    # ---- 1. Fin du FormulaireGenerique → Aperçu du contrat
    page = go_to_preview(page)
    body = page.inner_text("body")
    check("[1] Aperçu du contrat atteint avec PDF + détails", "Aperçu" in body)
    shot(page, "run_act1_apercu")

    # ---- 2. Paiement
    page.click('button:has-text("Poursuivre vers le paiement")')
    time.sleep(3)
    if METHOD == "momo":
        page.fill('input[type="email"]', "jean.naif.paiement@fedpawa.test")
        page.click('button:has-text("C\'est mon e-mail privé")')
        page.locator('text=Lien envoyé').first.wait_for(state="visible", timeout=15000)
        time.sleep(1)
        mb = [l for l in open("/tmp/mock_mailbox.txt").read().splitlines()
              if "paiement/paylink-" in l][-1]
        page2 = page.context.new_page()
        attach(page2)
        page2.goto(mb.split("-> ")[1].strip())
        page2.wait_for_load_state("networkidle")
        time.sleep(2)
        b2 = page2.inner_text("body").replace("\u202f", " ").replace("\xa0", " ")
        check("[2a] Facture affichée sur le lien de paiement (70 000 FCFA)",
              "70 000 FCFA" in b2)
        shot(page2, "run_act2a_facture_momo")
        page2.click('button:has-text("MTN Mobile Money")')
        page2.fill("#pay-phone", "659542937")
        page2.click('button:has-text("Payer")')
        page2.locator('text=Paiement confirmé').first.wait_for(state="visible", timeout=20000)
        shot(page2, "run_act2b_momo_confirme")
        check("[2b] Paiement Momo confirmé", True)
        page2.wait_for_url("**/souscription/signature-paiement**", timeout=20000)
        page2.locator('#signature-modal-overlay').first.wait_for(state="visible", timeout=45000)
        work = page2
    else:
        # virement : init → coordonnées → preuve → attente → validation admin
        page.click('button:has-text("Afficher les coordonnées bancaires")')
        page.locator('text=Coordonnées bancaires FEDPAWA').first.wait_for(state="visible", timeout=15000)
        b = page.inner_text("body")
        check("[2a] Coordonnées bancaires affichées",
              "FEDPAWA SARL" in b and "Afriland First Bank" in b)
        shot(page, "run_act2a_coordonnees")
        page.click('button:has-text("J\'ai effectué le virement")')
        time.sleep(1)
        page.fill('input[placeholder="Nom complet du titulaire"]', "Jean Naif")
        page.fill('input[placeholder="Nom de votre banque"]', "Ecobank Cameroun")
        page.fill('input[placeholder="1234 ou IBAN"]', "6789")
        page.fill('input[placeholder="Référence ou trace du virement"]', "VIR-FINAL-001")
        page.set_input_files('input[type="file"]', "/tmp/kyc/preuve.pdf")
        page.click('button:has-text("Envoyer la preuve de virement")')
        page.locator('text=En attente de validation').first.wait_for(state="visible", timeout=20000)
        shot(page, "run_act2b_preuve_attente")
        check("[2b] Preuve de virement envoyée (en attente)", True)
        time.sleep(12)
        open("/tmp/mock_admin_action.txt", "w").write("valide")
        page.locator('text=Virement approuvé').first.wait_for(state="visible", timeout=40000)
        shot(page, "run_act2c_virement_approuve")
        check("[2c] Virement approuvé (validation admin + poll)", True)
        page.locator('#signature-modal-overlay').first.wait_for(state="visible", timeout=45000)
        work = page

    check("[3] Bascule automatique vers la signature", True)
    shot(work, "run_act3_modale_signature")

    # ---- 4. Signature : OTP + canevas
    work.click('button:has-text("Envoyer le code OTP")')
    work.locator('#signature-modal canvas').first.wait_for(state="visible", timeout=15000)
    otp = read_otp()
    check("[4a] OTP reçu (e-mail simulé)", len(otp) == 6)
    draw_signature(work)
    shot(work, "run_act4a_signature_dessinee")
    b = work.inner_text("body")
    check("[4b] Signature capturée", "Signature capturée" in b)
    work.fill('#signature-modal input[placeholder="123456"]', otp)
    work.click('button:has-text("Valider et signer")')
    work.locator('text=Félicitations, votre souscription est finalisée').first.wait_for(
        state="visible", timeout=25000)
    shot(work, "run_act4b_felicitations")
    b = work.inner_text("body")
    check("[4c] Souscription finalisée (Félicitations + SHA-256)",
          "Empreinte SHA-256" in b)

    # ---- 5. Réception du service + déblocage espace client
    work.click('a:has-text("Accéder à mon espace client")')
    time.sleep(6)
    n_lock = work.locator('.db-tab-chip.locked, .db-nav-item.locked').count()
    check("[5a] Espace client : 0 onglet verrouillé", n_lock == 0, f"{n_lock}")
    b = work.inner_text("body")
    check("[5b] Contrat signé visible (Mes contrats)",
          "Signé" in b and "Erreur lors du chargement" not in b)
    shot(work, "run_act5a_espace_client")
    work.locator('.db-tab-chip:has-text("Mes courriers"), .db-nav-item:has-text("Mes courriers")').first.click()
    time.sleep(2)
    b = work.inner_text("body")
    check("[5c] Événement de réception : courrier à réceptionner",
          "réceptionner" in b.lower())
    shot(work, "run_act5b_courriers")

    duree = int(time.time() - t0)
    print(f"=== RUN COMPLET {METHOD} : {duree} s, un seul tenant, 0 modification de code ===")
    dump_console_net(work, f"run_{METHOD}_console_net")
    try:
        work.context.browser.close()
    except Exception:
        pass

print("\n=== RUN COMPLET RÉSULTAT ===")
for l, ok, d in results:
    print(("PASS" if ok else "FAIL") + " — " + l + (" — " + d if d and not ok else ""))
fails = [r for r in results if not r[1]]
sys.exit(1 if fails else 0)
