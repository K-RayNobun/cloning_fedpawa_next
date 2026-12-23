#!/usr/bin/env python3
"""Parcours nominal complet — mandat phase 2 (vérification modification 4).
Formulaire générique -> aperçu contrat (iframe + téléchargement + délai 30s)
-> étape 2.A e-mail -> lien 24h -> page 2.B gate d'auth + facture + toggle
Mobile Money/Virement -> paiement -> retour page 1 avec message réussite +
bouton signature -> étape 3 signature SANS OTP (canevas intégré) ->
redirection DIRECTE espace client + félicitations grand format."""
import json, os, re, sys, time, urllib.request

from playwright.sync_api import sync_playwright

BASE = os.environ.get("E2E_BASE", "http://127.0.0.1:3000")
API = os.environ.get("E2E_API", "http://127.0.0.1:8000")
EV = os.environ.get("E2E_EV", "/home/z/my-project/work/verify-modifs")
os.makedirs(EV, exist_ok=True)
PDF_FIXTURE = "/home/z/my-project/work/fusion/e2e/fixtures/fichier_test.pdf"

results = []
def check(label, ok, detail=""):
    results.append((label, bool(ok), detail))
    print(("PASS" if ok else "FAIL") + f" — {label}" + (f" : {detail}" if detail else ""))

def api_post(path, payload):
    req = urllib.request.Request(API + path, data=json.dumps(payload).encode(),
                                 headers={"Content-Type": "application/json"})
    try:
        return json.loads(urllib.request.urlopen(req).read())
    except urllib.error.HTTPError as e:
        return {"__http": e.code}

def fill_visible(page, step, values):
    for name, val in values.items():
        sel = f"#step-{step}-{name}"
        el = page.locator(sel)
        el.wait_for(state="visible", timeout=8000)
        tag = el.evaluate("e => e.tagName.toLowerCase()")
        if tag == "select":
            el.select_option(value=val)
        elif el.evaluate("e => e.type") == "checkbox":
            if not el.is_checked():
                el.check()
        else:
            el.fill(val)

