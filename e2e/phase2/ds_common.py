#!/usr/bin/env python3
"""Module commun dual-end-sharking phase 2 — persona naïf (Phase A).
Fournit : reset backend, navigateur avec capture console/réseau,
sauvegarde d'evidence (screenshots + logs)."""
import json, os, subprocess, time, datetime

BASE = "http://127.0.0.1:3000"
API = "http://127.0.0.1:8000"
EV = "/home/z/my-project/work/ds-phase2/evidence"
JOURNAL = "/home/z/my-project/work/ds-phase2/journal.md"
BUGS = "/home/z/my-project/work/ds-phase2/bugs.md"
REPLAY = "/home/z/my-project/work/ds-phase2/replay.md"

os.makedirs(EV, exist_ok=True)

def now():
    return datetime.datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S UTC")

def journal(it, act, titre, action, verbatim, interpretation, expected,
            evidence, divergence="non", bug=None):
    d = divergence if bug is None else f"OUI → {bug}"
    entry = f"""
## {it}/{act} — {titre}
- **Horodatage** : {now()}
- **Action** : {action}
- **Verbatim** : {verbatim}
- **Interprétation** : {interpretation}
- **Expected** : {expected}
- **Evidence** : {evidence}
- **Divergence** : {d}
"""
    with open(JOURNAL, "a") as f:
        f.write(entry)
    print(f"[journal] {it}/{act} {titre} — divergence: {d}")

def bug_register(bid, titre, gravite, couche, decouvert, symptome, impact,
                 reproduction, statut="OUVERT"):
    entry = f"""
## {bid} — {titre}
- **Gravité** : {gravite}
- **Couche** : {couche}
- **Découvert** : {decouvert}
- **Symptôme** : {symptome}
- **Impact utilisateur** : {impact}
- **Reproduction** : {reproduction}
- **Statut** : {statut}
"""
    with open(BUGS, "a") as f:
        f.write(entry)
    print(f"[bug] {bid} {titre} ({gravite}/{couche}) {statut}")

def bug_update_status(bid, new_status, ref):
    txt = open(BUGS).read()
    # update the first occurrence of that bug's status line after its header
    import re
    m = re.search(rf"(## {bid} — .*?- \*\*Statut\*\* : )([A-Z_àé() ]+)", txt, re.S)
    if m:
        txt = txt[:m.start(2)] + new_status + txt[m.end(2):]
        open(BUGS, "w").write(txt)
        print(f"[bug] {bid} → {new_status} ({ref})")

def reset_backend():
    subprocess.run(["curl", "-s", "-X", "POST", API + "/__reset"],
                   capture_output=True)
    for f in ("/tmp/mock_otp.txt", "/tmp/mock_admin_action.txt"):
        if os.path.exists(f):
            os.remove(f)
    print("[reset] backend réinitialisé")

def shot(page, name):
    path = os.path.join(EV, name + ".png")
    page.screenshot(path=path, full_page=False)
    print(f"[shot] {path}")
    return path

def dump_console_net(page, name):
    """Écrit console + network capturés dans un fichier evidence."""
    ctx = page.context
    lines = []
    for c in getattr(page, "_ds_console", []):
        lines.append("CONSOLE[" + c[0] + "] " + c[1][:400])
    for n in getattr(page, "_ds_net", []):
        lines.append("NET %s %s -> %s (%d ms)" % (n[0], n[1], n[2], n[3]))
    path = os.path.join(EV, name + ".txt")
    open(path, "w").write("\n".join(lines) or "(vide)")
    print(f"[evidence] {path} ({len(lines)} lignes)")
    return path

def attach(page):
    """Branche les listeners console/network sur la page."""
    page._ds_console = []
    page._ds_net = []
    page.on("console", lambda m: page._ds_console.append(
        (m.type, m.text)) if len(page._ds_console) < 400 else None)
    def on_resp(r):
        try:
            page._ds_net.append((r.request.method, r.url.split("?")[0],
                                 r.status, 0))
        except Exception:
            pass
    page.on("response", on_resp)

def new_page(pw, headless=True):
    browser = pw.chromium.launch(headless=headless)
    ctx = browser.new_context(viewport={"width": 1366, "height": 900},
                              locale="fr-FR")
    page = ctx.new_page()
    attach(page)
    page._browser = browser
    return page

def curl_json(method, path, body=None):
    cmd = ["curl", "-s", "-X", method, API + path]
    if body is not None:
        cmd += ["-H", "Content-Type: application/json", "-d", json.dumps(body)]
    out = subprocess.run(cmd, capture_output=True, text=True).stdout
    try:
        return json.loads(out)
    except Exception:
        return out
