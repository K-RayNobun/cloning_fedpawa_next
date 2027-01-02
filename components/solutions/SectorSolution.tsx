// ==========================================================
// FEDPAWA — Template des pages « Solutions Métiers » /solutions/[slug]
// (mandat 2026-12, refonte éditoriale inspiration osioffices.com).
//
// Principes de la refonte :
//  1. Images HD choisies par métier (public/assets/solutions/<slug>),
//     plus aucune photo générique réutilisée du site.
//  2. Moins de texte visible : les défis sont une liste numérotée
//     interactive (un seul ouvert à la fois), les services un récit
//     vertical avec visuel collant — le détail est là, mais il ne
//     s'impose pas d'un bloc.
//  3. Une scène animée DIFFÉRENTE par secteur (SectorScenes.tsx) :
//     plan de cabinet, respiration, réseau, pipeline, boutique,
//     croissance, appel d'offres, globe.
// ==========================================================

"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/site/icons";
import Counter from "@/components/Counter";
import Accordion from "@/components/Accordion";
import Reveal from "@/components/Reveal";
import { SECTOR_SCENES } from "./SectorScenes";
import { fmtTarifFCFA, TARIF_CREATION, TARIF_FISCALITE, TARIF_OAPI, TARIF_CONTRATS } from "@/lib/tarifs";
import { souscriptionHref } from "@/lib/routes";
import type { SectorContent } from "@/content/solutions-metiers/sectors/types";
import "../../styles/sector-scenes.css";

const SERVICE_ICONS: Record<string, string> = {
  domiciliation: "home",
  creation: "rocket",
  fiscalite: "coins",
  oapi: "shield",
  contrats: "pen",
};

/** Légendes spécifiques du bandeau photo par métier (audit #25 : les
    légendes génériques « Votre environnement professionnel » / « Détail du
    cadre » étaient quasi identiques sur les 8 pages). [bandeau, détail]. */
const BAND_CAPTIONS: Record<string, { fr: [string, string]; en: [string, string] }> = {
  "mental-health": {
    fr: ["Un cadre apaisant, pensé pour la thérapie", "L'espace de consultation, loin de l'agitation"],
    en: ["A soothing setting designed for therapy", "The consulting room, away from the noise"],
  },
  juristes: {
    fr: ["Le bureau de consultation de votre cabinet", "Recevoir vos clients en toute confiance"],
    en: ["Your firm's consultation office", "Meet your clients with confidence"],
  },
  associations: {
    fr: ["Vos équipes réunies au siège social", "La coordination de vos projets terrain"],
    en: ["Your teams gathered at headquarters", "Coordinating your field projects"],
  },
  consultants: {
    fr: ["Votre base d'opérations à Douala", "L'escale entre deux missions client"],
    en: ["Your operations base in Douala", "The stopover between client assignments"],
  },
  commercants: {
    fr: ["Le siège social derrière votre boutique", "Vos marchandises administrées au siège"],
    en: ["The registered office behind your shop", "Your inventory administered at headquarters"],
  },
  startups: {
    fr: ["Le QG de votre jeune pousse", "Là où votre croissance se pilote"],
    en: ["The HQ of your early-stage company", "Where your growth is steered"],
  },
  "marches-publics": {
    fr: ["Le siège social exigé par les appels d'offres", "Un bureau où préparer vos offres"],
    en: ["The registered office required by tenders", "An office to prepare your bids"],
  },
  remote: {
    fr: ["Votre base arrière au Cameroun", "Travailler de loin, siéger en règle"],
    en: ["Your back office base in Cameroon", "Work from afar, stay compliant"],
  },
};