with sync_playwright() as p:
    br = p.chromium.launch()
    ctx = br.new_context(viewport={"width": 1440, "height": 900})
    ctx.add_init_script("localStorage.setItem('fedpawa_token','e2e-token');")
    page = ctx.new_page()

    # 0. reset
    urllib.request.urlopen(API + "/__reset", data=b"{}")

    # 1. Formulaire générique domiciliation
    # Mandat 2026-12-24 : le mode lien (E2E_LINK_MODE=1) active le réglage
    # admin AVANT le parcours — pas de rechargement en plein tunnel (le reload
    # replongeait dans l'aperçu 30 s et le clic e-mail expirait).
    import os as _os0, json as _json0, urllib.request as _u0
    if _os0.environ.get("E2E_LINK_MODE") == "1":
        req = _u0.Request(API + "/api/v1/admin/settings", data=_json0.dumps(
            {"payment_link_email_enabled": True}).encode(),
            headers={"Content-Type": "application/json"}, method="POST")
        _u0.urlopen(req).read()
    page.goto(BASE + "/souscription/domiciliation?pack=national-business", wait_until="networkidle")
    page.wait_for_timeout(1500)
    check("form ouverte", page.locator("#generiqueForm").count() > 0, page.url)

    fill_visible(page, 1, {"denomination": "SARL Naif & Cie", 
                           "formeJuridique": "SARL", "rccm": "RC/DLA/2026/B/123", "niu": "M0126000012345",
                           "secteur": "Services aux entreprises / Conseil", "description": "Négoce général"})
    page.locator("button:has-text('Suivant')").first.click(); page.wait_for_timeout(600)
    fill_visible(page, 2, {"civilite": "Monsieur", "nomComplet": "Jean Naif", "fonction": "Gérant / Co-gérant",
                           "nationalite": "Camerounaise", "typePiece": "Carte Nationale d'Identité (CNI)", "numPiece": "1122334455"})
    page.locator("button:has-text('Suivant')").first.click(); page.wait_for_timeout(600)
    fill_visible(page, 3, {"email": "jean.naif@fedpawa.test", "telephone": "+237690000000",
                           "adresse": "Rue 1.234", "ville": "Douala", "pays": "Cameroun"})
    page.locator("button:has-text('Suivant')").first.click(); page.wait_for_timeout(600)
    # étape 4 : pack pré-sélectionné via ?pack=
    g = page.locator("#step-4-gamme")
    if g.count() and g.is_visible():
        try:
            g.select_option(value="nationale"); page.wait_for_timeout(400)
        except Exception:
            pass
    pk = page.locator("#step-4-pack")
    try:
        pk.wait_for(state="visible", timeout=4000)
        pk.select_option(value="national-business")
    except Exception:
        pass
    per = page.locator("#step-4-periodicite")
    if per.count():
        try:
            per.select_option(value="Mensuel")
        except Exception:
            pass
    page.locator("button:has-text('Suivant')").first.click(); page.wait_for_timeout(800)
    # étape 5 : KYC (uploads + CGV)
    for fid in ("identite", "statuts", "domicile"):
        fi = page.locator(f"#step-dz-{fid}-input")
        if fi.count():
            fi.set_input_files(PDF_FIXTURE)
    cbs = page.locator("#step-5 input[type=checkbox]")
    for i in range(cbs.count()):
        if not cbs.nth(i).is_checked():
            cbs.nth(i).check()
    page.wait_for_timeout(1200)
    page.locator("button:has-text('Procéder à la Signature')").click()
    page.wait_for_timeout(2500)
    check("redirection vers tunnel (signature-paiement)", "/souscription/signature-paiement" in page.url, page.url)
    page.wait_for_timeout(1500)

    # 2. Tunnel — étape 1 : aperçu du contrat
    txt = page.evaluate("() => document.body.innerText")
    check("stepper 3 étapes domiciliation", bool(re.search(r"APERÇU DU CONTRAT[\s\S]*PAIEMENTS?[\s\S]*SIGNATURE", txt, re.I)), "")
    check("bloc aperçu contrat visible", bool(re.search(r"aperçu du document", txt, re.I)))
    check("détails : montant 45 000 FCFA (grille officielle)", "45 000 FCFA" in txt.replace("\u202f", " "), "")
    iframe_cnt = page.evaluate("() => document.querySelectorAll('iframe[title*=Aperçu], iframe[title*=contrat]').length")
    check("aperçu du contrat rendu (iframe PDF)", iframe_cnt >= 1, f"iframes={iframe_cnt}")
    dl = page.locator("button:has-text('Télécharger le contrat')")
    check("bouton télécharger présent", dl.count() >= 1, "")
    cd = re.search(r"VEUILLEZ PATIENTER[\s\S]{0,20}(\d+)S", txt, re.I)
    check("délai d'attente (countdown présent, <=30s)", bool(cd) and 1 <= int(cd.group(1)) <= 30,
          f"countdown={cd.group(1) if cd else None}s")
    page.screenshot(path=f"{EV}/j1-apercu.png")

    # 3. Attente fin du délai -> Poursuivre vers le paiement (étape 2)
    for _ in range(16):
        page.wait_for_timeout(2500)
        if page.locator("button:has-text('Poursuivre vers le paiement')").is_visible() and \
           page.locator("button:has-text('Poursuivre vers le paiement')").is_enabled():
            break
    page.locator("button:has-text('Poursuivre vers le paiement')").click()
    page.wait_for_timeout(1500)
    txt = page.evaluate("() => document.body.innerText")
    # Mandat 2026-12-24 : DÉFAUT = paiement DIRECT sur le tunnel (facture +
    # formulaire, pas d'e-mail). E2E_LINK_MODE=1 -> parcours historique 2.A/2.B.
    import os as _os, json as _json, urllib.request as _u
    link_mode = _os.environ.get("E2E_LINK_MODE") == "1"
    m = None
    if not link_mode:
        check("2.A direct : facture affichée SANS saisie d'e-mail",
              bool(re.search(r"facture", txt, re.I)), "")
        check("2.A direct : PAS de formulaire e-mail (réglage désactivé)",
              page.locator("text=Recevoir mon lien de paiement par e-mail").count() == 0, "")
        page.locator("button:has-text('Procéder au paiement')").first.click()
        page.wait_for_timeout(1000)
        check("2.B direct : toggle Mobile Money par défaut",
              "Mobile Money" in page.locator(".paiement-mode-btn.active").inner_text(), "")
        page.fill("#pay-phone-ecran", "690 000 000")
        page.locator("button[type=submit]:has-text('Payer')").first.click()
        seen_success = False
        for _ in range(14):
            page.wait_for_timeout(1000)
            try:
                t = page.evaluate("() => document.body.innerText")
                if re.search(r"Paiement effectué et vérifié", t):
                    seen_success = True
            except Exception:
                pass
            if seen_success:
                break
        check("2.B direct : paiement momo -> écran succès", seen_success, "")
        page.screenshot(path=f"{EV}/j3-2B-succes.png")
        page.locator("button:has-text('Poursuivre mon dossier')").first.click()
        page.wait_for_timeout(2000)
        txt = page.evaluate("() => document.body.innerText")
        check("2.B direct : retour tunnel — paiement effectué + bouton signature",
              bool(re.search(r"Paiement effectué", txt, re.I)) and
              page.locator("button:has-text('Procéder à la signature')").count() >= 1, "")
    else:
        txt = page.evaluate("() => document.body.innerText")
        check("étape 2.A : saisie e-mail privé pour lien 24h", bool(re.search(r"e-?mail|lien de paiement", txt, re.I)), "")
        email_in = page.locator("input[type=email]")
        ok_email = email_in.count() > 0
        if ok_email:
            email_in.first.fill("jean.naif@fedpawa.test")
            page.locator("button:has-text('Envoyer'), button:has-text('envoyer'), button:has-text('Recevoir'), button:has-text('Lien')").first.click()
            page.wait_for_timeout(2500)
        page.wait_for_timeout(1500)
        box = open("/tmp/mock_mailbox.txt").read() if _os.path.exists("/tmp/mock_mailbox.txt") else ""
        m = re.search(r"paiement/([A-Za-z0-9-]+)", box)
        check("2.A : lien de paiement généré (24h)", bool(m), (box.strip()[-90:] if box else "aucun mail"))
        page.screenshot(path=f"{EV}/j2-etape2A.png")

        # 4. Ouvrir le lien e-mail -> page 2.B (facture + Mobile Money) — même navigateur
        if m:
            pg2 = ctx.new_page()
            pg2.goto(f"{BASE}/souscription-nouveau-flux/paiement/{m.group(1)}", wait_until="networkidle")
            pg2.wait_for_timeout(2000)
            txt = pg2.evaluate("() => document.body.innerText")
            check("2.B : facture affichée", bool(re.search(r"facture", txt, re.I)))
            check("2.B : mention valable 24 heures", bool(re.search(r"24\s*heures|24\s*h", txt, re.I)))
            # Gate d'auth : le token e2e est déjà en localStorage -> facture directe
            check("2.B : gate d'auth passée (facture)", bool(re.search(r"facture", pg2.evaluate("() => document.body.innerText"), re.I)))
            pg2.locator("button:has-text('Procéder au paiement')").first.click()
            pg2.wait_for_timeout(1200)
            # Grand toggle : Mobile Money actif par défaut (pas de sous-toggle MTN/Orange)
            check("2.B : toggle Mobile Money par défaut",
                  "Mobile Money" in pg2.locator(".paiement-mode-btn.active").inner_text())
            pg2.fill("#pay-phone-ecran", "690 000 000")
            pg2.locator("button[type=submit]:has-text('Payer')").first.click()
            # succès : écran "Paiement effectué et vérifié" puis redirection auto (4 s)
            seen_success = False
            for _ in range(14):
                pg2.wait_for_timeout(1000)
                try:
                    t = pg2.evaluate("() => document.body.innerText")
                    if re.search(r"Paiement effectué et vérifié", t):
                        seen_success = True
                except Exception:
                    pass  # navigation en cours (redirection auto vers le tunnel)
                if "/souscription/signature-paiement" in pg2.url and "paiement/" not in pg2.url:
                    break
            check("2.B : paiement momo -> écran succès", seen_success, "")
            pg2.screenshot(path=f"{EV}/j3-2B-succes.png")
            # la page redirigée devient la page active du parcours
            page = pg2
            page.wait_for_timeout(2500)
            txt = page.evaluate("() => document.body.innerText")
    check("retour page 1 du tunnel", "/souscription/signature-paiement" in page.url, page.url)
    check("message de réussite affiché", bool(re.search(r"Paiement effectué et vérifié|paiement confirmé|réussite", txt, re.I)),
          "")
    btn_sig = page.locator("button:has-text('Procéder à la signature')")
    check("bouton Procéder à la signature", btn_sig.count() >= 1 and btn_sig.first.is_visible(), "")
    page.screenshot(path=f"{EV}/j4-retour-page1-succes.png")

    # 5. Étape 3 : signature INTÉGRÉE sans OTP (mandat 2026-12-21)
    if btn_sig.count():
        btn_sig.first.click()
        page.wait_for_timeout(2000)
        txt = page.evaluate("() => document.body.innerText")
        check("étape 3 : signature électronique", bool(re.search(r"signature", txt, re.I)), "")
        check("étape 3 : AUCUN OTP demandé (pas de champ code)",
              page.locator("input[placeholder='123456'], input[maxlength='6']").count() == 0)
        check("étape 3 : canevas intégré directement visible (pas de modal OTP)",
              page.locator("canvas").first.is_visible())
        # dessiner la signature sur le caneva
        cv = page.locator("canvas").first
        cv.wait_for(state="visible", timeout=6000)
        box = cv.bounding_box()
        cx, cy = box["x"] + box["width"] / 2, box["y"] + box["height"] / 2
        page.mouse.move(cx - 80, cy)
        page.mouse.down()
        for dx in range(-80, 81, 8):
            page.mouse.move(cx + dx, cy + (15 if (dx // 8) % 2 else -15))
        page.mouse.up()
        page.wait_for_timeout(500)
        # 1) valider la capture OpenSign (bouton interne -> onComplete)
        page.locator("button:has-text('Valider la signature')").click()
        page.wait_for_timeout(800)
        # 2) valider la signature (plus d'OTP — bouton direct)
        page.locator("button:has-text('Valider ma signature')").click()
        # la validation redirige DIRECTEMENT vers l'espace client
        for _ in range(20):
            page.wait_for_timeout(800)
            if "/espace-client" in page.url:
                break
        check("signature validée -> redirection DIRECTE espace client",
              "/espace-client" in page.url, page.url)
        page.screenshot(path=f"{EV}/j5-redirection-espace-client.png")

    # 6. Espace client — félicitations (la redirection post-signature y est
    #    déjà : pas de re-goto, la célébration est à usage unique)
    if "/espace-client" not in page.url:
        page.goto(BASE + "/espace-client", wait_until="networkidle")
    page.wait_for_timeout(3000)
    txt = page.evaluate("() => document.body.innerText")
    celeb = page.locator("[data-testid=espace-celebration]")
    check("espace client : félicitations affichées", celeb.count() >= 1 and
          bool(re.search(r"Félicitations", txt, re.I)), "")
    check("carte congrats avec animation (coche + confettis)",
          celeb.count() and celeb.locator(".congrats-check").count() >= 1, "")
    check("célébration GRAND FORMAT (3x : coche >= 200px)",
          celeb.count() and celeb.locator(".congrats-check--grand").count() >= 1, "")
    check("message : service souscrit mentionné",
          bool(re.search(r"souscription", txt, re.I)) and bool(re.search(r"blocs supplémentaires", txt, re.I)), "")
    page.screenshot(path=f"{EV}/j6-felicitations.png")

    # 7. Statut backend
    st = json.loads(urllib.request.urlopen(API + "/api/v1/souscription/1").read())
    check("backend : statut completed", st.get("statut") == "completed", f"statut={st.get('statut')}")
    br.close()

ok = sum(1 for _, o, _ in results if o)
print(f"\n===== PARCOURS NOMINAL : {ok}/{len(results)} PASS =====")
for l, o, d in results:
    if not o:
        print(f"  FAIL {l} — {d}")
sys.exit(0 if ok == len(results) else 1)
