import {
  boolean,
  integer,
  pgTable,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export const globalSchedule = pgTable("global_schedule", {
  id: integer("id").primaryKey().default(1),
  enabled: boolean("enabled").notNull().default(false),
  startTime: text("start_time").notNull().default("09:00"),
  stopTime: text("stop_time").notNull().default("20:00"),
  daysOfWeek: integer("days_of_week").array().notNull().default([1, 2, 3, 4, 5]),
  timezone: text("timezone").notNull().default("Europe/Paris"),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const appSchedule = pgTable("app_schedule", {
  appName: text("app_name").primaryKey(),
  enabled: boolean("enabled").notNull().default(true),
  overrideGlobal: boolean("override_global").notNull().default(false),
  startTime: text("start_time"),
  stopTime: text("stop_time"),
  daysOfWeek: integer("days_of_week").array(),
  timezone: text("timezone"),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type GlobalSchedule = typeof globalSchedule.$inferSelect;
export type AppSchedule = typeof appSchedule.$inferSelect;
