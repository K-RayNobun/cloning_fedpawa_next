#!/usr/bin/env python3
"""Vérification flux « autres services » (mandat : paiement seul, SANS contrat,
puis félicitations Lottie dans l'espace client) — exemple création d'entreprise."""
import json, os, re, sys, urllib.request

from playwright.sync_api import sync_playwright

BASE = os.environ.get("E2E_BASE", "http://127.0.0.1:3000")
API = os.environ.get("E2E_API", "http://127.0.0.1:8000")
EV = os.environ.get("E2E_EV", "/home/z/my-project/work/verify-modifs")
os.makedirs(EV, exist_ok=True)
PDF = "/home/z/my-project/work/fusion/e2e/fixtures/fichier_test.pdf"

results = []
def check(label, ok, detail=""):
    results.append((label, bool(ok), detail))
    print(("PASS" if ok else "FAIL") + f" — {label}" + (f" : {detail}" if detail else ""))

def fill(page, step, values):
    for name, val in values.items():
        el = page.locator(f"#step-{step}-{name}")
        el.wait_for(state="visible", timeout=8000)
        tag = el.evaluate("e => e.tagName.toLowerCase()")
        if tag == "select":
            try:
                el.select_option(value=val)
            except Exception:
                el.select_option(label=val)
        else:
            el.fill(val)

