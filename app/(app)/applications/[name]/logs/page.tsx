import { LogStream } from "@/app/components/log-stream";

export const dynamic = "force-dynamic";

export default async function AppLogsPage(
  props: PageProps<"/applications/[name]/logs">,
) {
  const { name } = await props.params;
  return <LogStream appName={name} />;
}