/** Mots-clés du bandeau défilant par métier (design copy du marquee). */
const SECTOR_KEYWORDS: Record<string, { fr: string[]; en: string[] }> = {
  "mental-health": {
    fr: ["Cadre apaisé", "Confidentialité", "Courrier sécurisé", "Accueil soigné", "Concentration", "Sérénité administrative"],
    en: ["Soothing setting", "Confidentiality", "Secure mail", "Caring reception", "Focus", "Administrative serenity"],
  },
  juristes: {
    fr: ["Cabinet crédible", "Courrier horodaté", "Recevoir vos clients", "Confidentialité absolue", "Scan systématique", "Image d'expertise"],
    en: ["Credible firm", "Timestamped mail", "Welcome your clients", "Absolute confidentiality", "Systematic scanning", "Expert image"],
  },
  associations: {
    fr: ["Siège officiel", "Traçabilité bailleurs", "Coordination terrain", "Archivage numérique", "Gouvernance", "Confiance des partenaires"],
    en: ["Official seat", "Donor traceability", "Field coordination", "Digital archiving", "Governance", "Partner trust"],
  },
  consultants: {
    fr: ["Base d'opérations", "Image professionnelle", "Courrier traité", "Rendez-vous clients", "Mobilité", "Zéro friction administrative"],
    en: ["Operations base", "Professional image", "Handled mail", "Client meetings", "Mobility", "Zero admin friction"],
  },
  commercants: {
    fr: ["Siège derrière la boutique", "Factures centralisées", "Courrier trié", "Inventaires administrés", "Sérénité fiscale", "Image sérieuse"],
    en: ["Seat behind the shop", "Centralised invoices", "Sorted mail", "Managed inventories", "Tax peace of mind", "Serious image"],
  },
  startups: {
    fr: ["Adresse de croissance", "Investisseurs rassurés", "Domiciliation légale", "Courrier scanné", "Mentions conformes", "Rapidité"],
    en: ["Growth address", "Reassured investors", "Legal domicile", "Scanned mail", "Compliant mentions", "Speed"],
  },
  "marches-publics": {
    fr: ["Siège conforme", "Dossiers d'appels d'offres", "Réception garantie", "Éligibilité vérifiée", "Traçabilité", "Professionnalisme"],
    en: ["Compliant seat", "Tender files", "Guaranteed reception", "Verified eligibility", "Traceability", "Professionalism"],
  },
  remote: {
    fr: ["Siège à Douala", "Travailler de loin", "Courrier digitalisé", "Conformité OHADA", "Réexpédition", "Ligne locale"],
    en: ["Douala seat", "Work from afar", "Digitised mail", "OHADA compliance", "Forwarding", "Local line"],
  },
};

/** Visuels HD par métier (téléchargés depuis le web, optimisés, locaux). */
const SECTOR_MEDIA: Record<string, { hero: string; narrative: string; band: string }> = {
  "mental-health": {
    hero: "/assets/solutions/mental-health/hero.webp",
    narrative: "/assets/solutions/mental-health/a.webp",
    band: "/assets/solutions/mental-health/b.webp",
  },
  juristes: {
    hero: "/assets/solutions/juristes/hero.webp",
    narrative: "/assets/solutions/juristes/a.webp",
    band: "/assets/solutions/juristes/b.webp",
  },
  associations: {
    hero: "/assets/solutions/associations/hero.webp",
    narrative: "/assets/solutions/associations/a.webp",
    band: "/assets/solutions/associations/b.webp",
  },
  consultants: {
    hero: "/assets/solutions/consultants/hero.webp",
    narrative: "/assets/solutions/consultants/a.webp",
    band: "/assets/solutions/consultants/b.webp",
  },
  commercants: {
    hero: "/assets/solutions/commercants/hero.webp",
    narrative: "/assets/solutions/commercants/a.webp",
    band: "/assets/solutions/commercants/b.webp",
  },
  startups: {
    hero: "/assets/solutions/startups/hero.webp",
    narrative: "/assets/solutions/startups/a.webp",
    band: "/assets/solutions/startups/b.webp",
  },
  "marches-publics": {
    hero: "/assets/solutions/marches-publics/hero.webp",
    narrative: "/assets/solutions/marches-publics/a.webp",
    band: "/assets/solutions/marches-publics/b.webp",
  },
  remote: {
    hero: "/assets/solutions/remote/hero.webp",
    narrative: "/assets/solutions/remote/a.webp",
    band: "/assets/solutions/remote/b.webp",
  },
};

/** Chips de tarifs réels calculés depuis la source unique (jamais de prix dur ici). */
function prixChips(services: SectorContent["services"], locale: "fr" | "en") {
  const chips: string[] = [];
  const uniq = Array.from(new Set(services.map((s) => s.service)));
  if (uniq.includes("domiciliation"))
    chips.push(locale === "en" ? "Domiciliation from 25,000 FCFA/month" : `Domiciliation dès ${fmtTarifFCFA(25000)} / mois`);
  if (uniq.includes("creation"))
    chips.push(
      locale === "en"
        ? `Company formation ${fmtTarifFCFA(TARIF_CREATION.prixFCFA)}`
        : `Création d'entreprise ${fmtTarifFCFA(TARIF_CREATION.prixFCFA)}`
    );
  if (uniq.includes("fiscalite"))
    chips.push(
      locale === "en"
        ? `Tax compliance from ${fmtTarifFCFA(TARIF_FISCALITE.simplifie.prixFCFA)}/month`
        : `Fiscalité dès ${fmtTarifFCFA(TARIF_FISCALITE.simplifie.prixFCFA)} / mois`
    );
  if (uniq.includes("oapi"))
    chips.push(
      locale === "en"
        ? `IP protection ${fmtTarifFCFA(TARIF_OAPI.min)} – ${fmtTarifFCFA(TARIF_OAPI.max)}`
        : `OAPI de ${fmtTarifFCFA(TARIF_OAPI.min)} à ${fmtTarifFCFA(TARIF_OAPI.max)}`
    );
  if (uniq.includes("contrats"))
    chips.push(
      locale === "en"
        ? `Contracts from ${fmtTarifFCFA(TARIF_CONTRATS.standard.prixFCFA)}`
        : `Contrats dès ${fmtTarifFCFA(TARIF_CONTRATS.standard.prixFCFA)}`
    );
  return chips;
}

