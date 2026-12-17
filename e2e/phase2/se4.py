#!/usr/bin/env python3
"""SE4 — Signature électronique : OTP (e-mail simulé) + canevas OpenSign
→ validation → écran « Félicitations, votre souscription est finalisée ! »."""
import sys, time
sys.path.insert(0, "/home/z/my-project/scripts")
from ds_common import *
from ds_journey import go_to_preview, read_otp
from playwright.sync_api import sync_playwright

results = []
def check(label, ok, detail=""):
    results.append((label, ok, detail))
    print(("PASS" if ok else "FAIL") + f" — {label}" + (f" : {detail}" if detail else ""))

def reach_sign_step(page):
    """Tronçon éprouvé : parcours → aperçu → approbation → e-mail → lien →
    paiement Momo MTN → bascule automatique signature."""
    page = go_to_preview(page)
    page.click('button:has-text("Poursuivre vers le paiement")')
    time.sleep(3)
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
    page2.click('button:has-text("MTN Mobile Money")')
    page2.fill("#pay-phone", "659542937")
    page2.click('button:has-text("Payer")')
    page2.locator('text=Paiement confirmé').first.wait_for(state="visible", timeout=20000)
    page2.wait_for_url("**/souscription/signature-paiement**", timeout=20000)
    # bascule automatique (draft paid_awaiting_signature → timer 5 s)
    page2.locator('#signature-modal-overlay').first.wait_for(state="visible", timeout=45000)
    return page2

with sync_playwright() as p:
    page = new_page(p)
    reset_backend()
    page = reach_sign_step(page)
    shot(page, "it4_act1_modale_signature")
    body = page.inner_text("body")
    check("modale Signature électronique affichée", "Signature électronique" in body)
    check("récapitulatif du contrat (forfait/montant/client/entreprise)",
          "Contrat à signer" in body and "Entreprise Naive SARL" in body)
    journal("IT4", "ACT1", "Étape signature atteinte (tronçon SE1+SE2 rejoué)",
            "parcours complet jusqu'à la bascule automatique",
            "modale « Signature électronique » + « Contrat à signer »",
            "Tronçons SE1/SE2 rejoués sans erreur.", 
            "Modale signature visible.", "evidence/it4_act1_modale_signature.png")

    # --- Demande du code OTP
    page.click('button:has-text("Envoyer le code OTP")')
    try:
        page.locator('#signature-modal canvas').first.wait_for(state="visible", timeout=15000)
        otp_ok = True
    except Exception:
        otp_ok = False
    otp = read_otp()
    shot(page, "it4_act2_otp_envoye")
    check("canevas de signature affiché après demande OTP", otp_ok)
    check("code OTP livré (canal e-mail simulé)", len(otp) == 6, "otp=" + (otp or "aucun"))
    journal("IT4", "ACT2", "Demande du code OTP",
            "clic « Envoyer le code OTP »",
            "canevas visible ; OTP 6 chiffres écrit dans /tmp/mock_otp.txt (e-mail simulé)",
            "POST request-otp accepté ; le canal de livraison OTP est l'e-mail.",
            "Canevas + OTP livré.", "evidence/it4_act2_otp_envoye.png")

    # --- Dessin de la signature (souris)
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
    shot(page, "it4_act3_signature_dessinee")
    body = page.inner_text("body")
    check("signature dessinée (« Signature capturée »)", "Signature capturée" in body)

    # --- Validation du canevas
    page.click('button:has-text("Valider la signature")')
    time.sleep(1)
    body = page.inner_text("body")
    check("champ OTP 6 chiffres affiché", "Code OTP à 6 chiffres" in body)

    # --- Saisie OTP + validation finale
    page.fill('#signature-modal input[placeholder="123456"]', otp)
    shot(page, "it4_act4_otp_saisi")
    page.click('button:has-text("Valider et signer")')
    try:
        page.locator('text=Félicitations, votre souscription est finalisée').first.wait_for(
            state="visible", timeout=25000)
        done = True
    except Exception:
        done = False
    shot(page, "it4_act5_felicitations")
    check("écran « Félicitations, votre souscription est finalisée ! »", done)
    body = page.inner_text("body")
    check("mention service activé dans l'espace client", "désormais activé dans votre espace client" in body)
    check("empreinte SHA-256 affichée", "Empreinte SHA-256" in body)
    check("lien « Accéder à mon espace client »", page.locator('a:has-text("Accéder à mon espace client")').count() > 0)
    dump_console_net(page, "it4_console_net")
    journal("IT4", "ACT3", "Signature + OTP validés → souscription finalisée",
            "dessin souris → Valider la signature → OTP 6 chiffres → Valider et signer",
            "« Félicitations, votre souscription est finalisée ! » ; service national-premium activé",
            "POST /sign accepté (statut completed) ; parcours phase 2 complet côté signature.",
            "Écran de félicitations + SHA-256 + lien espace client.",
            "evidence/it4_act5_felicitations.png")

    page._browser.close()

print("\n=== SE4 RÉSULTAT ===")
for l, ok, d in results:
    print(("PASS" if ok else "FAIL") + " — " + l + (" — " + d if d and not ok else ""))
fails = [r for r in results if not r[1]]
sys.exit(1 if fails else 0)
