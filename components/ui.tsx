import Link from "next/link";
import { Icon } from "./icons";
import Counter from "./Counter";

/* ---------- JSON-LD ---------- */
export function JsonLd({ data }: KitProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

/* ---------- Fil d'Ariane + BreadcrumbList JSON-LD ---------- */
export function Breadcrumb({ items, homeLabel = "Accueil", siteUrl, pagePath }: KitProps) {
  const crumbs = [{ name: homeLabel, path: pagePath.startsWith("/en") ? "/en" : "/" }, ...items];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: `${siteUrl}${i === 0 && pagePath.startsWith("/en") ? "/en" : c.path}`,
    })),
  };
  return (
    <nav className="breadcrumb" aria-label="Fil d'Ariane">
      <ol>
        {crumbs.map((c, i) => (
          <li key={i}>
            {i < crumbs.length - 1 ? (
              <>
                <Link href={i === 0 && pagePath.startsWith("/en") ? "/en" : c.path}>{c.name}</Link>
                <span className="crumb-sep" aria-hidden="true">/</span>
              </>
            ) : (
              <span aria-current="page">{c.name}</span>
            )}
          </li>
        ))}
      </ol>
      <JsonLd data={jsonLd} />
    </nav>
  );
}

/* ---------- Contrats de props du kit (F29, audit défaillance 29) ----------
   Signatures explicitées pour correspondre à ce que les vues passent
   réellement : toutes les props sont optionnelles (les valeurs par défaut
   du rendu suffisent), badge OU kicker choisis et documentés (PageHero
   retombe sur badge si kicker absent — les contenus passés ne sont plus
   perdus silencieusement). */
type KitProps = Record<string, any>;

/* ---------- Hero de page interne (B1) ----------
   Enrichi à la façon des pages industrie longues : ligne de preuve sociale
   (kicker), liste de points clés et badge de confiance sous le CTA. */