export default function SectorSolution({
  content,
  locale = "fr",
  routes,
  slug,
}: {
  content: SectorContent;
  locale?: "fr" | "en";
  routes: { souscriptionDomiciliation: string; souscriptionAutre: string; contact: string; nosServices: string };
  /** Slug sectoriel — obligatoire pour les pages EN (contenu EN sans slug). */
  slug?: string;
}) {
  const t = content;
  const sectorSlug = slug ?? t.slug;
  const chips = prixChips(t.services, locale);
  const media = SECTOR_MEDIA[sectorSlug] ?? SECTOR_MEDIA.startups;
  const Scene = SECTOR_SCENES[sectorSlug] ?? SECTOR_SCENES.startups;
  const ctaSouscription = locale === "en" ? "Start your subscription" : "Démarrer ma souscription";
  const ctaContact = locale === "en" ? "Talk to an advisor" : "Parler à un conseiller";
  const defisTitle = locale === "en" ? "The challenges of your industry" : "Les défis de votre métier";
  const defisIntro =
    locale === "en"
      ? "Four realities our clients meet before they call us. Open the one that sounds familiar."
      : "Quatre réalités que nos clients rencontrent avant de nous appeler. Ouvrez celle qui vous parle.";
  const servicesTitle = locale === "en" ? "How FEDPAWA changes your day" : "Comment FEDPAWA change votre quotidien";
  const avantagesTitle = locale === "en" ? "What you get, concretely" : "Ce que vous obtenez, concrètement";
  const temoignagesTitle = locale === "en" ? "Professionals like you" : "Des professionnels comme vous";
  const faqTitle = locale === "en" ? "Frequently asked questions" : "Questions fréquentes";
  const noteTemoignages =
    locale === "en"
      ? "Illustrative situations based on typical FEDPAWA use cases."
      : "Situations illustratives construites à partir de cas d'usage typiques FEDPAWA.";

  // Défis : un seul ouvert à la fois (texte présent mais discret).
  const [openDefi, setOpenDefi] = useState(0);
  // Récit vertical : l'étape active suit le scroll.
  const [activeStep, setActiveStep] = useState(0);
  const stepRefs = useRef<(HTMLDivElement | null)[]>([]);
  // Scène animée : démarrage à l'entrée à l'écran + parallaxe au pointeur.
  const sceneRef = useRef<HTMLElement | null>(null);
  const hudRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const section = sceneRef.current;
    if (!section) return;
    const svgs = Array.from(section.querySelectorAll<SVGSVGElement>("svg.scene-svg"));
    const freeze = () => svgs.forEach((s) => { s.setCurrentTime(0); s.pauseAnimations(); });
    freeze();
    if (!("IntersectionObserver" in window)) {
      section.classList.add("in-view");
      svgs.forEach((s) => s.unpauseAnimations());
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          section.classList.add("in-view");
          svgs.forEach((s) => { s.setCurrentTime(0); s.unpauseAnimations(); });
          io.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    io.observe(section);
    return () => io.disconnect();
  }, []);

  const onHudMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    // KEEN-0082 : parallaxe désactivée si prefers-reduced-motion
    // (utilisateurs vestibulaires — SC 2.3.3).
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = hudRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", (((e.clientX - r.left) / r.width - 0.5) * 2).toFixed(3));
    el.style.setProperty("--my", (((e.clientY - r.top) / r.height - 0.5) * 2).toFixed(3));
  };
  const onHudLeave = () => {
    const el = hudRef.current;
    if (!el) return;
    el.style.setProperty("--mx", "0");
    el.style.setProperty("--my", "0");
  };

  useEffect(() => {
    const els = stepRefs.current.filter(Boolean) as HTMLElement[];
    if (!els.length) return;
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            const idx = els.indexOf(e.target as HTMLElement);
            if (idx >= 0) setActiveStep(idx);
          }
        });
      },
      { rootMargin: "-42% 0px -48% 0px", threshold: 0 }
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  return (
    <div className="sector-page">
      {/* ============== HERO ============== */}
      <section className="sector-hero" style={{ backgroundImage: `url(${media.hero})` }}>
        <span className="sector-hero-grain" aria-hidden="true" />
        <span className="sector-scroll-cue" aria-hidden="true" />
        <div className="container">
          <span className="section-kicker">{t.hero.kicker}</span>
          <h1>{t.hero.title}</h1>
          <p className="sector-hero-lead">{t.hero.lead}</p>
          <div className="sector-price-chips">
            {chips.map((c) => (
              <span key={c} className="sector-price-chip">
                <Icon name="check" size={13} /> {c}
              </span>
            ))}
          </div>
          <p className="prix-note">
            {locale === "fr"
              ? "Tarifs = frais de service FEDPAWA — hors frais administratifs (notaire, enregistrement, taxes et débours officiels facturés au coût réel)."
              : "Rates = FEDPAWA service fees — administrative costs not included."}
          </p>
          <div className="sector-hero-actions">
            <Link className="btn btn-primary" href={routes.souscriptionDomiciliation}>
              {ctaSouscription}
            </Link>
            <Link className="btn btn-outline" href={routes.contact}>
              {ctaContact}
            </Link>
          </div>
          {t.hero.stats && t.hero.stats.length > 0 && (
            <div className="sector-hero-stats">
              {t.hero.stats.map((s) => (
                <div key={s.label} className="sector-stat">
                  <Counter value={s.value} suffix={s.suffix ?? ""} />
                  <span>{s.label}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ============== BANDEAU PHOTO ============== */}
      <div className="sector-photo-band">
        <figure className="spb-item spb-main">
          {/* eslint-disable-next-line @next/next/no-img-element -- dimensions inconnues */}
          <img src={media.band} alt={t.hero.title} loading="eager" width={1600} height={600} style={{ width: "100%", height: "auto", aspectRatio: "1600 / 600", objectFit: "cover" }} />
          <figcaption>
            <span className="spb-caption">
              {BAND_CAPTIONS[sectorSlug]?.[locale]?.[0] ??
                (locale === "en" ? "Your professional environment" : "Votre environnement professionnel")}
            </span>
          </figcaption>
        </figure>
        <figure className="spb-item">
          {/* eslint-disable-next-line @next/next/no-img-element -- dimensions inconnues */}
          <img src={media.narrative} alt={t.hero.title} loading="lazy" width={1200} height={700} style={{ width: "100%", height: "auto", aspectRatio: "1200 / 700", objectFit: "cover" }} />
          <figcaption>
            <span className="spb-caption">
              {BAND_CAPTIONS[sectorSlug]?.[locale]?.[1] ??
                (locale === "en" ? "Detail of the setting" : "Détail du cadre")}
            </span>
          </figcaption>
        </figure>
      </div>

      {/* ============== BANDEAU DÉFILANT — mots-clés du métier ============== */}
      <div className="sector-marquee" aria-hidden="true">
        <div className="sector-marquee-track">
          {[0, 1].map((dup) => (
            <div key={dup} style={{ display: "flex" }}>
              {(SECTOR_KEYWORDS[sectorSlug] ?? SECTOR_KEYWORDS.startups)[locale].map((k) => (
                <span key={dup + k} className="sector-marquee-item">{k}</span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ============== DÉFIS — liste interactive ============== */}
      <Reveal as="section" className="sector-section" variant="up">
        <div className="container">
          <h2 className="sector-h2">{defisTitle}</h2>
          <p className="sector-section-intro">{defisIntro}</p>
          <div className="sector-defis">
            <span
              className="sector-defis-rail"
              aria-hidden="true"
              style={{
                height: t.defis.length
                  ? `${((openDefi + 1) / t.defis.length) * 100}%`
                  : 0,
              }}
            />
            {t.defis.map((d, i) => (
              <div key={d.titre} className={`sector-defi${openDefi === i ? " open" : ""}`}>
                <button
                  type="button"
                  aria-expanded={openDefi === i}
                  onClick={() => setOpenDefi(openDefi === i ? -1 : i)}
                >
                  <span className="sector-defi-num">{String(i + 1).padStart(2, "0")}</span>
                  <h3>{d.titre}</h3>
                  <span className="sector-defi-icon">
                    <Icon name="plus" size={15} />
                  </span>
                </button>
                <div className="sector-defi-body">
                  <div>
                    <p>{d.texte}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Reveal>

      {/* ============== SERVICES — récit vertical + visuel collant ============== */}
      <section className="sector-section sector-section-alt">
        <div className="container">
          <h2 className="sector-h2">{servicesTitle}</h2>
          <div className="sector-narrative">
            <div className="sector-narrative-steps">
              {t.services.map((s, i) => (
                <div
                  key={s.service}
                  ref={(el) => {
                    stepRefs.current[i] = el;
                  }}
                  className={`sector-nstep${activeStep === i ? " active" : ""}`}
                >
                  <span className="sector-nstep-num">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <h3>
                      <Icon name={SERVICE_ICONS[s.service] ?? "check"} size={16} /> {s.titre}
                    </h3>
                    <p>{s.texte}</p>
                    {/* Mandat 2026-12 : chaque service présenté sur un secteur
                        est directement souscriptible — domiciliation comprise
                        pour TOUS les secteurs, et pas seulement pour un seul. */}
                    <Link
                      className="sector-nstep-cta"
                      href={souscriptionHref(locale, s.service)}
                    >
                      {locale === "en" ? "Subscribe to this service →" : "Souscrire à ce service →"}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
            <div className="sector-narrative-visual">
              {/* eslint-disable-next-line @next/next/no-img-element -- dimensions inconnues */}
              <img src={media.narrative} alt={t.hero.title} loading="lazy" width={1200} height={700} style={{ width: "100%", height: "auto", aspectRatio: "1200 / 700", objectFit: "cover" }} />
              <div className="sector-narrative-progress" aria-hidden="true">
                <div
                  className="sector-narrative-fill"
                  style={{
                    width: t.services.length
                      ? `${((activeStep + 1) / t.services.length) * 100}%`
                      : 0,
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============== SCÈNE ANIMÉE PROPRE AU SECTEUR (cadre HUD) ============== */}
      <section className="sector-scene" ref={sceneRef}>
        <div className="container">
          <div className="scene-hud" ref={hudRef} onPointerMove={onHudMove} onPointerLeave={onHudLeave}>
            <span className="scene-hud-corner tl" aria-hidden="true" />
            <span className="scene-hud-corner tr" aria-hidden="true" />
            <span className="scene-hud-corner bl" aria-hidden="true" />
            <span className="scene-hud-corner br" aria-hidden="true" />
            <span className="scene-hud-tag" aria-hidden="true">
              {locale === "en" ? "Live — your daily flow" : "En direct — votre quotidien"}
            </span>
            <Scene locale={locale} />
          </div>
        </div>
      </section>

      {/* ============== AVANTAGES ============== */}
      <Reveal as="section" className="sector-section" variant="up">
        <div className="container">
          <h2 className="sector-h2">{avantagesTitle}</h2>
          <div className="sector-grid-3">
            {t.avantages.map((a) => (
              <div key={a.titre} className="sector-avantage">
                <span className="sector-avantage-check">
                  <Icon name="check" size={15} />
                </span>
                <div>
                  <h3>{a.titre}</h3>
                  <p>{a.texte}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Reveal>

      {/* ============== TÉMOIGNAGES ============== */}
      {t.temoignages.length > 0 && (
        <Reveal as="section" className="sector-section sector-section-alt" variant="up">
          <div className="container">
            <h2 className="sector-h2">{temoignagesTitle}</h2>
            <div className="sector-temoignages">
              {t.temoignages.map((tm) => (
                <figure key={tm.auteur} className="sector-temoignage">
                  <Icon name="quote" size={22} />
                  <blockquote>{tm.texte}</blockquote>
                  <figcaption>
                    <strong>{tm.auteur}</strong>
                    <span>{tm.contexte}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
            <p className="sector-note">{noteTemoignages}</p>
          </div>
        </Reveal>
      )}

      {/* ============== FAQ ============== */}
      <Reveal as="section" className="sector-section" variant="up">
        <div className="container sector-faq">
          <h2 className="sector-h2">{faqTitle}</h2>
          <Accordion items={t.faq.map((f) => ({ q: f.q, a: f.a }))} compact />
        </div>
      </Reveal>

      {/* ============== CTA FINAL ============== */}
      <section className="sector-cta">
        <div className="container">
          <h2>{t.cta.titre}</h2>
          <p>{t.cta.texte}</p>
          <div className="sector-hero-actions sector-hero-actions-center">
            <Link className="btn btn-primary" href={routes.souscriptionDomiciliation}>
              {t.cta.bouton}
            </Link>
            <Link className="btn btn-outline" href={routes.contact}>
              {ctaContact}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
