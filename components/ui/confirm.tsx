"use client";

// ============================================================
// FEDPAWA — Boîte de dialogue de confirmation accessible
// (audit Keen KEEN-0063 / KEEN-0067)
//
// Remplace window.alert()/window.confirm() : le feedback devient
// homogène pour des actions homogènes (bannière/dialogue stylés,
// marquables, localisables) et le dialogue est accessible —
// role="dialog", aria-modal, piège de focus, fermeture Escape,
// restitution du focus au déclencheur.
//
// Usage : const ok = await confirmDialog({ message, title? });
// Le <ConfirmDialogHost /> est monté une fois par racine (layouts).
// ============================================================

import { useCallback, useEffect, useRef, useState } from "react";

export interface ConfirmDialogOptions {
  title?: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string | null; // null = boîte d'information (bouton unique)
  danger?: boolean;
}

type PendingRequest = ConfirmDialogOptions & {
  resolve: (ok: boolean) => void;
};

const EVENT_NAME = "fedpawa:confirm-dialog";

/** Boîte de confirmation promise-based, accessible au clavier. */
export function confirmDialog(options: ConfirmDialogOptions): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") {
      resolve(false);
      return;
    }
    window.dispatchEvent(
      new CustomEvent<PendingRequest>(EVENT_NAME, {
        detail: { ...options, resolve },
      })
    );
  });
}

let hostCounter = 0;

export function ConfirmDialogHost({
  confirmLabel = "Confirmer",
  cancelLabel = "Annuler",
  closeLabel = "Fermer",
}: {
  confirmLabel?: string;
  cancelLabel?: string;
  closeLabel?: string;
}) {
  const [pending, setPending] = useState<PendingRequest | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const previousFocus = useRef<HTMLElement | null>(null);
  const idRef = useRef(++hostCounter);

  useEffect(() => {
    const handler = (event: Event) => {
      const detail = (event as CustomEvent<PendingRequest>).detail;
      if (!detail) return;
      previousFocus.current = document.activeElement as HTMLElement | null;
      setPending(detail);
    };
    window.addEventListener(EVENT_NAME, handler);
    return () => window.removeEventListener(EVENT_NAME, handler);
  }, []);

  const close = useCallback(
    (result: boolean) => {
      pending?.resolve(result);
      setPending(null);
      previousFocus.current?.focus?.();
    },
    [pending]
  );

  // Escape ferme + piège de focus Tab dans le dialogue.
  useEffect(() => {
    if (!pending) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close(false);
      } else if (e.key === "Tab" && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          "button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])"
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        } else if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    // Focus initial sur le bouton de confirmation.
    requestAnimationFrame(() => {
      dialogRef.current
        ?.querySelector<HTMLElement>("[data-autofocus]")
        ?.focus();
    });
    return () => document.removeEventListener("keydown", onKey);
  }, [pending, close]);

  if (!pending) return null;

  const isInfo = pending.cancelLabel === null;
  const danger = pending.danger === true;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 10000,
        background: "rgba(10, 20, 36, 0.55)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px",
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`fedpawa-confirm-title-${idRef.current}`}
        aria-describedby={`fedpawa-confirm-msg-${idRef.current}`}
        style={{
          background: "var(--card-bg, #FFFFFF)",
          color: "var(--text-primary, #0A1424)",
          borderRadius: "12px",
          border: "1px solid var(--border-subtle, #E2DDD5)",
          maxWidth: "440px",
          width: "100%",
          padding: "20px 22px",
          boxShadow: "0 18px 48px rgba(10, 20, 36, 0.25)",
        }}
      >
        {pending.title ? (
          <h2
            id={`fedpawa-confirm-title-${idRef.current}`}
            style={{ fontSize: "17px", fontWeight: 600, margin: "0 0 10px" }}
          >
            {pending.title}
          </h2>
        ) : (
          <span id={`fedpawa-confirm-title-${idRef.current}`} className="sr-only">
            {isInfo ? closeLabel : confirmLabel}
          </span>
        )}
        <p
          id={`fedpawa-confirm-msg-${idRef.current}`}
          style={{ fontSize: "15px", lineHeight: 1.5, margin: 0, whiteSpace: "pre-line" }}
        >
          {pending.message}
        </p>
        <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end", marginTop: "18px" }}>
          {!isInfo && (
            <button
              type="button"
              onClick={() => close(false)}
              style={{
                padding: "9px 16px",
                borderRadius: "8px",
                border: "1px solid var(--border-subtle, #E2DDD5)",
                background: "transparent",
                color: "inherit",
                cursor: "pointer",
                fontSize: "14px",
              }}
            >
              {pending.cancelLabel ?? cancelLabel}
            </button>
          )}
          <button
            type="button"
            data-autofocus
            onClick={() => close(true)}
            style={{
              padding: "9px 18px",
              borderRadius: "8px",
              border: "1px solid transparent",
              background: danger ? "var(--danger, #B42318)" : "var(--primary, #15294D)",
              color: "#FFFFFF",
              cursor: "pointer",
              fontSize: "14px",
              fontWeight: 600,
            }}
          >
            {isInfo ? (pending.confirmLabel ?? closeLabel) : (pending.confirmLabel ?? confirmLabel)}
          </button>
        </div>
      </div>
    </div>
  );
}
