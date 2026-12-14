"use client";

// Page /espace-client — cible du lien « Espace Client » du menu profil
// (et des ancres #notifications / #parametres du Header). Démonstration
// des états connecté / déconnecté : contenu visible seulement avec un
// token en localStorage (parité Header). Dashboard Admin → /admin/mails.

import { useEffect, useState } from "react";
import Link from "next/link";
import { PageHero } from "../ui";
import { getUi } from "../../content/site";
import { getToken, getRole, logout } from "../../lib/auth";
import { routesFor } from "../../lib/routes";
import { Icon } from "../icons";

export default function EspaceClientView({ locale }) {
  const t = getUi(locale);
  const routes = routesFor(locale);
  const en = locale === "en";
  const [connected, setConnected] = useState(false);
  const [profileType, setProfileType] = useState("client");

  // Lecture de la session après montage (évite tout mismatch d'hydratation).
  useEffect(() => {
    const token = getToken();
    setConnected(Boolean(token));
    if (token) setProfileType(getRole());
  }, []);

  function handleLogout() {
    void logout(routes.auth);
  }

  if (!connected) {
    return (
      <>
        <PageHero
          badge={t.nav.espaceClient}
          title={en ? "Client area" : "Espace Client"}
          subtitle={en ? "A dedicated space for your files" : "Un espace dédié à vos dossiers"}
          text={
            en
              ? "Mail tracking, company files, documents and appointments: sign in to access your dashboard."
              : "Suivi du courrier, dossiers d'entreprise, documents et rendez-vous : connectez-vous pour accéder à votre tableau de bord."
          }
        />
        <section className="section-padding">
          <div className="container auth-wrap">
            <div className="auth-card account-guard">
              <Icon name="userCircle" size={34} />
              <h2>{en ? "Sign-in required" : "Connexion requise"}</h2>
              <p>
                {en
                  ? "This page is only available to signed-in users. Use the sign-in button to open a demo session."
                  : "Cette page est réservée aux utilisateurs connectés. Utilisez le bouton de connexion pour ouvrir une session de démonstration."}
              </p>
              <Link href={routes.auth} className="btn btn-primary">
                {t.account.signIn}
              </Link>
            </div>
          </div>
        </section>
      </>
    );
  }

  const notifications = en
    ? [
        { icon: "mail", title: "New digitised mail", text: "Your domiciliation mailbox received a document (2 days ago).", tag: "Mail" },
        { icon: "file", title: "OPI filing accepted", text: "Your trademark filing at OAPI has been accepted (5 days ago).", tag: "OAPI" },
        { icon: "clock", title: "Appointment reminder", text: "Diagnostic call with your advisor tomorrow at 10 am (GMT+1).", tag: "Meeting" },
      ]
    : [
        { icon: "mail", title: "Nouveau courrier numérisé", text: "Votre boîte de domiciliation a reçu un document (il y a 2 jours).", tag: "Courrier" },
        { icon: "file", title: "Dépôt OAPI accepté", text: "Votre dépôt de marque à l'OAPI a été accepté (il y a 5 jours).", tag: "OAPI" },
        { icon: "clock", title: "Rappel de rendez-vous", text: "Appel de diagnostic avec votre conseiller demain à 10 h (GMT+1).", tag: "Rendez-vous" },
      ];

  return (
    <>
      <PageHero
        badge={profileType === "admin" ? t.account.dashboardAdmin : t.nav.espaceClient}
        title={en ? "Welcome back" : "Bon retour"}
        subtitle={
          profileType === "admin"
            ? en ? "Administrator session" : "Session administrateur"
            : en ? "Client session" : "Session client"
        }
        text={
          profileType === "admin"
            ? en
              ? "You are signed in as an administrator. The admin dashboard groups the shared mailbox and management tools."
              : "Vous êtes connecté en tant qu'administrateur. Le dashboard admin regroupe la boîte mail partagée et les outils de gestion."
            : en
              ? "Track your mail, follow your files and manage your documents from one place."
              : "Suivez votre courrier, vos dossiers et vos documents depuis un seul endroit."
        }
      />
      <section className="section-padding">
        <div className="container account-layout">
          <aside className="account-side">
            <div className="account-card account-who">
              <Icon name="userCircle" size={30} />
              <div>
                <strong>demo@fedpawa.com</strong>
                <span>{profileType === "admin" ? t.account.dashboardAdmin : t.account.espaceClient}</span>
              </div>
            </div>
            {profileType === "admin" && (
              <Link href={routes.adminDashboard} className="account-admin-link">
                <Icon name="mail" size={16} />
                {en ? "Open shared mailbox →" : "Ouvrir la boîte mail partagée →"}
              </Link>
            )}
            <button type="button" className="logout-button" onClick={handleLogout}>
              {t.account.signOut}
            </button>
          </aside>

          <div className="account-main">
            <div id="notifications" className="account-section">
              <h2>
                <Icon name="bell" size={20} /> {t.account.notifications}
              </h2>
              <ul className="notif-list">
                {notifications.map((n) => (
                  <li key={n.title}>
                    <span className="notif-icon"><Icon name={n.icon} size={17} /></span>
                    <div>
                      <strong>{n.title} <em className="notif-tag">{n.tag}</em></strong>
                      <p>{n.text}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div id="parametres" className="account-section">
              <h2>
                <Icon name="steps" size={20} /> {t.account.parametres}
              </h2>
              <div className="account-card params-card">
                <div className="param-row">
                  <span>{en ? "Notifications by e-mail" : "Notifications par e-mail"}</span>
                  <span className="param-on">{en ? "Enabled" : "Activées"}</span>
                </div>
                <div className="param-row">
                  <span>{en ? "Language" : "Langue"}</span>
                  <span>Français</span>
                </div>
                <div className="param-row">
                  <span>{en ? "Domiciliation plan" : "Formule de domiciliation"}</span>
                  <span>{en ? "Business" : "Business"}</span>
                </div>
                <p className="auth-note">
                  {en
                    ? "Demo page — settings are illustrative."
                    : "Page de démonstration — les réglages sont illustratifs."}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
