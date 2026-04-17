import { EmptyState, ErrorCard } from "@/app/components/empty-state";
import { PageHeader } from "@/app/components/page-header";
import { ProjectsFilters } from "@/app/components/projects-filters";
import { listApps } from "@/app/lib/scalingo/apps";
import { listProjects } from "@/app/lib/scalingo/projects";
import type { ScalingoProject } from "@/app/lib/scalingo/types";

export const dynamic = "force-dynamic";

export default async function ProjetsPage() {
  let projects: ScalingoProject[] | null = null;
  let counts: Record<string, number> = {};
  let error: string | null = null;

  try {
    const [p, apps] = await Promise.all([
      listProjects(),
      listApps().catch(() => []),
    ]);
    projects = p;
    for (const app of apps) {
      const pid = app.project?.id;
      if (pid) counts[pid] = (counts[pid] ?? 0) + 1;
    }
  } catch (e) {
    error = e instanceof Error ? e.message : "Erreur inconnue";
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Projets"
        description="Un projet regroupe les applications d'un même environnement de développement."
      />

      {error ? (
        <ErrorCard
          title="Impossible de récupérer les projets"
          message={error}
          hint="Vérifie que SCALINGO_API_TOKEN est défini et a accès aux projets."
        />
      ) : projects && projects.length === 0 ? (
        <EmptyState
          title="Aucun projet"
          description="Votre compte Scalingo ne contient pas encore de projet."
        />
      ) : projects ? (
        <ProjectsFilters projects={projects} counts={counts} />
      ) : null}
    </div>
  );
}
