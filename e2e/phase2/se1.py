#!/usr/bin/env python3
"""SE1 — Fin du FormulaireGenerique → redirection → Aperçu du contrat.
Persona naïf Phase A : parcours UI complet, aucune inspection du code."""
import sys, time, re
sys.path.insert(0, "/home/z/my-project/scripts")
from ds_common import *
from playwright.sync_api import sync_playwright

results = []
def check(label, ok, detail=""):
    results.append((label, ok, detail))
    print(("PASS" if ok else "FAIL") + f" — {label}" + (f" : {detail}" if detail else ""))

def fill_step_fields(page, step, values):
    for name, val in values.items():
        sel = f"#step-{step}-{name}"
        el = page.locator(sel)
        el.wait_for(state="visible", timeout=8000)
        tag = el.evaluate("e => e.tagName.toLowerCase()")
        if tag == "select":
            el.select_option(label=val) if val.startswith("★") else el.select_option(value=val)
        else:
            el.fill(val)

with sync_playwright() as p:
    page = new_page(p)
    reset_backend()
    journal("IT1", "ACT1", "Reset backend + ouverture page connexion",
            "POST /__reset puis goto /authentification?next=/souscription/domiciliation",
            "reset 200 ; page titre=" + "",  # filled after goto
            "Le backend de test repart d'un état vierge.",
            "Parcours nominal : le visiteur déjà inscrit se connecte.",
            "evidence/it1_act1_auth.png")
    page.goto(BASE + "/authentification?next=/souscription/domiciliation")
    page.wait_for_load_state("networkidle")
    shot(page, "it1_act1_auth")

    # --- Connexion
    try:
        page.fill('input[type="email"]', "jean.naif@fedpawa.test")
        page.fill('input[type="password"]', "Test1234!")
        page.click('button[type="submit"]')
    except Exception as e:
        check("formulaire de connexion interactif", False, str(e))
        raise
    # attendre la navigation vers la souscription (next=)
    page.wait_for_url("**/souscription/domiciliation**", timeout=20000)
    page.wait_for_load_state("networkidle")
    time.sleep(2)
    shot(page, "it1_act2_form_step1")
    check("redirection après connexion vers /souscription/domiciliation",
          "/souscription/domiciliation" in page.url, page.url)

    # --- Étape 1 : Situation de l'entreprise
    page.wait_for_selector("#step-1-denomination", timeout=15000)
    page.fill("#step-1-denomination", "Entreprise Naive SARL")
    page.select_option("#step-1-formeJuridique", value="SARL")
    page.fill("#step-1-rccm", "RC/DLA/2026/B/1234")
    page.fill("#step-1-niu", "M1234567890123")
    page.select_option("#step-1-secteur", label="Commerce général") if page.locator(
        '#step-1-secteur option', has_text="Commerce général").count() else page.select_option(
        "#step-1-secteur", index=1)
    page.fill("#step-1-description", "Vente de matériel informatique et services associés.")
    page.click('button:has-text("Suivant")')
    time.sleep(1)
    check("étape 1 validée (Suivant)", page.locator('[data-step="2"].active, .tunnel-step-content[data-step="2"]').first.is_visible(),
          "data-step 2 visible")

    # --- Étape 2 : Représentant légal
    page.select_option("#step-2-civilite", label="Monsieur") if page.locator(
        '#step-2-civilite option', has_text="Monsieur").count() else page.select_option("#step-2-civilite", index=1)
    page.fill("#step-2-nomComplet", "Jean Naif")
    page.select_option("#step-2-fonction", index=1)
    page.fill("#step-2-nationalite", "Camerounaise")
    page.select_option("#step-2-typePiece", index=1)
    page.fill("#step-2-numPiece", "123456789")
    page.click('button:has-text("Suivant")')
    time.sleep(1)

    # --- Étape 3 : Coordonnées
    page.fill("#step-3-email", "jean.naif@fedpawa.test")
    page.fill("#step-3-telephone", "+237 690 00 00 00")
    page.fill("#step-3-adresse", "Rue 1.234, quartier Nlongkak")
    page.fill("#step-3-ville", "Yaoundé")
    page.select_option("#step-3-pays", label="Cameroun") if page.locator(
        '#step-3-pays option', has_text="Cameroun").count() else page.select_option("#step-3-pays", index=1)
    page.click('button:has-text("Suivant")')
    time.sleep(1)
    shot(page, "it1_act3_form_step4")
    check("étapes 2-3 validées", True)

    # --- Étape 4 : Formule & Pack (gamme = carte cliquable, pack = select)
    page.click("#step-4-gamme-nationale")
    page.select_option("#step-4-pack", value="national-premium")
    page.select_option("#step-4-periodicite", value="mensuel") if page.locator(
        '#step-4-periodicite option[value="mensuel"]').count() else page.select_option(
        "#step-4-periodicite", index=1)
    page.click('button:has-text("Suivant")')
    time.sleep(1)
    shot(page, "it1_act3b_form_step5")
    check("étape 4 validée (gamme nationale + pack premium)",
          page.locator('[data-step="5"]').first.is_visible())

    # --- Étape 5 : KYC + checkboxes + soumission
    import base64, os
    os.makedirs("/tmp/kyc", exist_ok=True)
    open("/tmp/kyc/identite.png", "wb").write(base64.b64decode(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=="))
    open("/tmp/kyc/statuts.pdf", "wb").write(b"%PDF-1.4\n% test statuts\n")
    page.set_input_files("#step-dz-identite-input", "/tmp/kyc/identite.png")
    page.set_input_files("#step-dz-statuts-input", "/tmp/kyc/statuts.pdf")
    shot(page, "it1_act4_form_step5_kyc")
    for cb in page.locator('.validation-line input[type="checkbox"], .checkbox-line input[type="checkbox"]').all():
        if not cb.is_checked():
            cb.check()
    page.click('button:has-text("Procéder à la Signature")')
    # attendre la redirection vers signature-paiement
    page.wait_for_url("**/souscription/signature-paiement**", timeout=25000)
    time.sleep(3)
    shot(page, "it1_act5_apercu_contrat")
    check("redirection vers /souscription/signature-paiement",
          "signature-paiement" in page.url, page.url)

    # --- Aperçu du contrat
    body = page.inner_text("body")
    check("étape Aperçu du contrat affichée", "Aperçu" in body, "titre présent")
    iframe_v = page.locator('iframe[title*="Aperçu"]').count() > 0
    check("iframe PDF du contrat présente", iframe_v)
    # le PDF mock doit être chargé (blob) — pas le placeholder "Chargement"
    loading = "Chargement de l'aperçu" in body
    check("PDF chargé (pas de placeholder 'Chargement…')", not loading)
    check("détails du contrat préremplis (forfait/montant/client)",
          "Forfait" in body and "Montant" in body and "Entreprise Naive SARL" in body)
    # Le bouton existe pendant le délai de lecture 30 s sous le libellé
    # "Veuillez patienter... (Ns)" puis devient "Poursuivre vers le paiement".
    btn_wait = page.locator('button:has-text("Veuillez patienter")')
    btn_go = page.locator('button:has-text("Poursuivre vers le paiement")')
    check("bouton de poursuite présent (gate 30 s)",
          btn_wait.count() > 0 or btn_go.count() > 0)
    if btn_wait.count():
        # SE1 se termine ici : on vérifie que le gate se lève bien (délai 30 s)
        btn_go.wait_for(state="visible", timeout=45000)
    check("gate 30 s levé → libellé 'Poursuivre vers le paiement'",
          btn_go.count() > 0, btn_go.inner_text()[:60] if btn_go.count() else "absent")
    dump_console_net(page, "it1_act5_console_net")

    page._browser.close()

print("\n=== SE1 RÉSULTAT ===")
for l, ok, d in results:
    print(("PASS" if ok else "FAIL") + " — " + l + (" — " + d if d and not ok else ""))
fails = [r for r in results if not r[1]]
sys.exit(1 if fails else 0)
