"use server";

export async function restoreSnapshotAction(
  appName: string,
  snapshotId: string,
): Promise<{ ok: true; jobId: string }> {
  // TODO: call real restore backend once available.
  // For now, simulate a short delay and return a fake job id so the UI
  // can surface a confirmation state.
  await new Promise((r) => setTimeout(r, 600));
  const jobId = `job_${snapshotId}_${Date.now().toString(36)}`;
  return { ok: true, jobId };
}
