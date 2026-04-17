import { PageHeader } from "@/app/components/page-header";
import { TEMPLATES } from "@/app/lib/mock-data";

export default function TemplatesPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Templates"
        description="Bases de démarrage pour créer rapidement un nouvel environnement."
      />

      <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {TEMPLATES.map((t) => (
          <article
            key={t.id}
            className="flex flex-col gap-4 rounded-lg border border-[var(--color-border)] bg-white p-5 transition-colors hover:border-[var(--color-border-strong)]"
          >
            <header className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold">{t.name}</h3>
                <p className="mt-0.5 text-xs text-[var(--color-muted)]">
                  {t.stack}
                </p>
              </div>
            </header>
            <p className="text-sm leading-6 text-[var(--color-muted)]">
              {t.description}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {t.addons.map((a) => (
                <span
                  key={a}
                  className="inline-flex h-6 items-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface-muted)] px-2 text-[11px] font-medium text-[var(--color-muted)]"
                >
                  {a}
                </span>
              ))}
            </div>
            <div className="mt-auto">
              <button
                type="button"
                className="inline-flex h-8 items-center rounded-md border border-[var(--color-border)] bg-white px-3 text-xs font-medium text-[var(--color-foreground)] transition-colors hover:border-[var(--color-border-strong)] hover:bg-[var(--color-surface-muted)]"
              >
                Utiliser ce template
              </button>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
