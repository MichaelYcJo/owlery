// layer: daemon
// A creation that names no kind of pane (`src/daemon/daemon-creation.ts`):
// the work item is made as one with a kind is, the answer carries no pane,
// and the creation starts none. Every daemon runs on the fake adapter, on a
// temporary repository, and no case starts a pane or an agent. A creation
// whose setup runs a command starts the setup pane, which a file of the layer
// `pty` reads (`daemon-panes-setup.test.ts`).
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { git, temporaryRepository } from "./repositories";
import { ASLEEP, FIRST_BLOCK, NO_RECORD, NOTHING_NEW, NOTHING_RECORDED, UNSET, cleanups, client, daemon } from "./daemon-run";

describe("a creation that names no kind of pane", () => {
  it("makes the work item, answers it with no pane, lists it with none and starts none", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const { url } = await daemon({ worktreesRoot: made.root, now: () => 1234 });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 3, repo: made.repo, title: "Fix the login bug", cols: 80, rows: 24 });
    // The answer is read from the messages, as `client`'s `message` types the answer to a creation that names a kind.
    const created = await c.until(() => c.messages.find((m): m is Extract<typeof m, { type: "workItemCreated" }> => m.type === "workItemCreated" && m.requestId === 3));
    const worktree = join(made.root, "project", "fix-the-login-bug");
    const baseCommit = git(made.repo, "rev-parse", "HEAD").trim();
    expect(created.session).toBeNull();
    expect(created.workItem).toMatchObject({ id: 1, title: "Fix the login bug", worktree, baseCommit, baseBranch: "main", createdAt: 1234, ports: FIRST_BLOCK, ...UNSET, ...NO_RECORD, recorded: NOTHING_RECORDED, ...NOTHING_NEW });
    expect(git(made.repo, "worktree", "list", "--porcelain")).toContain(`worktree ${worktree}\nHEAD ${baseCommit}\ndetached\n`);
    // The lists that follow the answer carry the work item and no pane, and a client that comes later reads the same.
    const listed = await c.message("inbox", (m) => m.workItems.length === 1);
    expect(listed.workItems[0]).toMatchObject({ id: 1, title: "Fix the login bug", state: ASLEEP });
    expect(listed.sessions).toEqual([]);
    const later = await client(url);
    const ready = await later.message("ready");
    expect([ready.workItems.map((w) => w.id), ready.sessions]).toEqual([[1], []]);
  });
});
