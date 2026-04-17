"use server";

import { revalidatePath } from "next/cache";

import {
  saveGlobalSchedule,
  setAppScheduleEnabled,
  upsertAppSchedule,
} from "@/app/lib/schedule";

export async function saveGlobalScheduleAction(input: {
  enabled: boolean;
  startTime: string;
  stopTime: string;
  daysOfWeek: number[];
  timezone: string;
}): Promise<{ ok: true }> {
  await saveGlobalSchedule(input);
  revalidatePath("/configuration");
  return { ok: true };
}

export async function saveAppScheduleAction(input: {
  appName: string;
  enabled: boolean;
  overrideGlobal: boolean;
  startTime?: string | null;
  stopTime?: string | null;
  daysOfWeek?: number[] | null;
  timezone?: string | null;
}): Promise<{ ok: true }> {
  await upsertAppSchedule(input);
  revalidatePath("/configuration");
  return { ok: true };
}

export async function toggleAppScheduleAction(
  appName: string,
  enabled: boolean,
): Promise<{ ok: true }> {
  await setAppScheduleEnabled(appName, enabled);
  revalidatePath("/configuration");
  return { ok: true };
}
