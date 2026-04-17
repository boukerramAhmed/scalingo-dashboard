"use client";

import { useTransition } from "react";

import { startAppAction, stopAppAction } from "@/app/actions/apps";

type Props = {
  name: string;
  status: string;
  size?: "sm" | "md";
};

export function AppActions({ name, status, size = "sm" }: Props) {
  const [pending, startTransition] = useTransition();
  const isRunning = status === "running";

  const base =
    size === "sm"
      ? "h-8 px-2.5 text-xs"
      : "h-9 px-3.5 text-sm";

  const run = (action: (n: string) => Promise<void>) => {
    startTransition(async () => {
      try {
        await action(name);
      } catch (e) {
        console.error(e);
        alert((e as Error).message);
      }
    });
  };

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        disabled={pending || isRunning}
        onClick={() => run(startAppAction)}
        className={`inline-flex items-center rounded-md border border-[var(--color-border)] bg-white font-medium text-[var(--color-foreground)] transition-colors hover:border-[var(--color-border-strong)] hover:bg-[var(--color-surface-muted)] disabled:cursor-not-allowed disabled:opacity-40 ${base}`}
      >
        {pending ? "…" : "Démarrer"}
      </button>
      <button
        type="button"
        disabled={pending || !isRunning}
        onClick={() => run(stopAppAction)}
        className={`inline-flex items-center rounded-md border border-[var(--color-border)] bg-white font-medium text-[var(--color-foreground)] transition-colors hover:border-[var(--color-border-strong)] hover:bg-[var(--color-surface-muted)] disabled:cursor-not-allowed disabled:opacity-40 ${base}`}
      >
        {pending ? "…" : "Arrêter"}
      </button>
    </div>
  );
}
