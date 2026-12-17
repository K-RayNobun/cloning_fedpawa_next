#!/usr/bin/env python3
"""Probe ciblé : pourquoi « Créer mon compte » n'émet aucune requête ?"""
import time
from playwright.sync_api import sync_playwright

BASE = "http://127.0.0.1:3000"
EV = "/home/z/my-project/work/fusion/e2e/recette-reelle/evidence"

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    ctx = browser.new_context(viewport={"width": 1280, "height": 800}, locale="fr-FR")
    page = ctx.new_page()
    con, reqs, fails = [], [], []
    page.on("console", lambda m: con.append(f"{m.type}: {m.text[:300]}"))
    page.on("request", lambda r: reqs.append(f"{r.method} {r.url}"))
    page.on("requestfailed", lambda r: fails.append(f"{r.method} {r.url} -> {r.failure}"))
    page.on("response", lambda r: reqs.append(f"{r.request.method} {r.url} -> {r.status}"))

    page.on("pageerror", lambda e: con.append(f"PAGEERROR: {str(e)[:300]}"))
    page.goto(BASE + "/authentification", wait_until="networkidle", timeout=45000)
    page.get_by_text("Créer un compte", exact=True).first.click()
    page.wait_for_timeout(500)
    page.fill("#fullname", "Jean Recette Naif")
    page.fill("#company", "Naive SARL Recette")
    page.select_option("#legal-form", "SARL")
    ts = str(int(time.time()))
    email = f"recette.client.{ts}@example.com"
    page.fill("#signup_email", email)
    page.fill("#phone", "+237 690 000 001")
    page.fill("#signup_password", "Recette!2026")
    page.fill("#confirm_password", "Recette!2026")
    page.check("input#cgu")
    page.check("input#cgu")  # re-check before submit
    print("email:", email)
    reqs.clear()
    page.get_by_role("button", name="Créer mon compte").click()
    page.wait_for_timeout(800)
    page.screenshot(path=f"{EV}/r3b_signup_probe.png")
    print("URL:", page.url)
    print("-- requêtes émises --")
    for r in reqs:
        print("  ", r)
    print("-- requêtes échouées --")
    for r in fails:
        print("  ", r)
    print("-- console (dernières) --")
    for c in con[-12:]:
        print("  ", c)
    alerts = page.eval_on_selector_all(
        "[role='alert'],.alert,.error-msg,.success-msg",
        "els => els.filter(e => e.offsetParent).map(e => e.innerText.trim()).filter(t => t)",
    )
    print("MESSAGES:", alerts[:8])
    btn = page.eval_on_selector(
        "button:has-text('Créer mon compte')",
        "e => ({disabled: e.disabled, type: e.type, form: !!e.form})",
    )
    print("bouton:", btn)
    browser.close()
