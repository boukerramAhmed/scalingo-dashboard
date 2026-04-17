"use client";

import { useState, useTransition } from "react";

import { saveAppScheduleAction } from "@/app/actions/schedule";
import { ConfirmModal } from "@/app/components/confirm-modal";
import { ScheduleForm, type ScheduleValue } from "@/app/components/schedule-form";

export type AppScheduleEditorProps = {
  appName: string;
  fallback: ScheduleValue;
  current: {
    enabled: boolean;
    overrideGlobal: boolean;
    value?: ScheduleValue;
  };
  open: boolean;
  onClose: () => void;
};

export function AppScheduleEditor({
  appName,
  fallback,
  current,
  open,
  onClose,
}: AppScheduleEditorProps) {
  const [overrideGlobal, setOverrideGlobal] = useState(current.overrideGlobal);
  const [value, setValue] = useState<ScheduleValue>(
    current.value ?? fallback,
  );
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const save = () => {
    setError(null);
    startTransition(async () => {
      try {
        await saveAppScheduleAction({
          appName,
          enabled: current.enabled,
          overrideGlobal,
          startTime: overrideGlobal ? value.startTime : null,
          stopTime: overrideGlobal ? value.stopTime : null,
          daysOfWeek: overrideGlobal ? value.daysOfWeek : null,
          timezone: overrideGlobal ? value.timezone : null,
        });
        onClose();
      } catch (e) {
        setError(
          e instanceof Error ? e.message : "Erreur lors de l'enregistrement.",
        );
      }
    });
  };

  return (
    <ConfirmModal
      open={open}
      title={`Programmation pour ${appName}`}
      confirmLabel="Enregistrer"
      cancelLabel="Annuler"
      pending={pending}
      onCancel={onClose}
      onConfirm={save}
      description={
        <div className="flex flex-col gap-4 text-[var(--color-foreground)]">
          <label className="flex items-start gap-3 rounded-md border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-3 text-sm">
            <input
              type="checkbox"
              checked={overrideGlobal}
              onChange={(e) => setOverrideGlobal(e.target.checked)}
              className="mt-0.5 h-4 w-4"
            />
            <span>
              <span className="font-medium">
                Utiliser une programmation spécifique
              </span>
              <span className="mt-0.5 block text-xs text-[var(--color-muted)]">
                Sinon, la programmation globale est appliquée.
              </span>
            </span>
          </label>

          <ScheduleForm
            value={value}
            onChange={setValue}
            disabled={!overrideGlobal}
          />

          {error ? (
            <p className="text-xs text-[var(--color-danger)]">{error}</p>
          ) : null}
        </div>
      }
    />
  );
}
