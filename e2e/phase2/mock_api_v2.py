#!/usr/bin/env python3
"""Mock API Laravel v2 — phase 2 souscription FEDPAWA (port 8000).

Couvre : auth, souscription (formulaire générique), ContractDraft,
preview PDF, approve, paiement Momo (Campay), paiement virement
(init/preuve/status + validation admin simulée), OTP + signature,
email-link/payment-link/resume, dashboard espace client.

État persisté dans /tmp/mock_state.json (survit au redémarrage).
Actions de contrôle :
  rm /tmp/mock_state.json            → reset complet
  echo "valide" > /tmp/mock_admin_action.txt   → valider virement en attente
  echo "rejete" > /tmp/mock_admin_action.txt   → rejeter virement en attente
Le code OTP est écrit dans /tmp/mock_otp.txt (simule l'e-mail/SMS OTP).
"""
import json, os, re, time, hashlib, random
from http.server import BaseHTTPRequestHandler, HTTPServer

STATE_FILE = "/tmp/mock_state.json"
OTP_FILE = "/tmp/mock_otp.txt"
ADMIN_FILE = "/tmp/mock_admin_action.txt"

def load_state():
    try:
        return json.load(open(STATE_FILE))
    except Exception:
        return {"draft": None, "virement": None, "subscription_active": False,
                "created_at": time.time()}

def save_state(s):
    json.dump(s, open(STATE_FILE, "w"))

STATE = load_state()

def reset_state():
    global STATE
    STATE = {"draft": None, "virement": None, "subscription_active": False,
             "created_at": time.time()}
    save_state(STATE)

# ---------------------------------------------------------------- PDF minimal
def make_pdf(title="Contrat de domiciliation"):
    lines = [
        "CONTRAT DE DOMICILIATION COMMERCIALE",
        "",
        "Entre : FEDPAWA (domiciliataire)",
        "Et : le representant legal du souscripteur,",
        "",
        "Article 1 - Objet : mise a disposition d'une adresse",
        "de domiciliation commerciale et services associes.",
        "Article 2 - Duree : selon la periodicite souscrite.",
        "Article 3 - Obligations des parties.",
        "Article 4 - Dispositions financieres.",
        "Article 5 - Resolution des differends.",
        "",
        "Ce document constitue l'aperçu du contrat avant signature.",
    ]
    content = "BT /F1 12 Tf 50 750 Td 16 TL\n"
    for ln in lines:
        content += "(%s) Tj T*\n" % ln.replace("(", "[").replace(")", "]")
    content += "ET"
    objs = []
    objs.append("<< /Type /Catalog /Pages 2 0 R >>")
    objs.append("<< /Type /Pages /Kids [3 0 R] /Count 1 >>")
    objs.append("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] "
                "/Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>")
    objs.append("<< /Length %d >>\nstream\n%s\nendstream" % (len(content), content))
    objs.append("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>")
    out = "%PDF-1.4\n"
    offsets = []
    for i, o in enumerate(objs, 1):
        offsets.append(len(out.encode()))
        out += "%d 0 obj\n%s\nendobj\n" % (i, o)
    xref = len(out.encode())
    out += "xref\n0 %d\n0000000000 65535 f \n" % (len(objs) + 1)
    for off in offsets:
        out += "%010d 00000 n \n" % off
    out += "trailer\n<< /Size %d /Root 1 0 R >>\nstartxref\n%d\n%%%%EOF" % (
        len(objs) + 1, xref)
    return out.encode("latin-1", "replace")

PDF_BYTES = make_pdf()

def new_otp():
    otp = "".join(str(random.randint(0, 9)) for _ in range(6))
    open(OTP_FILE, "w").write(otp)
    return otp

def hash256():
    return hashlib.sha256(str(time.time()).encode()).hexdigest()

