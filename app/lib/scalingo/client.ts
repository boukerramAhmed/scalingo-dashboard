import "server-only";

import { getBearerToken } from "./auth";
import { getApiBaseUrl } from "./config";

export type FetchOptions = {
  method?: "GET" | "POST" | "PATCH" | "DELETE" | "PUT";
  body?: unknown;
  revalidate?: number | false;
  tags?: string[];
  timeoutMs?: number;
};

export class ScalingoError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
    this.name = "ScalingoError";
  }
}

export async function scalingoFetch<T>(
  path: string,
  {
    method = "GET",
    body,
    revalidate = 0,
    tags,
    timeoutMs = 20_000,
  }: FetchOptions = {},
): Promise<T> {
  const bearer = await getBearerToken();
  const url = `${getApiBaseUrl()}${path}`;

  let res: Response;
  try {
    res = await fetch(url, {
      method,
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${bearer}`,
        ...(body ? { "Content-Type": "application/json" } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(timeoutMs),
      next: revalidate === false ? { tags } : { revalidate, tags },
    });
  } catch (e) {
    if (e instanceof DOMException && e.name === "TimeoutError") {
      throw new ScalingoError(
        504,
        `Scalingo ${method} ${path} → timeout après ${timeoutMs}ms`,
      );
    }
    throw e;
  }

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new ScalingoError(
      res.status,
      `Scalingo ${method} ${path} → ${res.status}${text ? `: ${text}` : ""}`,
    );
  }

  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}
