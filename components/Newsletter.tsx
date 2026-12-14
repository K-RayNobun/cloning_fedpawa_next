"use client";

import { useState } from "react";
import { Icon } from "./icons";

interface NewsletterProps {
  title: string;
  text: string;
  buttonText: string;
  placeholder: string;
  successText: string;
  errorText: string;
}

export function Newsletter({ title, text, buttonText, placeholder, successText, errorText }: NewsletterProps) {
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [email, setEmail] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("sending");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (res.ok) {
        setStatus("success");
        setEmail("");
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  };

  return (
    <section className="newsletter-section section-padding">
      <div className="container">
        <div className="newsletter-card">
          <div className="newsletter-content">
            <h3>{title}</h3>
            <p>{text}</p>
          </div>
          <form className="newsletter-form" onSubmit={handleSubmit}>
            <div className="newsletter-input-group">
              <input
                type="email"
                className="form-control"
                placeholder={placeholder}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={status === "sending" || status === "success"}
              />
              <button type="submit" className="btn btn-primary" disabled={status === "sending" || status === "success"}>
                {status === "sending" ? "Inscription…" : buttonText}
              </button>
            </div>
            {status === "success" && (
              <div className="newsletter-success">
                <Icon name="check" size={18} />
                <span>{successText}</span>
              </div>
            )}
            {status === "error" && (
              <div className="newsletter-error">
                <Icon name="info" size={18} />
                <span>{errorText}</span>
              </div>
            )}
            <p className="newsletter-privacy">Vos données ne sont pas revendues ni partagées. Désabonnement en un clic.</p>
          </form>
        </div>
      </div>
    </section>
  );
}

export default Newsletter;