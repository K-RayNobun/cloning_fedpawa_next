#!/usr/bin/env python3
"""SE5 — Événement de réception du service + déblocage des onglets de
l'Espace Client (avant : onglets verrouillés / après : tout opérationnel)."""
import sys, time
sys.path.insert(0, "/home/z/my-project/scripts")
from ds_common import *
from ds_journey import go_to_preview, complete_subscription
from playwright.sync_api import sync_playwright

results = []
def check(label, ok, detail=""):
    results.append((label, ok, detail))
    print(("PASS" if ok else "FAIL") + f" — {label}" + (f" : {detail}" if detail else ""))

def locked_count(page):
    return page.locator('.db-tab-chip.locked, .db-nav-item.locked').count()

with sync_playwright() as p:
    page = new_page(p)
    reset_backend()

    # ---------- PARTIE A : client sans souscription → onglets verrouillés ----------
    page.goto(BASE + "/authentification")
    page.wait_for_load_state("networkidle")
    page.fill('input[type="email"]', "jean.naif@fedpawa.test")
    page.fill('input[type="password"]', "Test1234!")
    page.click('button[type="submit"]')
    page.wait_for_url("**/espace-client**", timeout=20000)
    time.sleep(3)
    shot(page, "it5_act1_espace_client_avant")
    n_lock = locked_count(page)
    check("client sans souscription : onglets verrouillés visibles", n_lock >= 5, f"{n_lock} verrous")
    # clic sur un onglet verrouillé → modale de blocage
    page.locator('.db-tab-chip.locked, .db-nav-item.locked').first.click(force=True)
    time.sleep(1)
    body = page.inner_text("body")
    check("modale de blocage affichée avec lien vers Nos services",
          page.locator('.ec-lock-modal').count() > 0 and "Nos services" in body)
    shot(page, "it5_act2_modale_blocage")
    page.keyboard.press("Escape")
    journal("IT5", "ACT1", "État initial : client sans souscription → onglets verrouillés",
            "connexion → /espace-client → clic onglet verrouillé",
            f"{n_lock} onglets verrouillés (classe .locked) ; modale .ec-lock-modal avec lien Nos services",
            "Les onglets abonnement/factures/contrats/documents/courriers/publications/support sont verrouillés avant souscription.",
            "Verrouillage + modale.", "evidence/it5_act1_espace_client_avant.png, evidence/it5_act2_modale_blocage.png")

    # ---------- PARTIE B : parcours complet → réception → déblocage ----------
    page = complete_subscription(page)
    shot(page, "it5_act3_felicitations")
    body = page.inner_text("body")
    check("souscription finalisée (écran Félicitations)",
          "Félicitations, votre souscription est finalisée" in body)

    # Clic « Accéder à mon espace client » (lien ?tab=contrats)
    page.click('a:has-text("Accéder à mon espace client")')
    time.sleep(6)
    shot(page, "it5_act4_espace_client_apres")
    n_lock_after = locked_count(page)
    check("après réception : aucun onglet verrouillé", n_lock_after == 0,
          f"{n_lock_after} verrous restants")

    # Onglet Mes contrats (onglet d'arrivée ?tab=contrats)
    body = page.inner_text("body")
    check("Mes contrats : contrat signé listé (pas d'erreur de chargement)",
          "Signé" in body and "Erreur lors du chargement" not in body,
          "contrat électronique visible")
    shot(page, "it5_act4b_onglet_contrats")

    # Onglet Mon abonnement
    page.locator('.db-tab-chip:has-text("Mon abonnement"), .db-nav-item:has-text("Mon abonnement")').first.click()
    time.sleep(2)
    body = page.inner_text("body")
    check("Mon abonnement : pack national-premium actif",
          ("national-premium" in body.lower()) or ("NATIONAL-PREMIUM" in body) or ("70 000" in body))
    shot(page, "it5_act4c_onglet_abonnement")

    # Onglet Mes factures
    page.locator('.db-tab-chip:has-text("Mes factures"), .db-nav-item:has-text("Mes factures")').first.click()
    time.sleep(2)
    body = page.inner_text("body")
    check("Mes factures : facture payée visible",
          ("FAC-2026-017" in body) or ("payée" in body))
    shot(page, "it5_act4d_onglet_factures")

    # Onglet Mes courriers (événement de réception du service)
    page.locator('.db-tab-chip:has-text("Mes courriers"), .db-nav-item:has-text("Mes courriers")').first.click()
    time.sleep(2)
    body = page.inner_text("body")
    check("Mes courriers : courrier à réceptionner (événement réception)",
          "réceptionner" in body.lower())
    shot(page, "it5_act4e_onglet_courriers")
    # Navigation dans tous les onglets : aucun blocage
    ok_tabs = True
    for label in ["Support", "Publications", "Mes factures", "Mon abonnement"]:
        chip = page.locator(f'.db-tab-chip:has-text("{label}"), .db-nav-item:has-text("{label}")').first
        try:
            chip.click()
            time.sleep(1.2)
            if page.locator('.ec-lock-modal').count() > 0:
                ok_tabs = False
        except Exception as e:
            ok_tabs = False
    shot(page, "it5_act5_onglets_debloques")
    check("navigation libre dans les onglets (aucune modale de verrou)", ok_tabs)
    dump_console_net(page, "it5_console_net")

    page._browser.close()
    page.context.browser.close() if page.context.browser else None

print("\n=== SE5 RÉSULTAT ===")
for l, ok, d in results:
    print(("PASS" if ok else "FAIL") + " — " + l + (" — " + d if d and not ok else ""))
fails = [r for r in results if not r[1]]
sys.exit(1 if fails else 0)
