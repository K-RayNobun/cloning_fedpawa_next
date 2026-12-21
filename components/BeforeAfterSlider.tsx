"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "./icons";

// Composant 10 — Slider avant / après : poignée draggable (souris + tactile),
// clip-path animé, labels « Avant » / « Après ». Accessible au clavier.
export default function BeforeAfterSlider({ before, after, locale = "fr" }) {
  const [pos, setPos] = useState(50);
  const ref = useRef<HTMLDivElement | null>(null);
  const dragging = useRef(false);

  const setFromClientX = useCallback((clientX) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    // Vague 3 : la poignée doit atteindre les deux extrémités (0 % et 100 %).
    setPos(Math.min(100, Math.max(0, pct)));
  }, []);

  useEffect(() => {
    const onMove = (e) => {
      if (!dragging.current) return;
      const x = e.touches ? e.touches[0].clientX : e.clientX;
      setFromClientX(x);
    };
    const onUp = () => (dragging.current = false);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("touchmove", onMove, { passive: true });
    window.addEventListener("mouseup", onUp);
    window.addEventListener("touchend", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("mouseup", onUp);
      window.removeEventListener("touchend", onUp);
    };
  }, [setFromClientX]);

  const onDown = (e) => {
    dragging.current = true;
    const x = e.touches ? e.touches[0].clientX : e.clientX;
    setFromClientX(x);
  };

  const onKey = (e) => {
    // Audit #40 : flèches = ±5 %, PageUp/PageDown = ±20 %, Home/End = extrêmes
    // (0 % et 100 %) — le clavier doit atteindre les mêmes extrêmes que la souris.
    if (e.key === "ArrowLeft") setPos((p) => Math.max(0, p - 5));
    if (e.key === "ArrowRight") setPos((p) => Math.min(100, p + 5));
    if (e.key === "PageUp") setPos((p) => Math.max(0, p - 20));
    if (e.key === "PageDown") setPos((p) => Math.min(100, p + 20));
    if (e.key === "Home") setPos(0);
    if (e.key === "End") setPos(100);
  };

  const t = locale === "en" ? { before: "Before", after: "After", hint: "Drag the handle to compare." } : { before: "Avant", after: "Après", hint: "Faites glisser la poignée pour comparer." };

  return (
    <div className="ba-wrap">
      <div
        className="ba-slider"
        ref={ref}
        onMouseDown={onDown}
        onTouchStart={onDown}
        role="slider"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(pos)}
        aria-label={t.hint}
        tabIndex={0}
        onKeyDown={onKey}
      >
        <div className="ba-side ba-side-sans">
          <span className="ba-tag">{t.before}</span>
          <h4 className="ba-title">{before.title}</h4>
          <ul className="ba-list">
            {before.items.map((b, i) => (
              <li key={i}>
                <Icon name="close" size={13} /> {b}
              </li>
            ))}
          </ul>
        </div>

        <div className="ba-side ba-side-avec" style={{ clipPath: `inset(0 0 0 ${pos}%)` }}>
          <span className="ba-tag">{t.after}</span>
          <h4 className="ba-title">{after.title}</h4>
          <ul className="ba-list">
            {after.items.map((b, i) => (
              <li key={i}>
                <Icon name="check" size={13} /> {b}
              </li>
            ))}
          </ul>
        </div>

        <div className="ba-handle" style={{ left: `${pos}%` }} aria-hidden="true" />
      </div>
      <p className="ba-hint">⟷ {t.hint}</p>
    </div>
  );
}
