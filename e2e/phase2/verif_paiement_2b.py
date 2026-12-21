#!/usr/bin/env python3
"""Vérification visuelle de la page de paiement 2.B refondue (gate d'auth,
toggle Mobile Money / Virement, paddings mobile). Screenshot dans /tmp/pay2b/."""
import json, os, re, sys, urllib.request
from playwright.sync_api import sync_playwright

API = "http://127.0.0.1:8000"
BASE = "http://127.0.0.1:3100"
OUT = "/tmp/pay2b"
os.makedirs(OUT, exist_ok=True)
for f in ("/tmp/mock_logged_out", "/tmp/mock_admin_action.txt"):
    try: os.remove(f)
    except OSError: pass

def post(path, payload, headers=None):
    req = urllib.request.Request(API + path, data=json.dumps(payload).encode(),
                                 headers={"Content-Type": "application/json", **(headers or {})}, method="POST")
    return json.loads(urllib.request.urlopen(req).read().decode())

def patch(path, payload, headers=None):
    req = urllib.request.Request(API + path, data=json.dumps(payload).encode(),
                                 headers={"Content-Type": "application/json", **(headers or {})}, method="PATCH")
    return json.loads(urllib.request.urlopen(req).read().decode())

# --- setup : draft + lien de paiement ---
post("/__reset", {})
post("/api/v1/auth/login", {})
post("/api/v1/souscription", {"service": "domiciliation", "pack": "national-business",
      "email": "jean.naif@fedpawa.test", "nom": "Jean Naif", "prix": 45000})
post("/api/v1/souscription/draft", {"email": "jean.naif@fedpawa.test", "pack": "national-business",
      "nom": "SARL Naif & Cie", "entreprise": "SARL Naif & Cie", "adresse": "Rue 1.234 Logpom",
      "rccm": "RC/1", "niu": "M1", "representant": "Jean Naif"})
patch("/api/v1/souscription/1/step", {"current_step": "pay"}, {"Authorization": "Bearer test"})
post("/api/v1/souscription/1/approve", {"approuve": True}, {"Authorization": "Bearer test"})
r = post("/api/v1/souscription/1/payment-email", {"email": "jean.naif@fedpawa.test"},
         {"Authorization": "Bearer test"})
mailbox = open("/tmp/mock_mailbox.txt").read()
token = re.search(r"/paiement/([a-z0-9-]+)", mailbox).group(1)
link = f"{BASE}/souscription-nouveau-flux/paiement/{token}"
print("lien:", link)

checks = []
def check(name, ok):
    checks.append((name, ok)); print(("PASS " if ok else "FAIL ") + name)

