"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { EmptyState } from "@/app/components/empty-state";
import type { ScalingoProject } from "@/app/lib/scalingo/types";

type DateBucket = "all" | "7d" | "30d" | "90d" | "older";

const DATE_BUCKETS: { value: DateBucket; label: string }[] = [
  { value: "all", label: "Toutes les dates" },
  { value: "7d", label: "7 derniers jours" },
  { value: "30d", label: "30 derniers jours" },
  { value: "90d", label: "90 derniers jours" },
  { value: "older", label: "Plus de 90 jours" },
];

type Props = {
  projects: ScalingoProject[];
  counts: Record<string, number>;
};

export function ProjectsFilters({ projects, counts }: Props) {
  const [name, setName] = useState("");
  const [owner, setOwner] = useState("");
  const [dateBucket, setDateBucket] = useState<DateBucket>("all");
  const [onlyWithApps, setOnlyWithApps] = useState(false);

  const owners = useMemo(() => {
    const set = new Set<string>();
    for (const p of projects) {
      const o = p.owner?.username ?? p.owner?.email;
      if (o) set.add(o);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [projects]);

  const filtered = useMemo(() => {
    const q = name.trim().toLowerCase();
    const now = Date.now();
    return projects.filter((p) => {
      if (q && !p.name.toLowerCase().includes(q)) return false;
      const o = p.owner?.username ?? p.owner?.email ?? "";
      if (owner && o !== owner) return false;
      if (onlyWithApps && (counts[p.id] ?? 0) === 0) return false;
      if (dateBucket !== "all") {
        const ts = p.created_at ? new Date(p.created_at).getTime() : NaN;
        if (Number.isNaN(ts)) return dateBucket === "older";
        const ageMs = now - ts;
        const day = 24 * 3600 * 1000;
        if (dateBucket === "7d" && ageMs > 7 * day) return false;
        if (dateBucket === "30d" && ageMs > 30 * day) return false;
        if (dateBucket === "90d" && ageMs > 90 * day) return false;
        if (dateBucket === "older" && ageMs <= 90 * day) return false;
      }
      return true;
    });
  }, [projects, counts, name, owner, dateBucket, onlyWithApps]);

  const activeCount =
    (name ? 1 : 0) +
    (owner ? 1 : 0) +
    (dateBucket !== "all" ? 1 : 0) +
    (onlyWithApps ? 1 : 0);

  const reset = () => {
    setName("");
    setOwner("");
    setDateBucket("all");
    setOnlyWithApps(false);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-lg border border-[var(--color-border)] bg-white p-3">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
          <Input
            label="Nom du projet"
            type="search"
            placeholder="intergos-platform…"
            value={name}
            onChange={setName}
          />
          <Select
            label="Propriétaire"
            value={owner}
            onChange={setOwner}
            options={[
              { value: "", label: "Tous les propriétaires" },
              ...owners.map((o) => ({ value: o, label: o })),
            ]}
          />
          <Select
            label="Créé"
            value={dateBucket}
            onChange={(v) => setDateBucket(v as DateBucket)}
            options={DATE_BUCKETS.map((b) => ({
              value: b.value,
              label: b.label,
            }))}
          />
          <label className="flex flex-col gap-1">
            <span className="text-[11px] font-medium uppercase tracking-wider text-[var(--color-muted)]">
              Applications
            </span>
            <label className="flex h-9 items-center gap-2 rounded-md border border-[var(--color-border)] bg-white px-3 text-sm">
              <input
                type="checkbox"
                checked={onlyWithApps}
                onChange={(e) => setOnlyWithApps(e.target.checked)}
                className="h-3.5 w-3.5"
              />
              Avec applications uniquement
            </label>
          </label>
        </div>

        <div className="mt-3 flex items-center justify-between text-xs text-[var(--color-muted)]">
          <span>
            {filtered.length} / {projects.length} projets
          </span>
          {activeCount > 0 ? (
            <button
              type="button"
              onClick={reset}
              className="font-medium text-[var(--color-accent)] hover:underline"
            >
              Réinitialiser ({activeCount})
            </button>
          ) : null}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="Aucun résultat"
          description="Aucun projet ne correspond aux filtres actifs."
        />
      ) : (
        <section className="overflow-hidden rounded-lg border border-[var(--color-border)] bg-white">
          <table className="w-full text-sm">
            <thead className="bg-[var(--color-surface-muted)] text-left text-xs font-medium uppercase tracking-wider text-[var(--color-muted)]">
              <tr>
                <th className="px-5 py-3">Nom</th>
                <th className="px-5 py-3">Applications</th>
                <th className="px-5 py-3">Propriétaire</th>
                <th className="px-5 py-3">Créé le</th>
                <th className="px-5 py-3">Mis à jour</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-[var(--color-surface-muted)]">
                  <td className="px-5 py-3">
                    <Link
                      href={`/projets/${p.id}`}
                      className="font-medium text-[var(--color-foreground)] hover:text-[var(--color-accent)]"
                    >
                      {p.name}
                    </Link>
                    {p.default ? (
                      <span className="ml-2 inline-flex h-5 items-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface-muted)] px-2 text-[10px] font-medium uppercase tracking-wider text-[var(--color-muted)]">
                        défaut
                      </span>
                    ) : null}
                  </td>
                  <td className="px-5 py-3 text-[var(--color-muted)]">
                    {counts[p.id] ?? 0}
                  </td>
                  <td className="px-5 py-3 text-[var(--color-muted)]">
                    {p.owner?.username ?? p.owner?.email ?? "—"}
                  </td>
                  <td className="px-5 py-3 text-[var(--color-muted)]">
                    {formatDate(p.created_at)}
                  </td>
                  <td className="px-5 py-3 text-[var(--color-muted)]">
                    {formatRelative(p.updated_at)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
}

function Input({
  label,
  value,
  onChange,
  ...rest
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange">) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-[11px] font-medium uppercase tracking-wider text-[var(--color-muted)]">
        {label}
      </span>
      <input
        {...rest}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 rounded-md border border-[var(--color-border)] bg-white px-3 text-sm outline-none transition-colors focus:border-[var(--color-accent)]"
      />
    </label>
  );
}

function Select({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-[11px] font-medium uppercase tracking-wider text-[var(--color-muted)]">
        {label}
      </span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 rounded-md border border-[var(--color-border)] bg-white px-2 text-sm outline-none transition-colors focus:border-[var(--color-accent)]"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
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

function formatRelative(iso?: string) {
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
