"use server";

import { revalidateTag } from "next/cache";

import { listContainers, scaleApp } from "@/app/lib/scalingo/apps";
import { getLogsUrl } from "@/app/lib/scalingo/logs";

export async function startAppAction(name: string): Promise<void> {
  const containers = await listContainers(name);
  const next = containers.length
    ? containers.map((c) => ({
        name: c.name,
        amount: c.amount > 0 ? c.amount : 1,
        size: c.size,
      }))
    : [{ name: "web", amount: 1, size: "S" }];
  await scaleApp(name, next);
  revalidateTag("apps", "max");
  revalidateTag(`app:${name}`, "max");
}

export async function stopAppAction(name: string): Promise<void> {
  const containers = await listContainers(name);
  const next = containers.map((c) => ({
    name: c.name,
    amount: 0,
    size: c.size,
  }));
  if (next.length === 0) return;
  await scaleApp(name, next);
  revalidateTag("apps", "max");
  revalidateTag(`app:${name}`, "max");
}

export async function getLogsUrlAction(name: string): Promise<string> {
  return getLogsUrl(name);
}
