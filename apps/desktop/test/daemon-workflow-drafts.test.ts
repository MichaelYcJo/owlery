// layer: daemon
// The readings of a draft as a `Daemon` answers them over its socket
// (`src/daemon/daemon-workflow-drafts.ts`): the loaders' refusal of a text
// beside the sentence a stage's start of the same daemon stops with once a
// commit holds that text, what they read, why no reading was made, the
// refusals of a request, and the daemon's close during a reading. Every
// daemon runs on the fake adapter, on a copy of a world of real git whose one
// work item has a branch, and no case starts an agent or a pane. What the
// loaders say of each draft is `workflow-draft.test.ts`'s.
import { existsSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import type { WebSocket } from "ws";
import { describe, expect, it } from "vitest";
import { NO_BUNDLE, NO_DRAFT, WorkflowDraftsSubject, notDraftSays } from "../src/daemon/daemon-workflow-drafts";
import { WorkflowRefusal } from "../src/daemon/workflow";
import type { ServerMessage } from "../src/shared/protocol";
import { BUNDLE } from "./chain-command-run";
import { commitAll, write } from "./chain-work-item";
import { heldGit, storedWorlds, withStoredWorkItems } from "./daemon-run";
import { type Answer, asked } from "./hand-git-cases";
import { git } from "./repositories";
import { until } from "./waits";

const stored = storedWorlds(["Team workflow"]);
const FILE = "agentory/workflows/team.json";
const MODEL_SAYS = `The workflow file ${FILE} is refused at \`stages.round.model\`: it names "gpt", and a stage of a repository's workflow runs on fable, opus, sonnet or haiku.`;

const owlChain = JSON.parse(readFileSync(join(BUNDLE, "workflows", "owl-chain.json"), "utf8")) as Record<string, unknown> & { stages: Record<string, object> };

/** The text of the workflow `team`: the Owl Chain's with the round on `model`. */
const team = (model: string): string => `${JSON.stringify({ ...owlChain, workflow: "team", stages: { ...owlChain.stages, round: { ...owlChain.stages.round, model } } }, null, 2)}\n`;

/** A daemon with the role bundle, unless `options` say otherwise, whose one work item's branch holds the workflow `team`, which the repository's key names, and the commit at its head. */
async function withTeam(options: Parameters<typeof withStoredWorkItems>[1] = { bundleDir: BUNDLE }) {
  const given = await withStoredWorkItems(stored(["Team workflow"]), { commitPollMs: 60_000, ...options });
  const item = given.workItems[0]!;
  write(item.worktree, "agentory/config.json", JSON.stringify({ Workflow: "team" }));
  write(item.worktree, FILE, team("sonnet"));
  const head = commitAll(item.worktree, "feat: the team's workflow");
  const read = (text: unknown, path: unknown = FILE, workItemId: unknown = item.id): Promise<Answer<"workflowDraft"> | string> => asked(given.c, "workflowDraft", { type: "readWorkflowDraft", workItemId, path, text });
  return { ...given, item, head, read };
}

describe("the readings of a draft over the daemon's socket", () => {
  it("answers a draft with a refused key with the sentence, the file and the key, which is the sentence a stage's start stops with once a commit of the branch holds the text, and a draft that reads with what the loaders read (S1, H3)", async () => {
    const { d, item, head, read } = await withTeam();
    const answer = { type: "workflowDraft", requestId: expect.any(Number) as unknown, workItemId: item.id, path: FILE, kind: "workflow", name: "team", unread: null, choices: { providers: ["claude"], models: ["fable", "opus", "sonnet", "haiku"], inspectors: ["owl-chain"] } };
    expect(await read(team("gpt"))).toEqual({ ...answer, head, refusal: { says: MODEL_SAYS, file: FILE, key: "stages.round.model" }, reads: null });
    expect(await read(team("opus"))).toEqual({ ...answer, head, refusal: null, reads: expect.objectContaining({ kind: "workflow", inspector: "owl-chain" }) as unknown });
    write(item.worktree, FILE, team("gpt"));
    const refused = commitAll(item.worktree, "chore: a model no loader reads");
    await expect(d.startRoleSession(item.id, "Review it.", { role: "proofer", stage: "round" })).rejects.toThrow(new WorkflowRefusal(MODEL_SAYS, { file: FILE, key: "stages.round.model" }));
    // The head moved, and the next reading is of the new one.
    expect(await read(team("opus"))).toMatchObject({ head: refused, refusal: null });
  });

  it("says why no reading was made: no role bundle, a branch whose head git cannot read, and a commit it cannot read (S16)", async () => {
    const bare = await withTeam({});
    expect(await bare.read(team("gpt"))).toMatchObject({ head: null, refusal: null, reads: null, unread: NO_BUNDLE });
    const { item, head, read } = await withTeam();
    const branch = item.branch!;
    // The commit stands, and the tree it names is gone.
    const tree = git(item.worktree, "rev-parse", `${head}^{tree}`).trim();
    const objects = git(item.worktree, "rev-parse", "--path-format=absolute", "--git-path", `objects/${tree.slice(0, 2)}/${tree.slice(2)}`).trim();
    expect(existsSync(objects)).toBe(true);
    rmSync(objects, { force: true });
    expect(await read(team("gpt"))).toMatchObject({ head: null, refusal: null, reads: null, unread: expect.stringMatching(new RegExp(`^Owlery could not read the draft against the commit ${head}: .+[^.]\\.$`, "su")) as unknown });
    git(item.worktree, "update-ref", "-d", `refs/heads/${branch}`);
    expect(await read(team("gpt"))).toMatchObject({ head: null, refusal: null, reads: null, unread: `Owlery cannot read the head of the branch ${branch}.` });
  });

  it("refuses a work item it lists none of, a path that is no draft's or none inside the worktree, a request with no text and a worktree that is gone (H3)", async () => {
    const { item, read } = await withTeam();
    expect(await read("{}", FILE, 42)).toBe("no work item 42");
    expect(await read("{}", "agentory/workflows/team/guide.json")).toBe(notDraftSays("agentory/workflows/team/guide.json"));
    expect(await read("{}", `../${FILE}`)).toBe(`Owlery reads a file only by its path inside the work item's worktree, and \`../${FILE}\` is no such path.`);
    expect(await read(undefined)).toBe(NO_DRAFT);
    rmSync(item.worktree, { recursive: true, force: true });
    expect(await read("{}")).toBe(`The worktree ${item.worktree} is gone, so Owlery cannot read its changes.`);
  });
});

describe("a reading under way when the daemon closes", () => {
  it("is waited for by the close, so no git of it outlives the daemon", async () => {
    const { d, c, made, item } = await withTeam();
    const held = heldGit(made.base, `[ "$1" = ls-tree ] && case "$*" in *"${FILE}"*) true ;; *) false ;; esac`);
    c.send({ type: "readWorkflowDraft", requestId: 1, workItemId: item.id, path: FILE, text: team("gpt") });
    await until(() => (held.waiting() ? true : undefined), "the reading's held git");
    let closed = false;
    const closing = d.close().then(() => {
      closed = true;
    });
    // A wait that measures time on purpose: the close must not resolve while the reading's git is held, and nothing else ends the hold.
    await new Promise((resolve) => setTimeout(resolve, 300));
    expect(closed).toBe(false);
    held.release();
    await closing;
    expect(held.running()).toBe(false);
  });

  it("sends no answer once the daemon closed, and reads nothing for a request that arrives after it", async () => {
    let closed = false;
    let reads = 0;
    const sent: ServerMessage[] = [];
    const subject = new WorkflowDraftsSubject({}, { store: { workItem: () => ((reads += 1), undefined) }, isClosed: () => closed, send: (_socket, message) => sent.push(message), tellGone: () => true });
    const ask = (requestId: number): void => subject.readWorkflowDraft({} as WebSocket, { type: "readWorkflowDraft", requestId, workItemId: 1, path: FILE, text: "{}" });
    ask(1);
    await subject.close();
    expect(sent).toEqual([{ type: "error", requestId: 1, message: "no work item 1" }]);
    ask(2);
    closed = true;
    await subject.close();
    ask(3);
    expect([reads, sent.length]).toEqual([2, 1]);
  });
});
