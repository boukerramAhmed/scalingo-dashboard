import { ApplicationsFilters } from "@/app/components/applications-filters";
import { EmptyState, ErrorCard } from "@/app/components/empty-state";
import { PageHeader } from "@/app/components/page-header";
import { listApps } from "@/app/lib/scalingo/apps";
import { ScalingoError } from "@/app/lib/scalingo/client";
import type { ScalingoApp } from "@/app/lib/scalingo/types";

export const dynamic = "force-dynamic";

export default async function ApplicationsPage() {
  let apps: ScalingoApp[] | null = null;
  let error: string | null = null;

  try {
    apps = await listApps();
  } catch (e) {
    error =
      e instanceof ScalingoError
        ? e.message
        : e instanceof Error
          ? e.message
          : "Unknown error";
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Applications"
        description="Toutes les applications Scalingo de votre compte."
      />

      {error ? (
        <ErrorCard
          title="Impossible de récupérer les applications"
          message={error}
          hint="Vérifie que SCALINGO_API_TOKEN est défini dans ton environnement."
        />
      ) : apps && apps.length === 0 ? (
        <EmptyState
          title="Aucune application"
          description="Votre compte Scalingo ne contient pas encore d'application."
        />
      ) : apps ? (
        <ApplicationsFilters apps={apps} />
      ) : null}
    </div>
  );
}
