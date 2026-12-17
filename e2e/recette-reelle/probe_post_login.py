#!/usr/bin/env python3
"""Où atterrit le client naïf après connexion (réel) ?"""
import json
from playwright.sync_api import sync_playwright

BASE = "http://127.0.0.1:3000"
EV = "/home/z/my-project/work/fusion/e2e/recette-reelle/evidence"
meta = json.load(open("/home/z/my-project/work/fusion/e2e/recette-reelle/run_meta.json"))
EMAIL, PWD = meta["client_email"], meta["client_password"]

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    ctx = browser.new_context(viewport={"width": 1280, "height": 900}, locale="fr-FR")
    page = ctx.new_page()
    api = []
    page.on("response", lambda r: api.append(f"{r.request.method} {r.url} -> {r.status}")
            if "/api/" in r.url else None)
    page.goto(BASE + "/authentification", wait_until="domcontentloaded", timeout=45000)
    page.wait_for_timeout(1500)
    page.fill("#login_email", EMAIL)
    page.fill("#login_password", PWD)
    page.evaluate("""() => {
      const btn = [...document.querySelectorAll('button')].find(b => b.closest('form') && /se connecter/i.test(b.innerText));
      btn.closest('form').requestSubmit();
    }""")
    page.wait_for_timeout(6000)
    page.screenshot(path=f"{EV}/r6_post_login.png", full_page=False)
    print("URL finale:", page.url)
    print("=== API ===")
    for a in api[-10:]:
        print("  ", a)
    txt = page.evaluate("() => document.body.innerText.slice(0, 800)")
    print("=== écran ===")
    print(txt[:600])
    browser.close()
