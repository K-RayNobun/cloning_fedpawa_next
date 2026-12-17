#!/usr/bin/env python3
"""Soumission JS + dump visuel complet du panneau inscription."""
import time
from playwright.sync_api import sync_playwright

BASE = "http://127.0.0.1:3000"
EV = "/home/z/my-project/work/fusion/e2e/recette-reelle/evidence"

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    ctx = browser.new_context(viewport={"width": 1280, "height": 900}, locale="fr-FR")
    page = ctx.new_page()
    page.on("pageerror", lambda e: print("PAGEERROR:", str(e)[:200]))
    page.on("console", lambda m: print("CONSOLE:", m.type, m.text[:200]) if m.type in ("error", "warning") else None)
    reqs = []
    page.on("request", lambda r: reqs.append((r.method, r.url)))

    page.goto(BASE + "/authentification", wait_until="domcontentloaded", timeout=45000)
    page.wait_for_timeout(2000)
    page.get_by_text("Créer un compte", exact=True).first.click()
    page.wait_for_timeout(400)
    page.select_option("#civility", "m")
    page.fill("#fullname", "Jean Recette Naif")
    page.fill("#company", "Naive SARL Recette")
    page.select_option("#legal-form", "SARL")
    page.fill("#signup_email", f"probe.{int(time.time())}@example.com")
    page.fill("#phone", "+237 690 000 001")
    page.fill("#signup_password", "Recette!2026")
    page.fill("#confirm_password", "Recette!2026")
    page.check("input#cgu")

    reqs.clear()
    validity = page.evaluate("""() => {
      const btn = [...document.querySelectorAll('button')].find(b => /créer mon compte/i.test(b.innerText));
      const form = btn.closest('form');
      const bad = [...form.querySelectorAll('input,select')].filter(e => !e.checkValidity())
        .map(e => ({id: e.id || e.name, msg: e.validationMessage}));
      return { formValid: form.checkValidity(), invalid: bad };
    }""")
    print("=== VALIDITE NATIVE ===", validity)
    page.evaluate("""() => {
      const btn = [...document.querySelectorAll('button')].find(b => /créer mon compte/i.test(b.innerText));
      btn.closest('form').requestSubmit();
    }""")
    page.wait_for_timeout(900)
    page.screenshot(path=f"{EV}/r3c_submit_js.png")
    body_txt = page.evaluate("""() => {
      const btn = [...document.querySelectorAll('button')].find(b => /créer mon compte/i.test(b.innerText));
      const form = btn.closest('form');
      return form.parentElement.innerText.slice(0, 1200);
    }""")
    print("=== TEXTE VISIBLE (panneau inscription) ===")
    print(body_txt)
    print("=== requêtes émises depuis submit ===")
    for r in reqs[-8:]:
        print("  ", r)
    browser.close()