def default_contrat():
    return {
        "nom": "Entreprise Naive SARL", "denomination": "Entreprise Naive SARL",
        "formeJuridique": "SARL", "rccm": "RC/DLA/2026/B/1234",
        "niu": "M1234567890123", "secteur": "Commerce général",
        "description": "Test parcours", "civilite": "M.",
        "nomComplet": "Jean Naif", "representant": "Jean Naif",
        "fonction": "Gérant", "nationalite": "Camerounaise",
        "typePiece": "CNI", "numPiece": "123456789",
        "email": "jean.naif@fedpawa.test", "telephone": "+237 690 00 00 00",
        "adresse": "Rue 1.234, Yaoundé", "ville": "Yaoundé", "pays": "Cameroun",
        "periodicite": "mensuel", "options": [],
        "chkCgv": True, "chkCadre": True, "chkExactitude": True,
    }

INFOS_BANCAIRES = {
    "nom_titulaire": "FEDPAWA SARL",
    "numero_compte": "10011 00234 56789012345",
    "iban": None,
    "bic_swift": None,
    "nom_banque": "Afriland First Bank",
    "devise": "XAF",
}

def draft_payload():
    d = STATE.get("draft") or {}
    return {
        "status": "ok",
        "statut": d.get("statut", "DRAFT"),
        "current_step": d.get("current_step", "preview"),
        "signer_email": d.get("email", "jean.naif@fedpawa.test"),
        "payer_email": d.get("email", "jean.naif@fedpawa.test"),
        "payment_email": d.get("payment_email"),
        "flow_token": d.get("flow_token", "flow-" + str(d.get("id", 1))),
        "restoration_token": d.get("restoration_token", "rest-token-demo"),
        "pack": d.get("pack", "national-premium"),
        "prix": d.get("prix", 75000),
        "paiement_transaction_id": d.get("paiement_transaction_id"),
        "contrat_data": d.get("contrat_data", default_contrat()),
        "hash_brouillon": d.get("hash_brouillon", "hash-demo"),
        "step": 2,
        "savedAt": "2026-12-17T03:00:00Z",
    }

PRIX_PACKS = {
    # miroir lib/tarifs.ts + config/tarifs.php (source unique, aligné 2026-12-24 :
    # gamme nationale OFFICIELLE 25 000 / 45 000 / 75 000 FCFA — l'ancienne
    # grille 20 000/35 000/50 000 désynchronisait les recettes et les prix affichés)
    "national-essential": 25000, "national-business": 45000,
    "national-premium": 75000,
    "international-essential": 50000, "international-business": 110000,
    "international-premium": 175000,
    # autres services (phase 2 : paiement seul) — audit 2026-12-24 : la
    # grille couvre TOUTES les variantes des specs, sinon un pack « sur
    # devis » retombait silencieusement sur national-essential (25 000).
    "creation-standard": 100000,
    "fiscalite-simplifie": 35000,
    "fiscalite-reel": 0,        # sur devis : paiement différé
    "oapi-standard": 200000,
    "oapi-marque": 200000, "oapi-logo": 200000, "oapi-logiciel": 200000,
    "oapi-dessin": 200000, "oapi-brevet": 200000,
    "contrats-standard": 50000,
    "contrats-complexe": 150000,
    "contrats-audit": 0,        # sur devis
}

# Fallback pack par service (mandat 2026-12-24, bug « 0 FCFA ») : les
# services à prix fixe n'ont pas d'étape packs dans le formulaire générique.
PACK_PAR_SERVICE = {
    "creation-entreprise": "creation-standard",
    "conseil-fiscal": "fiscalite-simplifie",
    "oapi": "oapi-standard",
    "contrats": "contrats-standard",
}

def mois_periodicite(per):
    return {"mensuel": 1, "semestriel": 6, "annuel": 12}.get((per or "mensuel").lower(), 1)

