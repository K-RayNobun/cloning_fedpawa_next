#!/usr/bin/env python3
"""Probe DOM : le clic sur « Créer mon compte » atteint-il le handler React ?"""
import time
from playwright.sync_api import sync_playwright

BASE = "http://127.0.0.1:3000"

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    ctx = browser.new_context(viewport={"width": 1280, "height": 800}, locale="fr-FR")
    page = ctx.new_page()
    page.on("pageerror", lambda e: print("PAGEERROR:", str(e)[:300]))
    page.on("request", lambda r: print("REQ:", r.method, r.url))
    page.goto(BASE + "/authentification", wait_until="domcontentloaded", timeout=45000)
    page.wait_for_timeout(1500)
    page.get_by_text("Créer un compte", exact=True).first.click()
    page.wait_for_timeout(400)
    page.fill("#fullname", "Jean Recette Naif")
    page.fill("#company", "Naive SARL Recette")
    page.select_option("#legal-form", "SARL")
    page.fill("#signup_email", f"probe.{int(time.time())}@example.com")
    page.fill("#phone", "+237 690 000 001")
    page.fill("#signup_password", "Recette!2026")
    page.fill("#confirm_password", "Recette!2026")
    page.check("input#cgu")

    info = page.evaluate("""() => {
      const cgu = document.getElementById('cgu');
      const btn = [...document.querySelectorAll('button')].find(b => /créer mon compte/i.test(b.innerText));
      const form = btn ? btn.closest('form') : null;
      const r = btn.getBoundingClientRect();
      const hit = document.elementFromPoint(r.x + r.width/2, r.y + r.height/2);
      return {
        cguChecked: cgu ? cgu.checked : null,
        btnText: btn ? btn.innerText.trim() : null,
        btnInForm: !!form,
        formId: form ? form.id : null,
        formMethod: form ? form.method : null,
        hasReactListenerRoot: !!document.getElementById('__next'),
        hitTag: hit ? hit.tagName + '/' + (hit.innerText || '').slice(0, 30) : null,
        hitIsBtn: hit === btn,
        emailVal: document.getElementById('signup_email') ? document.getElementById('signup_email').value : null,
      };
    }""")
    print("INFO DOM:", info)
    print("\n-- requestSubmit() via JS --")
    page.evaluate("""() => {
      const btn = [...document.querySelectorAll('button')].find(b => /créer mon compte/i.test(b.innerText));
      btn.closest('form').requestSubmit();
    }""")
    page.wait_for_timeout(1500)
    print("URL:", page.url)
    browser.close()
