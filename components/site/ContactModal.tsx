"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import ContactForm from "./ContactForm";
import { Icon } from "./icons";
import { getUi } from "@/content/site";

// Composant 8 — Modale / drawer de contact animée, globale : tout élément
// portant l'attribut data-open-contact l'ouvre (délégation d'événement, donc
// utilisable depuis des composants serveur). Échap ou clic sur le fond ferme.
// Segmentation profil : si data-open-contact porte un slug de profil
// (ex. data-open-contact="diaspora"), le champ « Je suis… » du formulaire
// est pré-rempli avec ce profil — le visiteur n'a plus à le saisir.
export default function ContactModal() {
  const [open, setOpen] = useState(false);
  const [channel, setChannel] = useState("form");
  const [profile, setProfile] = useState("");
  const panelRef = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const locale = typeof window !== "undefined" && window.location.pathname.startsWith("/en") ? "en" : "fr";
  const ui = getUi(locale);
  const t = ui.modal;

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    const onDocClick = (e) => {
      const trigger = e.target.closest?.("[data-open-contact]");
      if (trigger) {
        e.preventDefault();
        setProfile(trigger.getAttribute("data-open-contact") || "");
        setOpen(true);
      }
    };
    document.addEventListener("click", onDocClick);
    return () => document.removeEventListener("click", onDocClick);
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    if (open) closeRef.current?.focus();
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  if (!open) return null;

  const channels = [
    { key: "form", label: t.channels.form, icon: "pen" },
    { key: "whatsapp", label: t.channels.whatsapp, icon: "whatsapp" },
    { key: "recall", label: t.channels.recall, icon: "phone" },
  ];

  return (
    <>
      <div className="contact-modal-backdrop open" onClick={close} aria-hidden="true" />
      <div className="contact-drawer open" role="dialog" aria-modal="true" aria-label={t.title} ref={panelRef}>
        <div className="drawer-head">
          <div>
            <h3>{t.title}</h3>
            <p>{t.subtitle}</p>
          </div>
          <button type="button" className="drawer-close" onClick={close} aria-label={t.close} ref={closeRef}>
            ×
          </button>
        </div>
        <div className="drawer-body">
          <div className="drawer-channels" role="group" aria-label={t.channels.label}>
            {channels.map((c) => (
              <button
                key={c.key}
                type="button"
                className={`channel-btn ${channel === c.key ? "active" : ""}`}
                aria-pressed={channel === c.key}
                onClick={() => setChannel(c.key)}
              >
                <Icon name={c.icon} size={19} />
                {c.label}
              </button>
            ))}
          </div>

          {channel === "form" ? (
            <ContactForm t={ui} compact defaultProfile={profile} />
          ) : channel === "whatsapp" ? (
            <div className="drawer-wa">
              <p>{t.waText}</p>
              <a
                href="https://wa.me/237691704802?text=Bonjour%20FEDPAWA%2C%20je%20souhaite%20un%20diagnostic."
                className="wa-big-btn"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Icon name="whatsapp" size={22} /> {t.waButton}
              </a>
              <p className="calc-note" style={{ marginTop: 16 }}>
                {t.waNumber}
              </p>
            </div>
          ) : (
            <div className="drawer-recall">
              <ContactForm t={ui} compact defaultProfile={profile} />
              <div className="drawer-recall-callout">
                <Icon name="phone" size={17} /> {t.recallNote}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
