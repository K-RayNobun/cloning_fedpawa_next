"use client";

import { useEffect, useRef, useState } from "react";

// Composant 9 — Reveal au scroll : apparition décalée via IntersectionObserver,
// direction au choix, jamais rejouée, désactivée si prefers-reduced-motion.
export default function Reveal({
  as: Tag_ = "div",
  className = "",
  variant = "up", // up | left | right | zoom
  delay = 0,
  children,
  ...rest
}) {
  const ref = useRef<HTMLElement | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setInView(true);
      return;
    }
    const el = ref.current;
    if (!el) return;
    // F23 (audit défaillance 23) : seuil abaissé à 0.05 et rootMargin -40px —
    // les éléments déjà dans le viewport au montage sont révélés immédiatement
    // (plus de grandes zones vides sur scroll rapide / lien d'ancre / clavier).
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight - 40) {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.05, rootMargin: "0px 0px -40px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const variantClass = variant !== "up" ? `reveal-${variant}` : "";
  const Tag: any = Tag_;
  return (
    <Tag
      ref={ref}
      className={`reveal ${variantClass} ${inView ? "in" : ""} ${className}`}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
      {...rest}
    >
      {children}
    </Tag>
  );
}
