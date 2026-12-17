#!/usr/bin/env python3
"""Tronçon commun : connexion → formulaire 5 étapes → aperçu contrat (gate levé)."""
import sys, time, base64, os
sys.path.insert(0, "/home/z/my-project/scripts")
from ds_common import *

def go_to_preview(page):
    """Retourne après avoir atteint l'aperçu du contrat avec le gate 30 s levé."""
    page.goto(BASE + "/authentification?next=/souscription/domiciliation")
    page.wait_for_load_state("networkidle")
    page.fill('input[type="email"]', "jean.naif@fedpawa.test")
    page.fill('input[type="password"]', "Test1234!")
    page.click('button[type="submit"]')
    page.wait_for_url("**/souscription/domiciliation**", timeout=20000)
    page.wait_for_load_state("networkidle")
    time.sleep(2)

    page.wait_for_selector("#step-1-denomination", timeout=15000)
    page.fill("#step-1-denomination", "Entreprise Naive SARL")
    page.select_option("#step-1-formeJuridique", value="SARL")
    page.fill("#step-1-rccm", "RC/DLA/2026/B/1234")
    page.fill("#step-1-niu", "M1234567890123")
    try:
        page.select_option("#step-1-secteur", label="Commerce général")
    except Exception:
        page.select_option("#step-1-secteur", index=1)
    page.fill("#step-1-description", "Vente de matériel informatique et services associés.")
    page.click('button:has-text("Suivant")')
    time.sleep(1)

    try:
        page.select_option("#step-2-civilite", label="Monsieur")
    except Exception:
        page.select_option("#step-2-civilite", index=1)
    page.fill("#step-2-nomComplet", "Jean Naif")
    page.select_option("#step-2-fonction", index=1)
    page.fill("#step-2-nationalite", "Camerounaise")
    page.select_option("#step-2-typePiece", index=1)
    page.fill("#step-2-numPiece", "123456789")
    page.click('button:has-text("Suivant")')
    time.sleep(1)

    page.fill("#step-3-email", "jean.naif@fedpawa.test")
    page.fill("#step-3-telephone", "+237 690 00 00 00")
    page.fill("#step-3-adresse", "Rue 1.234, quartier Nlongkak")
    page.fill("#step-3-ville", "Yaoundé")
    try:
        page.select_option("#step-3-pays", label="Cameroun")
    except Exception:
        page.select_option("#step-3-pays", index=1)
    page.click('button:has-text("Suivant")')
    time.sleep(1)

    page.click("#step-4-gamme-nationale")
    page.select_option("#step-4-pack", value="national-premium")
    try:
        page.select_option("#step-4-periodicite", value="mensuel")
    except Exception:
        page.select_option("#step-4-periodicite", index=1)
    page.click('button:has-text("Suivant")')
    time.sleep(1)

    os.makedirs("/tmp/kyc", exist_ok=True)
    open("/tmp/kyc/identite.png", "wb").write(base64.b64decode(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=="))
    open("/tmp/kyc/statuts.pdf", "wb").write(b"%PDF-1.4\n% test statuts\n")
    page.set_input_files("#step-dz-identite-input", "/tmp/kyc/identite.png")
    page.set_input_files("#step-dz-statuts-input", "/tmp/kyc/statuts.pdf")
    cbs = page.locator('.validation-line input[type="checkbox"], .checkbox-line input[type="checkbox"]').all()
    for cb in cbs:
        if not cb.is_checked():
            cb.check()
    page.click('button:has-text("Procéder à la Signature")')
    page.wait_for_url("**/souscription/signature-paiement**", timeout=25000)
    time.sleep(3)

    # Attendre la levée du gate de lecture (30 s)
    btn_go = page.locator('button:has-text("Poursuivre vers le paiement")')
    btn_go.wait_for(state="visible", timeout=45000)
    return page

def read_mailbox():
    try:
        return open("/tmp/mock_mailbox.txt").read().strip().splitlines()
    except Exception:
        return []

def read_otp():
    try:
        return open("/tmp/mock_otp.txt").read().strip()
    except Exception:
        return ""

def complete_subscription(page):
    """Parcours complet jusqu'à l'écran Félicitations (abonnement activé)."""
    page = reach_sign_step(page)
    page.click('button:has-text("Envoyer le code OTP")')
    page.locator('#signature-modal canvas').first.wait_for(state="visible", timeout=15000)
    otp = read_otp()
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
    page.fill('#signature-modal input[placeholder="123456"]', otp)
    page.click('button:has-text("Valider et signer")')
    page.locator('text=Félicitations, votre souscription est finalisée').first.wait_for(
        state="visible", timeout=25000)
    return page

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
    page2.locator('#signature-modal-overlay').first.wait_for(state="visible", timeout=45000)
    return page2
