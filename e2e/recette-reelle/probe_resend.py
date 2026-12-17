#!/usr/bin/env python3
"""Diagnostic : réponse exacte du backend sur resend-verification."""
import json
from playwright.sync_api import sync_playwright

BASE = "http://127.0.0.1:3000"
EV = "/home/z/my-project/work/fusion/e2e/recette-reelle/evidence"
META = "/home/z/my-project/work/fusion/e2e/recette-reelle/run_meta.json"
meta = json.load(open(META))
ADDR, PWD = meta["client_email"], meta["client_password"]

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    ctx = browser.new_context(viewport={"width": 1280, "height": 900}, locale="fr-FR")
    page = ctx.new_page()
    page.goto(BASE + "/authentification", wait_until="domcontentloaded", timeout=45000)
    page.wait_for_timeout(1500)
    page.fill("#login_email", ADDR)
    page.fill("#login_password", PWD)
    page.evaluate("""() => {
      const btn = [...document.querySelectorAll('button')].find(b => b.closest('form') && /se connecter/i.test(b.innerText));
      btn.closest('form').requestSubmit();
    }""")
    page.wait_for_timeout(6000)
    print("connecté ->", page.url)

    cap = []
    def on_resp(r):
        if "/api/" in r.url:
            body = None
            try:
                body = r.text()[:400]
            except Exception:
                pass
            cap.append({"url": r.url, "status": r.status, "body": body})
    page.on("response", on_resp)

    page.get_by_text("RENVOYER LE LIEN", exact=False).first.click(timeout=5000)
    page.wait_for_timeout(4000)
    for c in cap:
        if "verification" in c["url"] or "auth" in c["url"]:
            print(f"{c['url']} -> {c['status']}\n   {c['body']}")
    page.screenshot(path=f"{EV}/r14_resend_diag.png")
    txt = page.evaluate("() => document.body.innerText.slice(0, 900)")
    print("=== écran (bannière) ===")
    print(txt[:600])
    browser.close()
