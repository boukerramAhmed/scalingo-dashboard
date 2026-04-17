import Link from "next/link";
import { notFound } from "next/navigation";

import { AppActions } from "@/app/components/app-actions";
import { EmptyState, ErrorCard } from "@/app/components/empty-state";
import { StatusBadge } from "@/app/components/status-badge";
import { ScalingoError } from "@/app/lib/scalingo/client";
import { getProject, listProjectApps } from "@/app/lib/scalingo/projects";
import type { ScalingoApp, ScalingoProject } from "@/app/lib/scalingo/types";

export const dynamic = "force-dynamic";

export default async function ProjectDetailPage(
  props: PageProps<"/projets/[id]">,
) {
  const { id } = await props.params;

  let project: ScalingoProject;
  try {
    project = await getProject(id);
  } catch (e) {
    if (e instanceof ScalingoError && e.status === 404) notFound();
    throw e;
  }

  let apps: ScalingoApp[] | null = null;
  let appsError: string | null = null;
  try {
    apps = await listProjectApps(id);
  } catch (e) {
    appsError = e instanceof Error ? e.message : "Erreur inconnue";
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <nav className="text-sm text-[var(--color-muted)]">
          <Link href="/projets" className="hover:text-[var(--color-foreground)]">
            Projets
          </Link>
          <span className="mx-2">/</span>
          <span className="text-[var(--color-foreground)]">{project.name}</span>
        </nav>

        <header className="flex flex-wrap items-start justify-between gap-6 border-b border-[var(--color-border)] pb-5">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-[22px] font-semibold tracking-tight">
                {project.name}
              </h1>
              {project.default ? (
                <span className="inline-flex h-5 items-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface-muted)] px-2 text-[10px] font-medium uppercase tracking-wider text-[var(--color-muted)]">
                  défaut
                </span>
              ) : null}
            </div>
            <p className="mt-1 text-sm text-[var(--color-muted)]">
              Propriétaire :{" "}
              {project.owner?.username ?? project.owner?.email ?? "—"}
              {" · Créé le "}
              {formatDate(project.created_at)}
            </p>
          </div>
        </header>
      </div>

      {appsError ? (
        <ErrorCard
          title="Impossible de récupérer les applications du projet"
          message={appsError}
        />
      ) : apps && apps.length === 0 ? (
        <EmptyState
          title="Aucune application"
          description="Ce projet ne contient aucune application."
        />
      ) : apps ? (
        <section className="overflow-hidden rounded-lg border border-[var(--color-border)] bg-white">
          <table className="w-full text-sm">
            <thead className="bg-[var(--color-surface-muted)] text-left text-xs font-medium uppercase tracking-wider text-[var(--color-muted)]">
              <tr>
                <th className="px-5 py-3">Nom</th>
                <th className="px-5 py-3">Région</th>
                <th className="px-5 py-3">Stack</th>
                <th className="px-5 py-3">Statut</th>
                <th className="px-5 py-3">Dernier déploiement</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {apps.map((app) => (
                <tr
                  key={app.id}
                  className="hover:bg-[var(--color-surface-muted)]"
                >
                  <td className="px-5 py-3">
                    <Link
                      href={`/applications/${app.name}`}
                      className="font-medium text-[var(--color-foreground)] hover:text-[var(--color-accent)]"
                    >
                      {app.name}
                    </Link>
                    {app.url ? (
                      <div className="text-xs text-[var(--color-muted)]">
                        {app.url.replace(/^https?:\/\//, "")}
                      </div>
                    ) : null}
                  </td>
                  <td className="px-5 py-3 text-[var(--color-muted)]">
                    {app.region}
                  </td>
                  <td className="px-5 py-3 text-[var(--color-muted)]">
                    {app.stack?.name ?? "—"}
                  </td>
                  <td className="px-5 py-3">
                    <StatusBadge status={app.status} />
                  </td>
                  <td className="px-5 py-3 text-[var(--color-muted)]">
                    {formatRelative(app.last_deployed_at ?? app.updated_at)}
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex justify-end">
                      <AppActions name={app.name} status={app.status} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ) : null}
    </div>
  );
}

function formatDate(iso?: string) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatRelative(iso?: string | null) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  const diff = Date.now() - d.getTime();
  const min = Math.floor(diff / 60_000);
  if (min < 1) return "à l'instant";
  if (min < 60) return `il y a ${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `il y a ${h} h`;
  const days = Math.floor(h / 24);
  if (days < 30) return `il y a ${days} j`;
  return d.toLocaleDateString("fr-FR");
}
