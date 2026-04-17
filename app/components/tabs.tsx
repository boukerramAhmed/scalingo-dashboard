"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type TabItem = { href: string; label: string };

export function Tabs({ items }: { items: TabItem[] }) {
  const pathname = usePathname();

  return (
    <nav className="border-b border-[var(--color-border)]">
      <ul className="-mb-px flex gap-1">
        {items.map((t) => {
          const active = pathname === t.href;
          return (
            <li key={t.href}>
              <Link
                href={t.href}
                aria-current={active ? "page" : undefined}
                className={[
                  "inline-flex h-9 items-center border-b-2 px-3 text-sm transition-colors",
                  active
                    ? "border-[var(--color-foreground)] font-medium text-[var(--color-foreground)]"
                    : "border-transparent text-[var(--color-muted)] hover:text-[var(--color-foreground)]",
                ].join(" ")}
              >
                {t.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
