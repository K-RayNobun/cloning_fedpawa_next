#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Sink SMTP :8090 — intercepteur d'e-mails de test pour la mission fusion FEDPAWA.

Rôle (reconstruction conforme aux réponses B.1-B.4 de l'agent gemini_on_test) :
  1. Sert de serveur SMTP local : Laravel doit être configuré avec
     MAIL_MAILER=smtp / MAIL_HOST=127.0.0.1 / MAIL_PORT=8090 / MAIL_ENCRYPTION=null
     et identifiants factices. Aucun mail ne sort réellement de la machine.
  2. Réécrit les liens de production contenus dans les mails :
     https://www.fedpawa.com/...  ->  http://127.0.0.1:3000/...
     (même origine exacte que le front `next start` : cookies/session OK).
     La signature Laravel des routes signées couvre chemin + paramètres,
     PAS le host : la réécriture du domaine préserve donc la validité du lien
     (réponse N.9 de l'agent). Premier point de contrôle du test e-mail :
     si un lien réécrit est refusé, repli = mapping hosts local
     `127.0.0.1 www.fedpawa.com` plutôt que réécriture.
  3. Expose les mails capturés en HTTP (JSON) sur le MÊME port :8090
     (multiplexage par sniff de la première ligne : GET/POST/HEAD = HTTP,
     sinon conversation SMTP). Playwright interroge :
       GET /             -> liste des mails (id, from, to, subject, date)
       GET /latest       -> dernier mail complet (html/texte réécrits)
       GET /mail/{id}    -> mail complet
       GET /links        -> tous les liens réécrits trouvés, du plus récent
       GET /health       -> {"ok": true}

Lancement :
  python3 mail_sink.py [--port 8090] [--rewrite http://127.0.0.1:3000]
                       [--domain www.fedpawa.com] [--artifacts e2e/artifacts]

Chaque mail capturé est aussi écrit en .eml + .json dans le dossier artifacts
(gitigné) pour débogage manuel.
"""

import argparse
import asyncio
import email
import email.utils
import json
import re
import sys
import time
from email.header import decode_header, make_header
from pathlib import Path
from urllib.parse import unquote

MAX_SIZE = 25 * 1024 * 1024  # garde-fou 25 Mo
SMTP_TIMEOUT = 60
HTTP_TIMEOUT = 10


class SinkState:
    """État partagé du sink : mails capturés (dans l'ordre de réception)."""

    def __init__(self, artifacts: Path, domain: str, rewrite: str, api: str = "http://127.0.0.1:8000"):
        self.mails = []
        self.counter = 0
        self.artifacts = artifacts
        self.domain = domain
        self.rewrite = rewrite
        self.api = api

    def rewrite_links(self, body: str):
        """Réécrit https://{domain}/... -> origine locale, route-aware (BUG-009).

        En production, le serveur route :
          /payment/* et /api/*  -> Laravel (page Blade de paiement, endpoints)
          tout le reste          -> Next.js (front)
        Le sink miroir doit réécrire vers la MEME origine que la route cible,
        sinon tout lien de paiement e-mail atterrissait sur le front Next qui
        n'a pas de route /payment -> 404 en recette.
        """
        motif = re.compile(rf"(https?://{re.escape(self.domain)}/[^\s\"'<>)]+)")
        liens = []

        def remp(m):
            url = unquote(m.group(1))
            chemin = url.split(self.domain, 1)[1]
            # BUG-009 : réécriture route-aware /payment/* et /api/* -> API Laravel
            if chemin.startswith("/payment/") or chemin.startswith("/api/"):
                cible = self.api + chemin
            else:
                cible = self.rewrite + chemin
            liens.append(cible)
            return cible

        corps = motif.sub(remp, body)
        return corps, liens

    @staticmethod
    def _dec(part) -> str:
        try:
            charge = part.get_payload(decode=True) or b""
            charset = part.get_content_charset() or "utf-8"
            return charge.decode(charset, errors="replace")
        except Exception:
            return ""

    def store(self, from_addr, rcpt_addrs, data: bytes):
        self.counter += 1
        mid = self.counter
        try:
            msg = email.message_from_bytes(data)
            sujet = str(make_header(decode_header(msg.get("Subject", ""))))
            exp = msg.get("From", from_addr)
            date = msg.get("Date", email.utils.formatdate())
        except Exception:
            msg = None
            sujet = "(indecodable)"
            exp = from_addr
            date = email.utils.formatdate()

        html, texte = "", ""
        if msg is not None and msg.is_multipart():
            for part in msg.walk():
                ctype = part.get_content_type()
                if ctype == "text/html" and not html:
                    html = self._dec(part)
                elif ctype == "text/plain" and not texte:
                    texte = self._dec(part)
        elif msg is not None:
            contenu = self._dec(msg)
            if "<html" in contenu.lower() or "<a " in contenu.lower():
                html = contenu
            else:
                texte = contenu

        liens = []
        if html:
            html, l1 = self.rewrite_links(html)
            liens += l1
        if texte:
            texte, l2 = self.rewrite_links(texte)
            liens += l2
        # Seconde passe sur le corps brut : couvre les liens non décodés
        # (encodages MIME partiels, entités HTML).
        brut, l3 = self.rewrite_links(data.decode("utf-8", errors="replace"))
        liens += l3
        liens = list(dict.fromkeys(liens))

        mail = {
            "id": mid,
            "from": exp,
            "to": ", ".join(rcpt_addrs),
            "subject": sujet,
            "date": date,
            "received_at": time.time(),
            "html": html,
            "text": texte,
            "rewritten_links": liens,
            "raw_len": len(data),
        }
        self.mails.append(mail)
        try:
            self.artifacts.mkdir(parents=True, exist_ok=True)
            (self.artifacts / f"mail_{mid:04d}.eml").write_bytes(data)
            (self.artifacts / f"mail_{mid:04d}.json").write_text(
                json.dumps(mail, ensure_ascii=False, indent=2), encoding="utf-8"
            )
        except OSError:
            pass
        print(f"[sink] mail #{mid} capture : exp={exp} dest={rcpt_addrs} sujet={sujet!r} liens={len(liens)}", flush=True)
        return mid


# ---------------------------- Conversation SMTP ----------------------------

async def handle_smtp(reader, writer, state: SinkState, premier_octet: bytes = None):
    def rep(line: str):
        writer.write((line + "\r\n").encode())

    rep("220 fedpawa-e2e-sink SMTP ready")
    await writer.drain()
    exp = "inconnu"
    rcpts = []
    try:
        while True:
            if premier_octet is not None:
                ligne_bytes = premier_octet + (await asyncio.wait_for(reader.readline(), SMTP_TIMEOUT))
                premier_octet = None
            else:
                ligne_bytes = await asyncio.wait_for(reader.readline(), SMTP_TIMEOUT)
            if not ligne_bytes:
                break
            cmd = ligne_bytes.decode("utf-8", errors="replace").strip()
            haut = cmd.upper()
            if haut.startswith(("EHLO", "HELO")):
                rep("250-fedpawa-e2e-sink")
                rep("250-SIZE 26214400")
                rep("250 OK")
            elif haut.startswith("MAIL FROM"):
                exp = cmd.split(":", 1)[1].strip(" <>") if ":" in cmd else "inconnu"
                rep("250 OK")
            elif haut.startswith("RCPT TO"):
                rcpts.append(cmd.split(":", 1)[1].strip(" <>") if ":" in cmd else "?")
                rep("250 OK")
            elif haut.startswith("DATA"):
                rep("354 End data with <CR><LF>.<CR><LF>")
                await writer.drain()
                brut = bytearray()
                while True:
                    l = await asyncio.wait_for(reader.readline(), SMTP_TIMEOUT)
                    if not l:
                        break
                    brut.extend(l)
                    if l.rstrip() == b".":
                        break
                if len(brut) > MAX_SIZE:
                    brut = brut[:MAX_SIZE]
                state.store(exp, rcpts, bytes(brut))
                rcpts = []
                rep("250 OK: capturee")
            elif haut.startswith("RSET"):
                rcpts = []
                exp = "inconnu"
                rep("250 OK")
            elif haut.startswith("NOOP"):
                rep("250 OK")
            elif haut.startswith("QUIT"):
                rep("221 Bye")
                break
            else:
                rep("250 OK (ignoree)")
            await writer.drain()
    except (asyncio.TimeoutError, ConnectionError):
        pass
    finally:
        try:
            writer.close()
        except Exception:
            pass


# ---------------------------- Réponse HTTP ----------------------------

async def handle_http(reader, writer, state: SinkState, premiere_ligne: str):
    try:
        while True:
            l = await asyncio.wait_for(reader.readline(), HTTP_TIMEOUT)
            if l in (b"\r\n", b"\n", b""):
                break
        corps, code = None, 200
        chemin = premiere_ligne.split(" ")[1] if len(premiere_ligne.split(" ")) > 1 else "/"
        if chemin.startswith("/health"):
            corps = json.dumps({"ok": True, "mails": len(state.mails)})
        elif chemin.startswith("/latest"):
            m = state.mails[-1] if state.mails else None
            corps = json.dumps(m or {"erreur": "aucun mail capture"}, ensure_ascii=False)
        elif chemin.startswith("/links"):
            liens = [{"mail": m["id"], "url": lien} for m in reversed(state.mails) for lien in m["rewritten_links"]]
            corps = json.dumps(liens, ensure_ascii=False)
        elif chemin.startswith("/mail/"):
            try:
                mid = int(chemin.split("/")[-1])
                m = next((x for x in state.mails if x["id"] == mid), None)
            except ValueError:
                m = None
            corps = json.dumps(m or {"erreur": "mail inconnu"}, ensure_ascii=False)
        else:
            corps = json.dumps([
                {"id": m["id"], "from": m["from"], "to": m["to"], "subject": m["subject"], "date": m["date"], "liens": len(m["rewritten_links"])}
                for m in state.mails
            ], ensure_ascii=False)
        reponse = (
            "HTTP/1.1 200 OK\r\nContent-Type: application/json; charset=utf-8\r\n"
            f"Content-Length: {len(corps.encode('utf-8'))}\r\nConnection: close\r\n\r\n{corps}"
            if code == 200
            else "HTTP/1.1 404 Not Found\r\n\r\n"
        )
        writer.write(reponse.encode("utf-8"))
        await writer.drain()
    except (asyncio.TimeoutError, ConnectionError):
        pass
    finally:
        try:
            writer.close()
        except Exception:
            pass


async def multiplexer(reader, writer, state: SinkState):
    """
    Détection du protocole par fenêtre d'attente courte.

    Un client SMTP (Laravel) se connecte et ATTEND la bannière 220 avant
    d'émettre : impossible de « lire une première ligne » pour décider.
    Principe : si une requête arrive dans les 500 ms, c'est un client HTTP
    (GET/POST...) ; sinon on parle SMTP (bannière envoyée). Fiable : smtplib
    comme Symfony Mailer n'émettent jamais d'octet avant le 220.
    """
    try:
        premier = await asyncio.wait_for(reader.readline(), 0.5)
    except asyncio.TimeoutError:
        await handle_smtp(reader, writer, state, None)
        return
    except ConnectionError:
        writer.close()
        return
    if not premier:
        writer.close()
        return
    debut = premier.decode("utf-8", errors="replace").strip()
    if debut.startswith(("GET ", "POST ", "HEAD ", "PUT ", "DELETE ")):
        await handle_http(reader, writer, state, debut)
    else:
        # SMTP : la première ligne (EHLO...) a déjà été consommée.
        await handle_smtp(reader, writer, state, premier)


async def main():
    parseur = argparse.ArgumentParser(description="Sink SMTP + HTTP JSON :8090 (mission fusion FEDPAWA)")
    parseur.add_argument("--port", type=int, default=8090)
    parseur.add_argument("--rewrite", default="http://127.0.0.1:3000", help="origine exacte du front next start")
    parseur.add_argument("--api", default="http://127.0.0.1:8000", help="origine de l'API Laravel (routes /payment/*, /api/* — BUG-009)")
    parseur.add_argument("--domain", default="www.fedpawa.com", help="domaine de production à réécrire")
    parseur.add_argument("--artifacts", default="e2e/artifacts", help="dossier d'archivage des .eml (gitigné)")
    args = parseur.parse_args()

    etat = SinkState(Path(args.artifacts), args.domain, args.rewrite, args.api)

    serveur = await asyncio.start_server(lambda r, w: multiplexer(r, w, etat), "127.0.0.1", args.port)
    print(f"[sink] ecoute sur 127.0.0.1:{args.port} — SMTP (Laravel) et HTTP JSON (Playwright) multiplexes", flush=True)
    print(f"[sink] reecriture {args.domain} -> {args.rewrite} ; artefacts : {args.artifacts}", flush=True)
    async with serveur:
        await serveur.serve_forever()


if __name__ == "__main__":
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        sys.exit(0)
