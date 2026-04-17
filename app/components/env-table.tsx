"use client";

import { useMemo, useState } from "react";

import type { ScalingoVariable } from "@/app/lib/scalingo/types";

export function EnvTable({ variables }: { variables: ScalingoVariable[] }) {
  const [query, setQuery] = useState("");
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return variables;
    return variables.filter((v) => v.name.toLowerCase().includes(q));
  }, [variables, query]);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <input
          type="search"
          placeholder="Filtrer par nom…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="h-9 w-full max-w-xs rounded-md border border-[var(--color-border)] bg-white px-3 text-sm outline-none transition-colors focus:border-[var(--color-accent)]"
        />
        <p className="text-xs text-[var(--color-muted)]">
          {filtered.length} / {variables.length} variables
        </p>
      </div>

      <section className="overflow-hidden rounded-lg border border-[var(--color-border)] bg-white">
        <table className="w-full text-sm">
          <thead className="bg-[var(--color-surface-muted)] text-left text-xs font-medium uppercase tracking-wider text-[var(--color-muted)]">
            <tr>
              <th className="w-1/3 px-5 py-3">Clé</th>
              <th className="px-5 py-3">Valeur</th>
              <th className="w-24 px-5 py-3 text-right" />
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)]">
            {filtered.map((v) => {
              const key = v.id ?? v.name;
              const isRevealed = revealed[key];
              return (
                <tr key={key}>
                  <td className="px-5 py-3 font-mono text-xs">{v.name}</td>
                  <td className="px-5 py-3 font-mono text-xs text-[var(--color-muted)]">
                    {isRevealed ? (
                      <span className="break-all">{v.value}</span>
                    ) : (
                      <span aria-hidden="true">
                        {"•".repeat(Math.min(v.value.length, 24))}
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button
                      type="button"
                      onClick={() =>
                        setRevealed((r) => ({ ...r, [key]: !r[key] }))
                      }
                      className="text-xs text-[var(--color-accent)] hover:underline"
                    >
                      {isRevealed ? "Masquer" : "Afficher"}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
    </div>
  );
}
