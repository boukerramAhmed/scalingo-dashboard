export type ScalingoStatus =
  | "running"
  | "stopped"
  | "new"
  | "scaling"
  | "restarting"
  | "migrating"
  | "crashed"
  | "building"
  | "draft"
  | string;

const KNOWN: Record<
  string,
  { dot: string; text: string; label: string }
> = {
  running: {
    dot: "bg-[var(--color-success)]",
    text: "text-[var(--color-foreground)]",
    label: "Démarré",
  },
  stopped: {
    dot: "bg-[var(--color-subtle)]",
    text: "text-[var(--color-muted)]",
    label: "Arrêtée",
  },
  scaling: {
    dot: "bg-[var(--color-warning)]",
    text: "text-[var(--color-foreground)]",
    label: "Scaling",
  },
  restarting: {
    dot: "bg-[var(--color-warning)]",
    text: "text-[var(--color-foreground)]",
    label: "Redémarrage",
  },
  migrating: {
    dot: "bg-[var(--color-warning)]",
    text: "text-[var(--color-foreground)]",
    label: "Migration",
  },
  building: {
    dot: "bg-[var(--color-warning)]",
    text: "text-[var(--color-foreground)]",
    label: "Build",
  },
  new: {
    dot: "bg-[var(--color-border-strong)]",
    text: "text-[var(--color-muted)]",
    label: "Stoppée",
  },
  draft: {
    dot: "bg-[var(--color-border-strong)]",
    text: "text-[var(--color-muted)]",
    label: "Brouillon",
  },
  crashed: {
    dot: "bg-[var(--color-danger)]",
    text: "text-[var(--color-foreground)]",
    label: "Crashée",
  },
};

export function StatusBadge({ status }: { status: ScalingoStatus }) {
  const s =
    KNOWN[status] ?? {
      dot: "bg-[var(--color-subtle)]",
      text: "text-[var(--color-muted)]",
      label: status,
    };
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs ${s.text}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} aria-hidden="true" />
      {s.label}
    </span>
  );
}
