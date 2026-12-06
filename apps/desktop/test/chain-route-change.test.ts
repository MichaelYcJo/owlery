// layer: pty
// The person's change of the route in the work item's view, as the work
// item's chain meets it: when the daemon commits the change, and whether the
// chain starts again. Each case calls the daemon through its client. Every
// session runs on the fake adapter, on a temporary repository, and no case
// starts an agent.
import { existsSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { RoleAdapter } from "../src/daemon/adapters/adapter";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { reviewedSays, notRestartedSays } from "../src/daemon/chain/says";
import { judgedRoutingText, routingText } from "../src/daemon/chain/routing";
import { routeJudgedSays } from "../src/daemon/chain/judgments";
import { withQuestion } from "../src/daemon/decision-record-text";
import type { Chain } from "../src/shared/protocol-chain";
import type { DestinationChoice, RouteName } from "../src/shared/protocol-route";
import { askBlock, clean, judges, noted, roles, rulingBlock, runSection } from "./chain-roles";
import { heldGit, stageWorld, standing } from "./chain-run";
import { type Cleanups, DIRECTORY, NAME, TODAY, commitAll, commitsAfterMain, head, status, write } from "./chain-work-item";
import { branchOf, git } from "./repositories";
import { world } from "./worlds";
import { standIn } from "./stand-ins";
import { pause } from "./waits";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The work item `Cleared work` as `standing` builds it, built once for the file. */
const builtWork = world(() => stageWorld("built"));

describe("the person's change of the route in the work item's view, as the work item's chain meets it", () => {
  /** Puts the repository whose main checkout is `repo` on the Owl Chain, as the view reads it at a change of a work item's route. */
  const onOwlChain = (repo: string): void => {
    mkdirSync(join(repo, ".github", "workflows"), { recursive: true });
    writeFileSync(join(repo, ".github", "workflows", "owlery-inspection.yml"), "name: inspection\n");
  };
  const CHANGED = "chore: record the person's change of the work item's route";
  const ROUTING = "chore: declare the work item's routing";
  const ROUND_1 = "chore: record review round 1";
  const GATE = "chore: record the broad gate's run";
  const VERDICT = "chore: record the inspector's verdict";
  const stagesOf = (chain: Chain): [string, number, string][] => chain.stages.map(({ kind, round, state }) => [kind, round, state]);
  const subjects = (worktree: string): string[] => commitsAfterMain(worktree).map(({ subject }) => subject);
  /** The commits after `main`, newest last, each by its full name. */
  const commits = (worktree: string): string[] => git(worktree, "log", "--reverse", "--format=%H", "main..HEAD").trim().split("\n");
  type Client = Awaited<ReturnType<typeof standing>>["c"];
  /** Sends the person's change, and expects its `done`. */
  const changed = async (c: Client, requestId: number, workItemId: number, route: { route: RouteName; destination: DestinationChoice }): Promise<void> => {
    expect(await c.asked({ type: "changeRoute", requestId, workItemId, route, grounds: "The person changed the route." })).toEqual({ type: "done", requestId });
  };
  /** A session that waits, before its answer, until the case releases it: the first session of the role given. */
  const holding = (role: string): { work: (cwd: string, prompt: string, given?: { role: string }) => Promise<void> | undefined; started: () => boolean; release: () => void } => {
    let started = false;
    let release = (): void => undefined;
    const held = new Promise<void>((resolve) => {
      release = resolve;
    });
    return {
      work: (_cwd, _prompt, given) => {
        if (given?.role !== role || started) return undefined;
        started = true;
        return held;
      },
      started: () => started,
      release: () => release(),
    };
  };

  it("commits nothing during the round the change was sent in, commits the round's record at its target, and the next turn commits the routing before it reads the head, whose step under the inspection alone is the gate, with no fix pass and no round 2 (#393 scenario 10)", async () => {
    const proofer = holding("proofer");
    const { c, made, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles({}, { work: proofer.work }) });
    const a = workItems[0]!;
    onOwlChain(made.repo);
    expect(await c.startChain(a.id)).toBe("done");
    await c.until(() => (proofer.started() ? true : undefined));
    const at = head(a.worktree);
    await changed(c, 1, a.id, { route: "inspection", destination: "pull-request" });
    expect(await c.until(() => c.workItem(a.id)?.routeOwed ?? undefined)).toEqual({ waits: "session", why: "a stage of the work item's chain is running" });
    expect(head(a.worktree)).toBe(at);
    proofer.release();
    const chain = await c.chain(a.id, "rested");
    // The inspection alone reads no round, so the stages after the change count none.
    expect(stagesOf(chain)).toEqual([["round", 1, "finished"], ["gate", 0, "finished"], ["inspection", 0, "finished"], ["pull-request", 0, "finished"]]);
    expect(subjects(a.worktree)).toEqual(["feat: greet", ROUTING, ROUND_1, CHANGED, GATE, VERDICT]);
    const [, routing, , change] = commits(a.worktree) as [string, string, string, string];
    expect(git(a.worktree, "show", `HEAD:${DIRECTORY}/trail/rounds/round-1.md`)).toContain(`${routing} against`);
    expect(git(a.worktree, "show", `HEAD:${DIRECTORY}/trail/gate.md`)).toContain(change);
    expect(git(a.worktree, "show", `HEAD:${DIRECTORY}/routing.md`)).toContain("| Review | straight to the PR |\n");
    expect(c.workItem(a.id)?.routeOwed).toBeNull();
  });

  it("commits nothing in a turn past its read of the head, where the chain runs and no session of it works: that turn's step is the round it read, and the next turn commits the change and reads it, whose step under the inspection alone is the gate (#393 scenario 11)", async () => {
    const { c, made, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles() });
    const a = workItems[0]!;
    onOwlChain(made.repo);
    // The chain is held where it reads round 1's diff, after its read of the head: it is running, and no session of it works.
    const held = heldGit(cleanups, made.base, '[ "$1" = diff ] && [ "$2" = --name-only ]');
    expect(await c.startChain(a.id)).toBe("done");
    await c.until(() => (held.waiting() ? true : undefined));
    expect(c.messages.some((m) => m.type === "headless")).toBe(false);
    await changed(c, 1, a.id, { route: "inspection", destination: "pull-request" });
    expect(await c.until(() => c.workItem(a.id)?.routeOwed ?? undefined)).toEqual({ waits: "session", why: "a stage of the work item's chain is running" });
    // A wait that measures time on purpose: a commit of the change that did not wait for the chain would start within it.
    await pause(300, "a commit of the change that did not wait for the chain");
    held.release();
    const chain = await c.chain(a.id, "rested");
    expect(stagesOf(chain)).toEqual([["round", 1, "finished"], ["gate", 0, "finished"], ["inspection", 0, "finished"], ["pull-request", 0, "finished"]]);
    expect(subjects(a.worktree)).toEqual(["feat: greet", ROUTING, ROUND_1, CHANGED, GATE, VERDICT]);
  });

  it("commits a change of the route that takes out of the `Models` row each model the orchestrator applied, with the `route` block and its `applies:` lines, keeps the model the person's own answer wrote, and sends the window the models that are left with no grounds (#699 scenario 19)", async () => {
    const { c, made, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles({ proofer: clean }) });
    const a = workItems[0]!;
    const left = routingText(NAME, branchOf(a), TODAY, null, { route: "left", destination: "stop", answered: TODAY }, null, new Map([["build", "haiku"], ["round", "sonnet"]]));
    const applies = [{ stage: "round", model: "sonnet", from: null, grounds: "The rounds read one heading." }] as const;
    write(a.worktree, `${DIRECTORY}/routing.md`, judgedRoutingText(left, { route: "review", grounds: "It changes a heading.", look: null }, null, TODAY, [], applies));
    commitAll(a.worktree, ROUTING);
    onOwlChain(made.repo);
    expect(await c.startChain(a.id)).toBe("done");
    expect((await c.chain(a.id, "rested")).says).toBe(reviewedSays(1));
    expect(await c.until(() => c.workItem(a.id)?.route?.models ?? undefined)).toEqual([{ stage: "build", model: "haiku", applied: null }, { stage: "round", model: "sonnet", applied: { grounds: "The rounds read one heading.", from: null } }]);
    await changed(c, 1, a.id, { route: "whole", destination: "pull-request" });
    await c.until(() => (subjects(a.worktree).includes(CHANGED) ? true : undefined));
    const routing = git(a.worktree, "show", `HEAD:${DIRECTORY}/routing.md`);
    expect([routing.includes("applies:"), routing.includes("```iadd"), routing.includes("\n| Models | build: haiku |\n")]).toEqual([false, false, true]);
    expect(await c.until(() => (c.workItem(a.id)?.route?.models?.length === 1 ? c.workItem(a.id)?.route?.models : undefined))).toEqual([{ stage: "build", model: "haiku", applied: null }]);
  });

  it("commits the change at once where the chain rests at `reviewed` under the review alone, starts the chain again, and the chain runs the broad gate and the inspection the whole Owl Chain adds, and clears; where the start is refused, the chain stops with the refusal's sentence (#393 scenario 12)", async () => {
    const { c, made, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles({ proofer: clean }) });
    const a = workItems[0]!;
    write(a.worktree, `${DIRECTORY}/routing.md`, routingText(NAME, branchOf(a), TODAY, null, { route: "review", destination: "stop", answered: TODAY }));
    commitAll(a.worktree, ROUTING);
    onOwlChain(made.repo);
    expect(await c.startChain(a.id)).toBe("done");
    expect((await c.chain(a.id, "rested")).says).toBe(reviewedSays(1));
    await changed(c, 1, a.id, { route: "whole", destination: "pull-request" });
    const cleared = await c.until(() => {
      const chain = c.workItem(a.id)?.chain;
      return chain?.state === "rested" && chain.stages.length === 4 ? chain : undefined;
    });
    expect([cleared.says, stagesOf(cleared)]).toEqual(["Pull request #1 is open.", [["round", 1, "finished"], ["gate", 1, "finished"], ["inspection", 1, "finished"], ["pull-request", 1, "finished"]]]);
    expect(subjects(a.worktree)).toEqual(["feat: greet", ROUTING, ROUND_1, CHANGED, GATE, VERDICT]);

    // A file no commit holds outside the work item's directory stays out of the change's commit, and the start it then owes is refused for it.
    const refused = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles({ proofer: clean }) });
    const b = refused.workItems[0]!;
    write(b.worktree, `${DIRECTORY}/routing.md`, routingText(NAME, branchOf(b), TODAY, null, { route: "review", destination: "stop", answered: TODAY }));
    commitAll(b.worktree, ROUTING);
    onOwlChain(refused.made.repo);
    expect(await refused.c.startChain(b.id)).toBe("done");
    await refused.c.chain(b.id, "rested");
    writeFileSync(join(b.worktree, "notes.txt"), "kept\n");
    await changed(refused.c, 1, b.id, { route: "whole", destination: "pull-request" });
    const stopped = await refused.c.chain(b.id, "stopped");
    expect([stopped.says, stagesOf(stopped)]).toEqual(["The chain did not start again after the change of its route. The worktree holds a change no commit holds, at notes.txt. A round reads a committed tree: commit the change or remove it first.", [["round", 1, "finished"]]]);
    expect(subjects(b.worktree).at(-1)).toBe(CHANGED);
    expect(status(b.worktree)).toEqual(["?? notes.txt"]);
  });

  it("starts the chain again after the change at no turn of the queue that comes after the daemon's close: with the start queued behind a creation under way at the close, the close resolves, the chain rests as it rested, no role starts, and no git runs in the worktree after the close", async () => {
    const { adapter, started } = noted(roles({ proofer: clean }));
    // No read of the commits on an interval, so no git of the daemon's own runs in the worktree around the close.
    const { c, d, made, runDir, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter, commitPollMs: 600_000 });
    const a = workItems[0]!;
    write(a.worktree, `${DIRECTORY}/routing.md`, routingText(NAME, branchOf(a), TODAY, null, { route: "review", destination: "stop", answered: TODAY }));
    commitAll(a.worktree, ROUTING);
    onOwlChain(made.repo);
    expect(await c.startChain(a.id)).toBe("done");
    const rests = await c.chain(a.id, "rested");
    expect(rests.says).toBe(reviewedSays(1));
    const rolesBefore = started.length;
    // Every git the daemon starts once the case has marked the close is noted with the folder it runs in and its arguments.
    const bin = join(made.base, "noting-bin");
    const marked = join(bin, "closed");
    const notes = join(bin, "notes");
    const path = process.env.PATH ?? "";
    mkdirSync(bin);
    standIn(join(bin, "git"), `if [ -e '${marked}' ]; then printf '%s %s\\n' "$(pwd -P)" "$*" >> '${notes}'; fi\nPATH='${path}' exec git "$@"`);
    process.env.PATH = `${bin}:${path}`;
    cleanups.push(() => {
      process.env.PATH = path;
    });
    // A creation of another work item takes the queue and is held at its checkout.
    const held = heldGit(cleanups, made.base, '[ "$1" = worktree ] && [ "$2" = add ]');
    c.send({ type: "createWorkItem", requestId: 2, repo: made.repo, title: "Other work", kind: "shell", cols: 80, rows: 24 });
    await c.until(() => (held.waiting() ? true : undefined));
    const daemon = d as unknown as { changing: Promise<void>; branchReads: Set<Promise<void>> };
    const behind = daemon.changing;
    await changed(c, 1, a.id, { route: "whole", destination: "pull-request" });
    // The commit is made, the start it owes is queued behind the creation, and the read of the branch after the commit has ended.
    await c.until(() => (daemon.changing !== behind && daemon.branchReads.size === 0 ? true : undefined));
    expect(subjects(a.worktree).at(-1)).toBe(CHANGED);
    const closing = d.close();
    writeFileSync(marked, "");
    held.release();
    await closing;
    const after = existsSync(notes) ? readFileSync(notes, "utf8").split("\n").filter((line) => line !== "") : [];
    process.env.PATH = path;
    const worktree = realpathSync(a.worktree);
    expect(after.filter((line) => line.includes(a.worktree) || line.includes(worktree))).toEqual([]);
    const stored = (JSON.parse(readFileSync(join(runDir, "repositories.json"), "utf8")) as { repositories: { workItems: { id: number; chain: Chain | null }[] }[] }).repositories.flatMap(({ workItems: items }) => items).find(({ id }) => id === a.id);
    expect([stored?.chain?.state, stored?.chain?.says, started.length]).toEqual(["rested", rests.says, rolesBefore]);
  });

  it("says why the chain did not start again after the change, from a reason of either case and with or without its stop, ending on one stop (#393 scenario 12)", () => {
    expect(notRestartedSays("the work item is being deleted")).toBe("The chain did not start again after the change of its route. The work item is being deleted.");
    expect(notRestartedSays("The worktree holds a change no commit holds, at notes.txt.")).toBe("The chain did not start again after the change of its route. The worktree holds a change no commit holds, at notes.txt.");
  });

  const STOPPED: { name: string; adapter: () => RoleAdapter; state: Chain["state"] }[] = [
    { name: "by a failed stage", adapter: () => fakeAdapter({ fail: "result" }), state: "stopped" },
    { name: "by a withheld verdict", adapter: () => roles({ proofer: clean, inspector: (given) => runSection(given, "withheld reason: the changelog is missing") }), state: "stopped" },
    // The fix pass leaves an open question in the record, as a park of an earlier build left one, which the ruling's commit carries.
    {
      name: "parked on an open question",
      adapter: () =>
        roles({
          crafter: (cwd) => write(cwd, `${DIRECTORY}/decisions.md`, withQuestion("", { asks: "May the branch be pushed?", grounds: "A push needs an approval.", by: "crafter" })),
          crafterSays: () => askBlock({ asks: "Which base does the fix start from?", grounds: "No document names it." }),
          orchestrator: () => rulingBlock(1, "chosen", "The fix starts from main.", "The choice easiest to undo."),
        }),
      state: "parked",
    },
  ];

  it.each(STOPPED)("commits the change at once where the chain stopped $name, and starts no chain (#393 scenario 13)", async ({ adapter, state }) => {
    const { c, made, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter() });
    const a = workItems[0]!;
    onOwlChain(made.repo);
    expect(await c.startChain(a.id)).toBe("done");
    const rests = await c.chain(a.id, state);
    const before = subjects(a.worktree);
    await changed(c, 1, a.id, { route: "review", destination: "stop" });
    await c.until(() => (subjects(a.worktree).length === before.length + 1 ? true : undefined));
    expect(subjects(a.worktree)).toEqual([...before, CHANGED]);
    // A wait that measures time on purpose: a chain the commit started would have begun a stage within it.
    await pause(500, "a stage of a chain the commit started");
    expect(c.workItem(a.id)?.chain).toEqual(rests);
    expect(subjects(a.worktree)).toEqual([...before, CHANGED]);
  });

  it("commits the change at once where the chain rests before the end of its route, after the orchestrator judged it with nothing built, and neither starts the chain nor stops it, whether the person's build stands in no commit or in a first one (#393 round 1, finding 1)", async () => {
    const judgesInspection = (prompt: string): string => (prompt.startsWith("The judgment of the route") ? "I read the issue and the diff.\n\n```iadd\nroute: inspection\ngrounds: One file's greeting changes.\n```\n" : judges(prompt));
    for (const build of ["in no commit", "in a first commit"]) {
      const noting = noted(roles({ orchestrator: judgesInspection }));
      const { c, made, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: noting.adapter });
      const a = workItems[0]!;
      // Nothing is built: the world's build commit goes, and the routing leaves the route to the orchestrator.
      git(a.worktree, "reset", "--quiet", "--hard", "HEAD~1");
      write(a.worktree, `${DIRECTORY}/routing.md`, routingText(NAME, branchOf(a), TODAY, null, { route: "left", destination: "pull-request", answered: TODAY }));
      commitAll(a.worktree, ROUTING);
      onOwlChain(made.repo);
      expect(await c.startChain(a.id)).toBe("done");
      const rests = await c.chain(a.id, "rested");
      expect(rests.says).toBe(routeJudgedSays("inspection", false, false));
      // The person builds in a pane of the work item, which the chain waits for.
      write(a.worktree, "feature.txt", "A greeting, first half\n");
      if (build === "in a first commit") commitAll(a.worktree, "feat: begin the greeting");
      const before = subjects(a.worktree);
      const started = noting.started.length;
      await changed(c, 1, a.id, { route: "whole", destination: "pull-request" });
      await c.until(() => (subjects(a.worktree).length === before.length + 1 ? true : undefined));
      // A wait that measures time on purpose: a chain the commit started would have begun a stage within it.
      await pause(500, "a stage of a chain the commit started");
      expect([build, c.workItem(a.id)?.chain, noting.started.length, subjects(a.worktree)]).toEqual([build, rests, started, [...before, CHANGED]]);
    }
  });
});