def build_draft_from_submission(pl):
    """Construit le draft depuis le payload réellement soumis par le front.
    (correctif BUG-002 : l'aperçu doit refléter la saisie du client)"""
    fd = pl.get("formData") if isinstance(pl, dict) else None
    if not isinstance(fd, dict):
        fd = {k: v for k, v in (pl or {}).items()
              if isinstance(v, (str, bool, list, int, float))}
    cd = dict(default_contrat())
    for k, v in fd.items():
        if v is not None:
            cd[k] = v
    # Alias : le front envoie denomination/nomComplet, l'aperçu lit nom/representant
    if fd.get("denomination") and not fd.get("nom"):
        cd["nom"] = fd["denomination"]
    if fd.get("nomComplet") and not fd.get("representant"):
        cd["representant"] = fd["nomComplet"]
    pack = fd.get("pack") or fd.get("packCode") or fd.get("pack_code") \
        or PACK_PAR_SERVICE.get(pl.get("service") or "") or "national-essential"
    if pack not in PRIX_PACKS:
        pack = "national-essential"
    per = (fd.get("periodicite") or "mensuel").lower()
    prix_pack = PRIX_PACKS[pack] * mois_periodicite(per)
    STATE["draft"] = {
        "id": 1,
        "statut": "DRAFT",
        "current_step": "preview",
        "email": fd.get("email") or cd.get("email"),
        "pack": pack,
        "prix": prix_pack,
        "periodicite": per,
        "contrat_data": cd,
        "restoration_token": "rest-" + hash256()[:12],
        "flow_token": "flow-1",
    }
    save_state(STATE)

def ensure_draft():
    """Crée un draft par défaut si aucun n'existe (robustesse tests directs)."""
    if not STATE.get("draft"):
        STATE["draft"] = {
            "id": 1, "statut": "DRAFT", "current_step": "preview",
            "email": "jean.naif@fedpawa.test", "pack": "national-premium",
            "prix": 75000, "contrat_data": default_contrat(),
            "restoration_token": "rest-token-demo", "flow_token": "flow-1",
        }
        save_state(STATE)

