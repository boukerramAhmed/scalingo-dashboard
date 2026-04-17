import Link from "next/link";
import { notFound } from "next/navigation";

import { AppActions } from "@/app/components/app-actions";
import { StatusBadge } from "@/app/components/status-badge";
import { Tabs } from "@/app/components/tabs";
import { getApp } from "@/app/lib/scalingo/apps";
import { ScalingoError } from "@/app/lib/scalingo/client";

export const dynamic = "force-dynamic";

export default async function AppDetailLayout(
  props: LayoutProps<"/applications/[name]">,
) {
  const { name } = await props.params;

  let app;
  try {
    app = await getApp(name);
  } catch (e) {
    if (e instanceof ScalingoError && e.status === 404) notFound();
    throw e;
  }

  const base = `/applications/${encodeURIComponent(app.name)}`;
  const tabs = [
    { href: base, label: "Vue d'ensemble" },
    { href: `${base}/logs`, label: "Logs" },
    { href: `${base}/env`, label: "Variables d'environnement" },
    { href: `${base}/snapshots`, label: "Snapshots" },
    { href: `${base}/activity`, label: "Activité" },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-5">
        <nav className="text-sm text-[var(--color-muted)]">
          <Link href="/applications" className="hover:text-[var(--color-foreground)]">
            Applications
          </Link>
          <span className="mx-2">/</span>
          <span className="text-[var(--color-foreground)]">{app.name}</span>
        </nav>

        <header className="flex flex-wrap items-start justify-between gap-6">
          <div className="min-w-0">
            <div className="flex items-center gap-3">
              <h1 className="text-[22px] font-semibold tracking-tight">
                {app.name}
              </h1>
              <StatusBadge status={app.status} />
            </div>
            <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-[var(--color-muted)]">
              <span>Région : {app.region}</span>
              {app.stack?.name ? <span>Stack : {app.stack.name}</span> : null}
              {app.url ? (
                <a
                  href={app.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[var(--color-accent)] hover:underline"
                >
                  {app.url.replace(/^https?:\/\//, "")}
                </a>
              ) : null}
            </div>
          </div>
          <AppActions name={app.name} status={app.status} size="md" />
        </header>

        <Tabs items={tabs} />
      </div>

      {props.children}
    </div>
  );
}
