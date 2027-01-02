// layer: daemon
// Which `git` a command of a role session finds in a linked worktree, on the
// person's own `claude` against a stand-in model, which spends no usage and
// needs no login (`model-stand-in.ts`, #2201). No script of the suite runs it:
// `pnpm run role:git` sets `OWLERY_ROLE_REFUSAL` to `git`. Claude Code runs a
// command in a shell that first reads what the person's own start files set,
// which can put other folders before the ones the session was given
// (`src/daemon/session-path.ts`). So the case reads the start files of the
// person who runs it, and prints what their shell found. `OWLERY_ROLE_CLI`
// names another binary, as in `role-session.test.ts`.
import { mkdirSync, mkdtempSync, realpathSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, it } from "vitest";
import { claudeAdapter } from "../src/daemon/adapters/claude";
import { namesIn } from "../src/daemon/session-path";
import type { ServerMessage } from "../src/shared/protocol";
import { cleanups, PROOFER } from "./daemon-run";
import { withWorkItem } from "./daemon-role-sessions-cases";
import { startModelStandIn, toolResults } from "./model-stand-in";
import { ownPath } from "./own-repository";
import { removeFolder } from "./remove-folder";
import { foundCli } from "./role-session-cases";
import { standIn } from "./stand-ins";

/** The role bundle as the tree holds it, which the session is launched with. */
const bundleDir = ownPath("apps/desktop/role-bundle", __filename);

/** The longest the session may take, over a look and two calls of the stand-in. */
const ENDS_MS = 90_000;

it.skipIf(process.env.OWLERY_ROLE_REFUSAL !== "git")(
  "is Owlery's own, which stands first on the session's `PATH`, whatever the person's start files put before it",
  async () => {
    const kept = realpathSync(mkdtempSync(join(tmpdir(), "owlery-role-git-")));
    cleanups.push(() => removeFolder(kept));
    const config = join(kept, "config");
    mkdirSync(config);
    const model = await startModelStandIn(() => `command -v git; git rev-parse --show-toplevel; printf '%s\\n' "$PATH" | tr ':' '\\n'`);
    cleanups.push(() => model.close());
    const found = await foundCli();
    const cli = standIn(join(kept, "claude"), `export ANTHROPIC_BASE_URL='${model.url}'\nexport ANTHROPIC_API_KEY='stand-in-key-not-a-secret'\nexport CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC=1\nexec '${found.cli}' "$@"`);
    const shell = standIn(join(kept, "shell"), `printf '\\n__owlery_cli=%s\\n__owlery_path=%s\\n__owlery_config=%s\\n' '${cli}' '${found.path}' '${config}'`);
    const { daemon: d, c, workItem, repo } = await withWorkItem({ now: Date.now, bundleDir, roleAdapter: claudeAdapter({ ...process.env, SHELL: shell }, { bundleDir, rulesDir: join(kept, "roles"), version: "0.18.0" }) });
    await d.startRoleSession(workItem.id, "Answer.", PROOFER);
    const { headless } = await c.until(() => c.messages.find((m) => m.type === "headless" && m.headless.state !== "working") as Extract<ServerMessage, { type: "headless" }> | undefined, ENDS_MS);
    const [result] = model.received.flatMap(({ body }) => toolResults(body));
    const [git, top, ...folders] = String(result?.content).split("\n");
    console.log(JSON.stringify({ state: headless.state, git, top, folders }, null, 2));
    const names = namesIn(join(kept, "roles", "programs"), repo);
    expect({ git, top }).toEqual({ git: join(names, "git"), top: workItem.worktree });
  },
  2 * ENDS_MS,
);
