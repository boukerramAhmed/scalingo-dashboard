import "server-only";

import { scalingoFetch } from "./client";
import type { ScalingoVariable } from "./types";

export async function listVariables(
  name: string,
): Promise<ScalingoVariable[]> {
  const data = await scalingoFetch<{ variables: ScalingoVariable[] }>(
    `/apps/${encodeURIComponent(name)}/variables`,
    { revalidate: 0, tags: [`app:${name}:env`] },
  );
  return data.variables;
}
