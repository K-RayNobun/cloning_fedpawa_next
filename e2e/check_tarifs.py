#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Test de cohérence TARIFS — garantit que tout le site consomme la source unique
lib/tarifs.ts et que les prix affichés correspondent au catalogue officiel
(PROJECT FEDPAWA.docx). Complète check_prix.py (grille domiciliation backend).

Usage (depuis la racine du dépôt front) :
  python3 e2e/check_tarifs.py [--api /chemin/vers/fedpawa-api]
"""

import argparse
import json
import re
import sys
from pathlib import Path

# Catalogue officiel (PROJECT FEDPAWA.docx, 2026-12)
ATTENDU = {
    "packs": {
        "national-essential": 25000,
        "national-business": 45000,
        "national-premium": 75000,
        "international-essential": 50000,
        "international-business": 110000,
        "international-premium": 175000,
    },
    "creation-standard": 100000,
    "fiscalite-simplifie": 35000,
    "fiscalite-reel": 0,
    "oapi-standard": 200000,
    "contrats-standard": 50000,
    "contrats-complexe": 150000,
    "contrats-audit": 0,
}

# Chaînes de prix interdites (anciennes valeurs inventées)
INTERDITS = [
    ("components/souscription-domiciliation/plans.ts", ["70000", "20000", "35000"]),
    ("components/tunnel-souscription/plans.ts", ["70000", "20000", "35000"]),
    ("components/espace-client/Component.tsx", ["70000", "20000", "35000", "price: 50000,", "price: 150000,", "price: 400000,",]),
    ("content/services.js", ["70000", "150000", "400000", "45 000", "95 000", "20 000"]),
]

# Chaînes attendues (prix réels affichés)
ATTENDUS_TEXTE = {
    "lib/i18n/pages/domiciliation.ts": ['pack1Price: "25 000 FCFA HT"', 'pack2Price: "45 000 FCFA HT"', 'pack3Price: "75 000 FCFA HT"'],
    "content/services.js": ['Dès 25 000 FCFA/mois', 'Dès 100 000 FCFA', 'Dès 200 000 FCFA', 'Dès 50 000 FCFA'],
    "components/seo/jsonld.tsx": ['Dès 25 000 FCFA/mois HT'],
    "app/(site)/page.tsx": ['FCFA 25,000 - FCFA 175,000'],
}


def main() -> int:
    parseur = argparse.ArgumentParser()
    parseur.add_argument("--api", default=None)
    args = parseur.parse_args()
    racine = Path(__file__).resolve().parent.parent
    api_dir = Path(
        args.api
        or __import__("os").environ.get("FEDPAWA_API_DIR")
        or (racine.parent / "fedpawa-api")
    )

    erreurs = []

    # 1. Source unique front : lib/tarifs.ts contient les bons montants.
    tarifs_ts = (racine / "lib/tarifs.ts").read_text(encoding="utf-8")
    for pid, prix in ATTENDU["packs"].items():
        m = re.search(rf'id: "{pid}", label: "[^"]+", prixFCFA: (\d+)', tarifs_ts)
        if not m or int(m.group(1)) != prix:
            erreurs.append(f"lib/tarifs.ts {pid}: {m.group(1) if m else 'absent'} != {prix}")
    for code, prix in ATTENDU.items():
        if code == "packs":
            continue
        # oapi-standard est déclaré via min: (pas de prixFCFA)
        motif = rf'"oapi-standard",\s*\n\s*min: (\d+)' if code == "oapi-standard" else rf'{code}[\s\S]{{0,200}}?prixFCFA: (\d+)'
        m = re.search(motif, tarifs_ts)
        if not m or int(m.group(1)) != prix:
            erreurs.append(f"lib/tarifs.ts {code}: {m.group(1) if m else 'absent'} != {prix}")

    # 2. Specs JSON alignés.
    specs_dir = racine / "components/souscription-generique/specs"
    spec_dom = json.loads((specs_dir / "domiciliation.json").read_text(encoding="utf-8"))
    for g in spec_dom.get("gammes", []):
        for p in g.get("packs", []):
            if p["id"] in ATTENDU["packs"] and p["priceFCFA"] != ATTENDU["packs"][p["id"]]:
                erreurs.append(f"specs/domiciliation.json {p['id']}: {p['priceFCFA']}")
    for pid, detail in spec_dom.get("packDetails", {}).items():
        if pid in ATTENDU["packs"] and detail.get("priceFCFA") != ATTENDU["packs"][pid]:
            erreurs.append(f"specs/domiciliation.json packDetails {pid}: {detail.get('priceFCFA')}")

    spec_cf = json.loads((specs_dir / "conseil-fiscal.json").read_text(encoding="utf-8"))
    ids_cf = [p["id"] for g in spec_cf.get("gammes", []) for p in g.get("packs", [])]
    if set(ids_cf) != {"fiscalite-simplifie", "fiscalite-reel"}:
        erreurs.append(f"specs/conseil-fiscal.json packs inattendus : {ids_cf}")
    for p in spec_cf.get("packDetails", {}).values():
        if p["id"] == "fiscalite-simplifie" and p["priceFCFA"] != 35000:
            erreurs.append(f"specs/conseil-fiscal.json fiscalite-simplifie: {p['priceFCFA']}")

    for nom, code in [("contrats", "contrats-standard"), ("creation-entreprise", "creation-standard"), ("oapi", "oapi-standard")]:
        spec = json.loads((specs_dir / f"{nom}.json").read_text(encoding="utf-8"))
        if spec.get("packCode") != code:
            erreurs.append(f"specs/{nom}.json packCode: {spec.get('packCode')} != {code}")

    # 3. Aucun prix interdit résiduel.
    for chemin_rel, motifs in INTERDITS:
        texte = (racine / chemin_rel).read_text(encoding="utf-8")
        for motif in motifs:
            if motif in texte:
                erreurs.append(f"{chemin_rel} : prix interdit résiduel « {motif} »")

    # 4. Chaînes de prix attendues présentes.
    for chemin_rel, chaines in ATTENDUS_TEXTE.items():
        texte = (racine / chemin_rel).read_text(encoding="utf-8")
        for chaine in chaines:
            if chaine not in texte:
                erreurs.append(f"{chemin_rel} : chaîne attendue absente « {chaine} »")

    # 5. Miroir backend config/tarifs.php (si disponible).
    cfg = api_dir / "config/tarifs.php"
    if cfg.exists():
        texte = cfg.read_text(encoding="utf-8")
        for pid, prix in ATTENDU["packs"].items():
            m = re.search(rf"'{pid}'\s*=>\s*(\d+)", texte)
            if not m or int(m.group(1)) != prix:
                erreurs.append(f"config/tarifs.php {pid}: {m.group(1) if m else 'absent'} != {prix}")
        for code, prix in ATTENDU.items():
            if code == "packs":
                continue
            m = re.search(rf"'{code}'\s*=>\s*(\d+)", texte)
            if not m or int(m.group(1)) != prix:
                erreurs.append(f"config/tarifs.php {code}: {m.group(1) if m else 'absent'} != {prix}")
    else:
        print("[TARIFS] AVERTISSEMENT : config/tarifs.php introuvable (backend non aligné ?)")

    if erreurs:
        print(f"\n[TARIFS] ECHEC : {len(erreurs)} écart(s) :")
        for e in erreurs:
            print(f"  - {e}")
        return 1
    print("[TARIFS] OK : lib/tarifs.ts, specs JSON, contenus, i18n et backend alignés sur le catalogue officiel.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
