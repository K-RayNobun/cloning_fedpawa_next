// ==========================================================
// FEDPAWA — client API REST Laravel (frontend pur, zéro accès DB)
// Base : NEXT_PUBLIC_API_URL. Helper fetch typé + gestion erreurs unifiée.
// ==========================================================

// Audit 2026-12-24 : en production, l'absence de NEXT_PUBLIC_API_URL doit
// échouer BRUYAMMENT au build (avant : fallback silencieux localhost:8000 =>
// la page de paiement appelait 127.0.0.1 chez le client final).
const rawApiUrl = process.env.NEXT_PUBLIC_API_URL;
if (process.env.NODE_ENV === "production" && !rawApiUrl) {
  throw new Error(
    "FEDPAWA: NEXT_PUBLIC_API_URL est absente en build production — " +
      "l'API ne peut pas être devinée (l'ancien fallback localhost:8000 est interdit).",
  );
}
export const API_BASE_URL = rawApiUrl ?? "http://localhost:8000";

// KEEN-0004 : couplage explicite par import (plus d'état global posé sur
// `window.__fedpawa*` par un autre module) — le client API importe le
// loader directement ; l'appel est sans effet tant qu'aucun provider
// n'est monté, mais la chaîne de dépendance est statique et vérifiable.
import { startGlobalLoading, stopGlobalLoading } from "@/components/ui/GlobalLoaderContext";

/** Erreur API unifiée : status HTTP + message serveur ou réseau. */
export class ApiError extends Error {
  status: number;
  /** Corps brut de la réponse d'erreur (utile pour validation Laravel). */
  body: unknown;

  constructor(status: number, message: string, body?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.body = body;
  }
}

export interface ApiErrorBody {
  message?: string;
  errors?: Record<string, string[]>;
}

export type ApiInit = Omit<RequestInit, "body"> & {
  body?: unknown;
  /** KEEN-0050 : délai maximal en ms (défaut 30 s — opérations de
   * paiement/signature re-soumissibles : l'UI n'est plus laissée dans un
   * spinner infini qui autorise une double soumission). */
  timeoutMs?: number;
};

/** Délai par défaut des appels API (ms). */
export const DEFAULT_API_TIMEOUT_MS = 30_000;

function buildUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  const base = API_BASE_URL.replace(/\/+$/, "");
  const suffix = path.startsWith("/") ? path : `/${path}`;
  return `${base}${suffix}`;
}

function buildHeaders(init: ApiInit): HeadersInit {
  const headers = new Headers(init.headers);
  if (init.body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  return headers;
}

async function parseBody(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

/** Helper fetch typé vers l'API Laravel.
 * - Préfixe NEXT_PUBLIC_API_URL automatiquement (sauf URL absolue).
 * - Sérialise `body` en JSON + Content-Type automatiques.
 * - Rejette ApiError pour toute réponse non-2xx (message serveur si présent).
 * - Rejette ApiError status 0 en cas d'erreur réseau.
 */
export async function apiFetch<T = unknown>(
  path: string,
  init: ApiInit = {},
): Promise<T> {
  const { body, timeoutMs, ...rest } = init;
  const method = (init.method || "GET").toUpperCase();
  let response: Response;

  // Notifier le début du chargement (côté client uniquement)
  if (typeof window !== "undefined") {
    startGlobalLoading(method);
  }

  // KEEN-0050 : tout appel est borné dans le temps (AbortSignal.timeout) —
  // une API en TCP-hang ne laisse plus l'UI pendre indéfiniment.
  const signal = timeoutMs
    ? AbortSignal.timeout(timeoutMs)
    : rest.signal ?? AbortSignal.timeout(DEFAULT_API_TIMEOUT_MS);
  try {
    response = await fetch(buildUrl(path), {
      credentials: "include",
      ...rest,
      signal,
      headers: buildHeaders(init),
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (err) {
    if (typeof window !== "undefined") {
      stopGlobalLoading(method);
    }
    if (err instanceof DOMException && err.name === "TimeoutError") {
      throw new ApiError(0, "Délai d'attente dépassé. Réessayez.");
    }
    throw new ApiError(0, "Erreur réseau : API inaccessible.");
  }

  if (!response.ok) {
    const parsed = (await parseBody(response).catch(() => null)) as
      | ApiErrorBody
      | null;
    const message =
      parsed?.message ?? `Erreur API (${response.status} ${response.statusText}).`;
    if (typeof window !== "undefined") {
      stopGlobalLoading(method);
    }
    throw new ApiError(response.status, message, parsed ?? null);
  }

  if (typeof window !== "undefined") {
    stopGlobalLoading(method);
  }

  return (await parseBody(response)) as T;
}

/** GET typé. */
export function apiGet<T = unknown>(path: string, init?: ApiInit): Promise<T> {
  return apiFetch<T>(path, { ...init, method: "GET" });
}

/** POST typé (body sérialisé en JSON). */
export function apiPost<T = unknown>(
  path: string,
  body?: unknown,
  init?: ApiInit,
): Promise<T> {
  return apiFetch<T>(path, { ...init, method: "POST", body });
}

/** PUT typé. */
export function apiPut<T = unknown>(
  path: string,
  body?: unknown,
  init?: ApiInit,
): Promise<T> {
  return apiFetch<T>(path, { ...init, method: "PUT", body });
}

/** DELETE typé. */
export function apiDelete<T = unknown>(
  path: string,
  init?: ApiInit,
): Promise<T> {
  return apiFetch<T>(path, { ...init, method: "DELETE" });
}

/** Create a subscription draft via the Laravel API. */
export async function createDraft<T = unknown>(
  body: Record<string, unknown>,
  init: Record<string, unknown> = {}
): Promise<T> {
  return apiFetch<T>("/api/v1/souscription/draft", {
    method: "POST",
    body,
    ...init,
  });
}
