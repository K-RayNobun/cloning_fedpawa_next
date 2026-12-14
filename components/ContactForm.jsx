"use client";

import { useState } from "react";
import { Icon } from "./icons";

// Formulaire court B3 (/faq) et page /contact — démo front : le POST vers
// l'API Laravel reste à brancher (cf. exigences techniques §1.4).
// Segmentation profil : defaultProfile pré-remplit le champ « Je suis… »
// (slug du profil de la page consultée, passé par la modale de contact).
export default function ContactForm({ t, compact = false, defaultProfile = "" }) {
  const [values, setValues] = useState({ firstName: "", email: "", question: "", profile: defaultProfile });
  const [state, setState] = useState("idle"); // idle | error | success

  const onChange = (e) => setValues({ ...values, [e.target.name]: e.target.value });

  const onSubmit = (e) => {
    e.preventDefault();
    if (!values.firstName.trim() || !values.email.trim() || !values.question.trim()) {
      setState("error");
      return;
    }
    setState("success");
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
        <button type="button" className="text-link as-button" onClick={() => { setState("idle"); setValues({ firstName: "", email: "", question: "", profile: defaultProfile }); }}>
          {t.form.another}
        </button>
      </div>
    );
  }

  return (
    <form className="contact-form" onSubmit={onSubmit} noValidate>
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
      {state === "error" ? <p className="form-feedback error">{t.form.errorRequired}</p> : null}
      <div className="contact-form-foot">
        <button type="submit" className="btn btn-primary">{t.form.submit}</button>
        <p className="form-promise">{t.form.promise}</p>
      </div>
    </form>
  );
}
