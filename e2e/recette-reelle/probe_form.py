#!/usr/bin/env python3
"""Naïf : /domiciliation -> CTA souscription -> formulaire (dump structure)."""
import json
from playwright.sync_api import sync_playwright

BASE = "http://127.0.0.1:3000"
EV = "/home/z/my-project/work/fusion/e2e/recette-reelle/evidence"
meta = json.load(open("/home/z/my-project/work/fusion/e2e/recette-reelle/run_meta.json"))

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    ctx = browser.new_context(viewport={"width": 1280, "height": 900}, locale="fr-FR")
    page = ctx.new_page()
    page.goto(BASE + "/authentification", wait_until="domcontentloaded", timeout=45000)
    page.wait_for_timeout(1500)
    page.fill("#login_email", meta["client_email"])
    page.fill("#login_password", meta["client_password"])
    page.evaluate("""() => {
      const btn = [...document.querySelectorAll('button')].find(b => b.closest('form') && /se connecter/i.test(b.innerText));
      btn.closest('form').requestSubmit();
    }""")
    page.wait_for_timeout(6000)
    print("connecté ->", page.url)

    # Le naïf ouvre la page Domiciliation (depuis le menu NOS SERVICES)
    page.goto(BASE + "/domiciliation", wait_until="domcontentloaded", timeout=45000)
    page.wait_for_timeout(1500)
    ctas = page.eval_on_selector_all(
        "a,button",
        "els => els.filter(e => e.offsetParent).map(e => e.innerText.trim()).filter(t => /souscri|commencer|démarrer|choisir/i.test(t))",
    )
    print("CTA souscription visibles:", ctas[:8])
    hrefs = page.eval_on_selector_all(
        "a", "els => els.filter(e => e.offsetParent && /souscription|tunnel/.test(e.getAttribute('href')||'')).map(e => e.getAttribute('href'))"
    )
    print("liens souscription:", hrefs[:8])
    page.screenshot(path=f"{EV}/r8_domiciliation.png")

    # Clic sur le premier CTA de souscription
    if hrefs:
        page.goto(BASE + hrefs[0], wait_until="domcontentloaded", timeout=45000)
    else:
        # fallback : lien direct connu
        page.goto(BASE + "/souscription/domiciliation", wait_until="domcontentloaded", timeout=45000)
    page.wait_for_timeout(2500)
    page.screenshot(path=f"{EV}/r9_souscription_form.png", full_page=True)
    print("URL formulaire:", page.url)
    h = page.evaluate("() => document.body.innerText.slice(0, 700)")
    print("=== écran ===")
    print(h[:500])
    fields = page.eval_on_selector_all(
        "input,select,textarea",
        "els => els.filter(e => e.offsetParent).map(e => ({tag: e.tagName, type: e.type||'', id: e.id||e.name||'', ph: (e.placeholder||'').slice(0,30)}))",
    )
    print("=== champs étape 1 ===")
    for f in fields[:20]:
        print(f"  {f['tag']} type={f['type']} id={f['id']} ph={f['ph']}")
    browser.close()
