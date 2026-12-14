"use client";

import { useEffect, useRef, useState } from "react";

// Composant 9 — Reveal au scroll : apparition décalée via IntersectionObserver,
// direction au choix, jamais rejouée, désactivée si prefers-reduced-motion.
export default function Reveal({
  as: Tag = "div",
  className = "",
  variant = "up", // up | left | right | zoom
  delay = 0,
  children,
  ...rest
}) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setInView(true);
      return;
    }
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const variantClass = variant !== "up" ? `reveal-${variant}` : "";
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
