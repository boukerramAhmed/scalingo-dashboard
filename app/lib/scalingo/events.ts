import "server-only";

import { scalingoFetch } from "./client";
import type { Pagination, ScalingoEvent } from "./types";

export async function listEvents(
  name: string,
  { perPage = 30 }: { perPage?: number } = {},
): Promise<{ events: ScalingoEvent[]; pagination?: Pagination }> {
  const data = await scalingoFetch<{
    events: ScalingoEvent[];
    meta?: { pagination?: Pagination };
  }>(
    `/apps/${encodeURIComponent(name)}/events?per_page=${perPage}`,
    { revalidate: 0, tags: [`app:${name}:events`] },
  );
  return { events: data.events, pagination: data.meta?.pagination };
}
