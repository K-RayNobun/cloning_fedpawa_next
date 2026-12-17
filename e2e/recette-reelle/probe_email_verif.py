#!/usr/bin/env python3
"""Boîte mail réelle (mail.tm) + inscription client réelle + vérification e-mail RÉELLE."""
import json
import time
import urllib.request
import urllib.error

BASE = "http://127.0.0.1:3000"
EV = "/home/z/my-project/work/fusion/e2e/recette-reelle/evidence"
MAIL_API = "https://api.mail.tm"
META = "/home/z/my-project/work/fusion/e2e/recette-reelle/run_meta.json"


def api(method, path, body=None, token=None):
    req = urllib.request.Request(MAIL_API + path, method=method)
    req.add_header("Content-Type", "application/json")
    if token:
        req.add_header("Authorization", f"Bearer {token}")
    data = json.dumps(body).encode() if body is not None else None
    try:
        with urllib.request.urlopen(req, data=data, timeout=30) as r:
            return r.status, json.loads(r.read().decode() or "{}")
    except urllib.error.HTTPError as e:
        return e.code, json.loads(e.read().decode() or "{}")


# 1. Boîte réelle
ts = int(time.time())
ADDR = f"recette.fusion.{ts}@euploading.com"
PWD = "Recette!2026"
st, domains = api("GET", "/domains")
domain = domains["hydra:member"][0]["domain"]
ADDR = f"recette.fusion.{ts}@{domain}"
st, acc = api("POST", "/accounts", {"address": ADDR, "password": PWD})
print(f"boîte réelle: {st} {ADDR}")
assert st == 201, acc
MAIL_TOKEN = None
# NB: mail.tm normalise l'adresse (points du local part retirés).
ADDR_NORM = ADDR.replace(".", "") if "@" in ADDR else ADDR
ADDR_NORM = ADDR_NORM.split("@")[0].replace(".", "") + "@" + ADDR.split("@")[1]
for i in range(6):
    time.sleep(5)
    st, tok = api("POST", "/token", {"address": ADDR_NORM, "password": PWD})
    if st == 200:
        MAIL_TOKEN = tok["token"]
        break
    print(f"  token mail.tm: {st} (tentative {i+1})")
assert MAIL_TOKEN, tok

meta = json.load(open(META))
meta["mailbox"] = {"address": ADDR, "password": PWD, "token": MAIL_TOKEN}

from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    ctx = browser.new_context(viewport={"width": 1280, "height": 900}, locale="fr-FR")
    page = ctx.new_page()
    api_log = []
    page.on("response", lambda r: api_log.append(f"{r.request.method} {r.url} -> {r.status}")
            if "/api/" in r.url else None)

    # 2. Inscription réelle avec l'adresse recevable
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
    page.wait_for_timeout(4000)
    reg = [a for a in api_log if "register" in a]
    print("register:", reg[-1] if reg else "AUCUN")
    page.screenshot(path=f"{EV}/r12_register_real.png")

    # 3. Connexion
    page.fill("#login_email", ADDR)
    page.fill("#login_password", "Recette!2026")
    api_log.clear()
    page.evaluate("""() => {
      const btn = [...document.querySelectorAll('button')].find(b => b.closest('form') && /se connecter/i.test(b.innerText));
      btn.closest('form').requestSubmit();
    }""")
    page.wait_for_timeout(6000)
    print("connexion ->", page.url)

    # 4. Demande de renvoi du lien depuis la bannière (le naïf clique)
    try:
        page.get_by_text("RENVOYER LE LIEN", exact=False).first.click(timeout=4000)
        page.wait_for_timeout(2500)
        print("RENVOYER LE LIEN cliqué")
    except Exception as e:
        print("bannière/renvoi:", str(e)[:100])

    # 5. Lecture de la boîte réelle — e-mail de vérification
    link = None
    for attempt in range(12):
        st, msgs = api("GET", "/messages?page=1", token=MAIL_TOKEN)
        items = msgs.get("hydra:member", [])
        print(f"boîte: {len(items)} message(s)")
        for m in items:
            st2, full = api("GET", f"/messages/{m['id']}", token=MAIL_TOKEN)
            html = full.get("html") or [""]
            txt = html[0] if isinstance(html, list) else str(html)
            print(f"  mail: {m.get('subject')} | de {m.get('from', {}).get('address')}")
            import re as _re
            links = _re.findall(r'https?://[^"\'\s<>]+verification[^"\'\s<>]*|https?://[^"\'\s<>]*token=[A-Za-z0-9\-_]+', txt)
            print(f"  liens: {links[:3]}")
            if links:
                link = links[0].replace("&#61;", "=").replace("&amp;", "&")
                break
        if link:
            break
        time.sleep(10)
    if not link:
        print("AUCUN lien de vérification reçu")
        json.dump(meta, open(META, "w"), indent=1)
        browser.close()
        raise SystemExit(1)

    # 6. Le naïf ouvre le lien reçu (réel) dans le navigateur du site
    if link.startswith("https://www.fedpawa.com"):
        link = link.replace("https://www.fedpawa.com", BASE)
    print("lien vérification:", link)
    page.goto(link, wait_until="domcontentloaded", timeout=45000)
    page.wait_for_timeout(4000)
    page.screenshot(path=f"{EV}/r13_verification_email.png")
    txt = page.evaluate("() => document.body.innerText.slice(0, 500)")
    print("=== écran vérification ===")
    print(txt[:350])
    ctx.storage_state(path=f"{EV}/client_state.json")
    meta["client_email"] = ADDR
    meta["client_password"] = "Recette!2026"
    json.dump(meta, open(META, "w"), indent=1)
    browser.close()
