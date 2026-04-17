import "server-only";

import { scalingoFetch } from "./client";

export async function getLogsUrl(name: string): Promise<string> {
  const data = await scalingoFetch<{ logs_url: string }>(
    `/apps/${encodeURIComponent(name)}/logs`,
    { revalidate: 0 },
  );
  return data.logs_url;
}
