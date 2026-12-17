#!/usr/bin/env python3
"""SE2 — Aperçu contrat → approbation → Paiement Mobile Money (Momo, lien e-mail)
→ confirmation → retour signature. Persona naïf Phase A."""
import sys, time, re
sys.path.insert(0, "/home/z/my-project/scripts")
from ds_common import *
from ds_journey import go_to_preview, read_mailbox
from playwright.sync_api import sync_playwright

results = []
def check(label, ok, detail=""):
    results.append((label, ok, detail))
    print(("PASS" if ok else "FAIL") + f" — {label}" + (f" : {detail}" if detail else ""))

with sync_playwright() as p:
    page = new_page(p)
    reset_backend()
    page = go_to_preview(page)
    shot(page, "it2_act1_apercu")
    journal("IT2", "ACT1", "Aperçu contrat atteint (tronçon SE1 rejoué)",
            "parcours complet connexion → formulaire → redirection",
            "URL /souscription/signature-paiement?token=...",
            "Tronçon SE1 rejoué sans erreur.",
            "Identique SE1.", "evidence/it2_act1_apercu.png")

    # --- Approbation de l'aperçu
    page.click('button:has-text("Poursuivre vers le paiement")')
    time.sleep(3)
    shot(page, "it2_act2_etape_paiement")
    body = page.inner_text("body")
    check("étape Paiement affichée", "Paiement" in body)
    check("montant à payer affiché (70 000 FCFA)",
          "70" in body and "FCFA" in body, [l for l in body.splitlines() if "FCFA" in l][:3])
    check("champ e-mail privé présent", page.locator('input[type="email"]').count() > 0)

    # --- Saisie e-mail privé + envoi du lien
    page.fill('input[type="email"]', "jean.naif.paiement@fedpawa.test")
    page.click('button:has-text("C\'est mon e-mail privé")')
    # attendre confirmation d'envoi
    try:
        page.locator('text=Lien envoyé').first.wait_for(state="visible", timeout=15000)
        sent = True
    except Exception:
        sent = False
    shot(page, "it2_act3_email_envoye")
    check("confirmation « Lien envoyé »", sent)
    time.sleep(1)
    mb = read_mailbox()
    check("e-mail de lien de paiement généré (sink simulé)",
          any("paiement/paylink-" in l for l in mb), mb[-1] if mb else "boîte vide")
    journal("IT2", "ACT2", "Envoi du lien de paiement par e-mail",
            "saisie email privé → clic « C'est mon e-mail privé »",
            "« ✅ Lien envoyé » ; sink : " + (mb[-1] if mb else "(vide)"),
            "Le lien de paiement est délivré sur le canal e-mail (simulé).",
            "Confirmation visible + lien généré.", "evidence/it2_act3_email_envoye.png")

    # --- Ouverture du lien de paiement (comme depuis la boîte mail)
    link = [l for l in mb if "paiement/paylink-" in l][-1].split("-> ")[1].strip()
    page2 = page.context.new_page()
    attach(page2)
    page2.goto(link)
    page2.wait_for_load_state("networkidle")
    time.sleep(2)
    shot(page2, "it2_act4_facture_paiement")
    body2 = page2.inner_text("body").replace("\u202f", " ").replace("\xa0", " ")
    check("page de paiement chargée (facture)", "Paiement de votre souscription" in body2)
    check("numéro de dossier affiché", "Dossier" in body2)
    check("montant facture = 70 000 FCFA", "70 000 FCFA" in body2, "");
    check("opérateurs MTN / Orange présents",
          "MTN Mobile Money" in body2 and "Orange Money" in body2)

    # --- Paiement MTN MoMo
    page2.click('button:has-text("MTN Mobile Money")')
    page2.fill("#pay-phone", "659542937")
    shot(page2, "it2_act5_paiement_momo_saisie")
    page2.click('button:has-text("Payer")')
    try:
        page2.locator('text=Paiement confirmé').first.wait_for(state="visible", timeout=20000)
        ok_pay = True
    except Exception:
        ok_pay = False
    shot(page2, "it2_act6_paiement_confirme")
    check("paiement Momo confirmé (écran succès)", ok_pay)
    journal("IT2", "ACT3", "Paiement Mobile Money MTN",
            "opérateur MTN + tel 659542937 → bouton Payer",
            "« ✅ Paiement confirmé. » (écran succès)",
            "Le paiement Campay (simulé) est confirmé de façon synchrone.",
            "Message de succès + redirection signature.", "evidence/it2_act6_paiement_confirme.png")

    # --- Redirection automatique vers la signature (2,5 s)
    try:
        page2.wait_for_url("**/souscription/signature-paiement**", timeout=20000)
        redir = True
    except Exception:
        redir = False
    time.sleep(12)
    shot(page2, "it2_act7_retour_signature")
    check("redirection automatique vers signature-paiement", redir, page2.url)
    body3 = page2.inner_text("body")
    # l'étape doit basculer automatiquement vers la signature (statut paid_awaiting_signature)
    sig_ok = ("Signature électronique" in body3) or ("Signature électronique" in body3) or ("Contrat à signer" in body3) or ("Envoyer le code OTP" in body3)
    check("bascule automatique vers l'étape signature", sig_ok, [l for l in body3.splitlines() if "Aperçu" in l or "Signature" in l][:3])
    dump_console_net(page2, "it2_console_net")

    page._browser.close()

print("\n=== SE2 RÉSULTAT ===")
for l, ok, d in results:
    print(("PASS" if ok else "FAIL") + " — " + l + (" — " + d if d and not ok else ""))
fails = [r for r in results if not r[1]]
sys.exit(1 if fails else 0)
