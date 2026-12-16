#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Helpers Playwright E2E — mission fusion FEDPAWA (feat/fusion).

Sélecteurs dérivés du code réel de feat/fusion (vérifiés par lecture du dépôt,
session 2026-12-16) :
  - Auth.tsx          : form method="dialog", input name="email" / name="password"
  - GeneriqueFormulaire : bouton "Procéder à la Signature →", verrou submitting
                          (libellé "Envoi en cours…" pendant l'envoi), case
                          noImmat rendue depuis le spec (checkbox name=noImmat)
  - PaiementDynamiqueClient : opérateurs "MTN Mobile Money" / "Orange Money",
                          input type="tel" téléphone, bouton "Payer {montant} — ..."
  - VirementsList (admin) : bouton "Valider le virement" + confirm() natif,
                          rejet via prompt() natif — Playwright doit brancher
                          page.on("dialog") (voir e2e_virement.py)

Comptes de test : fournis par le seeder backend `E2eSeeder` (commit 2730963,
branche fix/d6-packs) : client.test@fedpawa.test / admin.test@fedpawa.test /
client.unverified@fedpawa.test — mot de passe E2eTest#2026.

Deux storageStates distincts (client, admin) sont écrits dans e2e/artifacts/
et réutilisés entre scénarios (réponse J.5 de l'agent).
"""

import json
import re
import sys
import time
import urllib.request
from pathlib import Path

FRONT = "http://127.0.0.1:3000"
API = "http://127.0.0.1:8000"
SINK = "http://127.0.0.1:8090"

COMPTE_CLIENT = "client.test@fedpawa.test"
COMPTE_ADMIN = "admin.test@fedpawa.test"
COMPTE_NON_VERIFIE = "client.unverified@fedpawa.test"
MOT_DE_PASSE = "E2eTest#2026"

ARTIFACTS = Path(__file__).resolve().parent / "artifacts"
STATE_CLIENT = ARTIFACTS / "storage_client.json"
STATE_ADMIN = ARTIFACTS / "storage_admin.json"

# Sélecteurs centralisés (à confirmer visuellement au premier run — cf. README).
SEL = {
    "input_email": 'input[name="email"]',
    "input_password": 'input[name="password"]',
    "cta_connexion": 'button:has-text("Se connecter")',
    "cta_signature": 'button:has-text("Procéder à la Signature")',
    "bouton_envoi_en_cours": 'button:has-text("Envoi en cours")',
    "no_immat": 'input[type="checkbox"][name="noImmat"]',
    "mtn": 'text=MTN Mobile Money',
    "orange": 'text=Orange Money',
    "input_tel": 'input[type="tel"]',
}


def sink_requete(chemin: str, timeout: float = 5.0):
    """GET JSON sur le sink :8090 (interface HTTP du mail_sink.py)."""
    with urllib.request.urlopen(SINK + chemin, timeout=timeout) as r:
        return json.loads(r.read().decode("utf-8"))


def attendre_mail(lien_pattern: str, tentatives: int = 40, pause: float = 1.5):
    """
    Polling du sink :8090 jusqu'à trouver un mail contenant un lien réécrit
    qui matche `lien_pattern` (regex, ex. r"souscription-nouveau-flux/paiement/").
    Retourne (mail, lien_reecrit). Reproduit le helper perdu de l'agent (B.8).
    """
    motif = re.compile(lien_pattern)
    for _ in range(tentatives):
        try:
            mails = sink_requete("/")
            for m in reversed(mails):
                complet = sink_requete(f"/mail/{m['id']}")
                for lien in complet.get("rewritten_links", []):
                    if motif.search(lien):
                        return complet, lien
        except Exception:
            pass
        time.sleep(pause)
    raise RuntimeError(f"aucun mail avec lien {lien_pattern!r} capturé après {tentatives} tentatives")


def assert_prix_packs(donnees_paiement: dict, pack: str):
    """
    Assertion dynamique D6 (réponse N.5 de l'agent) : au moment de l'affichage
    du montant à l'étape paiement, le prix serveur doit être exactement la
    grille D6. `donnees_paiement` = charge utile de l'aperçu de facture
    interceptée via page.on("response") sur /preview (F.1).
    """
    d6 = {
        "national-essential": 25000,
        "national-business": 45000,
        "national-premium": 70000,
        "international-essential": 50000,
        "international-business": 110000,
        "international-premium": 175000,
    }
    montant = donnees_paiement.get("montant") or donnees_paiement.get("prix") or donnees_paiement.get("priceFCFA")
    assert montant == d6[pack], f"D6 dynamique : pack {pack} facturé {montant}, attendu {d6[pack]}"


def afficher(fichier: str, contenu: str):
    """Archive un artefact de test (e2e/artifacts/, gitigné)."""
    ARTIFACTS.mkdir(parents=True, exist_ok=True)
    (ARTIFACTS / fichier).write_text(contenu, encoding="utf-8")


def echec(message: str):
    print(f"[E2E] ECHEC : {message}", file=sys.stderr)
    sys.exit(1)
