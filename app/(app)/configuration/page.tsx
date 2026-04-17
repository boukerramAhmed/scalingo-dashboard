import { AppSchedulesTable, type AppScheduleRow } from "@/app/components/app-schedules-table";
import { ErrorCard } from "@/app/components/empty-state";
import { GlobalScheduleCard } from "@/app/components/global-schedule-card";
import { PageHeader } from "@/app/components/page-header";
import type { ScheduleValue } from "@/app/components/schedule-form";
import { listApps } from "@/app/lib/scalingo/apps";
import { getGlobalSchedule, listAppSchedules } from "@/app/lib/schedule";

export const dynamic = "force-dynamic";

export default async function ConfigurationPage() {
  try {
    const [global, appSchedules, apps] = await Promise.all([
      getGlobalSchedule(),
      listAppSchedules(),
      listApps().catch(() => []),
    ]);

    const globalValue: ScheduleValue = {
      startTime: global.startTime,
      stopTime: global.stopTime,
      daysOfWeek: global.daysOfWeek,
      timezone: global.timezone,
    };

    const rows: AppScheduleRow[] = apps.map((app) => {
      const s = appSchedules.get(app.name);
      if (!s) {
        return { appName: app.name, enabled: true, overrideGlobal: false };
      }
      return {
        appName: app.name,
        enabled: s.enabled,
        overrideGlobal: s.overrideGlobal,
        value:
          s.overrideGlobal &&
          s.startTime &&
          s.stopTime &&
          s.daysOfWeek &&
          s.timezone
            ? {
                startTime: s.startTime,
                stopTime: s.stopTime,
                daysOfWeek: s.daysOfWeek,
                timezone: s.timezone,
              }
            : undefined,
      };
    });

    const sortedApps = [...apps].sort((a, b) => a.name.localeCompare(b.name));

    return (
      <div className="flex flex-col gap-6">
        <PageHeader
          title="Configuration"
          description="Programme le démarrage et l'arrêt automatique des applications. Configure une programmation globale ou personnalisée par application."
        />

        <GlobalScheduleCard
          initial={{
            enabled: global.enabled,
            startTime: global.startTime,
            stopTime: global.stopTime,
            daysOfWeek: global.daysOfWeek,
            timezone: global.timezone,
          }}
        />

        <AppSchedulesTable
          apps={sortedApps}
          global={globalValue}
          schedules={rows}
        />
      </div>
    );
  } catch (e) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader
          title="Configuration"
          description="Programme le démarrage et l'arrêt automatique des applications."
        />
        <ErrorCard
          title="Impossible de charger la configuration"
          message={e instanceof Error ? e.message : "Erreur inconnue"}
          hint="Vérifie que la base Postgres est démarrée : docker compose up -d db"
        />
      </div>
    );
  }
}
