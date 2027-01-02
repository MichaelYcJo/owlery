// layer: daemon
// What a crafter's session commits of a record that names the folders of the
// person's machine (#2163, S43), on the person's own `claude` against a
// stand-in model, which spends no usage and needs no login
// (`model-stand-in.ts`). No script of the suite runs it:
// `pnpm run role:records` sets `OWLERY_ROLE_REFUSAL` to `records`. It shows
// what `record-filter.test.ts` cannot: that the filter starts inside the
// sandbox Claude Code writes for a command, with the environment it gives one.
// `OWLERY_ROLE_CLI` names another binary, as in `role-session.test.ts`.
import { mkdirSync, mkdtempSync, realpathSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, it } from "vitest";
import { claudeAdapter } from "../src/daemon/adapters/claude";
import type { ServerMessage } from "../src/shared/protocol";
import { cleanups } from "./daemon-run";
import { withWorkItem } from "./daemon-role-sessions-cases";
import { startModelStandIn, toolResults } from "./model-stand-in";
import { ownPath } from "./own-repository";
import { filterProgram } from "./record-filter-program";
import { removeFolder } from "./remove-folder";
import { git } from "./repositories";
import { foundCli } from "./role-session-cases";
import { standIn } from "./stand-ins";

/** The role bundle as the tree holds it, which the session is launched with. */
const bundleDir = ownPath("apps/desktop/role-bundle", __filename);

/** The longest the session may take, over a look and two calls of the stand-in. */
const ENDS_MS = 90_000;

const program = filterProgram();
const RECORD = "agentory/run.md";
/** Commits a record that names the worktree and the home, and prints what git then lists as changed. */
const COMMITS = [`mkdir -p agentory`, `printf 'ran in %s with %s/.tool\\n' "$PWD" "$HOME" > ${RECORD}`, `git add ${RECORD}`, `git -c user.name=a -c user.email=a@owlery.invalid commit --quiet -m 'docs: keep the run'`, `echo "changed: $(git status --porcelain)."`].join(" && ");

it.skipIf(process.env.OWLERY_ROLE_REFUSAL !== "records")(
  "holds the home as `~` and a file of the worktree from its top, with nothing listed as changed beside it",
  async () => {
    const kept = realpathSync(mkdtempSync(join(tmpdir(), "owlery-role-records-")));
    cleanups.push(() => removeFolder(kept));
    const config = join(kept, "config");
    mkdirSync(config);
    const model = await startModelStandIn(() => COMMITS);
    cleanups.push(() => model.close());
    const found = await foundCli();
    const cli = standIn(join(kept, "claude"), `export ANTHROPIC_BASE_URL='${model.url}'\nexport ANTHROPIC_API_KEY='stand-in-key-not-a-secret'\nexport CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC=1\nexec '${found.cli}' "$@"`);
    const shell = standIn(join(kept, "shell"), `printf '\\n__owlery_cli=%s\\n__owlery_path=%s\\n__owlery_config=%s\\n' '${cli}' '${found.path}' '${config}'`);
    const { daemon: d, c, workItem } = await withWorkItem({ now: Date.now, bundleDir, roleAdapter: claudeAdapter({ ...process.env, SHELL: shell }, { bundleDir, rulesDir: join(kept, "roles"), version: "0.18.0", recordFilter: program }) });
    await d.startRoleSession(workItem.id, "Commit.", { role: "crafter", stage: "build" });
    const { headless } = await c.until(() => c.messages.find((m) => m.type === "headless" && m.headless.state !== "working") as Extract<ServerMessage, { type: "headless" }> | undefined, ENDS_MS);
    const [result] = model.received.flatMap(({ body }) => toolResults(body));
    console.log(JSON.stringify({ state: headless.state, printed: String(result?.content) }, null, 2));
    expect([String(result?.content).trim(), git(workItem.worktree, "show", `HEAD:${RECORD}`)]).toEqual(["changed: .", "ran in . with ~/.tool\n"]);
  },
  2 * ENDS_MS,
);
