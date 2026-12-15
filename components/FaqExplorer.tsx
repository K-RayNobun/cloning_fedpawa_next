"use client";

import { useMemo, useState } from "react";
import Accordion from "./Accordion";
import ContactForm from "./site/ContactForm";
import { Icon } from "./icons";

// Page /faq : B1 recherche instantanée, B2 accordéons thématiques,
// B3 formulaire de relance, état « aucun résultat » proposant B3.
export default function FaqExplorer({ themes, page, ui }) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return themes.map((t) => ({ ...t, items: t.items }));
    return themes
      .map((t) => ({
        ...t,
        items: t.items.filter((it) => it.q.toLowerCase().includes(q) || it.a.toLowerCase().includes(q)),
      }))
      .filter((t) => t.items.length > 0);
  }, [query, themes]);

  const totalResults = filtered.reduce((n, t) => n + t.items.length, 0);
  const empty = query.trim() && totalResults === 0;

  return (
    <>
      <div className="faq-search" role="search">
        <Icon name="search" size={18} className="faq-search-icon" />
        <input
          type="search"
          className="form-control"
          placeholder={page.searchPlaceholder}
          aria-label={page.searchLabel}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {empty ? (
        <div className="faq-empty">
          <p><strong>{page.noResult}</strong></p>
          <p>{page.noResultHelp}</p>
        </div>
      ) : (
        <div className="faq-themes">
          {filtered.map((theme) => (
            <section className="faq-theme" key={theme.slug} id={theme.slug}>
              <h3 className="faq-theme-title">{theme.title}</h3>
              <Accordion items={theme.items} />
            </section>
          ))}
        </div>
      )}

      <div className="faq-form-card" id="question">
        <div className="faq-form-copy">
          <h3>{page.formTitle}</h3>
          <p>{page.formText}</p>
        </div>
        <ContactForm t={ui} compact />
      </div>
    </>
  );
}
