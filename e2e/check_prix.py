#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Test de cohérence D6 (décision D.5 de la vague 1) — à exécuter au commit.

Compare la grille de prix du front (components/souscription-generique/specs/
domiciliation.json) avec la grille serveur config/tarifs.php du dépôt backend
(source unique des tarifs côté API, miroir de lib/tarifs.ts côté front).
Échoue (exit 1) au moindre écart : c'est la garantie anti-régression du conflit
D6 (facture 75 000 vs affichage 70 000, facture 0 FCFA sur pack absent du serveur).

Usage (depuis la racine du dépôt front) :
  python3 e2e/check_prix.py [--api /chemin/vers/cloned_fedpawa_api]

Ou avec la variable d'environnement FEDPAWA_API_DIR.
Dans un vrai environnement E2E, pointer --api sur le checkout local du backend.
"""

import argparse
import json
import re
import sys
from pathlib import Path

# Grille D6 (tarifs réels PROJECT FEDPAWA.docx, 2026-12) : vérité business.
# Source unique front : lib/tarifs.ts — miroir backend : config/tarifs.php.
GRILLE_D6 = {
    "national-essential": 25000,
    "national-business": 45000,
    "national-premium": 75000,
    "international-essential": 50000,
    "international-business": 110000,
    "international-premium": 175000,
}


def prix_front(chemin_spec: Path) -> dict:
    """Extrait {id_pack: prixFCFA} des packs de domiciliation du spec."""
    spec = json.loads(chemin_spec.read_text(encoding="utf-8"))
    packs = {}

    def parcourir(obj):
        if isinstance(obj, dict):
            if "id" in obj and "priceFCFA" in obj and isinstance(obj.get("id"), str) and obj["id"].startswith(("national-", "international-")):
                packs[obj["id"]] = obj["priceFCFA"]
            for v in obj.values():
                parcourir(v)
        elif isinstance(obj, list):
            for v in obj:
                parcourir(v)

    parcourir(spec)
    return packs


def grilles_serveur(api_dir: Path) -> dict:
    """Extrait la grille serveur depuis config/tarifs.php (source unique backend)."""
    cfg = api_dir / "config" / "tarifs.php"
    if not cfg.exists():
        return {"config/tarifs.php": {}}
    texte = cfg.read_text(encoding="utf-8")
    m = re.search(r"'packs'\s*=>\s*\[(.*?)\],\s*\n\s*/\*", texte, re.S) or re.search(
        r"'packs'\s*=>\s*\[(.*?)\]", texte, re.S
    )
    if not m:
        return {"config/tarifs.php": {}}
    return {
        "config/tarifs.php": {
            k: int(v) for k, v in re.findall(r"'([\w-]+)'\s*=>\s*(\d+)", m.group(1))
        }
    }


def main() -> int:
    parseur = argparse.ArgumentParser()
    parseur.add_argument("--api", default=None, help="chemin du checkout backend cloned_fedpawa_api")
    args = parseur.parse_args()
    racine = Path(__file__).resolve().parent.parent
    api_dir = Path(args.api or __import__("os").environ.get("FEDPAWA_API_DIR") or "")
    if not str(api_dir) or not api_dir.is_dir() or str(api_dir) == ".":
        # Détection automatique : fedpawa-api puis cloned_fedpawa_api
        for candidat in ("fedpawa-api", "cloned_fedpawa_api"):
            p = racine.parent / candidat
            if p.exists():
                api_dir = p
                break

    spec = racine / "components/souscription-generique/specs/domiciliation.json"
    if not spec.exists():
        print(f"[D6] ERREUR : spec introuvable : {spec}", file=sys.stderr)
        return 2
    if not api_dir.exists():
        print(f"[D6] ERREUR : dépôt backend introuvable : {api_dir} (passez --api ...)", file=sys.stderr)
        return 2

    avant = prix_front(spec)
    serveur = grilles_serveur(api_dir)

    erreurs = []
    print("[D6] Grille front (specs/domiciliation.json) :")
    for k in sorted(GRILLE_D6):
        f = avant.get(k)
        attendu = GRILLE_D6[k]
        print(f"  {k:28s} front={f} attendu={attendu}")
        if f != attendu:
            erreurs.append(f"front {k}: {f} != D6 {attendu}")

    for nom, grille in serveur.items():
        print(f"[D6] {nom} :")
        for k in sorted(GRILLE_D6):
            s = grille.get(k)
            attendu = GRILLE_D6[k]
            print(f"  {k:28s} serveur={s} attendu={attendu}")
            if s != attendu:
                erreurs.append(f"{nom} {k}: {s} != D6 {attendu}")
        # Prix à 0 interdit sur la grille D6 (bug D6 historique : pack absent => 0 silencieux).
        # Les services « sur devis » (fiscalite-reel, contrats-audit) sont hors grille D6.
        for k in sorted(GRILLE_D6):
            v = grille.get(k, -1)
            if v == 0:
                erreurs.append(f"{nom} {k}: prix 0 interdit")

    if erreurs:
        print(f"\n[D6] ECHEC : {len(erreurs)} écart(s) :")
        for e in erreurs:
            print(f"  - {e}")
        return 1
    print("\n[D6] OK : front, la grille serveur config/tarifs.php et la grille D6 sont parfaitement alignées.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
