"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";

import { toggleAppScheduleAction } from "@/app/actions/schedule";
import { AppScheduleEditor } from "@/app/components/app-schedule-row-editor";
import type { ScheduleValue } from "@/app/components/schedule-form";
import type { ScalingoApp } from "@/app/lib/scalingo/types";

export type AppScheduleRow = {
  appName: string;
  enabled: boolean;
  overrideGlobal: boolean;
  value?: ScheduleValue;
};

type Props = {
  apps: ScalingoApp[];
  global: ScheduleValue;
  schedules: AppScheduleRow[];
};

export function AppSchedulesTable({ apps, global, schedules }: Props) {
  const byName = useMemo(
    () => new Map(schedules.map((s) => [s.appName, s])),
    [schedules],
  );
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [togglingName, setTogglingName] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return apps;
    return apps.filter((a) => a.name.toLowerCase().includes(q));
  }, [apps, query]);

  const getRow = (name: string): AppScheduleRow =>
    byName.get(name) ?? {
      appName: name,
      enabled: true,
      overrideGlobal: false,
    };

  const toggle = (name: string, enabled: boolean) => {
    setTogglingName(name);
    startTransition(async () => {
      try {
        await toggleAppScheduleAction(name, enabled);
      } finally {
        setTogglingName(null);
      }
    });
  };

  const editingRow = editing ? getRow(editing) : null;

  return (
    <section className="flex flex-col gap-3">
      <header className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold">
            Programmation par application
          </h2>
          <p className="mt-1 text-sm text-[var(--color-muted)]">
            Décoche la case pour désactiver la programmation sur une application.
            Clique « Configurer » pour définir des horaires spécifiques.
          </p>
        </div>
        <input
          type="search"
          placeholder="Filtrer par nom…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="h-9 w-56 rounded-md border border-[var(--color-border)] bg-white px-3 text-sm outline-none transition-colors focus:border-[var(--color-accent)]"
        />
      </header>

      <div className="overflow-hidden rounded-lg border border-[var(--color-border)] bg-white">
        <table className="w-full text-sm">
          <thead className="bg-[var(--color-surface-muted)] text-left text-xs font-medium uppercase tracking-wider text-[var(--color-muted)]">
            <tr>
              <th className="px-5 py-3">Application</th>
              <th className="px-5 py-3">Environnement</th>
              <th className="px-5 py-3">Programmation</th>
              <th className="w-36 px-5 py-3">Activée</th>
              <th className="w-28 px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)]">
            {filtered.map((app) => {
              const row = getRow(app.name);
              const useCustom = row.overrideGlobal && row.value;
              const effective: ScheduleValue = useCustom ? row.value! : global;
              const scheduleLabel = row.enabled
                ? `${effective.startTime} → ${effective.stopTime}`
                : "—";
              return (
                <tr key={app.id} className="hover:bg-[var(--color-surface-muted)]">
                  <td className="px-5 py-3">
                    <Link
                      href={`/applications/${app.name}`}
                      className="font-medium text-[var(--color-foreground)] hover:text-[var(--color-accent)]"
                    >
                      {app.name}
                    </Link>
                  </td>
                  <td className="px-5 py-3 text-[var(--color-muted)]">
                    {app.project?.name ?? "—"}
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <span
                        className={
                          row.enabled
                            ? "text-[var(--color-foreground)]"
                            : "text-[var(--color-muted)]"
                        }
                      >
                        {scheduleLabel}
                      </span>
                      {row.enabled ? (
                        useCustom ? (
                          <span className="inline-flex h-5 items-center rounded-full border border-[var(--color-accent)]/30 bg-[var(--color-accent-soft)] px-2 text-[10px] font-medium uppercase tracking-wider text-[var(--color-accent)]">
                            spécifique
                          </span>
                        ) : (
                          <span className="inline-flex h-5 items-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface-muted)] px-2 text-[10px] font-medium uppercase tracking-wider text-[var(--color-muted)]">
                            global
                          </span>
                        )
                      ) : null}
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    <label className="inline-flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={row.enabled}
                        disabled={togglingName === app.name}
                        onChange={(e) => toggle(app.name, e.target.checked)}
                        className="h-4 w-4"
                      />
                      <span className="text-[var(--color-muted)]">
                        {row.enabled ? "Oui" : "Non"}
                      </span>
                    </label>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => setEditing(app.name)}
                      className="inline-flex h-8 items-center rounded-md border border-[var(--color-border)] bg-white px-2.5 text-xs font-medium transition-colors hover:border-[var(--color-border-strong)] hover:bg-[var(--color-surface-muted)]"
                    >
                      Configurer
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {editingRow ? (
        <AppScheduleEditor
          appName={editingRow.appName}
          fallback={global}
          current={editingRow}
          open={editing !== null}
          onClose={() => setEditing(null)}
        />
      ) : null}
    </section>
  );
}