with sync_playwright() as pw:
    browser = pw.chromium.launch()

    # --- 1. SANS session : écran « Connexion requise » ---------------------
    open("/tmp/mock_logged_out", "w").write("1")
    ctx = browser.new_context(viewport={"width": 1280, "height": 900})
    page = ctx.new_page()
    page.goto(link, wait_until="networkidle")
    page.wait_for_timeout(800)
    gate = page.locator("text=Connexion requise").count() > 0
    check("gate: écran Connexion requise sans session", gate)
    check("gate: bouton login présent", page.locator("text=Se connecter et continuer").count() > 0)
    page.screenshot(path=f"{OUT}/1_gate_login_required.png", full_page=True)
    ctx.close()
    os.remove("/tmp/mock_logged_out")

    # --- 2. Session OK : facture -------------------------------------------
    ctx = browser.new_context(viewport={"width": 1280, "height": 900})
    page = ctx.new_page()
    page.goto(BASE + "/authentification")  # pose le token via login mock
    page.evaluate("""() => { localStorage.setItem('fedpawa_token', 'test-token-sanctum'); }""")
    page.goto(link, wait_until="networkidle")
    page.wait_for_timeout(1000)
    check("facture affichée après auth", page.locator(".fd-invoice-card").count() > 0)
    check("montant affiché", page.locator("#montant-affiche").count() > 0)
    check("CTA Procéder au paiement", page.locator("text=Procéder au paiement").count() > 0)
    page.screenshot(path=f"{OUT}/2_facture_desktop.png", full_page=True)
    page.click("text=Procéder au paiement")
    page.wait_for_timeout(600)

    # --- 3. Grand toggle Mobile Money / Virement ---------------------------
    check("grand toggle présent", page.locator(".paiement-mode-toggle").count() == 1)
    check("mode Mobile Money actif par défaut",
          "Mobile Money" in (page.locator(".paiement-mode-btn.active").inner_text()))
    check("pas de sous-toggle MTN/Orange", page.locator(".paiement-operator-btn").count() == 0)
    check("détection opérateur", "détecté" in page.locator(".paiement-form-help").inner_text())
    page.screenshot(path=f"{OUT}/3_momo_desktop.png", full_page=True)

    # --- 4. Panneau virement -----------------------------------------------
    page.click(".paiement-mode-btn:has-text('Virement bancaire')")
    page.wait_for_timeout(400)
    check("panneau virement affiché", page.locator(".paiement-virement").count() > 0)
    page.click("text=Afficher les coordonnées bancaires")
    page.wait_for_timeout(500)
    check("coordonnées bancaires affichées", page.locator(".paiement-bank-details").count() > 0)
    check("formulaire preuve présent", page.locator(".paiement-file-input").count() > 0)
    page.screenshot(path=f"{OUT}/4_virement_desktop.png", full_page=True)

    # --- 5. Paiement MoMo numéro de test -> succès --------------------------
    page.click(".paiement-mode-btn:has-text('Mobile Money')")
    page.wait_for_timeout(300)
    page.fill("#pay-phone", "659542937")
    page.wait_for_timeout(400)
    check("opérateur détecté Orange", "Orange" in page.locator(".paiement-form-help").inner_text())
    page.screenshot(path=f"{OUT}/5_momo_numero.png", full_page=True)
    page.click("button[type=submit]:has-text('Payer')")
    page.wait_for_timeout(1500)
    check("écran succès", page.locator("text=Paiement effectué et vérifié").count() > 0)
    page.screenshot(path=f"{OUT}/6_succes.png", full_page=True)
    ctx.close()

    # --- 6. Facture mobile 390px : paddings réduits -------------------------
    ctx = browser.new_context(viewport={"width": 390, "height": 844},
                              device_scale_factor=2, is_mobile=True)
    page = ctx.new_page()
    page.goto(BASE + "/authentification")
    page.evaluate("""() => { localStorage.setItem('fedpawa_token', 'test-token-sanctum'); }""")
    # reset + nouveau lien non payé
    post("/__reset", {})
    post("/api/v1/auth/login", {})
    post("/api/v1/souscription", {"service": "domiciliation", "pack": "national-business",
          "email": "jean.naif@fedpawa.test", "nom": "Jean Naif", "prix": 45000})
    post("/api/v1/souscription/draft", {"email": "jean.naif@fedpawa.test", "pack": "national-business",
          "nom": "SARL Naif & Cie", "entreprise": "SARL Naif & Cie"})
    patch("/api/v1/souscription/1/step", {"current_step": "pay"}, {"Authorization": "Bearer test"})
    post("/api/v1/souscription/1/approve", {"approuve": True}, {"Authorization": "Bearer test"})
    post("/api/v1/souscription/1/payment-email", {"email": "jean.naif@fedpawa.test"},
         {"Authorization": "Bearer test"})
    token2 = re.findall(r"/paiement/([a-z0-9-]+)", open("/tmp/mock_mailbox.txt").read())[-1]
    page.goto(f"{BASE}/souscription-nouveau-flux/paiement/{token2}", wait_until="networkidle")
    page.wait_for_timeout(1000)
    card = page.locator(".paiement-invoice-card")
    padding = card.evaluate("el => getComputedStyle(el).padding")
    inner = page.locator(".fd-inner")
    inner_padding = inner.evaluate("el => getComputedStyle(el).padding")
    cont_padding = page.locator(".paiement-container").evaluate("el => getComputedStyle(el).padding")
    print("card padding:", padding, "| fd-inner padding:", inner_padding, "| container:", cont_padding)
    check("padding carte mobile <= 14px", padding in ("12px", "13px", "14px"))
    check("padding fd-inner mobile <= 14px", all(int(p.replace('px','') or 0) <= 14 for p in inner_padding.split() if p))
    # pas de débordement horizontal
    overflow = page.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
    check("zéro overflow horizontal mobile", overflow <= 1)
    page.screenshot(path=f"{OUT}/7_facture_mobile.png", full_page=True)
    ctx.close()
    browser.close()

fails = [n for n, ok in checks if not ok]
print("\n%d/%d PASS" % (len(checks) - len(fails), len(checks)))
sys.exit(1 if fails else 0)
