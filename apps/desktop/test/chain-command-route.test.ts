// layer: process
// What the chain command does where the person changed the work item's route
// in Owlery's window while a pane's session runs the chain
// (`src/daemon/chain-command-route.ts`): `owed`, `gate` and `body` have the
// change committed first and go on at the new route, say what changed, and
// start nothing where the change cannot be committed. Each case runs the
// command in its own process against a turn socket the case answers on
// (`chain-command-cases.ts#routesKept`), which commits the change with the
// daemon's own writer. What the daemon itself lets hold the commit stands in
// `daemon-route-commit-asked.test.ts`. No case starts an agent.
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { Socket, createServer } from "node:net";
import { basename, dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { COMMITTING_SAYS, ENDED_SAYS, UNANSWERED_SAYS, changedSays, directSays, heldRouteSays } from "../src/daemon/chain-command-route";
import { STAYS_SAYS } from "../src/daemon/chain-command-stages";
import { MachineTurns } from "../src/daemon/machine-turns";
import { inside } from "../src/daemon/hooks";
import { TURN_SOCKET } from "../src/daemon/turn-socket";
import { CHANGED, DIRECTORY, changed, cleanups, closesFixed, finds, read, routesKept } from "./chain-command-cases";
import { type Owed, commandOn, commandWorld, inspectThrough } from "./chain-command-run";
import { clean, givenInspection, givenRound, runSection } from "./chain-roles";
import { HIDDEN, PUT_OFF_LINES, commitPutOff } from "./put-off-findings";
import { TODAY, commitAll, commitsAfterMain, head, status } from "./chain-work-item";
import { STATE_MS, until } from "./waits";
import { world } from "./worlds";

type Command = Awaited<ReturnType<typeof commandOn>>;
/** What `owed`, `gate` and `body` print where a call had a change of the route committed. */
type Followed = Owed & { routeChanged?: object; destination?: string | null; says?: string };

/** The repository on `BRANCH` most cases start from, built once, whose broad gate is `true`. */
const greetWork = world(() => commandWorld());
/** The same repository with a broad gate that leaves the mark `gated` in the pane's home. */
const markedWork = world(() => commandWorld('touch "$HOME/gated"'));
/** The same repository with a broad gate that adds a line to `runs` in the pane's home, and fails at its first two runs. */
const failsTwice = world(() => commandWorld('echo run >> "$HOME/runs"; [ "$(wc -l < "$HOME/runs")" -gt 2 ]'));
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The route a routing written with no answer declares, as the daemon stores it. */
const WHOLE = { route: "whole", destination: "pull-request", answered: TODAY, in: "form" } as const;
const subjects = (on: Command): string[] => commitsAfterMain(on.repo).map(({ subject }) => subject);
/** Whether the marked broad gate ran. */
const gated = (on: Command): boolean => existsSync(join(on.folder, "gated"));
/** Runs round 1, which `owed` handed, to a record that finds nothing. */
const roundHolds = async (on: Command, owed: Owed): Promise<void> => {
  await on.said(["round", on.answer("round-1.md", clean(givenRound(read(owed.prompt))))]);
};
/** Records the inspection `owed` handed as cleared, the `run`th of the work item. */
const inspected = (on: Command, owed: Owed, run: number): Promise<Owed> => on.said(["inspect", on.answer(`inspection-${String(run)}.md`, runSection(givenInspection(read(owed.prompt)))), "--inspected-by", "agent-inspector", "--model", "owl-large"]);
/** What a call prints under `routeChanged` once it had this change committed as the head. */
const followed = (on: Command, route: "whole" | "inspection" | "review" | "left", destination: "stop" | "pull-request" | "merge", grounds: string) => ({ route, destination, grounds, commit: head(on.repo), says: changedSays({ route, destination }) });

describe("a route the person changed while a pane's session runs the chain", () => {
  it("is committed at the session's next `owed`, which prints the step the new route owes with what the person chose and why, hands no further review and keeps the records of the rounds that ran, and `owed` names the change once (S12, S13)", async () => {
    const on = await commandOn(cleanups, { world: greetWork, env: { OWLERY_PANE_ID: "4" } });
    const { kept, keeper, told } = await routesKept(on, WHOLE);
    await on.said(["start"]);
    const round = await on.said(["owed"]);
    // The change comes during the round: the answer of the round is recorded, and the fix pass and round 2 it would owe at the old route are not handed.
    changed(keeper, "inspection", "stop", "One file of copy.");
    await on.said(["round", on.answer("round-1.md", finds(givenRound(read(round.prompt))))]);
    expect(subjects(on).at(-1)).toBe("chore: record review round 1");
    await until(() => (told.length === 2 ? true : undefined), "the round's stage and its end", { read: () => told });
    const owed = await on.said<Followed>(["owed"]);
    expect(kept).toEqual([{ is: "commit-route", folder: on.repo, pane: 4 }]);
    expect(subjects(on).slice(-2)).toEqual(["chore: record review round 1", CHANGED]);
    expect(owed).toEqual({ step: "gate", round: 0, head: head(on.repo), check: "broad gate", routeChanged: followed(on, "inspection", "stop", "One file of copy.") });
    expect(existsSync(join(on.repo, DIRECTORY, "trail/rounds/round-1.md"))).toBe(true);
    // The step of the old route was told to nobody: the one line since is that no stage runs.
    await until(() => (told.length > 2 ? true : undefined), "the stage line of the `owed` that followed the change", { read: () => told });
    expect(told.slice(2)).toEqual([{ is: "stage-ended", folder: on.repo }]);
    expect(await on.said(["owed"])).toEqual({ step: "gate", round: 0, head: head(on.repo), check: "broad gate" });
    expect(status(on.repo)).toEqual([]);
  });

  it("adds the steps a wider route holds: a work item on the inspection alone whose route the person changed to the whole Owl Chain is handed round 1 (S12)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    const { keeper } = await routesKept(on, { ...WHOLE, route: "inspection" });
    await on.said(["start"]);
    expect(await on.said(["owed"])).toMatchObject({ step: "gate" });
    changed(keeper, "whole", "pull-request", "It grew.");
    expect(await on.said<Followed>(["owed"])).toMatchObject({ step: "round", round: 1, routeChanged: followed(on, "whole", "pull-request", "It grew.") });
  });

  it("follows the last of two changes in a row: a second stored while the first is committed is committed in the same call, and one that takes the first back leaves the old step standing (S12)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    let second = (): void => {};
    const { kept, keeper } = await routesKept(on, WHOLE, { committing: () => second() });
    await on.said(["start"]);
    changed(keeper, "inspection", "pull-request", "One file of copy.");
    second = () => {
      second = () => {};
      changed(keeper, "review", "stop", "A review is enough.");
    };
    expect(await on.said<Followed>(["owed"])).toMatchObject({ step: "round", round: 1, routeChanged: followed(on, "review", "stop", "A review is enough.") });
    expect(kept).toHaveLength(2);
    expect(subjects(on).slice(-2)).toEqual([CHANGED, CHANGED]);
    changed(keeper, "inspection", "pull-request", "One file after all.");
    second = () => {
      second = () => {};
      changed(keeper, "review", "stop", "No, the review.");
    };
    expect(await on.said<Followed>(["owed"])).toMatchObject({ step: "round", round: 1, routeChanged: followed(on, "review", "stop", "No, the review.") });
  });

  it("is followed where it comes while the call reads the step: nothing of the old route is printed or told (S12)", async () => {
    const on = await commandOn(cleanups, { world: greetWork, env: { OWLERY_PANE_ID: "4" } });
    // The call asks once before it reads the step and once before it prints it, and the change is stored right after the first answer.
    let comes = false;
    const { keeper, told } = await routesKept(on, WHOLE, {
      asked: () => {
        if (!comes) return;
        comes = false;
        queueMicrotask(() => changed(keeper, "inspection", "pull-request", "One file of copy."));
      },
    });
    await on.said(["start"]);
    const before = told.length;
    comes = true;
    expect(await on.said<Followed>(["owed"])).toMatchObject({ step: "gate", round: 0, routeChanged: followed(on, "inspection", "pull-request", "One file of copy.") });
    await until(() => (told.length > before ? true : undefined), "the stage line of the `owed` that followed the change", { read: () => told });
    expect(told.slice(before)).toEqual([{ is: "stage-ended", folder: on.repo }]);
  });

  it("is committed before `gate` runs, which goes on where the new route owes the check too and says what changed, and where it takes the check out starts no command and names the change before its refusal (S14)", async () => {
    const on = await commandOn(cleanups, { world: markedWork });
    const { keeper } = await routesKept(on, WHOLE);
    await on.said(["start"]);
    await roundHolds(on, await on.said(["owed"]));
    changed(keeper, "whole", "stop", "Keep it on the branch.");
    const ran = await on.said<Followed & { recorded: string }>(["gate"]);
    const [routed, recorded] = commitsAfterMain(on.repo).slice(-2);
    expect([routed?.subject, recorded?.subject, gated(on)]).toEqual([CHANGED, "chore: record the broad gate's run", true]);
    expect(ran).toMatchObject({ recorded: "gate", routeChanged: { route: "whole", destination: "stop", grounds: "Keep it on the branch." } });

    const other = await commandOn(cleanups, { world: markedWork });
    const { keeper: kept } = await routesKept(other, WHOLE);
    await other.said(["start"]);
    await roundHolds(other, await other.said(["owed"]));
    changed(kept, "review", "stop", "A review is enough.");
    expect(await other.run(["gate"])).toEqual({
      code: 1,
      out: "",
      err: `${changedSays({ route: "review", destination: "stop" })}\nThe records owe nothing more: the work item's route takes no inspection, and \`gate\` records a check of the inspector module. Ask \`owed\` for the step.\n`,
    });
    expect([gated(other), subjects(other).at(-1)]).toEqual([false, CHANGED]);
  });

  it("starts no gate where the change came while `gate` waited for its turn on the machine: the turn is given back before the change is committed, and the command runs only at a route that owes it (S14)", async () => {
    const on = await commandOn(cleanups, { world: markedWork });
    const turns = new MachineTurns({ limit: 1 });
    const held: string[][] = [];
    const { keeper } = await routesKept(on, WHOLE, { turns, committing: () => void held.push(turns.queue().map(({ name, state }) => `${name} ${state}`)) });
    await on.said(["start"]);
    await roundHolds(on, await on.said(["owed"]));
    const other = await turns.ask({ folder: on.folder, name: "test", place: "gate" }).turn;
    const gate = on.run(["gate"]);
    await until(() => (turns.queue().length > 1 ? true : undefined), "the gate's place in the line", { read: () => turns.queue() });
    changed(keeper, "review", "stop", "A review is enough.");
    other?.end();
    const end = await gate;
    expect([end.code, end.err.startsWith(`${changedSays({ route: "review", destination: "stop" })}\nThe records owe nothing more`)], end.err).toEqual([1, true]);
    expect(gated(on)).toBe(false);
    // At the commit no command held or waited for a turn, since a gate that does holds the commit.
    expect(held).toEqual([[]]);
    expect(turns.queue()).toEqual([]);
  });

  it("asks for no turn on the machine at a route the person has left already, where `gate` meets two changes in a row and the second takes the check out (S14)", async () => {
    const on = await commandOn(cleanups, { world: markedWork });
    const turns = new MachineTurns({ limit: 1 });
    const asks: string[] = [];
    const ask = turns.ask.bind(turns);
    turns.ask = (asked) => (asks.push(asked.name), ask(asked));
    let second = (): void => {};
    const { keeper } = await routesKept(on, WHOLE, { turns, committing: () => second() });
    await on.said(["start"]);
    await roundHolds(on, await on.said(["owed"]));
    changed(keeper, "whole", "stop", "Keep it on the branch.");
    second = () => {
      second = () => {};
      changed(keeper, "review", "stop", "A review is enough.");
    };
    expect((await on.run(["gate"])).err).toContain(changedSays({ route: "review", destination: "stop" }));
    expect([asks, gated(on), subjects(on).slice(-2)]).toEqual([[], false, [CHANGED, CHANGED]]);
  });

  it("keeps a first run that failed where the change comes while the run once more waits for its turn: the change is committed, and the second run that fails too is the last (S14)", async () => {
    const on = await commandOn(cleanups, { world: failsTwice });
    // A load over what a run is judged at, so a run that fails runs once more.
    const turns = new MachineTurns({ limit: 1, load: () => 9 });
    const ask = turns.ask.bind(turns);
    let asks = 0;
    const { keeper } = await routesKept(on, WHOLE, { turns, cores: 4 });
    turns.ask = (asked) => {
      asks += 1;
      if (asks === 2) changed(keeper, "whole", "stop", "Keep it on the branch.");
      return ask(asked);
    };
    await on.said(["start"]);
    await roundHolds(on, await on.said(["owed"]));
    const end = await on.run(["gate"]);
    expect([end.code, end.err.includes(changedSays({ route: "whole", destination: "stop" })), subjects(on).at(-1)], end.err).toEqual([1, true, CHANGED]);
    // The first run's turn, the one the change gave back, and the second run's.
    expect([asks, read(join(on.folder, "runs"))]).toEqual([3, "run\nrun\n"]);
  });

  it("is committed before `body` writes, which is refused with the step the new route owes where that is no longer the end, and where the route now ends at the branch says to open no pull request (S14, S17)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    const { keeper } = await routesKept(on, { ...WHOLE, route: "inspection" });
    await on.said(["start"]);
    await on.said(["gate"]);
    const inspection = await on.said(["owed"]);
    await inspected(on, inspection, 1);
    expect(await on.said(["owed"])).toMatchObject({ step: "cleared", destination: "pull-request" });
    changed(keeper, "whole", "pull-request", "It grew.");
    expect(await on.run(["body"])).toEqual({
      code: 1,
      out: "",
      err: `${changedSays({ route: "whole", destination: "pull-request" })}\nThe records owe review round 1, and \`body\` writes the pull request's body once the branch is cleared. Ask \`owed\` for the step.\n`,
    });
    expect(existsSync(join(on.runDir, "chain", "1795388700-greet", "pull-request-body.md"))).toBe(false);
  });

  it("gives no word in the file `body` writes of a finding a weighing put off as `exposes` (#2088 S30)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    await on.said(["start"]);
    const { prompt = "" } = await on.said(["owed"]);
    const given = givenRound(read(prompt));
    await on.said(["round", on.answer("round-1.md", clean(given))]);
    commitPutOff(on.repo, DIRECTORY, 1, given.target);
    await on.said(["gate"]);
    await inspected(on, await on.said(["owed"]), 1);
    const text = read((await on.said<{ body: string }>(["body"])).body);
    expect(text).toContain(`\n${PUT_OFF_LINES.join("\n")}\n`);
    expect(text).not.toMatch(new RegExp(HIDDEN.map((hidden) => hidden.replace("?", "\\?")).join("|"), "u"));
  });

  it("prints at the end of the chain where the head's route sends the work, whichever answer the pane was started with, also where Owlery committed the change between two calls, and `body` then says to open no pull request (S17)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    const { keeper } = await routesKept(on, WHOLE);
    const commit = await inspectThrough(on);
    expect(await on.said(["owed"])).toEqual({ step: "cleared", round: 1, commit, destination: "pull-request" });
    const opened = await on.said<Followed & { body: string }>(["body"]);
    expect([opened.destination, opened.says]).toEqual(["pull-request", undefined]);
    // Owlery committed the change itself between two turns of the session: no later call says so, and the step still follows it.
    changed(keeper, "whole", "stop", "Keep it on the branch.");
    await on.said(["owed"]);
    const again = await on.said<Followed>(["owed"]);
    expect(again.routeChanged).toBeUndefined();
    // The change moved the head past the inspection, so an inspection is owed again before the end.
    expect(again.step).toBe("inspection");
    await inspected(on, again, 2);
    expect(await on.said(["owed"])).toEqual({ step: "cleared", round: 1, commit: again.commit, destination: "stop" });
    expect(await on.said<Followed>(["body"])).toMatchObject({ destination: "stop", says: STAYS_SAYS });

    // The person takes the inspection out while the inspector reads: its answer is recorded, and the chain ends at the review.
    changed(keeper, "whole", "pull-request", "Open it.");
    const last = await on.said(["owed"]);
    expect(last.step).toBe("inspection");
    changed(keeper, "review", "stop", "A review is enough.");
    await inspected(on, last, 3);
    expect(await on.said<Followed>(["owed"])).toEqual({ step: "reviewed", round: 1, destination: "stop", routeChanged: followed(on, "review", "stop", "A review is enough.") });
  });

  it("starts nothing where something holds the change, for `owed`, `gate` and `body` alike: the refusal says the route the person chose, what holds it, that no further step starts, what stays and what to do, and commits nothing (S15)", async () => {
    const on = await commandOn(cleanups, { world: markedWork });
    const { keeper, told } = await routesKept(on, WHOLE);
    await on.said(["start"]);
    await roundHolds(on, await on.said(["owed"]));
    await until(() => (told.length === 1 ? true : undefined), "the end of the round's stage", { read: () => told });
    const before = [head(on.repo), told.length];
    changed(keeper, "inspection", "stop", "One file of copy.");
    keeper.held = "An agent that your session started has not ended. Wait until it has, and record its answer first where it is a stage's.";
    for (const call of ["owed", "gate", "body"]) expect(await on.run([call]), call).toEqual({ code: 1, out: "", err: `${heldRouteSays({ route: "inspection", destination: "stop" }, keeper.held)}\n` });
    expect(heldRouteSays({ route: "inspection", destination: "stop" }, keeper.held)).toBe(
      'The person changed this work item\'s route in Owlery to "Inspection only" and "Stop at the branch", and Owlery could not commit the change yet. An agent that your session started has not ended. Wait until it has, and record its answer first where it is a stage\'s. Until it is committed, start no further step at the old route: no review, no fix pass, no broad gate, no inspection and no pull request. What is recorded stays recorded. Keep the file of an answer you have not recorded yet. Run `owed` again once what holds the change is over. Where you cannot bring that about, tell the person what this says and end your turn: Owlery commits the change by itself once nothing holds it, and at the person\'s next message you go on with `owed`.',
    );
    expect([head(on.repo), told.length, gated(on), status(on.repo)]).toEqual([...before, false, []]);
    // Once nothing holds it, the same call goes on.
    keeper.held = null;
    expect(await on.said<Followed>(["owed"])).toMatchObject({ step: "gate", routeChanged: followed(on, "inspection", "stop", "One file of copy.") });
  });

  it("records an answer of a stage that has ended while a change waits, before the next step follows it: a round and a fix pass (S13)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    const { keeper, kept } = await routesKept(on, WHOLE);
    await on.said(["start"]);
    const round = await on.said(["owed"]);
    changed(keeper, "whole", "stop", "Keep it on the branch.");
    await on.said(["round", on.answer("round-1.md", finds(givenRound(read(round.prompt))))]);
    expect(await on.said(["owed"])).toMatchObject({ step: "fix-pass", round: 1 });
    changed(keeper, "inspection", "stop", "One file of copy.");
    await on.said(["fix-pass", closesFixed(on, 1), "--by", "the session"]);
    expect(kept).toHaveLength(1);
    expect(await on.said<Followed>(["owed"])).toMatchObject({ step: "gate", round: 0, routeChanged: { route: "inspection", destination: "stop" } });
  });

  it("tells the session to run the chain command no more where the change is to the direct route (S12)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    const { keeper } = await routesKept(on, WHOLE);
    changed(keeper, "direct", null, "A typo.");
    const end = await on.run(["owed"]);
    expect(end).toEqual({ code: 1, out: "", err: `${directSays({ route: "direct", destination: null })}\n` });
    expect(end.err).toContain('to "Direct, no records". No chain runs on that route, so call the chain command no more');
    expect(subjects(on)).toEqual(["feat: greet"]);
  });

  it("goes on at the route the head holds where no daemon answers, where one of an earlier build answers without `waits`, and where one closes the connection (S21)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    await on.said(["start"]);
    const today = await on.said<Followed>(["owed"]);
    expect([today.step, today.routeChanged]).toEqual(["round", undefined]);
    let reply = "";
    await answersWith(on, () => reply);
    for (reply of ['{"is":"route","stands":{"route":"inspection","destination":"pull-request","answered":"2026-11-29","in":"form"}}\n', '{"is":"refused","why":"This daemon keeps no route on this socket."}\n', ""]) {
      const owed = await on.said<Followed>(["owed"]);
      expect([owed.step, owed.routeChanged], reply).toEqual(["round", undefined]);
    }
  });

  it("says on its error output that it waits where the commit takes long, and starts nothing where a daemon takes the ask and does not answer it (S22)", async () => {
    // The daemon's word comes only once the line stands, so the commit is as long as the command needs to say it.
    const on = await commandOn(cleanups, { world: greetWork, routeWaits: { askedMs: STATE_MS, saidMs: 1 } });
    const { keeper } = await routesKept(on, WHOLE, { committing: () => until(() => (on.told.length > 0 ? true : undefined), "the line that the call waits").then(() => undefined) });
    await on.said(["start"]);
    changed(keeper, "inspection", "stop", "One file of copy.");
    expect(await on.said<Followed>(["owed"])).toMatchObject({ step: "gate", routeChanged: { route: "inspection" } });
    expect(on.told).toEqual([COMMITTING_SAYS]);

    const silent = await commandOn(cleanups, { world: greetWork, routeWaits: { askedMs: 50, saidMs: 1 } });
    await silent.said(["start"]);
    await answersWith(silent, () => null);
    expect(await silent.run(["owed"])).toEqual({ code: 1, out: "", err: `${UNANSWERED_SAYS}\n` });
  });

  it("stands where the session's call is ended while Owlery commits the change, and the next `owed` reads the step at the route the commit holds (S22)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    // The call's end of the connection, as a shell that ends the call closes it.
    const call = new Socket();
    const { keeper } = await routesKept(on, WHOLE, { committing: () => void call.destroy() });
    await on.said(["start"]);
    changed(keeper, "inspection", "stop", "One file of copy.");
    await new Promise<void>((resolve) => void inside(on.runDir, () => call.connect(TURN_SOCKET, resolve)));
    call.write(`${JSON.stringify({ is: "commit-route", folder: on.repo, pane: null })}\n`);
    await until(() => (keeper.change === null ? true : undefined), "the commit of the change");
    expect(await on.said(["owed"])).toEqual({ step: "gate", round: 0, head: head(on.repo), check: "broad gate" });
    expect(subjects(on).filter((subject) => subject === CHANGED)).toHaveLength(1);
  });

  it("starts nothing where Owlery ends while it commits the change, and says to run `owed` once it runs again (S22)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    await on.said(["start"]);
    const before = head(on.repo);
    const { lines } = await answersWith(on, (line) => (line.includes('"commit-route"') ? "" : '{"is":"route","stands":{"route":"inspection","destination":"pull-request","answered":"2026-11-29","in":"form"},"waits":true}\n'));
    expect(await on.run(["owed"])).toEqual({ code: 1, out: "", err: `${ENDED_SAYS}\n` });
    expect(lines.map((line) => (JSON.parse(line) as { is: string }).is)).toEqual(["route", "commit-route"]);
    expect(head(on.repo)).toBe(before);
    expect(readdirSync(join(on.runDir)).includes("chain")).toBe(false);
  });
});

/** A turn socket in the command's run folder that answers each line it reads with what `answer` gives, and closes with no answer at an empty text, as a daemon that ends does, or leaves the line unanswered at null. `lines` holds what it read. */
async function answersWith(on: Command, answer: (line: string) => string | null): Promise<{ lines: string[] }> {
  const lines: string[] = [];
  const socketPath = join(on.runDir, TURN_SOCKET);
  const server = createServer((socket) => {
    socket.on("error", () => {});
    let text = "";
    socket.setEncoding("utf8").on("data", (data: string) => {
      text += data;
      const end = text.indexOf("\n");
      if (end === -1) return;
      const line = text.slice(0, end);
      text = text.slice(end + 1);
      // A stage line is told and never answered.
      if (line.includes('"stage')) return void socket.end();
      lines.push(line);
      const reply = answer(line);
      if (reply === null) return void cleanups.push(() => void socket.destroy());
      if (reply === "") socket.destroy();
      else socket.end(reply);
    });
  });
  await new Promise<void>((resolve) => inside(dirname(socketPath), () => server.listen(basename(socketPath), resolve)));
  cleanups.push(() => {
    server.close();
  });
  return { lines };
}
