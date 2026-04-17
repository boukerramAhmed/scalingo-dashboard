"use client";

import { useState, useTransition } from "react";

import { saveGlobalScheduleAction } from "@/app/actions/schedule";
import { ScheduleForm, type ScheduleValue } from "@/app/components/schedule-form";

export type GlobalScheduleInitial = {
  enabled: boolean;
  startTime: string;
  stopTime: string;
  daysOfWeek: number[];
  timezone: string;
};

export function GlobalScheduleCard({
  initial,
}: {
  initial: GlobalScheduleInitial;
}) {
  const [enabled, setEnabled] = useState(initial.enabled);
  const [value, setValue] = useState<ScheduleValue>({
    startTime: initial.startTime,
    stopTime: initial.stopTime,
    daysOfWeek: initial.daysOfWeek,
    timezone: initial.timezone,
  });
  const [pending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<string | null>(null);

  const save = () => {
    setFeedback(null);
    startTransition(async () => {
      try {
        await saveGlobalScheduleAction({ enabled, ...value });
        setFeedback("Programmation globale enregistrée.");
      } catch (e) {
        setFeedback(
          e instanceof Error ? e.message : "Erreur lors de l'enregistrement.",
        );
      }
    });
  };

  return (
    <section className="rounded-lg border border-[var(--color-border)] bg-white p-5">
      <header className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold">Programmation globale</h2>
          <p className="mt-1 text-sm text-[var(--color-muted)]">
            Horaires appliqués par défaut à toutes les applications. Chaque
            application peut désactiver ou remplacer ces horaires individuellement.
          </p>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={enabled}
            onChange={(e) => setEnabled(e.target.checked)}
            className="h-4 w-4"
          />
          <span className="font-medium">Activée</span>
        </label>
      </header>

      <div className="mt-5">
        <ScheduleForm value={value} onChange={setValue} disabled={!enabled} />
      </div>

      <footer className="mt-5 flex items-center justify-between gap-4">
        {feedback ? (
          <p className="text-xs text-[var(--color-muted)]">{feedback}</p>
        ) : (
          <span />
        )}
        <button
          type="button"
          onClick={save}
          disabled={pending}
          className="inline-flex h-9 items-center rounded-md bg-[var(--color-foreground)] px-3.5 text-sm font-medium text-white transition-colors hover:bg-black disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? "Enregistrement…" : "Enregistrer"}
        </button>
      </footer>
    </section>
  );
}
