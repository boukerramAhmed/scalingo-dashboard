CREATE TABLE "app_schedule" (
	"app_name" text PRIMARY KEY NOT NULL,
	"enabled" boolean DEFAULT true NOT NULL,
	"override_global" boolean DEFAULT false NOT NULL,
	"start_time" text,
	"stop_time" text,
	"days_of_week" integer[],
	"timezone" text,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "global_schedule" (
	"id" integer PRIMARY KEY DEFAULT 1 NOT NULL,
	"enabled" boolean DEFAULT false NOT NULL,
	"start_time" text DEFAULT '09:00' NOT NULL,
	"stop_time" text DEFAULT '20:00' NOT NULL,
	"days_of_week" integer[] DEFAULT '{1,2,3,4,5}' NOT NULL,
	"timezone" text DEFAULT 'Europe/Paris' NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