class H(BaseHTTPRequestHandler):
    def _send(self, code, obj, ctype="application/json", raw=None):
        body = raw if raw is not None else json.dumps(obj).encode()
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Access-Control-Allow-Origin",
                         self.headers.get("Origin") or "http://127.0.0.1:3000")
        self.send_header("Access-Control-Allow-Credentials", "true")
        self.send_header("Access-Control-Allow-Headers",
                         "Authorization, Content-Type, X-Requested-With, Accept")
        self.send_header("Access-Control-Allow-Methods", "*")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        try:
            self.wfile.write(body)
        except Exception:
            pass

    def _body(self):
        ln = int(self.headers.get("Content-Length") or 0)
        return self.rfile.read(ln) if ln else b""

    def do_OPTIONS(self):
        self._send(200, {})

    def _consume(self, body):
        """POST /api/v1/souscription/payment-link/consume — facture 2.B.
        Renvoie pack/client/entreprise/état de paiement (mandat phase 2)."""
        ensure_draft()
        try:
            pl = json.loads(body or b"{}")
        except Exception:
            pl = {}
        attendu = (STATE.get("draft") or {}).get("payment_link_token")
        if not attendu or pl.get("token") != attendu:
            return self._send(410, {"error": "Lien invalide ou déjà utilisé."})
        d = STATE["draft"]
        cd = d.get("contrat_data") or {}
        cd_email = (d.get("payer_email") or d.get("email")
                    or cd.get("email") or "jean.naif@fedpawa.test")
        return self._send(200, {"status": "ok",
                                "draft_id": d["id"],
                                "flow_token": d.get("flow_token", "flow-1"),
                                "montant": d.get("prix", 75000),
                                "client_id": 4,
                                "client_email": cd_email,
                                "pack": d.get("pack", "national-essential"),
                                "client_nom": cd.get("nomComplet") or cd.get("representant") or cd.get("nom") or "",
                                "entreprise": cd.get("denomination") or cd.get("entreprise") or "",
                                "deja_paye": d.get("statut") in ("completed", "paid_awaiting_signature")
                                            or bool(d.get("paiement_transaction_id")),
                                "message": "Facture chargée"})

    # ------------------------------------------------------------------ GET
    def do_GET(self):
        p, _, qs = self.path.partition("?")
        if p == "/api/v1/admin/settings":
            return self._send(200, {
                "email_verification_enabled": STATE.get("email_verification", False),
                "payment_link_email_enabled": STATE.get("payment_link_email", False),
            })
        # Paramètres publics du site (mandat 2026-12-24) — parcours UX only
        if p == "/api/v1/settings":
            return self._send(200, {
                "email_verification_enabled": STATE.get("email_verification", False),
                "payment_link_email_enabled": STATE.get("payment_link_email", False),
            })
        if p == "/api/v1/auth/me":
            # Gate d'auth de la page de paiement : /tmp/mock_logged_out présent
            # -> session absente (recette de l'écran « Connexion requise »).
            if os.path.exists("/tmp/mock_logged_out"):
                return self._send(200, {"authenticated": False})
            # Rôle admin si le token e2e le porte (recette des gardes admin)
            role = "admin" if "admin" in (self.headers.get("Authorization") or "") else "client"
            return self._send(200, {"authenticated": True, "role": role,
                                    "name": "Jean Naif" if role == "client" else "Admin Test",
                                    "email": "jean.naif@fedpawa.test" if role == "client" else "admin.test@fedpawa.test",
                                    "email_verified": True})
        if p == "/api/v1/dashboard":
            if STATE.get("subscription_active"):
                return self._send(200, dash_sub_payload())
            return self._send(200, DASH_NEW)
        if p == "/api/v1/support/tickets":
            return self._send(200, [])
        if p == "/api/v1/contract-signing/my-contracts":
            contrats = []
            if STATE.get("subscription_active"):
                d = STATE.get("draft") or {}
                cd = d.get("contrat_data") or {}
                pack = d.get("pack", "national-essential")
                nom = cd.get("nomComplet") or cd.get("representant") or "Jean Naif"
                email = d.get("email") or cd.get("email") or "jean.naif@fedpawa.test"
                contrats = [{
                    "request_id": "req-dom-1",
                    "title": f"Contrat de domiciliation ({pack})",  # BUG-005
                    "status": "signed",
                    "signer_email": email,
                    "signer_name": nom,
                    "sender_email": "fedpawa@fedpawa.test",
                    "created_at": "2026-12-17T03:00:00Z",
                    "document_hash": "sha256-demo",
                    "signed_pdf_url": "/uploads/contrats/dom-1.pdf",
                }]
            return self._send(200, {"success": True, "contracts": contrats})
        if p == "/api/v1/factures":
            d = STATE.get("draft") or {}
            prix = d.get("prix", 75000)
            f = [{"id": 1, "numero": "FAC-2026-017", "montant": prix,  # BUG-004/005 : prix réel
                  "date": "2026-12-17", "statut": "payée"}] \
                if STATE.get("subscription_active") else []
            return self._send(200, {"success": True, "factures": f})
        if p == "/api/v1/courriers":
            c = [{"id": 1, "objet": "Courrier bancaire — BIC",
                  "expediteur": "Afriland First Bank",
                  "date_reception": "2026-12-17", "statut": "à réceptionner"}] \
                if STATE.get("subscription_active") else []
            return self._send(200, {"success": True, "courriers": c})
        if p.startswith("/api/v1/mail/thread"):
            return self._send(200, [])
        if p.startswith("/api/v1/publications"):
            # 1 publication de démo : vérifie le rendu des cartes
            # (partage social audit #28, médaillons, pagination)
            return self._send(200, {"data": [{
                "id": 1, "titre": "Publication de démonstration",
                "chapeau": "Contenu de test pour la recette E2E.",
                "type": "texte", "statut": "publie",
                "publie_le": "2026-12-20T09:00:00Z", "vues": 12,
            }], "last_page": 1, "current_page": 1})
        if p.startswith("/api/v1/notifications"):
            return self._send(200, {"nonLues": 0})
        if p == "/api/v1/souscription/draft/restore":
            ensure_draft()
            return self._send(200, {"status": "ok",
                                    "draft_id": STATE["draft"]["id"],
                                    "current_step": STATE["draft"]["current_step"]})
        m = re.match(r"^/api/v1/souscription/(\d+)$", p)
        if m:
            ensure_draft()
            d = STATE["draft"]
            # statut selon virement validé ou momo payé
            statut = d.get("statut", "DRAFT")
            return self._send(200, draft_payload())
        m = re.match(r"^/api/v1/souscription/(\d+)/preview$", p)
        if m:
            ensure_draft()
            return self._send(200, None, ctype="application/pdf", raw=PDF_BYTES)
        m = re.match(r"^/api/v1/souscription/(\d+)/paiement-virement/status$", p)
        if m:
            v = STATE.get("virement") or {}
            statut = v.get("statut", "en_attente") if v else "aucun"
            # Simulation validation admin via fichier de contrôle
            if statut == "en_attente" and os.path.exists(ADMIN_FILE):
                action = open(ADMIN_FILE).read().strip()
                if action in ("valide", "rejete"):
                    v["statut"] = action
                    if action == "valide":
                        d = STATE.get("draft") or {}
                        if d:
                            d["statut"] = "paid_awaiting_signature"
                            save_state(STATE)
                    else:
                        v["motif_rejet"] = "Preuve illisible"
                    save_state(STATE)
                    statut = v["statut"]
            return self._send(200, {"statut": statut,
                                    "preuve_path": v.get("preuve_path"),
                                    "motif_rejet": v.get("motif_rejet")})
        return self._send(200, {})

    # ----------------------------------------------------------------- PATCH
    def do_PATCH(self):
        body = self._body()
        p = self.path.split("?")[0]
        m = re.match(r"^/api/v1/souscription/(\d+)/step$", p)
        if m:
            ensure_draft()
            try:
                body = json.loads(body or b"{}")
            except Exception:
                body = {}
            STATE["draft"]["current_step"] = body.get("current_step", "preview")
            save_state(STATE)
            return self._send(200, {"status": "ok",
                                    "current_step": STATE["draft"]["current_step"]})
        return self._send(404, {"message": "Not found"})

    _last_body = b""

    def do_POST(self):
        body = self._body()
        H._last_body = body
        p = self.path.split("?")[0]
        ctype = (self.headers.get("Content-Type") or "")

        # Mandat 2026-12 : Paramètres du site (dashboard admin)
        # (corrigé 2026-12-24 : le corps est parsé en JSON AVANT les tests —
        # l'ancien isinstance(body, dict) sur des octets bruts ne persistait
        # jamais rien, la réponse se contentait d'échoyer l'état GET.)
        if p == "/api/v1/admin/settings":
            try:
                pl = json.loads(body or b"{}")
            except Exception:
                pl = {}
            if isinstance(pl, dict) and "email_verification_enabled" in pl:
                STATE["email_verification"] = bool(pl["email_verification_enabled"])
            if isinstance(pl, dict) and "payment_link_email_enabled" in pl:
                STATE["payment_link_email"] = bool(pl["payment_link_email_enabled"])
            if not (isinstance(pl, dict) and (
                "email_verification_enabled" in pl or "payment_link_email_enabled" in pl
            )):
                return self._send(422, {"error": "Aucun paramètre fourni."})
            save_state(STATE)
            return self._send(200, {"email_verification_enabled": STATE.get("email_verification", False),
                                    "payment_link_email_enabled": STATE.get("payment_link_email", False),
                                    "message": "Paramètres enregistrés."})
        if p == "/api/v1/auth/login":
            return self._send(200, {"token": "test-token-sanctum",
                                    "role": "client", "email_verified": True,
                                    "message": "Connecté"})
        if p == "/api/v1/auth/register":
            return self._send(200, {"token": "test-token-sanctum",
                                    "role": "client", "email_verified": True,
                                    "message": "Inscrit"})
        if p == "/api/v1/auth/logout" or p == "/api/v1/logout":
            return self._send(200, {"ok": True})
        if p == "/api/v1/souscription/upload":
            return self._send(200, {"ok": True, "path": "/uploads/e2e/test-fichier.pdf"})
        if p == "/__reset":
            reset_state()
            try:
                os.remove("/tmp/mock_mailbox.txt")
            except Exception:
                pass
            try:
                os.remove("/tmp/mock_admin_action.txt")
            except Exception:
                pass
            return self._send(200, {"ok": True, "reset": True})
        if p == "/api/v1/souscription":
            # soumission finale du FormulaireGenerique
            try:
                pl = json.loads(body or b"{}")
            except Exception:
                pl = {}
            try:  # trace du payload réel (audit)
                open("/tmp/mock_post_souscription.json", "wb").write(body or b"")
            except Exception:
                pass
            build_draft_from_submission(pl)
            return self._send(200, {"ok": True,
                                    "draft_id": STATE["draft"]["id"],
                                    "message": "Souscription enregistrée"})
        # Endpoints des 4 services sans contrat (phase 2 : paiement seul)
        if re.match(r"^/api/v1/souscription/(creation-entreprise|conseil-fiscal|oapi|contrats)$", p):
            try:
                pl = json.loads(body or b"{}")
            except Exception:
                pl = {}
            try:
                open("/tmp/mock_post_souscription.json", "wb").write(body or b"")
            except Exception:
                pass
            pl.setdefault("service", p.rsplit("/", 1)[1])
            build_draft_from_submission(pl)
            return self._send(200, {"ok": True,
                                    "draft_id": STATE["draft"]["id"],
                                    "message": "Souscription enregistrée"})
        if p == "/api/v1/souscription/draft":
            # Miroir de l'API réelle (createDraft) : le pack et la périodicité
            # du corps mettent à jour le dossier courant (bug « 0 FCFA » —
            # montant exact servi à la phase 2, pas le défaut hardcodé).
            try:
                pl = json.loads(body or b"{}")
            except Exception:
                pl = {}
            ensure_draft()
            d = STATE["draft"]
            pack = (pl.get("pack") or "").strip()
            if pack and pack in PRIX_PACKS:
                d["pack"] = pack
            elif pack:
                d["pack"] = "national-essential"
            d["periodicite"] = (pl.get("periodicite") or "mensuel").lower()
            d["prix"] = PRIX_PACKS.get(d.get("pack"), 25000) * mois_periodicite(d["periodicite"])
            if pl.get("email"):
                d["email"] = pl["email"]
            d.setdefault("id", 1)
            if not d.get("restoration_token"):
                d["restoration_token"] = "rest-" + hash256()[:12]
            save_state(STATE)
            return self._send(200, {"ok": True, "status": "draft_created",
                                    "draft_id": d["id"],
                                    "restoration_token": d["restoration_token"],
                                    "pack": d["pack"], "prix": d["prix"],
                                    "message": "Draft créé"})

        # Lien de paiement : consommer le jeton (sans auth, page dédiée)
        if p == "/api/v1/souscription/payment-link/consume":
            return self._consume(body)

        m = re.match(r"^/api/v1/souscription/(\d+)/(.+)$", p)
        if not m:
            return self._send(200, {"ok": True})
        action = m.group(2)

        if action == "approve":
            ensure_draft()
            STATE["draft"]["statut"] = STATE["draft"].get("statut") or "DRAFT"
            STATE["draft"]["hash_brouillon"] = "hash-" + hash256()[:12]
            save_state(STATE)
            return self._send(200, {"status": "ok", "statut": "approuve",
                                    "hash_brouillon": STATE["draft"]["hash_brouillon"],
                                    "message": "Contrat approuvé"})
        if action == "payment-email":
            # Mandat 2026-12-24 : réglage admin « lien de paiement par e-mail »
            # (DÉFAUT désactivé) — l'endpoint refuse l'envoi, parité API réelle.
            if not STATE.get("payment_link_email", False):
                return self._send(409, {
                    "code": "payment_link_email_disabled",
                    "error": "L'envoi du lien de paiement par e-mail est désactivé."
                             " Le paiement se fait directement sur votre page de souscription."})
            ensure_draft()
            try:
                pl = json.loads(body or b"{}")
            except Exception:
                pl = {}
            STATE["draft"]["payment_email"] = pl.get("email")
            pay_token = "paylink-" + hash256()[:16]
            STATE["draft"]["payment_link_token"] = pay_token
            save_state(STATE)
            # Simule l'e-mail de lien de paiement (sink local)
            open("/tmp/mock_mailbox.txt", "a").write(
                "[%s] Lien de paiement -> " % time.strftime("%H:%M:%S")
                + "http://127.0.0.1:3000/souscription-nouveau-flux/paiement/"
                + pay_token + "\n")
            return self._send(200, {"status": "ok", "email": pl.get("email"),
                                    "message": "Lien de paiement envoyé"})
        if action == "payment-link/consume":
            return self._consume(json.dumps({"token": (json.loads(body or b"{}") or {}).get("token", "")} if True else {}))
        if action == "pay":
            # Campay Mobile Money — confirmation synchrone (mode démo test)
            # NB : le front envoie {phone, operator} (flux intégré) OU
            # {telephone, operateur} (page paiement/[token]) — on accepte les deux.
            ensure_draft()
            try:
                pl = json.loads(body or b"{}")
            except Exception:
                pl = {}
            phone = pl.get("phone") or pl.get("telephone")
            operator = pl.get("operator") or pl.get("operateur")
            if not phone:
                return self._send(422, {"message": "Numéro requis",
                                        "errors": {"phone": ["requis"]}})
            if not operator:
                # L'opérateur est déduit du numéro côté front ; si absent,
                # on le devine ici (MoMo MTN/Orange — parité front).
                digits = re.sub(r"\D", "", phone)
                local = digits[3:] if digits.startswith("237") else digits
                operator = "MTN" if local[:2] in ("67", "68") else "Orange"
                pl["operateur"] = operator
            tx = "TX-" + hash256()[:10].upper()
            d = STATE["draft"]
            d["paiement_transaction_id"] = tx
            d["statut"] = "paid_awaiting_signature"
            save_state(STATE)
            return self._send(200, {"status": "payment_completed",
                                    "statut": "paid_awaiting_signature",
                                    "transaction_id": tx,
                                    "montant": d.get("prix", 75000),
                                    "message": "Paiement confirmé"})
        if action == "paiement-virement/init":
            ensure_draft()
            try:
                pl = json.loads(body or b"{}")
            except Exception:
                pl = {}
            STATE["virement"] = {"id": 42, "statut": "en_attente", "preuve": None}
            save_state(STATE)
            return self._send(200, {"status": "ok", "paiement_id": 42,
                                    "infos_bancaires": INFOS_BANCAIRES,
                                    "montant": STATE["draft"].get("prix", 70000),
                                    "message": "Virement initialisé"})
        if action == "paiement-virement/preuve":
            # multipart : on enregistre juste la réception
            v = STATE.get("virement") or {"id": 42, "statut": "en_attente"}
            v["statut"] = "en_attente"
            v["preuve_path"] = "/uploads/virements/preuve-demo.pdf"
            STATE["virement"] = v
            save_state(STATE)
            return self._send(200, {"status": "ok", "paiement_id": 42,
                                    "preuve_path": v["preuve_path"],
                                    "message": "Preuve reçue, en attente de validation"})
        if action == "request-otp":
            # Route supprimée du produit (plus d'OTP de signature).
            return self._send(410, {"error": "Plus d'OTP : signature directe."})

        if action == "sign":
            ensure_draft()
            try:
                pl = json.loads(body or b"{}")
            except Exception:
                pl = {}
            # Mandat 2026-12-21 : plus d'OTP de signature (le champ est
            # ignoré s'il est envoyé) — le canevas suffit.
            if not pl.get("signature_image"):
                return self._send(422, {"message": "Signature manquante."})
            d = STATE["draft"]
            h = "sha256-" + hash256()
            d["statut"] = "completed"
            d["hash_sha256"] = h
            save_state(STATE)
            # Activation de l'abonnement (événement backend de réception)
            STATE["subscription_active"] = True
            save_state(STATE)
            return self._send(200, {"status": "signed_completed",
                                    "statut": "completed",
                                    "hash_sha256": h,
                                    "message": "Contrat signé, dossier activé"})
        if action == "email-link":
            ensure_draft()
            try:
                pl = json.loads(body or b"{}")
            except Exception:
                pl = {}
            if pl.get("email"):
                STATE["draft"]["email"] = pl["email"]
                save_state(STATE)
            return self._send(200, {"status": "ok",
                                    "flow_token": "flow-" + hash256()[:8],
                                    "draft_id": STATE["draft"]["id"],
                                    "signature_link": "/souscription/signature-paiement?token=rest-demo",
                                    "message": "Lien de signature envoyé"})
        if action == "payment-link":
            return self._send(200, {"status": "ok",
                                    "payment_link": "/souscription-nouveau-flux/paiement/demo",
                                    "message": "Lien de paiement envoyé"})
        if action == "resume":
            return self._send(200, {"status": "ok", "transaction_id": "TX-RESUME",
                                    "montant": 70000, "message": "Reprise générée"})
        return self._send(200, {"ok": True})