with sync_playwright() as p:
    br = p.chromium.launch()
    ctx = br.new_context(viewport={"width": 1440, "height": 900})
    ctx.add_init_script("localStorage.setItem('fedpawa_token','e2e-token');")
    page = ctx.new_page()
    urllib.request.urlopen(API + "/__reset", data=b"{}")

    page.goto(BASE + "/souscription/creation-entreprise", wait_until="networkidle")
    page.wait_for_timeout(1500)

    # remplissage explicite du spec creation-entreprise (5 étapes)
    fill(page, 1, {"denomination": "SARL Naif & Cie",
                   "formeJuridique": "SARL",
                   "secteur": "Services aux entreprises / Conseil",
                   "description": "Négoce général"})
    page.locator("button:has-text('Suivant')").first.click(); page.wait_for_timeout(600)
    fill(page, 2, {"capital": "1000000", "apportsNumeraires": "500000", "apportsNature": "Matériel informatique"})
    page.locator("button:has-text('Suivant')").first.click(); page.wait_for_timeout(600)
    fill(page, 3, {"civilite": "Monsieur", "nomComplet": "Jean Naif", "fonction": "Gérant / Co-gérant",
                   "nationalite": "Camerounaise", "typePiece": "Carte Nationale d'Identité (CNI)",
                   "numPiece": "1122334455"})
    page.locator("button:has-text('Suivant')").first.click(); page.wait_for_timeout(600)
    fill(page, 4, {"email": "jean.naif@fedpawa.test", "telephone": "+237690000000",
                   "adresse": "Rue 1.234", "ville": "Douala", "pays": "Cameroun"})
    page.locator("button:has-text('Suivant')").first.click(); page.wait_for_timeout(800)
    for fid in ("identite", "statuts"):
        fi = page.locator(f"#step-dz-{fid}-input")
        if fi.count():
            fi.set_input_files(PDF)
    for cb in ("chkCgv", "chkCadre", "chkExactitude"):
        c = page.locator(f"#step-5-{cb}")
        if c.count() and not c.is_checked():
            c.check()
    page.wait_for_timeout(1000)
    page.locator("button:has-text('Procéder'), button[type=submit]").first.click()
    page.wait_for_timeout(2500)
    txt = page.evaluate("() => document.body.innerText")
    url = page.url
    check("autre service : arrive sur le tunnel paiement", "/souscription/signature-paiement" in url, url)
    check("autre service : PAS d'étape aperçu contrat", not re.search(r"aperçu du contrat", txt, re.I), "")
    check("autre service : PAS d'étape signature", not re.search(r"signature électronique|code OTP", txt, re.I), "")
    stepper = page.evaluate("""() => [...document.querySelectorAll('.gfs-steps .gfs-step')].filter(e=>e.offsetParent!==null).length""")
    check("autre service : stepper réduit (1 étape paiement)", 1 <= stepper <= 2, f"pastilles visibles={stepper}")
    page.screenshot(path=f"{EV}/a1-tunnel-autre-service.png")

    # Étape 2.A : e-mail privé -> lien de paiement 24h (le paiement momo se
    # fait sur la page 2.B, pas dans le tunnel — flux mandaté)
    email_in = page.locator("input[type=email]:visible")
    check("autre service : 2.A formulaire e-mail", email_in.count() > 0, "")
    if email_in.count():
        email_in.first.fill("jean.naif@fedpawa.test")
        page.locator("button:has-text('Envoyer'), button:has-text('Recevoir'), button:has-text('Lien')").first.click()
        page.wait_for_timeout(2500)
    import os as _os
    box = open("/tmp/mock_mailbox.txt").read() if _os.path.exists("/tmp/mock_mailbox.txt") else ""
    m = re.search(r"paiement/([A-Za-z0-9-]+)", box)
    check("autre service : lien paiement reçu (24h)", bool(m), box.strip()[-80:] if box else "aucun mail")
    if m:
        pg2 = ctx.new_page()
        pg2.goto(f"{BASE}/souscription-nouveau-flux/paiement/{m.group(1)}", wait_until="networkidle")
        pg2.wait_for_timeout(2000)
        txt2 = pg2.evaluate("() => document.body.innerText")
        check("autre service : 2.B facture + pack creation", bool(re.search(r"facture", txt2, re.I)), "")
        pg2.locator("button:has-text('Procéder au paiement')").click()
        pg2.wait_for_timeout(1000)
        # Grand toggle : Mobile Money par défaut, opérateur déduit du numéro
        pg2.fill("#pay-phone", "690 000 000")
        pg2.locator("button[type=submit]:has-text('Payer')").click()
        seen = False
        for _ in range(12):
            pg2.wait_for_timeout(1000)
            try:
                t = pg2.evaluate("() => document.body.innerText")
                if re.search(r"Paiement effectué et vérifié", t):
                    seen = True
            except Exception:
                pass  # navigation en cours
            if "/espace-client" in pg2.url:
                break
        check("autre service : 2.B paiement momo OK", seen, "")
        page = pg2
        # Mandat 2026-12-21 : redirection DIRECTE vers l'espace client
        for _ in range(10):
            pg2.wait_for_timeout(800)
            if "/espace-client" in pg2.url:
                break
        check("autre service : redirection DIRECTE espace client (pas de retour tunnel)",
              "/espace-client" in pg2.url, pg2.url)
        page.screenshot(path=f"{EV}/a2-apres-paiement.png")
        # Le drapeau est consommé par la carte de célébration au chargement
        # de l'espace client : on vérifie la carte (grand format) plutôt que
        # le drapeau brut (course avec la redirection automatique).
        if "/espace-client" not in page.url:
            page.goto(BASE + "/espace-client", wait_until="networkidle")
            page.wait_for_timeout(2500)
        celeb = page.locator("[data-testid=espace-celebration]")
        check("espace client : carte félicitations affichée", celeb.count() >= 1, "")
        check("espace client : célébration GRAND FORMAT", celeb.locator(".congrats-check--grand").count() >= 1, "")
        page.screenshot(path=f"{EV}/a3-felicitations-autre-service.png")

    st = json.loads(urllib.request.urlopen(API + "/api/v1/souscription/1").read())
    check("backend : statut payé (paid_awaiting_signature/completed)",
          st.get("statut") in ("paid_awaiting_signature", "completed"), f"statut={st.get('statut')}")
    br.close()

ok = sum(1 for _, o, _ in results if o)
print(f"\n===== AUTRES SERVICES : {ok}/{len(results)} PASS =====")
for l, o, d in results:
    if not o:
        print(f"  FAIL {l} — {d}")
sys.exit(0 if ok == len(results) else 1)
