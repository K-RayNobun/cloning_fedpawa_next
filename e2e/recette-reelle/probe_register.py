#!/usr/bin/env python3
"""Création compte client RÉELLE + connexion — capture verbatim des réponses."""
import json
import time
from playwright.sync_api import sync_playwright

BASE = "http://127.0.0.1:3000"
EV = "/home/z/my-project/work/fusion/e2e/recette-reelle/evidence"

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    ctx = browser.new_context(viewport={"width": 1280, "height": 900}, locale="fr-FR")
    page = ctx.new_page()
    con = []
    page.on("console", lambda m: con.append(f"{m.type}: {m.text[:150]}") if m.type == "error" else None)
    api = []
    page.on("response", lambda r: api.append({
        "url": r.url, "status": r.status,
        "body": r.text()[:500] if "/api/" in r.url and r.request.method in ("POST", "PUT", "PATCH") else None,
    }) if "/api/" in r.url else None)

    page.goto(BASE + "/authentification", wait_until="domcontentloaded", timeout=45000)
    page.wait_for_timeout(2000)
    page.get_by_text("Créer un compte", exact=True).first.click()
    page.wait_for_timeout(400)
    page.select_option("#civility", "m")
    page.fill("#fullname", "Jean Recette Naif")
    page.fill("#company", "Naive SARL Recette")
    page.select_option("#legal-form", "SARL")
    ts = int(time.time())
    EMAIL = f"recette.client.{ts}@example.com"
    page.fill("#signup_email", EMAIL)
    page.fill("#phone", "+237 690 000 001")
    page.fill("#signup_password", "Recette!2026")
    page.fill("#confirm_password", "Recette!2026")
    page.check("input#cgu")

    page.evaluate("""() => {
      const btn = [...document.querySelectorAll('button')].find(b => /créer mon compte/i.test(b.innerText));
      btn.closest('form').requestSubmit();
    }""")
    page.wait_for_timeout(3000)
    page.screenshot(path=f"{EV}/r4_signup_api.png")
    print("EMAIL CLIENT:", EMAIL)
    print("=== réponses API ===")
    for a in api:
        print(f"  {a['url']} -> {a['status']}")
        if a["body"]:
            print(f"     body: {a['body'][:300]}")
    txt = page.evaluate("() => document.body.innerText.slice(0, 900)")
    print("=== écran ===")
    print(txt[:600])
    print("console errors:", con[-5:])

    # Le naïf passe alors à la connexion avec ses identifiants
    print("\n=== CONNEXION (identifiants créés) ===")
    tab_login = page.evaluate("""() => {
      const links = [...document.querySelectorAll('button,a')].filter(b => /se connecter/i.test(b.innerText));
      if (links.length) { links[links.length-1].click(); return 'clic ok'; }
      return 'introuvable';
    }""")
    print("retour onglet:", tab_login)
    page.wait_for_timeout(600)
    page.fill("#login_email", EMAIL)
    page.fill("#login_password", "Recette!2026")
    api.clear()
    page.evaluate("""() => {
      const btn = [...document.querySelectorAll('button')].find(b => b.closest('form') && /se connecter/i.test(b.innerText));
      btn.closest('form').requestSubmit();
    }""")
    page.wait_for_timeout(5000)
    page.screenshot(path=f"{EV}/r5_login_result.png")
    print("URL après connexion:", page.url)
    for a in api:
        print(f"  {a['url']} -> {a['status']}")
        if a["body"]:
            print(f"     body: {a['body'][:300]}")
    txt2 = page.evaluate("() => document.body.innerText.slice(0, 700)")
    print("=== écran après connexion ===")
    print(txt2[:500])
    toks = page.evaluate("() => Object.keys({...localStorage})")
    print("localStorage:", toks)
    ctx.storage_state(path=f"{EV}/client_state.json")
    meta_path = "/home/z/my-project/work/fusion/e2e/recette-reelle/run_meta.json"
    try:
        meta = json.load(open(meta_path))
    except Exception:
        meta = {}
    meta["client_email"] = EMAIL
    meta["client_password"] = "Recette!2026"
    print("meta saved")
    json.dump(meta, open(meta_path, "w"), indent=1)
    browser.close()