DASH_NEW = {
    "client": {"id": 1, "nom": "Jean Naif", "email": "jean.naif@fedpawa.test"},
    "subscription": None,
    "factures": [], "contrats": [], "courriers": [],
    "kyc": None, "pastSubscriptions": [],
}
def dash_sub_payload():
    """BUG-004 : le dashboard reflète la souscription RÉELLE (pack/prix du draft)
    au lieu de la fixture hardcodée national-premium/70000."""
    d = STATE.get("draft") or {}
    pack = d.get("pack", "national-essential")
    prix = d.get("prix", 25000)
    cd = d.get("contrat_data") or {}
    fact = {"id": 1, "numero": "FAC-2026-017", "montant": prix,
            "date": "2026-12-17", "statut": "payée"}
    return {
        "client": {"id": 1, "nom": cd.get("nomComplet", "Jean Naif"),
                   "email": cd.get("email", "jean.naif@fedpawa.test"),
                   "entreprise": cd.get("denomination", cd.get("nom", "Entreprise Naive SARL")),
                   "telephone": cd.get("telephone", "+237 690 00 00 00")},
        "subscription": {"id": 9, "pack": pack, "prix": prix,
                         "date_debut": "2026-12-17", "date_fin": "2027-01-16",
                         "statut": "actif"},
        "factures": [fact],
        "contrats": [{"id": 1, "type": "Domiciliation", "date_signature": "2026-12-17"}],
        "courriers": [{"id": 1, "date_reception": "2026-12-17", "statut": "à réceptionner"}],
        "kyc": {"id": 1, "statuts": "en_attente", "date_soumission": "2026-12-17"},
        "pastSubscriptions": [],
    }

DASH_SUB = {
    "client": {"id": 1, "nom": "Jean Naif", "email": "jean.naif@fedpawa.test",
               "entreprise": "Entreprise Naive SARL", "telephone": "+237 690 00 00 00"},
    "subscription": {"id": 9, "pack": "national-premium", "prix": 70000,
                     "date_debut": "2026-12-17", "date_fin": "2027-01-16",
                     "statut": "actif"},
    "factures": [{"id": 1, "numero": "FAC-2026-017", "montant": 70000,
                  "date": "2026-12-17", "statut": "payée"}],
    "contrats": [{"id": 1, "type": "Domiciliation", "date_signature": "2026-12-17"}],
    "courriers": [{"id": 1, "date_reception": "2026-12-17", "statut": "à réceptionner"}],
    "kyc": {"id": 1, "statuts": "en_attente", "date_soumission": "2026-12-17"},
    "pastSubscriptions": [],
}

if __name__ == "__main__":
    HTTPServer(("127.0.0.1", 8000), H).serve_forever()
