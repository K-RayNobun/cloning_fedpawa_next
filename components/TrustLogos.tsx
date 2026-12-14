"use client";

import { Icon } from "./icons";

interface TrustLogosProps {
  title?: string;
  logos: Array<{
    name: string;
    icon: string;
    href?: string;
  }>;
}

export function TrustLogos({ title = "Ils nous font confiance", logos }: TrustLogosProps) {
  return (
    <section className="trust-logos-section section-padding section-alt">
      <div className="container">
        {title && (
          <div className="section-header">
            <span className="section-kicker">{title}</span>
          </div>
        )}
        <div className="trust-logos-grid">
          {logos.map((logo, i) => (
            <div key={i} className="trust-logo-item">
              {logo.href ? (
                <a href={logo.href} target="_blank" rel="noopener noreferrer" className="trust-logo-link">
                  <Icon name={logo.icon} size={48} />
                  <span className="trust-logo-name">{logo.name}</span>
                </a>
              ) : (
                <>
                  <Icon name={logo.icon} size={48} />
                  <span className="trust-logo-name">{logo.name}</span>
                </>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default TrustLogos;