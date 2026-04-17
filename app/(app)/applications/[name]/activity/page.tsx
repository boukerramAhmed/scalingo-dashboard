import { EmptyState, ErrorCard } from "@/app/components/empty-state";
import { listEvents } from "@/app/lib/scalingo/events";
import type { ScalingoEvent } from "@/app/lib/scalingo/types";

export const dynamic = "force-dynamic";

export default async function AppActivityPage(
  props: PageProps<"/applications/[name]/activity">,
) {
  const { name } = await props.params;

  let events: ScalingoEvent[] | null = null;
  let error: string | null = null;
  try {
    const res = await listEvents(name, { perPage: 40 });
    events = res.events;
  } catch (e) {
    error = e instanceof Error ? e.message : "Erreur inconnue";
  }

  if (error) {
    return (
      <ErrorCard
        title="Impossible de récupérer l'activité"
        message={error}
        hint="L'API Scalingo peut parfois être lente à répondre sur cet endpoint. Réessaie dans quelques instants."
      />
    );
  }

  if (!events || events.length === 0) {
    return (
      <EmptyState
        title="Aucune activité"
        description="Aucun événement récent n'a été enregistré pour cette application."
      />
    );
  }

  return (
    <section className="rounded-lg border border-[var(--color-border)] bg-white">
      <ul className="divide-y divide-[var(--color-border)]">
        {events.map((event) => (
          <li key={event.id} className="flex items-start gap-4 px-5 py-3.5">
            <div className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-subtle)]" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">
                {humanizeEventType(event.type)}
              </p>
              <p className="mt-0.5 text-xs text-[var(--color-muted)]">
                {event.user?.username ?? event.user?.email ?? "Système"}
                {" · "}
                {formatDateTime(event.created_at)}
              </p>
              {event.type_data && Object.keys(event.type_data).length > 0 ? (
                <pre className="mt-2 overflow-x-auto rounded-md bg-[var(--color-surface-muted)] p-3 font-mono text-[11px] leading-4 text-[var(--color-muted)]">
                  {JSON.stringify(event.type_data, null, 2)}
                </pre>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function humanizeEventType(type: string) {
  return type
    .replace(/[_-]/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function formatDateTime(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}
