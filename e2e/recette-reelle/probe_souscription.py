#!/usr/bin/env python3
"""Naïf : remplissage complet du formulaire 5 étapes + soumission RÉELLE.
Chaque étape est OBSERVÉE (dump des champs visibles) avant d'être remplie —
méthode REPL. Objectif : atteindre la soumission et observer ce que fait le
backend réel (gate de vérification e-mail attendu : 403 email_non_verifie).
"""
import json
import re
from playwright.sync_api import sync_playwright

BASE = "http://127.0.0.1:3000"
EV = "/home/z/my-project/work/fusion/e2e/recette-reelle/evidence"
meta = json.load(open("/home/z/my-project/work/fusion/e2e/recette-reelle/run_meta.json"))

VALUES = {
    "denomination": "Naive SARL Recette",
    "rccm": "RC/DLA/2026/B/1234",
    "niu": "M0126000000001N",
    "description": "Commerce général et prestations de services à Douala.",
    "fullname": "Jean Recette Naif",
    "fonction": "Gérant",
    "nationalite": "Camerounaise",
    "numPiece": "CNI1234567",
    "email": meta["client_email"],
    "telephone": "+237 690 000 001",
    "adresse": "Rue des Recettes, Logpom",
    "ville": "Douala",
    "pays": "Cameroun",
}

