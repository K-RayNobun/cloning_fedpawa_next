"use client";

// Capture d'e-mail newsletter dans le footer (audit #30 : aucune capture
// newsletter sur le site public hors contact). Le site public n'a pas
// d'endpoint dédié : l'inscription est transmise à POST /api/v1/contact
// (sujet « Newsletter ») — même canal que le formulaire de contact, la
// demande arrive dans la boîte de réception de l'équipe avec l'e-mail du
// lecteur. Honeypot « site » identique au formulaire de contact.

import { useState } from "react";
import { apiPost, ApiError } from "@/lib/api";
import { Icon } from "./icons";

export default function NewsletterForm({ locale = "fr" }: { locale?: string }) {
  const [email, setEmail] = useState("");
  const [site, setSite] = useState(""); // honeypot
  const [state, setState] = useState<"idle" | "sending" | "ok" | "error">("idle");
  const [msg, setMsg] = useState("");

  const t = {
    title: locale === "en" ? "Newsletter" : "Newsletter",
    intro:
      locale === "en"
        ? "One short e-mail per month: official news, legal deadlines and practical guides."
        : "Un e-mail court par mois : actualités officielles, échéances légales et guides pratiques.",
    placeholder: locale === "en" ? "your@company.com" : "vous@entreprise.com",
    cta: locale === "en" ? "Subscribe" : "S'inscrire",
    sending: locale === "en" ? "Sending…" : "Envoi…",
    ok:
      locale === "en"
        ? "You are subscribed. See you in your inbox!"
        : "Inscription confirmée. À bientôt dans votre boîte mail !",
    errRequired: locale === "en" ? "Please enter your e-mail." : "Veuillez saisir votre e-mail.",
    errConn:
      locale === "en"
        ? "Unable to subscribe right now. Please try again later."
        : "Impossible de s'inscrire pour le moment. Réessayez plus tard.",
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setState("error");
      setMsg(t.errRequired);
      return;
    }
    setState("sending");
    setMsg("");
    try {
      await apiPost("/api/v1/contact", {
        nom: "Inscription newsletter (site public)",
        email: email.trim(),
        telephone: "",
        sujet: "Newsletter — inscription",
        message:
          "Lecture du site qui demande la réception de la newsletter FEDPAWA (un e-mail par mois).",
        site,
      });
      setState("ok");
      setEmail("");
    } catch (err) {
      // Succès silencieux possible si honeypot rempli (robot) : même message.
      if (err instanceof ApiError && err.status > 0) {
        setMsg((err.body || {})?.message || t.errConn);
        setState("error");
      } else {
        setMsg(t.errConn);
        setState("error");
      }
    }
  };

  return (
    <div className="footer-newsletter">
      <h3 className="footer-col-title">{t.title}</h3>
      <p>{t.intro}</p>
      {state === "ok" ? (
        <p className="footer-newsletter-ok" role="status">
          <Icon name="check" size={15} /> {t.ok}
        </p>
      ) : (
        <form className="footer-newsletter-form" onSubmit={onSubmit} noValidate>
          {/* Honeypot anti-spam : hors écran (même mécanisme que /contact). */}
          <div aria-hidden="true" style={{ position: "absolute", left: "-9999px", top: "-9999px", height: 0, overflow: "hidden" }}>
            <label htmlFor="nl-site">Site web</label>
            <input id="nl-site" name="site" type="text" tabIndex={-1} autoComplete="off" value={site} onChange={(e) => setSite(e.target.value)} />
          </div>
          <input
            type="email"
            name="newsletter_email"
            className="form-control"
            placeholder={t.placeholder}
            autoComplete="email"
            aria-label={t.placeholder}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <button type="submit" className="btn btn-primary" disabled={state === "sending"}>
            {state === "sending" && <span className="btn-spinner" />}
            {state === "sending" ? t.sending : t.cta}
          </button>
          {state === "error" && msg && <span className="footer-newsletter-err">{msg}</span>}
        </form>
      )}
    </div>
  );
}
