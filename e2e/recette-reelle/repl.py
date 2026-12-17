#!/usr/bin/env python3
"""REPL recette réelle — FEDPAWA (dual-end-sharking, profil naïf).
Le fichier s'écrit progressivement selon ce qui est OBSERVÉ dans le rendu.
Itération 1 : arrivée sur la page d'accueil comme visiteur ignorant du code.
Question clé : « Que penserais-je à faire sur cette interface comme seule et
unique action ? » (ici : créer un compte client puis souscrire).
Cible : http://127.0.0.1:3000 (build prod) + API réelle via relais :8000.
"""
import json
from playwright.sync_api import sync_playwright

BASE = "http://127.0.0.1:3000"
EV = "/home/z/my-project/work/fusion/e2e/recette-reelle/evidence"

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    ctx = browser.new_context(viewport={"width": 1280, "height": 800}, locale="fr-FR")
    page = ctx.new_page()
    console_msgs, net_log = [], []
    page.on("console", lambda m: console_msgs.append(f"{m.type}: {m.text[:200]}"))
    page.on("response", lambda r: net_log.append(f"{r.request.method} {r.url} -> {r.status}"))

    page.goto(BASE, wait_until="networkidle", timeout=45000)
    page.screenshot(path=f"{EV}/r1_home.png", full_page=False)

    # Ce que voit l'utilisateur naïf : titre, liens/nav et boutons visibles.
    title = page.title()
    links = page.eval_on_selector_all(
        "a", "els => els.map(e => ({t: e.innerText.trim(), h: e.getAttribute('href')}))"
    )
    buttons = page.eval_on_selector_all(
        "button", "els => els.map(e => e.innerText.trim()).filter(t => t)"
    )
    print("TITRE:", title)
    print("\n-- LIENS visibles (texte -> href) --")
    for l in links:
        if l["t"]:
            print(f"  {l['t'][:60]!r} -> {l['h']}")
    print("\n-- BOUTONS visibles --")
    for b in buttons[:30]:
        print(f"  {b[:60]!r}")
    print("\n-- REQUETES réseau --")
    for n in net_log[-15:]:
        print(" ", n)

    # ------------------------------------------------------------------
    # IT2 — L'utilisateur naïf clique « SE CONNECTER » : que voit-il ?
    # Question clé : « Sur la base de ce que je vois, où irais-je pour
    # CRÉER un compte (je n'en ai pas encore) ? »
    # ------------------------------------------------------------------
    print("\n===== IT2 : /authentification =====")
    page.goto(BASE + "/authentification", wait_until="networkidle", timeout=45000)
    page.wait_for_timeout(800)
    page.screenshot(path=f"{EV}/r2_auth.png", full_page=False)
    print("URL:", page.url)
    print("TITRE H1:", page.eval_on_selector_all(
        "h1,h2,h3", "els => els.map(e => e.innerText.trim()).filter(t => t)"
    ))
    inputs = page.eval_on_selector_all(
        "input,select,textarea",
        "els => els.map(e => ({type: e.type, name: e.name, id: e.id, ph: e.placeholder, visible: !!(e.offsetParent)}))",
    )
    print("-- CHAMPS --")
    for i in inputs:
        print(f"  type={i['type']!r} name={i['name']!r} id={i['id']!r} ph={i['ph']!r} visible={i['visible']}")
    btns = page.eval_on_selector_all(
        "button,a[role='button'],.tab",
        "els => els.map(e => e.innerText.trim()).filter(t => t)",
    )
    print("-- BOUTONS/ONGLETS --")
    for b in btns:
        print(f"  {b[:70]!r}")
    print("-- REQUETES API --")
    for n in net_log:
        if "/api/" in n:
            print(" ", n)

    # ------------------------------------------------------------------
    # IT3 — Création du compte CLIENT (réelle). Le naïf clique l'onglet
    # « Créer un compte », remplit ce qu'il comprend et valide.
    # ------------------------------------------------------------------
    import time
    print("\n===== IT3 : création compte client =====")
    page.get_by_text("Créer un compte", exact=True).first.click()
    page.wait_for_timeout(500)
    print("Onglet inscription actif — champs visibles :")
    vis = page.eval_on_selector_all(
        "input,select",
        "els => els.map(e => e.id).filter(i => i && document.getElementById(i).offsetParent)",
    )
    print(" ", vis)
    page.select_option("#civility", index=1) if page.locator("#civility").count() else None
    page.fill("#fullname", "Jean Recette Naif")
    page.fill("#company", "Naive SARL Recette")
    # legal-form : choisir la première option réaliste (SARL si présent)
    try:
        opts = page.eval_on_selector("#legal-form", "e => Array.from(e.options).map(o => o.value)")
        print("  legal-form options:", opts)
        val = next((o for o in opts if o and o.lower() == "sarl"), opts[1] if len(opts) > 1 else "")
        page.select_option("#legal-form", val)
    except Exception as e:
        print("  legal-form:", e)
    ts = str(int(time.time()))
    CLIENT_EMAIL = f"recette.client.{ts}@example.com"
    page.fill("#signup_email", CLIENT_EMAIL)
    page.fill("#phone", "+237 690 000 001")
    page.fill("#signup_password", "Recette!2026")
    page.fill("#confirm_password", "Recette!2026")
    page.check("input#cgu")
    print("  email client:", CLIENT_EMAIL)
    net_log.clear()
    page.get_by_role("button", name="Créer mon compte").click()
    page.wait_for_timeout(4000)
    page.screenshot(path=f"{EV}/r3_signup_result.png", full_page=False)
    print("URL après création:", page.url)
    print("REQUETES API émises:")
    for n in net_log:
        if "/api/" in n:
            print(" ", n)
    # Messages affichés à l'utilisateur (alertes, erreurs, succès)
    alerts = page.eval_on_selector_all(
        "[role='alert'],.alert,.error-msg,.success-msg",
        "els => els.filter(e => e.offsetParent).map(e => e.innerText.trim()).filter(t => t)",
    )
    print("MESSAGES visibles:", alerts[:6])
    # Sauvegarde du contexte de session (naïf connecté ?) + métadonnées run
    ctx.storage_state(path=f"{EV}/client_state.json")
    toks = page.evaluate("() => JSON.stringify({ls: {...localStorage}})")
    print("localStorage keys:", list(json.loads(toks)["ls"].keys()))
    meta_path = "/home/z/my-project/work/fusion/e2e/recette-reelle/run_meta.json"
    try:
        meta = json.load(open(meta_path))
    except Exception:
        meta = {}
    meta["client_email"] = CLIENT_EMAIL
    json.dump(meta, open(meta_path, "w"), indent=1)

    browser.close()
