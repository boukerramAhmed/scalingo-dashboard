import { EmptyState, ErrorCard } from "@/app/components/empty-state";
import { EnvTable } from "@/app/components/env-table";
import { listVariables } from "@/app/lib/scalingo/variables";
import type { ScalingoVariable } from "@/app/lib/scalingo/types";

export const dynamic = "force-dynamic";

export default async function AppEnvPage(
  props: PageProps<"/applications/[name]/env">,
) {
  const { name } = await props.params;

  let variables: ScalingoVariable[] | null = null;
  let error: string | null = null;
  try {
    variables = await listVariables(name);
  } catch (e) {
    error = e instanceof Error ? e.message : "Erreur inconnue";
  }

  if (error) {
    return (
      <ErrorCard
        title="Impossible de récupérer les variables"
        message={error}
      />
    );
  }

  if (!variables || variables.length === 0) {
    return (
      <EmptyState
        title="Aucune variable d'environnement"
        description="Cette application n'a pas encore de variable configurée."
      />
    );
  }

  return <EnvTable variables={variables} />;
}
