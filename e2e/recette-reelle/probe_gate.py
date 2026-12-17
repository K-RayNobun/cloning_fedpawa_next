#!/usr/bin/env python3
"""Le client naïf (email non vérifié) tente la souscription — que voit-il ?"""
import json
from playwright.sync_api import sync_playwright

BASE = "http://127.0.0.1:3000"
EV = "/home/z/my-project/work/fusion/e2e/recette-reelle/evidence"
meta = json.load(open("/home/z/my-project/work/fusion/e2e/recette-reelle/run_meta.json"))

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    ctx = browser.new_context(viewport={"width": 1280, "height": 900}, locale="fr-FR")
    page = ctx.new_page()
    api = []
    page.on("response", lambda r: api.append(f"{r.request.method} {r.url} -> {r.status}")
            if "/api/" in r.url else None)

    # Connexion (comme un naïf qui revient sur le site)
    page.goto(BASE + "/authentification", wait_until="domcontentloaded", timeout=45000)
    page.wait_for_timeout(1500)
    page.fill("#login_email", meta["client_email"])
    page.fill("#login_password", meta["client_password"])
    page.evaluate("""() => {
      const btn = [...document.querySelectorAll('button')].find(b => b.closest('form') && /se connecter/i.test(b.innerText));
      btn.closest('form').requestSubmit();
    }""")
    page.wait_for_timeout(6000)
    print("URL après connexion:", page.url)

    # Le naïf veut souscrire : depuis l'espace client, il chercherait
    # « Nos services » → Domiciliation, ou un bouton de souscription.
    page.goto(BASE + "/nos-services", wait_until="domcontentloaded", timeout=45000)
    page.wait_for_timeout(1500)
    page.screenshot(path=f"{EV}/r7_nos_services.png")
    links = page.eval_on_selector_all(
        "a", "els => els.filter(e => e.offsetParent).map(e => e.innerText.trim() + ' -> ' + e.getAttribute('href')).filter(t => t.trim().length > 1)"
    )
    print("=== LIENS /nos-services ===")
    for l in links[:25]:
        print("  ", l[:90])
    browser.close()
