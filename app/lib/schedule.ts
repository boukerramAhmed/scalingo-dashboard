import "server-only";

import { eq } from "drizzle-orm";

import { db, schema } from "@/app/lib/db/client";
import type { AppSchedule, GlobalSchedule } from "@/app/lib/db/schema";

const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

export type ScheduleShape = {
  startTime: string;
  stopTime: string;
  daysOfWeek: number[];
  timezone: string;
};

export function validateSchedule(input: Partial<ScheduleShape>): ScheduleShape {
  const startTime = (input.startTime ?? "").trim();
  const stopTime = (input.stopTime ?? "").trim();
  if (!TIME_RE.test(startTime)) {
    throw new Error("L'heure de démarrage doit être au format HH:mm.");
  }
  if (!TIME_RE.test(stopTime)) {
    throw new Error("L'heure d'arrêt doit être au format HH:mm.");
  }
  if (startTime === stopTime) {
    throw new Error("Les heures de démarrage et d'arrêt doivent être différentes.");
  }
  const days = (input.daysOfWeek ?? []).filter(
    (d) => Number.isInteger(d) && d >= 0 && d <= 6,
  );
  if (days.length === 0) {
    throw new Error("Sélectionne au moins un jour de la semaine.");
  }
  const timezone = (input.timezone ?? "Europe/Paris").trim() || "Europe/Paris";
  return { startTime, stopTime, daysOfWeek: Array.from(new Set(days)).sort(), timezone };
}

export async function getGlobalSchedule(): Promise<GlobalSchedule> {
  const rows = await db
    .select()
    .from(schema.globalSchedule)
    .where(eq(schema.globalSchedule.id, 1))
    .limit(1);
  if (rows.length > 0) return rows[0];

  const inserted = await db
    .insert(schema.globalSchedule)
    .values({ id: 1 })
    .returning();
  return inserted[0];
}

export async function saveGlobalSchedule(input: {
  enabled: boolean;
  startTime: string;
  stopTime: string;
  daysOfWeek: number[];
  timezone: string;
}): Promise<void> {
  const validated = validateSchedule(input);
  await db
    .insert(schema.globalSchedule)
    .values({
      id: 1,
      enabled: input.enabled,
      startTime: validated.startTime,
      stopTime: validated.stopTime,
      daysOfWeek: validated.daysOfWeek,
      timezone: validated.timezone,
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: schema.globalSchedule.id,
      set: {
        enabled: input.enabled,
        startTime: validated.startTime,
        stopTime: validated.stopTime,
        daysOfWeek: validated.daysOfWeek,
        timezone: validated.timezone,
        updatedAt: new Date(),
      },
    });
}

export async function listAppSchedules(): Promise<Map<string, AppSchedule>> {
  const rows = await db.select().from(schema.appSchedule);
  return new Map(rows.map((r) => [r.appName, r]));
}

export async function upsertAppSchedule(input: {
  appName: string;
  enabled: boolean;
  overrideGlobal: boolean;
  startTime?: string | null;
  stopTime?: string | null;
  daysOfWeek?: number[] | null;
  timezone?: string | null;
}): Promise<void> {
  let startTime: string | null = null;
  let stopTime: string | null = null;
  let daysOfWeek: number[] | null = null;
  let timezone: string | null = null;

  if (input.overrideGlobal) {
    const validated = validateSchedule({
      startTime: input.startTime ?? undefined,
      stopTime: input.stopTime ?? undefined,
      daysOfWeek: input.daysOfWeek ?? undefined,
      timezone: input.timezone ?? undefined,
    });
    startTime = validated.startTime;
    stopTime = validated.stopTime;
    daysOfWeek = validated.daysOfWeek;
    timezone = validated.timezone;
  }

  await db
    .insert(schema.appSchedule)
    .values({
      appName: input.appName,
      enabled: input.enabled,
      overrideGlobal: input.overrideGlobal,
      startTime,
      stopTime,
      daysOfWeek,
      timezone,
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: schema.appSchedule.appName,
      set: {
        enabled: input.enabled,
        overrideGlobal: input.overrideGlobal,
        startTime,
        stopTime,
        daysOfWeek,
        timezone,
        updatedAt: new Date(),
      },
    });
}

export async function setAppScheduleEnabled(
  appName: string,
  enabled: boolean,
): Promise<void> {
  const existing = await db
    .select()
    .from(schema.appSchedule)
    .where(eq(schema.appSchedule.appName, appName))
    .limit(1);
  if (existing.length === 0) {
    await db.insert(schema.appSchedule).values({
      appName,
      enabled,
      overrideGlobal: false,
    });
    return;
  }
  await db
    .update(schema.appSchedule)
    .set({ enabled, updatedAt: new Date() })
    .where(eq(schema.appSchedule.appName, appName));
}
