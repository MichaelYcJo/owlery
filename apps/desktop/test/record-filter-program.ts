// The program a crafter's git stores the records by, bundled as `build.mjs`
// bundles it, and the environment that a launch then gives the session's git
// (`src/daemon/session-commits.ts#recordFilterFor`).
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { build } from "esbuild";
import { beforeAll } from "vitest";
import { signingOff } from "../src/daemon/role-signing";
import { type FilterProgram, recordFilterFor } from "../src/daemon/session-commits";
import { ownPath } from "./own-repository";

/** The program, built once for the file whose body calls this. */
export function filterProgram(): FilterProgram {
  const program = { node: process.execPath, script: "" };
  beforeAll(async () => {
    const folder = mkdtempSync(join(tmpdir(), "owlery-record-filter-"));
    program.script = join(folder, "record-filter.js");
    await build({ entryPoints: [ownPath("apps/desktop/src/daemon/record-filter-main.ts", __filename)], outfile: program.script, bundle: true, platform: "node", format: "cjs", logLevel: "silent" });
    return () => rmSync(folder, { recursive: true, force: true });
  });
  return program;
}

/** The settings of git's that a crafter's launch gives a session in `worktree`, whose home is `home`, with the filter's folder below `roles`. */
export async function crafterGit(roles: string, program: FilterProgram, worktree: string, home: string): Promise<{ folder: string; env: Record<string, string> }> {
  const { folder, settings } = await recordFilterFor(join(roles, "records"), program, worktree, { HOME: home, PATH: "/usr/bin:/bin" }, { OWLERY_RUN_DIR: join(roles, "..") });
  return { folder, env: signingOff(settings) };
}
