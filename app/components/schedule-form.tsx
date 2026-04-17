"use client";

import { useState } from "react";

export type ScheduleValue = {
  startTime: string;
  stopTime: string;
  daysOfWeek: number[];
  timezone: string;
};

const DAYS: { value: number; short: string; long: string }[] = [
  { value: 1, short: "L", long: "Lundi" },
  { value: 2, short: "M", long: "Mardi" },
  { value: 3, short: "M", long: "Mercredi" },
  { value: 4, short: "J", long: "Jeudi" },
  { value: 5, short: "V", long: "Vendredi" },
  { value: 6, short: "S", long: "Samedi" },
  { value: 0, short: "D", long: "Dimanche" },
];

export function ScheduleForm({
  value,
  onChange,
  disabled,
}: {
  value: ScheduleValue;
  onChange: (v: ScheduleValue) => void;
  disabled?: boolean;
}) {
  return (
    <div className={`flex flex-col gap-4 ${disabled ? "opacity-60" : ""}`}>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1">
          <span className="text-[11px] font-medium uppercase tracking-wider text-[var(--color-muted)]">
            Heure de démarrage
          </span>
          <input
            type="time"
            value={value.startTime}
            onChange={(e) => onChange({ ...value, startTime: e.target.value })}
            disabled={disabled}
            className="h-9 w-full rounded-md border border-[var(--color-border)] bg-white px-3 text-sm outline-none transition-colors focus:border-[var(--color-accent)] disabled:cursor-not-allowed"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-[11px] font-medium uppercase tracking-wider text-[var(--color-muted)]">
            Heure d'arrêt
          </span>
          <input
            type="time"
            value={value.stopTime}
            onChange={(e) => onChange({ ...value, stopTime: e.target.value })}
            disabled={disabled}
            className="h-9 w-full rounded-md border border-[var(--color-border)] bg-white px-3 text-sm outline-none transition-colors focus:border-[var(--color-accent)] disabled:cursor-not-allowed"
          />
        </label>
      </div>

      <div>
        <p className="text-[11px] font-medium uppercase tracking-wider text-[var(--color-muted)]">
          Jours actifs
        </p>
        <div className="mt-1 flex gap-1">
          {DAYS.map((d) => {
            const selected = value.daysOfWeek.includes(d.value);
            return (
              <button
                key={d.value}
                type="button"
                disabled={disabled}
                aria-pressed={selected}
                aria-label={d.long}
                onClick={() => {
                  const next = selected
                    ? value.daysOfWeek.filter((x) => x !== d.value)
                    : [...value.daysOfWeek, d.value].sort();
                  onChange({ ...value, daysOfWeek: next });
                }}
                className={[
                  "h-9 w-9 rounded-md border text-sm font-medium transition-colors",
                  selected
                    ? "border-[var(--color-accent)] bg-[var(--color-accent)] text-white"
                    : "border-[var(--color-border)] bg-white text-[var(--color-muted)] hover:border-[var(--color-border-strong)] hover:text-[var(--color-foreground)]",
                  disabled ? "cursor-not-allowed opacity-60" : "",
                ].join(" ")}
              >
                {d.short}
              </button>
            );
          })}
        </div>
      </div>

      <label className="flex flex-col gap-1">
        <span className="text-[11px] font-medium uppercase tracking-wider text-[var(--color-muted)]">
          Fuseau horaire
        </span>
        <input
          type="text"
          value={value.timezone}
          onChange={(e) => onChange({ ...value, timezone: e.target.value })}
          placeholder="Europe/Paris"
          disabled={disabled}
          className="h-9 w-full rounded-md border border-[var(--color-border)] bg-white px-3 font-mono text-sm outline-none transition-colors focus:border-[var(--color-accent)] disabled:cursor-not-allowed"
        />
      </label>
    </div>
  );
}

export function formatSchedule(s: ScheduleValue): string {
  const days = s.daysOfWeek
    .slice()
    .sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7))
    .map((d) => DAYS.find((x) => x.value === d)?.short ?? "?")
    .join(" ");
  return `${s.startTime} → ${s.stopTime} · ${days} (${s.timezone})`;
}

export function useScheduleState(initial: ScheduleValue) {
  return useState<ScheduleValue>(initial);
}
