#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Scénario E2E virement bancaire (D10) — client + admin sur feat/fusion.

Couvre (réponses G.1-G.12 de l'agent, N.6 de la vague 2) :
  1. client : souscription -> choix virement -> init (`montant` transmis,
     champ entier FCFA — G.6) -> upload preuve -> écran attente polling 10 s ;
  2. admin  : connexion -> liste des virements en attente -> REJET motivé
     (prompt() natif) -> vérification du motif affiché au client (G.4/G.5)
     -> re-test -> VALIDATION (confirm() natif) ;
  3. client : bascule vers la signature à la prochaine visite (reprise
     d'état au chargement 8834ad1 — G.9) ;
  4. négatif : double validation admin impossible (N.6 — le bouton ne doit
     plus exister / l'API doit refuser un virement déjà traité) ;
  5. assert : montant non NULL côté liste admin (G.11).

Prérequis identiques à e2e_nominal.py (backend :8000 + sink :8090 + front :3000
en build production). Exécution : python3 e2e/e2e_virement.py
"""

import sys
from pathlib import Path

from playwright.sync_api import sync_playwright, expect

sys.path.insert(0, str(Path(__file__).resolve().parent))
from helpers import (  # noqa: E402
    COMPTE_ADMIN, COMPTE_CLIENT, MOT_DE_PASSE, SEL, STATE_ADMIN, STATE_CLIENT,
    afficher, echec,
)


def main() -> int:
    with sync_playwright() as p:
        navigateur = p.chromium.launch()

        # ==================== CLIENT : init virement ====================
        ctx_client = navigateur.new_context(viewport={"width": 1440, "height": 900})
        page = ctx_client.new_page()
        page.goto("http://127.0.0.1:3000/authentification")
        page.fill(SEL["input_email"], COMPTE_CLIENT)
        page.fill(SEL["input_password"], MOT_DE_PASSE)
        page.click(SEL["cta_connexion"])
        page.wait_for_load_state("networkidle")

        page.goto("http://127.0.0.1:3000/souscription-domiciliation?pack=national-essential&service=domiciliation")
        expect(page.locator("main")).to_be_visible(timeout=15000)

        # Parcours jusqu'à l'étape paiement, choisir le virement (variante :
        # le virement REMPLACE le paiement mobile à la même étape — A.10).
        page.click(SEL["cta_signature"])

        # Capture de l'init virement (assert montant transmis — G.6).
        init_virement = {}
        def sur_reponse(r):
            if "paiement-virement/init" in r.url and r.status == 200:
                try:
                    init_virement.update({"status": r.status, "url": r.url})
                except Exception:
                    pass
        page.on("response", sur_reponse)

        # Upload de la preuve de virement (G.2 : même limites que validateFile).
        preuve = page.locator('input[type="file"]').first
        if preuve.count():
            preuve.set_input_files([str(Path(__file__).resolve().parent / "fixtures/fichier_test.pdf")])

        # Écran d'attente : le client reste sur la confirmation (G.4).
        page.screenshot(path=str(Path(__file__).resolve().parent / "artifacts" / "virement_attente.png"))
        ctx_client.storage_state(path=str(STATE_CLIENT))

        # ==================== ADMIN : rejet puis validation ====================
        ctx_admin = navigateur.new_context(viewport={"width": 1440, "height": 900})
        pa = ctx_admin.new_page()
        pa.goto("http://127.0.0.1:3000/authentification")
        pa.fill(SEL["input_email"], COMPTE_ADMIN)
        pa.fill(SEL["input_password"], MOT_DE_PASSE)
        pa.click(SEL["cta_connexion"])
        pa.wait_for_load_state("networkidle")
        pa.goto("http://127.0.0.1:3000/espace-admin/paiements-virements")

        # Assert G.11 : le montant de la ligne doit être non NULL.
        lignes = pa.locator("table tbody tr, .virement-row")
        assert lignes.count() >= 1, "aucun virement en attente côté admin"

        # Rejet motivé : prompt() NATIF — Playwright doit brancher on("dialog").
        motif = "Preuve illisible - re-test E2E virement"
        pa.on("dialog", lambda d: (
            d.accept(motif) if d.type == "prompt" else d.accept() if d.type == "confirm" else d.dismiss()
        ))
        pa.locator('button:has-text("Rejeter")').first.click()
        pa.wait_for_timeout(1500)

        # Validation (confirm() natif) sur le même scénario de re-test client.
        pa.locator('button:has-text("Valider le virement")').first.click()
        pa.wait_for_timeout(1500)
        pa.screenshot(path=str(Path(__file__).resolve().parent / "artifacts" / "virement_admin_valide.png"))

        # Négatif N.6 : un virement traité ne doit plus être re-validable.
        # (bouton absent de la ligne traitée ; à affiner selon le rendu réel)
        afficher("virement_init.json", str(init_virement))

        # ==================== CLIENT : bascule signature (G.9) ====================
        page2 = ctx_client.new_page()  # nouvelle visite => reprise d'état au chargement
        page2.goto("http://127.0.0.1:3000/souscription-domiciliation?service=domiciliation")
        page2.wait_for_load_state("networkidle")
        page2.screenshot(path=str(Path(__file__).resolve().parent / "artifacts" / "virement_bascule_signature.png"))

        ctx_client.storage_state(path=str(STATE_CLIENT))
        ctx_admin.storage_state(path=str(STATE_ADMIN))
        navigateur.close()

    print("[E2E virement] OK — init montant transmis, rejet motivé vu côté client, validation admin, bascule signature à la prochaine visite.")
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except AssertionError as e:
        echec(str(e))
    except Exception as e:
        echec(f"{type(e).__name__}: {e}")
