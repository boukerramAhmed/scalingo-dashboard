import "server-only";

import { scalingoFetch } from "./client";
import type { ScalingoApp, ScalingoProject } from "./types";

export async function listProjects(): Promise<ScalingoProject[]> {
  const data = await scalingoFetch<{ projects: ScalingoProject[] }>(
    "/projects",
    { revalidate: 15, tags: ["projects"] },
  );
  return data.projects;
}

export async function getProject(id: string): Promise<ScalingoProject> {
  const data = await scalingoFetch<{ project: ScalingoProject }>(
    `/projects/${encodeURIComponent(id)}`,
    { revalidate: 10, tags: [`project:${id}`] },
  );
  return data.project;
}

export async function listProjectApps(id: string): Promise<ScalingoApp[]> {
  const { apps } = await scalingoFetch<{ apps: ScalingoApp[] }>("/apps", {
    revalidate: 10,
    tags: ["apps"],
  });
  return apps.filter((a) => a.project?.id === id);
}
