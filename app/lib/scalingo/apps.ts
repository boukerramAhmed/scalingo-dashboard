import "server-only";

import { scalingoFetch } from "./client";
import type {
  Pagination,
  ScalingoApp,
  ScalingoContainer,
} from "./types";

export async function listApps(): Promise<ScalingoApp[]> {
  const data = await scalingoFetch<{ apps: ScalingoApp[] }>("/apps", {
    revalidate: 15,
    tags: ["apps"],
  });
  return data.apps;
}

export async function getApp(name: string): Promise<ScalingoApp> {
  const data = await scalingoFetch<{ app: ScalingoApp }>(
    `/apps/${encodeURIComponent(name)}`,
    { revalidate: 10, tags: [`app:${name}`] },
  );
  return data.app;
}

export async function listContainers(
  name: string,
): Promise<ScalingoContainer[]> {
  const data = await scalingoFetch<{ containers: ScalingoContainer[] }>(
    `/apps/${encodeURIComponent(name)}/containers`,
    { revalidate: 0 },
  );
  return data.containers;
}

export async function scaleApp(
  name: string,
  containers: Array<Pick<ScalingoContainer, "name" | "amount" | "size">>,
): Promise<void> {
  await scalingoFetch<unknown>(`/apps/${encodeURIComponent(name)}/scale`, {
    method: "POST",
    body: { containers },
  });
}

export type { Pagination };
