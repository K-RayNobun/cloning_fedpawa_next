"use client";

import { useEffect, useRef, useState } from "react";

// Compteur animé : s'anime UNE SEULE fois à l'apparition (IntersectionObserver),
// jamais à chaque retour dans le viewport (§3.3 et §5.4 du cahier des charges).
export default function Counter({ value, suffix = "", prefix = "" }) {
  const ref = useRef(null);
  const [display, setDisplay] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (value === null || value === undefined) return;
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDisplay(value);
      setDone(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting || done) return;
        io.disconnect();
        setDone(true);
        const duration = 1200;
        const start = performance.now();
        const tick = (now) => {
          const p = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - p, 3);
          setDisplay(Math.round(value * eased));
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      },
      { threshold: 0.5 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [value, done]);

  if (value === null || value === undefined) {
    return <strong className="stat-item-value" ref={ref}>—</strong>;
  }

  return (
    <strong className="stat-item-value" ref={ref}>
      {prefix}
      {display.toLocaleString("fr-FR")}
      {suffix}
    </strong>
  );
}
