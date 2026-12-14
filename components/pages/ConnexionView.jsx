"use client";

// Page /connexion — démonstration de l'état « connecté » du Header.
// Dans le site réel, l'authentification passe par Laravel Sanctum
// (routes.auth) ; ici, la page pose une session démo locale (client ou
// admin) afin que le menu profil et la déconnexion soient testables.

import { useState } from "react";
import { PageHero } from "../ui";
import { getUi } from "../../content/site";
import { setSession } from "../../lib/auth";
import { routesFor } from "../../lib/routes";
import { Icon } from "../icons";

export default function ConnexionView({ locale }) {
  const t = getUi(locale);
  const routes = routesFor(locale);
  const [role, setRole] = useState("client");
  const en = locale === "en";

  const title = en ? "Sign in" : "Se Connecter";
  const subtitle = en ? "Your FEDPAWA client area, in one click" : "Votre espace FEDPAWA, en un clic";
  const text = en
    ? "Enter your details to access your dashboard: mail tracking, files, documents and appointments."
    : "Saisissez vos identifiants pour accéder à votre tableau de bord : suivi du courrier, dossiers, documents et rendez-vous.";

  function submit(e) {
    e.preventDefault();
    setSession(role);
    // Rechargement complet : le Header relit le token au montage.
    window.location.assign(routes.home);
  }

  return (
    <>
      <PageHero badge={t.nav.espaceClient} title={title} subtitle={subtitle} text={text} />
      <section className="section-padding">
        <div className="container auth-wrap">
          <form className="auth-card" onSubmit={submit}>
            <div className="form-group">
              <label htmlFor="auth-email">{t.form.email}</label>
              <input
                id="auth-email"
                type="email"
                className="form-control"
                defaultValue="demo@fedpawa.com"
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="auth-password">{en ? "Password" : "Mot de passe"}</label>
              <input
                id="auth-password"
                type="password"
                className="form-control"
                defaultValue="demo"
                required
              />
            </div>

            <div className="auth-role" role="radiogroup" aria-label={en ? "Demo role" : "Rôle de démonstration"}>
              <span className="auth-role-label">{en ? "Demo role:" : "Rôle démo :"}</span>
              <div className="auth-role-options">
                <button
                  type="button"
                  className={`auth-role-btn${role === "client" ? " active" : ""}`}
                  aria-pressed={role === "client"}
                  onClick={() => setRole("client")}
                >
                  <Icon name="userCircle" size={18} /> {en ? "Client" : "Client"}
                </button>
                <button
                  type="button"
                  className={`auth-role-btn${role === "admin" ? " active" : ""}`}
                  aria-pressed={role === "admin"}
                  onClick={() => setRole("admin")}
                >
                  <Icon name="shield" size={18} /> {en ? "Admin" : "Admin"}
                </button>
              </div>
            </div>

            <button type="submit" className="btn btn-primary auth-submit">
              {t.account.signIn}
            </button>
            <p className="auth-note">
              {en
                ? "Demo page — in the real site, authentication goes through Laravel Sanctum (routes.auth)."
                : "Page de démonstration — sur le site réel, l'authentification passe par Laravel Sanctum (routes.auth)."}
            </p>
          </form>
        </div>
      </section>
    </>
  );
}
