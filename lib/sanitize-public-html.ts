// ============================================================
// FEDPAWA — Assainissement HTML (audit 2026-12-24, CRITIQUE)
//
// Le contenu des publications est rédigé dans l'éditeur admin
// (contentEditable, HTML conservé tel quel) puis rendu tel quel
// sur des pages PUBLIQUES via dangerouslySetInnerHTML : un compte
// admin compromis (ou un copier-coller piégé) produisait une XSS
// persistante capable de voler la session de n'importe quel
// visiteur connecté (token localStorage).
//
// Ce module applique une ALLOWLIST stricte côté rendu public :
//   - balises : texte riche uniquement (pas de script/iframe/object/
//     embed/form/style/link/meta/base/svg/math…) ;
//   - attributs : href/src/alt/title/target/rel — et rien d'autre
//     (tous les on* et les attributs de style sont retirés) ;
//   - URL : http(s), mailto:, tel: et ancres # uniquement —
//     javascript:, data:, vbscript: et tout schéma inconnu retirés ;
//   - <a> forcé en target=_blank + rel="noopener noreferrer" si
//     target présent.
//
// Utilisé pour : contenu des publications (feed public + espace
// client). Les dictionnaires i18n statiques restent rendus direct
// (source interne de confiance).
// ============================================================

const ALLOWED_TAGS = new Set([
  "p", "br", "hr", "strong", "b", "em", "i", "u", "s", "blockquote",
  "h1", "h2", "h3", "h4", "h5", "h6",
  "ul", "ol", "li",
  "a", "img", "figure", "figcaption",
  "table", "thead", "tbody", "tfoot", "tr", "td", "th",
  "span", "div", "code", "pre", "small", "sub", "sup", "mark",
]);

const ALLOWED_ATTRS = new Set(["href", "src", "alt", "title", "target", "rel"]);

function safeUrl(raw: string | null): string | null {
  if (!raw) return null;
  const v = raw.trim().toLowerCase();
  if (v.startsWith("javascript:") || v.startsWith("data:") || v.startsWith("vbscript:")) {
    return null;
  }
  if (/^[a-z][a-z0-9+.-]*:/i.test(raw) && !v.startsWith("http:") && !v.startsWith("https:") && !v.startsWith("mailto:") && !v.startsWith("tel:")) {
    return null; // schéma non autorisé
  }
  return raw;
}

/**
 * KEEN-0038 : le saniteur est ISOMORPHE — plus de no-op silencieux en SSR.
 * Côté serveur (pas de DOMParser), un assainissement dégradé mais réel est
 * appliqué (retrait des blocs dangereux, des attributs on*, des schémas
 * interdits) ; le client ré-applique l'allowlist complète à l'hydratation.
 */
function sanitizeServerFallback(html: string): string {
  return html
    // Blocs porteurs de payloads, contenus compris.
    .replace(/<\s*(script|style|iframe|object|embed|form|svg|math|base|meta|link|template)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, "")
    .replace(/<\s*(script|style|iframe|object|embed|form|svg|math|base|meta|link|template)[^>]*\/>/gi, "")
    .replace(/<\s*(script|style|iframe|object|embed|form|svg|math|base|meta|link|template)[^>]*>/gi, "")
    // Attributs d'événement (on*) et javascript:/data:/vbscript:.
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/\s(href|src|action|formaction)\s*=\s*("\s*(javascript|data|vbscript):[^"]*"|'\s*(javascript|data|vbscript):[^']*'|(javascript|data|vbscript):[^\s>]+)/gi, ' $1="#"');
}

/** Assainit du HTML non fiable pour un rendu public (isomorphe). */
export function sanitizePublicHtml(html: string): string {
  if (!html) return "";
  if (typeof window === "undefined") return sanitizeServerFallback(html);
  const doc = new DOMParser().parseFromString(html, "text/html");

  // 1. Retrait des nœuds interdits ENTIERS (y compris leur contenu pour
  // script/style/iframe… qui peuvent porter des payloads).
  doc.body.querySelectorAll("*").forEach((el) => {
    if (!ALLOWED_TAGS.has(el.tagName.toLowerCase())) {
      el.remove();
    }
  });

  // 2. Nettoyage des attributs sur les survivants.
  doc.body.querySelectorAll("*").forEach((el) => {
    const tag = el.tagName.toLowerCase();
    [...el.attributes].forEach((attr) => {
      const name = attr.name.toLowerCase();
      if (!ALLOWED_ATTRS.has(name)) {
        el.removeAttribute(attr.name);
        return;
      }
      if (name === "href" || name === "src") {
        const safe = safeUrl(attr.value);
        if (safe === null) {
          el.removeAttribute(attr.name);
        } else {
          attr.value = safe;
        }
      }
    });
    // <a> : ouverture externe sécurisée
    if (tag === "a") {
      const href = el.getAttribute("href") || "";
      if (/^https?:\/\//i.test(href)) {
        el.setAttribute("target", "_blank");
        el.setAttribute("rel", "noopener noreferrer");
      }
    }
    // <img> : sources externes http(s) uniquement
    if (tag === "img") {
      const src = el.getAttribute("src") || "";
      if (src && !/^(https?:)?\/\//i.test(src) && !src.startsWith("/")) {
        el.removeAttribute("src");
      }
    }
  });

  return doc.body.innerHTML;
}
