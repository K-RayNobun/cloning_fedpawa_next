// ==========================================================
// FEDPAWA — Écrans de garde (zones admin) : loader de vérification
// et carte d'erreur réessayable. Jamais le contenu protégé tant
// que le rôle n'est pas confirmé côté serveur (GET /auth/me).
// ==========================================================

"use client";

// Le keyframes global s'appelle fp-verif-spin (legacy-complex.css).
function Spinner({ size = 28 }: { size?: number }) {
  return (
    <span
      aria-hidden="true"
      style={{
        width: size,
        height: size,
        display: "inline-block",
        borderRadius: "50%",
        border: "3px solid var(--color-border)",
        borderTopColor: "var(--color-gold, #D4AF37)",
        animation: "fp-verif-spin 0.9s linear infinite",
      }}
    />
  );
}

export function GuardChecking({ locale = "fr" }: { locale?: "fr" | "en" }) {
  const label = locale === "en" ? "Checking access…" : "Vérification des accès…";
  return (
    <div
      style={{
        minHeight: "60vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
      aria-busy="true"
      role="status"
    >
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
        <Spinner size={28} />
        <span style={{ color: "var(--color-text-muted)", fontSize: "0.9rem" }}>{label}</span>
      </div>
    </div>
  );
}

export function GuardError({ locale = "fr" }: { locale?: "fr" | "en" }) {
  const title = locale === "en" ? "Access verification failed" : "Vérification des accès impossible";
  const text =
    locale === "en"
      ? "The access-control service is currently unreachable. For security reasons, this area stays locked. Please try again."
      : "Le service de contrôle d'accès est momentanément injoignable. Par mesure de sécurité, cette espace reste verrouillée. Veuillez réessayer.";
  const retry = locale === "en" ? "Retry" : "Réessayer";
  return (
    <div
      style={{
        minHeight: "60vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
      }}
    >
      <div
        style={{
          maxWidth: 460,
          width: "100%",
          border: "1px solid var(--color-border)",
          borderRadius: 14,
          padding: 28,
          background: "var(--color-bg-alt, transparent)",
          textAlign: "center",
        }}
        role="alert"
      >
        <div style={{ fontSize: 34, marginBottom: 8 }} aria-hidden="true">
          🔒
        </div>
        <h2 style={{ fontSize: "1.05rem", marginBottom: 8, color: "var(--color-heading)" }}>{title}</h2>
        <p style={{ fontSize: "0.9rem", color: "var(--color-text-muted)", lineHeight: 1.6, marginBottom: 18 }}>
          {text}
        </p>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => window.location.reload()}
        >
          {retry}
        </button>
      </div>
    </div>
  );
}
