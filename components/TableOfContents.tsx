"use client";

import { useEffect, useState } from "react";
import { Icon } from "./icons";

// Composant 6 — Sommaire scrollspy + barre de progression de lecture :
// sommaire sticky (desktop) / barre horizontale (mobile), section active en or.
export default function TableOfContents({ items, title }) {
  const [active, setActive] = useState(items[0]?.id || "");
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let raf = null;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = null;
        const doc = document.documentElement;
        const scrolled = window.scrollY;
        const height = doc.scrollHeight - window.innerHeight;
        setProgress(height > 0 ? Math.min(1, scrolled / height) : 0);

        let current = items[0]?.id || "";
        for (const it of items) {
          const el = document.getElementById(it.id);
          if (el && el.getBoundingClientRect().top <= 120) current = it.id;
        }
        setActive(current);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [items]);

  return (
    <>
      <div className="reading-progress" aria-hidden="true">
        <div className="reading-progress-bar" style={{ width: `${progress * 100}%` }} />
      </div>

      {items.length > 0 ? (
        <nav className="toc" aria-label={title}>
          <span className="toc-title">
            <Icon name="steps" size={14} /> {title}
          </span>
          <ol>
            {items.map((it) => (
              <li key={it.id}>
                <a href={`#${it.id}`} className={active === it.id ? "is-active" : ""} aria-current={active === it.id ? "true" : undefined}>
                  {it.label}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      ) : null}
    </>
  );
}

/* Barre sticky mobile (chips horizontales) — même logique de détection. */
export function TocMobileBar({ items, title }) {
  const [active, setActive] = useState(items[0]?.id || "");

  useEffect(() => {
    let raf = null;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = null;
        let current = items[0]?.id || "";
        for (const it of items) {
          const el = document.getElementById(it.id);
          if (el && el.getBoundingClientRect().top <= 120) current = it.id;
        }
        setActive(current);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [items]);

  if (!items.length) return null;
  return (
    <nav className="toc-mobile" aria-label={title}>
      {items.map((it) => (
        <a key={it.id} href={`#${it.id}`} className={active === it.id ? "is-active" : ""}>
          {it.label}
        </a>
      ))}
    </nav>
  );
}
