import { EmptyState } from "@/app/components/empty-state";
import { SnapshotsList } from "@/app/components/snapshots-list";
import { listSnapshotsFor } from "@/app/lib/mock-snapshots";

export const dynamic = "force-dynamic";

export default async function AppSnapshotsPage(
  props: PageProps<"/applications/[name]/snapshots">,
) {
  const { name } = await props.params;
  const snapshots = listSnapshotsFor(name);

  if (snapshots.length === 0) {
    return (
      <EmptyState
        title="Aucun snapshot"
        description="Aucune sauvegarde n'est encore disponible pour cette application."
      />
    );
  }

  return <SnapshotsList appName={name} snapshots={snapshots} />;
}
