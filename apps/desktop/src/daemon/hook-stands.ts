// What git runs for a hook of a name in a folder: the file of the hooks
// folder, and what the configuration names, which git 2.54 and later run
// beside it. `hookStands` says whether anything does, and `hooksNamed` names
// each to a person.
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

/** Where a git is asked for its hooks. */
type At = Pick<GitHubCli, "cwd" | "env" | "limitMs" | "ended">;

/** What git lists, in the place of a name, for the file of the hooks folder. */
const OF_FOLDER = "hook from hookdir";

const asked = (cli: At, args: readonly string[]): Promise<Ended> => runProcess("git", args, { hooks: "kept", cwd: cli.cwd, env: cli.env, limitMs: cli.limitMs, ended: cli.ended });

/** What a git that was asked for the hooks it runs for a name listed, or nothing where it failed. Git lists them from 2.54 on, with each the configuration turned off marked, and an older one runs the file of the hooks folder alone. */
const listedOf = (listed: Ended): string[] => (listed.code === 0 ? listed.out.split("\n").filter((line) => line !== "" && !line.startsWith("disabled\t")) : []);

/** Whether a hook of the name stands for a git in `cli.cwd` that keeps its hooks. */
export async function hookStands(cli: At, hook: string): Promise<boolean> {
  if (listedOf(await asked(cli, ["hook", "list", hook])).length > 0) return true;
  const file = await asked(cli, ["rev-parse", "--path-format=absolute", "--git-path", `hooks/${hook}`]);
  return file.code === 0 && runs(file.out.replace(/\n$/u, ""));
}

/** Why git's hooks could not be read, by how the git that was asked ended. */
const unread = ({ err, error }: Ended): Error => new Error(`Owlery could not read which hooks git runs: ${err.trim() || (error ?? "git did not answer in time")}`);

/** What a git in `cli.cwd` that keeps its hooks runs for the hooks of the names, in their order and each once: one the configuration names by its setting, as `hook.<name>.command = <command>`, and the file of the hooks folder by its full path. It throws why where git could not say, since an empty list would say that nothing runs. */
export async function hooksNamed(cli: At, hooks: readonly string[]): Promise<string[]> {
  const named = new Set<string>();
  const printed = async (args: readonly string[]): Promise<string> => {
    const read = await asked(cli, args);
    if (read.code !== 0) throw unread(read);
    return read.out.replace(/\n$/u, "");
  };
  for (const hook of hooks) {
    const listed = await asked(cli, ["hook", "list", hook]);
    // Git fails with 128 at a configuration it cannot take, and with another code where it lists no hook or is older than 2.54.
    if (listed.code === null || listed.code === 128) throw unread(listed);
    for (const name of listedOf(listed)) if (name !== OF_FOLDER) named.add(`hook.${name}.command = ${await printed(["config", "--get", `hook.${name}.command`])}`);
    const file = await printed(["rev-parse", "--path-format=absolute", "--git-path", `hooks/${hook}`]);
    if (runs(file)) named.add(file);
  }
  return [...named];
}
