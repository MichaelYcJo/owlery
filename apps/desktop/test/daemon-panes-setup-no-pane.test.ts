// layer: daemon
// The setup of a new worktree where no pane starts
// (`src/daemon/daemon-panes.ts`): the plan that names the setup, a creation
// that runs no command but the one it carries, and a setup pane that could
// not start. Each creation names no kind of pane, so the daemon opens none,
// and no setup pane starts; the setups that run in a pane stand in
// `daemon-panes-setup.test.ts`. Every daemon runs on the fake adapter, on a
// temporary repository, and no case starts an agent.
import { rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { type DaemonOptions } from "../src/daemon/daemon";
import { readSetup } from "../src/daemon/worktree-setup";
import { git, temporaryRepository } from "./repositories";
import { cleanups, daemon, client } from "./daemon-run";

describe("the setup of a new worktree", () => {
  /** The app's setup command, with `/bin/sh` in place of the person's login shell. */
  const setupCommandFor = (command: string, id: number) => ({ command: "/bin/sh", args: ["-c", command], env: { OWLERY_PANE_ID: String(id) } });

  /** A temporary repository whose `.gitignore` ignores `.env`, `.env.*` and `node_modules/`, holding the ignored `.env`, and naming the files given at the top of its main checkout. */
  function repositoryNaming(files: { include?: string; command?: string }) {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    writeFileSync(join(made.repo, ".gitignore"), ".env\n.env.*\nnode_modules/\n");
    git(made.repo, "add", ".gitignore");
    git(made.repo, "commit", "--quiet", "-m", "ignore");
    writeFileSync(join(made.repo, ".env"), "KEY=main\n");
    if (files.include !== undefined) writeFileSync(join(made.repo, ".worktreeinclude"), files.include);
    if (files.command !== undefined) writeFileSync(join(made.repo, ".worktreesetup"), files.command);
    return made;
  }

  /** A daemon and a client, and the answer to a creation in the repository that names no kind of pane and carries `shown`, or where none is given the command `.worktreesetup` holds, as the form shows it from its plan, and approves it, which a creation that carries `shown` does not. */
  async function createdIn(made: { repo: string; root: string }, options: Partial<DaemonOptions> = {}, shown?: string | null) {
    const { url, daemon: d } = await daemon({ worktreesRoot: made.root, setupCommandFor, now: () => 1234, ...options });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo: made.repo, title: "Set up", cols: 80, rows: 24, setupCommand: shown === undefined ? (await readSetup(made.repo)).command : shown, ...(shown === undefined ? { approvesSetup: true } : {}) });
    return { url, d, c, answer: await c.message("workItemCreated", (m) => m.requestId === 1) };
  }

  it("runs at a creation no command but the one the creation carries: where .worktreesetup changed after the plan, or the creation carries none, it copies, starts no setup pane and says why", async () => {
    const changed = "The setup's command changed after the setup was shown, so no command ran.";
    const made = repositoryNaming({ include: ".env\n", command: "echo ran > ran.txt" });
    const { url, c, answer } = await createdIn(made, {}, "pnpm install\n");
    expect(answer.workItem.setup).toEqual({ copied: [".env"], copiedCount: 1, failedCopies: [], command: "echo ran > ran.txt", paneId: null, state: "failed", exitCode: null, failure: changed, startedAt: 1234, endedAt: 1234 });
    // A client that carries no command showed none.
    c.send({ type: "createWorkItem", requestId: 2, repo: made.repo, title: "Unshown", cols: 80, rows: 24 });
    const second = await c.message("workItemCreated", (m) => m.requestId === 2);
    expect(second.workItem.setup).toMatchObject({ command: "echo ran > ran.txt", paneId: null, state: "failed", failure: changed });
    expect((await (await client(url)).message("ready")).sessions).toEqual([]);
  });

  it("records a setup whose pane could not start as failed, and says why", async () => {
    const { url, answer } = await createdIn(repositoryNaming({ command: "true" }), {
      setupCommandFor: () => {
        throw new Error("no shell here");
      },
    });
    expect(answer.workItem.setup).toMatchObject({ command: "true", paneId: null, state: "failed", exitCode: null, failure: "The setup pane could not start: no shell here", endedAt: 1234 });
    expect((await (await client(url)).message("ready")).sessions).toEqual([]);
  });

  it("names in a plan the command .worktreesetup holds, whole, and whether .worktreeinclude stands", async () => {
    const made = repositoryNaming({ include: ".env\n", command: "pnpm install\n" });
    const { url } = await daemon({ worktreesRoot: made.root });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "planWorkItem", requestId: 1, repo: made.repo, title: "Planned" });
    expect(await c.message("workItemPlan", (m) => m.requestId === 1)).toMatchObject({ branch: "owlery/planned", setupCommand: "pnpm install\n", includes: true });
    rmSync(join(made.repo, ".worktreeinclude"));
    c.send({ type: "planWorkItem", requestId: 2, repo: made.repo, title: "Planned" });
    expect(await c.message("workItemPlan", (m) => m.requestId === 2)).toMatchObject({ setupCommand: "pnpm install\n", includes: false });
  });
});
