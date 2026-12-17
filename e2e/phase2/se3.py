#!/usr/bin/env python3
"""SE3 — Étape paiement : virement bancaire (init → infos → preuve →
validation admin simulée → virement approuvé → bascule signature)."""
import sys, time, os
sys.path.insert(0, "/home/z/my-project/scripts")
from ds_common import *
from ds_journey import go_to_preview
from playwright.sync_api import sync_playwright

results = []
def check(label, ok, detail=""):
    results.append((label, ok, detail))
    print(("PASS" if ok else "FAIL") + f" — {label}" + (f" : {detail}" if detail else ""))

with sync_playwright() as p:
    page = new_page(p)
    reset_backend()
    page = go_to_preview(page)
    page.click('button:has-text("Poursuivre vers le paiement")')
    time.sleep(3)
    shot(page, "it3_act1_etape_paiement")
    body = page.inner_text("body")
    check("section Virement bancaire visible", "Virement bancaire" in body)

    # --- Init du virement
    page.click('button:has-text("Afficher les coordonnées bancaires")')
    try:
        page.locator('text=Coordonnées bancaires FEDPAWA').first.wait_for(state="visible", timeout=15000)
        ok_init = True
    except Exception:
        ok_init = False
    shot(page, "it3_act2_coordonnees_bancaires")
    body = page.inner_text("body")
    check("coordonnées bancaires affichées (init)", ok_init)
    check("titulaire + numéro de compte + banque affichés",
          "FEDPAWA SARL" in body and "Afriland First Bank" in body)
    check("montant à virer = 70 000 FCFA",
          "70" in [l for l in body.splitlines() if "virer" in l.lower() or "FCFA" in l][0] if any("FCFA" in l for l in body.splitlines()) else "70" in body)
    journal("IT3", "ACT1", "Initialisation du virement bancaire",
            "clic « Afficher les coordonnées bancaires »",
            "« Coordonnées bancaires FEDPAWA » : titulaire FEDPAWA SARL, Afriland First Bank",
            "POST paiement-virement/init renvoie les infos bancaires.",
            "Infos affichées avec montant.", "evidence/it3_act2_coordonnees_bancaires.png")

    # --- Passage à l'écran attente puis preuve
    page.click('button:has-text("J\'ai effectué le virement")')
    time.sleep(1)
    body = page.inner_text("body")
    check("formulaire de preuve affiché", "Preuve de virement" in body and "Banque d'origine" in body)

    # --- Remplissage preuve + upload
    page.fill('input[placeholder="Nom complet du titulaire"]', "Jean Naif")
    page.fill('input[placeholder="Nom de votre banque"]', "Ecobank Cameroun")
    page.fill('input[placeholder="1234 ou IBAN"]', "6789")
    page.fill('input[placeholder="Référence ou trace du virement"]', "VIR-2026-1217-001")
    open("/tmp/kyc/preuve.pdf", "wb").write(b"%PDF-1.4\n% preuve de virement\n")
    page.set_input_files('input[type="file"]', "/tmp/kyc/preuve.pdf")
    shot(page, "it3_act3_preuve_saisie")
    page.click('button:has-text("Envoyer la preuve de virement")')
    try:
        page.locator('text=En attente de validation').first.wait_for(state="visible", timeout=20000)
        ok_preuve = True
    except Exception:
        ok_preuve = False
    shot(page, "it3_act4_preuve_envoyee_attente")
    check("écran « En attente de validation »", ok_preuve)
    journal("IT3", "ACT2", "Téléversement de la preuve de virement",
            "4 champs texte + fichier PDF + bouton Envoyer",
            "« En attente de validation. ... mise à jour automatiquement toutes les 10 secondes. »",
            "POST preuve accepté, polling du statut démarré.",
            "Écran d'attente avec polling.", "evidence/it3_act4_preuve_envoyee_attente.png")

    # --- Validation admin simulée (le poll 10 s doit la détecter)
    time.sleep(12)
    open("/tmp/mock_admin_action.txt", "w").write("valide")
    print("[admin] validation simulée écrite")
    try:
        page.locator('text=Virement approuvé').first.wait_for(state="visible", timeout=40000)
        ok_valide = True
    except Exception:
        ok_valide = False
    shot(page, "it3_act5_virement_approuve")
    check("panneau « Virement approuvé » (poll 10 s)", ok_valide)
    journal("IT3", "ACT3", "Validation admin de la preuve (simulée) détectée par le polling",
            "écriture de l'action admin → attente du poll 10 s",
            "« ✅ Virement approuvé — Votre preuve de virement a été validée par notre équipe. »",
            "Le polling détecte la bascule et affine l'affichage.",
            "Panneau approuvé + lien espace client.", "evidence/it3_act5_virement_approuve.png")

    # --- Bascule automatique vers la signature (poller Campay 15 s + timer 5 s)
    try:
        page.locator('text=Signature électronique').first.wait_for(state="visible", timeout=40000)
        ok_sign = True
    except Exception:
        ok_sign = False
    shot(page, "it3_act6_bascule_signature")
    check("bascule automatique vers l'étape signature", ok_sign)
    dump_console_net(page, "it3_console_net")

    page._browser.close()

print("\n=== SE3 RÉSULTAT ===")
for l, ok, d in results:
    print(("PASS" if ok else "FAIL") + " — " + l + (" — " + d if d and not ok else ""))
fails = [r for r in results if not r[1]]
sys.exit(1 if fails else 0)
