export type Snapshot = {
  id: string;
  key: string;
  database: string;
  engine: "postgresql" | "mysql" | "mongodb" | "redis";
  createdAt: string;
  sizeBytes: number;
  bucket: string;
};

const ENGINES: Snapshot["engine"][] = ["postgresql", "mysql", "mongodb"];

function mulberry32(seed: number) {
  return () => {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function listSnapshotsFor(appName: string): Snapshot[] {
  const rand = mulberry32(hash(appName));
  const engine = ENGINES[Math.floor(rand() * ENGINES.length)];
  const count = 6 + Math.floor(rand() * 6);

  const now = Date.now();
  const oneDay = 24 * 3600 * 1000;

  const snapshots: Snapshot[] = [];
  for (let i = 0; i < count; i++) {
    const daysAgo = i + Math.floor(rand() * 2);
    const created = new Date(now - daysAgo * oneDay - Math.floor(rand() * oneDay));
    const iso = created.toISOString();
    const stamp = iso.slice(0, 19).replace(/[-T:]/g, "");
    const size =
      engine === "mongodb"
        ? 50_000_000 + Math.floor(rand() * 900_000_000)
        : 10_000_000 + Math.floor(rand() * 500_000_000);

    snapshots.push({
      id: `snap_${hash(appName + i).toString(16).slice(0, 10)}`,
      key: `${engine}/${appName}/${appName}-${stamp}.dump.gz`,
      database: appName.replace(/-/g, "_"),
      engine,
      createdAt: iso,
      sizeBytes: size,
      bucket: "intergos-db-backups",
    });
  }

  return snapshots.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

export function getSnapshot(appName: string, id: string): Snapshot | null {
  return listSnapshotsFor(appName).find((s) => s.id === id) ?? null;
}

export function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  const units = ["KB", "MB", "GB", "TB"];
  let v = n / 1024;
  let i = 0;
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024;
    i++;
  }
  return `${v.toFixed(v >= 10 ? 0 : 1)} ${units[i]}`;
}
