// Whether git runs a hook of a name in a folder: one of the hooks folder, or
// one the configuration names, which git 2.54 and later run beside it.
import { accessSync, constants, statSync } from "node:fs";
import { type Ended, type GitHubCli, runProcess } from "./github";

/** Whether a file stands at the path that git would start: a file the person may run. */
export function runs(path: string): boolean {
  try {
    accessSync(path, constants.X_OK);
    return statSync(path).isFile();
  } catch {
    return false;
  }
}

/** Whether a hook of the name stands for a git in `cli.cwd` that keeps its hooks. Git lists them from 2.54 on, with each the configuration turned off marked, and an older one gives the file of the hooks folder alone, which is all it runs. */
export async function hookStands(cli: Pick<GitHubCli, "cwd" | "env" | "limitMs" | "ended">, hook: string): Promise<boolean> {
  const asked = (args: readonly string[]): Promise<Ended> => runProcess("git", args, { hooks: "kept", cwd: cli.cwd, env: cli.env, limitMs: cli.limitMs, ended: cli.ended });
  const listed = await asked(["hook", "list", hook]);
  if (listed.code === 0 && listed.out.split("\n").some((line) => line !== "" && !line.startsWith("disabled\t"))) return true;
  const file = await asked(["rev-parse", "--path-format=absolute", "--git-path", `hooks/${hook}`]);
  return file.code === 0 && runs(file.out.replace(/\n$/u, ""));
}
