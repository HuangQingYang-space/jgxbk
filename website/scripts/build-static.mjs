import { spawnSync } from "node:child_process";
import { resolve } from "node:path";

const nextCli = resolve("node_modules/next/dist/bin/next");
const result = spawnSync(process.execPath, [nextCli, "build", "--webpack"], {
  env: {
    ...process.env,
    JGXBK_STATIC_EXPORT: "1",
    NEXT_PUBLIC_JGX_STATIC_MIRROR: "1",
  },
  stdio: "inherit",
});

if (result.error) throw result.error;
process.exit(result.status ?? 1);
