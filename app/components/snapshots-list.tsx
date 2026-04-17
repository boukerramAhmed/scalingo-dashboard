"use client";

import { useState, useTransition } from "react";

import { restoreSnapshotAction } from "@/app/actions/snapshots";
import { ConfirmModal } from "@/app/components/confirm-modal";
import { formatBytes, type Snapshot } from "@/app/lib/mock-snapshots";

type Props = {
  appName: string;
  snapshots: Snapshot[];
};

type Feedback = { kind: "success" | "error"; message: string } | null;

export function SnapshotsList({ appName, snapshots }: Props) {
  const [selected, setSelected] = useState<Snapshot | null>(null);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [pending, startTransition] = useTransition();

  const handleConfirm = () => {
    if (!selected) return;
    startTransition(async () => {
      try {
        const res = await restoreSnapshotAction(appName, selected.id);
        setFeedback({
          kind: "success",
          message: `Restauration planifiée (job ${res.jobId}).`,
        });
        setSelected(null);
      } catch (e) {
        setFeedback({
          kind: "error",
          message: e instanceof Error ? e.message : "Erreur inconnue",
        });
      }
    });
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-start justify-between gap-4">
        <p className="text-sm text-[var(--color-muted)]">
          Sauvegardes quotidiennes stockées sur S3 (bucket{" "}
          <code className="rounded bg-[var(--color-surface-muted)] px-1.5 py-0.5 font-mono text-xs">
            {snapshots[0]?.bucket ?? "intergos-db-backups"}
          </code>
          ).
        </p>
      </div>

      {feedback ? (
        <div
          role="status"
          className={`rounded-md border px-4 py-2.5 text-sm ${
            feedback.kind === "success"
              ? "border-[var(--color-border)] bg-[var(--color-surface-muted)] text-[var(--color-foreground)]"
              : "border-[var(--color-danger)]/30 bg-red-50 text-[var(--color-danger)]"
          }`}
        >
          {feedback.message}
        </div>
      ) : null}

      <section className="overflow-hidden rounded-lg border border-[var(--color-border)] bg-white">
        <table className="w-full text-sm">
          <thead className="bg-[var(--color-surface-muted)] text-left text-xs font-medium uppercase tracking-wider text-[var(--color-muted)]">
            <tr>
              <th className="px-5 py-3">Snapshot</th>
              <th className="px-5 py-3">Moteur</th>
              <th className="px-5 py-3">Date</th>
              <th className="px-5 py-3">Taille</th>
              <th className="w-28 px-5 py-3 text-right" />
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)]">
            {snapshots.map((s) => (
              <tr key={s.id} className="hover:bg-[var(--color-surface-muted)]">
                <td className="px-5 py-3">
                  <div className="font-mono text-xs font-medium">
                    {s.key.split("/").pop()}
                  </div>
                  <div className="mt-0.5 font-mono text-[11px] text-[var(--color-muted)]">
                    s3://{s.bucket}/{s.key}
                  </div>
                </td>
                <td className="px-5 py-3">
                  <span className="inline-flex h-6 items-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface-muted)] px-2 text-[11px] font-medium text-[var(--color-muted)]">
                    {s.engine}
                  </span>
                </td>
                <td className="px-5 py-3 text-[var(--color-muted)]">
                  {formatDateTime(s.createdAt)}
                </td>
                <td className="px-5 py-3 text-[var(--color-muted)]">
                  {formatBytes(s.sizeBytes)}
                </td>
                <td className="px-5 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => setSelected(s)}
                    className="inline-flex h-8 items-center rounded-md border border-[var(--color-border)] bg-white px-2.5 text-xs font-medium transition-colors hover:border-[var(--color-border-strong)] hover:bg-[var(--color-surface-muted)]"
                  >
                    Restaurer
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <ConfirmModal
        open={selected !== null}
        variant="danger"
        pending={pending}
        title="Restaurer ce snapshot ?"
        description={
          selected ? (
            <div className="space-y-3">
              <p>
                Les données actuelles de la base{" "}
                <strong className="text-[var(--color-foreground)]">
                  {selected.database}
                </strong>{" "}
                seront <strong>écrasées</strong> par le contenu du snapshot
                suivant :
              </p>
              <dl className="rounded-md border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-3 font-mono text-xs">
                <div className="flex justify-between gap-3">
                  <dt className="text-[var(--color-muted)]">Fichier</dt>
                  <dd className="truncate text-right">
                    {selected.key.split("/").pop()}
                  </dd>
                </div>
                <div className="mt-1 flex justify-between gap-3">
                  <dt className="text-[var(--color-muted)]">Créé le</dt>
                  <dd>{formatDateTime(selected.createdAt)}</dd>
                </div>
                <div className="mt-1 flex justify-between gap-3">
                  <dt className="text-[var(--color-muted)]">Taille</dt>
                  <dd>{formatBytes(selected.sizeBytes)}</dd>
                </div>
              </dl>
              <p className="text-xs text-[var(--color-muted)]">
                L'opération est irréversible et peut prendre plusieurs minutes.
              </p>
            </div>
          ) : null
        }
        confirmLabel="Restaurer"
        cancelLabel="Annuler"
        onCancel={() => {
          if (!pending) setSelected(null);
        }}
        onConfirm={handleConfirm}
      />
    </div>
  );
}

function formatDateTime(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}
