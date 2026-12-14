import { PageHero } from "../ui";
import { getUi } from "../../content/site";
import ContactFormComponent from "../ContactForm";

// Page /contact : cible des CTA des nouvelles pages (formulaire B3 réutilisé).
export default function ContactView({ locale }) {
  const ui = getUi(locale);
  const title = locale === "en" ? "Talk to a FEDPAWA advisor" : "Parler à un conseiller FEDPAWA";
  const subtitle = locale === "en" ? "One clear step, one dedicated contact" : "Un pas clair, un interlocuteur dédié";
  const text =
    locale === "en"
      ? "Book your 30-minute diagnostic call, ask your question or start your file: leave your details and a FEDPAWA advisor gets back to you."
      : "Planifiez votre appel de diagnostic de 30 minutes, posez votre question ou démarrez votre dossier : laissez vos coordonnées et un conseiller FEDPAWA vous répond.";

  return (
    <>
      <PageHero
        badge={ui.nav.contact}
        title={title}
        subtitle={subtitle}
        text={text}
      />
      <section className="section-padding">
        <div className="container contact-page-grid">
          <ContactFormComponent t={ui} />
        </div>
      </section>
    </>
  );
}
