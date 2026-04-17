import "server-only";

import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

import * as schema from "./schema";

function getPool(): Pool {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL is not set. Start postgres with `docker compose up -d db`.",
    );
  }
  const g = globalThis as unknown as { __pgPool?: Pool };
  if (!g.__pgPool) {
    g.__pgPool = new Pool({ connectionString: url, max: 5 });
  }
  return g.__pgPool;
}

function createDb() {
  const g = globalThis as unknown as {
    __drizzle?: ReturnType<typeof drizzle<typeof schema>>;
  };
  if (!g.__drizzle) {
    g.__drizzle = drizzle(getPool(), { schema });
  }
  return g.__drizzle;
}

export const db = createDb();
export { schema };