def pick_value(fid, ftype, ph):
    low = (fid + " " + (ph or "")).lower()
    for key, val in VALUES.items():
        if key in low:
            return val
    if ftype == "email":
        return VALUES["email"]
    if ftype == "tel":
        return VALUES["telephone"]
    if "piece" in low:
        return VALUES["numPiece"]
    return "Recette Naive"

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    ctx = browser.new_context(viewport={"width": 1280, "height": 900}, locale="fr-FR")
    page = ctx.new_page()
    api = []
    page.on("response", lambda r: api.append(f"{r.request.method} {r.url} -> {r.status}")
            if "/api/" in r.url else None)

    # Connexion
    page.goto(BASE + "/authentification", wait_until="domcontentloaded", timeout=45000)
    page.wait_for_timeout(1500)
    page.fill("#login_email", meta["client_email"])
    page.fill("#login_password", meta["client_password"])
    page.evaluate("""() => {
      const btn = [...document.querySelectorAll('button')].find(b => b.closest('form') && /se connecter/i.test(b.innerText));
      btn.closest('form').requestSubmit();
    }""")
    page.wait_for_timeout(6000)

    page.goto(BASE + "/souscription/domiciliation?pack=national-essential",
              wait_until="domcontentloaded", timeout=45000)
    page.wait_for_timeout(2000)

    for step in range(1, 6):
        vis = page.eval_on_selector_all(
            "input,select,textarea",
            "els => els.filter(e => e.offsetParent).map(e => ({tag: e.tagName, type: e.type||'', id: e.id||e.name||'', ph: (e.placeholder||'').slice(0,25)}))",
        )
        print(f"\n===== ÉTAPE {step} : {len(vis)} champs =====")
        for f in vis[:22]:
            print(f"  {f['tag']}/{f['type']} #{f['id']} ph={f['ph']}")

        if step == 4:
            # Gamme via carte (observé phase 2) : cliquer « Nationale »
            try:
                page.get_by_text("Gamme Nationale", exact=False).first.click()
                page.wait_for_timeout(400)
            except Exception as e:
                print("  carte gamme:", e)

        if step == 5:
            # Étape KYC : inputs fichiers (cachés) + consentements requis.
            n_files = page.eval_on_selector_all(
                "input[type=file]",
                "els => els.map(e => ({id: e.id || '(anon)', accept: (e.accept||'').slice(0,40)}))",
            )
            print("  inputs file:", n_files)
            files = page.eval_on_selector_all(
                "input[type=file]",
                "els => els.map(e => e.id || e.name || '')",
            )
            for i, fid in enumerate(files):
                sel = f"#{fid}" if fid else None
                fname = "/tmp/kyc_piece.png" if i == 0 else "/tmp/kyc_statuts.pdf" if i == 1 else "/tmp/kyc_statuts.pdf"
                try:
                    if sel:
                        page.set_input_files(sel, fname)
                    else:
                        page.set_input_files("input[type=file] >> nth=%d" % i, fname)
                    print(f"  fichier {i}: {fname}")
                except Exception as e:
                    print(f"  ! fichier {i}: {str(e)[:80]}")
            # Consentements : cocher toutes les cases visibles requises
            consents = page.eval_on_selector_all(
                "input[type=checkbox]",
                "els => els.filter(e => e.offsetParent).map(e => ({id: e.id, checked: e.checked, label: e.closest('label') ? e.closest('label').innerText.slice(0,60) : ''}))",
            )
            print("  cases visibles:", consents)
            page.eval_on_selector_all(
                "input[type=checkbox]",
                "els => els.filter(e => e.offsetParent && !e.checked).forEach(e => { if (e.id && !/noimmat/i.test(e.id)) e.click(); })",
            )
            page.wait_for_timeout(400)

        for f in vis:
            fid = f["id"]
            if not fid:
                continue
            sel = f"#{fid}"
            try:
                if f["tag"] == "SELECT":
                    opts = page.eval_on_selector(sel, "e => Array.from(e.options).map(o => o.value)")
                    val = next((o for o in opts if o and o.lower() not in ("", "select", "sélectionner")
                                and pick_value(fid, "", "") != ""), "")
                    if "secteur" in fid:
                        val = opts[1] if len(opts) > 1 else ""
                    if "formeJuridique" in fid:
                        val = next((o for o in opts if o == "SARL"), opts[1] if len(opts) > 1 else "")
                    if "periode" in fid or "periodicite" in fid:
                        val = next((o for o in opts if "mensuel" in o.lower()), opts[1] if len(opts) > 1 else "")
                    if "pack" in fid:
                        val = next((o for o in opts if "national" in o.lower()), opts[1] if len(opts) > 1 else "")
                    if val:
                        page.select_option(sel, val)
                elif f["type"] == "checkbox":
                    if "noimmat" in fid.lower() or "noimmat" in (f["ph"] or "").lower():
                        continue  # entreprise déjà immatriculée
                    page.check(sel)
                elif f["type"] in ("file",):
                    fname = "/tmp/kyc_piece.png" if ("identite" in fid or "piece" in fid or f["id"] == "") else "/tmp/kyc_statuts.pdf"
                    page.set_input_files(sel, fname)
                elif f["type"] in ("text", "tel", "email") or f["tag"] == "TEXTAREA":
                    page.fill(sel, pick_value(fid, f["type"], f["ph"]))
            except Exception as e:
                print(f"  ! {fid}: {str(e)[:80]}")

        if step == 4:
            # select pack/periodicite éventuellement apparus
            for sel_id in ["step-4-pack", "step-4-periodicite", "#pack", "#periode"]:
                try:
                    if page.locator(f"#{sel_id.split('#')[-1]}").count():
                        opts = page.eval_on_selector(f"#{sel_id.split('#')[-1]}", "e => Array.from(e.options).map(o => o.value)")
                        val = next((o for o in opts if o), "")
                        page.select_option(f"#{sel_id.split('#')[-1]}", val)
                except Exception:
                    pass

        page.screenshot(path=f"{EV}/r10_etape{step}.png")
        # Bouton Suivant
        api.clear()
        ok = page.evaluate("""() => {
          const btns = [...document.querySelectorAll('button')].filter(b => b.offsetParent && /suivant|procéder|continuer/i.test(b.innerText));
          if (btns.length) { btns[btns.length-1].click(); return btns[btns.length-1].innerText.trim(); }
          return null;
        }""")
        print(f"  clic: {ok}")
        page.wait_for_timeout(3500)

    print("\n===== POST 5 étapes : état =====")
    print("URL:", page.url)
    print("=== API depuis début formulaire ===")
    for a in api[-14:]:
        print("  ", a)
    txt = page.evaluate("() => document.body.innerText.slice(0, 1200)")
    print("=== écran ===")
    print(txt[:800])
    page.screenshot(path=f"{EV}/r11_apres_soumission.png", full_page=True)
    ctx.storage_state(path=f"{EV}/client_state.json")
    browser.close()
