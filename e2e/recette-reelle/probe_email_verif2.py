#!/usr/bin/env python3
"""Inscription client avec boîte temp-mail.io (réception immédiate) + vérification réelle."""
import json
import time
import urllib.request
import urllib.error

BASE = "http://127.0.0.1:3000"
EV = "/home/z/my-project/work/fusion/e2e/recette-reelle/evidence"
META = "/home/z/my-project/work/fusion/e2e/recette-reelle/run_meta.json"
TM = "https://api.internal.temp-mail.io/api/v3"


def tm_req(method, path, body=None):
    req = urllib.request.Request(TM + path, method=method)
    req.add_header("Content-Type", "application/json")
    data = json.dumps(body).encode() if body is not None else None
    try:
        with urllib.request.urlopen(req, data=data, timeout=30) as r:
            return r.status, json.loads(r.read().decode() or "{}")
    except urllib.error.HTTPError as e:
        return e.code, {}


st, mb = tm_req("POST", "/email/new", {"min_name_length": 12, "max_name_length": 12})
ADDR, MB_TOKEN = mb["email"], mb["token"]
print(f"boîte réelle: {ADDR}")


def read_mails():
    try:
        st, d = tm_req("GET", f"/email/{ADDR}/messages")
        return d if isinstance(d, list) else []
    except Exception:
        return []


from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    ctx = browser.new_context(viewport={"width": 1280, "height": 900}, locale="fr-FR")
    page = ctx.new_page()
    api_log = []
    page.on("response", lambda r: api_log.append(f"{r.request.method} {r.url} -> {r.status}")
            if "/api/" in r.url else None)

    page.goto(BASE + "/authentification", wait_until="domcontentloaded", timeout=45000)
    page.wait_for_timeout(1500)
    page.get_by_text("Créer un compte", exact=True).first.click()
    page.wait_for_timeout(400)
    page.select_option("#civility", "m")
    page.fill("#fullname", "Jean Recette Naif")
    page.fill("#company", "Naive SARL Recette")
    page.select_option("#legal-form", "SARL")
    page.fill("#signup_email", ADDR)
    page.fill("#phone", "+237 690 000 001")
    page.fill("#signup_password", "Recette!2026")
    page.fill("#confirm_password", "Recette!2026")
    page.check("input#cgu")
    page.evaluate("""() => {
      const btn = [...document.querySelectorAll('button')].find(b => /créer mon compte/i.test(b.innerText));
      btn.closest('form').requestSubmit();
    }""")
    page.wait_for_timeout(5000)
    reg = [a for a in api_log if "register" in a]
    print("register:", reg[-1] if reg else "EN COURS / AUCUN")

    meta = json.load(open(META))
    meta["client_email"] = ADDR
    meta["client_password"] = "Recette!2026"
    meta["mail_temp"] = {"email": ADDR, "token": MB_TOKEN}
    json.dump(meta, open(META, "w"), indent=1)

    # Attente du vrai e-mail de vérification
    link = None
    for attempt in range(18):
        mails = read_mails()
        print(f"boîte: {len(mails)} message(s) (tentative {attempt+1})")
        for m in mails:
            body_text = (m.get("body_text") or "") + (m.get("body_html") or "")
            import re as _re
            links = _re.findall(r'https?://[^"\'\s<>\\]+(?:verification|verify)[^"\'\s<>\\]*', body_text)
            print(f"  mail: {m.get('subject')} | {m.get('from')}")
            if not links:
                links = _re.findall(r'https?://[^"\'\s<>\\]+token=[A-Za-z0-9\-_]+', body_text)
            if links:
                link = links[0].replace("&#61;", "=").replace("&amp;", "&")
                break
        if link:
            break
        time.sleep(10)

    if not link:
        print("AUCUN e-mail de vérification reçu après 3 min")
        browser.close()
        raise SystemExit(1)

    if link.startswith("https://www.fedpawa.com"):
        link = link.replace("https://www.fedpawa.com", BASE)
    print("lien:", link)
    page.goto(link, wait_until="domcontentloaded", timeout=45000)
    page.wait_for_timeout(4000)
    page.screenshot(path=f"{EV}/r13_verification_email.png")
    txt = page.evaluate("() => document.body.innerText.slice(0, 600)")
    print("=== écran vérification ===")
    print(txt[:400])
    ctx.storage_state(path=f"{EV}/client_state.json")
    browser.close()
