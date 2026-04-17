import { getApp, listContainers } from "@/app/lib/scalingo/apps";

export const dynamic = "force-dynamic";

export default async function AppOverviewPage(
  props: PageProps<"/applications/[name]">,
) {
  const { name } = await props.params;
  const [app, containers] = await Promise.all([
    getApp(name),
    listContainers(name).catch(() => []),
  ]);

  return (
    <div className="grid gap-5 md:grid-cols-2">
      <Card title="Informations">
        <Row label="Nom" value={app.name} />
        <Row label="Région" value={app.region} />
        <Row label="Stack" value={app.stack?.name ?? "—"} />
        <Row
          label="Propriétaire"
          value={app.owner?.username ?? app.owner?.email ?? "—"}
        />
        <Row label="Créée le" value={formatDate(app.created_at)} />
        <Row
          label="Dernier déploiement"
          value={formatDate(app.last_deployed_at ?? null)}
        />
      </Card>

      <Card title="Conteneurs">
        {containers.length === 0 ? (
          <p className="text-sm text-[var(--color-muted)]">
            Aucun conteneur configuré.
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {containers.map((c) => (
              <li
                key={c.name}
                className="flex items-center justify-between rounded-md border border-[var(--color-border)] bg-[var(--color-surface-muted)] px-3 py-2 text-sm"
              >
                <span className="font-medium">{c.name}</span>
                <span className="text-[var(--color-muted)]">
                  {c.amount} × {c.size}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

function Card({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-lg border border-[var(--color-border)] bg-white p-5">
      <h2 className="mb-4 text-sm font-semibold">{title}</h2>
      <div className="flex flex-col gap-2.5">{children}</div>
    </section>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 text-sm">
      <span className="text-[var(--color-muted)]">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}

function formatDate(iso?: string | null) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}
