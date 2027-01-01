"use client";

/**
 * FEDPAWA — Combobox (liste déroulante avec recherche instantanée)
 * Utilisé par GeneriqueFormulaire pour le champ « type de contrat » :
 * l'utilisateur saisit les premiers termes (ex. « audit ») et la liste
 * filtre les types contenant ces termes, groupés par catégorisation
 * exactement comme dans la grille tarifaire officielle.
 */

import { useEffect, useMemo, useRef, useState } from "react";

export type ComboboxOption = { value: string; label: string; price?: number };
export type ComboboxGroup = { label: string; options: ComboboxOption[] };

function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

interface ComboboxFieldProps {
  id: string;
  name: string;
  label: string;
  placeholder?: string;
  required?: boolean;
  groups: ComboboxGroup[];
  value: string;
  onChange: (value: string) => void;
  error?: boolean;
  /** Mention d'aide affichée sous le champ (HTML contrôlé : {supportHref} remplacé). */
  helpNoteHtml?: string;
  supportHref?: string;
}

export default function ComboboxField({
  id,
  name,
  label,
  placeholder,
  required,
  groups,
  value,
  onChange,
  error,
  helpNoteHtml,
  supportHref,
}: ComboboxFieldProps) {
  const labelOf = (v: string): string =>
    groups.flatMap((g) => g.options).find((o) => o.value === v)?.label ?? v;
  const priceOf = (v: string): number | undefined =>
    groups.flatMap((g) => g.options).find((o) => o.value === v)?.price;

  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Options filtrées : tous les mots saisis doivent apparaître dans le libellé
  const filtered = useMemo(() => {
    const q = normalize(query.trim());
    if (!q) return groups;
    const words = q.split(/\s+/).filter(Boolean);
    return groups
      .map((g) => ({
        label: g.label,
        options: g.options.filter((o) => {
          const n = normalize(o.label);
          return words.every((w) => n.includes(w));
        }),
      }))
      .filter((g) => g.options.length > 0);
  }, [groups, query]);

  const flat = useMemo(() => filtered.flatMap((g) => g.options), [filtered]);

  // Fermeture au clic extérieur
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
        setQuery("");
      }
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  useEffect(() => {
    if (open) setActiveIndex(0);
  }, [open, query]);

  const select = (v: string) => {
    onChange(v);
    setQuery("");
    setOpen(false);
    inputRef.current?.focus();
  };

  const priceText = (p?: number) =>
    p === undefined ? "" : p > 0 ? `${p.toLocaleString("fr-FR")} FCFA` : "Sur devis personnalisé";

  return (
    <div className="form-group" ref={rootRef} style={{ position: "relative" }}>
      <label htmlFor={id}>
        {label} {required && <em className="req">*</em>}
      </label>

      <div style={{ position: "relative" }}>
        <input
          id={id}
          name={name}
          ref={inputRef}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-autocomplete="list"
          autoComplete="off"
          className={`form-control ${error ? "error" : ""}`}
          style={{ paddingRight: 34 }}
          placeholder={placeholder}
          value={open ? query : value ? labelOf(value) : ""}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              if (!open) setOpen(true);
              else setActiveIndex((i) => Math.min(i + 1, flat.length - 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActiveIndex((i) => Math.max(i - 1, 0));
            } else if (e.key === "Enter") {
              if (open && flat[activeIndex]) {
                e.preventDefault();
                select(flat[activeIndex].value);
              }
            } else if (e.key === "Escape") {
              setOpen(false);
              setQuery("");
            }
          }}
        />
        {value && !open && (
          <button
            type="button"
            aria-label="Effacer la sélection"
            onClick={() => onChange("")}
            style={{
              position: "absolute",
              right: 10,
              top: "50%",
              transform: "translateY(-50%)",
              background: "none",
              border: "none",
              cursor: "pointer",
              fontSize: "1rem",
              lineHeight: 1,
              color: "var(--color-text-muted)",
              padding: 4,
            }}
          >
            ✕
          </button>
        )}
        {!value && (
          <span
            aria-hidden
            style={{
              position: "absolute",
              right: 12,
              top: "50%",
              transform: "translateY(-50%)",
              color: "var(--color-text-muted)",
              fontSize: "0.7rem",
              pointerEvents: "none",
            }}
          >
            ▼
          </span>
        )}
      </div>

      {open && (
        <div
          role="listbox"
          aria-label={label}
          style={{
            position: "absolute",
            zIndex: 50,
            left: 0,
            right: 0,
            top: "100%",
            // Mandat 2027-01 : la liste est DIRECTEMENT COLLÉE au champ
            // d'input, comme un véritable drop-down (aucun espace entre
            // le champ et les options ; bord supérieur droit).
            marginTop: 0,
            maxHeight: 280,
            overflowY: "auto",
            background: "var(--color-bg-main, #fff)",
            border: "1px solid var(--color-border, #ddd)",
            borderTop: "1px solid var(--color-border, #ddd)",
            borderRadius: "0 0 8px 8px",
            boxShadow: "0 12px 32px rgba(8,12,24,0.18)",
          }}
        >
          {flat.length === 0 && (
            <p style={{ padding: "12px 14px", margin: 0, fontSize: "0.85rem", color: "var(--color-text-muted)" }}>
              Aucun type de contrat ne correspond à « {query.trim()} ».
            </p>
          )}
          {filtered.map((g) => (
            <div key={g.label}>
              <div
                style={{
                  padding: "8px 14px 4px",
                  fontSize: "0.72rem",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                  color: "var(--color-text-muted)",
                }}
              >
                {g.label}
              </div>
              {g.options.map((o) => {
                const idx = flat.indexOf(o);
                const isActive = idx === activeIndex;
                const isSelected = o.value === value;
                return (
                  <div
                    key={o.value}
                    role="option"
                    aria-selected={isSelected}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      select(o.value);
                    }}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 10,
                      alignItems: "center",
                      padding: "9px 14px",
                      cursor: "pointer",
                      fontSize: "0.88rem",
                      background: isActive ? "var(--color-bg-alt, #f1f5f9)" : "transparent",
                      fontWeight: isSelected ? 700 : 400,
                      color: "var(--color-text-main, #222)",
                    }}
                  >
                    <span>{o.label}</span>
                    <span style={{ fontSize: "0.75rem", color: "var(--color-text-muted)", whiteSpace: "nowrap" }}>
                      {priceText(o.price)}
                    </span>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      )}

      {helpNoteHtml && (
        <p
          className="field-hint"
          style={{
            marginTop: 8,
            marginBottom: 0,
            fontSize: "0.83rem",
            lineHeight: 1.55,
            color: "var(--color-text-muted)",
            background: "var(--color-bg-alt, #f8fafc)",
            border: "1px dashed var(--color-border, #e2e8f0)",
            borderRadius: 8,
            padding: "10px 12px",
          }}
          dangerouslySetInnerHTML={{
            __html: helpNoteHtml.replace(/\{supportHref\}/g, supportHref ?? "/espace-client?tab=support"),
          }}
        />
      )}
    </div>
  );
}
