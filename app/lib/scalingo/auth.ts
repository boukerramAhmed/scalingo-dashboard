import "server-only";

import { AUTH_EXCHANGE_URL, getApiToken } from "./config";

type CachedBearer = {
  token: string;
  expiresAt: number;
};

let cached: CachedBearer | null = null;

const SAFETY_MARGIN_MS = 60_000;
const DEFAULT_TTL_MS = 60 * 60 * 1000;

export async function getBearerToken(): Promise<string> {
  const now = Date.now();
  if (cached && cached.expiresAt - SAFETY_MARGIN_MS > now) {
    return cached.token;
  }

  const apiToken = getApiToken();
  const basic = Buffer.from(`:${apiToken}`).toString("base64");

  const res = await fetch(AUTH_EXCHANGE_URL, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: `Basic ${basic}`,
    },
    cache: "no-store",
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(
      `Scalingo token exchange failed: ${res.status} ${res.statusText}${body ? ` — ${body}` : ""}`,
    );
  }

  const data = (await res.json()) as { token?: string };
  if (!data.token) {
    throw new Error("Scalingo token exchange returned no token");
  }

  cached = { token: data.token, expiresAt: now + DEFAULT_TTL_MS };
  return data.token;
}