export function PageHero({ badge, kicker = badge, title, subtitle, text, bullets, trust, cta, ctaHref, ctaNote, ctaModal = false, contactProfile, secondary, secondaryHref, children }: KitProps) {
  return (
    <section className="page-hero">
      <div className="container">
        <div className="hero-content">
          {badge ? <span className="hero-badge">{badge}</span> : null}
          {kicker ? <p className="hero-kicker">{kicker}</p> : null}
          <h1>{title}</h1>
          {subtitle ? <p className="subtitle">{subtitle}</p> : null}
          {text ? <p>{text}</p> : null}
          {bullets?.length ? (
            <ul className="hero-bullets check-list">
              {bullets.map((b, i) => (
                <li key={i}>
                  <Icon name="check" size={15} />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          ) : null}
          {cta ? (
            <div className="hero-actions">
              {ctaModal ? (
                <button type="button" className="btn btn-primary" data-open-contact={contactProfile || ""}>
                  {cta}
                </button>
              ) : (
                <Link href={ctaHref || "#"} className="btn btn-primary">
                  {cta}
                </Link>
              )}
              {secondary ? (
                <Link href={secondaryHref || "#"} className="btn btn-ghost">
                  {secondary}
                </Link>
              ) : null}
            </div>
          ) : null}
          {ctaNote ? <p className="hero-cta-note">{ctaNote}</p> : null}
          {trust ? (
            <span className="hero-trust">
              <Icon name="star" size={14} />
              <strong>{trust.strong}</strong> {trust.label}
            </span>
          ) : null}
          {children}
        </div>
      </div>
    </section>
  );
}

/* ---------- Intermède émotionnel pleine largeur ----------
   Inspiré des pages industrie longues : une respiration visuelle et
   émotionnelle entre deux sections fonctionnelles, ancrée dans un lieu. */
export function EmotionalBreak({ kicker, title, text, image, alt, address }: KitProps) {
  return (
    <section className="emotional-break">
      <div className="emotional-break-media" role="img" aria-label={alt} style={{ backgroundImage: `url(${image})` }}>
        <span className="emotional-break-veil" aria-hidden="true" />
      </div>
      <div className="container emotional-break-inner">
        <div className="emotional-break-copy">
          {kicker ? <span className="section-kicker">{kicker}</span> : null}
          <h2 className="emotional-break-title">{title}</h2>
          {text ? <p>{text}</p> : null}
          {address ? (
            <span className="emotional-break-address">
              <Icon name="pin" size={14} /> {address}
            </span>
          ) : null}
        </div>
      </div>
    </section>
  );
}

/* ---------- Galerie photo avec légendes spécifiques au profil ----------
   Trois vignettes : le lieu, le document, l'espace — façon « See the rooms
   you would work in » des pages industrie. */
export function GalleryBand({ title, text, items, note }: KitProps) {
  if (!items?.length) return null;
  return (
    <div className="profile-gallery">
      <SectionHeader title={title} text={text} />
      <div className="profile-gallery-grid">
        {items.map((it, i) => (
          <figure className="gallery-item" key={i}>
            <img src={it.src} alt={it.alt} loading="lazy" />
            <figcaption>
              <strong>{it.caption}</strong>
              <span>{it.sub}</span>
            </figcaption>
          </figure>
        ))}
      </div>
      {note ? (
        <p className="gallery-note">
          <Icon name="pin" size={13} /> {note}
        </p>
      ) : null}
    </div>
  );
}

/* ---------- Bande « prêt pour » : exigence administrative n°1 du profil ----------
   Checklist + sous-section ciblée (façon « Insurance Panel Ready »). */
export function QualificationBand({ kicker, title, text, checklist, subsectionTitle, subsectionText, note }: KitProps) {
  return (
    <div className="qualification-band">
      <div className="qualification-main">
        <SectionHeader kicker={kicker} title={title} text={text} />
        <ul className="check-list qualification-checklist">
          {checklist?.map((item, i) => (
            <li key={i}>
              <Icon name="check" size={15} />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
      {subsectionTitle ? (
        <div className="qualification-sub">
          <h3>{subsectionTitle}</h3>
          <p>{subsectionText}</p>
          {note ? <p className="qualification-note">{note}</p> : null}
        </div>
      ) : null}
    </div>
  );
}

/* ---------- En-tête de section ---------- */
export function SectionHeader({ kicker, title, text, id }: KitProps) {
  return (
    <div className="section-header" id={id}>
      {kicker ? <span className="section-kicker">{kicker}</span> : null}
      <h2>{title}</h2>
      {text ? <p>{text}</p> : null}
    </div>
  );
}

/* ---------- B2 : sélecteur de profils ---------- */
export function ProfileSelector({ profiles, currentSlug, locale = "fr", title, text }: KitProps) {
  return (
    <section className="section-padding section-alt" id="profils">
      <div className="container">
        {title ? <SectionHeader kicker="Profils" title={title} text={text} /> : null}
        <div className="profile-grid">
          {profiles.map((pr) => (
            <Link
              key={pr.slug}
              href={`${locale === "en" ? "/en" : ""}/profils/${pr.slug}`}
              className={`profile-card ${pr.slug === currentSlug ? "active" : ""}`}
            >
              <span className="profile-card-icon">
                <Icon name={pr.icon} size={26} />
              </span>
              <strong>{pr.content.label}</strong>
              <span>{pr.content.tagline}</span>
              <span className="profile-card-link">{pr.slug === currentSlug ? "●" : "→"}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- B4 : cartes obstacle / réponse ---------- */
export function ObstaclePairs({ pairs, labels = { obstacle: "Obstacle typique", reponse: "Réponse FEDPAWA" } }: KitProps) {
  return (
    <div className="obstacle-list">
      {pairs.map(([obstacle, reponse], i) => (
        <div className="obstacle-row" key={i}>
          <div className="obstacle-card">
            <span className="obstacle-label">{labels.obstacle}</span>
            <p>{obstacle}</p>
          </div>
          <div className="obstacle-arrow" aria-hidden="true">
            <Icon name="arrow" size={20} />
          </div>
          <div className="obstacle-card reponse">
            <span className="obstacle-label">{labels.reponse}</span>
            <p>{reponse}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ---------- B6 : bande de preuve sociale ---------- */
export function ProofBand({ statLabel, statValue, testimonial, testimonialAuthor }: KitProps) {
  return (
    <div className="proof-band">
      <div className="proof-stat">
        <span className="proof-stat-value">{statValue}</span>
        <strong>{statLabel}</strong>
      </div>
      <figure className="testimonial-card proof-quote">
        <span className="quote-mark" aria-hidden="true">“</span>
        <blockquote>{testimonial}</blockquote>
        <figcaption className="testimonial-author">
          <span className="author-avatar" aria-hidden="true">
            {(testimonialAuthor || "F").trim().charAt(0).toUpperCase()}
          </span>
          <small>{testimonialAuthor}</small>
        </figcaption>
      </figure>
    </div>
  );
}

/* ---------- Bande de statistiques animées (compteurs à l'apparition) ---------- */
export function StatBand({ stats }: KitProps) {
  if (!stats?.length) return null;
  return (
    <section className="section-padding-alt">
      <div className="container">
        <div className="stats-band">
          <div className={`stats-wrap stats-wrap-${stats.length}`}>
            {stats.map(([value, label], i) => (
              <div className="stat-item" key={i}>
                {typeof value === "number" ? <Counter value={value} /> : <strong className="stat-item-value">{value}</strong>}
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Formules tarifées (3 cartes, une mise en avant) ---------- */
export function PlanCards({ plans, note }: KitProps) {
  return (
    <>
      <div className="plans-grid">
        {plans.map((plan, i) => (
          <article key={i} className={`plan-card ${plan.popular ? "popular" : ""}`}>
            {plan.popular ? <span className="plan-badge">{plan.badge || "★"}</span> : null}
            <h3>{plan.name}</h3>
            <p className="plan-price">{plan.price}</p>
            <p className="plan-price-note">{plan.priceNote}</p>
            <ul className="plan-features check-list">
              {plan.features.map((f, j) => {
                const isHead = /[\u00A0 ]?:$/.test(f.trim());
                return (
                  <li key={j} className={isHead ? "plan-feature-head" : ""}>
                    <Icon name="check" size={14} />
                    <span>{f}</span>
                  </li>
                );
              })}
            </ul>
            <button type="button" className={`btn ${plan.popular ? "btn-primary" : "btn-ghost"} plan-cta`} data-open-contact>
              {plan.cta}
            </button>
          </article>
        ))}
      </div>
      {note ? <p className="plans-note">{note}</p> : null}
    </>
  );
}

/* ---------- Cartes de ressources liées (maillage interne) ---------- */
export function ResourceCards({ cards }: KitProps) {
  if (!cards?.length) return null;
  return (
    <div className="resources-grid">
      {cards.map((c, i) => (
        <Link key={i} href={c.href} className="resource-card">
          <strong>{c.title}</strong>
          <span>{c.desc}</span>
          <em className="resource-link">{c.linkLabel} <Icon name="arrow" size={14} /></em>
        </Link>
      ))}
    </div>
  );
}

/* ---------- B4 services : tableau comparatif responsive ---------- */
export function ComparisonTable({ headers, rows }: KitProps) {
  return (
    <div className="compare-wrap">
      <table className="compare-table">
        <thead>
          <tr>
            <th scope="col">{headers.service}</th>
            <th scope="col">{headers.pourQui}</th>
            <th scope="col">{headers.delai}</th>
            <th scope="col">{headers.livrable}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.service}>
              <th scope="row">{r.service}</th>
              <td data-label={headers.pourQui}>{r.pourQui}</td>
              <td data-label={headers.delai}>{r.delai}</td>
              <td data-label={headers.livrable}>{r.livrable}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ---------- Bande CTA finale ---------- */
export function CtaBand({ text, primary, primaryHref = "/contact", secondary, secondaryHref = "/contact", primaryModal = true, faqLink, faqHref = "/faq" }: KitProps) {
  return (
    <section className="cta-band">
      <div className="container cta-band-inner">
        <p className="cta-band-text">{text}</p>
        <div className="cta-band-actions">
          {primaryModal ? (
            <button type="button" className="btn btn-primary" data-open-contact>
              {primary}
            </button>
          ) : (
            <Link href={primaryHref} className="btn btn-primary">
              {primary}
            </Link>
          )}
          {secondary ? (
            <Link href={secondaryHref} className="btn btn-ghost-light">
              {secondary}
            </Link>
          ) : null}
        </div>
        {faqLink ? (
          <Link href={faqHref} className="cta-band-faq">
            {faqLink}
          </Link>
        ) : null}
      </div>
    </section>
  );
}

/* ---------- Rangée de liens de maillage ---------- */
export function LinksRow({ title, links }: KitProps) {
  if (!links?.length) return null;
  return (
    <div className="links-row">
      <h3>{title}</h3>
      <ul>
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href}>{l.label}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------- WhatsApp flottant (numéro de test) ---------- */
export function WhatsAppFloat({ label, title }: KitProps) {
  return (
    <a
      href="https://wa.me/237690000000?text=Bonjour%20FEDPAWA%2C%20je%20souhaite%20un%20diagnostic."
      className="whatsapp-float"
      aria-label={label}
      title={title}
      target="_blank"
      rel="noopener noreferrer"
    >
      <Icon name="whatsapp" size={30} />
    </a>
  );
}
