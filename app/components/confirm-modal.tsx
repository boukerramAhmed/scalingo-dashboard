"use client";

import { useEffect, useRef } from "react";

type Variant = "default" | "danger";

export type ConfirmModalProps = {
  open: boolean;
  title: string;
  description?: React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: Variant;
  pending?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

export function ConfirmModal({
  open,
  title,
  description,
  confirmLabel = "Confirmer",
  cancelLabel = "Annuler",
  variant = "default",
  pending = false,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    const handler = (e: Event) => {
      e.preventDefault();
      if (!pending) onCancel();
    };
    el.addEventListener("cancel", handler);
    return () => el.removeEventListener("cancel", handler);
  }, [onCancel, pending]);

  const confirmClass =
    variant === "danger"
      ? "bg-[var(--color-danger)] text-white hover:bg-red-700"
      : "bg-[var(--color-foreground)] text-white hover:bg-black";

  return (
    <dialog
      ref={dialogRef}
      className="max-w-md rounded-lg border border-[var(--color-border)] bg-white p-0 shadow-xl backdrop:bg-black/30"
    >
      <div className="flex flex-col gap-4 p-6">
        <div>
          <h2 className="text-base font-semibold">{title}</h2>
          {description ? (
            <div className="mt-2 text-sm leading-6 text-[var(--color-muted)]">
              {description}
            </div>
          ) : null}
        </div>
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={pending}
            className="inline-flex h-9 items-center rounded-md border border-[var(--color-border)] bg-white px-3.5 text-sm font-medium transition-colors hover:border-[var(--color-border-strong)] hover:bg-[var(--color-surface-muted)] disabled:cursor-not-allowed disabled:opacity-40"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={pending}
            className={`inline-flex h-9 items-center rounded-md px-3.5 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${confirmClass}`}
          >
            {pending ? "En cours…" : confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}
