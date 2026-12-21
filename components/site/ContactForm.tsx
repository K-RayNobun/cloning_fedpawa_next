"use client";

import { useState } from "react";
import { Icon } from "./icons";
import { apiPost, ApiError } from "@/lib/api";

// Formulaire court (modale de contact + /faq). F15 (audit défaillance 15) :
// le submit poste réellement vers POST /api/v1/contact (même endpoint que la
// page /contact), avec le même mapping d'erreurs (ApiError.status > 0 →
// message serveur, sinon message de connexion).
// Segmentation profil : defaultProfile pré-remplit le champ « Je suis… »
// (slug du profil de la page consultée, passé par la modale de contact).
export default function ContactForm({ t, compact = false, defaultProfile = "" }) {
  const [values, setValues] = useState({ firstName: "", email: "", question: "", profile: defaultProfile, site: "" });
  const [state, setState] = useState("idle"); // idle | sending | error | success
  const [errorMsg, setErrorMsg] = useState("");

  const onChange = (e) => setValues({ ...values, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!values.firstName.trim() || !values.email.trim() || !values.question.trim()) {
      setState("error");
      setErrorMsg(t.form.errorRequired);
      return;
    }
    setState("sending");
    setErrorMsg("");
    try {
      // Payload identique à la page /contact (POST /api/v1/contact).
      // Honeypot anti-spam (audit #31) : le champ « site » est invisible pour
      // l'humain ; un robot qui le remplit est rejeté silencieusement par le
      // backend (même réponse de succès, aucune insertion).
      await apiPost("/api/v1/contact", {
        nom: values.firstName.trim(),
        email: values.email.trim(),
        telephone: "",
        sujet: values.profile ? `Question — profil ${values.profile}` : "Question depuis le site",
        message: values.question.trim(),
        site: values.site || "",
      });
      setState("success");
    } catch (err) {
      if (err instanceof ApiError && err.status > 0) {
        const b = (err.body || {}) as { message?: string; error?: string };
        setErrorMsg(b.message || b.error || t.form.errorRequired);
      } else {
        setErrorMsg(t.form.errorConn);
      }
      setState("error");
    }
  };

  const profileOptions = t.form.profileOptions || [];

  if (state === "success") {
    return (
      <div className="form-success" role="status">
        <span className="form-success-icon">
          <Icon name="check" size={22} />
        </span>
        <strong>{t.form.successTitle}</strong>
        <p>{t.form.successText}</p>
        <button type="button" className="text-link as-button" onClick={() => { setState("idle"); setValues({ firstName: "", email: "", question: "", profile: defaultProfile, site: "" }); }}>
          {t.form.another}
        </button>
      </div>
    );
  }

  return (
    <form className="contact-form" onSubmit={onSubmit} noValidate>
      {/* Honeypot anti-spam (audit #31) : hors flux visuel (position absolue
          hors écran) — l'humain ne le voit pas et ne le remplit jamais. */}
      <div aria-hidden="true" style={{ position: "absolute", left: "-9999px", top: "-9999px", height: 0, overflow: "hidden" }}>
        <label htmlFor="cf-site">Site web</label>
        <input
          id="cf-site"
          name="site"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={values.site}
          onChange={onChange}
        />
      </div>
      <div className={`form-row ${compact ? "single" : ""}`}>
        <div className="form-group">
          <label htmlFor="cf-firstname">{t.form.firstName}</label>
          <input
            id="cf-firstname"
            name="firstName"
            className="form-control"
            type="text"
            autoComplete="given-name"
            value={values.firstName}
            onChange={onChange}
          />
        </div>
        <div className="form-group">
          <label htmlFor="cf-email">{t.form.email}</label>
          <input
            id="cf-email"
            name="email"
            className="form-control"
            type="email"
            autoComplete="email"
            value={values.email}
            onChange={onChange}
          />
        </div>
        {profileOptions.length ? (
          <div className="form-group">
            <label htmlFor="cf-profile">{t.form.profileLabel}</label>
            <select id="cf-profile" name="profile" className="form-control" value={values.profile} onChange={onChange}>
              <option value="">{t.form.profilePlaceholder}</option>
              {profileOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
        ) : null}
        <div className="form-group full">
          <label htmlFor="cf-question">{t.form.question}</label>
          <textarea id="cf-question" name="question" className="form-control" value={values.question} onChange={onChange} />
        </div>
      </div>
      {state === "error" ? <p className="form-feedback error">{errorMsg}</p> : null}
      <div className="contact-form-foot">
        <button type="submit" className="btn btn-primary" disabled={state === "sending"}>
          {state === "sending" ? t.form.submitting : t.form.submit}
        </button>
        <p className="form-promise">{t.form.promise}</p>
      </div>
    </form>
  );
}
