"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { AppActions } from "@/app/components/app-actions";
import { EmptyState } from "@/app/components/empty-state";
import { StatusBadge } from "@/app/components/status-badge";
import type { ScalingoApp } from "@/app/lib/scalingo/types";

type DateBucket = "all" | "24h" | "7d" | "30d" | "older";

const DATE_BUCKETS: { value: DateBucket; label: string }[] = [
  { value: "all", label: "Toutes les dates" },
  { value: "24h", label: "Dernières 24 h" },
  { value: "7d", label: "7 derniers jours" },
  { value: "30d", label: "30 derniers jours" },
  { value: "older", label: "Plus de 30 jours" },
];

export function ApplicationsFilters({ apps }: { apps: ScalingoApp[] }) {
  const [name, setName] = useState("");
  const [environment, setEnvironment] = useState("");
  const [status, setStatus] = useState("");
  const [dateBucket, setDateBucket] = useState<DateBucket>("all");

  const environments = useMemo(() => {
    const set = new Map<string, string>();
    for (const a of apps) {
      if (a.project?.name) set.set(a.project.name, a.project.name);
    }
    return Array.from(set.keys()).sort((x, y) => x.localeCompare(y));
  }, [apps]);

  const statuses = useMemo(() => {
    return Array.from(new Set(apps.map((a) => a.status))).sort();
  }, [apps]);

  const filtered = useMemo(() => {
    const q = name.trim().toLowerCase();
    const now = Date.now();
    return apps.filter((a) => {
      if (q && !a.name.toLowerCase().includes(q)) return false;
      if (environment && a.project?.name !== environment) return false;
      if (status && a.status !== status) return false;
      if (dateBucket !== "all") {
        const iso = a.last_deployed_at ?? a.updated_at;
        const ts = iso ? new Date(iso).getTime() : NaN;
        if (Number.isNaN(ts)) return dateBucket === "older";
        const ageMs = now - ts;
        const day = 24 * 3600 * 1000;
        if (dateBucket === "24h" && ageMs > day) return false;
        if (dateBucket === "7d" && ageMs > 7 * day) return false;
        if (dateBucket === "30d" && ageMs > 30 * day) return false;
        if (dateBucket === "older" && ageMs <= 30 * day) return false;
      }
      return true;
    });
  }, [apps, name, environment, status, dateBucket]);

  const activeCount =
    (name ? 1 : 0) +
    (environment ? 1 : 0) +
    (status ? 1 : 0) +
    (dateBucket !== "all" ? 1 : 0);

  const reset = () => {
    setName("");
    setEnvironment("");
    setStatus("");
    setDateBucket("all");
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-lg border border-[var(--color-border)] bg-white p-3">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
          <Input
            label="Nom de l'application"
            type="search"
            placeholder="intergos-api…"
            value={name}
            onChange={setName}
          />
          <Select
            label="Environnement"
            value={environment}
            onChange={setEnvironment}
            options={[
              { value: "", label: "Tous les environnements" },
              ...environments.map((e) => ({ value: e, label: e })),
            ]}
          />
          <Select
            label="Statut"
            value={status}
            onChange={setStatus}
            options={[
              { value: "", label: "Tous les statuts" },
              ...statuses.map((s) => ({ value: s, label: statusLabel(s) })),
            ]}
          />
          <Select
            label="Dernier déploiement"
            value={dateBucket}
            onChange={(v) => setDateBucket(v as DateBucket)}
            options={DATE_BUCKETS.map((b) => ({
              value: b.value,
              label: b.label,
            }))}
          />
        </div>

        <div className="mt-3 flex items-center justify-between text-xs text-[var(--color-muted)]">
          <span>
            {filtered.length} / {apps.length} applications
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
          description="Aucune application ne correspond aux filtres actifs."
        />
      ) : (
        <section className="overflow-hidden rounded-lg border border-[var(--color-border)] bg-white">
          <table className="w-full text-sm">
            <thead className="bg-[var(--color-surface-muted)] text-left text-xs font-medium uppercase tracking-wider text-[var(--color-muted)]">
              <tr>
                <th className="px-5 py-3">Nom</th>
                <th className="px-5 py-3">Environnement</th>
                <th className="px-5 py-3">Région</th>
                <th className="px-5 py-3">Stack</th>
                <th className="px-5 py-3">Statut</th>
                <th className="px-5 py-3">Dernier déploiement</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {filtered.map((app) => (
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
                    {app.project?.name ? (
                      <Link
                        href={`/projets/${app.project.id}`}
                        className="hover:text-[var(--color-accent)]"
                      >
                        {app.project.name}
                      </Link>
                    ) : (
                      "—"
                    )}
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

function statusLabel(s: string): string {
  switch (s) {
    case "running":
      return "Démarré";
    case "stopped":
      return "Arrêtée";
    case "new":
      return "Stoppée";
    case "scaling":
      return "Scaling";
    case "restarting":
      return "Redémarrage";
    case "migrating":
      return "Migration";
    case "building":
      return "Build";
    case "crashed":
      return "Crashée";
    default:
      return s;
  }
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
