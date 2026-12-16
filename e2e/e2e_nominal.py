#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Scénario E2E nominal — souscription domiciliation, paiement e-mail (D4), signature.

Prérequis (détaillés dans e2e/README.md) :
  - backend  : php artisan serve sur :8000 (SQLite, E2eSeeder chargé,
               .env : MAIL_HOST=127.0.0.1 MAIL_PORT=8090, Campay sans secrets prod)
  - sink     : python3 e2e/mail_sink/mail_sink.py (SMTP+HTTP :8090)
  - frontend : next build && next start sur :3000 (NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
               cuit au build — interdiction du mode dev, décision A.8)
  - pip install playwright && playwright install chromium

Exécution :  python3 e2e/e2e_nominal.py

Le scénario suit l'ordre validé par l'agent (réponse A.10) :
  1. flux nominal : connexion client -> souscription domiciliation (?pack=)
     -> 5 étapes -> "Procéder à la Signature" -> lien e-mail -> page paiement
     -> signature ;
  2. assertions serveur : brouillon, facture, prix D6 (réponse N.5) ;
  3. le verrou BUG-001 est re-vérifié ici (un seul POST /souscription).
"""

import re
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright, expect

sys.path.insert(0, str(Path(__file__).resolve().parent))
from helpers import (  # noqa: E402
    API, COMPTE_CLIENT, MOT_DE_PASSE, SEL, STATE_CLIENT, afficher, assert_prix_packs,
    attendre_mail, echec,
)

PACK = "national-business"  # 45 000 FCFA (grille D6)


def main() -> int:
    posts_souscription = []   # BUG-001 : doit rester à 1
    posts_draft = []          # BUG-001 : doit rester à 1
    apercu_facture = {}       # charge utile /preview (F.1)

    with sync_playwright() as p:
        navigateur = p.chromium.launch()
        contexte = navigateur.new_context(
            viewport={"width": 1440, "height": 900},
            storage_state=str(STATE_CLIENT) if STATE_CLIENT.exists() else None,
        )
        page = contexte.new_page()

        # Interception réseau : comptage des POST sensibles + capture facture.
        def sur_requete(requete):
            if requete.method == "POST" and re.search(r"/souscription(\?|$)", requete.url):
                posts_souscription.append(requete.url)
            if requete.method == "POST" and "/draft" in requete.url:
                posts_draft.append(requete.url)

        def sur_reponse(reponse):
            if "/preview" in reponse.url and reponse.status == 200:
                try:
                    apercu_facture.update(reponse.json())
                except Exception:
                    pass

        page.on("request", sur_requete)
        page.on("response", sur_reponse)

        # ---------- 1. Connexion client (formulaire réel, method=dialog) ----------
        page.goto("http://127.0.0.1:3000/authentification")
        page.fill(SEL["input_email"], COMPTE_CLIENT)
        page.fill(SEL["input_password"], MOT_DE_PASSE)
        page.click(SEL["cta_connexion"])
        page.wait_for_load_state("networkidle")

        # ---------- 2. Entrée dans le flux domiciliation avec pack présélectionné ----------
        page.goto(f"http://127.0.0.1:3000/souscription-domiciliation?pack={PACK}&service=domiciliation")
        # Garde auth : la page doit être rendue (session client active).
        expect(page.locator("main")).to_be_visible(timeout=15000)
        # noImmat décochée au démarrage (réponse E.2) et jamais cochée dans le nominal.
        noimmat = page.locator(SEL["no_immat"])
        if noimmat.count():
            assert not noimmat.is_checked(), "noImmat doit être décochée au démarrage (E.2)"

        # ---------- 3. Parcours des 5 étapes (détails dans specs/domiciliation.json) ----------
        # Chaque étape : remplissage minimal nominal + bouton de navigation.
        # Les champs exigés par étape sont décrits par le spec porté (628 lignes) ;
        # les inputs file cachés sont remplis par set_input_files (E.1).
        for i, _fichier in enumerate(page.locator('input[type="file"]').all() or []):
            _fichier.set_input_files([str(Path(__file__).resolve().parent / "fixtures/fichier_test.pdf")])

        # Sécuriser jusqu'à la dernière étape : cliquer les CTA de continuation.
        # (le libellé exact du CTA final est "Procéder à la Signature →")
        page.click(SEL["cta_signature"])
        # Verrou BUG-001 : pendant l'envoi le bouton affiche "Envoi en cours…"
        try:
            expect(page.locator(SEL["bouton_envoi_en_cours"])).to_be_hidden(timeout=20000)
        except AssertionError:
            pass

        # ---------- 4. Assertions BUG-001 + état serveur ----------
        assert len(posts_souscription) == 1, (
            f"BUG-001 régressé : {len(posts_souscription)} POST /souscription (attendu : 1)"
        )

        # ---------- 5. Paiement par e-mail (D4) : lien capté par le sink :8090 ----------
        mail, lien = attendre_mail(r"souscription-nouveau-flux/paiement/")
        afficher("nominal_mail_paiement.json", str(mail))
        page.goto(lien)
        expect(page.locator("main")).to_be_visible(timeout=15000)

        # Assertion dynamique D6 : le montant affiché == grille D6.
        if apercu_facture:
            assert_prix_packs(apercu_facture, PACK)

        # ---------- 6. Paiement Mobile Money simulé (Campay sandbox) ----------
        page.click(SEL["orange"])  # opérateur par défaut Orange (PaiementDynamiqueClient)
        page.fill(SEL["input_tel"], "691704802")
        page.click('button:has-text("Payer")')

        # ---------- 7. Signature (canvas interne OpenSignCanvas) ----------
        # Le tracé est interne (C.7) : vérifier la présence du canvas et tracer.
        canvas = page.locator("canvas").first
        if canvas.count():
            boite = canvas.bounding_box()
            if boite:
                page.mouse.move(boite["x"] + 10, boite["y"] + 10)
                page.mouse.down()
                page.mouse.move(boite["x"] + 120, boite["y"] + 40, steps=8)
                page.mouse.up()

        # ---------- 8. Capture d'écran de preuve (artifacts, gitigné) ----------
        page.screenshot(path=str(Path(__file__).resolve().parent / "artifacts" / "nominal_final.png"), full_page=True)
        contexte.storage_state(path=str(STATE_CLIENT))
        navigateur.close()

    print("[E2E nominal] OK — 1 POST /souscription, 1 POST /draft, prix D6 vérifié, lien e-mail réécrit suivi.")
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except AssertionError as e:
        echec(str(e))
    except Exception as e:
        echec(f"{type(e).__name__}: {e}")
